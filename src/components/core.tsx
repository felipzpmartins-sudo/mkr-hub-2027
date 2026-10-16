"use client";
import { useEffect, useRef } from "react";
import { FRAG, VERT } from "@/lib/core-shader";

// Núcleo iridescente em WebGL com HUD orbital. É decorativo (aria-hidden).
// - Reage ao ponteiro (inclina na direção do cursor) e "pulsa" quando a pessoa
//   digita ou clica nele (uEnergy).
// - Qualidade adaptativa: reduz a resolução se a máquina não sustentar ~40 fps.
// - Pausa fora da tela ou com a aba oculta; com movimento reduzido desenha um quadro só.
// - Sem WebGL, fica a esfera em CSS (.core-fallback).
// O canvas é criado dentro do efeito para cada montagem ter um contexto novo
// (o StrictMode monta duas vezes em desenvolvimento).
const MAX_DPR = 1.5;
// Teto de pixels do canvas: mantém o custo estável em telas grandes ou com escala alta.
const PIXEL_BUDGET = 700_000;

const sign = (value: number) => `${value < 0 ? "−" : "+"}${Math.abs(value).toFixed(3)}`;

export function Core({
  className = "",
  labels = [],
  readout = false,
}: {
  className?: string;
  labels?: string[];
  readout?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    if (!wrap || !stage) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = document.createElement("canvas");
    stage.appendChild(canvas);
    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    const fail = () => {
      wrap.dataset.state = "fallback";
      canvas.remove();
    };
    if (!gl) {
      fail();
      return;
    }
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };
    const vertex = compile(gl.VERTEX_SHADER, VERT);
    const fragment = compile(gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      fail();
      return;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      fail();
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uEnergy = gl.getUniformLocation(program, "uEnergy");
    gl.clearColor(0, 0, 0, 0);

    let quality = 1;
    let width = 0;
    let height = 0;
    let time = 4 + Math.random() * 30;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let energy = 0;
    let visible = true;
    let frame = 0;
    let last = performance.now();
    let slow = 0;
    let lastReadout = 0;

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const area = Math.max(1, box.width * box.height);
      const ratio =
        Math.min(window.devicePixelRatio || 1, MAX_DPR, Math.sqrt(PIXEL_BUDGET / area)) * quality;
      const w = Math.max(1, Math.round(box.width * ratio));
      const h = Math.max(1, Math.round(box.height * ratio));
      if (w === width && h === height) return false;
      width = w;
      height = h;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      return true;
    };
    const draw = () => {
      gl.uniform1f(uTime, time);
      gl.uniform2f(uMouse, mouseX, mouseY);
      gl.uniform1f(uEnergy, energy);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      wrap.dataset.state = "live";
    };
    const schedule = () => {
      if (reduced || frame || !visible || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const loop = (now: number) => {
      frame = 0;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      time += dt;
      const follow = Math.min(dt * 3, 1);
      mouseX += (targetX - mouseX) * follow;
      mouseY += (targetY - mouseY) * follow;
      energy = Math.max(0, energy - dt * 0.8);
      if (dt > 0.024) slow += 1;
      else slow = Math.max(0, slow - 1);
      if (slow > 45 && quality > 0.5) {
        quality -= 0.15;
        slow = 0;
        resize();
      }
      draw();
      if (readoutRef.current && now - lastReadout > 120) {
        lastReadout = now;
        readoutRef.current.textContent = `X ${sign(mouseX)} · Y ${sign(-mouseY)}`;
      }
      schedule();
    };

    const onPointer = (event: PointerEvent) => {
      targetX = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth) * 2 - 1));
      targetY = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight) * 2 - 1));
    };
    const pulse = (amount: number) => {
      energy = Math.min(1, energy + amount);
      if (reduced) draw();
    };
    const onInput = () => pulse(0.35);
    const onPress = () => pulse(1);
    const onVisibility = () => schedule();
    const sizeObserver = new ResizeObserver(() => {
      if (resize() && reduced) draw();
    });
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const onLost = (event: Event) => {
      event.preventDefault();
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      wrap.dataset.state = "fallback";
    };

    resize();
    draw();
    sizeObserver.observe(canvas);
    viewObserver.observe(wrap);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("input", onInput);
    document.addEventListener("visibilitychange", onVisibility);
    wrap.addEventListener("pointerdown", onPress);
    canvas.addEventListener("webglcontextlost", onLost);
    schedule();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      viewObserver.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("input", onInput);
      document.removeEventListener("visibilitychange", onVisibility);
      wrap.removeEventListener("pointerdown", onPress);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, []);

  return (
    <div ref={wrapRef} className={`core ${className}`} data-state="loading" aria-hidden="true">
      <div className="core-fallback" />
      <div className="core-stage" ref={stageRef} />
      <svg className="core-hud" viewBox="0 0 400 400" fill="none">
        <circle className="hud-ticks" cx="200" cy="200" r="197" />
        <circle className="hud-dash" cx="200" cy="200" r="184" />
        <path className="hud-arc hud-arc-a" d="M200 30A170 170 0 0 1 347.2 115" />
        <path className="hud-arc hud-arc-b" d="M200 370A170 170 0 0 1 52.8 285" />
        <path className="hud-cross" d="M200 0v14M200 386v14M0 200h14M386 200h14" />
      </svg>
      {labels.map((label, index) => (
        <span key={label} className={`core-label core-label-${index + 1}`}>
          {label}
        </span>
      ))}
      {readout && (
        <span className="core-readout" ref={readoutRef}>
          X +0.000 · Y +0.000
        </span>
      )}
    </div>
  );
}
