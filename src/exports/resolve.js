// Playback resolver export (`resolve`) for Miruro episodes/movies.
// Strictly validates watch data, extracts direct streams, or falls back to kino.browser.capture.

import { withExportMiddleware } from "../core/middleware.js";
import { MiruroError, ERROR_KIND } from "../core/errors.js";
import { logger } from "../core/logger.js";
import { materializeSubtitles } from "../api/subtitles.js";
import { BASE_URL, getAuthHeaders, isMiruroHost } from "../core/http.js";
import {
  fetchWatch,
  getPreferredAudio,
  parseRef,
  encodeEpisodeRef,
} from "../api/miruro.js";

const MAX_CANDIDATES = 8;

/**
 * Miruro's /watch page settles `sourcesData` as:
 *   { tracks: [{ track: "ssub"|"sub"|"dub", providers: [{ provider, subtitles: [{language,label,file,default}],
 *     servers: [{ server, headers: {Referer, Origin?}, streams: [{ url, format: "hls"|"mp4" }] }] }] }],
 *     providerOrder: [...] }
 * Servers with only an embed page (no streams) are iframe players and are skipped here.
 * Each server's `headers` are what its CDN checks (one family answers 403 without Origin), so they are kept verbatim.
 */
function findSourcesData(merged, nodes) {
  if (merged && merged.sourcesData && typeof merged.sourcesData === "object") return merged.sourcesData;
  const list = Array.isArray(nodes) ? nodes : [];
  for (let i = 0; i < list.length; i++) {
    const n = list[i];
    if (n && typeof n === "object" && n.sourcesData && typeof n.sourcesData === "object") return n.sourcesData;
  }
  return null;
}

function trackPlan(audio) {
  // Soft subs first (selectable language, converted from ASS when needed), then burned-in, then the other audio.
  return audio === "dub" ? ["dub", "ssub", "sub"] : ["ssub", "sub", "dub"];
}

function headerValue(h, name) {
  if (!h || typeof h !== "object") return "";
  const keys = Object.keys(h);
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].toLowerCase() === name.toLowerCase() && typeof h[keys[i]] === "string") return h[keys[i]].trim();
  }
  return "";
}

function subtitleLang(s) {
  const lang = String(s?.language || s?.lang || "").toLowerCase();
  const label = String(s?.label || "").toLowerCase();
  if (
    lang === "es" ||
    lang === "spa" ||
    lang.startsWith("es-") ||
    label.includes("spanish") ||
    label.includes("español") ||
    label.includes("latino") ||
    label.includes("castellano")
  ) {
    return "es";
  }
  if (lang === "en" || lang === "eng" || lang.startsWith("en-") || label.includes("english")) return "en";
  if (lang === "pt" || lang === "por" || lang.startsWith("pt-") || label.includes("portug")) return "pt";
  return "";
}

function pickSubtitles(subs) {
  if (!Array.isArray(subs)) return [];
  const out = [];
  const seen = new Set();
  const order = ["es", "en", "pt"];
  for (let o = 0; o < order.length; o++) {
    for (let i = 0; i < subs.length; i++) {
      const s = subs[i];
      const rawFile = typeof s?.file === "string" ? s.file : typeof s?.url === "string" ? s.url : "";
      const file = rawFile.trim();
      if (!file.startsWith("https://") || seen.has(file) || subtitleLang(s) !== order[o]) continue;
      seen.add(file);
      out.push({ lang: order[o], url: file, format: String(s?.format || "").toLowerCase() });
      if (out.length >= 6) return out;
    }
  }
  return out;
}

