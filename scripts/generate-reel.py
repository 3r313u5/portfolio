"""Genera el vídeo maestro del recorrido y su póster con Pillow, DejaVu Sans Mono y FFmpeg.

Cuatro actos de 3,5 s (63 fotogramas a 18 fps) que dibujan lo que el portfolio cuenta:

    01 · ENTRADA WEB          petición → interfaz TypeScript/Next.js → cola idempotente
    02 · CLASIFICADOR         árbol de reglas puras → carril → parada humana (pg-boss)
    03 · MULTI-CLI & PUERTA   fuente única → tres CLIs → worktrees → puerta cruzada
    04 · NUBE SELF-HOSTED     git push → Docker → Coolify + Tailscale + n8n

Cada acto queda completo en su segundo 3,25 (el fotograma «de reposo» que usa la web;
ver `VIDEO_CONFIG` en `src/data/portfolio.ts`).

Contraste: todo texto pasa por `Canvas.label`, que solo admite los colores de
`TEXT_COLORS` y exige una relación >= 4,5:1 contra el fondo sobre el que se rotula.
Los textos aparecen de golpe o tecleados, nunca atenuados por una animación.

Uso:
    python scripts/generate-reel.py                 # reel-story.mp4 + reel-poster.jpg
    python scripts/generate-reel.py --stills DIR    # solo los 4 fotogramas de reposo, en DIR
"""

import math
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


WIDTH, HEIGHT = 1280, 720
FPS = 18
ACT_FRAMES = 63
STILL_SECOND = 3.25
SCALE = 1.5

BACKGROUND = "#131416"
GRID = "#1c1e20"
GRID_MAJOR = "#242628"
PANEL = "#17181b"
PANEL_AMBER = "#241c12"
PANEL_CYAN = "#10202a"
MUTED_LIGHT = "#9d9b92"
BONE = "#ded7c2"
LINE = "#a19b88"
DIM_LINE = "#5b5c53"
AMBER = "#E69538"
DIM_AMBER = "#885d37"
CYAN = "#38BDF8"

# Únicos colores permitidos para texto y relación mínima contra su fondo.
TEXT_COLORS = (BONE, MUTED_LIGHT, AMBER, CYAN)
MIN_CONTRAST = 4.5


def load_fonts(filename):
    return {
        size: ImageFont.truetype(filename, size=round(size * SCALE))
        for size in (13, 14, 15, 16, 22, 28)
    }


FONT = load_fonts("DejaVuSansMono.ttf")
FONT_BOLD = load_fonts("DejaVuSansMono-Bold.ttf")


def luminance(color):
    channels = (int(color[index:index + 2], 16) / 255 for index in (1, 3, 5))
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def contrast(first, second):
    high, low = sorted((luminance(first), luminance(second)), reverse=True)
    return (high + 0.05) / (low + 0.05)


def clamp(value, low=0.0, high=1.0):
    return max(low, min(value, high))


def smooth(value):
    value = clamp(value)
    return value * value * (3 - 2 * value)


def ramp(time, start, end):
    """0 antes de `start`, 1 después de `end`, lineal entre ambos."""
    return clamp((time - start) / (end - start))


def mix(start, end, amount):
    return start + (end - start) * amount


def circle(x, y, radius_x, radius_y=None, start=0, stop=360, steps=48):
    radius_y = radius_x if radius_y is None else radius_y
    angles = (math.radians(mix(start, stop, index / steps)) for index in range(steps + 1))
    return [(x + radius_x * math.cos(angle), y + radius_y * math.sin(angle)) for angle in angles]


def partial(points, amount):
    """Tramo inicial de una polilínea: `amount` (0..1) de su longitud."""
    amount = clamp(amount)
    if amount <= 0 or len(points) < 2:
        return []
    pairs = list(zip(points, points[1:]))
    lengths = [math.dist(a, b) for a, b in pairs]
    remaining = sum(lengths) * amount
    result = [points[0]]
    for (a, b), length in zip(pairs, lengths):
        if remaining >= length:
            result.append(b)
            remaining -= length
            continue
        if length > 0 and remaining > 0:
            ratio = remaining / length
            result.append((mix(a[0], b[0], ratio), mix(a[1], b[1], ratio)))
        break
    return result


