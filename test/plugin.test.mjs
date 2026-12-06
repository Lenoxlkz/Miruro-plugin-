import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

import { loadPlugin, scanMissingGlobals } from "../sdk/sandbox.mjs";
import { createKino } from "../sdk/kino-shim.mjs";
import { checkOutput, checkSettingsOutput, validateManifest } from "../sdk/contract.mjs";
import { decodeSvelteKitData } from "../src/api/sveltekit.js";
import { logger, scrubString, scrubMeta } from "../src/core/logger.js";
import { MiruroError, ERROR_KIND, sanitizeUserMessage, toKinoError } from "../src/core/errors.js";

const ROOT = process.cwd();
const rawManifestText = readFileSync(join(ROOT, "kino-plugin.json"), "utf8");
const manifest = validateManifest(rawManifestText).manifest;
const fixtures = JSON.parse(readFileSync(join(ROOT, "test/fixtures.json"), "utf8"));

function jsonResponse(body, status = 200, headers = {}) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return new Response(text, {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

function createFixtureFetch({ trendingAttemptsFail = 0, cloudflare = false } = {}) {
  let trendingCalls = 0;
  return async (url) => {
    const u = new URL(url);
    if (cloudflare) {
      return jsonResponse("<html><title>Attention Required! | Cloudflare</title></html>", 403, {
        "cf-mitigated": "challenge",
      });
    }
    if (u.pathname === "/api/search/browse") {
      return jsonResponse(fixtures.searchBrowse);
    }
    if (u.pathname === "/trending/__data.json") {
      trendingCalls++;
      if (trendingCalls <= trendingAttemptsFail) {
        return jsonResponse("Service Unavailable", 503);
      }
      return jsonResponse(fixtures.trendingData);
    }
    if (u.pathname === "/discover/__data.json") {
      return jsonResponse(fixtures.discoverData);
    }
    if (u.pathname === "/schedule/__data.json") {
      return jsonResponse(fixtures.scheduleData);
    }
    if (u.pathname.startsWith("/info/")) {
      return jsonResponse(fixtures.infoData);
    }
    if (u.pathname.startsWith("/watch/")) {
      return jsonResponse(fixtures.watchData);
    }
    if (u.pathname === "/api/source-status") {
      return jsonResponse(fixtures.sourceStatus);
    }
    return jsonResponse({ error: "not_found" }, 404);
  };
}

test("check:built and QuickJS sandbox scan pass on plugin.js", () => {
  const check = spawnSync("node", ["scripts/build.mjs", "--check"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(check.status, 0, check.stderr || check.stdout);

  const built = readFileSync(join(ROOT, "plugin.js"), "utf8");
  const hits = scanMissingGlobals(built);
  assert.equal(hits.length, 0, `Forbidden globals in plugin.js: ${JSON.stringify(hits)}`);
});

test("SvelteKit devalue decoder resolves indices, sentinels, and redirects", () => {
  const decoded = decodeSvelteKitData(fixtures.trendingData);
  assert.equal(decoded.redirect, null);
  assert.equal(decoded.merged.trending.length, 1);
  assert.equal(decoded.merged.trending[0].title.native, undefined);
  assert.equal(decoded.merged.trending[0].external_ids.tmdb_tv[0], 82684);

  const redir = decodeSvelteKitData({ type: "redirect", location: "/watch/abc/slug" });
  assert.equal(redir.redirect, "/watch/abc/slug");
});

test("logger scrubs cookies, tokens, and queries, and userMessage stays compliant", () => {
  logger.clear();
  const line = logger.info("search", "c-1", "query test", {
    cookie: "cf_clearance=supersecretcookie123",
    q: "secret anime query",
    count: 5,
  });
  assert.ok(!line.includes("supersecretcookie123"));
  assert.ok(!line.includes("secret anime query"));
  assert.ok(line.includes("count=5"));
  assert.equal(scrubString("cf_clearance=abcdef123456"), "cf_clearance=[redacted]");
  assert.equal(scrubMeta({ token: "abc" }).token, "[redacted]");

  const cleaned = sanitizeUserMessage("Visit https://miruro.cx or Kino right now");
  assert.ok(cleaned);
  assert.ok(!cleaned.includes("https://"));
  assert.ok(!/\bkino\b/i.test(cleaned));

  const err = toKinoError(new MiruroError("auth_required", ERROR_KIND.CLOUDFLARE_CHALLENGE, "blocked"), "home");
  assert.equal(err.code, "auth_required");
});

test("catalog, scopedSearch, episodes, meta, and resolve work end-to-end with retry on 503", async () => {
  const { kino } = createKino(manifest, {
    fetchImpl: createFixtureFetch({ trendingAttemptsFail: 1 }),
    config: { audioPref: "sub" },
  });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);

  const homeRaw = await plugin.home({});
  const homeChecked = checkOutput("home", homeRaw, manifest);
  assert.equal(homeChecked.drops.length, 0);
  assert.equal(homeChecked.value.length, 3);

  const searchRaw = await plugin.search({ q: "Black Clover" });
  const searchChecked = checkOutput("search", searchRaw, manifest);
  assert.equal(searchChecked.drops.length, 0);
  assert.equal(searchChecked.value.items[0].tmdb, 248811);

  const scopedOk = await plugin.search({ q: "Slime", within: { id: "trending" } });
  assert.equal(scopedOk.items.length, 1);

  const scopedUnsupported = await plugin.search({ q: "Slime", within: { id: "unknown-row" } });
  assert.equal(scopedUnsupported, null);

  const epsRaw = await plugin.episodes("vtupV7d-fI4muvuKv11-3-_mTsTFvLjA::black-clover-season-2");
  const epsChecked = checkOutput("episodes", epsRaw, manifest);
  assert.equal(epsChecked.drops.length, 0);
  assert.equal(epsChecked.value.episodes.length, 2);

  const metaRaw = await plugin.meta("vtupV7d-fI4muvuKv11-3-_mTsTFvLjA::black-clover-season-2");
  const metaChecked = checkOutput("meta", metaRaw, manifest);
  assert.equal(metaChecked.drops.length, 0);
  assert.equal(metaChecked.value.title, "Black Clover Season 2");

  const resolvedRaw = await plugin.resolve("vtupV7d-fI4muvuKv11-3-_mTsTFvLjA::black-clover-season-2::1::sub");
  const resolvedChecked = checkOutput("resolve", resolvedRaw, manifest);
  assert.equal(resolvedChecked.drops.length, 0);
  assert.equal(resolvedChecked.value.url, "https://cdn.miruro.cx/streams/ep10/master.m3u8");
  assert.equal(resolvedChecked.value.subtitles.length, 1);
  assert.equal(resolvedChecked.value.alternatives.length, 1);
});

test("Cloudflare 403 maps to auth_required and settings visualBrowser updates cleanly", async () => {
  const { kino: cfKino } = createKino(
    { ...manifest, apiVersion: 20 },
    {
      fetchImpl: createFixtureFetch({ cloudflare: true }),
      callFunction: "action",
      visualBrowser: async () => ({
        status: "done",
        cookies: { cf_clearance: "verified-token-123" },
        userAgent: "Mozilla/5.0 Test",
      }),
    },
  );
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), cfKino);

  await assert.rejects(() => plugin.home({}), (err) => err.code === "auth_required");

  const actionOut = await plugin.action("verifySession");
  const checked = checkSettingsOutput("action", actionOut, manifest);
  assert.ok(checked.message.includes("verificada"));
  assert.equal(checked.refresh, true);

  const statusOut = await plugin.settingsStatus();
  const statusChecked = checkSettingsOutput("settingsStatus", statusOut, manifest);
  assert.ok(typeof statusChecked.sessionStatus === "string" && statusChecked.sessionStatus.length > 0);
});

test("screenEvent handles open, tab switch, search, and detail route without errors", async () => {
  const { kino } = createKino(manifest, {
    fetchImpl: createFixtureFetch(),
  });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);

  const opened = await plugin.screenEvent({ name: "open", route: { name: "main" }, state: {} });
  assert.equal(opened.state.items.trending.length, 1);

  const searched = await plugin.screenEvent({
    name: "runSearch",
    value: "Black Clover",
    state: opened.state,
  });
  assert.equal(searched.state.searchResults.length, 1);

  const detailPush = await plugin.screenEvent({
    name: "openDetail",
    arg: searched.state.searchResults[0].ref,
    state: searched.state,
  });
  assert.equal(detailPush.route.push, "detail");
  assert.equal(detailPush.state.detail.episodes.length, 2);

  const tree = await plugin.screen({
    state: detailPush.state,
    route: { name: "detail", params: { id: detailPush.state.detail.item.id } },
    device: "tv",
    size: { widthClass: "expanded", heightClass: "expanded", orientation: "landscape" },
    lang: "es",
  });
  assert.equal(tree.type, "Scaffold");
  assert.equal(tree.appBar.mergeWithKinoBar, true);
});
