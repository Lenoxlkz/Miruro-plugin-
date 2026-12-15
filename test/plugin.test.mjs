import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

import { loadPlugin, scanMissingGlobals } from "../sdk/sandbox.mjs";
import { createKino } from "../sdk/kino-shim.mjs";
import { checkOutput, checkSettingsOutput, statusHide, validateManifest } from "../sdk/contract.mjs";
import { checkScreenTree } from "../sdk/screen.mjs";
import { decodeSvelteKitData } from "../src/api/sveltekit.js";
import { logger, scrubString, scrubMeta } from "../src/core/logger.js";
import { BROWSER_USER_AGENT, isMiruroHost } from "../src/core/http.js";
import { MiruroError, ERROR_KIND, sanitizeUserMessage, toKinoError } from "../src/core/errors.js";

const ROOT = process.cwd();
const rawManifestText = readFileSync(join(ROOT, "kino-plugin.json"), "utf8");
const manifest = validateManifest(rawManifestText).manifest;
const fixtures = JSON.parse(readFileSync(join(ROOT, "test/fixtures.json"), "utf8"));
// Real miruro.cx wire shape: streamed NDJSON, sourcesData settled by a later {"type":"chunk"} line.
const watchStreamBody = readFileSync(join(ROOT, "test/watch_stream.ndjson"), "utf8");

