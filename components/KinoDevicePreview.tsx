"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  Film,
  Home,
  Lock,
  Play,
  RefreshCw,
  Search,
  Send,
  Settings,
  Share2,
  X,
} from "lucide-react";

export interface ScreenTreeNode {
  type?: string;
  key?: string;
  title?: string;
  text?: string;
  label?: string;
  subtitle?: string;
  hint?: string;
  icon?: string;
  variant?: string;
  role?: string;
  action?: { label?: string; onTap?: unknown };
  image?: string;
  url?: string;
  value?: unknown;
  autofocus?: boolean;
  hidden?: boolean;
  canRequestFocus?: boolean;
  style?: {
    color?: string | null;
    padding?: { top?: number; bottom?: number; start?: number; end?: number } | number | null;
    gap?: number | null;
  } | null;
  leading?: ScreenTreeNode | null;
  actions?: ScreenTreeNode[];
  appBar?: ScreenTreeNode;
  body?: ScreenTreeNode;
  bottomBar?: ScreenTreeNode;
  children?: ScreenTreeNode[];
  buttons?: ScreenTreeNode[];
  items?: Array<{
    key?: string;
    icon?: string;
    label?: string;
    ref?: string;
    title?: string;
    poster?: string;
    year?: number | string;
    rating?: number | string;
  }>;
  tabs?: Array<{ value: string; label: string }>;
  kind?: string;
  columns?: number;
  settings?: Array<{ key?: string; label?: string; type?: string; hint?: string }>;
}

interface KinoDevicePreviewProps {
  device: "phone" | "tv";
  nodeCount: number;
  dropped: string[];
  tree: ScreenTreeNode | null;
  showJson: boolean;
  onToggleJson: () => void;
  showPopups?: boolean;
}

function KinoIcon({ name, className = "h-4 w-4" }: { name?: string; className?: string }) {
  switch (name) {
    case "close":
      return <X className={className} aria-hidden="true" />;
    case "arrow_back":
      return <ArrowLeft className={className} aria-hidden="true" />;
    case "refresh":
      return <RefreshCw className={className} aria-hidden="true" />;
    case "share":
      return <Share2 className={className} aria-hidden="true" />;
    case "play":
      return <Play className={className} aria-hidden="true" />;
    case "lock":
      return <Lock className={className} aria-hidden="true" />;
    case "home":
      return <Home className={className} aria-hidden="true" />;
    case "search":
      return <Search className={className} aria-hidden="true" />;
    case "settings":
      return <Settings className={className} aria-hidden="true" />;
    case "send":
      return <Send className={className} aria-hidden="true" />;
    default:
      return <Film className={className} aria-hidden="true" />;
  }
}

function PosterPlaceholder({ title, compact = false }: { title: string; compact?: boolean }) {
  const initial = (title || "M").trim().charAt(0).toUpperCase();
  return (
    <div
      className={`flex items-center justify-center bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 font-[family-name:var(--font-display)] font-bold text-indigo-200 ${
        compact ? "h-full w-full text-xl" : "h-36 w-24 rounded-md text-2xl"
      }`}
    >
      {initial}
    </div>
  );
}