class Canvas:
    def __init__(self, image):
        self.draw = ImageDraw.Draw(image)

    # ── Primitivas ──

    def line(self, points, color, width=1):
        if len(points) < 2:
            return
        self.draw.line(
            [(round(x * SCALE), round(y * SCALE)) for x, y in points],
            fill=color,
            width=max(1, round(width * SCALE)),
            joint="curve",
        )

    def polygon(self, points, color):
        self.draw.polygon([(round(x * SCALE), round(y * SCALE)) for x, y in points], fill=color)

    def label(self, x, y, value, color=MUTED_LIGHT, size=14, anchor="lt", bold=False, on=BACKGROUND):
        """Único punto que escribe texto: color de la lista blanca y contraste comprobado."""
        if color not in TEXT_COLORS:
            raise ValueError(f"Color de texto no permitido en «{value}»: {color}")
        if contrast(color, on) < MIN_CONTRAST or (on == BACKGROUND and contrast(color, GRID_MAJOR) < MIN_CONTRAST):
            raise ValueError(f"Contraste insuficiente en «{value}»: {color} sobre {on}")
        font = (FONT_BOLD if bold else FONT)[size]
        self.draw.text((x * SCALE, y * SCALE), value, fill=color, font=font, anchor=anchor)

    def width(self, value, size=14, bold=False):
        return (FONT_BOLD if bold else FONT)[size].getlength(value) / SCALE

    def cross(self, x, y, size, color):
        self.line([(x - size, y), (x + size, y)], color)
        self.line([(x, y - size), (x, y + size)], color)

    # ── Compuestas ──

    def trace(self, points, amount, color, width=1, arrow=False):
        """Polilínea que se dibuja progresivamente; con `arrow`, punta en el extremo."""
        drawn = partial(points, amount)
        if len(drawn) < 2:
            return
        self.line(drawn, color, width)
        if arrow:
            (ax, ay), (bx, by) = drawn[-2], drawn[-1]
            length = math.hypot(bx - ax, by - ay) or 1
            ux, uy = (bx - ax) / length, (by - ay) / length
            self.polygon(
                [
                    (bx, by),
                    (bx - 9 * ux + 4.5 * uy, by - 9 * uy - 4.5 * ux),
                    (bx - 9 * ux - 4.5 * uy, by - 9 * uy + 4.5 * ux),
                ],
                color,
            )

    def dashed(self, points, color, dash=7, gap=5, width=1):
        for a, b in zip(points, points[1:]):
            length = math.dist(a, b)
            if length == 0:
                continue
            position = 0.0
            while position < length:
                end = min(position + dash, length)
                self.line(
                    [
                        (mix(a[0], b[0], position / length), mix(a[1], b[1], position / length)),
                        (mix(a[0], b[0], end / length), mix(a[1], b[1], end / length)),
                    ],
                    color,
                    width,
                )
                position += dash + gap

    def box(self, x1, y1, x2, y2, amount=1.0, edge=LINE, fill=None, width=1, dash=False):
        """Rectángulo cuyo contorno se traza desde la esquina superior izquierda."""
        if amount <= 0:
            return
        corners = [(x1, y1), (x2, y1), (x2, y2), (x1, y2), (x1, y1)]
        if fill:
            self.polygon(corners[:4], fill)
        if dash:
            self.dashed(corners, edge, width=width)
        else:
            self.trace(corners, amount, edge, width)

    def dot(self, x, y, radius, color, fill=True):
        points = circle(x, y, radius, steps=24)
        if fill:
            self.polygon(points, color)
        else:
            self.line(points, color)

    def diamond(self, x, y, radius, color):
        self.polygon([(x, y - radius), (x + radius, y), (x, y + radius), (x - radius, y)], color)

    def check(self, x, y, size, color, width=1.6):
        self.line([(x - size, y), (x - size * 0.3, y + size * 0.7), (x + size, y - size * 0.7)], color, width)


