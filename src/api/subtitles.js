// Side-subtitle helpers: Miruro's soft-sub providers ship ASS/SSA files (sometimes behind an
// image-looking extension such as .jpeg), which Kino's player does not read. From apiVersion 25 a
// stream's subtitle may carry its own `text` in "vtt" or "srt", so the plugin downloads the file,
// sniffs what it really is and converts ASS (or ASS-tagged SRT) to positioned WebVTT.

import { logger } from "../core/logger.js";

export const MAX_TEXT_BYTES = 2000000;
const FETCH_TIMEOUT_MS = 6000;
const BAND_RANK = { top: 0, middle: 1, bottom: 2 };
const TOP_ROW_SLOTS = [6, 14, 22, 30];

function utf8Length(s) {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff) {
      n += 4;
      i++;
    } else n += 3;
  }
  return n;
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

/** "vtt" | "srt" | "ass" | null, from the file's own text. */
export function sniffSubtitle(text) {
  const head = String(text || "").replace(/^\uFEFF/, "").slice(0, 4096);
  if (/^\s*WEBVTT/.test(head)) return "vtt";
  if (/\[Script Info\]/i.test(head) || /\[Events\]/i.test(text) || /^Dialogue:/m.test(head)) return "ass";
  if (/^\s*\d+\s*\r?\n\s*\d{1,2}:\d{2}:\d{2}[,.]\d{1,3}\s*-->/m.test(head)) return "srt";
  return null;
}

function assTime(t) {
  const m = /^\s*(\d+):(\d{1,2}):(\d{1,2})(?:[.,](\d{1,3}))?\s*$/.exec(t);
  if (!m) return null;
  const frac = (m[4] || "0").padEnd(3, "0").slice(0, 3);
  return ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + +frac;
}

function srtTime(t) {
  const m = /^\s*(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})\s*$/.exec(t);
  if (!m) return null;
  const frac = (m[4] || "0").padEnd(3, "0").slice(0, 3);
  return ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + +frac;
}

function vttTime(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  const p = (n, w) => String(n).padStart(w, "0");
  return `${p(h, 2)}:${p(m, 2)}:${p(s, 2)}.${p(r, 3)}`;
}

// Legacy SSA alignment (1-3 bottom, 5-7 top, 9-11 middle) -> ASS numpad alignment (1-9).
function ssaToNumpadAlignment(a) {
  switch (a) {
    case 1:
    case 2:
    case 3:
      return a;
    case 5:
    case 6:
    case 7:
      return a + 2; // 5->7, 6->8, 7->9 (top)
    case 9:
    case 10:
    case 11:
      return a - 5; // 9->4, 10->5, 11->6 (middle)
    default:
      return 2;
  }
}

/**
 * Cleans ASS text while properly skipping only vector drawing segments (`{\p1}...{\p0}`)
 * rather than leaving literal braces or dropping unrelated non-drawing fragments.
 */
function cleanAssText(raw) {
  const src = String(raw || "");
  let out = "";
  let pos = 0;
  let drawing = false;

  while (pos < src.length) {
    const open = src.indexOf("{", pos);
    if (open === -1) {
      if (!drawing) out += src.slice(pos);
      break;
    }
    if (!drawing && open > pos) {
      out += src.slice(pos, open);
    }
    const close = src.indexOf("}", open + 1);
    if (close === -1) {
      if (!drawing) out += src.slice(open);
      break;
    }
    const tagBlock = src.slice(open + 1, close);
    const pMatch = /\\p(\d+)/.exec(tagBlock);
    if (pMatch) {
      drawing = Number(pMatch[1]) > 0;
    }
    pos = close + 1;
  }

  let t = out
    .replace(/\\N/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\\h/g, " ");
  t = t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return t
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .join("\n");
}