function jsonResponse(body, status = 200, headers = {}) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return new Response(text, {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

function createFixtureFetch({
  trendingAttemptsFail = 0,
  trendingStatusFail = 503,
  cloudflare = false,
  watchRedirect = false,
  tolerantSearch = false,
  badWatchStrict = false,
  onRequest = null,
} = {}) {
  let trendingCalls = 0;
  let watchCalls = 0;
  return async (url, init = {}) => {
    const u = new URL(url);
    if (typeof onRequest === "function") {
      onRequest({ url, pathname: u.pathname, searchParams: u.searchParams, headers: init.headers || {} });
    }
    if (cloudflare) {
      return jsonResponse("<html><title>Attention Required! | Cloudflare</title></html>", 403, {
        "cf-mitigated": "challenge",
      });
    }
    if (u.pathname === "/api/search/browse") {
      return jsonResponse(tolerantSearch ? fixtures.tolerantSearchBrowse : fixtures.searchBrowse);
    }
    if (u.pathname === "/trending/__data.json") {
      trendingCalls++;
      if (trendingCalls <= trendingAttemptsFail) {
        return jsonResponse("Retryable error", trendingStatusFail, { "retry-after": "0" });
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
      watchCalls++;
      if (badWatchStrict) {
        return jsonResponse({ type: "data", nodes: [] });
      }
      if (watchRedirect && watchCalls === 1) {
        return jsonResponse(fixtures.watchRedirectData);
      }
      return jsonResponse(watchStreamBody);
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

test("logger scrubs all 4 cookie names, tokens, and queries, and host allowlist guards miruro.cx", () => {
  logger.clear();
  const line = logger.info("search", "c-1", "query test", {
    cookie: "cf_clearance=secret1; __cf_bm=secret2; XSRF-TOKEN=secret3; miruro_session=secret4",
    q: "secret anime query",
    count: 5,
  });
  assert.ok(!line.includes("secret1"));
  assert.ok(!line.includes("secret2"));
  assert.ok(!line.includes("secret3"));
  assert.ok(!line.includes("secret4"));
  assert.ok(!line.includes("secret anime query"));
  assert.ok(line.includes("count=5"));
  assert.equal(scrubString("__cf_bm=abcdef123456"), "__cf_bm=[redacted]");
  assert.equal(scrubString("miruro_session=xyz987654"), "miruro_session=[redacted]");
  assert.equal(scrubMeta({ xsrf: "abc", token: "def" }).token, "[redacted]");

  assert.equal(isMiruroHost("https://miruro.cx/discover"), true);
  assert.equal(isMiruroHost("https://cdn.miruro.cx/streams/a.m3u8"), true);
  assert.equal(isMiruroHost("https://evil.example.com/"), false);
  assert.equal(isMiruroHost("https://notmiruro.cx/"), false);

  const cleaned = sanitizeUserMessage("Visit https://miruro.cx or Kino right now");
  assert.ok(cleaned);
  assert.ok(!cleaned.includes("https://"));
  assert.ok(!/\bkino\b/i.test(cleaned));

  const err = toKinoError(new MiruroError("auth_required", ERROR_KIND.CLOUDFLARE_CHALLENGE, "blocked"), "home");
  assert.equal(err.code, "auth_required");
});

test("HTTP middleware retries 429 and 503 with backoff, never sends Origin on GET, and fails fast on 403", async () => {
  const seenRequests = [];
  const { kino } = createKino(manifest, {
    fetchImpl: createFixtureFetch({
      trendingAttemptsFail: 1,
      trendingStatusFail: 429,
      onRequest: (req) => seenRequests.push(req),
    }),
    config: {
      cfCookie: "cf_clearance=aaa;",
      cfCookie2: " __cf_bm=bbb; XSRF-TOKEN=ccc;",
      cfCookie3: " miruro_session=ddd",
    },
  });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);

  const homeRaw = await plugin.home({});
  assert.equal(homeRaw.length, 3);
  const trendingReqs = seenRequests.filter((r) => r.pathname === "/trending/__data.json");
  assert.equal(trendingReqs.length, 2, "Should retry 429 automatically once");
  assert.equal(trendingReqs[0].headers.Origin, undefined);
  assert.equal(trendingReqs[0].headers.origin, undefined);
  assert.equal(trendingReqs[0].headers["User-Agent"], BROWSER_USER_AGENT);
  assert.equal(trendingReqs[0].headers.Referer, "https://miruro.cx/");
  assert.equal(
    trendingReqs[0].headers.Cookie,
    "cf_clearance=aaa; __cf_bm=bbb; XSRF-TOKEN=ccc; miruro_session=ddd",
    "Must concatenate all 3 password cookie blocks without separator",
  );

  // 403 must fail immediately without wasting retries
  let count403 = 0;
  const { kino: cfKino } = createKino(manifest, {
    fetchImpl: async () => {
      count403++;
      return jsonResponse("Forbidden", 403);
    },
  });
  const { plugin: cfPlugin } = await loadPlugin(join(ROOT, "plugin.js"), cfKino);
  await assert.rejects(() => cfPlugin.home({}), (err) => err.code === "auth_required");
  assert.equal(count403, 3, "home calls trending/discover/schedule once each with 0 retries on 403");
});

test("catalog uses tolerant validation while resolve handles /watch redirects and strict watch validation", async () => {
  const seenWatchQueries = [];
  const { kino } = createKino(manifest, {
    fetchImpl: createFixtureFetch({
      trendingAttemptsFail: 1,
      trendingStatusFail: 503,
      watchRedirect: true,
      tolerantSearch: true,
      onRequest: (req) => {
        if (req.pathname.startsWith("/watch/")) {
          seenWatchQueries.push(Object.fromEntries(req.searchParams.entries()));
        }
      },
    }),
    config: { audioPref: "sub" },
  });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);

  const homeRaw = await plugin.home({});
  const homeChecked = checkOutput("home", homeRaw, manifest);
  assert.equal(homeChecked.drops.length, 0);
  assert.equal(homeChecked.value.length, 3);

  const epsRaw = await plugin.episodes("vtupV7d-fI4muvuKv11-3-_mTsTFvLjA::black-clover-season-2");
  const epsChecked = checkOutput("episodes", epsRaw, manifest);
  assert.equal(epsChecked.drops.length, 0);
  assert.equal(epsChecked.value.episodes.length, 2);

  const metaRaw = await plugin.meta("vtupV7d-fI4muvuKv11-3-_mTsTFvLjA::black-clover-season-2");
  const metaChecked = checkOutput("meta", metaRaw, manifest);
  assert.equal(metaChecked.drops.length, 0);
  assert.equal(metaChecked.value.title, "Black Clover Season 2");

  const resolvedRaw = await plugin.resolve("vtupV7d-fI4muvuKv11-3-_mTsTFvLjA::black-clover-season-2::2::dub");
  const resolvedChecked = checkOutput("resolve", resolvedRaw, manifest);
  assert.equal(resolvedChecked.drops.length, 0);
  assert.equal(resolvedChecked.value.url, "https://cdn.example/m/abc.m3u8");
  assert.equal(resolvedChecked.value.mime, "application/x-mpegURL");
  assert.equal(resolvedChecked.value.headers.Origin, "https://ultracloud.example", "CDN Origin header must be kept");
  assert.equal(resolvedChecked.value.headers.Referer, "https://ultracloud.example/");
  assert.equal(seenWatchQueries.length, 2, "Should follow SvelteKit redirect on /watch/");
  assert.equal(seenWatchQueries[1].ep, "2", "Redirected /watch/ request must preserve ep param");
  assert.equal(seenWatchQueries[1].audio, "dub", "Redirected /watch/ request must preserve audio param");

  // Strict watch validation rejects empty nodes array
  const { kino: strictFailKino } = createKino(manifest, {
    fetchImpl: createFixtureFetch({ badWatchStrict: true }),
  });
  const { plugin: strictFailPlugin } = await loadPlugin(join(ROOT, "plugin.js"), strictFailKino);
  await assert.rejects(
    () => strictFailPlugin.resolve("vtupV7d-fI4muvuKv11-3-_mTsTFvLjA::black-clover-season-2::1::sub"),
    (err) => err.code === "unavailable",
  );
});

test("visualBrowser has no doneWhen auto-close, enforces Chrome 140 UA apart from manual UA, captures 4 cookies with spill, and warns on expiry", async () => {
  const capturedVisualOpts = [];
  let blockCf = true;
  const { kino: cfKino } = createKino(
    { ...manifest, apiVersion: 20 },
    {
      fetchImpl: async (url) => createFixtureFetch({ cloudflare: blockCf })(url),
      callFunction: "action",
      config: {
        userAgent: "ManualDesktopUA/9.0",
        cfCookie: "cf_clearance=old_expired",
      },
      visualBrowser: async (ask) => {
        capturedVisualOpts.push(ask.options);
        return {
          status: "done",
          cookies: {
            cf_clearance: "cf_token_".padEnd(320, "x"),
            __cf_bm: "bm_token_".padEnd(320, "y"),
            "XSRF-TOKEN": "xsrf_token_".padEnd(320, "z"),
            miruro_session: "sess_token_".padEnd(200, "w"),
          },
          userAgent: BROWSER_USER_AGENT,
        };
      },
    },
  );
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), cfKino);

  // Trigger 403 -> marks session expired
  await assert.rejects(() => plugin.home({}), (err) => err.code === "auth_required");

  // settingsStatus should warn and hide spill slots cfCookie2, cfCookie3
  const expiredStatus = await plugin.settingsStatus();
  const expiredChecked = checkSettingsOutput("settingsStatus", expiredStatus, manifest);
  const expiredHidden = statusHide(expiredStatus, manifest);
  assert.ok(expiredChecked.sessionStatus.toLowerCase().includes("cloudflare"));
  assert.deepEqual(expiredHidden, ["cfCookie2", "cfCookie3"]);

  // Screen should render top warning Banner with verify button
  const expiredScreen = await plugin.screen({ route: { name: "main", params: {} }, state: {}, device: "phone", lang: "es" });
  const checkedTree = checkScreenTree(expiredScreen, "es", undefined, {
    allowSeries: true,
    settings: manifest.settings,
    apiVersion: 20,
  });
  assert.equal(checkedTree.dropped.length, 0);
  const colChildren = checkedTree.tree.body.children[0].children;
  assert.equal(colChildren[0].type, "banner");
  assert.equal(colChildren[0].role, "warning");
  assert.equal(colChildren[0].action.onTap.event.name, "verifySession");

  // verifySession uses Miruro homepage, NO doneWhen, "browser" (Chrome 140) distinct from manual UA, 4 cookies + 2 spill slots
  const actionOut = await plugin.action("verifySession");
  const checkedAction = checkSettingsOutput("action", actionOut, manifest);
  assert.ok(checkedAction.message.includes("verificada"));
  assert.equal(checkedAction.refresh, true);
  assert.ok(checkedAction.clearSettings.includes("userAgent"));

  assert.equal(capturedVisualOpts.length, 1);
  assert.equal(capturedVisualOpts[0].url, "https://miruro.cx/");
  assert.equal(capturedVisualOpts[0].hasDoneWhen, false, "Must NOT auto-close via doneWhen");
  assert.equal(capturedVisualOpts[0].userAgent, "browser");
  assert.deepEqual(capturedVisualOpts[0].collectCookies, [
    "cf_clearance",
    "__cf_bm",
    "XSRF-TOKEN",
    "miruro_session",
  ]);
  assert.deepEqual(capturedVisualOpts[0].storeAs.spill, ["cfCookie2", "cfCookie3"]);
});

test("clicking an anime via open.screen route.params opens /info/ detail and episodes open the series in Kino", async () => {
  const { kino } = createKino(manifest, {
    fetchImpl: createFixtureFetch(),
  });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);

  // Simulate tapping an anime card whose open.screen.args arrived in route.params
  const cardOpen = await plugin.screenEvent({
    name: "open",
    route: {
      name: "main",
      params: {
        id: "vtupV7d-fI4muvuKv11-3-_mTsTFvLjA",
        slug: "black-clover-season-2",
        ref: "vtupV7d-fI4muvuKv11-3-_mTsTFvLjA::black-clover-season-2",
        title: "Black Clover Season 2",
      },
    },
    state: {},
  });
  assert.equal(cardOpen.route.push, "detail");
  assert.equal(cardOpen.state.detail.item.id, "vtupV7d-fI4muvuKv11-3-_mTsTFvLjA");
  assert.equal(cardOpen.state.detail.episodes.length, 2);

  const tree = await plugin.screen({
    state: cardOpen.state,
    route: { name: "detail", params: cardOpen.route.params },
    device: "tv",
    size: { widthClass: "expanded", heightClass: "expanded", orientation: "landscape" },
    lang: "es",
  });
  assert.equal(tree.type, "Scaffold");
  assert.equal(tree.appBar.mergeWithKinoBar, true);

  const checked = checkScreenTree(tree, "es", undefined, {
    allowSeries: true,
    settings: manifest.settings,
    apiVersion: 20,
  });
  assert.equal(checked.dropped.length, 0);

  // Kino cannot go.play an own episode from a screen, so episodes open the series page in Kino (go.title).
  const detailNodes = checked.tree.body.children[0].children;
  const epTile = detailNodes.find((n) => n.key === "ep_1");
  assert.ok(epTile);
  assert.equal(epTile.onTap.go.play, undefined);
  assert.equal(epTile.onTap.go.title.kind, "series");
  assert.ok(epTile.onTap.go.title.ref.startsWith("vtupV7d-fI4muvuKv11-3-_mTsTFvLjA"));
  assert.ok(!JSON.stringify(checked.tree).includes("playFirstEpisode"));
});

test("streamed /watch __data.json resolves Promise chunks into sourcesData", async () => {
  const { parseSvelteKitBody } = await import("../src/api/sveltekit.js");
  const decoded = decodeSvelteKitData(parseSvelteKitBody(watchStreamBody));
  const src = decoded.merged.sourcesData;
  assert.equal(src.tracks[0].track, "sub");
  assert.equal(src.tracks[0].providers[0].provider, "sun");
  assert.equal(src.tracks[0].providers[0].servers[0].streams[0].url, "https://cdn.example/m/abc.m3u8");
  assert.equal(decoded.merged.episodesData.episodes[0].title, "Asteroid Blues");
});

// ---- soft subtitles (ASS served behind an image extension) ----

// Minimal devalue flattener: every value gets its own slot, objects/arrays point at slots.
function devalueFlatten(root) {
  const out = [];
  const walk = (v) => {
    if (v === null) return -1;
    const i = out.length;
    out.push(null);
    if (Array.isArray(v)) out[i] = v.map(walk);
    else if (typeof v === "object") {
      const o = {};
      for (const k of Object.keys(v)) o[k] = walk(v[k]);
      out[i] = o;
    } else out[i] = v;
    return i;
  };
  walk(root);
  return out;
}

const SAMPLE_ASS = [
  "[Script Info]",
  "ScriptType: v4.00+",
  "",
  "[V4+ Styles]",
  "Format: Name, Fontname",
  "Style: Default,Arial",
  "",
  "[Events]",
  "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
  "Dialogue: 0,0:00:05.20,0:00:07.00,Default,,0,0,0,,{\\i1}Hola,{\\i0} mundo\\N¿Qué tal? <ok>",
  "Dialogue: 0,0:00:01.00,0:00:02.50,Default,,0,0,0,,Primero",
  "Dialogue: 0,0:00:03.00,0:00:04.00,Sign,,0,0,0,,{\\p1}m 0 0 l 10 10{\\p0}",
].join("\n");

test("assToVtt converts dialogue, strips tags and sorts cues", async () => {
  const { assToVtt, sniffSubtitle } = await import("../src/api/subtitles.js");
  assert.equal(sniffSubtitle(SAMPLE_ASS), "ass");
  assert.equal(sniffSubtitle("WEBVTT\n\n00:00.000 --> 00:01.000\nx"), "vtt");
  assert.equal(sniffSubtitle("1\n00:00:01,000 --> 00:00:02,000\nx\n"), "srt");
  const vtt = assToVtt(SAMPLE_ASS);
  assert.equal(
    vtt,
    "WEBVTT\n\n00:00:01.000 --> 00:00:02.500\nPrimero\n\n00:00:05.200 --> 00:00:07.000\nHola, mundo\n¿Qué tal? &lt;ok&gt;\n",
  );
});

test("resolve prefers soft subs and inlines ASS (.jpeg) as WebVTT text", async () => {
  const sources = {
    episodeNumber: 1,
    providerOrder: ["sun"],
    tracks: [
      {
        track: "sub",
        providers: [{ provider: "sun", subtitles: [], servers: [{ server: "h", headers: { Referer: "https://ultracloud.example/", Origin: "https://ultracloud.example" }, embed: null, streams: [{ url: "https://cdn.example/h.m3u8", format: "hls" }] }] }],
      },
      {
        track: "ssub",
        providers: [{
          provider: "sun",
          subtitles: [
            { language: "es", label: "Spanish", file: "https://subs.example/es.jpeg", format: "ass", default: false },
            { language: "en", label: "English", file: "https://subs.example/en.vtt", format: "vtt", default: true },
            { language: "ar", label: "Arabic", file: "https://subs.example/ar.ass", format: "ass", default: false },
          ],
          servers: [{ server: "s", headers: { Referer: "https://ultracloud.example/", Origin: "https://ultracloud.example" }, embed: null, streams: [{ url: "https://cdn.example/s.m3u8", format: "hls" }] }],
        }],
      },
    ],
  };
  const body = [
    JSON.stringify({ type: "data", nodes: [{ type: "data", data: [{ sourcesData: 1, episodeNumber: 2 }, ["Promise", 3], 1, 9] }] }),
    JSON.stringify({ type: "chunk", id: 9, data: devalueFlatten(sources) }),
  ].join("\n");

  const subRequests = [];
  const base = createFixtureFetch();
  const fetchImpl = async (url, init = {}) => {
    const u = new URL(url);
    if (u.hostname === "subs.example") {
      subRequests.push({ url, headers: init.headers || {} });
      return new Response(SAMPLE_ASS, { status: 200, headers: { "content-type": "image/jpeg" } });
    }
    if (u.pathname.startsWith("/watch/")) return jsonResponse(body);
    return base(url, init);
  };
  const { kino } = createKino(manifest, { fetchImpl, config: { audioPref: "sub" } });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);
  const raw = await plugin.resolve("vtupV7d-fI4muvuKv11-3-_mTsTFvLjA::black-clover-season-2::1::sub");
  const checked = checkOutput("resolve", raw, manifest);
  assert.equal(checked.drops.length, 0, JSON.stringify(checked.drops));
  assert.equal(checked.value.url, "https://cdn.example/s.m3u8", "soft-sub stream comes first");
  const subs = checked.value.subtitles;
  assert.equal(subs.length, 2, "only es/en/pt are offered");
  assert.equal(subs[0].lang, "es");
  assert.equal(subs[0].format, "vtt");
  assert.ok(subs[0].text.startsWith("WEBVTT"));
  assert.ok(subs[0].text.includes("Hola, mundo"));
  assert.equal(subs[1].url, "https://subs.example/en.vtt");
  assert.equal(subRequests.length, 1, "a plain .vtt is not downloaded");
  assert.equal(subRequests[0].headers.Origin || subRequests[0].headers.origin, "https://ultracloud.example");
});

