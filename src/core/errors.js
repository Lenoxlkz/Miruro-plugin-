// Typed errors and Kino error mapping strictly compliant with userMessage safety rules.
import { isEnglish, scrubString } from "./logger.js";

const VALID_KINO_CODES = new Set([
  "auth_required",
  "not_found",
  "geo_blocked",
  "rate_limited",
  "unavailable",
]);

export const ERROR_KIND = {
  CLOUDFLARE_CHALLENGE: "CLOUDFLARE_CHALLENGE",
  HTTP_ERROR: "HTTP_ERROR",
  TIMEOUT: "TIMEOUT",
  NETWORK: "NETWORK",
  PARSE_ERROR: "PARSE_ERROR",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  HOST_NOT_ALLOWED: "HOST_NOT_ALLOWED",
  RATE_LIMITED: "RATE_LIMITED",
  NOT_FOUND: "NOT_FOUND",
  GEO_BLOCKED: "GEO_BLOCKED",
  BROWSER_UNAVAILABLE: "BROWSER_UNAVAILABLE",
  BROWSER_BLOCKED: "BROWSER_BLOCKED",
  INTERNAL: "INTERNAL",
};

export class MiruroError extends Error {
  constructor(kinoCode, kind, detail, opts = {}) {
    super(detail || kind);
    this.name = "MiruroError";
    this.kinoCode = VALID_KINO_CODES.has(kinoCode) ? kinoCode : "unavailable";
    this.kind = kind || ERROR_KIND.INTERNAL;
    this.status = opts.status || null;
    this.userMessage = opts.userMessage || null;
    this.retryable = opts.retryable === true;
  }
}

export function buildUserMessage(kind, kinoCode) {
  const en = isEnglish();
  if (kind === ERROR_KIND.CLOUDFLARE_CHALLENGE || kinoCode === "auth_required") {
    return en
      ? "The site requires browser verification. Open plugin settings to verify."
      : "El sitio pide verificar tu sesión. Abre los ajustes del plugin para hacerlo.";
  }
  if (kind === ERROR_KIND.RATE_LIMITED || kinoCode === "rate_limited") {
    return en
      ? "Too many requests right now. Please wait a moment and try again."
      : "Hay demasiadas peticiones en este momento. Espera un minuto e intenta de nuevo.";
  }
  if (kind === ERROR_KIND.GEO_BLOCKED || kinoCode === "geo_blocked") {
    return en
      ? "This anime is not available in your region right now."
      : "Este anime no está disponible en tu región en este momento.";
  }
  if (kind === ERROR_KIND.NOT_FOUND || kinoCode === "not_found") {
    return en
      ? "We could not find playable sources for this episode."
      : "No encontramos fuentes disponibles para este episodio.";
  }
  if (kind === ERROR_KIND.BROWSER_BLOCKED) {
    return en
      ? "The video server blocked automatic capture. Try another copy or verify session."
      : "El servidor bloqueó la captura automática. Prueba otra copia o verifica tu sesión.";
  }
  if (kind === ERROR_KIND.TIMEOUT) {
    return en
      ? "The source took too long to respond. Please try again."
      : "La fuente tardó demasiado en responder. Intenta de nuevo.";
  }
  return en
    ? "Miruro is temporarily unavailable. Please try again shortly."
    : "Miruro no responde en este momento. Intenta de nuevo en un momento.";
}

export function sanitizeUserMessage(msg) {
  if (typeof msg !== "string") return null;
  const clean = msg
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/www\.\S+/gi, "")
    .replace(/\bkino\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length < 4 || clean.length > 160) return null;
  if (clean.split(" ").length < 2) return null;
  return clean;
}

export function isAlreadyKinoError(err) {
  if (!err || typeof err !== "object") return false;
  return err.isKinoError === true || (VALID_KINO_CODES.has(err.code) && err.name === "KinoError");
}

export function toKinoError(err, opName) {
  if (isAlreadyKinoError(err)) return err;

  let kinoCode = "unavailable";
  let kind = ERROR_KIND.INTERNAL;
  let detail = `${opName || "op"}: failed`;
  let customUserMsg = null;

  if (err instanceof MiruroError) {
    kinoCode = err.kinoCode;
    kind = err.kind;
    detail = scrubString(`${opName}:${err.kind}:${err.message}`).slice(0, 195);
    customUserMsg = err.userMessage;
  } else if (err && typeof err === "object") {
    const code = String(err.code || "");
    if (code === "timeout") {
      kinoCode = "unavailable";
      kind = ERROR_KIND.TIMEOUT;
    } else if (code === "host_not_allowed") {
      kinoCode = "unavailable";
      kind = ERROR_KIND.HOST_NOT_ALLOWED;
    } else if (code === "rate_limited") {
      kinoCode = "rate_limited";
      kind = ERROR_KIND.RATE_LIMITED;
    } else if (code === "blocked") {
      kinoCode = "auth_required";
      kind = ERROR_KIND.BROWSER_BLOCKED;
    } else if (VALID_KINO_CODES.has(code)) {
      kinoCode = code;
    }
    detail = scrubString(`${opName}:${code || "err"}:${err.message || "error"}`).slice(0, 195);
  } else {
    detail = scrubString(`${opName}:${String(err || "unknown")}`).slice(0, 195);
  }

  const userMessage = sanitizeUserMessage(customUserMsg || buildUserMessage(kind, kinoCode));
  try {
    if (typeof kino !== "undefined" && typeof kino.error === "function") {
      if (userMessage) {
        return kino.error(kinoCode, detail, { userMessage });
      }
      return kino.error(kinoCode, detail);
    }
  } catch {
    // Fallback below if kino.error is unavailable in bare unit tests
  }
  const fallback = new Error(detail);
  fallback.code = kinoCode;
  fallback.userMessage = userMessage;
  return fallback;
}
