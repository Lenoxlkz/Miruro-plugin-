"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Globe,
  Layers,
  Monitor,
  PlayCircle,
  ShieldCheck,
  Smartphone,
  Terminal,
} from "lucide-react";
import TopNav from "./TopNav";
import KinoDevicePreview, { ScreenTreeNode } from "./KinoDevicePreview";

interface ConsentLine {
  text: string;
  danger: boolean;
}

interface ViewResult {
  nodeCount: number;
  dropped: string[];
  layout: string;
  tree: ScreenTreeNode | null;
}

interface BundleData {
  manifest: {
    id: string;
    name: string;
    version: string;
    apiVersion: number;
    entry: string;
    homepage: string;
    hosts: string[];
    capabilities: string[];
    recommends?: string[];
    enhancements?: Record<string, unknown>;
  };
  pluginBytes: number;
  missingGlobals: string[];
  consent: ConsentLine[];
  views: Record<
    "phone" | "tv",
    Record<
      "es" | "en",
      Record<"home" | "search" | "settings" | "detail" | "detailShare" | "cfError", ViewResult>
    >
  >;
}

interface ProbeItem {
  id: string;
  label: string;
  url: string;
  status: number;
  latencyMs: number;
  cloudflare: boolean;
  cfMitigated: string | null;
  server: string | null;
  summary: string;
}

interface SdkCheckItem {
  id: string;
  title: string;
  command: string;
  ok: boolean;
  exitCode: number;
  durationMs: number;
  stdout: string;
  stderr: string;
}

const ENDPOINTS = [
  {
    route: "/api/search/browse",
    format: "JSON directo",
    uso: "search · browse · scopedSearch",
    detalle: "Filtros q, genre, type, format, status, season, sort y cursor.",
  },
  {
    route: "/trending/__data.json",
    format: "SvelteKit devalue",
    uso: "home · explore",
    detalle: "Decodifica nodos indexados y centinelas -1 / -2 / -3 en src/api/sveltekit.js.",
  },
  {
    route: "/discover/__data.json",
    format: "SvelteKit devalue",
    uso: "home · discover",
    detalle: "Catálogo curado de estrenos y recomendaciones destacadas.",
  },
  {
    route: "/schedule/__data.json",
    format: "SvelteKit devalue",
    uso: "home · schedule",
    detalle: "Calendario semanal de emisión convertido a títulos navegables.",
  },
  {
    route: "/info/{id}/{slug}/__data.json",
    format: "SvelteKit devalue",
    uso: "episodes · meta · detail",
    detalle: "Ficha completa, sinopsis limpia, navegación directa desde open.screen y episodios.",
  },
  {
    route: "/watch/{id}/{slug}/__data.json",
    format: "SvelteKit NDJSON",
    uso: "resolve · download",
    detalle: "Streams HLS/MP4, subtítulos ASS/SRT convertidos a WebVTT con posición y saltos.",
  },
  {
    route: "/api/source-status",
    format: "JSON directo",
    uso: "diag · health",
    detalle: "Sondeo ligero de disponibilidad sin exponer credenciales ni rutas internas.",
  },
];

const VIEW_LABELS: Array<{
  id: "home" | "search" | "settings" | "detail" | "detailShare" | "cfError";
  label: string;
}> = [
  { id: "home", label: "Explorar" },
  { id: "search", label: "Buscar" },
  { id: "settings", label: "Ajustes" },
  { id: "detail", label: "Detalle" },
  { id: "detailShare", label: "Compartir Social" },
  { id: "cfError", label: "Bloqueo 403" },
];

