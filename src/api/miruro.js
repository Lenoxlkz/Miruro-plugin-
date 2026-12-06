// Miruro API client built on httpGetJson + SvelteKit devalue decoder.
// Matches endpoints and shapes documented in the Miruro API contract.

import { httpGetJson, BASE_URL } from "../core/http.js";
import { MiruroError, ERROR_KIND } from "../core/errors.js";
import { logger } from "../core/logger.js";
import { decodeSvelteKitData } from "./sveltekit.js";

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_KEYS = 20;
const CACHE_INDEX_KEY = "miruro_cache_index";

export const SHAPE_SEARCH_BROWSE = {
  data: {
    __array: {
      id: "string",
      title: {
        romaji: "string",
        english: { __opt: "string", __nullable: true },
        native: { __opt: "string", __nullable: true },
      },
      format: { __opt: "string", __nullable: true },
      status: { __opt: "string", __nullable: true },
      episode_count: { __opt: "number", __nullable: true },
      season_year: { __opt: "number", __nullable: true },
      average_score: { __opt: "number", __nullable: true },
      is_adult: { __opt: "boolean", __nullable: true },
      cover_url: { __opt: "string", __nullable: true },
    },
  },
  next_cursor: { __opt: "string", __nullable: true },
  has_more: { __opt: "boolean", __nullable: true },
};

export const SHAPE_SVELTEKIT_DATA = {
  type: "string",
};

export const SHAPE_SOURCE_STATUS = {
  status: "string",
  progress_percent: { __opt: "number", __nullable: true },
  available: "boolean",
};

function sanitizeId(raw) {
  const s = String(raw || "")
    .trim()
    .replace(/[^A-Za-z0-9._~-]/g, "_");
  return s.slice(0, 128) || "item";
}

export function slugifyTitle(text) {
  const s = String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || "anime";
}

