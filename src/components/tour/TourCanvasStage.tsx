"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowRight } from "lucide-react";
import { FOUR_DOORS, type CanvasSceneId } from "@/data/tour";

interface TourCanvasStageProps {
  sceneId: CanvasSceneId;
  stepIndex: number;
  onNavigateSection?: (sectionId: string) => void;
  compact?: boolean;
}

interface Palette {
  isLight: boolean;
  bg: string;
  grid: string;
  panelFill: string;
  panelBorder: string;
  ink: string;
  muted: string;
  sky: string;
  emerald: string;
  violet: string;
  amber: string;
  rose: string;
  bubbleBg: string;
}

const LOGICAL_W = 960;
const LOGICAL_H = 480;

const DOOR_LAYOUT = [
  { x: 112, y: 122, w: 152, h: 278, accentKey: "sky" as const, bubble: "¿buscas perfil?" },
  { x: 306, y: 122, w: 152, h: 278, accentKey: "emerald" as const, bubble: "sin rodeos" },
  { x: 500, y: 122, w: 152, h: 278, accentKey: "violet" as const, bubble: "pruébalas" },
  { x: 694, y: 122, w: 152, h: 278, accentKey: "amber" as const, bubble: "en 3 clics" },
] as const;

function readPalette(): Palette {
  const isLight =
    typeof document !== "undefined" &&
    document.documentElement.dataset.theme === "light";

  if (isLight) {
    return {
      isLight: true,
      bg: "#f8fafc",
      grid: "rgba(15, 23, 42, 0.06)",
      panelFill: "rgba(255, 255, 255, 0.9)",
      panelBorder: "rgba(15, 23, 42, 0.14)",
      ink: "#0b1220",
      muted: "#475569",
      sky: "#0284c7",
      emerald: "#059669",
      violet: "#7c3aed",
      amber: "#d97706",
      rose: "#e11d48",
      bubbleBg: "#0b1220",
    };
  }

  return {
    isLight: false,
    bg: "#090e1a",
    grid: "rgba(148, 163, 184, 0.08)",
    panelFill: "rgba(15, 23, 42, 0.72)",
    panelBorder: "rgba(148, 163, 184, 0.22)",
    ink: "#f4f7ff",
    muted: "#9aa7c4",
    sky: "#38bdf8",
    emerald: "#34d399",
    violet: "#a78bfa",
    amber: "#fbbf24",
    rose: "#fb7185",
    bubbleBg: "#fbbf24",
  };
}

