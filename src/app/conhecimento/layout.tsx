import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conhecimento · Legislação e Diretrizes do MEC",
  description: "Textos oficiais da LDB, diretrizes do MEC e referências sobre Altas Habilidades/Superdotação, na íntegra.",
  alternates: { canonical: "/conhecimento" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
