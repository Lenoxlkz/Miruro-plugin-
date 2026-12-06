// Side-subtitle helpers: Miruro's soft-sub providers ship ASS/SSA files (sometimes behind an
// image-looking extension such as .jpeg), which Kino's player does not read. From apiVersion 25 a
// stream's subtitle may carry its own `text` in "vtt" or "srt", so the plugin downloads the file,
// sniffs what it really is and converts ASS to WebVTT.

import { logger } from "../core/logger.js";

export const MAX_TEXT_BYTES = 2000000;
const FETCH_TIMEOUT_MS = 6000;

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
  const ms = ((+m[1] * 60 + +m[2]) * 60 + +m[3]) * 1000 + +frac;
  return ms;
}

function vttTime(ms) {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  const p = (n, w) => String(n).padStart(w, "0");
  return `${p(h, 2)}:${p(m, 2)}:${p(s, 2)}.${p(r, 3)}`;
}

function cleanAssText(raw) {
  // A {\p1} block is a vector drawing, not words.
  if (/\{[^}]*\\p[1-9]/.test(raw)) return "";
  let t = raw
    .replace(/\{[^}]*\}/g, "")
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

/** Converts an ASS/SSA script to WebVTT text (dialogue only, styling dropped). */
export function assToVtt(ass) {
  const lines = String(ass || "").replace(/^\uFEFF/, "").split(/\r?\n/);
  let inEvents = false;
  let fields = ["layer", "start", "end", "style", "name", "marginl", "marginr", "marginv", "effect", "text"];
  const cues = [];
  for (const line of lines) {
    const sec = /^\s*\[(.+)\]\s*$/.exec(line);
    if (sec) {
      inEvents = sec[1].trim().toLowerCase() === "events";
      continue;
    }
    if (!inEvents) continue;
    if (/^Format:/i.test(line)) {
      fields = line.slice(line.indexOf(":") + 1).split(",").map((f) => f.trim().toLowerCase());
      continue;
    }
    if (!/^Dialogue:/i.test(line)) continue;
    const body = line.slice(line.indexOf(":") + 1);
    const parts = [];
    let rest = body;
    for (let i = 0; i < fields.length - 1; i++) {
      const c = rest.indexOf(",");
      if (c === -1) break;
      parts.push(rest.slice(0, c));
      rest = rest.slice(c + 1);
    }
    parts.push(rest);
    if (parts.length !== fields.length) continue;
    const get = (name) => parts[fields.indexOf(name)];
    const start = assTime(get("start") || "");
    const end = assTime(get("end") || "");
    if (start === null || end === null || end <= start) continue;
    const text = cleanAssText(get("text") || "");
    if (!text) continue;
    cues.push({ start, end, text, n: cues.length });
  }
  cues.sort((a, b) => a.start - b.start || a.n - b.n);
  const out = ["WEBVTT", ""];
  for (const c of cues) {
    out.push(`${vttTime(c.start)} --> ${vttTime(c.end)}`, c.text, "");
  }
  return cues.length ? out.join("\n") : "";
}

/** Whether this Kino plays a subtitle given as inline `text` (apiVersion 25, from our enhancements). */
export function inlineSubtitlesSupported() {
  try {
    return typeof kino !== "undefined" && typeof kino.pluginApiVersion === "number" && kino.pluginApiVersion >= 25;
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
  if (kind === "ass") text = assToVtt(raw);
  else if (kind === "vtt") text = raw.replace(/^\uFEFF/, "");
  else if (kind === "srt") {
    text = raw.replace(/^\uFEFF/, "");
    format = "srt";
  }
  if (!text || utf8Length(text) > MAX_TEXT_BYTES) throw new Error(`unusable ${kind || "unknown"}`);
  logger.info("resolve", corrId, "subtitle_inline", { lang: sub.lang, kind, bytes: text.length });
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