const COMPLEX_POSITIONED_ASS = [
  "[Script Info]",
  "ScriptType: v4.00+",
  "PlayResX: 1920",
  "PlayResY: 1080",
  "",
  "[V4+ Styles]",
  "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
  "Style: Default,Arial,60,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,2,2,20,20,30,1",
  "Style: TopSign,Arial,54,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,2,8,20,20,30,1",
  "",
  "[Events]",
  "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
  "Dialogue: 0,0:00:10.00,0:00:13.00,Default,,0,0,0,,¿Qué haces aquí?",
  "Dialogue: 0,0:00:10.00,0:00:13.00,TopSign,,0,0,0,,CUARTEL GENERAL",
  "Dialogue: 1,0:00:10.00,0:00:13.00,TopSign,,0,0,0,,CUARTEL GENERAL",
  "Dialogue: 0,0:00:11.00,0:00:12.50,Default,,0,0,0,,{\\an8}Nota superior",
  "Dialogue: 0,0:00:20.00,0:00:22.00,Default,,0,0,0,,{\\pos(960,108)}Título arriba",
  "Dialogue: 0,0:00:20.00,0:00:22.00,Default,,0,0,0,,Diálogo simultáneo abajo",
].join("\n");

test("assToVtt separates top signs from bottom dialogue, avoids duplicate layers, and stacks concurrent top cues", async () => {
  const { assToVtt } = await import("../src/api/subtitles.js");
  const vtt = assToVtt(COMPLEX_POSITIONED_ASS);
  const blocks = vtt.trim().split("\n\n").slice(1);

  assert.equal(blocks.length, 5, "Duplicate Layer 1 top clone should collapse cleanly");
  assert.ok(blocks[0].startsWith("00:00:10.000 --> 00:00:13.000 line:6% position:50% align:center\nCUARTEL GENERAL"));
  assert.equal(blocks[1], "00:00:10.000 --> 00:00:13.000\n¿Qué haces aquí?");
  assert.ok(
    blocks[2].startsWith("00:00:11.000 --> 00:00:12.500 line:14% position:50% align:center\nNota superior"),
    "Concurrent top caption moves to line:14% instead of colliding or dropping to bottom",
  );
  assert.ok(blocks[3].startsWith("00:00:20.000 --> 00:00:22.000 line:10% position:50% align:center\nTítulo arriba"));
  assert.equal(blocks[4], "00:00:20.000 --> 00:00:22.000\nDiálogo simultáneo abajo");
});

