// Kino Screens UI (`screen` and `screenEvent`, delivered via enhancements["14"]).
// Pure declarative Flutter-style tree adapting to phone and TV from one tree,
// wrapped in centralized exception & logging middleware.

import { withScreenMiddleware } from "../core/middleware.js";
import { isEnglish, logger } from "../core/logger.js";
import { ERROR_KIND, MiruroError, buildUserMessage } from "../core/errors.js";
import {
  fetchTrending,
  fetchDiscover,
  fetchSchedule,
  fetchInfo,
  searchBrowse,
  parseRef,
  slugifyTitle,
} from "../api/miruro.js";
import { runVerifySession } from "./settings.js";
import { buildShareSheet, handleOpenShare, handleSendShare } from "./share.js";

function cleanArgId(raw) {
  if (typeof raw !== "string") return "";
  const s = raw.trim().replace(/[^A-Za-z0-9._~-]/g, "");
  return s.slice(0, 128);
}

function withScreenOpenArgs(item) {
  const parsed = parseRef(item.ref);
  return {
    ...item,
    open: {
      screen: {
        args: {
          id: parsed.id || item.id,
          slug: parsed.slug || slugifyTitle(item.title),
          ref: item.ref,
          title: item.title,
        },
      },
    },
  };
}

function buildErrorCard(errorKind, errorMessage) {
  const isCloudflare = errorKind === ERROR_KIND.CLOUDFLARE_CHALLENGE;
  const buttons = [
    {
      type: "ElevatedButton",
      key: "retryLoad",
      icon: "refresh",
      labelText: "Reintentar",
      labelTextEn: "Retry",
      onPressed: "retry",
      autofocus: true,
    },
  ];
  if (isCloudflare) {
    buttons.unshift({
      type: "ElevatedButton",
      key: "verifyBrowserBtn",
      icon: "lock",
      labelText: "Verificar sesión",
      labelTextEn: "Verify session",
      onPressed: { event: "verifySession", timeoutMs: 30000 },
      autofocus: true,
    });
  }

  return {
    type: "Card",
    key: "errorCard",
    padding: 16,
    children: [
      {
        type: "Column",
        gap: 12,
        children: [
          {
            type: "Text",
            style: "h4",
            color: "error",
            canRequestFocus: true,
            text: isCloudflare ? "Verificación requerida" : "Problema de conexión",
            textEn: isCloudflare ? "Verification required" : "Connection issue",
          },
          {
            type: "Text",
            style: "p",
            canRequestFocus: true,
            text: errorMessage || buildUserMessage(errorKind, "unavailable"),
            textEn: errorMessage || buildUserMessage(errorKind, "unavailable"),
          },
          {
            type: "Row",
            wrap: true,
            gap: 12,
            children: buttons,
          },
        ],
      },
    ],
  };
}

function buildSkeletonGrid() {
  return {
    type: "Column",
    key: "loadingSkeleton",
    gap: 12,
    children: [
      { type: "Skeleton", shape: "line", lines: 2 },
      {
        type: "Row",
        wrap: true,
        gap: 12,
        children: [
          { type: "Skeleton", key: "sk1", shape: "card", span: { compact: 6, expanded: 3 } },
          { type: "Skeleton", key: "sk2", shape: "card", span: { compact: 6, expanded: 3 } },
          { type: "Skeleton", key: "sk3", shape: "card", span: { compact: 6, expanded: 3 } },
          { type: "Skeleton", key: "sk4", shape: "card", span: { compact: 6, expanded: 3 } },
        ],
      },
    ],
  };
}

