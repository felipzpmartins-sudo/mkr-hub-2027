import { redirect } from "next/navigation";
import { ArrowRight, KeyRound, Layers3, ShieldCheck } from "lucide-react";
import { auth } from "@/auth";
import { Brand } from "@/components/brand";
import { Core } from "@/components/core";
import { Barcode, HudFrame } from "@/components/hud";
import { LoginForm } from "@/components/login-form";
import { Scene } from "@/components/scene";
export const metadata = { title: "Entrar" };

const phrases = [
  "Conectando ideias",
  "Pessoas",
  "Resultados",
  "Um só acesso",
  "Seu trabalho, conectado",
];

const features = [
  {
    icon: Layers3,
    title: "Acesso único",
    text: "Entre uma vez e abra os sistemas já conectados sem precisar de um novo login.",
  },
  {
    icon: KeyRound,
    title: "Permissões por sistema",
    text: "Cada pessoa vê apenas as ferramentas liberadas pelo administrador.",
  },
  {
    icon: ShieldCheck,
    title: "Sessão protegida",
    text: "Tentativas de acesso limitadas e cada entrada registrada em auditoria.",
  },
];

function Cross() {
  return (
    <svg className="cross" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2v20M2 12h20" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.id) redirect("/");
  return (
    <main id="main-content" className="login-page">
      <section className="login-hero frame" id="sobre">
        <Scene variant="hero" />

        <header className="login-nav-row">
          <a href="#sobre" className="login-brand" aria-label="MKR HUB">
            <Brand />
          </a>
          <nav className="pill-nav" aria-label="Navegação principal">
            <ul>
              <li>
                <a href="#sobre" className="pill-link">
                  Visão
                </a>
              </li>
              <li>
                <a href="#ecossistema" className="pill-link">
                  Ecossistema
                </a>
              </li>
              <li>
                <a href="#acesso" className="pill-link">
                  Acesso
                </a>
              </li>
            </ul>
          </nav>
          <a href="#acesso" className="nav-cta">
            Entrar no HUB <ArrowRight size={14} />
          </a>
        </header>

        <div className="login-hero-body">
          <div className="login-intro">
            <p className="login-kicker">
              <span className="hud-index">[01]</span> WORKSPACE CORPORATIVO
            </p>
            <h2 className="login-tagline">
              Conectando ideias, pessoas e <em className="iris-text">resultados.</em>
            </h2>
            <p className="login-hero-copy">
              Um único lugar para acessar os sistemas que movem o seu trabalho.
            </p>
            <div className="login-ctas">
              <a href="#acesso" className="pill-cta">
                Acessar agora
                <span className="pill-cta-icon">
                  <ArrowRight size={16} />
                </span>
              </a>
              <a href="#ecossistema" className="ghost-cta">
                Conhecer
              </a>
            </div>
          </div>

          <div className="login-visual">
            <Core labels={["MKR/HUB", "Acesso único", "Sessão protegida"]} readout />
          </div>

          <section className="login-access" id="acesso" aria-labelledby="access-title">
            <HudFrame />
            <div className="login-access-heading">
              <span className="secure-chip">
                <ShieldCheck size={14} /> Ambiente seguro
              </span>
              <h2 id="access-title">Entre no seu workspace.</h2>
              <p>Use suas credenciais corporativas para continuar.</p>
            </div>
            <LoginForm />
            <p className="login-support">
              Seu acesso é gerenciado pela empresa. Precisa de ajuda? Fale com seu administrador.
            </p>
          </section>

          <h1 className="wordmark">
            <span className="wordmark-a">MKR</span> <span className="wordmark-b">HUB</span>
          </h1>
        </div>

        <a href="#ecossistema" className="scroll-notch">
          <span className="scroll-mouse" aria-hidden="true" />
          Role para explorar
        </a>
      </section>

      <section className="login-features" id="ecossistema" aria-labelledby="eco-title">
        <div className="features-head">
          <p className="eyebrow">ECOSSISTEMA MKR</p>
          <h2 id="eco-title">
            Tudo o que você precisa, <span className="iris-text">em um só acesso.</span>
          </h2>
        </div>
        <ol className="features-grid">
          {features.map(({ icon: Icon, title, text }, index) => (
            <li className="feature-card" key={title} data-spotlight="">
              <HudFrame />
              <span className="feature-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="feature-icon" aria-hidden="true">
                <Icon size={22} strokeWidth={1.6} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <ul key={copy}>
              {phrases.map((phrase) => (
                <li key={phrase}>
                  {phrase}
                  <Cross />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      <footer className="login-footer">
        <span>© {new Date().getFullYear()} MKR HUB</span>
        <Barcode />
        <span>Um ecossistema conectado para o seu dia.</span>
      </footer>
    </main>
  );
}