test("resolve converts ASS-tagged SRT (.txt/.jpeg fallback) into positioned WebVTT", async () => {
  const taggedSrt = [
    "1",
    "00:00:05,000 --> 00:00:08,000",
    "{\\an8}OP: Canción de apertura",
    "",
    "2",
    "00:00:05,000 --> 00:00:08,000",
    "Diálogo en el suelo",
  ].join("\n");

  const sources = {
    episodeNumber: 1,
    providerOrder: ["sun"],
    tracks: [
      {
        track: "ssub",
        providers: [{
          provider: "sun",
          subtitles: [
            { language: "es", label: "Español Latino", file: "https://subs.example/es.txt", format: "", default: true },
          ],
          servers: [{ server: "s", headers: { Referer: "https://ultracloud.example/" }, streams: [{ url: "https://cdn.example/s.m3u8", format: "hls" }] }],
        }],
      },
    ],
  };
  const body = [
    JSON.stringify({ type: "data", nodes: [{ type: "data", data: [{ sourcesData: 1, episodeNumber: 2 }, ["Promise", 3], 1, 9] }] }),
    JSON.stringify({ type: "chunk", id: 9, data: devalueFlatten(sources) }),
  ].join("\n");

  const base = createFixtureFetch();
  const fetchImpl = async (url, init = {}) => {
    const u = new URL(url);
    if (u.hostname === "subs.example") return new Response(taggedSrt, { status: 200 });
    if (u.pathname.startsWith("/watch/")) return jsonResponse(body);
    return base(url, init);
  };
  const { kino } = createKino(manifest, { fetchImpl, config: { audioPref: "sub" } });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);
  const raw = await plugin.resolve("vtupV7d-fI4muvuKv11-3-_mTsTFvLjA::black-clover-season-2::1::sub");
  const checked = checkOutput("resolve", raw, manifest);
  assert.equal(checked.drops.length, 0);
  assert.equal(checked.value.subtitles[0].format, "vtt");
  assert.ok(checked.value.subtitles[0].text.includes("line:6% position:50% align:center\nOP: Canción de apertura"));
  assert.ok(checked.value.subtitles[0].text.includes("00:00:05.000 --> 00:00:08.000\nDiálogo en el suelo"));
});

