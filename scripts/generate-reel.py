"""Generate the reel and its first-frame poster with Pillow, DejaVu Sans Mono and FFmpeg."""

import math
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


WIDTH, HEIGHT = 1280, 720
FPS = 18
ACT_FRAMES = 63
SCALE = 1.5
FONT = {
    size: ImageFont.truetype("DejaVuSansMono.ttf", size=round(size * SCALE))
    for size in (10, 12, 14)
}

BACKGROUND = "#131416"
GRID = "#1c1e20"
GRID_MAJOR = "#242628"
MUTED = "#666764"
MUTED_LIGHT = "#8b8980"
BONE = "#ded7c2"
LINE = "#a19b88"
DIM_LINE = "#5b5c53"
AMBER = "#E69538"
DIM_AMBER = "#885d37"


def smooth(value):
    value = max(0, min(value, 1))
    return value * value * (3 - 2 * value)


def mix(start, end, amount):
    return start + (end - start) * amount


def tint(start, end, amount):
    return tuple(
        round(mix(int(start[index:index + 2], 16), int(end[index:index + 2], 16), amount))
        for index in (1, 3, 5)
    )


def rectangle(x1, y1, x2, y2, chamfer=0):
    if not chamfer:
        return [(x1, y1), (x2, y1), (x2, y2), (x1, y2)]
    return [
        (x1 + chamfer, y1), (x2 - chamfer, y1), (x2, y1 + chamfer), (x2, y2 - chamfer),
        (x2 - chamfer, y2), (x1 + chamfer, y2), (x1, y2 - chamfer), (x1, y1 + chamfer),
    ]


def circle(x, y, radius, start=0, stop=360, steps=48):
    angles = (math.radians(mix(start, stop, index / steps)) for index in range(steps + 1))
    return [(x + radius * math.cos(angle), y + radius * math.sin(angle)) for angle in angles]


class Canvas:
    def __init__(self, image):
        self.draw = ImageDraw.Draw(image)

    def line(self, points, color, width=1):
        self.draw.line(
            [(round(x * SCALE), round(y * SCALE)) for x, y in points],
            fill=color,
            width=max(1, round(width * SCALE)),
            joint="curve",
        )

    def polygon(self, points, color):
        self.draw.polygon([(round(x * SCALE), round(y * SCALE)) for x, y in points], fill=color)

    def label(self, x, y, value, color=MUTED_LIGHT, size=12, anchor="lt"):
        self.draw.text((x * SCALE, y * SCALE), value, fill=color, font=FONT[size], anchor=anchor)

    def cross(self, x, y, size, color):
        self.line([(x - size, y), (x + size, y)], color)
        self.line([(x, y - size), (x, y + size)], color)


class Module:
    def __init__(self, canvas, angle, elevation):
        self.canvas = canvas
        self.cos = math.cos(angle)
        self.sin = math.sin(angle)
        self.elevation = elevation

    def project(self, x, y, z):
        return (
            642 + 2.55 * (self.cos * x - self.sin * y),
            422 + 2.55 * (0.53 * (self.sin * x + self.cos * y) - 0.96 * z) + self.elevation,
        )

    def line(self, points, z, color, width=1, closed=False):
        projected = [self.project(x, y, z) for x, y in points]
        self.canvas.line(projected + projected[:1] if closed else projected, color, width)

    def face(self, points, z, fill, edge=None, width=1):
        self.canvas.polygon([self.project(x, y, z) for x, y in points], fill)
        if edge:
            self.line(points, z, edge, width, closed=True)

    def slab(self, points, z, depth, top, light_side, dark_side, edge=LINE):
        for index, (x, y) in enumerate(points):
            nx, ny = points[(index + 1) % len(points)]
            dx, dy = nx - x, ny - y
            if dy * self.sin - dx * self.cos <= 0:
                continue
            side = [self.project(*vertex) for vertex in (
                (x, y, z), (nx, ny, z), (nx, ny, z - depth), (x, y, z - depth),
            )]
            self.canvas.polygon(side, light_side if abs(dy) > abs(dx) else dark_side)
            self.canvas.line(side[1:] + side[:1], DIM_LINE)
        self.face(points, z, top, edge, 1.3)

    def ring(self, x, y, z, radius, color, fill=None, width=1):
        points = circle(x, y, radius)
        if fill:
            self.face(points, z, fill, color, width)
        else:
            self.line(points, z, color, width)

    def bolt(self, x, y, z, radius, edge=LINE):
        self.ring(x, y, z, radius + 1.8, DIM_LINE)
        self.ring(x, y, z, radius, edge, "#1a1b1b")
        self.ring(x, y, z, radius * 0.47, DIM_LINE)
        self.line([(x - radius * 0.51, y), (x + radius * 0.51, y)], z, edge)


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
    canvas.label(105, 61, "M–04", BONE, 14)
    canvas.label(162, 63, "MÓDULO ELECTROMECÁNICO")
    canvas.label(1189, 62, "VISTA AXONOMÉTRICA", MUTED_LIGHT, anchor="rt")
    canvas.line([(86, 85), (1191, 85)], "#343433")
    canvas.line([(86, 638), (1191, 638)], "#343433")
    return image


