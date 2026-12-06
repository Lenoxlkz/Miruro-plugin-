import { parseSvelteKitBody } from "../api/sveltekit.js";
// Centralized HTTP middleware over kino.fetch with Cloudflare 403 fast-fail,
// automatic 429/503 retries (via kino.sleep), host-scoped headers (no Origin on GET),
// split cookie assembly (up to 1,500 chars), and JSON shape validation.

import { logger } from "./logger.js";
import { MiruroError, ERROR_KIND } from "./errors.js";

export const BASE_URL = "https://miruro.cx";
export const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36";

const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);
const MAX_SLEEP_MS = 3500;
export const SESSION_EXPIRED_STORAGE_KEY = "miruro_session_expired";

export function isMiruroHost(urlOrHost) {
  const raw = String(urlOrHost || "").trim();
  if (!raw) return false;
  let host = raw.toLowerCase();
  if (raw.includes("://")) {
    try {
      host = new URL(raw).hostname.toLowerCase();
    } catch {
      return false;
    }
  }
  host = host.replace(/\.+$/, "");
  return host === "miruro.cx" || host.endsWith(".miruro.cx");
}

export function isSessionExpired() {
  try {
    if (typeof kino !== "undefined" && kino.storage) {
      return kino.storage.get(SESSION_EXPIRED_STORAGE_KEY) === "1";
    }
  } catch {
    // Ignore storage read failure
  }
  return false;
}

export function markSessionExpired(expired) {
  try {
    if (typeof kino !== "undefined" && kino.storage) {
      if (expired) {
        kino.storage.set(SESSION_EXPIRED_STORAGE_KEY, "1");
      } else {
        kino.storage.remove(SESSION_EXPIRED_STORAGE_KEY);
      }
    }
  } catch {
    // Ignore storage write failure
  }
}

export function getCombinedCookie() {
  let combined = "";
  try {
    if (typeof kino !== "undefined" && kino.config) {
      const p1 = String(kino.config.get("cfCookie") || "");
      const p2 = String(kino.config.get("cfCookie2") || "");
      const p3 = String(kino.config.get("cfCookie3") || "");
      // Kino visualBrowser.spill splits raw header bytes across settings; join with NO separator.
      combined = `${p1}${p2}${p3}`.trim();
    }
    if (!combined && typeof kino !== "undefined" && kino.storage) {
      const storedCookie = kino.storage.get("miruro_cf_cookie");
      if (storedCookie) combined = String(storedCookie).trim();
    }
  } catch {
    // Ignore optional storage/config failure
  }
  if (!combined) return "";
  return combined.includes("=") ? combined : `cf_clearance=${combined}`;
}

export function getEffectiveUserAgent() {
  let ua = "";
  try {
    if (typeof kino !== "undefined" && kino.config) {
      ua = String(kino.config.get("userAgent") || "").trim();
    }
    if (!ua && typeof kino !== "undefined" && kino.storage) {
      const storedUa = kino.storage.get("miruro_ua");
      if (storedUa) ua = String(storedUa).trim();
    }
  } catch {
    // Ignore optional config/storage failure
  }
  return ua || BROWSER_USER_AGENT;
}

export function validateShape(value, shape, path = "$", issues = []) {
  if (shape === null || shape === undefined) return issues;
  if (Array.isArray(shape)) {
    const t = value === null ? "null" : typeof value;
    if (!shape.includes(t)) issues.push(`${path}: expected ${shape.join("|")}, got ${t}`);
    return issues;
  }
  if (typeof shape === "string") {
    const t = value === null ? "null" : typeof value;
    if (t !== shape) issues.push(`${path}: expected ${shape}, got ${t}`);
    return issues;
  }
  if ("__opt" in shape) {
    if (value === undefined || value === null) {
      if (value === null && !shape.__nullable) issues.push(`${path}: unexpected null`);
      return issues;
    }
    return validateShape(value, shape.__opt, path, issues);
  }
  if ("__array" in shape) {
    if (!Array.isArray(value)) {
      issues.push(`${path}: expected array`);
      return issues;
    }
    for (let i = 0; i < value.length && i < 25; i++) {
      validateShape(value[i], shape.__array, `${path}[${i}]`, issues);
    }
    return issues;
  }
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    issues.push(`${path}: expected object`);
    return issues;
  }
  const keys = Object.keys(shape);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const sub = shape[k];
    const isOpt = sub && typeof sub === "object" && !Array.isArray(sub) && "__opt" in sub;
    if (!(k in value) || value[k] === undefined) {
      if (!isOpt) issues.push(`${path}.${k}: missing`);
    } else {
      validateShape(value[k], sub, `${path}.${k}`, issues);
    }
  }
  return issues;
}