// ---- real page data (miruro.cx, Nov 2026) for discover, search and schedule ----

const realPage = (name) => readFileSync(join(ROOT, `test/real/${name}.json`), "utf8");

function realFetch({ discover404 = false, onRequest = null } = {}) {
  const base = createFixtureFetch();
  return async (url, init = {}) => {
    const u = new URL(url);
    if (typeof onRequest === "function") onRequest(u);
    if (u.pathname === "/discover/__data.json") {
      return discover404 ? new Response("<html>404</html>", { status: 404, headers: { "content-type": "text/html" } }) : jsonResponse(realPage("discover"));
    }
    if (u.pathname === "/schedule/__data.json") return jsonResponse(realPage("schedule"));
    if (u.pathname === "/search/__data.json") return jsonResponse(realPage("search"));
    if (u.pathname === "/api/search/browse") return jsonResponse("blocked", 403);
    return base(url, init);
  };
}

test("search reads /search/__data.json items and its cursor", async () => {
  const seen = [];
  const { kino } = createKino(manifest, { fetchImpl: realFetch({ onRequest: (u) => seen.push(u) }) });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);
  const raw = await plugin.search({ q: "slime" });
  const checked = checkOutput("search", raw, manifest);
  assert.equal(checked.drops.length, 0, JSON.stringify(checked.drops));
  assert.equal(checked.value.items.length, 5);
  assert.equal(checked.value.items[0].title, "That Time I Got Reincarnated as a Slime");
  assert.ok(checked.value.items[0].poster.startsWith("https://"));
  assert.ok(checked.value.next && checked.value.next.startsWith("c1_"));
  const req = seen.find((u) => u.pathname === "/search/__data.json");
  assert.equal(req.searchParams.get("q"), "slime", "Miruro reads ?q= (query= answers 400)");
  assert.equal(req.searchParams.get("query"), null);
  assert.ok(!seen.some((u) => u.pathname === "/api/search/browse"), "API fallback not needed");
});