export function stripHtml(html) {
  if (typeof html !== "string") return "";
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function pickHttpsUrl(url) {
  if (typeof url !== "string") return undefined;
  const trimmed = url.trim();
  return trimmed.startsWith("https://") ? trimmed : undefined;
}

export function encodeItemRef(id, slug) {
  const cleanId = sanitizeId(id);
  const cleanSlug = slugifyTitle(slug || cleanId);
  return `${cleanId}::${cleanSlug}`;
}

export function encodeEpisodeRef(id, slug, epNumber, audio) {
  const cleanId = sanitizeId(id);
  const cleanSlug = slugifyTitle(slug || cleanId);
  const ep = Number(epNumber) || 1;
  const track = audio === "dub" ? "dub" : "sub";
  return `${cleanId}::${cleanSlug}::${ep}::${track}`;
}

export function parseRef(ref) {
  const raw = String(ref || "").trim();
  if (!raw) return { id: "", slug: "anime", ep: null, audio: null };
  const parts = raw.split("::");
  return {
    id: sanitizeId(parts[0] || ""),
    slug: parts[1] ? slugifyTitle(parts[1]) : "anime",
    ep: parts[2] ? Math.max(1, parseInt(parts[2], 10) || 1) : null,
    audio: parts[3] === "dub" ? "dub" : parts[3] === "sub" ? "sub" : null,
  };
}

function extractFirstPositiveInt(arr) {
  if (!Array.isArray(arr)) return 0;
  for (let i = 0; i < arr.length; i++) {
    const n = Number(arr[i]);
    if (Number.isInteger(n) && n > 0 && n <= 2147483647) return n;
  }
  return 0;
}

function extractFirstImdb(arr) {
  if (!Array.isArray(arr)) return "";
  for (let i = 0; i < arr.length; i++) {
    const s = String(arr[i] || "").trim();
    if (/^tt[0-9]{7,10}$/.test(s)) return s;
  }
  return "";
}

export function normalizeAnimeItem(raw, extra = {}) {
  if (!raw || typeof raw !== "object") return null;
  const id = sanitizeId(raw.id || raw.animeId || raw.slug || "");
  if (!id || id === "item") return null;

  const titleObj = raw.title && typeof raw.title === "object" ? raw.title : null;
  const titleStr =
    (titleObj
      ? titleObj.english || titleObj.romaji || titleObj.native
      : typeof raw.title === "string"
        ? raw.title
        : raw.name) || id;

  const romaji = titleObj?.romaji || titleStr;
  const slug = String(raw.slug || slugifyTitle(romaji));
  const format = String(raw.format || "TV").toUpperCase();
  const kind = format === "MOVIE" ? "movie" : "series";

  const ext = raw.external_ids && typeof raw.external_ids === "object" ? raw.external_ids : {};
  const tmdb =
    (Number.isInteger(raw.tmdb) && raw.tmdb > 0 ? raw.tmdb : 0) ||
    extractFirstPositiveInt(ext.tmdb_tv) ||
    extractFirstPositiveInt(ext.tmdb_movie) ||
    extractFirstPositiveInt(ext.tmdb);
  const imdb =
    (typeof raw.imdb === "string" && /^tt[0-9]{7,10}$/.test(raw.imdb) ? raw.imdb : "") ||
    extractFirstImdb(ext.imdb);

  const ids = {};
  if (tmdb > 0) ids.tmdb = tmdb;
  if (imdb) ids.imdb = imdb;

  const scoreRaw = typeof raw.average_score === "number" ? raw.average_score : Number(raw.score || 0);
  const rating =
    scoreRaw > 0 && scoreRaw <= 100
      ? Math.round((scoreRaw > 10 ? scoreRaw / 10 : scoreRaw) * 10) / 10
      : null;

  const yearNum = Number(raw.season_year || raw.year || 0);
  const year = yearNum >= 1950 && yearNum <= 2100 ? String(yearNum) : undefined;

  const badges = [];
  if (format) badges.push(format);
  if (raw.episode_counts?.sub) badges.push(`SUB ${raw.episode_counts.sub}`);
  if (raw.episode_counts?.dub) badges.push(`DUB ${raw.episode_counts.dub}`);

  const genres = Array.isArray(raw.genres)
    ? raw.genres
        .map((g) => (typeof g === "string" ? g : g?.name || ""))
        .filter(Boolean)
        .slice(0, 6)
    : [];

  const overview = stripHtml(raw.description || raw.overview || "").slice(0, 1200);
  const poster = pickHttpsUrl(raw.cover_url || raw.poster || raw.image);
  const backdrop = pickHttpsUrl(raw.banner_url || raw.background_url || raw.backdrop || poster);

  const item = {
    id,
    ref: encodeItemRef(id, slug),
    title: String(titleStr).slice(0, 200),
    kind,
    ...(year ? { year } : {}),
    ...(poster ? { poster } : {}),
    ...(backdrop ? { backdrop } : {}),
    ...(overview ? { overview } : {}),
    ...(genres.length ? { genres } : {}),
    ...(rating !== null ? { rating } : {}),
    ...(Number.isInteger(raw.episode_duration_minutes) && raw.episode_duration_minutes > 0
      ? { runtimeMinutes: raw.episode_duration_minutes }
      : {}),
    ...(Object.keys(ids).length ? { ids } : {}),
    ...(badges.length ? { badges: badges.slice(0, 4) } : {}),
    ...(raw.is_adult === true ? { adult: true } : {}),
    ...extra,
  };

  return item;
}

function readCache(key) {
  try {
    if (typeof kino === "undefined" || !kino.storage) return null;
    const raw = kino.storage.get(`miruro_cache_${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (typeof parsed.ts !== "number" || Date.now() - parsed.ts > CACHE_TTL_MS) {
      kino.storage.remove(`miruro_cache_${key}`);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  try {
    if (typeof kino === "undefined" || !kino.storage) return;
    const payload = JSON.stringify({ ts: Date.now(), data });
    if (payload.length > 60000) return;

    let idx = [];
    try {
      const rawIdx = kino.storage.get(CACHE_INDEX_KEY);
      if (rawIdx) idx = JSON.parse(rawIdx);
      if (!Array.isArray(idx)) idx = [];
    } catch {
      idx = [];
    }

    if (!idx.includes(key)) idx.push(key);
    while (idx.length > MAX_CACHE_KEYS) {
      const oldest = idx.shift();
      if (oldest) kino.storage.remove(`miruro_cache_${oldest}`);
    }
    kino.storage.set(CACHE_INDEX_KEY, JSON.stringify(idx));
    kino.storage.set(`miruro_cache_${key}`, payload);
  } catch {
    // Ignore storage quota issues
  }
}

export function clearMiruroCache() {
  try {
    if (typeof kino === "undefined" || !kino.storage) return;
    const rawIdx = kino.storage.get(CACHE_INDEX_KEY);
    if (rawIdx) {
      const idx = JSON.parse(rawIdx);
      if (Array.isArray(idx)) {
        for (let i = 0; i < idx.length; i++) {
          kino.storage.remove(`miruro_cache_${idx[i]}`);
        }
      }
    }
    kino.storage.remove(CACHE_INDEX_KEY);
  } catch {
    // Ignore
  }
}

function looksLikeAnimeEntry(x) {
  if (!x || typeof x !== "object" || Array.isArray(x)) return false;
  return (
    typeof x.id === "string" &&
    (typeof x.title === "string" || (x.title && typeof x.title === "object")) &&
    (typeof x.cover_url === "string" ||
      typeof x.poster === "string" ||
      typeof x.format === "string" ||
      typeof x.episode_count === "number")
  );
}

/**
 * Recursively collects unique anime-shaped objects from hydrated SvelteKit nodes.
 */
export function extractAnimeListFromNodes(mergedOrNodes, limit = 40) {
  const out = [];
  const seen = new Set();
  const visited = new Set();

  function walk(node, depth) {
    if (!node || typeof node !== "object" || depth > 7 || out.length >= limit) return;
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length && out.length < limit; i++) {
        const el = node[i];
        if (looksLikeAnimeEntry(el)) {
          const item = normalizeAnimeItem(el);
          if (item && !seen.has(item.id)) {
            seen.add(item.id);
            out.push(item);
          }
        } else {
          walk(el, depth + 1);
        }
      }
      return;
    }

    if (looksLikeAnimeEntry(node)) {
      const item = normalizeAnimeItem(node);
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        out.push(item);
      }
    }

    const keys = Object.keys(node);
    for (let i = 0; i < keys.length && out.length < limit; i++) {
      walk(node[keys[i]], depth + 1);
    }
  }

  walk(mergedOrNodes, 0);
  return out;
}

export async function searchBrowse({ q = "", limit = 20, type = "ANIME", cursor = "" } = {}, ctx = {}) {
  await null;
  const params = new URLSearchParams();
  if (q) params.set("q", String(q).trim().slice(0, 200));
  params.set("limit", String(Math.min(40, Math.max(1, Number(limit) || 20))));
  params.set("type", type || "ANIME");
  if (cursor) params.set("cursor", String(cursor));

  const data = await httpGetJson(`/api/search/browse?${params.toString()}`, {
    op: ctx.op || "search",
    corrId: ctx.corrId,
    shape: SHAPE_SEARCH_BROWSE,
  });

  const items = Array.isArray(data?.data) ? data.data.map((x) => normalizeAnimeItem(x)).filter(Boolean) : [];
  return {
    items,
    next: data?.has_more && data?.next_cursor ? String(data.next_cursor) : null,
  };
}

export async function fetchSvelteKitPage(path, ctx = {}, followRedirect = true) {
  await null;
  const raw = await httpGetJson(path, {
    op: ctx.op || "sveltekit",
    corrId: ctx.corrId,
    shape: SHAPE_SVELTEKIT_DATA,
  });

  const decoded = decodeSvelteKitData(raw);
  if (decoded.redirect && followRedirect) {
    const loc = decoded.redirect;
    let targetPath = loc;
    if (loc.startsWith("https://miruro.cx/")) {
      targetPath = loc.slice("https://miruro.cx".length);
    } else if (!loc.startsWith("/")) {
      return decoded;
    }
    const cleanTarget = targetPath.split("?")[0].replace(/\/__data\.json$/, "");
    const query = targetPath.includes("?") ? targetPath.slice(targetPath.indexOf("?")) : "?x-sveltekit-invalidated=01";
    const nextPath = `${cleanTarget}/__data.json${query}`;
    logger.info(ctx.op || "sveltekit", ctx.corrId || "-", "follow_redirect", { to: cleanTarget });
    return fetchSvelteKitPage(nextPath, ctx, false);
  }
  return decoded;
}

export async function fetchDiscover(ctx = {}) {
  await null;
  const cached = readCache("discover");
  if (cached) return cached;

  const decoded = await fetchSvelteKitPage("/discover/__data.json?x-sveltekit-invalidated=01", ctx);
  const items = extractAnimeListFromNodes(decoded.merged, 36);
  const result = { items, raw: decoded.merged };
  if (items.length > 0) writeCache("discover", result);
  return result;
}

export async function fetchTrending({ season = "", year = "" } = {}, ctx = {}) {
  await null;
  const cacheKey = `trending_${season || "cur"}_${year || "cur"}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams({ "x-sveltekit-invalidated": "01" });
  if (season) params.set("season", String(season).toUpperCase());
  if (year) params.set("year", String(year));

  const decoded = await fetchSvelteKitPage(`/trending/__data.json?${params.toString()}`, ctx);
  const items = extractAnimeListFromNodes(decoded.merged, 36);
  const result = { items, raw: decoded.merged };
  if (items.length > 0) writeCache(cacheKey, result);
  return result;
}

export async function fetchSchedule(ctx = {}) {
  await null;
  const cached = readCache("schedule");
  if (cached) return cached;

  const decoded = await fetchSvelteKitPage("/schedule/__data.json?x-sveltekit-invalidated=01", ctx);
  const items = extractAnimeListFromNodes(decoded.merged, 36);
  const result = { items, raw: decoded.merged };
  if (items.length > 0) writeCache("schedule", result);
  return result;
}

function findPrimaryAnimeObject(merged, targetId) {
  if (!merged || typeof merged !== "object") return null;
  if (looksLikeAnimeEntry(merged) && (!targetId || merged.id === targetId)) return merged;

  const visited = new Set();
  function walk(node, depth) {
    if (!node || typeof node !== "object" || depth > 5) return null;
    if (visited.has(node)) return null;
    visited.add(node);

    if (looksLikeAnimeEntry(node)) {
      if (!targetId || sanitizeId(node.id) === sanitizeId(targetId)) return node;
    }

    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        const hit = walk(node[i], depth + 1);
        if (hit) return hit;
      }
      return null;
    }

    const priorityKeys = ["anime", "info", "media", "show", "details", "data"];
    for (let i = 0; i < priorityKeys.length; i++) {
      if (node[priorityKeys[i]]) {
        const hit = walk(node[priorityKeys[i]], depth + 1);
        if (hit) return hit;
      }
    }

    const keys = Object.keys(node);
    for (let i = 0; i < keys.length; i++) {
      const hit = walk(node[keys[i]], depth + 1);
      if (hit) return hit;
    }
    return null;
  }

  return walk(merged, 0);
}

function extractRawEpisodes(merged) {
  if (!merged || typeof merged !== "object") return [];
  const visited = new Set();
  const candidates = [];

  function walk(node, depth) {
    if (!node || typeof node !== "object" || depth > 6) return;
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      if (
        node.length > 0 &&
        node[0] &&
        typeof node[0] === "object" &&
        ("episode" in node[0] || "number" in node[0] || "ep" in node[0] || "episodeNumber" in node[0])
      ) {
        candidates.push(...node);
        return;
      }
      for (let i = 0; i < node.length; i++) walk(node[i], depth + 1);
      return;
    }

    const keys = Object.keys(node);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (k === "episodes" && Array.isArray(node[k])) {
        candidates.push(...node[k]);
      } else {
        walk(node[k], depth + 1);
      }
    }
  }

  walk(merged, 0);
  return candidates;
}