def draw_base(module, z, signal):
    plate = rectangle(-76, -76, 76, 76, 8)
    module.slab(plate, z, 9, "#3b3a34", "#35332e", "#292926", BONE)
    module.face(rectangle(-68, -68, 68, 68, 7), z, "#2c2d29", DIM_LINE)
    module.line(rectangle(-64, -64, 64, 64, 11), z, tint(DIM_LINE, AMBER, signal), closed=True)
    module.line(rectangle(-55, -55, 55, 55, 13), z, DIM_LINE, closed=True)
    for x in (-62, 62):
        for y in (-62, 62):
            module.bolt(x, y, z, 4.7)
    for start in range(-48, 47, 8):
        for sign in (-1, 1):
            module.line([(start, 58 * sign), (start + 5, 58 * sign)], z, LINE)
    module.ring(0, 0, z, 39, DIM_LINE)
    module.ring(0, 0, z, 29, LINE, "#262723")
    module.ring(0, 0, z, 18, DIM_LINE)
    module.line([(-44, 0), (44, 0)], z, DIM_LINE)
    module.line([(0, -44), (0, 44)], z, DIM_LINE)

    for x in range(-64, 64, 5):
        module.canvas.line([module.project(x, 76, z - 2), module.project(x + 2, 76, z - 6)], "#59564a")
    module.canvas.line([module.project(76, -57, z - 4), module.project(76, 58, z - 4)], DIM_LINE)


def draw_housing(module, z, signal):
    module.slab(rectangle(-68, -68, 68, 68, 7), z, 16, "#4a463d", "#424039", "#302e29")
    module.face(rectangle(-56, -56, 56, 56, 8), z, "#262622", "#726958")
    module.line(rectangle(-61, -61, 61, 61, 9), z, LINE, closed=True)
    module.face(rectangle(-44, -44, 44, 44, 12), z, "#1c1d1b", DIM_LINE)
    for x, y in ((-48, -48), (-48, 48), (48, -48), (48, 48)):
        module.bolt(x, y, z, 5)

    module.ring(0, 0, z, 34, tint(LINE, AMBER, signal), "#39362d", 1.6)
    module.ring(0, 0, z, 28, DIM_AMBER, width=1.5)
    module.ring(0, 0, z, 22, LINE, "#181a19")
    module.ring(0, 0, z, 16, DIM_LINE)
    for angle in range(0, 360, 20):
        rad = math.radians(angle)
        module.line(
            [(r * math.cos(rad), r * math.sin(rad)) for r in (25, 30)],
            z,
            AMBER if angle % 60 == 0 else DIM_LINE,
        )
    for x in range(-52, 48, 12):
        front = [(x, 68, z - 4), (x + 6, 68, z - 4), (x + 6, 68, z - 11), (x, 68, z - 11)]
        module.canvas.polygon([module.project(*point) for point in front], "#1c1c19")
        module.canvas.line([module.project(*point) for point in front[:2]], "#686050")
    for y in (-34, -22, -10, 2, 14, 26, 38):
        module.canvas.line([module.project(68, y, z - 4), module.project(68, y, z - 12)], DIM_LINE)


def chip(module, x, y, z, width, depth, focus):
    module.slab(
        rectangle(x - width, y - depth, x + width, y + depth, 1),
        z + 2.7, 2.7, "#5b5343", "#373228", "#2f2c23", tint(LINE, AMBER, focus),
    )
    module.line(rectangle(x - width + 3, y - depth + 3, x + width - 3, y + depth - 3, 1),
                z + 2.7, "#857253", closed=True)
    module.ring(x - width + 5, y - depth + 5, z + 2.7, 1.25, AMBER, AMBER)
    for pin in range(-int(width) + 2, int(width), 3):
        for sign in (-1, 1):
            module.line([(x + pin, y + sign * depth), (x + pin, y + sign * (depth + 4))], z, LINE)