def typed(value, amount, keep=0):
    """Texto tecleado: los caracteres aparecen enteros, con su color definitivo."""
    return value[: keep + round((len(value) - keep) * clamp(amount))]


def heading(canvas, number, title, subtitle):
    canvas.label(112, 107, f"ACTO {number}", AMBER, 14)
    canvas.label(190, 100, title, BONE, 22, bold=True)
    canvas.label(112, 137, subtitle, MUTED_LIGHT, 14)


# ───────────────────────── Fondo común ─────────────────────────


def backdrop():
    image = Image.new("RGB", (int(WIDTH * SCALE), int(HEIGHT * SCALE)), BACKGROUND)
    canvas = Canvas(image)
    for x in range(112, 1192, 24):
        canvas.line([(x, 93), (x, 627)], GRID_MAJOR if (x - 112) % 96 == 0 else GRID)
    for y in range(96, 628, 24):
        canvas.line([(111, y), (1168, y)], GRID_MAJOR if y % 96 == 0 else GRID)
    for x in range(112, 1170, 96):
        for y in range(96, 625, 96):
            canvas.cross(x, y, 3, "#303131")

    for x, y, dx, dy in ((54, 45, 1, 1), (1226, 45, -1, 1), (54, 675, 1, -1), (1226, 675, -1, -1)):
        canvas.line([(x, y + 13 * dy), (x, y), (x + 13 * dx, y)], "#6b685d")

    canvas.cross(91, 67, 4, AMBER)
    canvas.label(105, 58, "S–04", BONE, 16)
    canvas.label(166, 60, "SISTEMA AGÉNTICO · DE LA PETICIÓN A PRODUCCIÓN", MUTED_LIGHT, 14)
    canvas.label(1189, 60, "DIAGRAMA DE FLUJO", MUTED_LIGHT, 14, anchor="rt")
    canvas.line([(86, 85), (1191, 85)], "#343433")
    canvas.line([(86, 638), (1191, 638)], "#343433")
    return image


# ───────────────────────── Acto 01 · Entrada web ─────────────────────────


REQUEST = "añadir filtro por estado"


