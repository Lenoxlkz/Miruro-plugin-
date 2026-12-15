// Kino Screens UI (`screen` and `screenEvent`, delivered via enhancements["14"]).
// Pure declarative Flutter-style tree adapting to phone and TV from one tree,
// wrapped in centralized exception & logging middleware.

import { withScreenMiddleware } from "../core/middleware.js";
import { isEnglish, logger, readPersistedIssues, persistIssue } from "../core/logger.js";
import { ERROR_KIND, MiruroError, buildUserMessage } from "../core/errors.js";
import {
  getCombinedCookie,
  getImageHeaders,
  isSessionExpired,
  markSessionExpired,
} from "../core/http.js";
import {
  cleanSlug,
  fetchTrending,
  fetchTrendingPage,
  fetchDiscover,
  fetchDiscoverPage,
  fetchSchedule,
  fetchInfo,
  searchBrowse,
  parseRef,
  sanitizeId,
  slugifyTitle,
} from "../api/miruro.js";
import { runVerifySession } from "./settings.js";
import { buildShareSheet, handleOpenShare, handleSendShare } from "./share.js";

function cleanArgId(raw) {
  if (typeof raw !== "string") return "";
  const s = raw.trim().replace(/[^A-Za-z0-9._~-]/g, "");
  return s.slice(0, 128);
}

function resolveOpenArgs(route) {
  const params = route && typeof route.params === "object" && route.params ? route.params : null;
  const legacyArgs = route && typeof route.args === "object" && route.args ? route.args : null;
  if (params && (params.id || params.ref || params.slug)) return params;
  if (legacyArgs && (legacyArgs.id || legacyArgs.ref || legacyArgs.slug)) return legacyArgs;
  return params || legacyArgs || {};
}

function shouldShowCloudflareBanner(state) {
  return Boolean(
    isSessionExpired() ||
      state?.cfExpired === true ||
      state?.errorKind === ERROR_KIND.CLOUDFLARE_CHALLENGE ||
      state?.searchErrorKind === ERROR_KIND.CLOUDFLARE_CHALLENGE ||
      state?.detail?.errorKind === ERROR_KIND.CLOUDFLARE_CHALLENGE,
  );
}

function buildCloudflareBanner() {
  return {
    type: "banner",
    key: "cfExpiredBanner",
    role: "warning",
    title: "Verificación de Cloudflare requerida",
    titleEn: "Cloudflare verification required",
    text: "Las cookies guardadas caducaron o Miruro pidió nueva verificación.",
    textEn: "Saved cookies expired or Miruro requested a new verification.",
    action: {
      label: "Verificar sesión",
      labelEn: "Verify session",
      onTap: { event: "verifySession", timeoutMs: 30000 },
    },
  };
}

