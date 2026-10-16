// Fundo tecnológico: brilhos violeta, magenta e ciano à deriva, grade técnica com
// marcas de mira, piso em perspectiva (só no herói), varredura de scanner, grão e
// vinheta. Tudo em CSS (ver src/styles/scene.css); --px/--py vêm do PointerFx.
export function Scene({
  variant = "hero",
  fixed = false,
}: {
  variant?: "hero" | "ambient";
  fixed?: boolean;
}) {
  return (
    <div
      className="scene"
      data-variant={variant}
      data-fixed={fixed ? "" : undefined}
      data-parallax=""
      aria-hidden="true"
    >
      <div className="scene-glow scene-glow-a" />
      <div className="scene-glow scene-glow-b" />
      <div className="scene-glow scene-glow-c" />
      <div className="scene-grid" />
      {variant === "hero" && <div className="scene-floor" />}
      <div className="scene-scan" />
      <div className="scene-shade" />
      <div className="scene-grain" />
    </div>
  );
}
