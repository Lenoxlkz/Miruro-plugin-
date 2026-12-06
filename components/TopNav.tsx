"use client";

import { RefreshCw, Tv } from "lucide-react";

interface TopNavProps {
  onValidate: () => void;
  validating: boolean;
}

export default function TopNav({ onValidate, validating }: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#resumen" className="flex shrink-0 items-center gap-2.5 text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Tv className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-[family-name:var(--font-display)] text-base font-bold tracking-tight whitespace-nowrap">
            Miruro Plugin
          </span>
        </a>

        <nav aria-label="Navegación principal" className="hidden items-center gap-6 md:flex">
          <a
            href="#resumen"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap"
          >
            Resumen
          </a>
          <a
            href="#pantalla"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap"
          >
            Pantalla Kino
          </a>
          <a
            href="#endpoints"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap"
          >
            Endpoints
          </a>
          <a
            href="#publicar"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap"
          >
            Publicar
          </a>
        </nav>

        <button
          type="button"
          onClick={onValidate}
          disabled={validating}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
        >
          <RefreshCw
            className={`h-4 w-4 ${validating ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{validating ? "Validando..." : "Validar plugin"}</span>
        </button>
      </div>
    </header>
  );
}
