import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Entrar ou Criar Conta",
  description: "Entre com Google ou e-mail para participar da comunidade Vivências Superdotadas.",
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
