// Miruro API client built on httpGetJson + SvelteKit devalue decoder.
// Uses tolerant validation on catalog/list endpoints and strict validation on player/watch routes.

import { httpGetJson, BASE_URL, getImageHeaders, markSessionExpired } from "../core/http.js";
import { MiruroError, ERROR_KIND } from "../core/errors.js";
import { logger, isEnglish } from "../core/logger.js";
import { decodeSvelteKitData } from "./sveltekit.js";

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_KEYS = 20;
const CACHE_INDEX_KEY = "miruro_cache_index";

// Tolerant list validation: keeps search/catalog working even if optional metadata varies or is omitted.
export const SHAPE_SEARCH_BROWSE = {
  data: {
    __array: {
      id: ["string", "number"],
      title: { __opt: ["string", "object"], __nullable: true },
    },
  },
  next_cursor: { __opt: "string", __nullable: true },
  has_more: { __opt: "boolean", __nullable: true },
};

// Tolerant SvelteKit envelope for catalog/list/info pages.
export const SHAPE_SVELTEKIT_DATA = {
  type: "string",
};

// Strict validation for player / watch & source-status routes.
export const SHAPE_WATCH_ENVELOPE = {
  type: "string",
};

export const SHAPE_SOURCE_STATUS = {
  status: "string",
  progress_percent: { __opt: "number", __nullable: true },
  available: "boolean",
};

export function getPreferredAudio() {
  try {
    if (typeof kino !== "undefined" && kino.config) {
      const pref = String(kino.config.get("audioPref") || "").toLowerCase();
      if (pref === "dub") return "dub";
    }
  } catch {
    // Ignore config error
  }
  return "sub";
}

