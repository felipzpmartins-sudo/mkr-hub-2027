"use client";
import { useEffect, useState } from "react";

// Relógio do HUD. O servidor não sabe o fuso de quem acessa, então o horário só
// aparece depois da hidratação (antes disso fica o marcador --:--:--).
const format = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export function LiveClock({ className = "" }: { className?: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const update = () => setNow(format.format(new Date()));
    const first = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);
  return (
    <time className={`live-clock ${className}`} aria-label="Horário local">
      {now ?? "--:--:--"}
    </time>
  );
}
