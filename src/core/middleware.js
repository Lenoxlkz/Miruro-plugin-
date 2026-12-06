// Centralized exception and logging middleware for all Kino plugin exports.
// Ensures `await null` precedes any validation/throw (Kino <= 0.9.49 safety)
// and catches, logs, and maps exceptions consistently in one place.

import { logger, persistIssue, nextCorrelationId } from "./logger.js";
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
// One short persisted line per screen call, so the settings tab shows whether Kino got a tree and what it held.
function traceScreen(opName, payload, res, ms) {
  try {
    const st = payload?.state || {};
    if (opName === "screenEvent") {
      const s2 = (res && res.state) || {};
      const items = s2.items ? Object.values(s2.items).map((v) => (Array.isArray(v) ? v.length : 0)).join("/") : "-";
      const meta = {
        ev: String(payload?.name || "?").slice(0, 16),
        v: String(payload?.value ?? payload?.arg ?? "").slice(0, 14),
        cat: s2.category || "-",
        it: items,
        res: Array.isArray(s2.searchResults) ? s2.searchResults.length : "-",
        go: res && res.go ? Object.keys(res.go)[0] : "-",
        ms,
      };
      persistIssue("INFO", "ev", "", meta);
    } else {
      const json = JSON.stringify(res || {});
      let nodes = 0;
      json.replace(/"type":/g, () => {
        nodes++;
        return "";
      });
      persistIssue("INFO", "draw", "", {
        tab: st.tab || "home",
        cat: st.category || "-",
        n: nodes,
        kb: Math.round(json.length / 1024),
        stkb: Math.round(JSON.stringify(st).length / 1024),
        ms,
      });
    }
  } catch {
    // never break a call
  }
}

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
      traceScreen(opName, payload, res, Date.now() - t0);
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
