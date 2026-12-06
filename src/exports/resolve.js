// Playback resolver export (`resolve`) for Miruro episodes/movies.
// Strictly validates watch data, extracts direct streams, or falls back to kino.browser.capture.

import { withExportMiddleware } from "../core/middleware.js";
import { MiruroError, ERROR_KIND } from "../core/errors.js";
import { logger } from "../core/logger.js";
import { BASE_URL, getAuthHeaders, isMiruroHost } from "../core/http.js";
import {
  fetchWatch,
  fetchSourceStatus,
  getPreferredAudio,
  parseRef,
  encodeEpisodeRef,
} from "../api/miruro.js";

const STREAM_URL_RE = /^https:\/\/[^\s"'<>]+(?:\.m3u8|\.mp4|\.mpd|\/playlist|\/master|manifest)/i;

function collectWatchStreams(merged) {
  const streams = [];
  const subtitles = [];
  let skip = null;
  const visited = new Set();

  function walk(node, depth) {
    if (!node || typeof node !== "object" || depth > 8) return;
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) walk(node[i], depth + 1);
      return;
    }

    const candidateUrl = node.url || node.file || node.src || node.streamUrl || node.hls || node.link;
    if (typeof candidateUrl === "string" && candidateUrl.startsWith("https://")) {
      const lower = candidateUrl.toLowerCase();
      const kind = String(node.kind || node.type || "").toLowerCase();
      if (kind === "captions" || kind === "subtitles" || lower.endsWith(".vtt") || lower.endsWith(".srt") || lower.endsWith(".ass")) {
        subtitles.push({
          url: candidateUrl,
          lang: String(node.lang || node.language || node.srclang || "en").slice(0, 12),
          label: String(node.label || node.lang || "Subtitles").slice(0, 40),
        });
      } else if (STREAM_URL_RE.test(candidateUrl) || node.isM3U8 === true || lower.includes("m3u8") || lower.includes(".mp4")) {
        streams.push({
          url: candidateUrl,
          label: String(node.quality || node.server || node.label || node.name || "Miruro").slice(0, 40),
          headers: node.headers && typeof node.headers === "object" ? node.headers : undefined,
        });
      }
    }

    if (!skip && node.intro && typeof node.intro === "object") {
      const start = Number(node.intro.start);
      const end = Number(node.intro.end);
      if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
        skip = { intro: { start: Math.floor(start), end: Math.floor(end) } };
      }
    }

    const keys = Object.keys(node);
    for (let i = 0; i < keys.length; i++) {
      walk(node[keys[i]], depth + 1);
    }
  }

  walk(merged, 0);
  return { streams, subtitles, skip };
}

function buildAudioAlternatives(id, slug, ep, currentAudio) {
  const otherAudio = currentAudio === "dub" ? "sub" : "dub";
  return [
    {
      label: otherAudio === "dub" ? "Doblado (DUB)" : "Subtitulado (SUB)",
      ref: encodeEpisodeRef(id, slug, ep, otherAudio),
      lazy: true,
    },
  ];
}

function buildStreamHeaders(streamUrl, explicitHeaders, authHeaders) {
  if (explicitHeaders && typeof explicitHeaders === "object") {
    const clean = { ...explicitHeaders };
    delete clean.Origin;
    delete clean.origin;
    return clean;
  }
  if (isMiruroHost(streamUrl)) {
    return {
      Referer: `${BASE_URL}/`,
      "User-Agent": authHeaders["User-Agent"],
    };
  }
  return undefined;
}

export const resolve = withExportMiddleware("resolve", async (ctx, ref, options = {}) => {
  await null;
  const parsed = parseRef(ref);
  if (!parsed.id) {
    throw new MiruroError("not_found", ERROR_KIND.NOT_FOUND, "Missing episode reference");
  }

  const ep = parsed.ep || Number(options?.episode || 1) || 1;
  const audio = parsed.audio || getPreferredAudio();

  const watchData = await fetchWatch(parsed.id, parsed.slug, { ep, audio }, ctx);

  // Strict source-status validation probe (non-blocking if player backend is transitioning)
  try {
    await fetchSourceStatus({ id: parsed.id, n: ep, track: audio }, ctx);
  } catch (err) {
    logger.warn("resolve", ctx.corrId, "source_status_skip", {
      kind: err?.kind || "ERR",
    });
  }

  const extracted = collectWatchStreams(watchData.merged);
  const authHeaders = getAuthHeaders(watchData.watchUrl);

  if (extracted.streams.length > 0) {
    const primary = extracted.streams[0];
    const primaryHeaders = buildStreamHeaders(primary.url, primary.headers, authHeaders);
    const rest = extracted.streams.slice(1, 5).map((s) => {
      const hdrs = buildStreamHeaders(s.url, s.headers, authHeaders);
      return {
        url: s.url,
        label: s.label,
        ...(hdrs ? { headers: hdrs } : {}),
      };
    });

    return {
      url: primary.url,
      ...(primaryHeaders ? { headers: primaryHeaders } : {}),
      ...(extracted.subtitles.length ? { subtitles: extracted.subtitles.slice(0, 10) } : {}),
      ...(extracted.skip ? { skip: extracted.skip } : {}),
      alternatives: [...rest, ...buildAudioAlternatives(parsed.id, parsed.slug, ep, audio)],
    };
  }

  // Fallback: hidden WebView capture when stream manifests load dynamically on /watch/
  if (typeof kino !== "undefined" && kino.browser && typeof kino.browser.capture === "function") {
    logger.info("resolve", ctx.corrId, "browser_capture_start", { ep, audio });
    const captureHeaders = {
      Referer: `${BASE_URL}/`,
      "User-Agent": authHeaders["User-Agent"],
      ...(authHeaders.Cookie ? { Cookie: authHeaders.Cookie } : {}),
    };
    const captured = await kino.browser.capture(watchData.watchUrl, {
      timeoutMs: 20000,
      headers: captureHeaders,
    });

    const streamUrl =
      captured?.url ||
      (Array.isArray(captured?.urls) ? captured.urls.find((u) => typeof u === "string" && u.startsWith("https://")) : null);

    if (streamUrl) {
      const resolvedHeaders = buildStreamHeaders(streamUrl, captured.headers, authHeaders);
      return {
        url: streamUrl,
        ...(resolvedHeaders ? { headers: resolvedHeaders } : {}),
        ...(Array.isArray(captured.subtitles) && captured.subtitles.length
          ? { subtitles: captured.subtitles }
          : {}),
        alternatives: buildAudioAlternatives(parsed.id, parsed.slug, ep, audio),
      };
    }
  }

  throw new MiruroError("not_found", ERROR_KIND.NOT_FOUND, "No playable stream extracted");
});