def act_entrada(canvas, time):
    heading(canvas, "01", "ENTRADA WEB", "PETICIÓN → INTERFAZ → COLA IDEMPOTENTE")
    sent = time >= 1.45
    queued = time >= 2.05
    persisted = time >= 2.5
    retried = time >= 3.0

    # Interfaz web
    canvas.box(120, 190, 600, 560, edge=LINE, fill=PANEL)
    canvas.line([(120, 222), (600, 222)], DIM_LINE)
    for x in (138, 154, 170):
        canvas.dot(x, 206, 4, DIM_LINE)
    canvas.label(196, 198, "NEXT.JS · TYPESCRIPT", MUTED_LIGHT, 13, on=PANEL)

    canvas.box(140, 244, 400, 280, edge=DIM_LINE)
    canvas.line([(154, 256), (330, 256)], DIM_LINE, 2)
    canvas.line([(154, 268), (270, 268)], DIM_LINE, 2)
    canvas.box(320, 296, 580, 332, edge=DIM_LINE)
    canvas.line([(334, 308), (540, 308)], DIM_LINE, 2)
    canvas.line([(334, 320), (470, 320)], DIM_LINE, 2)
    if sent:
        canvas.box(300, 384, 580, 424, edge=AMBER, fill=PANEL_AMBER)
        canvas.label(316, 395, REQUEST, BONE, 14, on=PANEL_AMBER)
    canvas.label(140, 444, "HILO · ESTADO PERSISTENTE", MUTED_LIGHT, 13, on=PANEL)

    canvas.box(140, 482, 580, 536, edge=LINE if sent else AMBER, fill=BACKGROUND)
    prompt = "> " if sent else typed(f"> {REQUEST}", ramp(time, 0.15, 1.25), keep=2)
    canvas.label(156, 500, prompt, BONE, 15)
    if not sent and int(time * 4) % 2 == 0:
        cursor = 158 + canvas.width(prompt, 15)
        canvas.polygon([(cursor, 499), (cursor + 8, 499), (cursor + 8, 519), (cursor, 519)], AMBER)
    ready = time >= 1.25
    button_fill = PANEL_AMBER if ready else PANEL
    canvas.box(496, 492, 570, 526, edge=AMBER if ready else DIM_LINE, fill=button_fill)
    canvas.label(533, 509, "ENVIAR", BONE if ready else MUTED_LIGHT, 13, "mm", on=button_fill)

    # Cola idempotente
    canvas.label(720, 192, "COLA IDEMPOTENTE", BONE, 16, bold=True)
    canvas.box(720, 222, 1150, 372, edge=LINE, fill=PANEL)
    for top in (232, 278, 324):
        canvas.box(730, top, 1140, top + 40, edge=DIM_LINE, dash=True)
    if queued:
        canvas.box(730, 232, 1140, 272, edge=AMBER, fill=PANEL_AMBER)
        canvas.label(746, 243, "01 · CLAVE ÚNICA · EN COLA", BONE, 14, on=PANEL_AMBER)
    if retried:
        canvas.label(746, 290, "REINTENTO · MISMA CLAVE → SIN DUPLICADO", AMBER, 13, on=PANEL)

    route = [(600, 509), (660, 509), (660, 252), (720, 252)]
    canvas.line(route, DIM_LINE)
    canvas.trace(route, smooth(ramp(time, 1.45, 2.05)), AMBER, 1.6, arrow=True)
    if 2.55 <= time < 3.0:
        tip = partial(route, smooth(ramp(time, 2.55, 3.0)))[-1:]
        for x, y in tip:
            canvas.diamond(x, y, 7, CYAN)

    # PostgreSQL
    edge = CYAN if persisted else LINE
    body = [(823, 446), *circle(935, 530, 112, 15, 180, 0, 24), (1047, 446)]
    canvas.polygon(body, PANEL)
    canvas.polygon(circle(935, 446, 112, 15), PANEL)
    canvas.line(circle(935, 446, 112, 15), edge, 1.3)
    canvas.line(circle(935, 530, 112, 15, 0, 180, 24), edge, 1.3)
    canvas.line([(823, 446), (823, 530)], edge, 1.3)
    canvas.line([(1047, 446), (1047, 530)], edge, 1.3)
    canvas.label(935, 496, "POSTGRESQL", BONE, 16, "mm", bold=True, on=PANEL)
    canvas.line([(935, 372), (935, 428)], DIM_LINE)
    canvas.trace([(935, 372), (935, 428)], ramp(time, 2.1, 2.5), AMBER, 1.6, arrow=True)
    canvas.label(952, 392, "ON CONFLICT DO NOTHING", MUTED_LIGHT, 13)
    if persisted:
        canvas.label(935, 562, "PERSISTIDO · SOBREVIVE A RECARGAS", CYAN, 13, "mt")


# ───────────────────────── Acto 02 · Clasificador ─────────────────────────


LANES = (("RESEARCHER", 214), ("WORKER", 302), ("ARQUITECTO", 412), ("LÍNEA ROJA", 500))


