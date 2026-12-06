import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conhecimento · Leis, Teoria e Histórico",
  description: "Legislação e diretrizes do MEC na íntegra, artigos abertos sobre Renzulli, Gagné, Sternberg, Dabrowski e assincronia, e o histórico das políticas de AH/SD no Brasil.",
  alternates: { canonical: "/conhecimento" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
