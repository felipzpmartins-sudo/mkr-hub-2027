import type { CSSProperties } from "react";
import { ArrowDown } from "lucide-react";
import { requireUser } from "@/services/authorization";
import { findWorkspaceSystems } from "@/repositories/systems";
import { Core } from "@/components/core";
import { Decode } from "@/components/decode";
import { HudFrame } from "@/components/hud";
import { LiveClock } from "@/components/live-clock";
import { Scene } from "@/components/scene";
import { SystemCard } from "@/components/system-card";

export const metadata = { title: "Dashboard" };

const pad = (value: number) => String(value).padStart(2, "0");

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const user = await requireUser();
  const { notice } = await searchParams;
  const systems = await findWorkspaceSystems(user.id);
  const online = systems.filter(
    (entry) => entry.system.status === "ONLINE" && entry.system.url,
  ).length;
  const firstName = user.name.trim().split(/\s+/)[0] || "";
  const role = user.hubRole === "ADMIN" ? "Administrador" : user.jobTitle || "Colaborador";

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero frame">
        <Scene variant="hero" />
        <div className="dashboard-hero-top">
          <p className="dashboard-kicker">
            <span className="hud-index">[01]</span> SEU ECOSSISTEMA DE TRABALHO
          </p>
          <div className="hero-telemetry">
            <LiveClock />
            <span className="status-chip">
              <span className="live-dot" /> Sessão protegida
            </span>
          </div>
        </div>

        <div className="dashboard-hero-body">
          <div className="hero-copy">
            <h1 className="greeting" style={{ "--chars": firstName.length + 1 } as CSSProperties}>
              <span className="greeting-lead">Bem-vindo,</span>{" "}
              <span className="greeting-name">
                <Decode text={`${firstName}.`} delay={250} />
              </span>
            </h1>
            <p className="hero-lede">Todos os seus sistemas em um só lugar.</p>
            <a href="#sistemas" className="pill-cta">
              Ver meus sistemas
              <span className="pill-cta-icon">
                <ArrowDown size={16} />
              </span>
            </a>
          </div>

          <div className="hero-visual">
            <Core labels={["Workspace MKR", "Acesso único", "Sessão ativa"]} />
            <div className="hero-stats">
              <div className="stat-card">
                <HudFrame />
                <span className="stat-value">{pad(systems.length)}</span>
                <span className="stat-label">sistemas no HUB</span>
              </div>
              <div className="stat-card">
                <span className="stat-value">{pad(online)}</span>
                <span className="stat-label">online agora</span>
              </div>
              <div className="stat-card stat-card-role">
                <span className="stat-label">Seu perfil</span>
                <span className="stat-role">{role}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="dashboard-section-heading" id="sistemas">
        <div>
          <p className="eyebrow">SISTEMAS DO HUB</p>
          <h2>Seu painel de acesso</h2>
          <p>
            Escolha uma ferramenta. Alguns sistemas podem exigir autorização antes do primeiro
            acesso.
          </p>
        </div>
        <span className="dashboard-count">{pad(systems.length)} disponíveis</span>
      </div>

      {notice === "wallet-requested" && (
        <p className="notice notice-success">
          Solicitação enviada ao administrador do Maker Wallet. Você será liberado após a
          autorização e a criação da sua conta.
        </p>
      )}
      {notice === "wallet-request-pending" && (
        <p className="notice">Sua solicitação para o Maker Wallet já está em análise.</p>
      )}
      {notice === "wallet-linked" && (
        <p className="notice notice-success">
          Sua conta existente do Maker Wallet foi vinculada. Agora você pode acessar o sistema
          diretamente.
        </p>
      )}

      {systems.length ? (
        <div className="systems-grid dashboard-systems-grid">
          {systems.map((entry) => (
            <SystemCard key={entry.system.id} system={entry.system} access={entry.access} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
