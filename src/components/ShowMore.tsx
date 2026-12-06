"use client";

import React, { useState } from "react";

/**
 * Revela uma lista em etapas ("Mostrar mais"). Serve para arquivos e listas secundárias,
 * em que rolagem infinita atrapalharia chegar ao rodapé e paginação numerada seria exagero.
 */
export function ShowMore({
  children,
  initial = 6,
  step = 6,
  className = "",
  moreLabel = "Mostrar mais",
}: {
  children: React.ReactNode;
  initial?: number;
  step?: number;
  className?: string;
  moreLabel?: string;
}) {
  const items = React.Children.toArray(children);
  const [visible, setVisible] = useState(initial);
  const remaining = items.length - visible;

  return (
    <>
      <div className={className}>{items.slice(0, visible)}</div>
      {remaining > 0 && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + step)}
            className="btn-secondary min-h-[44px] rounded-md px-5 py-2 text-sm font-semibold"
          >
            {moreLabel} ({remaining} {remaining === 1 ? "restante" : "restantes"})
          </button>
        </div>
      )}
    </>
  );
}