function extractTagPlacement(raw) {
  const src = String(raw || "");
  let an = null;
  let pos = null;

  const blockRe = /\{([^}]*)\}/g;
  let m;
  while ((m = blockRe.exec(src)) !== null) {
    const block = m[1];
    if (an === null) {
      const anMatch = /\\an([1-9])/.exec(block);
      if (anMatch) {
        an = Number(anMatch[1]);
      } else {
        const aMatch = /(?:^|[^a-zA-Z])\\a(\d{1,2})(?!\d)/.exec(block);
        if (aMatch) {
          an = ssaToNumpadAlignment(Number(aMatch[1]));
        }
      }
    }
    if (pos === null) {
      const posMatch = /\\(?:pos|move)\(\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)/.exec(block);
      if (posMatch) {
        pos = { x: Number(posMatch[1]), y: Number(posMatch[2]) };
      }
    }
  }

  return { an, pos };
}

function resolveCuePlacement(rawText, styleInfo, eventMarginV, resX, resY) {
  const { an: tagAn, pos } = extractTagPlacement(rawText);
  const an = tagAn !== null ? tagAn : styleInfo?.alignment ?? 2;
  const marginV = Number.isFinite(eventMarginV) && eventMarginV > 0 ? eventMarginV : styleInfo?.marginV ?? 0;

  const col = ((an - 1) % 3) + 1; // 1=left, 2=center, 3=right
  let hAlign = col === 1 ? "start" : col === 3 ? "end" : "center";
  let posPct = col === 1 ? 10 : col === 3 ? 90 : 50;
  let band = "bottom";
  let linePct = null;
  let customPos = false;

  if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y)) {
    const effX = pos.x > resX ? (pos.x > 1280 ? 1920 : pos.x > 640 ? 1280 : Math.ceil(pos.x)) : resX;
    const effY = pos.y > resY ? (pos.y > 720 ? 1080 : pos.y > 480 ? 720 : Math.ceil(pos.y)) : resY;
    const xRatio = pos.x / Math.max(1, effX);
    const yRatio = pos.y / Math.max(1, effY);

    posPct = clamp(Math.round(xRatio * 100), 8, 92);
    customPos = true;

    if (yRatio <= 0.38) {
      band = "top";
      linePct = clamp(Math.round(yRatio * 100), 5, 35);
    } else if (yRatio < 0.65) {
      band = "middle";
      linePct = clamp(Math.round(yRatio * 100), 40, 62);
    } else {
      band = "bottom";
      linePct = null;
      // Only keep horizontal cue positioning when near bottom-center vs bottom-sides
      if (Math.abs(posPct - 50) <= 12 && hAlign === "center") {
        customPos = false;
      }
    }
  } else if (an >= 7 && an <= 9) {
    band = "top";
    linePct = 6;
  } else if (an >= 4 && an <= 6) {
    band = "middle";
    linePct = 50;
  } else if (resY > 0 && marginV >= resY * 0.55) {
    // High MarginV on a bottom-aligned style pushes text up to the top/middle of frame
    const yRatio = clamp(1 - marginV / resY, 0.05, 0.62);
    if (yRatio <= 0.38) {
      band = "top";
      linePct = clamp(Math.round(yRatio * 100), 5, 35);
    } else {
      band = "middle";
      linePct = clamp(Math.round(yRatio * 100), 40, 62);
    }
  }

  return { band, linePct, hAlign, posPct, customPos };
}