export function sanitizeId(raw) {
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

export function cleanSlug(rawSlug, fallbackTitle) {
  if (typeof rawSlug === "string") {
    const trimmed = rawSlug.trim().toLowerCase().replace(/^\/+|\/+$/g, "");
    if (/^[a-z0-9][a-z0-9._~-]{0,127}$/.test(trimmed)) {
      return trimmed;
    }
  }
  return slugifyTitle(fallbackTitle);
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
  const safeSlug = cleanSlug(slug, cleanId);
  return `${cleanId}::${safeSlug}`;
}

export function encodeEpisodeRef(id, slug, epNumber, audio) {
  const cleanId = sanitizeId(id);
  const safeSlug = cleanSlug(slug, cleanId);
  const ep = Math.max(1, Math.floor(Number(epNumber) || 1));
  const track = audio === "dub" ? "dub" : "sub";
  return `${cleanId}::${safeSlug}::${ep}::${track}`;
}

export function parseRef(ref) {
  const raw = String(ref || "").trim();
  if (!raw) return { id: "", slug: "anime", ep: null, audio: null };
  if (raw.startsWith("/info/") || raw.startsWith("/watch/")) {
    const segs = raw.split("?")[0].split("/").filter(Boolean);
    const id = sanitizeId(segs[1] || "");
    const slug = cleanSlug(segs[2] || "", id);
    let ep = null;
    let audio = null;
    if (raw.includes("?")) {
      try {
        const sp = new URLSearchParams(raw.slice(raw.indexOf("?") + 1));
        if (sp.get("ep")) ep = Math.max(1, parseInt(sp.get("ep"), 10) || 1);
        if (sp.get("audio") === "dub") audio = "dub";
        else if (sp.get("audio") === "sub") audio = "sub";
      } catch {
        // Ignore bad query
      }
    }
    return { id: id === "item" ? "" : id, slug, ep, audio };
  }
  const parts = raw.split("::");
  return {
    id: parts[0] ? sanitizeId(parts[0]) : "",
    slug: parts[1] ? cleanSlug(parts[1], parts[0]) : "anime",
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

function extractSlugFromUrlField(raw) {
  const candidate = raw?.url || raw?.href || raw?.path;
  if (typeof candidate !== "string") return "";
  const m = candidate.match(/\/(?:info|watch)\/[^/]+\/([^/?#]+)/i);
  return m ? decodeURIComponent(m[1]) : "";
}

export function normalizeAnimeItem(raw, extra = {}) {
  if (!raw || typeof raw !== "object") return null;
  const rawId = raw.id ?? raw.animeId ?? raw.slug ?? "";
  const id = sanitizeId(rawId);
  if (!rawId || !id || id === "item") return null;

  const titleObj = raw.title && typeof raw.title === "object" ? raw.title : null;
  const titleStr =
    (titleObj
      ? titleObj.english || titleObj.romaji || titleObj.native
      : typeof raw.title === "string"
        ? raw.title
        : raw.name) || id;

  const romaji = titleObj?.romaji || titleStr;
  const slug = cleanSlug(raw.slug || extractSlugFromUrlField(raw), romaji);
  const format = String(raw.format || "TV").toUpperCase();
  const kind = format === "MOVIE" ? "movie" : "series";

  const ext =
    raw.external_ids && typeof raw.external_ids === "object"
      ? raw.external_ids
      : raw.externalIds && typeof raw.externalIds === "object"
        ? raw.externalIds
        : {};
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

  const scoreRaw =
    typeof raw.average_score === "number"
      ? raw.average_score
      : typeof raw.averageScore === "number"
        ? raw.averageScore
        : Number(raw.score || 0);
  const rating =
    scoreRaw > 0 && scoreRaw <= 100
      ? Math.round((scoreRaw > 10 ? scoreRaw / 10 : scoreRaw) * 10) / 10
      : null;

  const yearNum = Number(raw.season_year || raw.seasonYear || raw.year || 0);
  const year = yearNum >= 1950 && yearNum <= 2100 ? String(yearNum) : undefined;

  const badges = [];
  if (format) badges.push(format);
  const counts = raw.episode_counts || raw.episodeCounts || null;
  if (counts?.sub) badges.push(`SUB ${counts.sub}`);
  if (counts?.dub) badges.push(`DUB ${counts.dub}`);

  const genres = Array.isArray(raw.genres)
    ? raw.genres
        .map((g) => (typeof g === "string" ? g : g?.name || ""))
        .filter(Boolean)
        .slice(0, 6)
    : [];

  const overview = stripHtml(raw.description || raw.overview || "").slice(0, 1200);
  const poster = pickHttpsUrl(raw.cover_url || raw.coverUrl || raw.poster || raw.image || raw.coverImage?.large);
  const backdrop = pickHttpsUrl(
    raw.banner_url || raw.background_url || raw.backdropUrl || raw.bannerUrl || raw.backdrop || poster,
  );
  const posterHeaders = poster ? getImageHeaders(poster) : undefined;

  const item = {
    id,
    ref: encodeItemRef(id, slug),
    title: String(titleStr).slice(0, 200),
    kind,
    ...(year ? { year } : {}),
    ...(poster ? { poster } : {}),
    ...(backdrop ? { backdrop } : {}),
    ...(posterHeaders ? { headers: posterHeaders } : {}),
    ...(overview ? { overview } : {}),
    ...(genres.length ? { genres } : {}),
    ...(rating !== null ? { rating } : {}),
    ...(Number.isInteger(raw.episode_duration_minutes) && raw.episode_duration_minutes > 0
      ? { runtimeMinutes: raw.episode_duration_minutes }
      : {}),
    ...(Object.keys(ids).length ? { ids } : {}),
    ...(badges.length ? { badges: badges.slice(0, 3).map((b) => String(b).slice(0, 20)) } : {}),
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
  const hasId = (typeof x.id === "string" && x.id.trim().length > 0) || (typeof x.id === "number" && x.id > 0);
  if (!hasId) return false;
  return (
    typeof x.title === "string" ||
    (x.title && typeof x.title === "object") ||
    typeof x.name === "string"
  ) && (
    typeof x.cover_url === "string" ||
    typeof x.coverUrl === "string" ||
    typeof x.poster === "string" ||
    typeof x.image === "string" ||
    typeof x.format === "string" ||
    typeof x.episode_count === "number" ||
    (x.episode_counts && typeof x.episode_counts === "object") ||
    typeof x.season_year === "number" ||
    typeof x.description === "string"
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

/**
 * Search. The site's own /search page loads its results server-side: /search/__data.json?q=&cursor= answers
 * { mode, items: [anime], nextCursor, hasMore, limit, filters }. The JSON API /api/search/browse sits behind a
 * stricter Cloudflare rule, so it is only the fallback.
 */
const BROWSER_PAGE_OPS = new Set(["search", "home", "browse", "episodes", "section"]);

function decodeHtmlEntities(text) {
  return String(text || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_m, n) => {
      const c = Number(n);
      return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : "";
    });
}

/**
 * Reads the result cards of a rendered Miruro browse/search page:
 * `<a href="/info/{id}/{slug}"> ... <img src="cover" alt="Title"> ...`.
 */
export function parseBrowseCardsFromHtml(html, limit = 40) {
  const out = [];
  const seen = new Set();
  const text = String(html || "");
  const re = /<a\b[^>]*href="(?:https:\/\/(?:www\.)?miruro\.cx)?\/(?:info|watch)\/([A-Za-z0-9_-]{6,64})(?:\/([a-z0-9-]{1,200}))?[^"]*"[^>]*>/g;
  let m;
  while ((m = re.exec(text)) && out.length < limit) {
    const id = m[1];
    const slug = m[2] || "";
    if (seen.has(id)) continue;
    // The card's cover comes right after its link; stop at the card's end.
    const rest = text.slice(re.lastIndex, re.lastIndex + 6000);
    const end = rest.indexOf("</a>");
    const inner = end >= 0 ? rest.slice(0, end) : rest;
    const img = /<img\b[^>]*>/.exec(inner);
    if (!img) continue;
    const src = /\ssrc="([^"]+)"/.exec(img[0]);
    const alt = /\salt="([^"]*)"/.exec(img[0]);
    const title = decodeHtmlEntities(alt ? alt[1] : "").trim();
    if (!title) continue;
    seen.add(id);
    const item = normalizeAnimeItem({
      id,
      slug: slug || slugifyTitle(title),
      title,
      poster: src ? decodeHtmlEntities(src[1]) : "",
    });
    if (item) {
      delete item.badges;
      out.push(item);
    }
  }
  return out;
}

/**
 * Cloudflare blocks Miruro's search data for plain HTTP clients. Kino's hidden WebView
 * (`kino.browser.page`, manifest `"browser": "pages"`) passes the browser check like a
 * real browser, so it can read the rendered search page. Only allowed from catalog exports.
 */
export function canUseBrowserPage(ctx = {}) {
  return (
    typeof kino !== "undefined" &&
    kino.browser &&
    typeof kino.browser.page === "function" &&
    BROWSER_PAGE_OPS.has(String(ctx.op || ""))
  );
}

export async function searchViaBrowserPage(query, ctx = {}) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  const url = `${BASE_URL}/search${params.toString() ? `?${params.toString()}` : ""}`;
  const t0 = Date.now();
  try {
    const page = await kino.browser.page(url, {
      timeoutMs: 12000,
      waitFor: 'href="(?:https://[^"/]*)?/(?:info|watch)/[A-Za-z0-9_-]{6,64}',
    });
    const items = parseBrowseCardsFromHtml(page?.html || "", 40);
    logger.info(ctx.op || "search", ctx.corrId || "-", "browser_page_search", {
      count: items.length,
      status: page?.status,
      ms: Date.now() - t0,
    });
    if (!items.length) {
      logger.warn(ctx.op || "search", ctx.corrId || "-", "browser_page_no_cards", {
        htmlChars: String(page?.html || "").length,
        links: (String(page?.html || "").match(/href="\/info\//g) || []).length,
      });
    }
    return { items, next: null };
  } catch (err) {
    const code = String(err?.code || "unavailable");
    logger.warn(ctx.op || "search", ctx.corrId || "-", "browser_page_failed", { code, ms: Date.now() - t0 });
    throw new MiruroError(
      code === "blocked" ? "auth_required" : "unavailable",
      code === "blocked" ? ERROR_KIND.CLOUDFLARE_CHALLENGE : ERROR_KIND.NETWORK,
      `browser page search: ${code}`,
    );
  }
}

export async function searchBrowse({ q = "", limit = 20, type = "ANIME", cursor = "", sort = "" } = {}, ctx = {}) {
  await null;
  const query = String(q || "").trim().slice(0, 200);
  const params = new URLSearchParams();
  // Miruro's search box writes `?q=`; `?query=` answers 400 "Unsupported request parameters." (checked 2026-12-06).
  if (query) params.set("q", query);
  if (cursor) params.set("cursor", String(cursor));
  if (sort) params.set("sort", String(sort));
  params.set("x-sveltekit-invalidated", "01");

  let pageErr = null;
  // Miruro answers 400 to some forms of the data request; try the plain one too before giving up.
  const plain = new URLSearchParams(params);
  plain.delete("x-sveltekit-invalidated");
  const variants = [params.toString(), plain.toString()];
  for (const qs of variants) {
    try {
      const decoded = await fetchSvelteKitPage(`/search/__data.json?${qs}`, { ...ctx, op: ctx.op || "search" });
      const data = decoded.merged || {};
      if (Array.isArray(data.items)) {
        const items = data.items.map((x) => normalizeAnimeItem(x)).filter(Boolean);
        return {
          items,
          next: data.hasMore && typeof data.nextCursor === "string" && data.nextCursor ? data.nextCursor : null,
        };
      }
      pageErr = new MiruroError("unavailable", ERROR_KIND.VALIDATION_ERROR, "search page without items");
      break;
    } catch (err) {
      pageErr = err;
      logger.warn(ctx.op || "search", ctx.corrId || "-", "search_page_failed", {
        code: String(err?.kind || err?.code || "error"),
        variant: qs.includes("invalidated") ? "inv" : "plain",
      });
      if (!(err instanceof MiruroError && err.kind === ERROR_KIND.HTTP_ERROR && /HTTP 400/.test(String(err.message)))) break;
    }
  }

  // Hidden browser fallback (passes Cloudflare without saved cookies). First page only; never mask HTTP 400 sort errors.
  const isHttp400 = pageErr instanceof MiruroError && pageErr.kind === ERROR_KIND.HTTP_ERROR && /HTTP 400/.test(String(pageErr.message));
  if (!cursor && !isHttp400 && canUseBrowserPage(ctx)) {
    try {
      const res = await searchViaBrowserPage(query, ctx);
      if (res.items.length > 0 || query) {
        markSessionExpired(false);
        return res;
      }
    } catch (browserErr) {
      if (!pageErr) pageErr = browserErr;
    }
  }

  // /api/search/browse is behind a Cloudflare firewall rule (403 for every app request), so it is no
  // longer tried: it only left a false "verify your session" banner behind.
  throw pageErr || new MiruroError("unavailable", ERROR_KIND.NETWORK, "search unavailable");
}

function buildSvelteKitRedirectPath(loc, prevPath) {
  let targetPath = String(loc || "").trim();
  if (targetPath.startsWith("https://miruro.cx/")) {
    targetPath = targetPath.slice("https://miruro.cx".length);
  } else if (targetPath.startsWith("https://")) {
    try {
      const u = new URL(targetPath);
      if (u.hostname === "miruro.cx" || u.hostname.endsWith(".miruro.cx")) {
        targetPath = `${u.pathname}${u.search}`;
      } else {
        return null;
      }
    } catch {
      return null;
    }
  } else if (!targetPath.startsWith("/")) {
    return null;
  }

  const qIdx = targetPath.indexOf("?");
  const rawPathname = qIdx >= 0 ? targetPath.slice(0, qIdx) : targetPath;
  const cleanTarget = rawPathname.replace(/\/__data\.json$/, "").replace(/\/+$/, "");
  const nextParams = new URLSearchParams(qIdx >= 0 ? targetPath.slice(qIdx + 1) : "");

  if (typeof prevPath === "string" && prevPath.includes("?")) {
    const prevParams = new URLSearchParams(prevPath.slice(prevPath.indexOf("?") + 1));
    if (prevParams.get("ep") && !nextParams.get("ep")) {
      nextParams.set("ep", prevParams.get("ep"));
    }
    if (prevParams.get("audio") && !nextParams.get("audio")) {
      nextParams.set("audio", prevParams.get("audio"));
    }
  }
  if (!nextParams.has("x-sveltekit-invalidated")) {
    nextParams.set("x-sveltekit-invalidated", "01");
  }

  const prefix = cleanTarget || "";
  return `${prefix}/__data.json?${nextParams.toString()}`;
}

export async function fetchSvelteKitPage(path, ctx = {}, maxRedirects = 3, seenPaths = null) {
  await null;
  const visited = seenPaths instanceof Set ? seenPaths : new Set();
  visited.add(path);

  const raw = await httpGetJson(path, {
    op: ctx.op || "sveltekit",
    corrId: ctx.corrId,
    ...(ctx.deadline ? { deadline: ctx.deadline } : {}),
    shape: ctx.strict ? SHAPE_WATCH_ENVELOPE : SHAPE_SVELTEKIT_DATA,
    sveltekit: true,
  });

  const decoded = decodeSvelteKitData(raw);
  if (decoded.redirect && maxRedirects > 0) {
    const nextPath = buildSvelteKitRedirectPath(decoded.redirect, path);
    if (nextPath && !visited.has(nextPath)) {
      logger.info(ctx.op || "sveltekit", ctx.corrId || "-", "follow_redirect", {
        to: nextPath.split("?")[0],
      });
      return fetchSvelteKitPage(nextPath, ctx, maxRedirects - 1, visited);
    }
  }

  if (ctx.strict) {
    if (!raw || raw.type !== "data" || !Array.isArray(raw.nodes) || raw.nodes.length === 0) {
      throw new MiruroError(
        decoded.redirect ? "not_found" : "unavailable",
        decoded.redirect ? ERROR_KIND.NOT_FOUND : ERROR_KIND.VALIDATION_ERROR,
        `Strict SvelteKit validation failed on ${path.split("?")[0]}`,
      );
    }
  }

  return {
    ...decoded,
    finalPath: path,
  };
}

const SORT_KEY_PARAM = {
  pop: "-popularity",
  tr: "-trending",
  def: "",
};

const SORT_FALLBACK_ORDER = {
  tr: ["tr", "pop", "def"],
  pop: ["pop", "def"],
  def: ["def"],
};

function parseCategoryCursor(cursor, defaultSortKey = "pop") {
  const raw = typeof cursor === "string" ? cursor.trim() : "";
  if (!raw) return { kind: "first", sortKey: defaultSortKey, rawCursor: "" };
  if (raw.startsWith("tk:")) {
    return { kind: "trendingSk", sortKey: "tr", rawCursor: raw.slice(3) };
  }
  const m = raw.match(/^s:(pop|tr|def):([\s\S]*)$/);
  if (m) {
    return { kind: "search", sortKey: m[1], rawCursor: m[2] };
  }
  return { kind: "search", sortKey: defaultSortKey, rawCursor: raw };
}

function encodeCategoryCursor(kind, sortKey, rawCursor) {
  if (kind === "trendingSk") {
    return rawCursor ? `tk:${rawCursor}` : null;
  }
  if (rawCursor === null || rawCursor === undefined) return null;
  return `s:${sortKey}:${rawCursor}`;
}

async function fetchSearchSortPage({ sortKey = "pop", rawCursor = "", seenIds = null, limit = 24 } = {}, ctx = {}) {
  await null;
  const seen = new Set(seenIds instanceof Set ? seenIds : Array.isArray(seenIds) ? seenIds : []);
  const candidates = rawCursor ? [sortKey] : (SORT_FALLBACK_ORDER[sortKey] || ["pop", "def"]);

  let usedSortKey = sortKey;
  let nextRaw = rawCursor;
  const collected = [];

  for (let hop = 0; hop < 2; hop++) {
    let page = null;
    let lastErr = null;
    const trySorts = hop === 0 ? candidates : [usedSortKey];

    for (const sk of trySorts) {
      try {
        page = await searchBrowse(
          {
            q: "",
            limit,
            type: "ANIME",
            cursor: nextRaw,
            sort: SORT_KEY_PARAM[sk] ?? "",
          },
          ctx,
        );
        usedSortKey = sk;
        break;
      } catch (err) {
        lastErr = err;
        const is400 = err instanceof MiruroError && err.kind === ERROR_KIND.HTTP_ERROR && /HTTP 400/.test(String(err.message));
        if (!is400) throw err;
      }
    }

    if (!page) {
      throw lastErr || new MiruroError("unavailable", ERROR_KIND.HTTP_ERROR, "Paged catalog unavailable");
    }

    for (const it of page.items || []) {
      if (it && it.id && !seen.has(it.id)) {
        seen.add(it.id);
        collected.push(it);
      }
    }

    nextRaw = page.next || null;
    if (collected.length > 0 || !nextRaw) break;
  }

  return {
    items: collected,
    next: nextRaw ? encodeCategoryCursor("search", usedSortKey, nextRaw) : null,
  };
}

/**
 * Discover: /discover/__data.json answers { lens: {id,label,tagline}, spotlights: [camelCase anime], picks: [anime] }.
 * Miruro has been moving this page around, so when it is gone (404) or empty the row falls back to the most popular
 * titles from /search?sort=-popularity.
 */
export async function fetchDiscover(ctx = {}) {
  await null;
  const cached = readCache("discover");
  if (cached) {
    return {
      ...cached,
      next: cached.next !== undefined ? cached.next : (cached.items?.length > 0 ? "s:pop:" : null),
    };
  }

  let items = [];
  let label = "";
  let next = null;
  try {
    const decoded = await fetchSvelteKitPage("/discover/__data.json?x-sveltekit-invalidated=01", ctx);
    const data = decoded.merged || {};
    const seen = new Set();
    const lists = [data.spotlights, data.picks];
    for (const list of lists) {
      if (!Array.isArray(list)) continue;
      for (const raw of list) {
        const it = normalizeAnimeItem(raw);
        if (it && !seen.has(it.id)) {
          seen.add(it.id);
          items.push(it);
        }
      }
    }
    if (items.length === 0) items = extractAnimeListFromNodes(data, 36);
    if (data.lens && typeof data.lens.label === "string") label = data.lens.label.slice(0, 60);
    if (items.length > 0) {
      next = data.hasMore && typeof data.nextCursor === "string" && data.nextCursor
        ? encodeCategoryCursor("search", "pop", data.nextCursor)
        : "s:pop:";
    }
  } catch (err) {
    // A Cloudflare challenge blocks every page alike: report it instead of asking another page.
    if (err instanceof MiruroError && err.kind === ERROR_KIND.CLOUDFLARE_CHALLENGE) throw err;
    logger.warn(ctx.op || "discover", ctx.corrId || "-", "discover_failed", { code: String(err?.kind || err?.code || "error") });
  }

  if (items.length === 0) {
    const popular = await searchBrowse({ sort: "-popularity", limit: 24 }, ctx);
    items = popular.items;
    next = popular.next ? encodeCategoryCursor("search", "pop", popular.next) : null;
  }

  const result = { items: items.slice(0, 40), label, next };
  if (result.items.length > 0) writeCache("discover", result);
  return result;
}

export async function fetchDiscoverPage({ cursor = "", seenIds = null } = {}, ctx = {}) {
  await null;
  const parsed = parseCategoryCursor(cursor, "pop");
  if (parsed.kind === "first") {
    return fetchDiscover(ctx);
  }
  return fetchSearchSortPage(
    { sortKey: parsed.sortKey || "pop", rawCursor: parsed.rawCursor, seenIds, limit: 24 },
    ctx,
  );
}

export async function fetchTrending({ season = "", year = "" } = {}, ctx = {}) {
  await null;
  const cacheKey = `trending_${season || "cur"}_${year || "cur"}`;
  const cached = readCache(cacheKey);
  if (cached) {
    return {
      ...cached,
      next: cached.next !== undefined ? cached.next : (cached.items?.length > 0 ? "s:tr:" : null),
    };
  }

  const params = new URLSearchParams({ "x-sveltekit-invalidated": "01" });
  if (season) params.set("season", String(season).toUpperCase());
  if (year) params.set("year", String(year));

  const decoded = await fetchSvelteKitPage(`/trending/__data.json?${params.toString()}`, ctx);
  const data = decoded.merged || {};
  const items = extractAnimeListFromNodes(data, 36);
  const next =
    data.hasMore && typeof data.nextCursor === "string" && data.nextCursor
      ? encodeCategoryCursor("trendingSk", "tr", data.nextCursor)
      : items.length > 0
        ? "s:tr:"
        : null;
  const result = { items, raw: data, next };
  if (items.length > 0) writeCache(cacheKey, result);
  return result;
}

export async function fetchTrendingPage({ season = "", year = "", cursor = "", seenIds = null } = {}, ctx = {}) {
  await null;
  const parsed = parseCategoryCursor(cursor, "tr");
  if (parsed.kind === "first") {
    return fetchTrending({ season, year }, ctx);
  }
  if (parsed.kind === "trendingSk") {
    const params = new URLSearchParams({ "x-sveltekit-invalidated": "01", cursor: parsed.rawCursor });
    if (season) params.set("season", String(season).toUpperCase());
    if (year) params.set("year", String(year));
    const decoded = await fetchSvelteKitPage(`/trending/__data.json?${params.toString()}`, ctx);
    const data = decoded.merged || {};
    const seen = new Set(seenIds instanceof Set ? seenIds : Array.isArray(seenIds) ? seenIds : []);
    const items = extractAnimeListFromNodes(data, 36).filter((it) => {
      if (!it?.id || seen.has(it.id)) return false;
      seen.add(it.id);
      return true;
    });
    if (items.length > 0) {
      const next =
        data.hasMore && typeof data.nextCursor === "string" && data.nextCursor
          ? encodeCategoryCursor("trendingSk", "tr", data.nextCursor)
          : "s:tr:";
      return { items, next };
    }
    return fetchSearchSortPage({ sortKey: "tr", rawCursor: "", seenIds: seen, limit: 24 }, ctx);
  }
  return fetchSearchSortPage(
    { sortKey: parsed.sortKey || "tr", rawCursor: parsed.rawCursor, seenIds, limit: 24 },
    ctx,
  );
}

function relativeAiring(airingAt, now) {
  const diff = airingAt - now;
  const abs = Math.abs(diff);
  const unit = abs >= 86400 ? `${Math.round(abs / 86400)} d` : abs >= 3600 ? `${Math.round(abs / 3600)} h` : `${Math.max(1, Math.round(abs / 60))} min`;
  if (isEnglish()) return diff >= 0 ? `in ${unit}` : `${unit} ago`;
  return diff >= 0 ? `en ${unit}` : `hace ${unit}`;
}

/**
 * Airing schedule: /schedule/__data.json?week=&track= answers { entries: [{ id, airingAt (unix s), episode,
 * track: "sub"|"dub"|"raw", media: anime }], weekStart, weekOffset, now, track }. The row lists each show once,
 * at its next sub or dub episode from about 12 h ago on, with "EP n" and when it airs as chips.
 */
export async function fetchSchedule(ctx = {}, { week = 0 } = {}) {
  await null;
  const cacheKey = `schedule_${week}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams({ "x-sveltekit-invalidated": "01" });
  if (week) params.set("week", String(week));
  const decoded = await fetchSvelteKitPage(`/schedule/__data.json?${params.toString()}`, ctx);
  const data = decoded.merged || {};
  let items = [];
  const airing = [];

  if (Array.isArray(data.entries)) {
    const now = Number(data.now) > 0 ? Number(data.now) : Math.floor(Date.now() / 1000);
    const entries = data.entries
      .filter((e) => e && e.media && Number(e.airingAt) > 0)
      .map((e) => ({ ...e, airingAt: Number(e.airingAt) }))
      .sort((a, b) => a.airingAt - b.airingAt);
    // "raw" (untranslated) episodes have nothing to play in sub or dub, so they are left out.
    const playable = entries.filter((e) => e.track === "sub" || e.track === "dub");
    const from = now - 12 * 3600;
    const upcoming = playable.filter((e) => e.airingAt >= from);
    const pool = upcoming.length ? upcoming : playable;
    const best = new Map();
    for (const e of pool) {
      if (!best.has(e.media.id)) best.set(e.media.id, e);
    }
    const chosen = Array.from(best.values()).sort((a, b) => a.airingAt - b.airingAt);
    for (const e of chosen) {
      const ep = Number(e.episode) > 0 ? `EP ${e.episode}` : "";
      const track = e.track === "dub" ? "DUB" : "SUB";
      const it = normalizeAnimeItem(e.media);
      if (!it) continue;
      it.badges = [ep ? `${ep} · ${track}` : track, relativeAiring(e.airingAt, now)].map((b) => b.slice(0, 20));
      items.push(it);
      airing.push({ ref: it.ref, at: e.airingAt * 1000, episode: Number(e.episode) || 0, track });
      if (items.length >= 60) break;
    }
  } else {
    logger.warn(ctx.op || "schedule", ctx.corrId || "-", "schedule_without_entries", {
      keys: Object.keys(data).slice(0, 12).join(","),
    });
    items = extractAnimeListFromNodes(data, 36);
  }
  logger.info(ctx.op || "schedule", ctx.corrId || "-", "schedule_items", { items: items.length, airing: airing.length });

  const result = { items, airing };
  if (items.length > 0) writeCache(cacheKey, result);
  return result;
}

function findPrimaryAnimeObject(merged, targetId) {
  if (!merged || typeof merged !== "object") return null;
  if (looksLikeAnimeEntry(merged) && (!targetId || sanitizeId(merged.id) === sanitizeId(targetId))) {
    return merged;
  }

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

function isEpisodeLike(el) {
  if (!el || typeof el !== "object" || Array.isArray(el)) return false;
  return (
    "episode" in el ||
    "number" in el ||
    "ep" in el ||
    "episodeNumber" in el ||
    "episode_number" in el ||
    "epNum" in el ||
    "num" in el
  );
}

function extractRawEpisodes(merged) {
  if (!merged || typeof merged !== "object") return [];
  const visited = new Set();
  const candidates = [];

  function pushList(list) {
    if (!Array.isArray(list)) return;
    for (let i = 0; i < list.length; i++) {
      if (list[i] && typeof list[i] === "object") candidates.push(list[i]);
    }
  }

  function pushEpisodeContainer(container) {
    if (!container || typeof container !== "object") return;
    if (Array.isArray(container)) {
      pushList(container);
      return;
    }
    const subKeys = ["sub", "dub", "raw", "episodes", "items", "list"];
    let matched = false;
    for (let i = 0; i < subKeys.length; i++) {
      const val = container[subKeys[i]];
      if (Array.isArray(val)) {
        pushList(val);
        matched = true;
      }
    }
    if (!matched) {
      const numericKeys = Object.keys(container).filter((k) => /^\d+$/.test(k));
      if (numericKeys.length > 0) {
        for (let i = 0; i < numericKeys.length; i++) {
          const v = container[numericKeys[i]];
          if (v && typeof v === "object") {
            candidates.push({ number: Number(numericKeys[i]), ...v });
          }
        }
      }
    }
  }

  function walk(node, depth) {
    if (!node || typeof node !== "object" || depth > 7) return;
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      if (node.length > 0 && isEpisodeLike(node[0])) {
        pushList(node);
        return;
      }
      for (let i = 0; i < node.length; i++) walk(node[i], depth + 1);
      return;
    }

    const keys = Object.keys(node);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (k === "episodes" || k === "episodeList" || k === "episodesList") {
        pushEpisodeContainer(node[k]);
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
  const inputSlug = cleanSlug(maybeSlug || parsed.slug, id);
  if (!id || id === "item") {
    throw new MiruroError("not_found", ERROR_KIND.NOT_FOUND, "Missing anime id");
  }

  const cacheKey = `info_${id}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const primaryPath = `/info/${encodeURIComponent(id)}/${encodeURIComponent(inputSlug)}/__data.json?x-sveltekit-invalidated=01`;
  let decoded;
  try {
    decoded = await fetchSvelteKitPage(primaryPath, ctx, 3);
  } catch (err) {
    if (err instanceof MiruroError && err.kind === ERROR_KIND.NOT_FOUND) {
      const fallbackPath = `/info/${encodeURIComponent(id)}/__data.json?x-sveltekit-invalidated=01`;
      decoded = await fetchSvelteKitPage(fallbackPath, ctx, 3);
    } else {
      throw err;
    }
  }

  const rawAnime = findPrimaryAnimeObject(decoded.merged, id) || decoded.merged?.anime || decoded.merged;
  const routeSlugMatch = String(decoded.finalPath || "").match(/\/info\/[^/]+\/([^/?#]+)\/__data\.json/i);
  const canonicalSlug = cleanSlug(
    routeSlugMatch ? decodeURIComponent(routeSlugMatch[1]) : rawAnime?.slug || inputSlug,
    rawAnime?.title?.romaji || rawAnime?.title?.english || rawAnime?.title || inputSlug,
  );

  const normalized = normalizeAnimeItem({ id, slug: canonicalSlug, ...(rawAnime || {}) });
  const itemSlug = parseRef(normalized?.ref).slug || canonicalSlug;
  const preferredAudio = getPreferredAudio();

  const rawEps = extractRawEpisodes(decoded.merged);
  const episodes = [];
  const seenEp = new Set();
  for (let i = 0; i < rawEps.length; i++) {
    const e = rawEps[i];
    if (!e || typeof e !== "object") continue;
    const rawNum = e.number ?? e.episode ?? e.ep ?? e.episodeNumber ?? e.episode_number ?? e.epNum ?? e.num ?? i + 1;
    const num = Math.floor(Number(rawNum));
    if (!Number.isFinite(num) || num <= 0) continue;
    if (seenEp.has(num)) continue;
    seenEp.add(num);
    const thumb = pickHttpsUrl(e.thumbnail || e.image || e.snapshot);
    episodes.push({
      id: `${id}-ep-${num}`,
      ref: encodeEpisodeRef(id, itemSlug, num, preferredAudio),
      season: 1,
      number: num,
      title: String(e.title || e.name || `Episodio ${num}`).slice(0, 140),
      ...(thumb ? { poster: thumb } : {}),
    });
  }

  if (episodes.length === 0) {
    const count = Math.max(1, Math.min(200, Number(rawAnime?.episode_count || rawAnime?.episodesCount || 12)));
    for (let n = 1; n <= count; n++) {
      episodes.push({
        id: `${id}-ep-${n}`,
        ref: encodeEpisodeRef(id, itemSlug, n, preferredAudio),
        season: 1,
        number: n,
        title: `Episodio ${n}`,
      });
    }
  }

  episodes.sort((a, b) => a.number - b.number);

  const result = {
    item: normalized,
    slug: itemSlug,
    episodes,
    raw: decoded.merged,
  };
  if (normalized) writeCache(cacheKey, result);
  return result;
}

export async function fetchWatch(id, slug, { ep = 1, audio = "sub" } = {}, ctx = {}) {
  await null;
  const cleanId = sanitizeId(id);
  const resolvedSlug = cleanSlug(slug, cleanId);
  const epNum = Math.max(1, Math.floor(Number(ep) || 1));
  const track = audio === "dub" ? "dub" : "sub";

  const params = new URLSearchParams({
    ep: String(epNum),
    audio: track,
    "x-sveltekit-invalidated": "01",
  });
  const path = `/watch/${encodeURIComponent(cleanId)}/${encodeURIComponent(resolvedSlug)}/__data.json?${params.toString()}`;
  const decoded = await fetchSvelteKitPage(path, { ...ctx, strict: true }, 3);

  const finalCleanPath = String(decoded.finalPath || path)
    .split("?")[0]
    .replace(/\/__data\.json$/, "");

  const watchUrl = `${BASE_URL}${finalCleanPath.startsWith("/watch/") ? finalCleanPath : `/watch/${encodeURIComponent(cleanId)}/${encodeURIComponent(resolvedSlug)}`}?ep=${encodeURIComponent(String(epNum))}&audio=${track}`;

  return {
    merged: decoded.merged,
    nodes: decoded.nodes,
    watchUrl,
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