function RenderNode({
  node,
  device,
  showPopups = false,
}: {
  node: ScreenTreeNode | null | undefined;
  device: "phone" | "tv";
  showPopups?: boolean;
}) {
  if (!node || typeof node !== "object" || node.hidden) return null;

  const isTv = device === "tv";

  switch (node.type) {
    case "scroll":
      return (
        <div className="space-y-4">
          {(node.children || []).map((child, i) => (
            <RenderNode
              key={child.key || `s-${i}`}
              node={child}
              device={device}
              showPopups={showPopups}
            />
          ))}
        </div>
      );

    case "col":
      return (
        <div className="flex flex-col gap-3">
          {(node.children || []).map((child, i) => (
            <RenderNode
              key={child.key || `c-${i}`}
              node={child}
              device={device}
              showPopups={showPopups}
            />
          ))}
        </div>
      );

    case "row":
      return (
        <div className="flex flex-wrap items-start gap-3">
          {(node.children || []).map((child, i) => (
            <RenderNode
              key={child.key || `r-${i}`}
              node={child}
              device={device}
              showPopups={showPopups}
            />
          ))}
        </div>
      );

    case "tabs": {
      const current = String(node.value || "");
      return (
        <div className="flex border-b border-slate-800">
          {(node.tabs || []).map((tab) => {
            const active = tab.value === current;
            return (
              <div
                key={tab.value}
                className={`border-b-2 px-3 py-2 text-xs font-medium ${
                  active
                    ? "border-indigo-400 text-indigo-300"
                    : "border-transparent text-slate-400"
                }`}
              >
                {tab.label}
              </div>
            );
          })}
        </div>
      );
    }

    case "banner": {
      const isWarning = node.role === "warning" || !node.role;
      const isError = node.role === "error";
      return (
        <div
          className={`rounded-xl border p-3.5 ${
            isError
              ? "border-rose-500/40 bg-rose-950/60"
              : isWarning
                ? "border-amber-500/40 bg-amber-950/45"
                : "border-indigo-500/40 bg-indigo-950/45"
          }`}
        >
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  isError
                    ? "text-rose-300"
                    : isWarning
                      ? "text-amber-300"
                      : "text-indigo-300"
                }`}
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                {node.title && (
                  <p className="font-[family-name:var(--font-display)] text-xs font-semibold text-white">
                    {node.title}
                  </p>
                )}
                {node.text && (
                  <p className="text-[11px] leading-relaxed text-slate-200">{node.text}</p>
                )}
              </div>
            </div>
            {node.action?.label && (
              <span
                className={`inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-lg px-3 py-1.5 text-xs font-semibold sm:self-center ${
                  isError
                    ? "bg-rose-500 text-white"
                    : isWarning
                      ? "bg-amber-400 text-slate-950"
                      : "bg-indigo-500 text-white"
                } ${isTv ? "ring-2 ring-amber-200/70" : ""}`}
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{node.action.label}</span>
              </span>
            )}
          </div>
        </div>
      );
    }

    case "heroCard":
      return (
        <div className="relative overflow-hidden rounded-xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/90 via-slate-900 to-slate-900 p-4">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-md space-y-1.5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-indigo-300">
                Destacado · heroCard
              </p>
              <h4 className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                {node.title}
              </h4>
              {node.text && <p className="text-xs leading-relaxed text-slate-300">{node.text}</p>}
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {(node.buttons || []).map((btn, i) => (
                <RenderNode key={btn.key || `hb-${i}`} node={btn} device={device} />
              ))}
            </div>
          </div>
        </div>
      );

    case "titleGrid": {
      const items = node.items || [];
      return (
        <div
          className={`grid gap-3 ${
            isTv ? "grid-cols-4" : "grid-cols-2"
          }`}
        >
          {items.map((item, idx) => (
            <div
              key={item.ref || `item-${idx}`}
              className={`overflow-hidden rounded-lg border bg-[#161B26] ${
                isTv && idx === 0
                  ? "border-indigo-400 ring-2 ring-indigo-400/60"
                  : "border-slate-800"
              }`}
            >
              <div className="aspect-[2/3] w-full bg-slate-900">
                <PosterPlaceholder title={item.title || "Anime"} compact />
              </div>
              <div className="p-2">
                <p className="truncate text-xs font-medium text-slate-100">{item.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-400 tabular-nums">
                  {[item.year, item.rating ? `${item.rating}/10` : null].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
          ))}
        </div>
      );
    }

    case "card":
      return (
        <div className="rounded-xl border border-slate-800 bg-[#161B26] p-4">
          <div className="space-y-2.5">
            {(node.children || []).map((child, i) => (
              <RenderNode key={child.key || `card-${i}`} node={child} device={device} />
            ))}
          </div>
        </div>
      );

    case "text": {
      const colorClass =
        node.style?.color === "error"
          ? "text-rose-400"
          : node.style?.color === "success"
            ? "text-emerald-400"
            : node.style?.color === "muted"
              ? "text-slate-400"
              : "text-slate-100";
      const focusRing =
        isTv && node.canRequestFocus ? "border-l-2 border-indigo-400/60 pl-2" : "";
      const sizeClass =
        node.variant === "h2"
          ? "text-lg font-bold font-[family-name:var(--font-display)]"
          : node.variant === "h4" || node.variant === "h5"
            ? "text-sm font-semibold font-[family-name:var(--font-display)]"
            : node.variant === "caption"
              ? "text-xs"
              : "text-xs leading-relaxed";
      return <p className={`${sizeClass} ${colorClass} ${focusRing}`}>{node.text}</p>;
    }

    case "button": {
      const isPrimary =
        node.variant === "elevated" || node.variant === "primary" || node.autofocus;
      if (node.variant === "icon") {
        return (
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 hover:bg-slate-800"
            title={node.label}
          >
            <KinoIcon name={node.icon} className="h-4 w-4" />
          </span>
        );
      }
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium ${
            isPrimary
              ? "bg-indigo-600 text-white"
              : "border border-slate-700 bg-slate-800/80 text-slate-200"
          } ${isTv && node.autofocus ? "ring-2 ring-indigo-300" : ""}`}
        >
          {node.icon && <KinoIcon name={node.icon} className="h-3.5 w-3.5" />}
          <span>{node.label}</span>
        </span>
      );
    }

    case "textInput":
      return (
        <div className="space-y-1">
          {node.label && <p className="text-[11px] font-medium text-slate-300">{node.label}</p>}
          <div className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-400">
            <span>{node.hint || "Black Clover"}</span>
            <Search className="h-3.5 w-3.5 text-indigo-400" aria-hidden="true" />
          </div>
        </div>
      );

    case "textArea":
      return (
        <div className="space-y-1">
          {node.label && <p className="text-[11px] font-medium text-slate-300">{node.label}</p>}
          <div className="rounded-lg border border-slate-700 bg-slate-900 p-2.5 text-xs text-slate-200">
            {typeof node.value === "string" && node.value ? node.value : node.hint || ""}
          </div>
        </div>
      );

    case "image":
      return <PosterPlaceholder title="Black Clover Season 2" />;

    case "divider":
      return <hr className="border-slate-800" />;

    case "listTile":
      return (
        <div className="flex items-center justify-between rounded-lg border border-slate-800/90 bg-[#161B26] px-3 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-500/15 text-indigo-300">
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-100">{node.title}</p>
              {node.subtitle && <p className="text-[11px] text-slate-400">{node.subtitle}</p>}
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-500" aria-hidden="true" />
        </div>
      );

    case "settings":
      return (
        <div className="rounded-xl border border-slate-800 bg-[#161B26] p-3.5 space-y-2">
          <p className="text-[11px] font-medium uppercase tracking-wider text-indigo-300">
            Nodo nativo settings
          </p>
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-xs">
            <span className="text-slate-200">Audio preferido</span>
            <span className="font-mono text-indigo-300">Subtitulado (SUB)</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-200">Cookies (CF + sesión · hasta 1,500 chars)</span>
            <span className="text-slate-400">Chrome 140 / Opcional TV</span>
          </div>
        </div>
      );

    case "popup":
      if (!showPopups || !node.children || node.children.length === 0) return null;
      return (
        <div className="mt-2 rounded-xl border border-indigo-500/40 bg-[#111622] p-4 shadow-lg">
          <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2">
            <p className="font-[family-name:var(--font-display)] text-xs font-semibold text-white">
              {node.title || "Compartir"}
            </p>
            <span className="text-[11px] text-indigo-300">BottomSheet · Kino Social</span>
          </div>
          <div className="space-y-3">
            {node.children.map((child, i) => (
              <RenderNode
                key={child.key || `pop-${i}`}
                node={child}
                device={device}
                showPopups={showPopups}
              />
            ))}
          </div>
        </div>
      );

    case "form":
      return (
        <div className="space-y-3">
          {(node.children || []).map((child, i) => (
            <RenderNode
              key={child.key || `frm-${i}`}
              node={child}
              device={device}
              showPopups={showPopups}
            />
          ))}
        </div>
      );

    default:
      return null;
  }
}

