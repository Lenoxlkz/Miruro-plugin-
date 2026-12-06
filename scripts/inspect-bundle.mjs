import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { featureApiVersion, validateManifest } from "../sdk/contract.mjs";
import { createKino } from "../sdk/kino-shim.mjs";
import { loadPlugin, missingGlobalLines, scanMissingGlobals } from "../sdk/sandbox.mjs";
import { checkScreenTree, countNodes, fakeScreenContext, fakeScreenEvent, resolveResponsive } from "../sdk/screen.mjs";
import { consentLines } from "../sdk/validate.mjs";

const root = process.cwd();
const rawManifestText = readFileSync(resolve(root, "kino-plugin.json"), "utf8");
const rawManifest = JSON.parse(rawManifestText);
const manifestCheck = validateManifest(rawManifestText);
const manifest = manifestCheck.manifest || rawManifest;
const pluginPath = resolve(root, manifest.entry || "plugin.js");
const pluginCode = readFileSync(pluginPath, "utf8");
const pluginBytes = statSync(pluginPath).size;
const missingGlobals = missingGlobalLines(scanMissingGlobals(pluginCode));

const fixtures = JSON.parse(readFileSync(resolve(root, "test/fixtures.json"), "utf8"));

function jsonRes(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

async function createOfflineEnv(cfBlocked = false) {
  const fetchImpl = async (url) => {
    const u = String(url);
    if (cfBlocked) {
      return new Response("<html><title>Just a moment...</title></html>", {
        status: 403,
        headers: { "content-type": "text/html", "cf-mitigated": "challenge" },
      });
    }
    if (u.includes("/api/search/browse")) return jsonRes(fixtures.searchBrowse);
    if (u.includes("/trending/__data.json")) return jsonRes(fixtures.trendingData);
    if (u.includes("/discover/__data.json")) return jsonRes(fixtures.discoverData);
    if (u.includes("/schedule/__data.json")) return jsonRes(fixtures.scheduleData);
    if (u.includes("/info/")) return jsonRes(fixtures.infoData);
    if (u.includes("/watch/")) return jsonRes(fixtures.watchData);
    if (u.includes("/api/source-status")) return jsonRes(fixtures.sourceStatus);
    return jsonRes({ error: "not_found" }, 404);
  };

  const harness = createKino(manifest, {
    fetchImpl,
    config: { audioPref: "sub", cfCookie: "", userAgent: "" },
    visualBrowser: async () => ({
      status: "done",
      cookies: {
        cf_clearance: "demo_cf_token",
        __cf_bm: "demo_bm_token",
        "XSRF-TOKEN": "demo_xsrf_token",
        miruro_session: "demo_session_token",
      },
    }),
    protocol: {
      installed: {
        "kinotvapp/kino-social": { name: "Kino Social", doors: ["wall"] },
      },
      call: async () => ({
        ok: true,
        result: {
          sent: true,
          open: { screen: { args: { postId: "preview-1" } } },
        },
      }),
    },
  });

  const { plugin } = await loadPlugin(pluginPath, harness.kino, {
    console: { log: () => {}, info: () => {}, warn: () => {}, error: () => {} },
  });
  return plugin;
}

async function renderView(plugin, { device, lang, state, route }) {
  const widthClass = device === "tv" ? "expanded" : "compact";
  const ctx = fakeScreenContext({
    device,
    lang,
    route,
    state,
    installed: {
      "kinotvapp/kino-social": { name: "Kino Social", doors: ["wall"] },
    },
  });
  const rawTree = await plugin.screen(ctx);
  const checked = checkScreenTree(rawTree, lang, undefined, {
    allowSeries: true,
    settings: manifest.settings,
    apiVersion: featureApiVersion(manifest),
  });
  const resolvedTree = checked.tree ? resolveResponsive(checked.tree, device, widthClass) : null;
  return {
    nodeCount: checked.tree ? countNodes(checked.tree) : 0,
    dropped: checked.dropped,
    layout: checked.layout,
    tree: resolvedTree || rawTree,
  };
}

async function main() {
  const pluginOk = await createOfflineEnv(false);
  const pluginCf = await createOfflineEnv(true);

  const openHomeEv = await pluginOk.screenEvent(
    fakeScreenEvent("open", { device: "phone", lang: "es" }),
  );
  const homeState = openHomeEv?.state || { tab: "home", category: "trending", items: {} };

  const searchEv = await pluginOk.screenEvent(
    fakeScreenEvent("runSearch", {
      value: "Black Clover",
      state: { ...homeState, tab: "search" },
      device: "phone",
      lang: "es",
    }),
  );
  const searchState = { ...homeState, ...(searchEv?.state || {}), tab: "search" };

  const settingsState = {
    ...homeState,
    tab: "settings",
    lastDiagnostic: "Preferencias sincronizadas con audioPref=sub",
  };

  const detailEv = await pluginOk.screenEvent(
    fakeScreenEvent("openDetail", {
      arg: "vtupV7d-fI4muvuKv11-3-_mTsTFvLjA::black-clover-season-2",
      state: homeState,
      device: "phone",
      lang: "es",
    }),
  );
  const detailState = { ...homeState, ...(detailEv?.state || {}) };

  const shareEv = await pluginOk.screenEvent(
    fakeScreenEvent("openShare", {
      arg: "title",
      state: detailState,
      route: { name: "detail", params: { id: "vtupV7d-fI4muvuKv11-3-_mTsTFvLjA" } },
      device: "phone",
      lang: "es",
      installed: { "kinotvapp/kino-social": { name: "Kino Social", doors: ["wall"] } },
    }),
  );
  const detailShareState = { ...detailState, ...(shareEv?.state || {}) };

  const cfOpenEv = await pluginCf.screenEvent(
    fakeScreenEvent("open", { device: "phone", lang: "es" }),
  );
  const cfErrorState = { tab: "home", category: "trending", ...(cfOpenEv?.state || {}) };

  const views = {};
  for (const device of ["phone", "tv"]) {
    views[device] = {};
    for (const lang of ["es", "en"]) {
      views[device][lang] = {
        home: await renderView(pluginOk, { device, lang, state: homeState, route: { name: "main" } }),
        search: await renderView(pluginOk, { device, lang, state: searchState, route: { name: "main" } }),
        settings: await renderView(pluginOk, { device, lang, state: settingsState, route: { name: "main" } }),
        detail: await renderView(pluginOk, {
          device,
          lang,
          state: detailState,
          route: { name: "detail", params: { id: "vtupV7d-fI4muvuKv11-3-_mTsTFvLjA" } },
        }),
        detailShare: await renderView(pluginOk, {
          device,
          lang,
          state: detailShareState,
          route: { name: "detail", params: { id: "vtupV7d-fI4muvuKv11-3-_mTsTFvLjA" } },
        }),
        cfError: await renderView(pluginCf, { device, lang, state: cfErrorState, route: { name: "main" } }),
      };
    }
  }

  const output = {
    manifest: rawManifest,
    pluginBytes,
    missingGlobals,
    consent: consentLines(manifest),
    views,
  };

  process.stdout.write(JSON.stringify(output));
}

main().catch((err) => {
  process.stderr.write(String(err?.stack || err));
  process.exit(1);
});