def act_clasificador(canvas, time):
    heading(canvas, "02", "CLASIFICADOR", "REGLAS PURAS → CARRIL → PARADA HUMANA")
    root_hit = time >= 1.8
    risk_hit = time >= 2.1
    lane_hit = time >= 2.4
    waiting = time >= 2.75

    # Petición entrante
    canvas.box(112, 338, 226, 382, ramp(time, 0.0, 0.3), AMBER, PANEL_AMBER)
    canvas.label(169, 360, "PETICIÓN", BONE, 14, "mm", on=PANEL_AMBER)
    canvas.trace([(226, 360), (262, 360)], ramp(time, 0.2, 0.45), DIM_LINE, arrow=True)

    # Raíz
    if time >= 0.3:
        fill = PANEL_AMBER if root_hit else PANEL
        canvas.box(262, 322, 462, 398, ramp(time, 0.3, 0.7), AMBER if root_hit else LINE, fill)
        canvas.label(280, 338, typed("REGLAS PURAS", ramp(time, 0.4, 0.8)), BONE, 15, bold=True, on=fill)
        if time >= 0.8:
            canvas.label(280, 366, "TYPESCRIPT", MUTED_LIGHT, 13, on=fill)

    # Criterios
    canvas.trace([(462, 360), (484, 360), (484, 268), (506, 268)], ramp(time, 0.6, 1.0), DIM_LINE)
    canvas.trace([(484, 360), (484, 452), (506, 452)], ramp(time, 0.6, 1.0), DIM_LINE)
    for name, top, hit in (("COMPLEJIDAD", 244, False), ("RIESGO", 428, risk_hit)):
        if time < 0.8:
            continue
        fill = PANEL_AMBER if hit else PANEL
        canvas.box(506, top, 666, top + 48, ramp(time, 0.8, 1.2), AMBER if hit else LINE, fill)
        if time >= 1.2:
            canvas.label(586, top + 24, name, BONE, 14, "mm", on=fill)

    # Carriles
    for (name, y), source in zip(LANES, (268, 268, 452, 452)):
        canvas.trace([(666, source), (690, source), (690, y), (716, y)], ramp(time, 1.0, 1.4), DIM_LINE)
        if time < 1.2:
            continue
        hit = lane_hit and name == "ARQUITECTO"
        fill = PANEL_AMBER if hit else PANEL
        canvas.box(716, y - 22, 876, y + 22, ramp(time, 1.2, 1.6), AMBER if hit else LINE, fill)
        if time >= 1.6:
            canvas.label(796, y, name, BONE, 14, "mm", on=fill)
    if lane_hit:
        canvas.label(716, 442, "CARRIL ASIGNADO", AMBER, 13)

    # Cifras
    if time >= 0.9:
        canvas.label(262, 428, "476 CASOS", AMBER, 22, bold=True)
        canvas.label(262, 460, "BATERÍA REPRODUCIBLE", MUTED_LIGHT, 13)
    if time >= 1.3:
        canvas.label(262, 498, "< 2 MS", BONE, 22, bold=True)
        canvas.label(262, 530, "MISMA ENTRADA, MISMO CARRIL", MUTED_LIGHT, 13)

    # Traza de la decisión
    canvas.trace([(226, 360), (262, 360)], ramp(time, 1.7, 1.8), AMBER, 1.8)
    canvas.trace([(462, 360), (484, 360), (484, 452), (506, 452)], ramp(time, 1.85, 2.1), AMBER, 1.8)
    canvas.trace([(666, 452), (690, 452), (690, 412), (716, 412)], ramp(time, 2.15, 2.4), AMBER, 1.8)
    canvas.trace([(876, 412), (930, 412)], ramp(time, 2.45, 2.7), AMBER, 1.8, arrow=True)

    # Parada humana
    if time >= 1.4:
        fill = PANEL_AMBER if waiting else PANEL
        canvas.box(930, 330, 1168, 494, ramp(time, 1.4, 1.9), AMBER if waiting else DIM_LINE, fill)
        canvas.label(950, 346, "PARADA HUMANA", BONE, 16, bold=True, on=fill)
        if time >= 1.9:
            canvas.label(950, 378, "pg-boss · POSTGRESQL", MUTED_LIGHT, 13, on=fill)
            canvas.label(950, 400, "ESPERA DURADERA", MUTED_LIGHT, 13, on=fill)
        if waiting:
            solid = int(time * 3) % 2 == 0
            for x in (950, 964):
                bar = [(x, 444), (x + 8, 444), (x + 8, 472), (x, 472)]
                if solid:
                    canvas.polygon(bar, AMBER)
                else:
                    canvas.line(bar + bar[:1], AMBER)
            canvas.label(988, 449, "ESPERANDO APROBACIÓN", AMBER, 14, on=fill)


# ───────────────────────── Acto 03 · Multi-CLI & puerta ─────────────────────────


CLIS = (("ANTIGRAVITY", 225), ("CLAUDE CODE", 350), ("CODEX", 475))