export async function fetchInfo(refOrId, maybeSlug, ctx = {}) {
  await null;
  const parsed = parseRef(refOrId);
  const id = parsed.id || sanitizeId(refOrId);
  const slug = maybeSlug || parsed.slug || "anime";
  if (!id) {
    throw new MiruroError("not_found", ERROR_KIND.NOT_FOUND, "Missing anime id");
  }

  const cacheKey = `info_${id}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const path = `/info/${encodeURIComponent(id)}/${encodeURIComponent(slug)}/__data.json?x-sveltekit-invalidated=01`;
  const decoded = await fetchSvelteKitPage(path, ctx);
  const rawAnime = findPrimaryAnimeObject(decoded.merged, id) || decoded.merged?.anime || decoded.merged;
  const normalized = normalizeAnimeItem({ id, slug, ...(rawAnime || {}) });

  const rawEps = extractRawEpisodes(decoded.merged);
  const episodes = [];
  const seenEp = new Set();
  for (let i = 0; i < rawEps.length; i++) {
    const e = rawEps[i];
    if (!e || typeof e !== "object") continue;
    const num = Number(e.number ?? e.episode ?? e.ep ?? e.episodeNumber ?? i + 1);
    if (!Number.isFinite(num) || num <= 0) continue;
    if (seenEp.has(num)) continue;
    seenEp.add(num);
    episodes.push({
      id: `${id}-ep-${num}`,
      ref: encodeEpisodeRef(id, slug, num, "sub"),
      season: 1,
      number: Math.floor(num),
      title: String(e.title || e.name || `Episodio ${Math.floor(num)}`).slice(0, 140),
      ...(pickHttpsUrl(e.thumbnail || e.image) ? { poster: pickHttpsUrl(e.thumbnail || e.image) } : {}),
    });
  }

  if (episodes.length === 0) {
    const count = Math.max(1, Math.min(200, Number(rawAnime?.episode_count || rawAnime?.episodesCount || 12)));
    for (let n = 1; n <= count; n++) {
      episodes.push({
        id: `${id}-ep-${n}`,
        ref: encodeEpisodeRef(id, slug, n, "sub"),
        season: 1,
        number: n,
        title: `Episodio ${n}`,
      });
    }
  }

  episodes.sort((a, b) => a.number - b.number);

  const result = {
    item: normalized,
    episodes,
    raw: decoded.merged,
  };
  if (normalized) writeCache(cacheKey, result);
  return result;
}

export async function fetchWatch(id, slug, { ep = 1, audio = "sub" } = {}, ctx = {}) {
  await null;
  const cleanId = sanitizeId(id);
  const cleanSlug = slugifyTitle(slug || "anime");
  const params = new URLSearchParams({
    ep: String(ep || 1),
    audio: audio === "dub" ? "dub" : "sub",
    "x-sveltekit-invalidated": "01",
  });
  const path = `/watch/${encodeURIComponent(cleanId)}/${encodeURIComponent(cleanSlug)}/__data.json?${params.toString()}`;
  const decoded = await fetchSvelteKitPage(path, ctx, true);
  return {
    merged: decoded.merged,
    nodes: decoded.nodes,
    watchUrl: `${BASE_URL}/watch/${encodeURIComponent(cleanId)}/${encodeURIComponent(cleanSlug)}?ep=${encodeURIComponent(String(ep || 1))}&audio=${audio === "dub" ? "dub" : "sub"}`,
  };
}

export async function fetchSourceStatus({ id, n = 1, track = "sub" } = {}, ctx = {}) {
  await null;
  const params = new URLSearchParams({
    id: String(id),
    n: String(n),
    track: track === "dub" ? "dub" : "sub",
  });
  return httpGetJson(`/api/source-status?${params.toString()}`, {
    op: ctx.op || "sourceStatus",
    corrId: ctx.corrId,
    shape: SHAPE_SOURCE_STATUS,
    retries: 0,
  });
}