function withScreenOpenArgs(item) {
  const parsed = parseRef(item.ref);
  const id = parsed.id || sanitizeId(item.id);
  const slug = cleanSlug(parsed.slug, item.title || id);
  return {
    ...item,
    open: {
      screen: {
        args: {
          id,
          slug,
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

const WEEKDAYS_ES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const WEEKDAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function dayKey(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function dayLabel(ms, nowMs) {
  const d = new Date(ms);
  const today = new Date(nowMs);
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const startDay = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((startDay - startToday) / 86400000);
  const date = `${d.getDate()}/${d.getMonth() + 1}`;
  if (diff === 0) return { es: `Hoy · ${date}`, en: `Today · ${date}` };
  if (diff === 1) return { es: `Mañana · ${date}`, en: `Tomorrow · ${date}` };
  if (diff === -1) return { es: `Ayer · ${date}`, en: `Yesterday · ${date}` };
  return { es: `${WEEKDAYS_ES[d.getDay()]} · ${date}`, en: `${WEEKDAYS_EN[d.getDay()]} · ${date}` };
}

/** Horario as a timetable: one heading per day, then each show with its episode and local airing time. */
export function buildScheduleList(items, nowMs = Date.now()) {
  const nodes = [];
  let lastDay = "";
  let i = 0;
  for (const it of items.slice(0, 60)) {
    const a = it.airing;
    if (!a || !(a.at > 0)) continue;
    const key = dayKey(a.at);
    if (key !== lastDay) {
      lastDay = key;
      const label = dayLabel(a.at, nowMs);
      nodes.push({ type: "Text", key: `day_${key}`, text: label.es, textEn: label.en, style: "h4", bold: true });
    }
    const ep = a.episode > 0 ? `Episodio ${a.episode}` : "Nuevo episodio";
    const epEn = a.episode > 0 ? `Episode ${a.episode}` : "New episode";
    const poster = it.poster;
    nodes.push({
      type: "ListTile",
      key: `air_${i++}_${it.id}`,
      title: it.title,
      subtitle: `${ep} · ${a.track || "SUB"}`,
      subtitleEn: `${epEn} · ${a.track || "SUB"}`,
      ...(poster
        ? {
            // A fixed 48 dp thumbnail: without `w` the image takes the whole row (huge posters, text pushed aside).
            leading: {
              type: "Image",
              url: poster,
              aspect: "2:3",
              fit: "cover",
              w: 48,
              radius: "small",
              alt: it.title,
              ...(it.headers ? { headers: it.headers } : {}),
            },
          }
        : {}),
      trailing: { type: "Text", time: a.at, timeFormat: "clock", style: "label", bold: true },
      onTap: { event: "openDetail", arg: it.ref },
    });
  }
  return nodes;
}

function stripScreenOnly(item) {
  if (!item || !item.airing) return item;
  const { airing: _airing, ...rest } = item;
  return rest;
}

function buildLogPages() {
  // Kino copies at most 500 characters and 6 lines per go.copy, so the log is split into pages,
  // newest first, one line each, " ¦ " between entries.
  const issues = readPersistedIssues().slice().reverse();
  const stamp = new Date().toISOString().slice(0, 16);
  const pages = [];
  let i = 0;
  while (i < issues.length && pages.length < 4) {
    const head = `Miruro ${stamp} p${pages.length + 1}`;
    let body = "";
    while (i < issues.length) {
      const line = String(issues[i]).slice(0, 300);
      const next = body ? `${body} ¦ ${line}` : line;
      if (head.length + 1 + next.length > 490) break;
      body = next;
      i++;
    }
    if (!body) break;
    pages.push(`${head}\n${body}`);
  }
  return pages.length ? pages : [`Miruro ${stamp}\nsin eventos registrados`];
}

function buildHomeBody(state, device) {
  const category = state.category || "trending";
  const items = Array.isArray(state.items?.[category]) ? state.items[category] : [];
  const children = [];

  if (shouldShowCloudflareBanner(state)) {
    children.push(buildCloudflareBanner());
  }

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
      text: "Toca Reintentar o verifica tu sesión si Miruro solicita validación.",
      textEn: "Tap Retry or verify your session if Miruro asks for validation.",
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
  } else if (category === "schedule" && items.some((it) => it && it.airing)) {
    children.push(...buildScheduleList(items));
  } else {
    const featured = items[0];
    if (featured) {
      const heroImg = featured.backdrop || featured.poster;
      const heroHeaders = heroImg ? getImageHeaders(heroImg) : undefined;
      children.push({
        type: "heroCard",
        key: `hero_${featured.id}`,
        title: featured.title,
        text: (featured.overview || (featured.genres || []).join(" · ") || "Disponible en Miruro").slice(0, 180),
        ...(heroImg ? { image: heroImg } : {}),
        ...(heroHeaders ? { headers: heroHeaders } : {}),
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

    const gridItems = items.slice(0, 120).map(stripScreenOnly).map(withScreenOpenArgs);
    const chunkSize = 60;
    for (let offset = 0; offset < gridItems.length; offset += chunkSize) {
      const chunkIdx = Math.floor(offset / chunkSize);
      children.push({
        type: "titleGrid",
        key: chunkIdx === 0 ? `grid_${category}` : `grid_${category}_${chunkIdx}`,
        columns: { compact: 2, medium: 4, expanded: 5 },
        items: gridItems.slice(offset, offset + chunkSize),
      });
    }

    if (category === "trending" || category === "discover") {
      const hasMore = state.hasMore?.[category] !== false && items.length < 120;
      if (hasMore) {
        children.push({
          type: "Row",
          key: `loadMoreRow_${category}`,
          wrap: true,
          gap: 12,
          crossAxis: "center",
          children: [
            {
              type: "ElevatedButton",
              key: "loadMoreBtn",
              icon: "add",
              labelText: "Ver más",
              labelTextEn: "Load more",
              loading: state.loadingMore === category,
              onPressed: { event: "loadMore", arg: category, timeoutMs: 20000 },
            },
            {
              type: "Text",
              style: "caption",
              color: "muted",
              text: `${items.length} títulos cargados`,
              textEn: `${items.length} titles loaded`,
            },
          ],
        });
      } else {
        children.push({
          type: "Text",
          key: `loadMoreEnd_${category}`,
          style: "caption",
          color: "muted",
          canRequestFocus: true,
          text: `Mostrando todos los títulos disponibles (${items.length})`,
          textEn: `Showing all available titles (${items.length})`,
        });
      }
    }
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

  const children = [];

  if (shouldShowCloudflareBanner(state)) {
    children.push(buildCloudflareBanner());
  }

  children.push({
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
  });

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
  const expired = isSessionExpired() || state?.cfExpired === true;
  const hasCookie = Boolean(getCombinedCookie());

  const children = [];
  if (expired) {
    children.push(buildCloudflareBanner());
  }

  children.push(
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
              color: expired ? "warning" : hasCookie ? "success" : "muted",
              text: expired
                ? "Cloudflare pidió nueva verificación. Abre la ventana web y pulsa Listo cuando cargue miruro.cx."
                : hasCookie
                  ? "Sesión verificada (cookies guardadas de forma local)."
                  : "Sin cookies guardadas. Si Miruro pide verificación, abre la ventana web.",
              textEn: expired
                ? "Cloudflare requested a new verification. Open the web window and tap Done once miruro.cx loads."
                : hasCookie
                  ? "Session verified (cookies stored locally)."
                  : "No stored cookies. If Miruro asks for verification, open the web window.",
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
            ...readPersistedIssues()
              .slice(-10)
              .reverse()
              .map((line, i) => ({
                type: "Text",
                key: `diag_${i}`,
                style: "caption",
                color: "muted",
                text: line,
                textEn: line,
              })),
            ...buildLogPages().map((text, i, all) => ({
              type: "TextButton",
              key: i === 0 ? "copyLogBtn" : `copyLogBtn${i + 1}`,
              icon: "copy",
              labelText: all.length > 1 ? `Copiar registro ${i + 1}/${all.length}` : "Copiar registro",
              labelTextEn: all.length > 1 ? `Copy log ${i + 1}/${all.length}` : "Copy log",
              onPressed: { go: { copy: { text, label: "Registro Miruro" } } },
            })),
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
  );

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
  if (shouldShowCloudflareBanner(state)) {
    bodyChildren.push(buildCloudflareBanner());
  }

  if (detail.errorMessage) {
    bodyChildren.push(buildErrorCard(detail.errorKind, detail.errorMessage));
  } else if (detail.loading || !item) {
    bodyChildren.push(buildSkeletonGrid());
  } else {
    const posterHeaders = item.poster ? getImageHeaders(item.poster) : undefined;
    const firstEp = episodes[0] || null;
    const actionButtons = [];

    // Kino cannot play one of this plugin's own episodes from a screen (go.play with kind "episode" shows
    // Kino's error; go.episode is only for another plugin's series), so every play action opens Kino's page.
    const openInKino = {
      go: {
        title: {
          ref: item.ref,
          kind: item.kind || "series",
          id: sanitizeId(item.id),
          title: item.title,
          ...(item.adult === true ? { adult: true } : {}),
        },
      },
    };
    actionButtons.push({
      type: "ElevatedButton",
      key: "openInKinoTitle",
      icon: "play",
      labelText: "Abrir en Kino",
      labelTextEn: "Open in Kino",
      autofocus: true,
      onPressed: openInKino,
    });

    actionButtons.push({
      type: "TextButton",
      key: "shareTitleBtn",
      icon: "share",
      labelText: "Compartir",
      labelTextEn: "Share",
      onPressed: { event: "openShare", arg: "title" },
    });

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
                ...(posterHeaders ? { headers: posterHeaders } : {}),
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
              children: actionButtons,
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
      const shownEps = episodes.slice(0, 60);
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
          onTap: openInKino,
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

  const openArgs = resolveOpenArgs(route);
  if (
    route?.name === "detail" ||
    ((openArgs.id || openArgs.ref) && !state.items && !state.searchResults && state.detail?.item)
  ) {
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
    const res = await fetchDiscoverPage({}, ctx);
    return { items: res.items, cursor: res.next || "", hasMore: Boolean(res.next) };
  }
  if (category === "schedule") {
    const res = await fetchSchedule(ctx);
    const byRef = new Map((Array.isArray(res.airing) ? res.airing : []).map((a) => [a.ref, a]));
    // The screen draws Horario as a timetable: keep when each title airs next beside it.
    const items = res.items.map((it) => (byRef.has(it.ref) ? { ...it, airing: byRef.get(it.ref) } : it));
    return { items, cursor: "", hasMore: false };
  }
  const res = await fetchTrendingPage({}, ctx);
  return { items: res.items, cursor: res.next || "", hasMore: Boolean(res.next) };
}

async function loadDetailFromArgs(args, ctx) {
  await null;
  const parsed = parseRef(args?.ref);
  const id = cleanArgId(args?.id || parsed.id);
  const slug = cleanSlug(args?.slug || parsed.slug, args?.title || id);
  if (!id) {
    throw new MiruroError("not_found", ERROR_KIND.NOT_FOUND, "Invalid detail route args");
  }
  const info = await fetchInfo(args?.ref || id, slug, ctx);
  const resolvedSlug = info.slug || parseRef(info.item?.ref).slug || slug;
  return {
    loading: false,
    errorKind: null,
    errorMessage: null,
    slug: resolvedSlug,
    item: info.item || { id, ref: `${id}::${resolvedSlug}`, title: String(args?.title || id), kind: "series" },
    episodes: info.episodes || [],
  };
}

const screenEventRaw = withScreenMiddleware(
  "screenEvent",
  async (ctx, payload = {}) => {
    await null;
    const { name, arg, value, state = {}, route = { name: "main" }, installed = {} } = payload;

    if (name === "open") {
      // Kino passes open.screen.args in route.params (and route.args in legacy mocks)
      const openArgs = resolveOpenArgs(route);
      if (route?.name === "detail" || openArgs.id || openArgs.ref) {
        try {
          const detail = await loadDetailFromArgs(openArgs, ctx);
          if (route?.name !== "detail") {
            return {
              route: {
                push: "detail",
                params: {
                  id: detail.item.id,
                  slug: detail.slug,
                  ref: detail.item.ref,
                },
              },
              state: { detail, cfExpired: false },
            };
          }
          return { state: { detail, cfExpired: false } };
        } catch (err) {
          const kind = err instanceof MiruroError ? err.kind : ERROR_KIND.INTERNAL;
          const kinoCode = err instanceof MiruroError ? err.kinoCode : "unavailable";
          const isCf = kind === ERROR_KIND.CLOUDFLARE_CHALLENGE;
          const fallbackPush =
            route?.name !== "detail" && openArgs.id
              ? {
                  route: {
                    push: "detail",
                    params: {
                      id: cleanArgId(openArgs.id),
                      ...(openArgs.slug ? { slug: String(openArgs.slug).slice(0, 128) } : {}),
                    },
                  },
                }
              : {};
          return {
            ...fallbackPush,
            state: {
              ...(isCf ? { cfExpired: true } : {}),
              detail: {
                loading: false,
                errorKind: kind,
                errorMessage: buildUserMessage(kind, kinoCode),
                slug: openArgs.slug || null,
                item: null,
                episodes: [],
              },
            },
          };
        }
      }

      const category = state.category || "trending";
      const loaded = await loadCategoryData(category, ctx);
      return {
        state: {
          tab: state.tab || "home",
          category,
          loading: false,
          loadingMore: null,
          cfExpired: false,
          errorKind: null,
          errorMessage: null,
          items: { ...(state.items || {}), [category]: loaded.items },
          cursors: { ...(state.cursors || {}), [category]: loaded.cursor },
          hasMore: { ...(state.hasMore || {}), [category]: loaded.hasMore },
        },
      };
    }

    if (name === "switchTab") {
      const nextTab = value === "search" || value === "settings" ? value : "home";
      return { state: { tab: nextTab } };
    }

    if (name === "selectCategory" || name === "retry") {
      const category =
        name === "selectCategory" && (value === "discover" || value === "schedule" || value === "trending")
          ? value
          : state.category || "trending";

      if (route?.name === "detail") {
        const openArgs = resolveOpenArgs(route);
        const currentId = state.detail?.item?.id || openArgs.id || parseRef(openArgs.ref).id;
        const currentSlug =
          state.detail?.slug ||
          parseRef(state.detail?.item?.ref).slug ||
          openArgs.slug ||
          parseRef(openArgs.ref).slug;
        if (currentId) {
          const detail = await loadDetailFromArgs(
            {
              id: currentId,
              slug: currentSlug,
              ref: state.detail?.item?.ref || openArgs.ref,
              title: state.detail?.item?.title,
            },
            ctx,
          );
          return { state: { detail, cfExpired: false } };
        }
      }

      if (name === "selectCategory" && Array.isArray(state.items?.[category]) && state.items[category].length > 0) {
        return {
          state: {
            category,
            loading: false,
            loadingMore: null,
            errorKind: null,
            errorMessage: null,
          },
        };
      }

      const loaded = await loadCategoryData(category, ctx);
      return {
        state: {
          category,
          loading: false,
          loadingMore: null,
          cfExpired: false,
          errorKind: null,
          errorMessage: null,
          items: { ...(state.items || {}), [category]: loaded.items },
          cursors: { ...(state.cursors || {}), [category]: loaded.cursor },
          hasMore: { ...(state.hasMore || {}), [category]: loaded.hasMore },
        },
      };
    }

    if (name === "loadMore") {
      const category = arg === "discover" || arg === "trending" ? arg : state.category || "trending";
      if (category !== "trending" && category !== "discover") return null;

      const existing = Array.isArray(state.items?.[category]) ? state.items[category] : [];
      if (state.hasMore?.[category] === false || existing.length >= 120) {
        return {
          state: {
            loadingMore: null,
            hasMore: { ...(state.hasMore || {}), [category]: false },
          },
          toast: isEnglish() ? "No more titles to load." : "No hay más títulos para cargar.",
        };
      }

      const seenIds = new Set(existing.map((it) => it?.id).filter(Boolean));
      const cursor = state.cursors?.[category] || (category === "discover" ? "s:pop:" : "s:tr:");

      try {
        const page =
          category === "discover"
            ? await fetchDiscoverPage({ cursor, seenIds }, ctx)
            : await fetchTrendingPage({ cursor, seenIds }, ctx);

        const additions = [];
        for (const it of page.items || []) {
          if (it && it.id && !seenIds.has(it.id)) {
            seenIds.add(it.id);
            additions.push(it);
          }
        }

        const merged = [...existing, ...additions].slice(0, 120);
        const hasMore = additions.length > 0 && Boolean(page.next) && merged.length < 120;

        if (additions.length === 0) {
          return {
            state: {
              loadingMore: null,
              cfExpired: false,
              cursors: { ...(state.cursors || {}), [category]: "" },
              hasMore: { ...(state.hasMore || {}), [category]: false },
            },
            toast: isEnglish() ? "No more new titles to show." : "No hay más títulos nuevos para mostrar.",
          };
        }

        return {
          state: {
            loading: false,
            loadingMore: null,
            cfExpired: false,
            errorKind: null,
            errorMessage: null,
            items: { ...(state.items || {}), [category]: merged },
            cursors: { ...(state.cursors || {}), [category]: hasMore ? page.next : "" },
            hasMore: { ...(state.hasMore || {}), [category]: hasMore },
          },
        };
      } catch (err) {
        const kind = err instanceof MiruroError ? err.kind : ERROR_KIND.INTERNAL;
        const kinoCode = err instanceof MiruroError ? err.kinoCode : "unavailable";
        const isCf = kind === ERROR_KIND.CLOUDFLARE_CHALLENGE;
        logger.warn("screenEvent", ctx.corrId || "-", "screen_load_more_failed", {
          category,
          kind: String(kind),
        });
        return {
          state: {
            loadingMore: null,
            ...(isCf ? { cfExpired: true } : {}),
          },
          toast: buildUserMessage(kind, kinoCode),
        };
      }
    }

    if (name === "openDetail") {
      const detailArgs = typeof arg === "string" ? { ref: arg } : arg || {};
      const detail = await loadDetailFromArgs(detailArgs, ctx);
      return {
        route: {
          push: "detail",
          params: {
            id: detail.item.id,
            slug: detail.slug,
            ref: detail.item.ref,
          },
        },
        state: { detail, cfExpired: false },
      };
    }

    if (name === "back") {
      const category = state.category || "trending";
      if (!Array.isArray(state.items?.[category]) || state.items[category].length === 0) {
        try {
          const loaded = await loadCategoryData(category, ctx);
          return {
            route: { pop: true },
            state: {
              loading: false,
              loadingMore: null,
              cfExpired: false,
              errorKind: null,
              errorMessage: null,
              items: { ...(state.items || {}), [category]: loaded.items },
              cursors: { ...(state.cursors || {}), [category]: loaded.cursor },
              hasMore: { ...(state.hasMore || {}), [category]: loaded.hasMore },
            },
          };
        } catch {
          return { route: { pop: true } };
        }
      }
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
      const rawInput = typeof value === "string" ? value : state.inputs?.searchBox || "";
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
            cfExpired: false,
            searchErrorKind: null,
            searchErrorMessage: null,
            searchResults: res.items,
          },
        };
      } catch (err) {
        const kind = err instanceof MiruroError ? err.kind : ERROR_KIND.INTERNAL;
        const kinoCode = err instanceof MiruroError ? err.kinoCode : "unavailable";
        // Whatever stopped it (Cloudflare, a timeout, a page that moved), Kino's own search calls our
        // `search` export, which may read the page through Kino's hidden browser; a screen event may not.
        logger.warn("screenEvent", ctx.corrId || "-", "screen_search_handoff", { kind: String(kind) });
        markSessionExpired(false);
        if (q) {
          return {
            go: { search: { q } },
            state: {
              tab: "search",
              searchQuery: q,
              searching: false,
              cfExpired: false,
              searchErrorKind: null,
              searchErrorMessage: null,
              searchResults: [],
            },
            toast: isEnglish()
              ? "Opening Kino search for Miruro."
              : "Abriendo la búsqueda de Kino para Miruro.",
          };
        }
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
      const manualUaCleared =
        outcome.ok && outcome.clearManualUa ? { config: { userAgent: "" } } : {};
      return {
        toast: outcome.message,
        ...manualUaCleared,
        ...(outcome.ok
          ? {
              state: {
                cfExpired: false,
                errorKind: null,
                errorMessage: null,
                searchErrorKind: null,
                searchErrorMessage: null,
              },
            }
          : {}),
      };
    }

    if (name === "sessionVerified") {
      markSessionExpired(false);
      const clearManualConfig = (() => {
        try {
          if (typeof kino !== "undefined" && kino.config && String(kino.config.get("userAgent") || "").trim()) {
            return { config: { userAgent: "" } };
          }
        } catch {
          // Ignore
        }
        return {};
      })();

      if (route?.name === "detail") {
        const openArgs = resolveOpenArgs(route);
        const currentId = state.detail?.item?.id || openArgs.id;
        if (currentId) {
          const detail = await loadDetailFromArgs(
            {
              id: currentId,
              slug: state.detail?.slug || openArgs.slug,
              ref: state.detail?.item?.ref || openArgs.ref,
            },
            ctx,
          );
          return {
            ...clearManualConfig,
            state: { detail, cfExpired: false },
            toast: isEnglish() ? "Session saved. Title updated." : "Sesión guardada. Ficha actualizada.",
          };
        }
      }

      if (state.tab === "search" && state.searchQuery) {
        const q = String(state.searchQuery).slice(0, 200);
        try {
          const res = await searchBrowse({ q, limit: 24, type: "ANIME" }, ctx);
          return {
            ...clearManualConfig,
            state: {
              cfExpired: false,
              searchErrorKind: null,
              searchErrorMessage: null,
              searchResults: res.items,
            },
            toast: isEnglish() ? "Session saved. Search updated." : "Sesión guardada. Búsqueda actualizada.",
          };
        } catch (err) {
          if (err instanceof MiruroError && err.kind === ERROR_KIND.CLOUDFLARE_CHALLENGE) {
            markSessionExpired(false);
            return {
              ...clearManualConfig,
              go: { search: { q } },
              state: { cfExpired: false, searchErrorKind: null, searchErrorMessage: null },
              toast: isEnglish()
                ? "Miruro still blocks in-app search. Opening Kino search."
                : "Miruro sigue bloqueando la búsqueda aquí. Abriendo la búsqueda de Kino.",
            };
          }
          throw err;
        }
      }

      const category = state.category || "trending";
      const loaded = await loadCategoryData(category, ctx);
      return {
        ...clearManualConfig,
        state: {
          loading: false,
          loadingMore: null,
          cfExpired: false,
          errorKind: null,
          errorMessage: null,
          searchErrorKind: null,
          searchErrorMessage: null,
          items: { ...(state.items || {}), [category]: loaded.items },
          cursors: { ...(state.cursors || {}), [category]: loaded.cursor },
          hasMore: { ...(state.hasMore || {}), [category]: loaded.hasMore },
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
    const isCf = info.kind === ERROR_KIND.CLOUDFLARE_CHALLENGE;
    if (payload?.route?.name === "detail") {
      return {
        state: {
          ...(isCf ? { cfExpired: true } : {}),
          detail: {
            loading: false,
            errorKind: info.kind,
            errorMessage: info.message,
            slug: payload?.state?.detail?.slug || null,
            item: payload?.state?.detail?.item || null,
            episodes: payload?.state?.detail?.episodes || [],
          },
        },
      };
    }
    return {
      state: {
        loading: false,
        ...(isCf ? { cfExpired: true } : {}),
        errorKind: info.kind,
        errorMessage: info.message,
      },
    };
  },
);

// Kino keeps at most 64 KB of screen state (contract.json manifest.screen.limits.maxStateBytes) and silently
// drops an event result that would go over it: the screen then never redraws. Keep each list small.
const STATE_BUDGET = 56000;

function slimItem(item, keepDetail) {
  if (!item || typeof item !== "object") return item;
  const out = {};
  for (const k of ["id", "ref", "kind", "title", "poster", "year", "rating", "badges", "subtitle", "ids", "airing"]) {
    if (item[k] !== undefined && item[k] !== null) out[k] = item[k];
  }
  if (typeof out.title === "string") out.title = out.title.slice(0, 120);
  if (keepDetail) {
    if (item.backdrop) out.backdrop = item.backdrop;
    if (item.overview) out.overview = String(item.overview).slice(0, 180);
    if (Array.isArray(item.genres)) out.genres = item.genres.slice(0, 3);
  }
  return out;
}

function slimList(list, keepFirstDetail, maxItems = 120) {
  if (!Array.isArray(list)) return list;
  return list.slice(0, maxItems).map((it, i) => slimItem(it, keepFirstDetail && i === 0));
}

function stateBytes(st) {
  try {
    return JSON.stringify(st).length;
  } catch {
    return 0;
  }
}

export function fitScreenState(res, prevState = {}) {
  if (!res || typeof res !== "object" || !res.state || typeof res.state !== "object") return res;
  const st = { ...res.state };
  const merged = () => ({ ...(prevState || {}), ...st });
  const base = merged();
  const current = base.category || "trending";
  const lists = base.items && typeof base.items === "object" ? base.items : null;
  if (lists) {
    const items = {};
    for (const [k, v] of Object.entries(lists)) {
      items[k] = slimList(v, true, k === current ? 120 : 24);
    }
    st.items = items;
  }
  if (Array.isArray(base.searchResults)) st.searchResults = slimList(base.searchResults, false, 30);
  if (stateBytes(merged()) > STATE_BUDGET && st.items) {
    const keep = {};
    if (st.items[current]) keep[current] = st.items[current];
    st.items = keep;
  }
  if (stateBytes(merged()) > STATE_BUDGET && base.detail && Array.isArray(base.detail.episodes)) {
    st.detail = { ...base.detail, episodes: base.detail.episodes.slice(0, 120) };
  }
  if (stateBytes(merged()) > STATE_BUDGET && Array.isArray(st.searchResults)) {
    st.searchResults = st.searchResults.slice(0, 12);
  }
  if (stateBytes(merged()) > STATE_BUDGET && st.items?.[current]) {
    for (const cap of [90, 60, 40, 24]) {
      if (st.items[current].length > cap) {
        st.items = { ...st.items, [current]: st.items[current].slice(0, cap) };
        st.hasMore = { ...(base.hasMore || {}), [current]: false };
      }
      if (stateBytes(merged()) <= STATE_BUDGET) break;
    }
  }
  return { ...res, state: st };
}

export async function screenEvent(payload = {}) {
  const res = await screenEventRaw(payload);
  const fitted = fitScreenState(res, payload?.state);
  try {
    const kb = Math.round(stateBytes({ ...(payload?.state || {}), ...(fitted?.state || {}) }) / 1024);
    persistIssue("INFO", "fit", "", { ev: String(payload?.name || "?").slice(0, 16), kb });
  } catch {
    // ignore
  }
  return fitted;
}
