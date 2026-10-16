import type { Metadata, Viewport } from "next";
import { Archivo, Geist_Mono, Unbounded } from "next/font/google";
import { PointerFx } from "@/components/pointer-fx";
import "./globals.css";

// Três vozes tipográficas: Unbounded (títulos e wordmark, largo e futurista),
// Archivo (texto corrido) e Geist Mono (rótulos de interface no estilo HUD).
const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});
const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "MKR HUB · Workspace", template: "%s · MKR HUB" },
  description: "Todos os seus sistemas em um só lugar.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#07060f", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${unbounded.variable} ${archivo.variable} ${geistMono.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <a href="#main-content" className="skip-link">
          Pular para o conteúdo
        </a>
        {children}
        <PointerFx />
      </body>
    </html>
  );
}