export function getAuthHeaders(targetUrl = BASE_URL) {
  const headers = {
    Accept: "application/json, text/plain, */*",
  };

  if (isMiruroHost(targetUrl)) {
    headers.Referer = `${BASE_URL}/`;
    headers["User-Agent"] = getEffectiveUserAgent();
    const cookie = getCombinedCookie();
    if (cookie) headers.Cookie = cookie;
  }

  return headers;
}

export function getImageHeaders(url) {
  if (!isMiruroHost(url)) return undefined;
  return {
    Referer: `${BASE_URL}/`,
    "User-Agent": getEffectiveUserAgent(),
  };
}

function stripOriginHeaders(headers) {
  if (!headers || typeof headers !== "object") return headers;
  delete headers.Origin;
  delete headers.origin;
  return headers;
}

export function isCloudflareBlocked(status, headers, bodyText) {
  if (status !== 403 && status !== 503 && status !== 429) return false;
  const cfMitigated =
    headers && typeof headers["cf-mitigated"] === "string"
      ? headers["cf-mitigated"].toLowerCase()
      : "";
  if (cfMitigated.includes("challenge")) return true;
  if (status === 403) return true;
  const sample = String(bodyText || "").slice(0, 1800).toLowerCase();
  return (
    sample.includes("attention required! | cloudflare") ||
    sample.includes("just a moment...") ||
    sample.includes("challenges.cloudflare.com") ||
    sample.includes("cf-error-details") ||
    sample.includes("cf_chl") ||
    sample.includes("performing security verification")
  );
}

function computeRetryDelayMs(headers, attempt) {
  const raRaw = headers && (headers["retry-after"] || headers["Retry-After"]);
  if (typeof raRaw === "string" && raRaw.trim()) {
    const secs = Number(raRaw.trim());
    if (Number.isFinite(secs) && secs >= 0) {
      return Math.max(150, Math.min(MAX_SLEEP_MS, Math.round(secs * 1000)));
    }
    const at = Date.parse(raRaw.trim());
    if (Number.isFinite(at)) {
      const delta = Math.max(150, at - Date.now());
      return Math.min(MAX_SLEEP_MS, delta);
    }
  }
  const base = 350 * Math.pow(2, attempt - 1);
  return Math.min(MAX_SLEEP_MS, base);
}