function buildHomeBody(state, device) {
  const category = state.category || "trending";
  const items = Array.isArray(state.items?.[category]) ? state.items[category] : [];
  const children = [];

  children.push({
    type: "TabBar",
    key: "categoryTabs",
    divider: false,
    value: category,
    onChanged: "selectCategory",
    tabs: [
      { value: "trending", label: "Tendencias", labelEn: "Trending" },
      { value: "discover", label: "Descubrir", labelEn: "Discover" },
      { value: "schedule", label: "Horario", labelEn: "Schedule" },
    ],
  });

  if (state.errorMessage) {
    children.push(buildErrorCard(state.errorKind, state.errorMessage));
  } else if (state.loading && items.length === 0) {
    children.push(buildSkeletonGrid());
  } else if (items.length === 0) {
    children.push({
      type: "emptyState",
      icon: "movie",
      title: "Sin títulos disponibles",
      titleEn: "No titles available",
      text: "Toca Reintentar o verifica tu sesión en Ajustes si Miruro solicita validación.",
      textEn: "Tap Retry or verify your session in Settings if Miruro asks for validation.",
    });
    children.push({
      type: "ElevatedButton",
      key: "emptyRetry",
      icon: "refresh",
      labelText: "Reintentar",
      labelTextEn: "Retry",
      onPressed: "retry",
      autofocus: true,
    });
  } else {
    const featured = items[0];
    if (featured) {
      children.push({
        type: "heroCard",
        key: `hero_${featured.id}`,
        title: featured.title,
        text: (featured.overview || (featured.genres || []).join(" · ") || "Disponible en Miruro").slice(0, 180),
        ...(featured.backdrop || featured.poster ? { image: featured.backdrop || featured.poster } : {}),
        buttons: [
          {
            type: "ElevatedButton",
            key: "heroOpenDetail",
            icon: "play",
            labelText: "Ver ficha",
            labelTextEn: "View details",
            onPressed: {
              event: "openDetail",
              arg: featured.ref,
            },
            autofocus: device === "tv",
          },
        ],
      });
    }

    children.push({
      type: "titleGrid",
      key: `grid_${category}`,
      columns: { compact: 2, medium: 4, expanded: 5 },
      items: items.slice(0, 30).map(withScreenOpenArgs),
    });
  }

  return {
    type: "SingleChildScrollView",
    key: `scroll-home-${category}`,
    children: [
      {
        type: "Column",
        padding: 16,
        gap: 16,
        children,
      },
    ],
  };
}

function buildSearchBody(state) {
  const results = Array.isArray(state.searchResults) ? state.searchResults : [];
  const query = String(state.searchQuery || "");

  const children = [
    {
      type: "TextField",
      key: "searchBox",
      kind: "search",
      labelText: "Buscar anime en Miruro",
      labelTextEn: "Search anime on Miruro",
      hintText: "Ej. Jujutsu Kaisen, Frieren...",
      hintTextEn: "E.g. Jujutsu Kaisen, Frieren...",
      trailingIcon: "search",
      trailingLabel: "Buscar",
      trailingLabelEn: "Search",
      onTrailingTap: "runSearch",
      onSubmitted: "runSearch",
    },
  ];

  if (state.searchErrorMessage) {
    children.push(buildErrorCard(state.searchErrorKind, state.searchErrorMessage));
  } else if (state.searching) {
    children.push(buildSkeletonGrid());
  } else if (query && results.length === 0) {
    children.push({
      type: "emptyState",
      icon: "search",
      title: "Sin resultados",
      titleEn: "No results",
      text: `No encontramos anime para «${query.slice(0, 60)}».`,
      textEn: `No anime found for "${query.slice(0, 60)}".`,
    });
  } else if (results.length > 0) {
    children.push({
      type: "Text",
      style: "caption",
      color: "muted",
      canRequestFocus: true,
      text: `${results.length} resultados para «${query.slice(0, 60)}»`,
      textEn: `${results.length} results for "${query.slice(0, 60)}"`,
    });
    children.push({
      type: "titleGrid",
      key: "grid-search-results",
      columns: { compact: 2, medium: 4, expanded: 5 },
      items: results.slice(0, 30).map(withScreenOpenArgs),
    });
  } else {
    children.push({
      type: "Card",
      key: "searchHintCard",
      padding: 16,
      children: [
        {
          type: "Text",
          style: "p",
          color: "muted",
          canRequestFocus: true,
          text: "Escribe el nombre de un anime y presiona buscar para ver episodios en SUB y DUB.",
          textEn: "Type an anime title and press search to view SUB and DUB episodes.",
        },
      ],
    });
  }

  return {
    type: "SingleChildScrollView",
    key: "scroll-search",
    children: [
      {
        type: "Column",
        padding: 16,
        gap: 16,
        children,
      },
    ],
  };
}

