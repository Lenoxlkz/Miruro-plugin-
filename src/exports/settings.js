// Settings hooks (settingsStatus, action, validateSettings) for Miruro plugin.
// Integrates visualBrowser session verification (Chrome 140, manual "Listo" completion,
// 4 Cloudflare cookies up to 1,500 chars via spill) alongside manual cookie fallback.

import { withSettingsMiddleware } from "../core/middleware.js";
import { isEnglish, logger } from "../core/logger.js";
import {
  BASE_URL,
  BROWSER_USER_AGENT,
  getCombinedCookie,
  isSessionExpired,
  markSessionExpired,
} from "../core/http.js";
import { clearMiruroCache } from "../api/miruro.js";

function hasSavedCookie() {
  return Boolean(getCombinedCookie());
}

function getManualUserAgent() {
  try {
    if (typeof kino !== "undefined" && kino.config) {
      return String(kino.config.get("userAgent") || "").trim();
    }
  } catch {
    // Ignore
  }
  return "";
}

export const settingsStatus = withSettingsMiddleware(
  "settingsStatus",
  async () => {
    await null;
    const en = isEnglish();
    const expired = isSessionExpired();
    const hasCookie = hasSavedCookie();
    const summary = logger.getSummary();

    let text;
    if (expired) {
      text = en
        ? "Cloudflare requested new verification. Open Verify in browser."
        : "Cloudflare pidió nueva verificación. Abre «Verificar en navegador».";
    } else if (hasCookie) {
      text = en
        ? "Session verified (cookies stored locally)."
        : "Sesión verificada (cookies guardadas de forma local).";
    } else {
      text = en
        ? "Direct connection (no stored cookies)."
        : "Conexión directa (sin cookies guardadas).";
    }

    if (summary.errors > 0 && !expired) {
      text += en
        ? ` Recent errors: ${summary.errors}.`
        : ` Errores recientes: ${summary.errors}.`;
    }

    return {
      sessionStatus: text,
      hide: ["cfCookie2", "cfCookie3"],
    };
  },
  () => ({
    sessionStatus: isEnglish() ? "Status unavailable" : "Estado no disponible",
    hide: ["cfCookie2", "cfCookie3"],
  }),
);

export async function runVerifySession(source = "settings") {
  await null;
  const en = isEnglish();
  if (typeof kino === "undefined" || !kino.visualBrowser || !kino.visualBrowser.available) {
    return {
      ok: false,
      message: en
        ? "Visual browser is not available on this device. Paste your cookies below."
        : "El navegador integrado no está disponible en este dispositivo. Pega tus cookies abajo.",
    };
  }

  // Always use Kino's Chrome 140 browser UA ("browser") and never inject a manual
  // User-Agent from Ajustes into the verification window so Cloudflare won't reject
  // newly issued cookies.
  const hadManualUa = Boolean(getManualUserAgent());

  try {
    const res = await kino.visualBrowser.open({
      url: `${BASE_URL}/`,
      title: en ? "Verify Miruro session" : "Verifica tu sesión en Miruro",
      userAgent: "browser",
      collect: {
        cookies: ["cf_clearance", "__cf_bm", "XSRF-TOKEN", "miruro_session"],
        storeAs: {
          setting: "cfCookie",
          format: "header",
          spill: ["cfCookie2", "cfCookie3"],
          ...(source === "screen" ? { thenEvent: "sessionVerified" } : {}),
        },
      },
      timeoutMs: 300000,
    });

    if (res && res.status === "done") {
      markSessionExpired(false);
      const effectiveUa =
        typeof res.userAgent === "string" && res.userAgent.trim()
          ? res.userAgent.trim().slice(0, 300)
          : BROWSER_USER_AGENT;
      try {
        if (typeof kino.storage !== "undefined") {
          kino.storage.set("miruro_verified_at", String(Date.now()));
          kino.storage.set("miruro_ua", effectiveUa);
        }
      } catch {
        // Ignore storage error
      }
      logger.info("verifySession", source, "visual_browser_done", {
        stored: res.stored === true,
        cookieCount: Array.isArray(res.storedNames) ? res.storedNames.length : 0,
      });
      return {
        ok: true,
        refresh: true,
        clearManualUa: hadManualUa,
        message: en
          ? "Session verified. You can now browse and watch anime."
          : "Sesión verificada. Ya puedes explorar y ver anime.",
      };
    }

    if (res && res.status === "timeout") {
      return {
        ok: false,
        message: en
          ? "Verification timed out. Open the browser again and tap Done when ready."
          : "La verificación tardó demasiado. Abre el navegador de nuevo y pulsa Listo.",
      };
    }

    return {
      ok: false,
      message: en
        ? "Verification was closed before pressing Done."
        : "Cerraste la ventana antes de pulsar Listo.",
    };
  } catch (err) {
    const code = String(err?.code || "unavailable");
    logger.warn("verifySession", source, "visual_browser_failed", { code });
    return {
      ok: false,
      message:
        code === "store_failed"
          ? en
            ? "Cookies exceeded storage capacity."
            : "Las cookies superaron el límite permitido."
          : en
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
        ...(outcome.ok && outcome.clearManualUa ? { clearSettings: ["userAgent"] } : {}),
      };
    }

    if (key === "clearSession") {
      clearMiruroCache();
      markSessionExpired(false);
      try {
        if (typeof kino !== "undefined" && kino.storage) {
          kino.storage.remove("miruro_cf_cookie");
          kino.storage.remove("miruro_ua");
          kino.storage.remove("miruro_verified_at");
          kino.storage.remove("miruro_session_expired");
        }
      } catch {
        // Ignore
      }
      logger.clear();
      return {
        clearSettings: ["cfCookie", "cfCookie2", "cfCookie3", "userAgent"],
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

    for (const slot of ["cfCookie", "cfCookie2", "cfCookie3"]) {
      if (slot in next && typeof next[slot] === "string" && next[slot].length > 0) {
        if (/[\r\n\0]/.test(next[slot])) {
          errors[slot] = en
            ? "Cookie cannot contain line breaks."
            : "La cookie no puede contener saltos de línea.";
        } else if (next[slot].length > 500) {
          errors[slot] = en ? "Cookie block is too long." : "Este bloque de cookie es demasiado largo.";
        }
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