def act_multicli(canvas, time):
    heading(canvas, "03", "MULTI-CLI & PUERTA", "FUENTE ÚNICA → 3 CLIS → PUERTA CRUZADA")
    reviewing = time >= 2.6
    passed = time >= 2.95

    # Fuente única
    if time >= 0.3:
        canvas.label(112, 204, "FUENTE ÚNICA", AMBER, 13)
    page = [(112, 230), (262, 230), (300, 268), (300, 470), (112, 470), (112, 230)]
    canvas.polygon(page[:5], PANEL)
    canvas.trace(page, ramp(time, 0.0, 0.5), LINE)
    if time >= 0.5:
        canvas.line([(262, 230), (262, 268), (300, 268)], LINE)
        for index, y in enumerate(range(296, 446, 22)):
            canvas.line([(132, y), (132 + (148, 110, 136, 92, 148, 120, 70)[index], y)], DIM_LINE, 2)
    canvas.label(112, 484, typed("CLI-INSTRUCTIONS.md", ramp(time, 0.2, 0.7)), BONE, 14)

    # Tres CLIs sincronizados
    for index, (name, y) in enumerate(CLIS):
        delay = index * 0.08
        canvas.trace(
            [(300, 350), (340, 350), (340, y), (380, y)],
            ramp(time, 0.5 + delay, 1.0 + delay), AMBER, 1.4, arrow=True,
        )
        if time < 0.6 + delay:
            continue
        canvas.box(380, y - 35, 600, y + 35, ramp(time, 0.6 + delay, 1.1 + delay), LINE, PANEL)
        if time >= 1.1 + delay:
            canvas.label(396, y, ">_", AMBER, 15, "lm", bold=True, on=PANEL)
            canvas.label(430, y, name, BONE, 15, "lm", on=PANEL)
        if time >= 1.2 + delay:
            canvas.check(578, y, 7, CYAN)
    if time >= 1.3:
        canvas.label(380, 540, "> 75 % MENOS CONTEXTO FIJO", AMBER, 14)

    # Worktrees paralelos
    if time >= 1.5:
        canvas.label(636, 166, "WORKTREES PARALELOS", MUTED_LIGHT, 13)
    lanes = ramp(time, 1.4, 2.2)
    for index, (_, y) in enumerate(CLIS):
        canvas.trace([(600, y), (860, y)], lanes, LINE, 1.4)
        for step, x in enumerate((660, 730, 800)):
            if lanes >= (x - 600) / 260:
                canvas.dot(x, y, 5, PANEL)
                canvas.dot(x, y, 5, AMBER if (step + index) % 2 == 0 else LINE, fill=False)
        canvas.trace([(860, y), (900, 350), (940, 350)], ramp(time, 2.2, 2.6), LINE, 1.4, arrow=index == 1)

    # Puerta cruzada
    if time >= 1.9:
        fill = PANEL_CYAN if passed else PANEL
        edge = CYAN if passed else (LINE if reviewing else DIM_LINE)
        canvas.box(940, 255, 1168, 445, ramp(time, 1.9, 2.5), edge, fill)
        canvas.label(958, 272, "PUERTA CRUZADA", BONE, 16, bold=True, on=fill)
        if reviewing:
            canvas.label(958, 306, "PROVEEDOR DISTINTO", MUTED_LIGHT, 13, on=fill)
            canvas.label(958, 328, "SOLO LECTURA", MUTED_LIGHT, 13, on=fill)
        if passed:
            canvas.box(958, 372, 1154, 426, edge=CYAN, fill=PANEL_CYAN, width=1.6)
            canvas.check(990, 399, 9, CYAN, 2.2)
            canvas.label(1016, 399, "PASS", CYAN, 28, "lm", bold=True, on=PANEL_CYAN)


# ───────────────────────── Acto 04 · Nube self-hosted ─────────────────────────