test("discover reads spotlights (camelCase) and picks; falls back to popular when the page is gone", async () => {
  {
    const { kino } = createKino(manifest, { fetchImpl: realFetch() });
    const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);
    const raw = await plugin.browse("discover", null);
    const checked = checkOutput("browse", raw, manifest);
    assert.equal(checked.drops.length, 0, JSON.stringify(checked.drops));
    assert.ok(checked.value.items.length >= 5);
    assert.equal(checked.value.items[0].title, "Biblia Koshodou no Jiken Techou");
    assert.ok(checked.value.items.every((i) => typeof i.poster === "string"));
  }
  {
    const { kino } = createKino(manifest, { fetchImpl: realFetch({ discover404: true }) });
    const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);
    const raw = await plugin.browse("discover", null);
    const checked = checkOutput("browse", raw, manifest);
    assert.equal(checked.value.items[0].title, "That Time I Got Reincarnated as a Slime");
  }
});

test("schedule lists each show once at its next sub/dub episode with chips", async () => {
  const { kino } = createKino(manifest, { fetchImpl: realFetch() });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);
  const raw = await plugin.browse("schedule", null);
  const checked = checkOutput("browse", raw, manifest);
  assert.equal(checked.drops.length, 0, JSON.stringify(checked.drops));
  const titles = checked.value.items.map((i) => i.title);
  assert.deepEqual(titles.length, new Set(titles).size, "no duplicates");
  assert.ok(titles.some((t) => /Aoki Denshou|Welsh/.test(t)));
  assert.ok(!titles.some((t) => /Anpanman|Wu Shang/.test(t)), "raw-only shows are left out");
  const first = checked.value.items[0];
  assert.match(first.badges[0], /^EP \d+ · (SUB|DUB)$/);
  assert.match(first.badges[1], /^(en|hace) /);
});

test("search falls back to Kino's hidden browser page when Cloudflare blocks the data route", async () => {
  const html = readFileSync(join(ROOT, "test/real/search_page.html"), "utf8");
  const pages = [];
  const blocked = async (url, init = {}) => {
    const u = new URL(url);
    if (u.pathname === "/search/__data.json" || u.pathname === "/api/search/browse") {
      return new Response("<title>Just a moment...</title>", { status: 403, headers: { "content-type": "text/html", "cf-mitigated": "challenge" } });
    }
    return createFixtureFetch()(url, init);
  };
  const { kino } = createKino(manifest, { fetchImpl: blocked });
  const kinoWithBrowser = {
    ...kino,
    browser: {
      page: async (url, opts) => {
        pages.push({ url, opts });
        return { html, finalUrl: url, status: 200, truncated: false };
      },
    },
  };
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kinoWithBrowser);
  const raw = await plugin.search({ q: "slime" });
  const checked = checkOutput("search", raw, manifest);
  assert.equal(checked.drops.length, 0, JSON.stringify(checked.drops));
  assert.equal(pages.length, 1);
  assert.equal(pages[0].url, "https://miruro.cx/search?q=slime");
  assert.ok(checked.value.items.length >= 5);
  assert.equal(checked.value.items[0].title, "That Time I Got Reincarnated as a Slime");
  assert.ok(checked.value.items[0].poster.startsWith("https://s4.anilist.co/"));
  assert.match(checked.value.items[0].ref, /^QKwpHmBDzrKNxymyVFkhmyJaB14Ohzw2::tensei-shitara-slime-datta-ken/);

  // The screen's own search cannot open hidden pages: it hands the query to Kino's search instead of looping on verification.
  const out = await plugin.screenEvent({ name: "runSearch", value: "slime", state: { tab: "search" }, route: { name: "main" } });
  assert.equal(JSON.stringify(out.go), JSON.stringify({ search: { q: "slime" } }));
  assert.equal(out.state.cfExpired, false);
});

