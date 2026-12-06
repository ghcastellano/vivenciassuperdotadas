"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Páginas a exibir: sempre primeira, última e vizinhas da atual, com "…" nos saltos. */
export function pageWindow(current: number, total: number): (number | "gap")[] {
  const wanted = new Set([1, total, current - 1, current, current + 1]);
  const pages = [...wanted].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  pages.forEach((p, i) => {
    if (i > 0 && p - pages[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

export function Pagination({
  page,
  totalPages,
  onChange,
  label = "Paginação",
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  label?: string;
}) {
  if (totalPages <= 1) return null;
  const base =
    "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border px-3 text-sm font-semibold transition-colors disabled:opacity-40";

  return (
    <nav aria-label={label} className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Página anterior"
        className={base}
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-card)" }}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {pageWindow(page, totalPages).map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className="px-1 text-sm" style={{ color: "var(--text-muted)" }} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-label={`Página ${p}`}
            aria-current={p === page ? "page" : undefined}
            className={`${base} font-mono-num`}
            style={{
              borderColor: p === page ? "var(--accent-emerald)" : "var(--border-subtle)",
              backgroundColor: p === page ? "var(--accent-emerald)" : "var(--bg-card)",
              color: p === page ? "#FAF7F2" : "var(--text-primary)",
            }}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Próxima página"
        className={base}
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-card)" }}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