function buildSettingsBody(state) {
  const summary = logger.getSummary();
  const hasCookie = (() => {
    try {
      return Boolean(
        (typeof kino !== "undefined" && kino.config && String(kino.config.get("cfCookie") || "").trim()) ||
          (typeof kino !== "undefined" && kino.storage && kino.storage.get("miruro_cf_cookie")),
      );
    } catch {
      return false;
    }
  })();

  const children = [
    {
      type: "Card",
      key: "sessionCard",
      padding: 16,
      children: [
        {
          type: "Column",
          gap: 12,
          children: [
            {
              type: "Text",
              style: "h4",
              canRequestFocus: true,
              text: "Sesión y protección Cloudflare",
              textEn: "Session and Cloudflare protection",
            },
            {
              type: "Text",
              style: "p",
              canRequestFocus: true,
              color: hasCookie ? "success" : "muted",
              text: hasCookie
                ? "Sesión verificada (cookie guardada de forma local)."
                : "Sin cookie guardada. Si Miruro pide verificación, abre el navegador.",
              textEn: hasCookie
                ? "Session verified (cookie stored locally)."
                : "No stored cookie. If Miruro asks for verification, open the browser.",
            },
            {
              type: "ElevatedButton",
              key: "verifyBrowserSettings",
              icon: "lock",
              labelText: "Verificar en navegador",
              labelTextEn: "Verify in browser",
              onPressed: { event: "verifySession", timeoutMs: 30000 },
              autofocus: true,
            },
          ],
        },
      ],
    },
    {
      type: "settings",
      key: "miruroSettings",
      autoSave: true,
      onSaved: "settingsSaved",
    },
    {
      type: "Card",
      key: "diagCard",
      padding: 16,
      children: [
        {
          type: "Column",
          gap: 8,
          children: [
            {
              type: "Text",
              style: "h5",
              canRequestFocus: true,
              text: "Diagnóstico del middleware",
              textEn: "Middleware diagnostics",
            },
            {
              type: "Text",
              style: "caption",
              color: "muted",
              canRequestFocus: true,
              text: `Eventos registrados: ${summary.total} · Errores: ${summary.errors} · Avisos: ${summary.warns}`,
              textEn: `Recorded events: ${summary.total} · Errors: ${summary.errors} · Warnings: ${summary.warns}`,
            },
            ...(state.lastDiagnostic
              ? [
                  {
                    type: "Text",
                    style: "caption",
                    color: "muted",
                    canRequestFocus: true,
                    text: String(state.lastDiagnostic).slice(0, 180),
                    textEn: String(state.lastDiagnostic).slice(0, 180),
                  },
                ]
              : []),
          ],
        },
      ],
    },
  ];

  return {
    type: "SingleChildScrollView",
    key: "scroll-settings",
    children: [
      {
        type: "Column",
        padding: 16,
        gap: 16,
        children,
      },
    ],
  };
}

