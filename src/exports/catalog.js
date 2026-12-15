// Catalog & playback-metadata exports for Kino:
// search (with scopedSearch via query.within), home, browse, episodes, meta, section, categories.

import { withExportMiddleware } from "../core/middleware.js";
import { isEnglish } from "../core/logger.js";
import { MiruroError, ERROR_KIND } from "../core/errors.js";
import {
  searchBrowse,
  fetchDiscover,
  fetchDiscoverPage,
  fetchTrending,
  fetchTrendingPage,
  fetchSchedule,
  fetchInfo,
  parseRef,
} from "../api/miruro.js";

function filterItemsByQuery(items, q) {
  const needle = String(q || "").trim().toLowerCase();
  if (!needle) return items;
  return items.filter((it) => {
    const hay = `${it.title || ""} ${(it.genres || []).join(" ")} ${it.year || ""}`.toLowerCase();
    return hay.includes(needle);
  });
}

export const search = withExportMiddleware(
  "search",
  async (ctx, query, cursor) => {
    await null;
    const rawQ = typeof query === "string" ? query : query?.q || query?.text || "";
    const q = String(rawQ || "").trim();

    // Support scopedSearch ("Ver más" pages via query.within)
    const within = query && typeof query === "object" ? query.within : null;
    if (within && typeof within === "object") {
      const scopeId = String(within.id || within.ref || "").toLowerCase();
      if (scopeId === "trending" || scopeId === "tendencias") {
        const res = await fetchTrending({}, ctx);
        return { items: filterItemsByQuery(res.items, q), next: null };
      }
      if (scopeId === "discover" || scopeId === "descubrir") {
        const res = await fetchDiscover(ctx);
        return { items: filterItemsByQuery(res.items, q), next: null };
      }
      if (scopeId === "schedule" || scopeId === "horario") {
        const res = await fetchSchedule(ctx);
        return { items: filterItemsByQuery(res.items, q), next: null };
      }
      // Signal Kino that this category doesn't support scoped search
      return null;
    }

    if (!q) {
      const discover = await fetchDiscover(ctx);
      return { items: discover.items.slice(0, 20), next: null };
    }

    return searchBrowse({ q, limit: 20, type: "ANIME", cursor: cursor || "" }, ctx);
  },
);

export const home = withExportMiddleware("home", async (ctx) => {
  await null;
  const en = isEnglish();
  const [trendingRes, discoverRes, scheduleRes] = await Promise.allSettled([
    fetchTrending({}, ctx),
    fetchDiscover(ctx),
    fetchSchedule(ctx),
  ]);

  const rows = [];
  if (trendingRes.status === "fulfilled" && trendingRes.value.items.length > 0) {
    rows.push({
      id: "trending",
      ref: "trending",
      title: en ? "Trending Anime" : "Anime en tendencia",
      items: trendingRes.value.items.slice(0, 24),
    });
  }
  if (discoverRes.status === "fulfilled" && discoverRes.value.items.length > 0) {
    rows.push({
      id: "discover",
      ref: "discover",
      title: en ? "Discover on Miruro" : "Descubre en Miruro",
      items: discoverRes.value.items.slice(0, 24),
    });
  }
  if (scheduleRes.status === "fulfilled" && scheduleRes.value.items.length > 0) {
    rows.push({
      id: "schedule",
      ref: "schedule",
      title: en ? "Release Schedule" : "Calendario de estrenos",
      items: scheduleRes.value.items.slice(0, 24),
    });
  }

  if (rows.length === 0) {
    const firstRejected = [trendingRes, discoverRes, scheduleRes].find((r) => r.status === "rejected");
    if (firstRejected) throw firstRejected.reason;
  }

  return rows;
});

