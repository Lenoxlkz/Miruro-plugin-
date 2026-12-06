// Kino Social wall sharing helper (Megaplay pattern).
// Never publishes automatically; saves a draft in Kino Social for user review.

import { isEnglish, logger } from "../core/logger.js";

export const SOCIAL_REPO = "kinotvapp/kino-social";
export const SHARE_SHEET_KEY = "shareSheet";

function toastPair(es, en) {
  return { toast: es, toastEn: en };
}

export function buildShareSheet(shareObj) {
  return {
    type: "BottomSheet",
    key: SHARE_SHEET_KEY,
    title: "Compartir en Kino Social",
    titleEn: "Share on Kino Social",
    children: [
      {
        type: "Form",
        key: "shareForm",
        onSubmitted: { event: "sendShare", timeoutMs: 15000 },
        gap: 12,
        children: [
          {
            type: "TextField",
            key: "shareText",
            multiline: true,
            maxLines: 6,
            maxLength: 500,
            labelText: "Qué quieres contar",
            labelTextEn: "What do you want to say",
          },
          ...(shareObj && shareObj.tmdb
            ? [
                {
                  type: "Switch",
                  key: "shareTitle",
                  value: true,
                  labelText: "Adjuntar el título",
                  labelTextEn: "Attach the title",
                },
              ]
            : []),
          {
            type: "Text",
            style: "caption",
            color: "muted",
            canRequestFocus: true,
            text: "Llega a Kino Social como borrador: allá lo revisas y lo publicas.",
            textEn: "It reaches Kino Social as a draft: you review and post it there.",
          },
          {
            type: "ElevatedButton",
            key: "shareSend",
            icon: "send",
            submit: true,
            labelText: "Enviar a Kino Social",
            labelTextEn: "Send to Kino Social",
          },
        ],
      },
    ],
  };
}

export function handleOpenShare({ arg, state = {} }) {
  const en = isEnglish();
  const detailItem = state.detail?.item || null;
  const share = arg === "title" && detailItem
    ? {
        name: detailItem.title,
        kind: detailItem.kind === "movie" ? "movie" : "series",
        tmdb: Number.isInteger(detailItem.ids?.tmdb) && detailItem.ids.tmdb > 0 ? detailItem.ids.tmdb : null,
      }
    : null;

  const text = share
    ? en
      ? `I'm watching "${share.name}" on Miruro`
      : `Estoy viendo «${share.name}» en Miruro`
    : en
      ? "Watching anime on Miruro"
      : "Viendo anime en Miruro";

  return {
    state: {
      share,
      inputs: {
        ...(state.inputs || {}),
        shareText: text,
        shareTitle: Boolean(share && share.tmdb),
      },
    },
    ui: [{ open: SHARE_SHEET_KEY }],
  };
}

export async function handleSendShare({ value, state = {}, installed = {} }) {
  await null;
  const v = {
    ...(state.inputs || {}),
    ...(value && typeof value === "object" ? value : {}),
  };

  const text = String(v.shareText || "").trim().slice(0, 500);
  const share = state.share || null;
  const hasTmdb = Boolean(share && Number.isInteger(share.tmdb) && share.tmdb > 0);
  const withTitle = hasTmdb && v.shareTitle !== false;

  if (!text && !withTitle) {
    return toastPair("Escribe algo o adjunta el título.", "Write something or attach the title.");
  }

  if (typeof kino === "undefined" || typeof kino.plugins !== "object" || typeof kino.plugins.call !== "function") {
    return toastPair(
      "Actualiza Kino para compartir en Kino Social.",
      "Update Kino to share on Kino Social.",
    );
  }

  const callArg = { from: "Miruro Anime" };
  if (text) callArg.text = text;
  if (withTitle) {
    callArg.title = {
      kind: share.kind === "movie" ? "movie" : "series",
      tmdb: share.tmdb,
    };
  }

  try {
    await kino.plugins.call("social", "share", callArg);
    logger.info("share", "social", "draft_created", { hasTitle: withTitle });
    return {
      ui: [{ close: SHARE_SHEET_KEY }],
      state: { share: null },
      ...toastPair(
        "Listo: tienes el borrador en Kino Social para revisarlo y publicarlo.",
        "Done: the draft waits in Kino Social for you to review and post.",
      ),
    };
  } catch (err) {
    const code = String(err?.code || "unknown");
    logger.warn("share", "social", "share_failed", { code });

    if (code === "provider_missing" && installed[SOCIAL_REPO] !== true) {
      return {
        ui: [{ close: SHARE_SHEET_KEY }],
        go: { installPlugin: { repo: SOCIAL_REPO } },
        ...toastPair("Instala Kino Social para compartir.", "Install Kino Social to share."),
      };
    }
    if (code === "provider_missing") {
      return toastPair(
        "Kino Social está apagado o le falta configurarse: revísalo en Plugins.",
        "Kino Social is off or needs setting up: check it in Plugins.",
      );
    }
    if (code === "not_declared") {
      return toastPair("Actualiza Kino Social para compartir.", "Update Kino Social to share.");
    }
    return toastPair(
      "No se pudo enviar a Kino Social. Inténtalo de nuevo.",
      "Could not send to Kino Social. Try again.",
    );
  }
}
