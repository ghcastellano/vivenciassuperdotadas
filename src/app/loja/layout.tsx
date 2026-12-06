import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lojinha",
  description: "Produtos oficiais da Vivências Superdotadas. Toda a renda sustenta a associação, com contas abertas.",
  alternates: { canonical: "/loja" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
