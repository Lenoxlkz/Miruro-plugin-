// Structured, scrubbed logger for QuickJS Kino sandbox.
// Never logs cookies, tokens, passwords, or user-entered query text.

const MAX_MSG_CHARS = 280;
const MAX_RING_ENTRIES = 40;

const SENSITIVE_KEY_RE = /cookie|token|secret|pass|auth|clearance|session|xsrf|cf_bm|query|q$/i;
const SENSITIVE_VAL_RE = /(cf_clearance|__cf_bm|XSRF-TOKEN|miruro_session|bearer|cookie|sessionid)=?[^\s;]{4,}/gi;

let seq = 0;
const ringBuffer = [];

export function nextCorrelationId(op) {
  seq = (seq + 1) % 100000;
  return `${String(op || "op").slice(0, 16)}-${seq}`;
}

export function isEnglish() {
  try {
    return typeof kino !== "undefined" && String(kino.lang || "").toLowerCase().startsWith("en");
  } catch {
    return false;
  }
}

export function scrubString(input) {
  const s = String(input == null ? "" : input)
    .replace(/[\r\n\t]+/g, " ")
    .replace(SENSITIVE_VAL_RE, "$1=[redacted]");
  return s.length > MAX_MSG_CHARS ? s.slice(0, MAX_MSG_CHARS - 3) + "..." : s;
}

export function scrubMeta(meta) {
  if (!meta || typeof meta !== "object") return {};
  const out = {};
  const keys = Object.keys(meta);
  for (let i = 0; i < keys.length && i < 12; i++) {
    const k = keys[i];
    if (SENSITIVE_KEY_RE.test(k)) {
      out[k] = "[redacted]";
      continue;
    }
    const v = meta[k];
    if (v === null || v === undefined) continue;
    if (typeof v === "number" || typeof v === "boolean") {
      out[k] = v;
    } else if (typeof v === "string") {
      out[k] = scrubString(v);
    } else if (Array.isArray(v)) {
      out[k] = `array(${v.length})`;
    } else {
      out[k] = "[object]";
    }
  }
  return out;
}

function emitToKino(level, line) {
  try {
    if (typeof kino !== "undefined" && kino.log) {
      if (level === "ERROR" && typeof kino.log.error === "function") {
        kino.log.error(line);
        return;
      }
      if (level === "WARN" && typeof kino.log.warn === "function") {
        kino.log.warn(line);
        return;
      }
      if (typeof kino.log.info === "function") {
        kino.log.info(line);
        return;
      }
    }
  } catch {
    // Ignore logging transport failure
  }
  if (typeof console !== "undefined") {
    if (level === "ERROR" && typeof console.error === "function") console.error(line);
    else if (level === "WARN" && typeof console.warn === "function") console.warn(line);
    else if (typeof console.log === "function") console.log(line);
  }
}

export function logEvent(level, op, corrId, message, meta) {
  const safeLevel = level === "ERROR" || level === "WARN" ? level : "INFO";
  const cleanMeta = scrubMeta(meta);
  const metaParts = Object.keys(cleanMeta).map((k) => `${k}=${cleanMeta[k]}`);
  const suffix = metaParts.length ? ` | ${metaParts.join(" ")}` : "";
  const raw = `[miruro][${safeLevel}][${op || "core"}][${corrId || "-"}] ${scrubString(message)}${suffix}`;
  const line = raw.length > MAX_MSG_CHARS ? raw.slice(0, MAX_MSG_CHARS - 3) + "..." : raw;

  ringBuffer.push({
    ts: Date.now(),
    level: safeLevel,
    op: String(op || "core"),
    message: scrubString(message),
    meta: cleanMeta,
  });
  if (ringBuffer.length > MAX_RING_ENTRIES) {
    ringBuffer.splice(0, ringBuffer.length - MAX_RING_ENTRIES);
  }

  emitToKino(safeLevel, line);
  return line;
}

export const logger = {
  info(op, corrId, msg, meta) {
    return logEvent("INFO", op, corrId, msg, meta);
  },
  warn(op, corrId, msg, meta) {
    return logEvent("WARN", op, corrId, msg, meta);
  },
  error(op, corrId, msg, meta) {
    return logEvent("ERROR", op, corrId, msg, meta);
  },
  getRecent(limit = 10) {
    const n = Math.max(1, Math.min(MAX_RING_ENTRIES, Number(limit) || 10));
    return ringBuffer.slice(-n);
  },
  getSummary() {
    let errors = 0;
    let warns = 0;
    let lastError = null;
    for (let i = 0; i < ringBuffer.length; i++) {
      const e = ringBuffer[i];
      if (e.level === "ERROR") {
        errors++;
        lastError = e.message;
      } else if (e.level === "WARN") {
        warns++;
      }
    }
    return { total: ringBuffer.length, errors, warns, lastError };
  },
  clear() {
    ringBuffer.length = 0;
  },
};