export default function KinoDevicePreview({
  device,
  nodeCount,
  dropped,
  tree,
  showJson,
  onToggleJson,
  showPopups = false,
}: KinoDevicePreviewProps) {
  const [copiedJson, setCopiedJson] = useState(false);

  const handleCopy = async () => {
    if (!tree) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(tree, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts
    }
  };

  if (!tree) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No hay vista cargada para este dispositivo.
      </div>
    );
  }

  const appBar = tree.appBar;
  const bottomBar = tree.bottomBar;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
          <span>Nodos: {nodeCount}/600</span>
          <span>·</span>
          <span className={dropped.length === 0 ? "text-emerald-700" : "text-rose-700"}>
            Descartados por Kino: {dropped.length}
          </span>
          <span>·</span>
          <span>{device === "tv" ? "Televisor (expanded)" : "Teléfono (compact)"}</span>
        </div>
        <div className="flex items-center gap-2">
          {showJson && (
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {copiedJson ? "Copiado" : "Copiar JSON"}
            </button>
          )}
          <button
            type="button"
            onClick={onToggleJson}
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {showJson ? "Ver pantalla visual" : "Ver árbol JSON"}
          </button>
        </div>
      </div>

      {showJson ? (
        <pre className="max-h-[520px] overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200">
          {JSON.stringify(tree, null, 2)}
        </pre>
      ) : (
        <div
          className={`mx-auto overflow-hidden rounded-2xl border-2 border-slate-800 bg-[#0D1017] text-slate-100 shadow-lg transition-all ${
            device === "tv" ? "max-w-4xl" : "max-w-[390px]"
          }`}
        >
          {/* AppBar merged with Kino Bar */}
          {appBar && (
            <div className="flex items-center justify-between border-b border-slate-800/90 bg-[#121722] px-3 py-2.5">
              <div className="flex items-center gap-2">
                {appBar.leading && <RenderNode node={appBar.leading} device={device} />}
                <span className="font-[family-name:var(--font-display)] text-sm font-semibold text-white">
                  {appBar.title}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {(appBar.actions || []).map((act, i) => (
                  <RenderNode key={act.key || `act-${i}`} node={act} device={device} />
                ))}
              </div>
            </div>
          )}

          {/* Body */}
          <div className="max-h-[430px] overflow-y-auto p-4">
            <RenderNode node={tree.body} device={device} showPopups={showPopups} />
          </div>

          {/* Bottom NavigationBar */}
          {bottomBar && bottomBar.items && (
            <div className="grid grid-cols-3 border-t border-slate-800 bg-[#121722] py-2">
              {bottomBar.items.map((nav) => {
                const active = nav.key === bottomBar.value;
                return (
                  <div
                    key={nav.key}
                    className={`flex flex-col items-center gap-0.5 text-[11px] font-medium ${
                      active ? "text-indigo-400" : "text-slate-400"
                    }`}
                  >
                    <KinoIcon name={nav.icon} className="h-4 w-4" />
                    <span>{nav.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
