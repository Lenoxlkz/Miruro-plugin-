// Settings hooks (settingsStatus, action, validateSettings) for Miruro plugin.
// Integrates visualBrowser session verification alongside manual cookie fallback.

import { withSettingsMiddleware } from "../core/middleware.js";
import { isEnglish, logger } from "../core/logger.js";
import { BASE_URL } from "../core/http.js";
import { clearMiruroCache } from "../api/miruro.js";

function hasSavedCookie() {
  try {
    if (typeof kino !== "undefined" && kino.config) {
      const c = String(kino.config.get("cfCookie") || "").trim();
      if (c) return true;
    }
    if (typeof kino !== "undefined" && kino.storage) {
      const s = kino.storage.get("miruro_cf_cookie");
      if (s) return true;
    }
  } catch {
    // Ignore
  }
  return false;
}

export const settingsStatus = withSettingsMiddleware(
  "settingsStatus",
  async () => {
    await null;
    const en = isEnglish();
    const hasCookie = hasSavedCookie();
    const summary = logger.getSummary();

    let text = hasCookie
      ? en
        ? "Session verified (cookie stored)."
        : "Sesión verificada (cookie guardada)."
      : en
        ? "Direct connection (no stored cookie)."
        : "Conexión directa (sin cookie guardada).";

    if (summary.errors > 0) {
      text += en
        ? ` Recent errors: ${summary.errors}.`
        : ` Errores recientes: ${summary.errors}.`;
    }

    return { sessionStatus: text };
  },
  () => ({ sessionStatus: isEnglish() ? "Status unavailable" : "Estado no disponible" }),
);

export async function runVerifySession(source = "settings") {
  await null;
  const en = isEnglish();
  if (typeof kino === "undefined" || !kino.visualBrowser || !kino.visualBrowser.available) {
    return {
      ok: false,
      message: en
        ? "Visual browser is not available on this device. Paste your cf_clearance cookie below."
        : "El navegador integrado no está disponible en este dispositivo. Pega tu cookie cf_clearance abajo.",
    };
  }

  try {
    const res = await kino.visualBrowser.open({
      url: `${BASE_URL}/discover`,
      title: en ? "Verify Miruro session" : "Verifica tu sesión en Miruro",
      doneWhen: {
        urlMatches: "^https://miruro\\.cx/(discover|trending|schedule|watch|$)",
      },
      collect: {
        cookies: ["cf_clearance"],
        storeAs: {
          setting: "cfCookie",
          format: "header",
          ...(source === "screen" ? { thenEvent: "sessionVerified" } : {}),
        },
      },
      timeoutMs: 120000,
    });

    if (res && res.status === "done") {
      try {
        if (typeof kino.storage !== "undefined") {
          kino.storage.set("miruro_verified_at", String(Date.now()));
          if (typeof res.userAgent === "string" && res.userAgent.trim()) {
            kino.storage.set("miruro_ua", res.userAgent.trim().slice(0, 300));
          }
        }
      } catch {
        // Ignore storage error
      }
      logger.info("verifySession", source, "visual_browser_done", {
        stored: res.stored === true,
      });
      return {
        ok: true,
        refresh: true,
        message: en
          ? "Session verified. You can now browse and watch anime."
          : "Sesión verificada. Ya puedes explorar y ver anime.",
      };
    }

    return {
      ok: false,
      message: en
        ? "Verification was closed before finishing."
        : "Cerraste la verificación antes de completarla.",
    };
  } catch (err) {
    const code = String(err?.code || "unavailable");
    logger.warn("verifySession", source, "visual_browser_failed", { code });
    return {
      ok: false,
      message: en
        ? "Could not open the browser window right now."
        : "No se pudo abrir la ventana del navegador en este momento.",
    };
  }
}

export const action = withSettingsMiddleware(
  "action",
  async (_ctx, key) => {
    await null;
    const en = isEnglish();

    if (key === "verifySession") {
      const outcome = await runVerifySession("settings");
      return {
        message: outcome.message,
        refresh: outcome.refresh === true,
      };
    }

    if (key === "clearSession") {
      clearMiruroCache();
      try {
        if (typeof kino !== "undefined" && kino.storage) {
          kino.storage.remove("miruro_cf_cookie");
          kino.storage.remove("miruro_ua");
          kino.storage.remove("miruro_verified_at");
        }
      } catch {
        // Ignore
      }
      logger.clear();
      return {
        clearSettings: ["cfCookie", "userAgent"],
        refresh: true,
        message: en ? "Cookies and local cache cleared." : "Cookies y caché local eliminadas.",
      };
    }

    return {
      message: en ? "Action not recognized." : "Acción no reconocida.",
    };
  },
  () => ({ message: isEnglish() ? "Action failed." : "No se pudo completar la acción." }),
);

export const validateSettings = withSettingsMiddleware(
  "validateSettings",
  async (_ctx, next) => {
    await null;
    if (!next || typeof next !== "object") return null;
    const en = isEnglish();
    const errors = {};

    if ("audioPref" in next && next.audioPref !== "sub" && next.audioPref !== "dub") {
      errors.audioPref = en ? "Choose SUB or DUB." : "Elige SUB o DUB.";
    }

    if ("cfCookie" in next && typeof next.cfCookie === "string" && next.cfCookie.length > 0) {
      if (/[\r\n\0]/.test(next.cfCookie)) {
        errors.cfCookie = en
          ? "Cookie cannot contain line breaks."
          : "La cookie no puede contener saltos de línea.";
      } else if (next.cfCookie.length > 1024) {
        errors.cfCookie = en ? "Cookie is too long." : "La cookie es demasiado larga.";
      }
    }

    if ("userAgent" in next && typeof next.userAgent === "string" && next.userAgent.length > 0) {
      if (/[\r\n\0]/.test(next.userAgent) || next.userAgent.length > 300) {
        errors.userAgent = en ? "Invalid User-Agent value." : "User-Agent no válido.";
      }
    }

    return Object.keys(errors).length > 0 ? errors : null;
  },
  () => null,
);
