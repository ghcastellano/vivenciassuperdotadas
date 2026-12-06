import React from "react";

/**
 * Marca oficial da Associação Vivências Superdotadas.
 * Serve WebP já no tamanho de exibição (os PNG originais de 500–650 KB ficam só para ícones gerados no build).
 */
export function BrandMark({
  size = 36,
  variant = "emblem",
  priority = false,
  fluid = false,
}: {
  size?: number;
  variant?: "emblem" | "vitral" | "flat";
  priority?: boolean;
  /** Ocupa a largura do contêiner (até `size`), para a marca encolher no celular. */
  fluid?: boolean;
}) {
  const src =
    variant === "vitral"
      ? size <= 80
        ? "/brand/selo-vitral-160.webp"
        : "/brand/selo-vitral-448.webp"
      : variant === "flat"
      ? "/brand/selo-flat-240.webp"
      : "/brand/emblema-puro-96.webp";

  return (
    <img
      src={src}
      alt="Vivências Superdotadas"
      width={size}
      height={size}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      className="shrink-0 rounded-full object-contain select-none"
      style={{ width: fluid ? "100%" : size, maxWidth: fluid ? size : "100%", height: "auto", aspectRatio: "1 / 1" }}
    />
  );
}