test("Horario on the screen draws a timetable: day headings and each show with episode and local time", async () => {
  const { kino } = createKino(manifest, { fetchImpl: realFetch() });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);
  const ev = await plugin.screenEvent({ name: "selectCategory", value: "schedule", state: { tab: "home", category: "trending" }, route: { name: "main" } });
  assert.equal(ev.state.category, "schedule");
  const tree = await plugin.screen({ route: { name: "main", params: {} }, state: ev.state, device: "phone", lang: "es" });
  const checked = checkScreenTree(tree, "es", undefined, { allowSeries: true, settings: manifest.settings, apiVersion: 20 });
  assert.equal(checked.dropped.length, 0, JSON.stringify(checked.dropped));
  const col = checked.tree.body.children[0].children;
  const tiles = col.filter((n) => /^listtile$/i.test(n.type));
  const heads = col.filter((n) => /^text$/i.test(n.type) && typeof n.key === "string" && n.key.startsWith("day_"));
  assert.ok(tiles.length >= 1, "schedule rows");
  assert.ok(heads.length >= 1, "day headings");
  assert.match(tiles[0].subtitle, /^(Episodio \d+|Nuevo episodio) · (SUB|DUB)$/);
  assert.equal(tiles[0].trailing.timeFormat, "clock");
  if (tiles[0].leading) assert.equal(tiles[0].leading.style.w, 48, "small fixed thumbnail, not a full-width poster");
  assert.ok(!col.some((n) => /^herocard$/i.test(n.type)), "no hero on Horario");
});

test("screen search hands any failure to Kino's search, and settings offer a copyable log", async () => {
  const broken = async (url, init = {}) => {
    const u = new URL(url);
    if (u.pathname === "/search/__data.json") return new Response("<html>nope</html>", { status: 404, headers: { "content-type": "text/html" } });
    if (u.pathname === "/api/search/browse") throw new Error("must not be called");
    return createFixtureFetch()(url, init);
  };
  const { kino } = createKino(manifest, { fetchImpl: broken });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);
  const out = await plugin.screenEvent({ name: "runSearch", value: "jujutsu", state: { tab: "search" }, route: { name: "main" } });
  assert.equal(JSON.stringify(out.go), JSON.stringify({ search: { q: "jujutsu" } }));
  assert.equal(out.state.cfExpired, false);
  const tree = await plugin.screen({ route: { name: "main", params: {} }, state: { tab: "settings" }, device: "phone", lang: "es" });
  const checked = checkScreenTree(tree, "es", undefined, { allowSeries: true, settings: manifest.settings, apiVersion: 20 });
  assert.equal(checked.dropped.length, 0, JSON.stringify(checked.dropped));
  const json = JSON.stringify(checked.tree);
  assert.ok(json.includes("copyLogBtn"));
  assert.ok(json.includes("screen_search_handoff"), "log text carries the handoff");
  for (let i = 0; i < 30; i++) await plugin.screenEvent({ name: "runSearch", value: "jujutsu kaisen " + i, state: { tab: "search" }, route: { name: "main" } });
  const tree2 = await plugin.screen({ route: { name: "main", params: {} }, state: { tab: "settings" }, device: "phone", lang: "es" });
  const btn = JSON.stringify(tree2).match(/"copyLogBtn"[^]*?"text":"((?:[^"\\]|\\.)*)"/);
  const copied = JSON.parse(`"${btn[1]}"`);
  assert.ok(copied.length <= 500 && copied.split("\n").length <= 6, `copy fits Kino: ${copied.length}`);
  const checked2 = checkScreenTree(tree2, "es", undefined, { allowSeries: true, settings: manifest.settings, apiVersion: 20 });
  assert.equal(checked2.dropped.length, 0, JSON.stringify(checked2.dropped));
});