function buildDetailScreen(state) {
  const detail = state.detail || {};
  const item = detail.item || null;
  const episodes = Array.isArray(detail.episodes) ? detail.episodes : [];
  const shareNode = buildShareSheet(state.share || null);

  const bodyChildren = [];
  if (detail.errorMessage) {
    bodyChildren.push(buildErrorCard(detail.errorKind, detail.errorMessage));
  } else if (detail.loading || !item) {
    bodyChildren.push(buildSkeletonGrid());
  } else {
    bodyChildren.push({
      type: "Row",
      wrap: true,
      gap: 16,
      crossAxis: "start",
      children: [
        ...(item.poster
          ? [
              {
                type: "Image",
                key: "detailPoster",
                url: item.poster,
                aspect: "2:3",
                width: { compact: 120, expanded: 160 },
                borderRadius: "medium",
                span: { compact: 4, expanded: 3 },
              },
            ]
          : []),
        {
          type: "Column",
          gap: 8,
          span: { compact: item.poster ? 8 : 12, expanded: item.poster ? 9 : 12 },
          children: [
            {
              type: "Text",
              style: "h2",
              canRequestFocus: true,
              text: item.title,
              textEn: item.title,
            },
            {
              type: "Text",
              style: "caption",
              color: "muted",
              canRequestFocus: true,
              text: [
                item.year,
                item.rating ? `${item.rating}/10` : null,
                (item.genres || []).slice(0, 3).join(" · "),
              ]
                .filter(Boolean)
                .join(" · ") || "Anime en Miruro",
              textEn: [
                item.year,
                item.rating ? `${item.rating}/10` : null,
                (item.genres || []).slice(0, 3).join(" · "),
              ]
                .filter(Boolean)
                .join(" · ") || "Anime on Miruro",
            },
            ...(item.overview
              ? [
                  {
                    type: "Text",
                    style: "p",
                    canRequestFocus: true,
                    text: item.overview.slice(0, 480),
                    textEn: item.overview.slice(0, 480),
                  },
                ]
              : []),
            {
              type: "Row",
              wrap: true,
              gap: 12,
              children: [
                {
                  type: "ElevatedButton",
                  key: "openInKinoTitle",
                  icon: "play",
                  labelText: "Abrir en Kino",
                  labelTextEn: "Open in Kino",
                  autofocus: true,
                  onPressed: {
                    go: {
                      title: {
                        ref: item.ref,
                        kind: item.kind || "series",
                        id: item.id,
                        title: item.title,
                        ...(item.adult === true ? { adult: true } : {}),
                      },
                    },
                  },
                },
                {
                  type: "TextButton",
                  key: "shareTitleBtn",
                  icon: "share",
                  labelText: "Compartir",
                  labelTextEn: "Share",
                  onPressed: { event: "openShare", arg: "title" },
                },
              ],
            },
          ],
        },
      ],
    });

    if (episodes.length > 0) {
      bodyChildren.push({ type: "Divider" });
      bodyChildren.push({
        type: "Text",
        style: "h4",
        canRequestFocus: true,
        text: `Episodios (${episodes.length})`,
        textEn: `Episodes (${episodes.length})`,
      });
      const shownEps = episodes.slice(0, 40);
      for (let i = 0; i < shownEps.length; i++) {
        const ep = shownEps[i];
        bodyChildren.push({
          type: "ListTile",
          key: `ep_${ep.number}`,
          title: ep.title || `Episodio ${ep.number}`,
          titleEn: ep.title || `Episode ${ep.number}`,
          subtitle: `Episodio ${ep.number}`,
          subtitleEn: `Episode ${ep.number}`,
          leading: { type: "Icon", name: "play" },
          onTap: {
            go: {
              play: {
                ref: ep.ref,
                kind: "episode",
                id: `${item.id}-ep-${ep.number}`,
                title: `${item.title} · Ep ${ep.number}`,
                ...(item.adult === true ? { adult: true } : {}),
              },
            },
          },
        });
      }
    }
  }

  bodyChildren.push(shareNode);

  return {
    type: "Scaffold",
    onBack: "back",
    appBar: {
      type: "AppBar",
      title: item?.title ? String(item.title).slice(0, 32) : "Detalle",
      titleEn: item?.title ? String(item.title).slice(0, 32) : "Details",
      mergeWithKinoBar: true,
      dense: true,
      leading: {
        type: "IconButton",
        icon: "arrow_back",
        labelText: "Volver",
        labelTextEn: "Back",
        onPressed: "back",
      },
      actions: [
        {
          type: "IconButton",
          key: "shareDetailAction",
          icon: "share",
          labelText: "Compartir",
          labelTextEn: "Share",
          onPressed: { event: "openShare", arg: item ? "title" : "" },
        },
      ],
    },
    body: {
      type: "SingleChildScrollView",
      key: `scroll-detail-${item?.id || "pending"}`,
      children: [
        {
          type: "Column",
          padding: 16,
          gap: 16,
          children: bodyChildren,
        },
      ],
    },
  };
}

