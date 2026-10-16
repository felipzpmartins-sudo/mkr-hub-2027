// Peças decorativas de HUD (interface de máquina), todas aria-hidden.

// Colchetes nos quatro cantos do elemento pai (que precisa de position: relative).
export function HudFrame({ className = "" }: { className?: string }) {
  return <span className={`hud-frame ${className}`} aria-hidden="true" />;
}

// Código de barras decorativo com padrão fixo (igual no servidor e no cliente).
const WIDTHS = [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1, 3, 1, 1, 2, 2, 1, 4, 1, 2];
const BARS = WIDTHS.map((width, index) => ({
  width,
  x: WIDTHS.slice(0, index).reduce((sum, w) => sum + w * 2, 0),
}));
const TOTAL = WIDTHS.reduce((sum, w) => sum + w * 2, 0);

export function Barcode({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`barcode ${className}`}
      viewBox={`0 0 ${TOTAL} 20`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {BARS.map((bar) => (
        <rect key={bar.x} x={bar.x} width={bar.width} height="20" fill="currentColor" />
      ))}
    </svg>
  );
}