def act_nube(canvas, time):
    heading(canvas, "04", "NUBE SELF-HOSTED", "GIT PUSH → DOCKER → COOLIFY + TAILSCALE")
    public = time >= 2.0
    private = time >= 2.3
    nominal = time >= 3.0

    # Terminal
    canvas.box(112, 196, 392, 286, ramp(time, 0.0, 0.3), LINE, PANEL)
    canvas.line([(112, 220), (392, 220)], DIM_LINE)
    for x in (128, 142, 156):
        canvas.dot(x, 208, 3.5, DIM_LINE)
    command = typed("$ git push origin main", ramp(time, 0.2, 0.8), keep=2)
    canvas.label(128, 242, command, BONE, 15, on=PANEL)
    canvas.trace([(392, 241), (452, 241)], ramp(time, 0.8, 1.05), AMBER, 1.6, arrow=True)

    # Docker multi-etapa
    if time >= 0.7:
        canvas.box(452, 180, 692, 362, ramp(time, 0.7, 1.1), LINE, PANEL)
        canvas.label(468, 193, "DOCKER MULTI-ETAPA", BONE, 14, bold=True, on=PANEL)
        for name, top, start in (("DEPS", 296, 1.1), ("BUILDER", 260, 1.3), ("RUNNER", 224, 1.5)):
            if time < start:
                continue
            final = name == "RUNNER"
            fill = PANEL_AMBER if final else BACKGROUND
            canvas.box(468, top, 676, top + 30, edge=AMBER if final else DIM_LINE, fill=fill)
            canvas.label(482, top + 15, name, BONE if final else MUTED_LIGHT, 13, "lm", on=fill)
        if time >= 1.6:
            canvas.label(468, 336, "ARM64 / x64", AMBER, 14, on=PANEL)

    # Zonas de despliegue
    split = ramp(time, 1.6, 2.0)
    canvas.trace([(692, 268), (730, 268), (730, 234), (770, 234)], split, AMBER, 1.4, arrow=True)
    canvas.trace([(730, 268), (730, 396), (770, 396)], split, AMBER, 1.4, arrow=True)
    if time >= 1.5:
        canvas.box(770, 168, 1168, 300, edge=CYAN if public else DIM_LINE, dash=True)
        canvas.box(770, 330, 1168, 462, edge=AMBER if private else DIM_LINE, dash=True)
    if public:
        canvas.label(788, 181, "ZONA PÚBLICA · HTTPS", BONE, 14)
        canvas.box(788, 214, 1010, 284, edge=CYAN, fill=PANEL_CYAN)
        canvas.label(804, 228, "COOLIFY", BONE, 16, bold=True, on=PANEL_CYAN)
        canvas.label(804, 256, "HTTPS AUTOMÁTICO", MUTED_LIGHT, 13, on=PANEL_CYAN)
        canvas.line(circle(1090, 238, 16, 18, 180, 360, 24), CYAN, 2)
        canvas.box(1066, 238, 1114, 278, edge=CYAN, fill=PANEL_CYAN, width=1.6)
        canvas.dot(1090, 254, 4, CYAN)
        canvas.line([(1090, 254), (1090, 266)], CYAN, 2)
    if private:
        canvas.label(788, 343, "ZONA PRIVADA · ZERO-TRUST", BONE, 14)
        canvas.box(788, 376, 1010, 446, edge=AMBER, fill=PANEL_AMBER)
        canvas.label(804, 390, "TAILSCALE", BONE, 16, bold=True, on=PANEL_AMBER)
        canvas.label(804, 418, "RED MESH PRIVADA", BONE, 13, on=PANEL_AMBER)
        nodes = [(1056, 392), (1124, 392), (1124, 436), (1056, 436)]
        for index, a in enumerate(nodes):
            for b in nodes[index + 1:]:
                canvas.line([a, b], DIM_AMBER)
        for x, y in nodes:
            canvas.dot(x, y, 6, BACKGROUND)
            canvas.dot(x, y, 6, AMBER, fill=False)

    # Flujos n8n
    if time >= 2.3:
        canvas.label(112, 404, "n8n · FLUJOS EN JSON", BONE, 14, bold=True)
        flow = ramp(time, 2.3, 2.9)
        for index, x in enumerate((112, 216, 320, 424)):
            if flow < index / 4:
                continue
            canvas.box(x, 436, x + 64, 484, edge=LINE, fill=PANEL)
            if index == 1:
                canvas.diamond(x + 32, 460, 10, AMBER)
            elif index == 3:
                canvas.check(x + 32, 460, 9, CYAN, 2)
            else:
                canvas.dot(x + 32, 460, 8, AMBER if index == 0 else LINE, fill=index == 0)
            if index:
                canvas.trace([(x - 40, 460), (x, 460)], 1, LINE, arrow=True)
        if time >= 2.9:
            canvas.label(514, 442, "{ }", AMBER, 28, bold=True)
            canvas.label(112, 502, "DETERMINISTA · VERSIONADO EN GIT", MUTED_LIGHT, 13)

    # Señal
    if nominal:
        wave = [
            (800 + 4.5 * index, 540 + math.sin(index * 0.31 + time * 9) * 15
             * math.sin(index / 80 * math.pi) ** 2)
            for index in range(81)
        ]
        canvas.line(wave, AMBER, 1.3)
        canvas.label(1168, 568, "SEÑAL NOMINAL", MUTED_LIGHT, 13, "rt")