export const screen = withScreenMiddleware("screen", async (_ctx, payload = {}) => {
  await null;
  const { state = {}, route = { name: "main" }, device = "phone" } = payload;

  if (route?.name === "detail") {
    return buildDetailScreen(state);
  }

  const activeTab = state.tab || "home";
  let body;
  if (activeTab === "search") {
    body = buildSearchBody(state);
  } else if (activeTab === "settings") {
    body = buildSettingsBody(state);
  } else {
    body = buildHomeBody(state, device);
  }

  const shareNode = buildShareSheet(state.share || null);
  if (body.children && body.children[0] && Array.isArray(body.children[0].children)) {
    body.children[0].children.push(shareNode);
  }

  const scaffold = {
    type: "Scaffold",
    appBar: {
      type: "AppBar",
      title: "Miruro",
      titleEn: "Miruro",
      mergeWithKinoBar: true,
      dense: true,
      leading: {
        type: "IconButton",
        icon: "close",
        labelText: "Cerrar",
        labelTextEn: "Close",
        onPressed: { close: true },
      },
      actions: [
        {
          type: "IconButton",
          key: "refreshAction",
          icon: "refresh",
          labelText: "Actualizar",
          labelTextEn: "Refresh",
          onPressed: "retry",
        },
        {
          type: "IconButton",
          key: "shareBarAction",
          icon: "share",
          labelText: "Compartir",
          labelTextEn: "Share",
          onPressed: { event: "openShare", arg: "" },
        },
      ],
    },
    body,
    bottomNavigationBar: {
      type: "NavigationBar",
      value: activeTab,
      onChanged: "switchTab",
      items: [
        { key: "home", icon: "home", label: "Explorar", labelEn: "Explore" },
        { key: "search", icon: "search", label: "Buscar", labelEn: "Search" },
        { key: "settings", icon: "settings", label: "Ajustes", labelEn: "Settings" },
      ],
    },
  };

  if (activeTab === "search" && state.searchQuery) {
    scaffold.onBack = "clearSearch";
  }

  return scaffold;
});

async function loadCategoryData(category, ctx) {
  await null;
  if (category === "discover") {
    const res = await fetchDiscover(ctx);
    return res.items;
  }
  if (category === "schedule") {
    const res = await fetchSchedule(ctx);
    return res.items;
  }
  const res = await fetchTrending({}, ctx);
  return res.items;
}

async function loadDetailFromArgs(args, ctx) {
  await null;
  const id = cleanArgId(args?.id || parseRef(args?.ref).id);
  const slug = slugifyTitle(args?.slug || parseRef(args?.ref).slug || args?.title || id);
  if (!id) {
    throw new MiruroError("not_found", ERROR_KIND.NOT_FOUND, "Invalid detail route args");
  }
  const info = await fetchInfo(id, slug, ctx);
  return {
    loading: false,
    errorKind: null,
    errorMessage: null,
    item: info.item || { id, ref: `${id}::${slug}`, title: String(args?.title || id), kind: "series" },
    episodes: info.episodes || [],
  };
}