function withAlpha(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawGrid(ctx: CanvasRenderingContext2D, p: Palette) {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Halo ambiental sutil en el centro superior
  const glow = ctx.createRadialGradient(
    LOGICAL_W * 0.5,
    LOGICAL_H * 0.35,
    20,
    LOGICAL_W * 0.5,
    LOGICAL_H * 0.45,
    460
  );
  glow.addColorStop(0, withAlpha(p.sky, p.isLight ? 0.08 : 0.1));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Rejilla de puntos limpia
  ctx.fillStyle = p.grid;
  for (let gx = 24; gx < LOGICAL_W; gx += 32) {
    for (let gy = 24; gy < LOGICAL_H; gy += 32) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  text: string,
  accent: string,
  p: Palette
) {
  ctx.save();
  ctx.font = '600 13px "JetBrains Mono", ui-monospace, monospace';
  const paddingX = 14;
  const textW = ctx.measureText(text).width;
  const w = Math.max(88, textW + paddingX * 2);
  const h = 30;
  const x = Math.max(18, Math.min(LOGICAL_W - w - 18, cx - w / 2));
  const y = topY - h;

  drawRoundedRect(ctx, x, y, w, h, 15);
  ctx.fillStyle = withAlpha(accent, p.isLight ? 0.14 : 0.2);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // Piquito del bocadillo
  ctx.beginPath();
  ctx.moveTo(cx - 5, y + h);
  ctx.lineTo(cx, y + h + 7);
  ctx.lineTo(cx + 5, y + h);
  ctx.closePath();
  ctx.fillStyle = accent;
  ctx.fill();

  ctx.fillStyle = p.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  p: Palette,
  opts: {
    walkSwing?: number;
    waveArm?: number;
    bubble?: string;
    accent?: string;
  } = {}
) {
  const swing = opts.walkSwing ?? 0;
  const wave = opts.waveArm ?? 0;
  const accent = opts.accent ?? p.amber;

  ctx.save();
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Sombra en el suelo
  ctx.fillStyle = withAlpha(p.ink, 0.15);
  ctx.beginPath();
  ctx.ellipse(x, groundY, 16, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const hipY = groundY - 26;
  const shoulderY = hipY - 28;
  const headY = shoulderY - 16;

  // Piernas con paso animado
  ctx.beginPath();
  ctx.moveTo(x, hipY);
  ctx.lineTo(x - 8 + swing * 9, groundY - 2);
  ctx.moveTo(x, hipY);
  ctx.lineTo(x + 8 - swing * 9, groundY - 2);
  ctx.stroke();

  // Torso
  ctx.beginPath();
  ctx.moveTo(x, hipY);
  ctx.lineTo(x, shoulderY);
  ctx.stroke();

  // Brazos
  ctx.beginPath();
  ctx.moveTo(x, shoulderY + 6);
  ctx.lineTo(x - 14, shoulderY + 20 - swing * 5);
  ctx.moveTo(x, shoulderY + 6);
  ctx.lineTo(x + 16, shoulderY + 14 - wave * 18);
  ctx.stroke();

  // Cabeza
  ctx.fillStyle = p.bg;
  ctx.beginPath();
  ctx.arc(x, headY, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Detalle brillante sutil en ojos
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(x + 4, headY - 1, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  if (opts.bubble) {
    drawSpeechBubble(ctx, x, headY - 22, opts.bubble, accent, p);
  }
}

function drawPacket(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  t: number,
  color: string
) {
  const k = t % 1;
  const px = x1 + (x2 - x1) * k;
  const py = y1 + (y2 - y1) * k;
  ctx.save();
  ctx.fillStyle = withAlpha(color, 0.25);
  ctx.beginPath();
  ctx.arc(px, py, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(px, py, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
  active: boolean,
  p: Palette
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = active ? withAlpha(accent, p.isLight ? 0.14 : 0.16) : p.panelFill;
  ctx.fill();
  ctx.lineWidth = active ? 2.2 : 1.3;
  ctx.strokeStyle = active ? accent : p.panelBorder;
  ctx.stroke();
  ctx.restore();
}

// ───────────────────────── Escenas ─────────────────────────

function renderHola(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  step: number,
  t: number,
  reduced: boolean
) {
  const groundY = 396;
  ctx.strokeStyle = p.panelBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(60, groundY);
  ctx.lineTo(LOGICAL_W - 60, groundY);
  ctx.stroke();

  if (step === 0) {
    const wave = reduced ? 0.6 : Math.sin(t * 4) * 0.5 + 0.5;
    drawCharacter(ctx, 195, groundY, p, {
      waveArm: wave,
      bubble: "¡hola! soy Dani",
      accent: p.sky,
    });

    // Mesa + pantalla viva
    drawCard(ctx, 290, 224, 175, 114, p.sky, true, p);
    ctx.fillStyle = p.sky;
    ctx.font = '700 16px "Space Grotesk", sans-serif';
    ctx.fillText("código en vivo", 314, 260);
    ctx.fillStyle = p.muted;
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText("TypeScript · UI", 314, 286);
    const cursorOn = reduced || Math.floor(t * 2) % 2 === 0;
    if (cursorOn) {
      ctx.fillStyle = p.emerald;
      ctx.fillRect(314, 302, 48, 8);
    }

    // Nodos orbitando
    const nodes = [
      { label: "Web & UI", color: p.sky, y: 120 },
      { label: "Datos reales", color: p.emerald, y: 235 },
      { label: "IA útil", color: p.violet, y: 350 },
    ];
    nodes.forEach((n, idx) => {
      const floatY = reduced ? 0 : Math.sin(t * 2 + idx * 1.4) * 6;
      const ny = n.y + floatY;
      ctx.strokeStyle = withAlpha(n.color, 0.55);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(465, 280);
      ctx.lineTo(630, ny);
      ctx.stroke();
      if (!reduced) drawPacket(ctx, 465, 280, 630, ny, t * 0.45 + idx * 0.3, n.color);

      drawCard(ctx, 630, ny - 32, 220, 64, n.color, true, p);
      ctx.fillStyle = p.ink;
      ctx.font = '700 17px "Space Grotesk", sans-serif';
      ctx.fillText(n.label, 654, ny + 5);
    });
    return;
  }

  if (step === 1) {
    // Caos a la izquierda -> filtro -> líneas limpias a la derecha
    ctx.fillStyle = p.rose;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText("RUIDO Y COMPLEJIDAD", 84, 88);

    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = withAlpha(p.rose, 0.55);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(86, 130 + i * 38);
      for (let x = 86; x <= 390; x += 22) {
        const wobble = reduced
          ? Math.sin(x * 0.08 + i) * 14
          : Math.sin(x * 0.07 + t * 3 + i) * 16;
        ctx.lineTo(x, 130 + i * 38 + wobble);
      }
      ctx.stroke();
    }

    // Filtro vertical brillante
    drawRoundedRect(ctx, 428, 102, 18, 252, 9);
    ctx.fillStyle = p.sky;
    ctx.fill();

    ctx.fillStyle = p.emerald;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText("SIMPLE Y EN PRODUCCIÓN", 498, 88);

    const tracks = [
      { label: "01 · Problema claro", y: 146, color: p.sky },
      { label: "02 · Código limpio y probado", y: 226, color: p.emerald },
      { label: "03 · Vivo en servidor", y: 306, color: p.amber },
    ];
    tracks.forEach((tr, idx) => {
      drawCard(ctx, 496, tr.y - 26, 360, 56, tr.color, true, p);
      ctx.fillStyle = p.ink;
      ctx.font = '700 16px "Space Grotesk", sans-serif';
      ctx.fillText(tr.label, 522, tr.y + 6);
      if (!reduced) {
        drawPacket(ctx, 446, tr.y, 496, tr.y, t * 0.8 + idx * 0.25, tr.color);
      }
    });
    return;
  }

  // Paso 2: botón Play pulsante + personaje señalando
  const pulse = reduced ? 1 : 1 + Math.sin(t * 3.2) * 0.045;
  drawCharacter(ctx, 280, groundY, p, {
    waveArm: 0.9,
    bubble: "3 minutos · sin rodeos",
    accent: p.amber,
  });

  ctx.save();
  ctx.translate(600, 232);
  ctx.scale(pulse, pulse);
  drawCard(ctx, -180, -76, 360, 152, p.sky, true, p);
  ctx.fillStyle = p.sky;
  ctx.beginPath();
  ctx.arc(-84, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.bg;
  ctx.beginPath();
  ctx.moveTo(-94, -14);
  ctx.lineTo(-66, 0);
  ctx.lineTo(-94, 14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = p.ink;
  ctx.font = '700 22px "Space Grotesk", sans-serif';
  ctx.fillText("Pulsa ▶", -28, -8);
  ctx.fillStyle = p.muted;
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText("o elige tu puerta", -28, 22);
  ctx.restore();
}

function renderCuatroPuertas(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  step: number,
  t: number,
  charX: number,
  hoveredDoor: number | null,
  reduced: boolean
) {
  const groundY = 400;

  // Dintel superior luminoso estilo puertas.html
  drawRoundedRect(ctx, 112, 34, 734, 48, 24);
  ctx.fillStyle = withAlpha(p.amber, p.isLight ? 0.1 : 0.12);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = withAlpha(p.amber, 0.7);
  ctx.stroke();

  ctx.fillStyle = p.ink;
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.textAlign = "center";
  ctx.fillText("código · criterio · producto · trato directo", LOGICAL_W / 2, 63);
  ctx.textAlign = "left";

  // Suelo
  ctx.strokeStyle = p.panelBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, groundY);
  ctx.lineTo(LOGICAL_W - 56, groundY);
  ctx.stroke();

  const activeIdx = step >= 1 && step <= 4 ? step - 1 : -1;

  DOOR_LAYOUT.forEach((box, idx) => {
    const door = FOUR_DOORS[idx];
    const accent = p[box.accentKey];
    const isSelected = activeIdx === idx || hoveredDoor === idx;
    const isDim = activeIdx !== -1 && !isSelected;

    ctx.save();
    ctx.globalAlpha = isDim ? 0.45 : 1;

    // Haz de luz bajo la puerta activa
    if (isSelected) {
      const beam = ctx.createLinearGradient(0, box.y + 40, 0, groundY + 18);
      beam.addColorStop(0, withAlpha(accent, 0.18));
      beam.addColorStop(1, withAlpha(accent, 0));
      ctx.fillStyle = beam;
      ctx.fillRect(box.x - 10, box.y + 40, box.w + 20, box.h - 20);
    }

    // Marco de la puerta
    drawRoundedRect(ctx, box.x, box.y, box.w, box.h, 14);
    ctx.fillStyle = withAlpha(accent, isSelected ? 0.16 : 0.05);
    ctx.fill();
    ctx.lineWidth = isSelected ? 2.6 : 1.5;
    ctx.strokeStyle = accent;
    ctx.stroke();

    // Paneles interiores de la puerta
    drawRoundedRect(ctx, box.x + 18, box.y + 52, box.w - 36, 90, 8);
    ctx.strokeStyle = withAlpha(accent, 0.42);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    drawRoundedRect(ctx, box.x + 18, box.y + 158, box.w - 36, 90, 8);
    ctx.stroke();

    // Pomo
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(box.x + box.w - 22, box.y + 150, 5, 0, Math.PI * 2);
    ctx.fill();

    // Medallón superior
    ctx.fillStyle = withAlpha(accent, 0.24);
    ctx.beginPath();
    ctx.arc(box.x + box.w / 2, box.y + 26, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = "center";
    ctx.fillStyle = accent;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(door.number, box.x + box.w / 2, box.y + 31);

    const shortName =
      door.id === "empleo"
        ? "Empleo"
        : door.id === "freelance"
          ? "Freelance"
          : door.id === "productos"
            ? "Productos"
            : "Diagnóstico";

    ctx.fillStyle = p.ink;
    ctx.font = '700 18px "Space Grotesk", sans-serif';
    ctx.fillText(shortName, box.x + box.w / 2, box.y + 102);

    ctx.fillStyle = p.muted;
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText(
      door.id === "empleo"
        ? "Equipo / IA"
        : door.id === "freelance"
          ? "Hitos claros"
          : door.id === "productos"
            ? "Apps en vivo"
            : "3 clics",
      box.x + box.w / 2,
      box.y + 206
    );
    ctx.restore();
  });

  // Personaje caminando hacia la puerta activa
  const targetX = activeIdx === -1 ? 68 : DOOR_LAYOUT[activeIdx].x + 26;
  const dist = Math.abs(targetX - charX);
  const walkSwing = reduced || dist < 3 ? 0 : Math.sin(t * 14);
  const bubble = activeIdx === -1 ? "tú eliges" : DOOR_LAYOUT[activeIdx].bubble;
  const bubbleAccent =
    activeIdx === -1 ? p.amber : p[DOOR_LAYOUT[activeIdx].accentKey];

  drawCharacter(ctx, charX, groundY, p, {
    walkSwing,
    waveArm: activeIdx === -1 ? 0.6 : 0.25,
    bubble,
    accent: bubbleAccent,
  });
}

function renderSimplePrimero(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  step: number,
  t: number,
  reduced: boolean
) {
  if (step === 0) {
    // Arriba: LLM sobrecargado vs abajo: regla primero -> IA donde suma
    drawCard(ctx, 84, 72, 792, 130, p.rose, true, p);
    ctx.fillStyle = p.rose;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText("MODA ACTUAL · USAR IA PARA TODO", 116, 106);
    ctx.fillStyle = p.ink;
    ctx.font = '600 18px "Space Grotesk", sans-serif';
    ctx.fillText("Cada tarea simple pasa por un modelo gigante", 116, 142);
    ctx.fillStyle = p.muted;
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText("más lento · más caro · menos predecible", 116, 172);

    const shake = reduced ? 0 : Math.sin(t * 12) * 3;
    ctx.strokeStyle = p.rose;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(780 + shake, 136, 30, 0, Math.PI * 2);
    ctx.stroke();

    drawCard(ctx, 84, 248, 792, 152, p.emerald, true, p);
    ctx.fillStyle = p.emerald;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText("MI CRITERIO · SIMPLE PRIMERO", 116, 282);
    ctx.fillStyle = p.ink;
    ctx.font = '700 20px "Space Grotesk", sans-serif';
    ctx.fillText("Regla clara para lo fiable → IA solo donde aporta criterio", 116, 322);
    if (!reduced) drawPacket(ctx, 116, 360, 810, 360, t * 0.55, p.emerald);
    return;
  }

  if (step === 1) {
    const blocks = [
      { x: 96, title: "TypeScript", sub: "Contratos estrictos", color: p.sky },
      { x: 368, title: "PostgreSQL", sub: "Datos consistentes", color: p.emerald },
      { x: 640, title: "Docker", sub: "Igual hoy y mañana", color: p.violet },
    ];
    blocks.forEach((b, idx) => {
      const lift = reduced ? 0 : Math.sin(t * 2.2 + idx * 1.1) * 5;
      drawCard(ctx, b.x, 140 + lift, 224, 180, b.color, true, p);
      ctx.fillStyle = b.color;
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText(`0${idx + 1}`, b.x + 24, 178 + lift);
      ctx.fillStyle = p.ink;
      ctx.font = '700 22px "Space Grotesk", sans-serif';
      ctx.fillText(b.title, b.x + 24, 220 + lift);
      ctx.fillStyle = p.muted;
      ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(b.sub, b.x + 24, 256 + lift);
      if (idx < 2 && !reduced) {
        drawPacket(ctx, b.x + 224, 230, b.x + 272, 230, t * 0.9 + idx * 0.4, b.color);
      }
    });
    return;
  }

  // Paso 2: código 100 % tuyo + candado abierto
  drawCharacter(ctx, 230, 384, p, {
    waveArm: 0.7,
    bubble: "cero cajas negras",
    accent: p.emerald,
  });
  drawCard(ctx, 350, 128, 500, 220, p.emerald, true, p);
  ctx.fillStyle = p.emerald;
  ctx.font = '700 13px "JetBrains Mono", monospace';
  ctx.fillText("CONTROL EN TUS MANOS", 390, 174);
  ctx.fillStyle = p.ink;
  ctx.font = '700 26px "Space Grotesk", sans-serif';
  ctx.fillText("Entiendes qué hace y es tuyo", 390, 218);
  ctx.fillStyle = p.muted;
  ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("Código fuente, servidor y datos sin ataduras.", 390, 260);
  ctx.fillText("Sin depender de nadie para evolucionarlo.", 390, 290);
}

function renderEmpleo(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  step: number,
  t: number,
  reduced: boolean
) {
  const stages = [
    { x: 76, label: "Next.js / UI", sub: "React 19 · TS", color: p.sky },
    { x: 292, label: "Backend", sub: "APIs & Reglas", color: p.violet },
    { x: 508, label: "PostgreSQL", sub: "Datos & Caché", color: p.emerald },
    { x: 724, label: "Docker", sub: "Linux · HTTPS", color: p.amber },
  ];

  stages.forEach((s, idx) => {
    const active = step === 0 || (step === 1 && idx <= 2) || step === 2;
    drawCard(ctx, s.x, 120, 168, 126, s.color, active, p);
    ctx.fillStyle = p.ink;
    ctx.font = '700 18px "Space Grotesk", sans-serif';
    ctx.fillText(s.label, s.x + 20, 174);
    ctx.fillStyle = p.muted;
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText(s.sub, s.x + 20, 204);

    if (idx < stages.length - 1) {
      ctx.strokeStyle = withAlpha(s.color, 0.55);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x + 168, 183);
      ctx.lineTo(s.x + 216, 183);
      ctx.stroke();
      if (!reduced) {
        drawPacket(ctx, s.x + 168, 183, s.x + 216, 183, t * 0.9 + idx * 0.25, s.color);
      }
    }
  });

  const badges = [
    { label: "Autonomía punta a punta", ok: step >= 0, color: p.sky },
    { label: "Tests automáticos reales", ok: step >= 1, color: p.emerald },
    { label: "GitHub @3r313u5 · LinkedIn", ok: step >= 2, color: p.amber },
  ];
  badges.forEach((b, idx) => {
    const bx = 76 + idx * 276;
    drawCard(ctx, bx, 298, 256, 84, b.color, b.ok, p);
    ctx.fillStyle = b.color;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText(b.ok ? "✓ VERIFICABLE" : "SIGUIENTE", bx + 20, 330);
    ctx.fillStyle = p.ink;
    ctx.font = '600 15px "Space Grotesk", sans-serif';
    ctx.fillText(b.label, bx + 20, 358);
  });
}

function renderFreelanceServicios(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  step: number,
  t: number,
  reduced: boolean
) {
  const lanes = [
    {
      y: 68,
      tag: "LÍNEA 01",
      title: "Automatización con n8n y APIs",
      desc: "Adiós a copiar datos a mano entre agenda, correo y herramientas",
      color: p.emerald,
    },
    {
      y: 186,
      tag: "LÍNEA 02",
      title: "Herramientas con IA bajo control",
      desc: "Asistentes internos con revisión humana y costes acotados",
      color: p.sky,
    },
    {
      y: 304,
      tag: "LÍNEA 03",
      title: "Aplicaciones web y MVPs a medida",
      desc: "Paneles, portales y productos listos para rodar en tu nube",
      color: p.violet,
    },
  ];

  lanes.forEach((lane, idx) => {
    const isFocused = step === 0 || step === idx + 1;
    ctx.save();
    ctx.globalAlpha = isFocused ? 1 : 0.36;
    drawCard(ctx, 84, lane.y, 792, 98, lane.color, step === idx + 1, p);

    ctx.fillStyle = lane.color;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText(lane.tag, 114, lane.y + 34);

    ctx.fillStyle = p.ink;
    ctx.font = '700 21px "Space Grotesk", sans-serif';
    ctx.fillText(lane.title, 210, lane.y + 36);

    ctx.fillStyle = p.muted;
    ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(lane.desc, 114, lane.y + 68);

    // Icono animado vivo a la derecha de cada carril
    const cx = 810;
    const cy = lane.y + 49;
    ctx.strokeStyle = lane.color;
    ctx.lineWidth = 2.2;
    if (idx === 0) {
      const ang = reduced ? 0 : t * 1.4;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      for (let d = 0; d < 6; d++) {
        ctx.rotate(Math.PI / 3);
        ctx.strokeRect(14, -3, 7, 6);
      }
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (idx === 1) {
      const r = reduced ? 16 : 16 + Math.sin(t * 3) * 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy);
      ctx.lineTo(cx - 1, cy + 6);
      ctx.lineTo(cx + 9, cy - 6);
      ctx.stroke();
    } else {
      ctx.strokeRect(cx - 20, cy - 14, 40, 28);
      ctx.fillStyle = p.emerald;
      ctx.beginPath();
      ctx.arc(cx + 12, cy - 6, reduced ? 3.5 : 3 + Math.sin(t * 4) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });
}

function renderProcesoPagos(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  step: number,
  t: number,
  reduced: boolean
) {
  const milestones = [
    { x: 112, num: "01", title: "Diagnóstico", sub: "Inicial gratuito", bubble: "sin coste" },
    { x: 320, num: "02", title: "Presupuesto", sub: "Cerrado por escrito", bubble: "sin sorpresas" },
    { x: 528, num: "03", title: "Hitos en vivo", sub: "Validas cada entrega", bubble: "tú apruebas" },
    { x: 736, num: "04", title: "Pago por hitos", sub: "Código 100 % tuyo", bubble: "libertad total" },
  ];

  const lineY = 148;
  ctx.strokeStyle = p.panelBorder;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(156, lineY);
  ctx.lineTo(780, lineY);
  ctx.stroke();

  const activeX = milestones[clampStep(step, 4)].x + 44;
  ctx.strokeStyle = p.emerald;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(156, lineY);
  ctx.lineTo(activeX, lineY);
  ctx.stroke();

  milestones.forEach((m, idx) => {
    const active = idx === step;
    const done = idx <= step;
    const color = active ? p.emerald : done ? p.sky : p.muted;

    ctx.fillStyle = p.bg;
    ctx.beginPath();
    ctx.arc(m.x + 44, lineY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = active ? 3 : 1.8;
    ctx.strokeStyle = color;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillText(m.num, m.x + 44, lineY + 5);

    drawCard(ctx, m.x - 42, 198, 172, 114, color, active, p);
    ctx.fillStyle = p.ink;
    ctx.font = '700 17px "Space Grotesk", sans-serif';
    ctx.fillText(m.title, m.x + 44, 244);
    ctx.fillStyle = p.muted;
    ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(m.sub, m.x + 44, 274);
    ctx.textAlign = "left";
  });

  const groundY = 418;
  ctx.strokeStyle = p.panelBorder;
  ctx.beginPath();
  ctx.moveTo(64, groundY);
  ctx.lineTo(LOGICAL_W - 64, groundY);
  ctx.stroke();

  drawCharacter(ctx, activeX, groundY, p, {
    walkSwing: reduced ? 0 : Math.sin(t * 4) * 0.15,
    waveArm: 0.4,
    bubble: milestones[clampStep(step, 4)].bubble,
    accent: p.emerald,
  });
}

function renderProductosVivos(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  step: number,
  t: number,
  reduced: boolean
) {
  const cards = [
    {
      x: 72,
      name: "TimeTuck",
      sub: "Agenda IANA · GCal",
      desc: "Días civiles y horas exactas",
      color: p.emerald,
    },
    {
      x: 368,
      name: "Set2Sweat",
      sub: "Mapa semanal",
      desc: "Series, peso y descanso",
      color: p.sky,
    },
    {
      x: 664,
      name: "TraceLane",
      sub: "Salto de MisioNero",
      desc: "Orquestación multi-CLI segura",
      color: p.violet,
    },
  ];

  cards.forEach((c, idx) => {
    const active = idx === step;
    drawCard(ctx, c.x, 76, 224, 274, c.color, active, p);

    // Visual propio animado arriba de cada tarjeta
    const vx = c.x + 112;
    const vy = 152;
    ctx.strokeStyle = c.color;
    ctx.lineWidth = 2;

    if (idx === 0) {
      // Reloj + calendario
      ctx.beginPath();
      ctx.arc(vx, vy, 34, 0, Math.PI * 2);
      ctx.stroke();
      const ang = reduced ? -0.6 : t * 1.8;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(vx + Math.cos(ang) * 22, vy + Math.sin(ang) * 22);
      ctx.stroke();
    } else if (idx === 1) {
      // Silueta geométrica simple con nodos pulsantes
      ctx.beginPath();
      ctx.arc(vx, vy - 22, 10, 0, Math.PI * 2);
      ctx.moveTo(vx - 22, vy - 2);
      ctx.lineTo(vx + 22, vy - 2);
      ctx.lineTo(vx + 14, vy + 28);
      ctx.lineTo(vx - 14, vy + 28);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.arc(vx, vy + 10, reduced ? 5 : 4 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 2 ramas entrando en un filtro
      ctx.beginPath();
      ctx.moveTo(vx - 40, vy - 22);
      ctx.lineTo(vx, vy);
      ctx.moveTo(vx - 40, vy + 22);
      ctx.lineTo(vx, vy);
      ctx.lineTo(vx + 42, vy);
      ctx.stroke();
      if (!reduced) {
        drawPacket(ctx, vx - 40, vy - 22, vx, vy, t * 0.7, c.color);
        drawPacket(ctx, vx, vy, vx + 42, vy, t * 0.7 + 0.5, p.amber);
      }
    }

    ctx.textAlign = "center";
    ctx.fillStyle = p.ink;
    ctx.font = '700 22px "Space Grotesk", sans-serif';
    ctx.fillText(c.name, vx, 248);

    ctx.fillStyle = c.color;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText(c.sub, vx, 276);

    ctx.fillStyle = p.muted;
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(c.desc, vx, 306);
    ctx.textAlign = "left";
  });

  // Base infra común sutil
  drawCard(ctx, 72, 376, 816, 58, p.sky, false, p);
  ctx.textAlign = "center";
  ctx.fillStyle = p.muted;
  ctx.font = '500 13px "JetBrains Mono", monospace';
  ctx.fillText("Desplegados sobre infraestructura propia Linux · Docker · HTTPS", LOGICAL_W / 2, 410);
  ctx.textAlign = "left";
}

function renderCierre(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  step: number,
  t: number,
  reduced: boolean
) {
  const groundY = 396;
  ctx.strokeStyle = p.panelBorder;
  ctx.beginPath();
  ctx.moveTo(64, groundY);
  ctx.lineTo(LOGICAL_W - 64, groundY);
  ctx.stroke();

  drawCharacter(ctx, 210, groundY, p, {
    waveArm: reduced ? 0.5 : Math.sin(t * 3) * 0.35 + 0.5,
    bubble: step === 0 ? "tú eliges el canal" : "¡hablemos!",
    accent: p.sky,
  });

  const signs = [
    { y: 108, title: "LinkedIn · /in/dm-martin", sub: "Entrevistas y diagnóstico gratuito", color: p.sky },
    { y: 214, title: "GitHub · @3r313u5", sub: "Código abierto, pruebas y arquitectura", color: p.emerald },
    { y: 320, title: "Diagnóstico en 3 clics", sub: "Mensaje preparado al instante", color: p.amber },
  ];

  signs.forEach((s, idx) => {
    const active = (step === 0 && idx <= 1) || step === 1;
    drawCard(ctx, 370, s.y - 34, 480, 74, s.color, active, p);
    ctx.fillStyle = p.ink;
    ctx.font = '700 18px "Space Grotesk", sans-serif';
    ctx.fillText(s.title, 400, s.y - 2);
    ctx.fillStyle = p.muted;
    ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(s.sub, 400, s.y + 22);
    if (!reduced) drawPacket(ctx, 265, 290, 370, s.y, t * 0.4 + idx * 0.25, s.color);
  });
}

function clampStep(step: number, max: number) {
  return Math.max(0, Math.min(step, max - 1));
}

export function TourCanvasStage({
  sceneId,
  stepIndex,
  onNavigateSection,
  compact = false,
}: TourCanvasStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const redrawStaticFrame = useRef<(() => void) | null>(null);
  const [hoveredDoor, setHoveredDoor] = useState<number | null>(null);

  const stateRef = useRef({
    sceneId,
    stepIndex,
    hoveredDoor,
    charX: 68,
  });

  useEffect(() => {
    stateRef.current.sceneId = sceneId;
    stateRef.current.stepIndex = stepIndex;
    redrawStaticFrame.current?.();
  }, [sceneId, stepIndex]);

  useEffect(() => {
    stateRef.current.hoveredDoor = hoveredDoor;
  }, [hoveredDoor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let palette = readPalette();
    let reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    const startMs = performance.now();

    const updateSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    };

    const drawFrame = (nowMs: number) => {
      const { sceneId: curScene, stepIndex: curStep, hoveredDoor: curHover } =
        stateRef.current;

      const t = (nowMs - startMs) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      if (w > 0 && h > 0) {
        ctx.save();
        ctx.setTransform(w / LOGICAL_W, 0, 0, h / LOGICAL_H, 0, 0);

        // Interpolación suave del personaje en cuatro-puertas
        if (curScene === "cuatro-puertas") {
          const activeDoor = curStep >= 1 && curStep <= 4 ? curStep - 1 : -1;
          const targetX =
            activeDoor === -1 ? 68 : DOOR_LAYOUT[activeDoor].x + 26;
          if (reduced) {
            stateRef.current.charX = targetX;
          } else {
            stateRef.current.charX += (targetX - stateRef.current.charX) * 0.12;
          }
        }

        drawGrid(ctx, palette);

        if (curScene === "hola") renderHola(ctx, palette, curStep, t, reduced);
        else if (curScene === "cuatro-puertas")
          renderCuatroPuertas(
            ctx,
            palette,
            curStep,
            t,
            stateRef.current.charX,
            curHover,
            reduced
          );
        else if (curScene === "simple-primero")
          renderSimplePrimero(ctx, palette, curStep, t, reduced);
        else if (curScene === "empleo") renderEmpleo(ctx, palette, curStep, t, reduced);
        else if (curScene === "freelance-servicios")
          renderFreelanceServicios(ctx, palette, curStep, t, reduced);
        else if (curScene === "proceso-pagos")
          renderProcesoPagos(ctx, palette, curStep, t, reduced);
        else if (curScene === "productos-vivos")
          renderProductosVivos(ctx, palette, curStep, t, reduced);
        else if (curScene === "cierre") renderCierre(ctx, palette, curStep, t, reduced);

        ctx.restore();
      }

      if (!reduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    // Con movimiento reducido no hay un siguiente fotograma que refleje el nuevo paso.
    redrawStaticFrame.current = () => {
      if (reduced) drawFrame(performance.now());
    };

    const refreshPaletteAndRedraw = () => {
      palette = readPalette();
      reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) drawFrame(performance.now());
    };

    updateSize();
    const ro = new ResizeObserver(() => {
      updateSize();
      if (reduced) drawFrame(performance.now());
    });
    ro.observe(canvas);

    window.addEventListener("portfolio:theme", refreshPaletteAndRedraw);
    const mo = new MutationObserver(refreshPaletteAndRedraw);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      redrawStaticFrame.current = null;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("portfolio:theme", refreshPaletteAndRedraw);
      mo.disconnect();
    };
  }, []);

  const hitTestDoor = (event: MouseEvent<HTMLCanvasElement>): number | null => {
    if (sceneId !== "cuatro-puertas" || !canvasRef.current) return null;
    const rect = canvasRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const lx = ((event.clientX - rect.left) / rect.width) * LOGICAL_W;
    const ly = ((event.clientY - rect.top) / rect.height) * LOGICAL_H;

    const found = DOOR_LAYOUT.findIndex(
      (b) => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h
    );
    return found >= 0 ? found : null;
  };

  const handleCanvasClick = (event: MouseEvent<HTMLCanvasElement>) => {
    const idx = hitTestDoor(event);
    if (idx !== null && FOUR_DOORS[idx]) {
      onNavigateSection?.(FOUR_DOORS[idx].tourSectionId);
    }
  };

  const handleCanvasMove = (event: MouseEvent<HTMLCanvasElement>) => {
    if (sceneId !== "cuatro-puertas") {
      if (hoveredDoor !== null) setHoveredDoor(null);
      return;
    }
    const idx = hitTestDoor(event);
    if (idx !== hoveredDoor) setHoveredDoor(idx);
  };

  const activeDoorIdx =
    sceneId === "cuatro-puertas" && stepIndex >= 1 && stepIndex <= 4
      ? stepIndex - 1
      : -1;

  return (
    <div className="space-y-3">
      <div
        className="mx-auto overflow-hidden rounded-2xl border border-white/10"
        style={
          compact
            ? { maxWidth: "100%" }
            : { maxWidth: "min(100%, 880px, max(440px, calc((100svh - 28rem) * 2)))" }
        }
      >
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          onMouseMove={handleCanvasMove}
          onMouseLeave={() => setHoveredDoor(null)}
          aria-label={`Escena animada: ${sceneId}`}
          className={`block aspect-[2/1] w-full ${
            hoveredDoor !== null ? "cursor-pointer" : ""
          }`}
        />
      </div>

      {sceneId === "cuatro-puertas" && (
        <div className="grid grid-cols-2 gap-2 wrap-anywhere sm:grid-cols-4">
          {FOUR_DOORS.map((door, idx) => {
            const focused = activeDoorIdx === idx || hoveredDoor === idx;
            return (
              <button
                key={door.id}
                type="button"
                onClick={() => onNavigateSection?.(door.tourSectionId)}
                onMouseEnter={() => setHoveredDoor(idx)}
                onMouseLeave={() => setHoveredDoor(null)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all ${
                  focused
                    ? "border-sky-400/60 bg-sky-400/15 text-white shadow-sm"
                    : "border-white/10 bg-white/[0.03] text-slate-200 hover:border-white/25 hover:bg-white/[0.07]"
                }`}
              >
                <span>
                  {door.number} · {door.title}
                </span>
                <ArrowRight aria-hidden className="h-3.5 w-3.5 shrink-0" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
