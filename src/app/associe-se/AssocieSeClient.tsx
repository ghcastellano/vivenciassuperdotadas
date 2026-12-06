"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { DEFAULT_AVATAR_CONFIG, type AvatarConfig } from "@/lib/avatar";
import { AvatarStudio } from "@/components/AvatarStudio";
import { AvatarDisplay } from "@/components/AvatarDisplay";

export interface InitialMemberProfile {
  isEditingExisting: boolean;
  name: string;
  email: string;
  profile: string;
  cityState: string;
  hasMedicalReport: string;
  manifesto: string;
  showInDirectory?: boolean;
  avatarConfig: AvatarConfig;
  neurodivergences: string[];
}

export function AssocieSeClient({ initial }: { initial: InitialMemberProfile }) {
  const [isEditingExisting] = useState(initial.isEditingExisting);
  const [name, setName] = useState(initial.name);
  const [email, setEmail] = useState(initial.email);
  const [profile, setProfile] = useState(initial.profile || "Pessoa com AH/SD");
  const [cityState, setCityState] = useState(initial.cityState);
  const [hasMedicalReport, setHasMedicalReport] = useState(initial.hasMedicalReport || "nao_informado");
  const [manifesto, setManifesto] = useState(initial.manifesto);
  const [showInDirectory, setShowInDirectory] = useState(Boolean(initial.showInDirectory));
  const [acceptedCode, setAcceptedCode] = useState(initial.isEditingExisting);
  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>(
    initial.avatarConfig || DEFAULT_AVATAR_CONFIG
  );
  const [neurodivergences, setNeurodivergences] = useState<string[]>(
    initial.neurodivergences.length > 0 ? initial.neurodivergences : ["ahsd"]
  );
  const { status: sessionStatus } = useSession();
  // Quem está se associando pela primeira vez percorre 2 etapas (dados → avatar); quem edita vê tudo de uma vez.
  const [step, setStep] = useState<1 | 2>(1);
  const formRef = useRef<HTMLFormElement>(null);
  const showData = isEditingExisting || step === 1;
  const showAvatar = isEditingExisting || step === 2;
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [autoSaveState, setAutoSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (!isEditingExisting) {
      try {
        const draft = localStorage.getItem("vivencias-avatar-draft");
        if (draft) {
          const parsed = JSON.parse(draft);
          if (parsed.avatarConfig) setAvatarConfig((prev) => ({ ...prev, ...parsed.avatarConfig }));
          if (Array.isArray(parsed.neurodivergences) && parsed.neurodivergences.length > 0) {
            setNeurodivergences(parsed.neurodivergences);
          }
        }
      } catch {
        // ignore
      }
    }
  }, [isEditingExisting]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (!isEditingExisting) {
      try {
        localStorage.setItem(
          "vivencias-avatar-draft",
          JSON.stringify({ avatarConfig, neurodivergences })
        );
      } catch {
        // ignore
      }
      return;
    }

    if (!name.trim() || !email.trim()) return;
    setAutoSaveState("saving");
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/memberships", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            profile,
            cityState,
            hasMedicalReport,
            showInDirectory,
            manifesto,
            acceptedCode: true,
            avatarConfig,
            neurodivergences,
          }),
        });
        if (res.ok) {
          const { markRoutesDirty } = await import("@/lib/route-freshness");
          markRoutesDirty(["/comunidade", "/perfil"]);
        }
        setAutoSaveState(res.ok ? "saved" : "error");
      } catch {
        setAutoSaveState("error");
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [avatarConfig, neurodivergences, isEditingExisting, name, email, profile, cityState, hasMedicalReport, showInDirectory, manifesto]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("saving");
    setErrorMsg("");

    const res = await fetch("/api/memberships", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        profile,
        cityState,
        hasMedicalReport,
        showInDirectory,
        manifesto,
        acceptedCode,
        avatarConfig,
        neurodivergences,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStatus("error");
      if (res.status === 401) {
        setErrorMsg("Este e-mail já tem uma conta. Entre nela para continuar — seu avatar fica salvo neste navegador.");
        return;
      }
      setErrorMsg(data.error || "Não foi possível concluir.");
      return;
    }
    setStatus("done");
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 lg:px-12">
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-emerald)" }}>
          <Sparkles className="h-4 w-4" />
          <span>Associação & Identidade Única</span>
        </div>
        <h1 className="font-display text-3xl font-semibold sm:text-4xl">
          {isEditingExisting
            ? "Editar seu Avatar Único & Dados de Associado(a)"
            : "Associe-se ao Vivências Superdotadas e crie seu Avatar Único"}
        </h1>
        <p className="text-base leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          Recebemos pessoas com AH/SD, dupla excepcionalidade, familiares, educadores e aliados neurotípicos. Personalize
          seu avatar marcando suas neurodivergências — ele será sua assinatura nas publicações da comunidade.
        </p>
      </div>

      {status === "done" ? (
        <div
          className="mt-8 rounded-xl border p-8 text-center space-y-5"
          style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--accent-emerald)" }}
        >
          <CheckCircle2 className="mx-auto h-10 w-10" style={{ color: "var(--accent-emerald)" }} />
          <h2 className="font-display text-2xl font-semibold">
            {isEditingExisting ? `Avatar atualizado, ${name}!` : `Boas-vindas à Associação, ${name}!`}
          </h2>
          <div className="flex justify-center">
            <AvatarDisplay config={avatarConfig} neurodivergences={neurodivergences} size={140} />
          </div>
          <p className="mx-auto max-w-xl text-sm" style={{ color: "var(--text-secondary)" }}>
            Seu cadastro e seu Avatar Único foram salvos com sucesso no banco de dados.
          </p>
          <a
            href="https://chat.whatsapp.com/IkD3gldncwsBmvSH1j8N6b"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex min-h-[44px] items-center rounded-md px-6 py-2.5 text-sm font-semibold"
          >
            Entrar no Grupo do WhatsApp
          </a>
        </div>
      ) : (
        <form ref={formRef} onSubmit={handleSubmit} className="mt-8 space-y-8">
          {!isEditingExisting && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ol className="flex items-center gap-2 text-xs font-semibold" aria-label="Etapas da associação">
                {(["Seus dados", "Seu Avatar Único"] as const).map((label, idx) => {
                  const n = (idx + 1) as 1 | 2;
                  const current = step === n;
                  return (
                    <li key={label} className="flex items-center gap-2" aria-current={current ? "step" : undefined}>
                      {idx > 0 && <span className="h-px w-6" style={{ backgroundColor: "var(--border-subtle)" }} />}
                      <span
                        className="font-mono-num flex h-7 w-7 items-center justify-center rounded-full border"
                        style={{
                          borderColor: current || step > n ? "var(--accent-emerald)" : "var(--border-subtle)",
                          backgroundColor: current ? "var(--accent-emerald)" : "transparent",
                          color: current ? "#FAF7F2" : step > n ? "var(--accent-emerald)" : "var(--text-muted)",
                        }}
                      >
                        {step > n ? "✓" : n}
                      </span>
                      <span style={{ color: current ? "var(--text-primary)" : "var(--text-muted)" }}>{label}</span>
                    </li>
                  );
                })}
              </ol>
              {sessionStatus === "unauthenticated" && (
                <Link
                  href="/entrar?callbackUrl=/associe-se"
                  className="inline-flex min-h-[44px] items-center text-sm font-semibold underline"
                  style={{ color: "var(--accent-emerald)" }}
                >
                  Já tenho conta · Entrar
                </Link>
              )}
            </div>
          )}
          {isEditingExisting && autoSaveState !== "idle" && (
            <div className="flex justify-end">
              <span
                role="status"
                className="font-mono-num text-xs font-medium"
                style={{
                  color:
                    autoSaveState === "error"
                      ? "var(--accent-crimson)"
                      : autoSaveState === "saved"
                      ? "var(--accent-emerald)"
                      : "var(--text-muted)",
                }}
              >
                {autoSaveState === "saving"
                  ? "Salvando características automaticamente..."
                  : autoSaveState === "saved"
                  ? "✓ Alterações do avatar salvas automaticamente"
                  : "Não foi possível salvar automaticamente — tente pelo botão abaixo."}
              </span>
            </div>
          )}
          {showAvatar && (
            <AvatarStudio
              config={avatarConfig}
              onChange={setAvatarConfig}
              neurodivergences={neurodivergences}
              onNeuroChange={setNeurodivergences}
              personName={name || "Seu Nome"}
              manifesto={manifesto}
            />
          )}

          <div
            className="space-y-4 rounded-xl border p-6"
            style={{ backgroundColor: "var(--bg-card)", borderColor: "var(--border-subtle)" }}
          >
            <h2 className="font-display text-xl font-semibold">
              {showData ? "Seus dados de associação" : "Últimos detalhes"}
            </h2>
            {errorMsg && (
              <p role="alert" className="text-sm font-semibold" style={{ color: "var(--accent-crimson)" }}>
                {errorMsg}{" "}
                {errorMsg.startsWith("Este e-mail já tem") && (
                  <Link href="/entrar?callbackUrl=/associe-se" className="underline">
                    Entrar agora
                  </Link>
                )}
              </p>
            )}
            {showData && (
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                placeholder="Nome ou como prefere ser chamado(a)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-[44px] rounded-xl border px-3.5 text-sm"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-canvas)" }}
              />
              <input
                required
                type="email"
                placeholder="E-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[44px] rounded-xl border px-3.5 text-sm"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-canvas)" }}
              />
              <select
                value={profile}
                onChange={(e) => setProfile(e.target.value)}
                className="min-h-[44px] rounded-xl border px-3.5 text-sm"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-canvas)" }}
              >
                <option value="Pessoa com AH/SD">Pessoa com AH/SD</option>
                <option value="Pessoa em investigação de AH/SD">Pessoa em investigação de AH/SD</option>
                <option value="Familiar / Responsável">Familiar / Responsável</option>
                <option value="Educador(a) / Pesquisador(a)">Educador(a) / Pesquisador(a)</option>
                <option value="Aliado(a) Neurotípico(a)">Aliado(a) Neurotípico(a)</option>
              </select>
              <input
                placeholder="Cidade / UF (opcional)"
                value={cityState}
                onChange={(e) => setCityState(e.target.value)}
                className="min-h-[44px] rounded-xl border px-3.5 text-sm"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-canvas)" }}
              />
              <label className="block space-y-1 text-xs sm:col-span-2">
                <span className="font-medium" style={{ color: "var(--text-secondary)" }}>
                  Possui laudo médico ou avaliação formal (neuropsicológica/psicológica)?
                </span>
                <select
                  value={hasMedicalReport}
                  onChange={(e) => setHasMedicalReport(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border px-3.5 text-sm"
                  style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-canvas)" }}
                >
                  <option value="sim">Sim, possuo laudo / avaliação formal</option>
                  <option value="em_avaliacao">Estou em processo de avaliação</option>
                  <option value="nao">Não possuo laudo (em investigação ou aliado/neurotípico)</option>
                  <option value="nao_informado">Prefiro não informar</option>
                </select>
              </label>
              <input
                placeholder="Frase curta ou manifesto para seu cartão único (opcional)"
                value={manifesto}
                onChange={(e) => setManifesto(e.target.value)}
                maxLength={200}
                className="min-h-[44px] rounded-xl border px-3.5 text-sm sm:col-span-2"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-canvas)" }}
              />
            </div>
            )}

            {showData && !isEditingExisting && (
              <button
                type="button"
                onClick={() => {
                  if (formRef.current && !formRef.current.reportValidity()) return;
                  setStep(2);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="btn-primary inline-flex min-h-[46px] items-center gap-2 rounded-md px-6 py-3 text-sm font-semibold"
              >
                <span>Continuar para o Avatar</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            {showAvatar && (
            <>
            <label className="flex items-start gap-3 pt-1 text-sm">
              <input
                type="checkbox"
                checked={showInDirectory}
                onChange={(e) => setShowInDirectory(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0"
              />
              <span style={{ color: "var(--text-secondary)" }}>
                Exibir meu <strong>Avatar Único</strong> de forma anônima na amostra da{" "}
                página da Comunidade (seu nome e e-mail nunca são exibidos).
              </span>
            </label>

            <label className="flex items-start gap-3 pt-2 text-sm">
              <input
                type="checkbox"
                required
                checked={acceptedCode}
                onChange={(e) => setAcceptedCode(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0"
              />
              <span style={{ color: "var(--text-secondary)" }}>
                Li e concordo com o <strong>Estatuto Social</strong>, a{" "}
                <Link href="/privacidade" target="_blank" className="underline font-semibold" style={{ color: "var(--accent-emerald)" }}>
                  Política de Privacidade (LGPD)
                </Link>{" "}
                e o <strong>Código de Boa Convivência</strong> (respeito à diversidade, diálogo não exclusivista,
                tolerância zero a assédio e ética na divulgação científica). Minha solicitação passará pela aprovação da
                diretoria.
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-3 pt-1">
            {!isEditingExisting && (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="btn-secondary inline-flex min-h-[46px] items-center gap-2 rounded-md px-5 py-3 text-sm font-semibold"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Voltar aos dados</span>
              </button>
            )}
            <button
              type="submit"
              disabled={status === "saving"}
              className="btn-primary min-h-[46px] rounded-md px-6 py-3 text-sm font-semibold disabled:opacity-60"
            >
              {status === "saving"
                ? "Salvando..."
                : isEditingExisting
                ? "Salvar alterações do meu Avatar"
                : "Enviar Solicitação de Associação"}
            </button>
            </div>
            </>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