export const screenEvent = withScreenMiddleware(
  "screenEvent",
  async (ctx, payload = {}) => {
    await null;
    const { name, arg, value, state = {}, route = { name: "main" }, installed = {} } = payload;

    if (name === "open") {
      // Opened directly onto detail route (e.g., via go.plugin + openFrom.routes)
      if (route?.name === "detail" || (route?.args && (route.args.id || route.args.ref))) {
        try {
          const detail = await loadDetailFromArgs(route.args || route.params || {}, ctx);
          if (route?.name !== "detail") {
            return {
              route: { push: "detail", params: { id: detail.item.id } },
              state: { detail },
            };
          }
          return { state: { detail } };
        } catch (err) {
          const kind = err instanceof MiruroError ? err.kind : ERROR_KIND.INTERNAL;
          const kinoCode = err instanceof MiruroError ? err.kinoCode : "unavailable";
          return {
            state: {
              detail: {
                loading: false,
                errorKind: kind,
                errorMessage: buildUserMessage(kind, kinoCode),
                item: null,
                episodes: [],
              },
            },
          };
        }
      }

      const category = state.category || "trending";
      const items = await loadCategoryData(category, ctx);
      return {
        state: {
          tab: state.tab || "home",
          category,
          loading: false,
          errorKind: null,
          errorMessage: null,
          items: { ...(state.items || {}), [category]: items },
        },
      };
    }

    if (name === "switchTab") {
      const nextTab = value === "search" || value === "settings" ? value : "home";
      return { state: { tab: nextTab } };
    }

    if (name === "selectCategory" || name === "retry") {
      const category = name === "selectCategory" && (value === "discover" || value === "schedule" || value === "trending")
        ? value
        : state.category || "trending";

      if (route?.name === "detail") {
        const currentId = state.detail?.item?.id || route?.args?.id || route?.params?.id;
        if (currentId) {
          const detail = await loadDetailFromArgs({ id: currentId, slug: state.detail?.item?.title }, ctx);
          return { state: { detail } };
        }
      }

      const items = await loadCategoryData(category, ctx);
      return {
        state: {
          category,
          loading: false,
          errorKind: null,
          errorMessage: null,
          items: { ...(state.items || {}), [category]: items },
        },
      };
    }

    if (name === "openDetail") {
      const detailArgs = typeof arg === "string" ? { ref: arg } : arg || {};
      const detail = await loadDetailFromArgs(detailArgs, ctx);
      return {
        route: { push: "detail", params: { id: detail.item.id } },
        state: { detail },
      };
    }

    if (name === "back") {
      return { route: { pop: true } };
    }

    if (name === "clearSearch") {
      return {
        state: {
          searchQuery: "",
          searchResults: [],
          searchErrorKind: null,
          searchErrorMessage: null,
          inputs: { ...(state.inputs || {}), searchBox: "" },
        },
      };
    }

    if (name === "runSearch") {
      const rawInput =
        typeof value === "string"
          ? value
          : state.inputs?.searchBox || "";
      const q = String(rawInput || "").trim().slice(0, 200);
      if (!q) {
        return {
          toast: isEnglish() ? "Type an anime name to search." : "Escribe el nombre de un anime para buscar.",
        };
      }
      try {
        const res = await searchBrowse({ q, limit: 24, type: "ANIME" }, ctx);
        return {
          state: {
            tab: "search",
            searchQuery: q,
            searching: false,
            searchErrorKind: null,
            searchErrorMessage: null,
            searchResults: res.items,
          },
        };
      } catch (err) {
        const kind = err instanceof MiruroError ? err.kind : ERROR_KIND.INTERNAL;
        const kinoCode = err instanceof MiruroError ? err.kinoCode : "unavailable";
        return {
          state: {
            tab: "search",
            searchQuery: q,
            searching: false,
            searchErrorKind: kind,
            searchErrorMessage: buildUserMessage(kind, kinoCode),
          },
        };
      }
    }

    if (name === "verifySession") {
      const outcome = await runVerifySession("screen");
      return {
        toast: outcome.message,
        ...(outcome.ok ? { state: { errorKind: null, errorMessage: null } } : {}),
      };
    }

    if (name === "sessionVerified") {
      const category = state.category || "trending";
      const items = await loadCategoryData(category, ctx);
      return {
        state: {
          loading: false,
          errorKind: null,
          errorMessage: null,
          items: { ...(state.items || {}), [category]: items },
        },
        toast: isEnglish() ? "Session saved. Catalog updated." : "Sesión guardada. Catálogo actualizado.",
      };
    }

    if (name === "settingsSaved") {
      return {
        state: {
          lastDiagnostic: isEnglish() ? "Preferences updated." : "Preferencias actualizadas.",
        },
        toast: isEnglish() ? "Settings saved." : "Ajustes guardados.",
      };
    }

    if (name === "openShare") {
      return handleOpenShare({ arg, state });
    }

    if (name === "sendShare") {
      return handleSendShare({ value, state, installed });
    }

    return null;
  },
  (_err, info, payload) => {
    if (payload?.route?.name === "detail") {
      return {
        state: {
          detail: {
            loading: false,
            errorKind: info.kind,
            errorMessage: info.message,
            item: payload?.state?.detail?.item || null,
            episodes: payload?.state?.detail?.episodes || [],
          },
        },
      };
    }
    return {
      state: {
        loading: false,
        errorKind: info.kind,
        errorMessage: info.message,
      },
    };
  },
);