def draw_control(module, z, phase):
    module.slab(rectangle(-66, -66, 66, 66, 6), z, 4, "#3c4036", "#3b392e", "#302e26", BONE)
    module.line(rectangle(-61, -61, 61, 61, 8), z, "#73735b", closed=True)
    module.line(rectangle(-57, -57, 57, 57, 8), z, "#686b52", closed=True)
    for x in (-53, 53):
        for y in (-53, 53):
            module.bolt(x, y, z, 3.2, "#837961")

    for index in range(12):
        spread = index * 2.25
        left_traces = [
            (-53, -37 + spread), (-36 + spread * 0.27, -37 + spread),
            (-26 + spread * 0.27, -27 + spread), (-9, -27 + spread),
        ]
        right_traces = [
            (53, 36 - spread), (35 - spread * 0.22, 36 - spread),
            (25 - spread * 0.22, 26 - spread), (8, 26 - spread),
        ]
        for trace in (left_traces, right_traces):
            focus = phase * (0.6 + 0.4 * math.sin(index * 0.77) ** 2)
            module.line(trace, z, tint("#8d7048", "#f0ac62", focus))
            module.ring(*trace[0], z, 0.8, DIM_AMBER, AMBER if focus > 0.45 else "#434132")

    for index in range(8):
        offset = index * 3.15
        module.line(
            [(-39 + offset, 53), (-39 + offset, 38), (-29 + offset, 28), (-29 + offset, 11)],
            z, tint("#7e6748", AMBER, phase),
        )
        module.ring(-39 + offset, 53, z, 0.85, LINE)
        module.line(
            [(33 - offset, -53), (33 - offset, -36), (40 - offset, -29), (40 - offset, -16)],
            z, "#8a7452",
        )
    chip(module, 0, 0, z, 15, 15, phase)
    chip(module, -33, 30, z, 9, 6, phase * 0.6)
    chip(module, 33, -30, z, 9, 6, phase * 0.6)

    for x in range(13, 51, 4):
        module.face(rectangle(x, 47, x + 1.6, 54), z, "#c2a778")
    for x in range(-48, -20, 4):
        module.face(rectangle(x, -55, x + 1.8, -49), z, "#ab926e")


def draw_cooling(module, z, heat):
    module.slab(rectangle(-65, -65, 65, 65, 7), z, 7, "#5c584c", "#51493d", "#3b382e", BONE)
    module.line(rectangle(-60, -60, 60, 60, 6), z, "#9d927c", closed=True)
    module.face(rectangle(-53, -49, 53, 49, 4), z, "#33312a", "#837c69")
    for x in (-55, 55):
        for y in (-51, 51):
            module.bolt(x, y, z, 4)
    for number, y in enumerate(range(-48, 49, 12)):
        height = 8.5 if number in (0, 8) else 12
        highlights = max(0, 1 - abs(number - (heat * 11 - 1)) / 1.9) if heat else 0
        module.slab(
            rectangle(-48, y - 2.1, 48, y + 2.1, 1.6), z + height, height,
            "#746c59", "#615747", "#494337", tint(BONE, "#ffb563", highlights),
        )
        module.line([(-43, y + 1.1), (43, y + 1.1)], z + height, "#9c917a", 0.8)
        for x in (27, 30, 33, 36):
            module.line([(x, y - 0.8), (x + 1.5, y + 0.9)], z + height, "#a89a7e", 0.6)
    for x in range(-42, 44, 4):
        module.line([(x, 57), (x + 1.5, 61)], z, "#9d8e6f", 0.7)
    module.line([(-27, 63), (27, 63)], z, "#c1ad8a", 0.7)


def draw_guides(canvas, module, z_levels, expansion, signal, time):
    floor = -10
    for radius in (74, 87, 101, 115):
        module.line(circle(0, 0, radius, 0, 360, 96), floor, "#343533")
    for start in range(0, 360, 15):
        rad = math.radians(start)
        module.line([(r * math.cos(rad), r * math.sin(rad)) for r in (109, 112)], floor, "#47473f")
    for points in ([(-115, 0), (115, 0)], [(0, -115), (0, 115)]):
        module.line(points, floor, "#43443e")
    for x in (-67, 67):
        for y in (-67, 67):
            bottom = module.project(x, y, floor)
            tx, ty = module.project(x, y, z_levels[-1] + 21)
            top = (tx, max(101, ty))
            for step in range(0, 44, 2):
                points = [
                    (mix(bottom[0], top[0], index / 44), mix(bottom[1], top[1], index / 44))
                    for index in (step, step + 1)
                ]
                canvas.line(points, tint("#2e302d", "#6a5942", expansion))
            canvas.cross(*top, 4, tint("#3a3b33", "#8e734e", expansion))
    if signal > 0:
        for index, radius in enumerate((75, 88, 102, 114)):
            start = time * 107 + 112 + index * 37
            color = tint("#353631", AMBER, signal * (1 - 0.16 * index))
            for angle in (start, start + 180):
                module.line(circle(0, 0, radius, angle, angle + 50, 26), floor, color, 1.4)


