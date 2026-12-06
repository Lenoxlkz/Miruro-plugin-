import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { loadPlugin } from "../sdk/sandbox.mjs";
import { createKino } from "../sdk/kino-shim.mjs";
import { validateManifest } from "../sdk/contract.mjs";
import { SOCIAL_REPO, handleOpenShare, handleSendShare } from "../src/exports/share.js";

const ROOT = process.cwd();
const rawManifestText = readFileSync(join(ROOT, "kino-plugin.json"), "utf8");
const manifest = validateManifest(rawManifestText).manifest;

test("openShare pre-fills title quote when triggered from detail screen", () => {
  const res = handleOpenShare({
    arg: "title",
    state: {
      detail: {
        item: {
          title: "Frieren",
          kind: "series",
          ids: { tmdb: 209867 },
        },
      },
    },
  });
  assert.equal(res.ui[0].open, "shareSheet");
  assert.ok(res.state.inputs.shareText.includes("Frieren"));
  assert.equal(res.state.inputs.shareTitle, true);
});

test("sendShare creates draft via kino.plugins.call when Kino Social is available", async () => {
  const calls = [];
  const { kino } = createKino(manifest, {
    protocol: {
      async call(alias, call, arg) {
        calls.push({ alias, call, arg });
        return { status: "draft", draftId: "d-1", pending: 1 };
      },
    },
  });
  globalThis.kino = kino;

  const out = await handleSendShare({
    value: { shareText: "Recomendado este estreno", shareTitle: true },
    state: { share: { name: "Black Clover", kind: "series", tmdb: 248811 } },
    installed: { [SOCIAL_REPO]: true },
  });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].alias, "social");
  assert.equal(calls[0].call, "share");
  assert.equal(calls[0].arg.from, "Miruro Anime");
  assert.equal(calls[0].arg.title.tmdb, 248811);
  assert.equal(out.ui[0].close, "shareSheet");
  assert.ok(out.toast.includes("borrador"));
});

test("sendShare offers Kino Social install when provider_missing and not installed", async () => {
  const { kino } = createKino(manifest);
  const { plugin } = await loadPlugin(join(ROOT, "plugin.js"), kino);

  const out = await plugin.screenEvent({
    name: "sendShare",
    value: { shareText: "Hola muro" },
    state: {},
    installed: { [SOCIAL_REPO]: false },
  });

  assert.equal(out.go.installPlugin.repo, SOCIAL_REPO);
  assert.equal(out.ui[0].close, "shareSheet");
});

test("sendShare explains clearly when Kino Social is installed but disabled, or outdated", async () => {
  globalThis.kino = createKino(manifest, {
    protocol: {
      async call() {
        const e = new Error("missing");
        e.code = "provider_missing";
        throw e;
      },
    },
  }).kino;

  const disabledRes = await handleSendShare({
    value: { shareText: "Hola" },
    state: {},
    installed: { [SOCIAL_REPO]: true },
  });
  assert.ok(disabledRes.toast.includes("apagado"));

  globalThis.kino = createKino(manifest, {
    protocol: {
      async call() {
        const e = new Error("old");
        e.code = "not_declared";
        throw e;
      },
    },
  }).kino;

  const outdatedRes = await handleSendShare({
    value: { shareText: "Hola" },
    state: {},
    installed: { [SOCIAL_REPO]: true },
  });
  assert.ok(outdatedRes.toast.includes("Actualiza Kino Social"));
});

test("sendShare validates empty input and missing kino.plugins API", async () => {
  const emptyRes = await handleSendShare({
    value: { shareText: "   " },
    state: {},
    installed: {},
  });
  assert.ok(emptyRes.toast.includes("Escribe algo"));

  globalThis.kino = { lang: "es-CO" };
  const oldKinoRes = await handleSendShare({
    value: { shareText: "Hola" },
    state: {},
    installed: {},
  });
  assert.ok(oldKinoRes.toast.includes("Actualiza Kino"));
});
