import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = { title: "Página não encontrada", robots: { index: false } };

const SUGGESTIONS = [
  { href: "/conhecimento", label: "Legislação e diretrizes do MEC" },
  { href: "/profissionais", label: "Rede de profissionais" },
  { href: "/comunidade", label: "Comunidade" },
  { href: "/associe-se", label: "Associe-se" },
];

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-20 sm:px-8 sm:py-28">
      <p className="font-mono-num text-sm font-semibold" style={{ color: "var(--accent-crimson)" }}>
        Erro 404
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold leading-tight sm:text-5xl">
        Esta página{" "}
        <em className="italic font-normal" style={{ color: "var(--accent-emerald)" }}>
          não existe
        </em>
        .
      </h1>
      <p className="mt-4 text-base leading-relaxed" style={{ color: "var(--text-secondary)" }}>
        O endereço pode ter mudado ou sido digitado com algum erro. Estes caminhos costumam ajudar:
      </p>

      <ul className="mt-8 border-t" style={{ borderColor: "var(--border-subtle)" }}>
        {SUGGESTIONS.map((s) => (
          <li key={s.href} className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
            <Link href={s.href} className="flex min-h-[52px] items-center justify-between gap-3 text-sm font-semibold hover:underline">
              <span>{s.label}</span>
              <ArrowRight className="h-4 w-4" style={{ color: "var(--accent-emerald)" }} />
            </Link>
          </li>
        ))}
      </ul>

      <Link href="/" className="btn-primary mt-8 inline-flex min-h-[46px] items-center rounded-md px-6 text-sm font-semibold">
        Voltar ao início
      </Link>
    </div>
  );
}