function finalizeCuesToVtt(rawCues) {
  if (!rawCues.length) return "";

  rawCues.sort(
    (a, b) =>
      a.start - b.start ||
      BAND_RANK[a.band] - BAND_RANK[b.band] ||
      (a.layer || 0) - (b.layer || 0) ||
      a.end - b.end ||
      a.n - b.n,
  );

  // Pass 1: Collapse duplicate layers (e.g. border/shadow clones) and per-frame animated signs
  // sharing the exact same text and vertical band within 60ms.
  const deduped = [];
  for (const cue of rawCues) {
    let merged = false;
    for (let i = deduped.length - 1; i >= 0; i--) {
      const prev = deduped[i];
      if (prev.end < cue.start - 60) break;
      if (prev.band === cue.band && prev.text === cue.text && prev.hAlign === cue.hAlign) {
        prev.end = Math.max(prev.end, cue.end);
        merged = true;
        break;
      }
    }
    if (!merged) deduped.push({ ...cue });
  }

  // Pass 2: Merge simultaneous cues in the SAME vertical band + alignment + exact window
  // (never merging top captions into bottom dialogue).
  const grouped = [];
  for (const cue of deduped) {
    let combined = false;
    for (let i = grouped.length - 1; i >= 0; i--) {
      const prev = grouped[i];
      if (prev.start < cue.start - 40) break;
      if (
        prev.band === cue.band &&
        prev.hAlign === cue.hAlign &&
        prev.linePct === cue.linePct &&
        Math.abs(prev.start - cue.start) <= 40 &&
        Math.abs(prev.end - cue.end) <= 40
      ) {
        const existingLines = prev.text.split("\n");
        const incomingLines = cue.text.split("\n");
        const missing = incomingLines.filter((line) => !existingLines.includes(line));
        if (missing.length > 0) {
          prev.text = `${prev.text}\n${missing.join("\n")}`;
        }
        prev.end = Math.max(prev.end, cue.end);
        combined = true;
        break;
      }
    }
    if (!combined) grouped.push({ ...cue });
  }

  // Pass 3: Separate overlapping top captions vertically (line:6%, 14%, 22%, 30%) so two
  // concurrent top signs stack cleanly at the top instead of colliding or falling down.
  const activeTop = [];
  for (const cue of grouped) {
    if (cue.band !== "top") continue;
    for (let i = activeTop.length - 1; i >= 0; i--) {
      if (activeTop[i].end <= cue.start) activeTop.splice(i, 1);
    }
    const desired = cue.linePct ?? 6;
    const taken = new Set(activeTop.map((t) => t.linePct));
    if (taken.has(desired)) {
      const freeSlot = TOP_ROW_SLOTS.find((slot) => !taken.has(slot));
      if (freeSlot !== undefined) cue.linePct = freeSlot;
    }
    activeTop.push({ end: cue.end, linePct: cue.linePct ?? 6 });
  }

  const out = ["WEBVTT", ""];
  for (const c of grouped) {
    const settings = [];
    if (c.linePct !== null && c.linePct !== undefined) {
      settings.push(`line:${c.linePct}%`);
    }
    if (c.customPos || c.linePct !== null || c.hAlign !== "center") {
      settings.push(`position:${c.posPct}%`, `align:${c.hAlign}`);
    }
    const timing = `${vttTime(c.start)} --> ${vttTime(c.end)}${settings.length ? ` ${settings.join(" ")}` : ""}`;
    out.push(timing, c.text, "");
  }
  return grouped.length ? out.join("\n") : "";
}

/**
 * Converts an ASS/SSA script to WebVTT text while preserving top/middle/bottom placement
 * (`\an8`, `\pos`, `[V4+ Styles]` Alignment/MarginV), deduplicating animated/layered frames,
 * and maintaining strict cue order and separation.
 */
