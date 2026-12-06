// Centralized HTTP middleware over kino.fetch with Cloudflare detection,
// retry logic (via kino.sleep), JSON parsing, and runtime contract validation.

import { logger } from "./logger.js";
import { MiruroError, ERROR_KIND } from "./errors.js";

export const BASE_URL = "https://miruro.cx";
const DEFAULT_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

const RETRYABLE_STATUSES = new Set([502, 503, 504]);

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

export function getAuthHeaders() {
  const headers = {
    Accept: "application/json, text/plain, */*",
    Referer: BASE_URL + "/",
  };
  let ua = "";
  let cookie = "";
  try {
    if (typeof kino !== "undefined" && kino.config) {
      ua = String(kino.config.get("userAgent") || "").trim();
      const rawCookie = String(kino.config.get("cfCookie") || "").trim();
      if (rawCookie) {
        cookie = rawCookie.includes("=") ? rawCookie : `cf_clearance=${rawCookie}`;
      }
    }
    if (!cookie && typeof kino !== "undefined" && kino.storage) {
      const storedCookie = kino.storage.get("miruro_cf_cookie");
      if (storedCookie) cookie = String(storedCookie);
      if (!ua) {
        const storedUa = kino.storage.get("miruro_ua");
        if (storedUa) ua = String(storedUa);
      }
    }
  } catch {
    // Ignore config/storage errors when reading optional headers
  }
  headers["User-Agent"] = ua || DEFAULT_UA;
  if (cookie) headers.Cookie = cookie;
  return headers;
}

export function isCloudflareBlocked(status, headers, bodyText) {
  if (status !== 403 && status !== 503 && status !== 429) return false;
  const cfMitigated =
    headers && typeof headers["cf-mitigated"] === "string"
      ? headers["cf-mitigated"].toLowerCase()
      : "";
  if (cfMitigated.includes("challenge")) return true;
  const sample = String(bodyText || "").slice(0, 1500).toLowerCase();
  return (
    sample.includes("attention required! | cloudflare") ||
    sample.includes("just a moment...") ||
    sample.includes("challenges.cloudflare.com") ||
    sample.includes("cf-error-details") ||
    sample.includes("performing security verification")
  );
}

export async function httpGetJson(path, options = {}) {
  await null;
  const corrId = options.corrId || "http";
  const op = options.op || "http";
  const shape = options.shape || null;
  const timeoutMs = Math.max(2000, Math.min(25000, options.timeoutMs || 12000));
  const maxAttempts = options.retries === 0 ? 1 : 2;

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
    const headers = { ...getAuthHeaders(), ...(options.headers || {}) };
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
        code === "timeout" ? ERROR_KIND.TIMEOUT : code === "host_not_allowed" ? ERROR_KIND.HOST_NOT_ALLOWED : ERROR_KIND.NETWORK,
        `fetch ${pathOnly}: ${code}`,
      );
      if (attempt < maxAttempts && code !== "host_not_allowed" && typeof kino.sleep === "function") {
        await kino.sleep(250);
        continue;
      }
      throw lastErr;
    }

    const ms = Date.now() - t0;
    const rawText = typeof resp.text === "function" ? await resp.text() : resp.text;
    const text = typeof rawText === "string" ? rawText : "";
    const respHeaders = resp.headers || {};

    if (isCloudflareBlocked(resp.status, respHeaders, text)) {
      logger.warn(op, corrId, "cloudflare_blocked", { path: pathOnly, status: resp.status, ms });
      throw new MiruroError(
        "auth_required",
        ERROR_KIND.CLOUDFLARE_CHALLENGE,
        `Cloudflare challenge on ${pathOnly} (${resp.status})`,
      );
    }

    if (resp.status === 429) {
      logger.warn(op, corrId, "rate_limited", { path: pathOnly, ms });
      throw new MiruroError("rate_limited", ERROR_KIND.RATE_LIMITED, `HTTP 429 on ${pathOnly}`, { status: 429 });
    }

    if (resp.status === 404) {
      logger.warn(op, corrId, "not_found", { path: pathOnly, ms });
      throw new MiruroError("not_found", ERROR_KIND.NOT_FOUND, `HTTP 404 on ${pathOnly}`, { status: 404 });
    }

    if (!resp.ok) {
      logger.warn(op, corrId, "http_error", { path: pathOnly, status: resp.status, attempt, ms });
      lastErr = new MiruroError("unavailable", ERROR_KIND.HTTP_ERROR, `HTTP ${resp.status} on ${pathOnly}`, {
        status: resp.status,
      });
      if (RETRYABLE_STATUSES.has(resp.status) && attempt < maxAttempts && typeof kino.sleep === "function") {
        await kino.sleep(300);
        continue;
      }
      throw lastErr;
    }

    if (!text) {
      return null;
    }

    let data;
    try {
      data = typeof resp.json === "function" ? await resp.json() : JSON.parse(text);
    } catch (parseErr) {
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
