// Centralized exception and logging middleware for all Kino plugin exports.
// Ensures `await null` precedes any validation/throw (Kino <= 0.9.49 safety)
// and catches, logs, and maps exceptions consistently in one place.

import { logger, nextCorrelationId } from "./logger.js";
import { MiruroError, ERROR_KIND, toKinoError, buildUserMessage } from "./errors.js";

/**
 * Middleware for catalog/playback exports (`search`, `home`, `browse`, `episodes`, `resolve`, `section`, `categories`).
 * Always awaits first, logs start/finish/error with correlation ID, and maps failures to safe kino.error().
 */
export function withExportMiddleware(opName, handler, options = {}) {
  const swappableNullOnFailure = options.nullOnError === true;

  return async function wrappedExport(...args) {
    await null; // Guard against unhandled rejection trap in Kino <= 0.9.49
    const corrId = nextCorrelationId(opName);
    const t0 = Date.now();
    const ctx = { op: opName, corrId, startedAt: t0 };

    logger.info(opName, corrId, "start", { argCount: args.length });
    try {
      const result = await handler(ctx, ...args);
      const ms = Date.now() - t0;
      const count = Array.isArray(result)
        ? result.length
        : Array.isArray(result?.items)
          ? result.items.length
          : Array.isArray(result?.episodes)
            ? result.episodes.length
            : result && typeof result === "object"
              ? 1
              : 0;
      logger.info(opName, corrId, "ok", { ms, count });
      return result;
    } catch (err) {
      const ms = Date.now() - t0;
      const kind = err instanceof MiruroError ? err.kind : String(err?.code || "ERR");
      logger.error(opName, corrId, "fail", { ms, kind, status: err?.status || 0 });
      if (swappableNullOnFailure) {
        return null;
      }
      throw toKinoError(err, opName);
    }
  };
}

/**
 * Middleware for screen exports (`screen`, `screenEvent`).
 * Never throws raw errors out to Kino UI; converts failures into clean screen error state.
 */
export function withScreenMiddleware(opName, handler, fallbackBuilder) {
  return async function wrappedScreen(payload = {}) {
    await null;
    const corrId = nextCorrelationId(opName);
    const t0 = Date.now();
    // Kino gives a screen call 20 s; keep 3 s to answer with an error card instead of being cut off.
    const ctx = { op: opName, corrId, startedAt: t0, deadline: t0 + 17000 };

    logger.info(opName, corrId, "start", {
      route: payload?.route?.name || "main",
      event: payload?.name || "render",
      device: payload?.device || "phone",
    });

    try {
      const res = await handler(ctx, payload);
      logger.info(opName, corrId, "ok", { ms: Date.now() - t0 });
      return res;
    } catch (err) {
      const ms = Date.now() - t0;
      const kind = err instanceof MiruroError ? err.kind : ERROR_KIND.INTERNAL;
      const kinoCode = err instanceof MiruroError ? err.kinoCode : "unavailable";
      logger.error(opName, corrId, "fail", { ms, kind, status: err?.status || 0 });
      if (typeof fallbackBuilder === "function") {
        return fallbackBuilder(err, { kind, kinoCode, message: buildUserMessage(kind, kinoCode) }, payload);
      }
      return {
        state: {
          loading: false,
          errorKind: kind,
          errorMessage: buildUserMessage(kind, kinoCode),
        },
        toast: buildUserMessage(kind, kinoCode),
      };
    }
  };
}

/**
 * Middleware for settings hooks (`settingsStatus`, `action`, `validateSettings`).
 */
export function withSettingsMiddleware(opName, handler, fallbackValue = null) {
  return async function wrappedSettings(...args) {
    await null;
    const corrId = nextCorrelationId(opName);
    const t0 = Date.now();
    const ctx = { op: opName, corrId, startedAt: t0 };
    logger.info(opName, corrId, "start", {});
    try {
      const out = await handler(ctx, ...args);
      logger.info(opName, corrId, "ok", { ms: Date.now() - t0 });
      return out;
    } catch (err) {
      const kind = err instanceof MiruroError ? err.kind : ERROR_KIND.INTERNAL;
      logger.error(opName, corrId, "fail", { ms: Date.now() - t0, kind });
      if (typeof fallbackValue === "function") return fallbackValue(err);
      return fallbackValue;
    }
  };
}
