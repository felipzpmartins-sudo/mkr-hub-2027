"use client";
import { useEffect, useRef, type CSSProperties } from "react";

// Título que "decodifica": cada letra começa como um glifo de máquina e se revela em
// sequência. A revelação é feita só com CSS (atraso por índice), então funciona sem
// JavaScript e respeita movimento reduzido; o JS apenas troca os glifos enquanto isso.
// As letras reais ocupam o espaço desde o início, então nada se desloca. Leitores de
// tela recebem o texto limpo (.sr-only) e ignoram a camada animada.
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+=/<>[]{}";
const STEP = 32;
const LEAD = 180;

const glyphAt = (seed: number) => GLYPHS[(seed * 7919 + 13) % GLYPHS.length];

export function Decode({ text, delay = 0 }: { text: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const chars = Array.from(text);

  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cells = Array.from(root.querySelectorAll<HTMLElement>("[data-g]"));
    const start = performance.now() + delay;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last > 50) {
        last = now;
        for (const cell of cells) {
          const index = Number(cell.style.getPropertyValue("--i"));
          if (now - start < LEAD + index * STEP) {
            cell.dataset.g = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
      }
      if (now - start < LEAD + cells.length * STEP + 60) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, delay]);

  return (
    <span className="decode" style={{ "--decode-delay": `${delay}ms` } as CSSProperties}>
      <span ref={ref} className="decode-glyphs" aria-hidden="true">
        {chars.map((char, index) =>
          char === " " ? (
            " "
          ) : (
            <span
              key={index}
              className="decode-c"
              data-g={glyphAt(index + text.length)}
              style={{ "--i": index } as CSSProperties}
            >
              {char}
            </span>
          ),
        )}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