export default function PluginInspector() {
  const [bundle, setBundle] = useState<BundleData | null>(null);
  const [loadingBundle, setLoadingBundle] = useState(true);
  const [bundleError, setBundleError] = useState<string | null>(null);

  const [device, setDevice] = useState<"phone" | "tv">("phone");
  const [lang, setLang] = useState<"es" | "en">("es");
  const [viewKey, setViewKey] = useState<
    "home" | "search" | "settings" | "detail" | "detailShare" | "cfError"
  >("home");
  const [showJson, setShowJson] = useState(false);

  const [validating, setValidating] = useState(false);
  const [sdkChecks, setSdkChecks] = useState<SdkCheckItem[] | null>(null);

  const [probing, setProbing] = useState(false);
  const [probes, setProbes] = useState<ProbeItem[] | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/plugin-inspect")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (!data.ok) {
          setBundleError(data.error || "No se pudo cargar el inspector.");
        } else {
          setBundle(data);
        }
      })
      .catch(() => {
        if (active) setBundleError("Error de red al consultar /api/plugin-inspect.");
      })
      .finally(() => {
        if (active) setLoadingBundle(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRunSdkSuite = async () => {
    setValidating(true);
    try {
      const res = await fetch("/api/plugin-inspect", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "run-sdk-suite" }),
      });
      const data = await res.json();
      if (data.checks) {
        setSdkChecks(data.checks);
      }
    } finally {
      setValidating(false);
    }
  };

  const handleProbeLive = async () => {
    setProbing(true);
    try {
      const res = await fetch("/api/plugin-inspect", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "probe-live" }),
      });
      const data = await res.json();
      if (data.probes) {
        setProbes(data.probes);
      }
    } finally {
      setProbing(false);
    }
  };

  const currentView = bundle?.views?.[device]?.[lang]?.[viewKey] || null;
  const bundleKb = bundle ? (bundle.pluginBytes / 1024).toFixed(1) : "102.5";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopNav onValidate={handleRunSdkSuite} validating={validating} />

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
        {/* Hero / Resumen */}
        <motion.section
          id="resumen"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-xs font-medium text-indigo-600">
                miruro-anime v{bundle?.manifest?.version || "1.4.8"} · apiVersion {bundle?.manifest?.apiVersion || 9} · Mejoras 14, 20 y 25
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Plugin de Miruro para Kino en teléfono y televisor
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                Empaquetado en QuickJS desde <code className="font-mono text-slate-800">src/</code>{" "}
                a <code className="font-mono text-slate-800">plugin.js</code> con decodificador
                SvelteKit, middleware centralizado de errores y logs sin datos privados, pantalla
                adaptativa para celular/TV y compartir en muro con{" "}
                <code className="font-mono text-slate-800">kinotvapp/kino-social</code>.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleRunSdkSuite}
                  disabled={validating}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-60"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{validating ? "Ejecutando SDK..." : "Ejecutar validación y tests"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleProbeLive}
                  disabled={probing}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
                >
                  <Globe className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  <span>{probing ? "Probando miruro.cx..." : "Probar miruro.cx en vivo"}</span>
                </button>
              </div>
            </div>

            {/* Key KPI Grid */}
            <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-4 lg:w-[340px] lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Tamaño QuickJS</p>
                <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {bundleKb} KB
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Globales prohibidos</p>
                <p className="mt-1 font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                  {bundle ? bundle.missingGlobals.length : 0}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Compatibilidad</p>
                <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  API 9 → 25
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-500">Nodos descartados</p>
                <p className="mt-1 font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                  {currentView ? currentView.dropped.length : 0}
                </p>
              </div>
            </div>
          </div>

          {/* SDK Validation Output */}
          {sdkChecks && (
            <div className="mt-6 grid gap-3 border-t border-slate-200 pt-5 md:grid-cols-3">
              {sdkChecks.map((chk) => (
                <div
                  key={chk.id}
                  className={`rounded-xl border p-4 ${
                    chk.ok
                      ? "border-emerald-200 bg-emerald-50/50"
                      : "border-rose-200 bg-rose-50/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                      {chk.ok ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-rose-600" aria-hidden="true" />
                      )}
                      {chk.title}
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-mono text-xs text-slate-500 tabular-nums">
                      {chk.durationMs} ms
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-slate-600">{chk.command}</p>
                  <pre className="mt-2 max-h-24 overflow-auto whitespace-pre-wrap font-mono text-[11px] text-slate-700">
                    {chk.stdout || chk.stderr || "OK"}
                  </pre>
                </div>
              ))}
            </div>
          )}

          {/* Live Probe Output */}
          {probes && (
            <div className="mt-6 grid gap-3 border-t border-slate-200 pt-5 md:grid-cols-2">
              {probes.map((probe) => (
                <div key={probe.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">{probe.label}</span>
                    <span
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        probe.cloudflare
                          ? "text-amber-700"
                          : probe.status >= 200 && probe.status < 300
                            ? "text-emerald-700"
                            : "text-rose-700"
                      }`}
                    >
                      HTTP {probe.status || "ERR"} · {probe.latencyMs} ms
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{probe.summary}</p>
                </div>
              ))}
            </div>
          )}
        </motion.section>

        {/* Interactive Screen Previewer */}
        <section
          id="pantalla"
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
                Simulador real de Pantalla Kino (Teléfono y TV)
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Renderizado en vivo a partir del árbol validado por{" "}
                <code className="font-mono text-slate-800">checkScreenTree</code> sobre{" "}
                <code className="font-mono text-slate-800">plugin.js</code>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Device Switch */}
              <div
                role="group"
                aria-label="Dispositivo"
                className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setDevice("phone")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    device === "phone"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  Teléfono
                </button>
                <button
                  type="button"
                  onClick={() => setDevice("tv")}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    device === "tv"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  Televisor
                </button>
              </div>

              {/* Language Switch */}
              <div
                role="group"
                aria-label="Idioma"
                className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setLang("es")}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium ${
                    lang === "es"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  ES
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium ${
                    lang === "en"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  EN
                </button>
              </div>
            </div>
          </div>

          {/* Screen Route / State Tabs */}
          <div className="mb-6 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
            {VIEW_LABELS.map((item) => {
              const active = viewKey === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setViewKey(item.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {loadingBundle ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-500">
              Cargando árbol de pantalla desde el SDK de Kino...
            </div>
          ) : bundleError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
              {bundleError}
            </div>
          ) : (
            <KinoDevicePreview
              device={device}
              nodeCount={currentView?.nodeCount || 0}
              dropped={currentView?.dropped || []}
              tree={currentView?.tree || null}
              showJson={showJson}
              onToggleJson={() => setShowJson((s) => !s)}
              showPopups={viewKey === "detailShare"}
            />
          )}
        </section>

        {/* Middleware, Consent & API Endpoints */}
        <section id="endpoints" className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <Layers className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
                Contrato API de Miruro y middleware
              </h2>
            </div>
            <p className="mb-4 text-sm text-slate-600">
              Cada petición pasa por <code className="font-mono text-slate-800">httpGetJson</code>{" "}
              con reintentos automáticos en <strong>429/503</strong> (respetando{" "}
              <code className="font-mono text-slate-800">Retry-After</code>), fallo inmediato sin
              reintentos ante <strong>403</strong> de Cloudflare, cabeceras{" "}
              <code className="font-mono text-slate-800">Referer</code>/
              <code className="font-mono text-slate-800">Cookie</code> limitadas a{" "}
              <code className="font-mono text-slate-800">miruro.cx</code> sin{" "}
              <code className="font-mono text-slate-800">Origin</code> en GET y logs sin secretos.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="pb-2.5 pr-4 font-medium">Ruta</th>
                    <th className="pb-2.5 pr-4 font-medium">Formato</th>
                    <th className="pb-2.5 pr-4 font-medium">Capacidades</th>
                    <th className="pb-2.5 font-medium">Comportamiento</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ENDPOINTS.map((ep) => (
                    <tr key={ep.route} className="align-top">
                      <td className="py-3 pr-4 font-mono font-medium text-indigo-700 whitespace-nowrap">
                        {ep.route}
                      </td>
                      <td className="py-3 pr-4 text-slate-700 whitespace-nowrap">{ep.format}</td>
                      <td className="py-3 pr-4 font-mono text-slate-600 whitespace-nowrap">
                        {ep.uso}
                      </td>
                      <td className="py-3 text-slate-600">{ep.detalle}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Consent Sheet Summary */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
                Hoja de permisos en Kino
              </h2>
            </div>
            <p className="mb-4 text-xs leading-relaxed text-slate-600">
              Líneas reales que Kino muestra antes de instalar el plugin. Las marcadas en rojo
              indican permisos ampliados (navegador interno y servidores de video).
            </p>
            <ul className="space-y-2.5">
              {(bundle?.consent || []).map((line, i) => (
                <li
                  key={`${i}-${line.text.slice(0, 12)}`}
                  className={`rounded-lg border px-3 py-2 text-xs leading-relaxed ${
                    line.danger
                      ? "border-rose-200 bg-rose-50 text-rose-800"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  {line.text}
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-600">
              <p className="font-medium text-slate-800">Compartir en Kino Social</p>
              <p className="mt-1">
                Declara <code className="font-mono">recommends: [&quot;kinotvapp/kino-social&quot;]</code>{" "}
                y consume <code className="font-mono">wall.share</code> para enviar recomendaciones
                como borrador al muro.
              </p>
            </div>
          </div>
        </section>

        {/* Exact GitHub & Kino Publish Steps */}
        <section
          id="publicar"
          className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        >
          <div className="mb-5 flex items-center gap-2">
            <Terminal className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-slate-900">
              Cómo publicar en GitHub e instalar en Kino (paso a paso)
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="font-mono text-xs font-semibold text-indigo-600">Paso 1 · GitHub</p>
              <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-slate-900">
                Crea tu repositorio público desde plantilla
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Entra a <code className="font-mono">kinotvapp/kino-plugin-own-server</code> y haz
                clic en <strong>Use this template → Create a new repository</strong> (nunca Fork).
                Elige visibilidad <strong>Public</strong>, sube los archivos del plugin (
                <code className="font-mono">kino-plugin.json</code>,{" "}
                <code className="font-mono">plugin.js</code>,{" "}
                <code className="font-mono">icon.png</code>,{" "}
                <code className="font-mono">src/</code>) y en la rueda de <strong>About</strong>{" "}
                agrega el topic <code className="font-mono">kino-plugin</code>.
              </p>
              <a
                href="https://github.com/kinotvapp/kino-plugin-own-server"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
              >
                <span>Abrir plantilla oficial</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="font-mono text-xs font-semibold text-indigo-600">Paso 2 · Kino App</p>
              <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-slate-900">
                Instala el plugin en tu celular o TV
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                En Kino ve a <strong>Ajustes → Plugins → Agregar repositorio</strong> y pega la
                URL pública de tu repositorio en GitHub (o escribe{" "}
                <code className="font-mono">tu-usuario/miruro-anime</code>). Revisa la hoja de
                permisos y confirma con <strong>Instalar</strong>. Kino instalará también{" "}
                <strong>Kino Social</strong> si decides activar Compartir.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <p className="font-mono text-xs font-semibold text-indigo-600">
                Paso 3 · Sesión Cloudflare
              </p>
              <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-slate-900">
                Verifica acceso si Miruro pide validación
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Si Miruro pide verificación o las cookies caducan, verás un aviso arriba en pantalla
                y en Ajustes. Al abrir la ventana web (Chrome 140 sin <code className="font-mono">Origin</code>{" "}
                en GET ni autocierre prematuro), espera a que cargue la portada y pulsa{" "}
                <strong>Listo</strong> para guardar <code className="font-mono">cf_clearance</code>,{" "}
                <code className="font-mono">__cf_bm</code>,{" "}
                <code className="font-mono">XSRF-TOKEN</code> y{" "}
                <code className="font-mono">miruro_session</code> (hasta 1,500 caracteres).
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <PlayCircle className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                Audio SUB / DUB configurable en Ajustes
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