def draw_annotation(canvas, module, spec, strength):
    number, title, x, y, z, side = spec
    text_color = tint("#17181a", MUTED_LIGHT, strength)
    edge = tint("#1b1c1e", "#797164", strength)
    highlight = tint("#191a1b", AMBER, strength)
    ax, ay = module.project(x, y, z)
    end = 247 if side < 0 else 1038
    elbow = ax + side * 32
    ey = ay - 20
    canvas.line([(ax, ay), (elbow, ey), (end, ey)], edge)
    canvas.cross(ax, ay, 2, highlight)
    canvas.line([(end, ey - 3), (end, ey + 3)], highlight)
    if side < 0:
        canvas.label(end - 10, ey - 13, number, highlight, 10, "rt")
        canvas.label(end - 10, ey + 4, title, text_color, 12, "rt")
    else:
        canvas.label(end + 10, ey - 13, number, highlight, 10)
        canvas.label(end + 10, ey + 4, title, text_color, 12)


def render(background, frame):
    t = frame / FPS
    act, within = divmod(frame, ACT_FRAMES)
    progress = within / ACT_FRAMES
    opening = smooth(t / 2.7)
    closing = smooth((t - 7) / 3.3)
    expansion = mix(mix(0.82, 1, opening), 0, closing)
    angle = math.radians(45 + 6 * smooth((t - 2.5) / 3.7) - 10 * smooth((t - 7) / 5))
    elevation = mix(-9, 26, expansion)
    housing_z = mix(17, 34, expansion)
    control_z = mix(22, 66, expansion)
    cooling_z = mix(30, 101, expansion)
    levels = (0, housing_z, control_z, cooling_z)
    focus = smooth((t - 3.5) / 0.75) * (1 - smooth((t - 6.7) / 1.3))
    pulse = smooth((t - 10.5) / 0.85) * (0.85 + 0.15 * math.sin(t * 7))
    heat = ((t - 10.5) / 2) % 1 if t > 10.5 else 0

    image = background.copy()
    canvas = Canvas(image)
    module = Module(canvas, angle, elevation)
    draw_guides(canvas, module, levels, expansion, pulse, t)
    draw_base(module, 0, pulse * 0.8)
    draw_housing(module, housing_z, pulse)
    draw_control(module, control_z, focus * (0.76 + 0.24 * math.sin(t * 5.3) ** 2))
    if focus > 0:
        scan = -59 + 118 * ((t - 3.5) / 2.6 % 1)
        module.line([(-59, scan), (59, scan)], control_z + 0.6, tint("#544e3e", AMBER, focus), 1.4)
        for end in (-59, 59):
            canvas.cross(*module.project(end, scan, control_z + 0.6), 4, tint(DIM_AMBER, AMBER, focus))
    draw_cooling(module, cooling_z, heat)

    if expansion > 0.3:
        strength = smooth((expansion - 0.3) / 0.5)
        for annotation in (
            ("04", "DISIPADOR", -65, 41, cooling_z, -1),
            ("03", "CONTROL", 66, -38, control_z, 1),
            ("02", "CARCASA", -68, 46, housing_z, -1),
            ("01", "BASE", 76, -39, 0, 1),
        ):
            draw_annotation(canvas, module, annotation, strength)

    if pulse > 0.15:
        points = [(1012 + 2 * index, 540 + math.sin(index * 0.31 + t * 9)
                   * 16 * math.sin(index / 80 * math.pi) ** 2) for index in range(80)]
        canvas.line(points, tint(GRID_MAJOR, AMBER, pulse))
        canvas.label(1171, 563, "SEÑAL NOMINAL", MUTED_LIGHT, 10, "rt")

    for index, name in enumerate(("DESPIECE", "INSPECCIÓN", "ENSAMBLAJE", "SEÑAL")):
        x = 89 + index * 175
        color = AMBER if index == act else MUTED_LIGHT
        canvas.label(x, 654, f"0{index + 1}", color, 10)
        canvas.label(x + 25, 652, name, BONE if index == act else MUTED_LIGHT)
        if index == act:
            canvas.line([(x, 668), (x + 104, 668)], "#544234")
            canvas.line([(x, 668), (x + max(2, 104 * progress), 668)], AMBER)
    canvas.label(1188, 650, f"{t:05.2f} / 14.00 s", BONE, 14, "rt")
    return image.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)


def main():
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
            for frame in range(1, ACT_FRAMES * 4):
                encoder.stdin.write(render(background, frame).tobytes())
        if encoder.wait():
            raise SystemExit("FFmpeg no pudo codificar el reel.")
    if reel.stat().st_size > 3_000_000:
        raise SystemExit("El reel supera el límite de 3.000.000 bytes.")


if __name__ == "__main__":
    main()