test("Tendencias y Descubrir render Ver más button, load more pages cleanly, and stay within Kino limits", async () => {
  const seenUrls = [];
  const pagedFetch = async (url, init = {}) => {
    const u = new URL(url);
    seenUrls.push(u.pathname + u.search);
    if (u.pathname === "/trending/__data.json") {
      return jsonResponse(fixtures.trendingData);
    }
    if (u.pathname === "/discover/__data.json") {
      return jsonResponse(realPage("discover"));
    }
    if (u.pathname === "/search/__data.json") {
      const sort = u.searchParams.get("sort") || "";
      const cursor = u.searchParams.get("cursor") || "";
      if (sort === "-trending") {
        return jsonResponse({ message: "Unsupported sort" }, 400);
      }
      if (!cursor) {
        return jsonResponse({
          type: "data",
          nodes: [
            {
              type: "data",
              data: [
                { mode: 1, items: 2, nextCursor: 3, hasMore: true },
                "anime",
                [4],
                "cursor_page_2",
                { id: 5, title: 6, format: 7, cover_url: 8 },
                "extra-trend-1",
                { romaji: 9, english: 9 },
                "TV",
                "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx5001.jpg",
                "Frieren Beyond Page 2",
              ],
            },
          ],
        });
      }
      if (cursor === "cursor_page_2") {
        return jsonResponse({
          type: "data",
          nodes: [
            {
              type: "data",
              data: [
                { mode: 1, items: 2, nextCursor: -1, hasMore: false },
                "anime",
                [3],
                { id: 4, title: 5, format: 6, cover_url: 7 },
                "extra-trend-2",
                { romaji: 8, english: 8 },
                "TV",
                "https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx5002.jpg",
                "Apothecary Diaries Page 3",
              ],
            },
          ],
        });
      }
    }
    return createFixtureFetch()(url, init);
  };

  const { kino } = createKino(manifest, { fetchImpl: pagedFetch });
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);

  // 1) Initial Tendencias open shows "Ver más" button on both phone and TV
  const openRes = await plugin.screenEvent({ name: "open", route: { name: "main", params: {} }, state: {} });
  assert.equal(openRes.state.items.trending.length, 1);
  assert.equal(openRes.state.hasMore.trending, true);

  for (const device of ["phone", "tv"]) {
    const tree = await plugin.screen({ route: { name: "main", params: {} }, state: openRes.state, device, lang: "es" });
    const checked = checkScreenTree(tree, "es", undefined, { allowSeries: true, settings: manifest.settings, apiVersion: 20 });
    assert.equal(checked.dropped.length, 0, `${device} drops: ${JSON.stringify(checked.dropped)}`);
    const json = JSON.stringify(checked.tree);
    assert.ok(json.includes("loadMoreBtn"), `${device} must include Ver más button`);
    assert.ok(json.includes("Ver más"), `${device} must show Ver más label`);
  }

  // 2) Tapping Ver más in Tendencias falls back cleanly from -trending 400 -> -popularity and appends item
  const load1 = await plugin.screenEvent({
    name: "loadMore",
    arg: "trending",
    state: openRes.state,
    route: { name: "main", params: {} },
  });
  assert.equal(load1.state.items.trending.length, 2);
  assert.equal(load1.state.items.trending[1].title, "Frieren Beyond Page 2");
  assert.equal(load1.state.hasMore.trending, true);
  assert.ok(seenUrls.some((u) => u.includes("sort=-trending")), "tries -trending first");
  assert.ok(seenUrls.some((u) => u.includes("sort=-popularity")), "falls back to -popularity on 400");

  // 3) Second tap loads final page and marks hasMore false
  const load2 = await plugin.screenEvent({
    name: "loadMore",
    arg: "trending",
    state: { ...openRes.state, ...load1.state },
    route: { name: "main", params: {} },
  });
  assert.equal(load2.state.items.trending.length, 3);
  assert.equal(load2.state.hasMore.trending, false);
  const endTree = await plugin.screen({
    route: { name: "main", params: {} },
    state: { ...openRes.state, ...load1.state, ...load2.state },
    device: "phone",
    lang: "es",
  });
  const endChecked = checkScreenTree(endTree, "es", undefined, { allowSeries: true, settings: manifest.settings, apiVersion: 20 });
  assert.equal(endChecked.dropped.length, 0);
  assert.ok(JSON.stringify(endChecked.tree).includes("Mostrando todos los títulos disponibles (3)"));

  // 4) Switching to Descubrir loads Descubrir items + Ver más and loads page 2 via loadMore
  const discSel = await plugin.screenEvent({
    name: "selectCategory",
    value: "discover",
    state: { ...openRes.state, ...load1.state, ...load2.state },
    route: { name: "main", params: {} },
  });
  assert.equal(discSel.state.category, "discover");
  assert.ok(discSel.state.items.discover.length >= 5);
  assert.equal(discSel.state.hasMore.discover, true);

  const discState = { ...openRes.state, ...load1.state, ...load2.state, ...discSel.state };
  const discMore = await plugin.screenEvent({
    name: "loadMore",
    arg: "discover",
    state: discState,
    route: { name: "main", params: {} },
  });
  assert.ok(discMore.state.items.discover.length > discSel.state.items.discover.length);
  assert.ok(discMore.state.items.discover.some((it) => it.title === "Frieren Beyond Page 2"));

  // 5) Over 60 items chunk into multiple titleGrids cleanly (no maxFlatTitles drop!) & stay under 64 KB
  const bigList = Array.from({ length: 75 }, (_, i) => ({
    id: `bulk-${i}`,
    ref: `bulk-${i}::anime-${i}`,
    kind: "series",
    title: `Anime ${i}`,
    poster: `https://s4.anilist.co/file/anilistcdn/media/anime/cover/large/bx${2000 + i}.jpg`,
  }));
  const bigTree = await plugin.screen({
    route: { name: "main", params: {} },
    state: { tab: "home", category: "discover", items: { discover: bigList }, hasMore: { discover: true } },
    device: "tv",
    lang: "es",
  });
  const bigChecked = checkScreenTree(bigTree, "es", undefined, { allowSeries: true, settings: manifest.settings, apiVersion: 20 });
  assert.equal(bigChecked.dropped.length, 0, JSON.stringify(bigChecked.dropped));
  const grids = bigChecked.tree.body.children[0].children.filter((n) => n.type === "titleGrid");
  assert.equal(grids.length, 2);
  assert.equal(grids[0].items.length, 60);
  assert.equal(grids[1].items.length, 15);

  // 6) browse() export paginates both discover and trending with cursors
  const brDisc1 = checkOutput("browse", await plugin.browse("discover", null), manifest);
  assert.equal(brDisc1.drops.length, 0);
  assert.ok(brDisc1.value.next);
  const brDisc2 = checkOutput("browse", await plugin.browse("discover", brDisc1.value.next), manifest);
  assert.equal(brDisc2.drops.length, 0);
  assert.equal(brDisc2.value.items[0].title, "Frieren Beyond Page 2");

  const brTr1 = checkOutput("browse", await plugin.browse("trending", null), manifest);
  assert.equal(brTr1.drops.length, 0);
  assert.ok(brTr1.value.next);
  const brTr2 = checkOutput("browse", await plugin.browse("trending", brTr1.value.next), manifest);
  assert.equal(brTr2.drops.length, 0);
  assert.equal(brTr2.value.items[0].title, "Frieren Beyond Page 2");
});