export async function httpGetJson(path, options = {}) {
  await null;
  const corrId = options.corrId || "http";
  const op = options.op || "http";
  const shape = options.shape || null;
  const baseTimeoutMs = Math.max(2000, Math.min(25000, options.timeoutMs || 12000));
  const maxAttempts = options.retries === 0 ? 1 : Math.min(4, Math.max(1, options.maxAttempts || 3));
  // A screen event has 20 s in all; past it Kino drops the answer silently (the tab moves, the content does
  // not). `deadline` keeps every attempt inside the caller's budget so it can still answer with an error.
  const deadline = Number(options.deadline) > 0 ? Number(options.deadline) : 0;

  const url = path.startsWith("https://") ? path : `${BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
  const pathOnly = (() => {
    try {
      return new URL(url).pathname;
    } catch {
      return "/unknown";
    }
  })();

  let lastErr = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const t0 = Date.now();
    const left = deadline ? deadline - t0 : Infinity;
    if (left < 2500) {
      lastErr =
        lastErr || new MiruroError("unavailable", ERROR_KIND.TIMEOUT, `No time left for ${pathOnly}`);
      break;
    }
    const timeoutMs = Math.max(2000, Math.min(baseTimeoutMs, left - 1000));
    const headers = stripOriginHeaders({ ...getAuthHeaders(url), ...(options.headers || {}) });
    let resp;
    try {
      resp = await kino.fetch(url, {
        method: "GET",
        headers,
        timeoutMs,
      });
    } catch (err) {
      const ms = Date.now() - t0;
      const code = String(err?.code || "network");
      logger.warn(op, corrId, "fetch_error", { path: pathOnly, attempt, ms, code });
      lastErr = new MiruroError(
        code === "rate_limited" ? "rate_limited" : "unavailable",
        code === "timeout"
          ? ERROR_KIND.TIMEOUT
          : code === "host_not_allowed"
            ? ERROR_KIND.HOST_NOT_ALLOWED
            : ERROR_KIND.NETWORK,
        `fetch ${pathOnly}: ${code}`,
      );
      if (attempt < maxAttempts && code !== "host_not_allowed" && typeof kino.sleep === "function") {
        await kino.sleep(Math.min(MAX_SLEEP_MS, 250 * attempt));
        continue;
      }
      throw lastErr;
    }

    const ms = Date.now() - t0;
    const rawText = typeof resp.text === "function" ? await resp.text() : resp.text;
    const text = typeof rawText === "string" ? rawText : "";
    const respHeaders = resp.headers || {};

    // Immediate Cloudflare 403 / mitigated challenge detection without wasting retries
    if (resp.status === 403 || isCloudflareBlocked(resp.status, respHeaders, text)) {
      markSessionExpired(true);
      logger.warn(op, corrId, "cloudflare_blocked", {
        path: pathOnly,
        status: resp.status,
        attempt,
        ms,
      });
      throw new MiruroError(
        "auth_required",
        ERROR_KIND.CLOUDFLARE_CHALLENGE,
        `Cloudflare challenge on ${pathOnly} (${resp.status})`,
        { status: resp.status },
      );
    }

    if (resp.status === 404) {
      logger.warn(op, corrId, "not_found", { path: pathOnly, ms });
      throw new MiruroError("not_found", ERROR_KIND.NOT_FOUND, `HTTP 404 on ${pathOnly}`, { status: 404 });
    }

    if (!resp.ok) {
      const isRateLimited = resp.status === 429;
      logger.warn(op, corrId, isRateLimited ? "rate_limited" : "http_error", {
        path: pathOnly,
        status: resp.status,
        attempt,
        ms,
        body: String(text || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 70),
      });
      lastErr = new MiruroError(
        isRateLimited ? "rate_limited" : "unavailable",
        isRateLimited ? ERROR_KIND.RATE_LIMITED : ERROR_KIND.HTTP_ERROR,
        `HTTP ${resp.status} on ${pathOnly}`,
        { status: resp.status, retryable: RETRYABLE_STATUSES.has(resp.status) },
      );

      if (RETRYABLE_STATUSES.has(resp.status) && attempt < maxAttempts && typeof kino.sleep === "function") {
        const waitMs = computeRetryDelayMs(respHeaders, attempt);
        logger.info(op, corrId, "http_retry_wait", {
          path: pathOnly,
          status: resp.status,
          attempt,
          waitMs,
        });
        await kino.sleep(waitMs);
        continue;
      }
      throw lastErr;
    }

    // Successful HTTP response clears any previous Cloudflare expiry flag
    markSessionExpired(false);

    if (!text) {
      return null;
    }

    let data;
    try {
      // SvelteKit __data.json may be streamed NDJSON (head + promise chunks): never use resp.json() there.
      data = options.sveltekit ? parseSvelteKitBody(text) : JSON.parse(text);
    } catch {
      logger.error(op, corrId, "json_parse_error", { path: pathOnly, ms });
      throw new MiruroError("unavailable", ERROR_KIND.PARSE_ERROR, `Invalid JSON from ${pathOnly}`);
    }

    if (shape) {
      const issues = validateShape(data, shape, "$", []);
      if (issues.length > 0) {
        logger.warn(op, corrId, "shape_mismatch", { path: pathOnly, issues: issues.length });
        throw new MiruroError(
          "unavailable",
          ERROR_KIND.VALIDATION_ERROR,
          `Contract mismatch on ${pathOnly}: ${issues[0]}`,
        );
      }
    }

    logger.info(op, corrId, "http_ok", { path: pathOnly, status: resp.status, ms });
    return data;
  }

  throw lastErr || new MiruroError("unavailable", ERROR_KIND.NETWORK, `Failed ${pathOnly}`);
}
