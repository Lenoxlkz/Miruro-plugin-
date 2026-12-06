import { NextRequest, NextResponse } from "next/server";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export const dynamic = "force-dynamic";

async function runNodeScript(args: string[], timeout = 20000) {
  const startedAt = Date.now();
  try {
    const { stdout, stderr } = await execFileAsync("node", args, {
      cwd: process.cwd(),
      timeout,
      maxBuffer: 8 * 1024 * 1024,
    });
    return {
      ok: true,
      exitCode: 0,
      durationMs: Date.now() - startedAt,
      stdout: stdout.trim(),
      stderr: stderr.trim(),
    };
  } catch (err: unknown) {
    const e = err as { code?: number; stdout?: string; stderr?: string; message?: string };
    return {
      ok: false,
      exitCode: typeof e.code === "number" ? e.code : 1,
      durationMs: Date.now() - startedAt,
      stdout: (e.stdout || "").trim(),
      stderr: (e.stderr || e.message || "").trim(),
    };
  }
}

export async function GET() {
  const res = await runNodeScript(["scripts/inspect-bundle.mjs"], 15000);
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, error: res.stderr || "No se pudo inspeccionar plugin.js" },
      { status: 500 },
    );
  }
  try {
    const bundle = JSON.parse(res.stdout);
    return NextResponse.json({ ok: true, ...bundle });
  } catch {
    return NextResponse.json(
      { ok: false, error: "La respuesta del inspector SDK no es un JSON válido." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  let body: { action?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Cuerpo JSON inválido." }, { status: 400 });
  }

  if (body.action === "probe-live") {
    const targets = [
      { id: "status", label: "Estado de fuente (/api/source-status)", url: "https://miruro.cx/api/source-status" },
      { id: "discover", label: "Descubrir (/discover/__data.json)", url: "https://miruro.cx/discover/__data.json" },
    ];

    const probes = await Promise.all(
      targets.map(async (target) => {
        const start = Date.now();
        try {
          const resp = await fetch(target.url, {
            method: "GET",
            headers: {
              "User-Agent": "Mozilla/5.0 (compatible; KinoPluginInspector/1.0)",
              Accept: "application/json, text/plain, */*",
            },
            signal: AbortSignal.timeout(6500),
          });
          const latencyMs = Date.now() - start;
          const cfMitigated = resp.headers.get("cf-mitigated") || "";
          const serverHeader = resp.headers.get("server") || "";
          const snippet = (await resp.text()).slice(0, 240);
          const isCloudflare =
            cfMitigated.toLowerCase().includes("challenge") ||
            ((resp.status === 403 || resp.status === 503) &&
              (serverHeader.toLowerCase().includes("cloudflare") ||
                snippet.includes("Just a moment") ||
                snippet.includes("cf_chl")));

          return {
            id: target.id,
            label: target.label,
            url: target.url,
            status: resp.status,
            latencyMs,
            cloudflare: isCloudflare,
            cfMitigated: cfMitigated || null,
            server: serverHeader || null,
            summary: isCloudflare
              ? "Cloudflare solicitó verificación humana (HTTP " +
                resp.status +
                "). El middleware del plugin activa auth_required y abre kino.visualBrowser."
              : resp.ok
                ? "Respuesta JSON directa sin desafío Cloudflare."
                : "Respuesta HTTP " + resp.status + " desde el origen.",
          };
        } catch (err: unknown) {
          const latencyMs = Date.now() - start;
          const msg = err instanceof Error ? err.message : "Tiempo agotado o error de red";
          return {
            id: target.id,
            label: target.label,
            url: target.url,
            status: 0,
            latencyMs,
            cloudflare: false,
            cfMitigated: null,
            server: null,
            summary: `Sin conexión directa (${msg}).`,
          };
        }
      }),
    );

    return NextResponse.json({ ok: true, action: "probe-live", probes });
  }

  if (body.action === "run-sdk-suite") {
    const [checkBuilt, validateSdk, unitTests] = await Promise.all([
      runNodeScript(["scripts/build.mjs", "--check"], 15000),
      runNodeScript(["sdk/validate.mjs", "."], 20000),
      runNodeScript(["--test", "test/plugin.test.mjs", "test/share.test.mjs"], 25000),
    ]);

    return NextResponse.json({
      ok: checkBuilt.ok && validateSdk.ok && unitTests.ok,
      action: "run-sdk-suite",
      checks: [
        {
          id: "check-built",
          title: "Empaquetado determinista (esbuild)",
          command: "npm run check:built",
          ...checkBuilt,
        },
        {
          id: "sdk-validate",
          title: "Contrato oficial Kino SDK",
          command: "node sdk/validate.mjs .",
          ...validateSdk,
        },
        {
          id: "unit-tests",
          title: "Suite offline (middleware, API y Social)",
          command: "npm run test:plugin",
          ...unitTests,
        },
      ],
    });
  }

  return NextResponse.json({ ok: false, error: "Acción no compatible." }, { status: 400 });
}