export function assToVtt(ass) {
  const lines = String(ass || "").replace(/^\uFEFF/, "").split(/\r?\n/);
  let section = "";
  let playResX = 384;
  let playResY = 288;
  let styleFields = [
    "name", "fontname", "fontsize", "primarycolour", "secondarycolour", "outlinecolour", "backcolour",
    "bold", "italic", "underline", "strikeout", "scalex", "scaley", "spacing", "angle", "borderstyle",
    "outline", "shadow", "alignment", "marginl", "marginr", "marginv", "encoding",
  ];
  let eventFields = ["layer", "start", "end", "style", "name", "marginl", "marginr", "marginv", "effect", "text"];
  const styles = new Map();
  const cues = [];

  for (const line of lines) {
    const sec = /^\s*\[(.+)\]\s*$/.exec(line);
    if (sec) {
      section = sec[1].trim().toLowerCase();
      continue;
    }

    if (section === "script info") {
      const mX = /^PlayResX\s*:\s*(\d+(?:\.\d+)?)/i.exec(line);
      if (mX && Number(mX[1]) > 0) playResX = Number(mX[1]);
      const mY = /^PlayResY\s*:\s*(\d+(?:\.\d+)?)/i.exec(line);
      if (mY && Number(mY[1]) > 0) playResY = Number(mY[1]);
      continue;
    }

    if (section === "v4+ styles" || section === "v4 styles") {
      if (/^Format:/i.test(line)) {
        styleFields = line.slice(line.indexOf(":") + 1).split(",").map((f) => f.trim().toLowerCase());
        continue;
      }
      if (/^Style:/i.test(line)) {
        const parts = line.slice(line.indexOf(":") + 1).split(",");
        if (parts.length < styleFields.length) continue;
        const getS = (name) => {
          const idx = styleFields.indexOf(name);
          return idx >= 0 ? (parts[idx] || "").trim() : "";
        };
        const rawName = getS("name").toLowerCase();
        if (!rawName) continue;
        const rawAlign = Number(getS("alignment"));
        const alignment = section === "v4 styles"
          ? ssaToNumpadAlignment(rawAlign || 2)
          : rawAlign >= 1 && rawAlign <= 9 ? rawAlign : 2;
        const marginV = Number(getS("marginv")) || 0;
        const info = { alignment, marginV };
        styles.set(rawName, info);
        if (rawName.startsWith("*")) styles.set(rawName.slice(1), info);
      }
      continue;
    }

    if (section !== "events") continue;
    if (/^Format:/i.test(line)) {
      eventFields = line.slice(line.indexOf(":") + 1).split(",").map((f) => f.trim().toLowerCase());
      continue;
    }
    if (!/^Dialogue:/i.test(line)) continue;
    const body = line.slice(line.indexOf(":") + 1);
    const parts = [];
    let rest = body;
    for (let i = 0; i < eventFields.length - 1; i++) {
      const c = rest.indexOf(",");
      if (c === -1) break;
      parts.push(rest.slice(0, c));
      rest = rest.slice(c + 1);
    }
    parts.push(rest);
    if (parts.length !== eventFields.length) continue;
    const get = (name) => {
      const idx = eventFields.indexOf(name);
      return idx >= 0 ? parts[idx] : "";
    };

    const start = assTime(get("start") || "");
    const end = assTime(get("end") || "");
    if (start === null || end === null || end <= start) continue;

    const rawText = get("text") || "";
    const text = cleanAssText(rawText);
    if (!text) continue;

    const styleKey = (get("style") || "default").trim().toLowerCase();
    const styleInfo = styles.get(styleKey) || styles.get(styleKey.replace(/^\*/, "")) || null;
    const eventMarginV = Number(get("marginv")) || 0;
    const layer = Number(get("layer")) || 0;
    const placement = resolveCuePlacement(rawText, styleInfo, eventMarginV, playResX, playResY);

    cues.push({
      start,
      end,
      text,
      layer,
      n: cues.length,
      ...placement,
    });
  }

  return finalizeCuesToVtt(cues);
}

/**
 * Converts an SRT containing inline ASS override tags (`{\an8}`, `{\pos(...)}`, `\N`) into
 * clean, properly positioned WebVTT so top captions do not print literal tags or fall to bottom.
 */