export const browse = withExportMiddleware("browse", async (ctx, categoryOrRef, cursor) => {
  await null;
  const key = String(categoryOrRef?.id || categoryOrRef?.ref || categoryOrRef || "trending").toLowerCase();
  const cur = typeof cursor === "string" ? cursor : "";
  if (key === "discover" || key === "descubrir") {
    const res = await fetchDiscoverPage({ cursor: cur }, ctx);
    return { items: res.items, next: res.next || null };
  }
  if (key === "schedule" || key === "horario") {
    const res = await fetchSchedule(ctx);
    return { items: res.items, next: null };
  }
  if (key === "anime" && cur) {
    return searchBrowse({ q: "", limit: 24, type: "ANIME", cursor: cur }, ctx);
  }
  const res = await fetchTrendingPage({ cursor: cur }, ctx);
  return { items: res.items, next: res.next || null };
});

export const episodes = withExportMiddleware("episodes", async (ctx, ref) => {
  await null;
  const parsed = parseRef(ref);
  if (!parsed.id) {
    throw new MiruroError("not_found", ERROR_KIND.NOT_FOUND, "Invalid anime ref");
  }
  const info = await fetchInfo(parsed.id, parsed.slug, ctx);
  return {
    ...(info.item ? { series: info.item } : {}),
    episodes: info.episodes,
  };
});

export const meta = withExportMiddleware(
  "meta",
  async (ctx, ref) => {
    await null;
    const parsed = parseRef(ref);
    if (!parsed.id) return null;
    const info = await fetchInfo(parsed.id, parsed.slug, ctx);
    const it = info.item;
    if (!it) return null;
    return {
      title: it.title,
      ...(it.overview ? { overview: it.overview } : {}),
      ...(it.poster ? { poster: it.poster } : {}),
      ...(it.backdrop ? { backdrop: it.backdrop } : {}),
      ...(it.year ? { year: it.year } : {}),
      ...(it.genres?.length ? { genres: it.genres } : {}),
      ...(typeof it.rating === "number" ? { rating: it.rating } : {}),
      ...(it.runtimeMinutes ? { runtimeMinutes: it.runtimeMinutes } : {}),
      ...(it.ids ? { ids: it.ids } : {}),
    };
  },
  { nullOnError: true },
);

export const section = withExportMiddleware("section", async (ctx, tab) => {
  await null;
  const en = isEnglish();
  const activeTab = String(tab || "trending").toLowerCase();

  const tabs = [
    { id: "trending", label: en ? "Trending" : "Tendencias" },
    { id: "discover", label: en ? "Discover" : "Descubrir" },
    { id: "schedule", label: en ? "Schedule" : "Horario" },
  ];

  let items = [];
  let rowTitle = tabs[0].label;

  if (activeTab === "discover") {
    const res = await fetchDiscover(ctx);
    items = res.items;
    rowTitle = tabs[1].label;
  } else if (activeTab === "schedule") {
    const res = await fetchSchedule(ctx);
    items = res.items;
    rowTitle = tabs[2].label;
  } else {
    const res = await fetchTrending({}, ctx);
    items = res.items;
    rowTitle = tabs[0].label;
  }

  const featured = items[0] || null;
  return {
    tabs,
    tab: tabs.some((t) => t.id === activeTab) ? activeTab : "trending",
    ...(featured
      ? {
          hero: {
            title: featured.title,
            ...(featured.backdrop || featured.poster ? { image: featured.backdrop || featured.poster } : {}),
            ...(featured.overview ? { text: featured.overview.slice(0, 180) } : {}),
          },
        }
      : {}),
    rows: [
      {
        id: activeTab || "trending",
        ref: activeTab || "trending",
        title: rowTitle,
        items: items.slice(0, 30),
      },
    ],
  };
});

export const categories = withExportMiddleware("categories", async () => {
  await null;
  const en = isEnglish();
  return [
    { id: "trending", ref: "trending", title: en ? "Trending Anime" : "Tendencias de anime" },
    { id: "discover", ref: "discover", title: en ? "Discover Anime" : "Descubrir anime" },
    { id: "schedule", ref: "schedule", title: en ? "Airing Schedule" : "Calendario de estrenos" },
  ];
});