ACTS = (
    ("ENTRADA WEB", act_entrada),
    ("CLASIFICADOR", act_clasificador),
    ("MULTI-CLI & PUERTA", act_multicli),
    ("NUBE SELF-HOSTED", act_nube),
)


# ───────────────────────── Fotograma ─────────────────────────


def legend(canvas, act, progress, time):
    x = 89
    for index, (name, _) in enumerate(ACTS):
        current = index == act
        canvas.label(x, 652, f"0{index + 1}", AMBER if current else MUTED_LIGHT, 13)
        canvas.label(x + 26, 652, name, BONE if current else MUTED_LIGHT, 13)
        span = 26 + canvas.width(name, 13)
        if current:
            canvas.line([(x, 672), (x + span, 672)], "#544234")
            canvas.line([(x, 672), (x + max(2, span * progress), 672)], AMBER)
        x += span + 34
    canvas.label(1188, 650, f"{time:05.2f} / 14.00 s", BONE, 16, "rt")


def render(background, frame):
    act, within = divmod(frame, ACT_FRAMES)
    image = background.copy()
    canvas = Canvas(image)
    ACTS[act][1](canvas, within / FPS)
    legend(canvas, act, within / ACT_FRAMES, frame / FPS)
    return image.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)


def write_stills(directory):
    directory.mkdir(parents=True, exist_ok=True)
    background = backdrop()
    for act in range(len(ACTS)):
        frame = act * ACT_FRAMES + round(STILL_SECOND * FPS)
        render(background, frame).save(directory / f"still-{act + 1:02d}.png")


def main():
    if len(sys.argv) == 3 and sys.argv[1] == "--stills":
        write_stills(Path(sys.argv[2]))
        return

    output = Path(__file__).resolve().parents[1] / "public" / "media"
    output.mkdir(parents=True, exist_ok=True)
    reel = output / "reel-story.mp4"
    poster = output / "reel-poster.jpg"
    background = backdrop()
    first_frame = render(background, 0)
    first_frame.save(poster, quality=91, optimize=True, subsampling=0)

    command = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "rawvideo", "-pixel_format", "rgb24", "-video_size", f"{WIDTH}x{HEIGHT}",
        "-framerate", str(FPS), "-i", "-", "-an", "-c:v", "libx264",
        "-vf", "scale=out_color_matrix=bt709", "-pix_fmt", "yuv420p",
        "-preset", "medium", "-tune", "animation",
        "-g", "2", "-keyint_min", "2", "-sc_threshold", "0", "-bf", "0",
        "-b:v", "1450k", "-maxrate", "1530k", "-bufsize", "760k",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-movflags", "+faststart", str(reel),
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        with encoder.stdin:
            encoder.stdin.write(first_frame.tobytes())
            for frame in range(1, ACT_FRAMES * len(ACTS)):
                encoder.stdin.write(render(background, frame).tobytes())
        if encoder.wait():
            raise SystemExit("FFmpeg no pudo codificar el reel.")
    if reel.stat().st_size > 3_000_000:
        raise SystemExit("El reel supera el límite de 3.000.000 bytes.")


if __name__ == "__main__":
    main()