function convertTaggedSrtToVtt(srt) {
  const blocks = String(srt || "")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/);
  const cues = [];

  for (const block of blocks) {
    const lines = block.split("\n");
    if (lines.length < 2) continue;
    let tIdx = 0;
    if (/^\s*\d+\s*$/.test(lines[0])) tIdx = 1;
    const timeLine = lines[tIdx] || "";
    const m = /^\s*(\d{1,2}:\d{2}:\d{2}[,.]\d{1,3})\s*-->\s*(\d{1,2}:\d{2}:\d{2}[,.]\d{1,3})/.exec(timeLine);
    if (!m) continue;
    const start = srtTime(m[1]);
    const end = srtTime(m[2]);
    if (start === null || end === null || end <= start) continue;
    const rawText = lines.slice(tIdx + 1).join("\n");
    const text = cleanAssText(rawText);
    if (!text) continue;
    const placement = resolveCuePlacement(rawText, null, 0, 1920, 1080);
    cues.push({
      start,
      end,
      text,
      layer: 0,
      n: cues.length,
      ...placement,
    });
  }

  return finalizeCuesToVtt(cues);
}

/** Whether this Kino plays a subtitle given as inline `text` (apiVersion 25, from our enhancements). */
export function inlineSubtitlesSupported() {
  try {
    if (typeof kino === "undefined") return false;
    if (typeof kino.pluginApiVersion === "number") return kino.pluginApiVersion >= 25;
    return typeof kino.apiVersion === "number" && kino.apiVersion >= 25;
  } catch {
    return false;
  }
}

function declaredFormat(sub) {
  const f = String(sub?.format || "").toLowerCase();
  const ext = String(sub?.url || "").split("?")[0].split("#")[0].toLowerCase();
  if ((f === "vtt" || f === "") && ext.endsWith(".vtt")) return "vtt";
  if ((f === "srt" || f === "") && ext.endsWith(".srt")) return "srt";
  return null;
}

async function toInline(sub, headers, corrId) {
  const resp = await kino.fetch(sub.url, { method: "GET", headers, timeoutMs: FETCH_TIMEOUT_MS });
  if (!resp || !resp.ok) throw new Error(`status ${resp ? resp.status : "?"}`);
  const raw = typeof resp.text === "function" ? resp.text() : String(resp.text || "");
  const kind = sniffSubtitle(raw);
  let text = "";
  let format = "vtt";
  if (kind === "ass") {
    text = assToVtt(raw);
  } else if (kind === "vtt") {
    text = raw.replace(/^\uFEFF/, "");
  } else if (kind === "srt") {
    const clean = raw.replace(/^\uFEFF/, "");
    if (/\{\\?(?:an[1-9]|a\d+|pos\(|move\()/i.test(clean)) {
      text = convertTaggedSrtToVtt(clean);
      format = "vtt";
    } else {
      text = clean;
      format = "srt";
    }
  }
  if (!text || utf8Length(text) > MAX_TEXT_BYTES) throw new Error(`unusable ${kind || "unknown"}`);
  logger.info("resolve", corrId, "subtitle_inline", { lang: sub.lang, kind, format, bytes: text.length });
  return { lang: sub.lang, format, text };
}

/**
 * Turns picked subtitles ({lang, url, format?}) into Kino entries. Plain .vtt/.srt stay as urls; anything else
 * (ASS, odd extensions) is downloaded and converted when this Kino reads inline text. A failed download keeps the url.
 */
export async function materializeSubtitles(subs, headers, corrId) {
  if (!Array.isArray(subs) || subs.length === 0) return [];
  const inline = inlineSubtitlesSupported() && typeof kino !== "undefined" && typeof kino.fetch === "function";
  const jobs = subs.map(async (s) => {
    const known = declaredFormat(s);
    if (known) return { lang: s.lang, url: s.url, format: known };
    if (inline) {
      try {
        return await toInline(s, headers, corrId);
      } catch (err) {
        logger.warn("resolve", corrId, "subtitle_inline_failed", { lang: s.lang, code: String(err?.code || err?.message || "error").slice(0, 60) });
      }
    }
    return { lang: s.lang, url: s.url, format: "vtt" };
  });
  return Promise.all(jobs);
}