function collectCandidates(sourcesData, audio) {
  const tracks = Array.isArray(sourcesData?.tracks) ? sourcesData.tracks : [];
  const order = Array.isArray(sourcesData?.providerOrder) ? sourcesData.providerOrder : [];
  const rank = (p) => {
    const i = order.indexOf(p?.provider);
    return i === -1 ? order.length : i;
  };
  const seen = new Set();
  const out = [];
  // A soft-sub stream with none of our languages would play with no subtitles at all: keep it as a last resort.
  const bare = [];
  const plan = trackPlan(audio);
  for (let t = 0; t < plan.length; t++) {
    for (let i = 0; i < tracks.length; i++) {
      const tr = tracks[i];
      if (!tr || tr.track !== plan[t]) continue;
      const providers = (Array.isArray(tr.providers) ? tr.providers.slice() : []).sort((a, b) => rank(a) - rank(b));
      for (let p = 0; p < providers.length; p++) {
        const prov = providers[p];
        const subs = pickSubtitles(prov?.subtitles);
        const servers = Array.isArray(prov?.servers) ? prov.servers : [];
        for (let s = 0; s < servers.length; s++) {
          const srv = servers[s];
          const streams = Array.isArray(srv?.streams) ? srv.streams : [];
          for (let k = 0; k < streams.length; k++) {
            const url = typeof streams[k]?.url === "string" ? streams[k].url.trim() : "";
            const format = String(streams[k]?.format || "").toLowerCase();
            if (!url.startsWith("https://") || (format !== "hls" && format !== "mp4") || seen.has(url)) continue;
            seen.add(url);
            const headers = {};
            const referer = headerValue(srv.headers, "Referer");
            const origin = headerValue(srv.headers, "Origin");
            if (referer) headers.Referer = referer;
            if (origin) headers.Origin = origin;
            (tr.track === "ssub" && subs.length === 0 ? bare : out).push({
              url,
              mime: format === "hls" ? "application/x-mpegURL" : "video/mp4",
              headers,
              subtitles: subs,
              label: `${tr.track.toUpperCase()} · ${String(prov?.provider || "miruro")} · ${String(srv?.server || "")}`.slice(0, 40),
            });
          }
        }
      }
    }
  }
  return out.concat(bare);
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
    return { ...explicitHeaders };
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

  const authHeaders = getAuthHeaders(watchData.watchUrl);
  const sourcesData = findSourcesData(watchData.merged, watchData.nodes);
  const candidates = sourcesData ? collectCandidates(sourcesData, audio).slice(0, MAX_CANDIDATES) : [];
  logger.info("resolve", ctx.corrId, "sources", { ep, audio, candidates: candidates.length });

  if (candidates.length > 0) {
    const toStream = (c) => ({
      url: c.url,
      mime: c.mime,
      label: c.label,
      headers: { ...c.headers, ...(authHeaders["User-Agent"] ? { "User-Agent": authHeaders["User-Agent"] } : {}) },
    });
    const primary = candidates[0];
    const subtitles = await materializeSubtitles(primary.subtitles, primary.headers, ctx.corrId);
    return {
      ...toStream(primary),
      ...(subtitles.length ? { subtitles } : {}),
      alternatives: [
        ...candidates.slice(1).map(toStream),
        ...buildAudioAlternatives(parsed.id, parsed.slug, ep, audio),
      ],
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

    // KinoBrowserCapture answers { media: [{url, mime, headers}], subtitles, finalUrl }.
    const media = Array.isArray(captured?.media) ? captured.media.find((m) => typeof m?.url === "string" && m.url.startsWith("https://")) : null;
    const streamUrl = media ? media.url : null;

    if (streamUrl) {
      const resolvedHeaders = buildStreamHeaders(streamUrl, media.headers, authHeaders);
      return {
        url: streamUrl,
        ...(resolvedHeaders ? { headers: resolvedHeaders } : {}),
        ...(media.mime ? { mime: media.mime } : {}),
        ...(Array.isArray(captured.subtitles) && captured.subtitles.length
          ? { subtitles: captured.subtitles.slice(0, 10).map((s) => ({ lang: s.lang || "und", url: s.url })) }
          : {}),
        alternatives: buildAudioAlternatives(parsed.id, parsed.slug, ep, audio),
      };
    }
  }

  throw new MiruroError("not_found", ERROR_KIND.NOT_FOUND, "No playable stream extracted");
});
