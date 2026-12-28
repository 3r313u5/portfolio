"""Generador offline de locuciones híbridas para /tour con Kokoro-82M + FFmpeg.

Lee la fuente única `src/data/tour.ts` vía Node (`--experimental-strip-types`),
prioriza grabaciones reales en `public/media/tour/dani/<stepId>.{mp3,m4a,wav}`
y, para el resto de pasos, sintetiza clips neuronales locales en caché por hash
SHA-256 con `kokoro-onnx` (`em_alex` para `dani` y `ef_dora` para `narradora`)
y los convierte a MP3 mono cálido (`96k`) con `ffmpeg` en `public/media/tour/tts/`.

Escribe `src/data/tour-audio.manifest.json` sin borrar ficheros antiguos de disco.
"""

from __future__ import annotations

import hashlib
import json
import subprocess
import sys
import tempfile
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_TOUR_DIR = ROOT / "public" / "media" / "tour"
DANI_DIR = PUBLIC_TOUR_DIR / "dani"
TTS_DIR = PUBLIC_TOUR_DIR / "tts"
KOKORO_CACHE_DIR = ROOT / ".cache" / "kokoro"
MANIFEST_PATH = ROOT / "src" / "data" / "tour-audio.manifest.json"

DANI_EXTENSIONS = (".mp3", ".m4a", ".wav")
KOKORO_BASE_URL = (
    "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
)
FP16_MODEL_NAME = "kokoro-v1.0.fp16.onnx"
FP32_MODEL_NAME = "kokoro-v1.0.onnx"
VOICES_NAME = "voices-v1.0.bin"

VOICE_CONFIG: dict[str, dict] = {
    "dani": {"tts_voice": "em_alex", "speed": 1.04},
    "narradora": {"tts_voice": "ef_dora", "speed": 1.02},
}


def load_tour_sections() -> list[dict]:
    cmd = [
        "node",
        "--experimental-strip-types",
        "--input-type=module",
        "-e",
        "import { TOUR_SECTIONS } from './src/data/tour.ts'; process.stdout.write(JSON.stringify(TOUR_SECTIONS));",
    ]
    res = subprocess.run(
        cmd,
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(res.stdout)


def find_personal_recording(step_id: str) -> Path | None:
    for ext in DANI_EXTENSIONS:
        candidate = DANI_DIR / f"{step_id}{ext}"
        if candidate.is_file() and candidate.stat().st_size > 0:
            return candidate
    return None


def download_if_missing(filename: str) -> Path:
    KOKORO_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    dest = KOKORO_CACHE_DIR / filename
    if dest.is_file() and dest.stat().st_size > 0:
        return dest

    url = f"{KOKORO_BASE_URL}/{filename}"
    tmp = dest.with_suffix(dest.suffix + ".tmp")
    print(f"Descargando {filename} en caché local...")
    urllib.request.urlretrieve(url, str(tmp))
    if not tmp.is_file() or tmp.stat().st_size == 0:
        raise RuntimeError(f"Descarga vacía desde {url}")
    tmp.replace(dest)
    return dest


def load_kokoro_engine() -> tuple[Kokoro, str]:
    voices_path = download_if_missing(VOICES_NAME)
    for model_name in (FP16_MODEL_NAME, FP32_MODEL_NAME):
        model_path = download_if_missing(model_name)
        try:
            engine = Kokoro(str(model_path), str(voices_path))
            # Verificación rápida en español para validar soporte del grafo ONNX.
            samples, sr = engine.create(
                "Prueba de voz.",
                voice="ef_dora",
                speed=1.02,
                lang="es",
            )
            if len(samples) > 0 and sr > 0:
                return engine, model_name
        except Exception as exc:
            print(f"Aviso: {model_name} falló ({exc}); probando modelo alternativo...")
    raise RuntimeError("No se pudo inicializar Kokoro ONNX con ningún modelo.")


def compute_tts_hash(tts_voice: str, speed: float, narration: str) -> str:
    payload = f"kokoro-v1.0|{tts_voice}|{speed}|{narration}".encode("utf-8")
    return hashlib.sha256(payload).hexdigest()[:12]


def synthesize_step_mp3(
    engine: Kokoro,
    narration: str,
    tts_voice: str,
    speed: float,
    out_path: Path,
) -> None:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    samples, sample_rate = engine.create(
        narration,
        voice=tts_voice,
        speed=speed,
        lang="es",
    )
    if len(samples) == 0:
        raise RuntimeError(f"Kokoro devolvió audio vacío para {out_path.name}")

    with tempfile.TemporaryDirectory() as tmpdir:
        wav_path = Path(tmpdir) / "clip.wav"
        tmp_mp3 = Path(tmpdir) / "clip.mp3"
        sf.write(str(wav_path), samples, sample_rate)

        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-i",
                str(wav_path),
                "-codec:a",
                "libmp3lame",
                "-b:a",
                "96k",
                "-ac",
                "1",
                str(tmp_mp3),
            ],
            check=True,
        )
        if not tmp_mp3.is_file() or tmp_mp3.stat().st_size == 0:
            raise RuntimeError(f"MP3 vacío generado para {out_path.name}")
        out_path.write_bytes(tmp_mp3.read_bytes())


def main() -> int:
    DANI_DIR.mkdir(parents=True, exist_ok=True)
    TTS_DIR.mkdir(parents=True, exist_ok=True)

    sections = load_tour_sections()
    steps: list[dict] = [
        step for section in sections for step in section.get("steps", [])
    ]

    entries: dict[str, dict] = {}
    dani_count = 0
    pending_tts: list[tuple[str, dict, Path]] = []
    tts_paths: list[Path] = []

    for step in steps:
        step_id = step["id"]
        voice_id = step.get("voice", "dani")
        cfg = VOICE_CONFIG.get(voice_id, VOICE_CONFIG["dani"])
        narration = step["narration"].strip()

        personal = find_personal_recording(step_id)
        if personal is not None:
            dani_count += 1
            entries[step_id] = {
                "src": f"/media/tour/dani/{personal.name}",
                "source": "dani-recording",
                "voice": "dani",
                "hash": f"dani-{personal.stat().st_size}",
            }
            continue

        # La voz en español lee el 2 como «dos». Solo la locución usa «two».
        narration = narration.replace("Set2Sweat", "Set tú suét")
        digest = compute_tts_hash(cfg["tts_voice"], cfg["speed"], narration)
        filename = f"{step_id}-{digest}.mp3"
        out_path = TTS_DIR / filename
        tts_paths.append(out_path)
        entries[step_id] = {
            "src": f"/media/tour/tts/{filename}",
            "source": "tts",
            "voice": voice_id,
            "hash": digest,
        }
        if not (out_path.is_file() and out_path.stat().st_size > 0):
            pending_tts.append((narration, cfg, out_path))

    generated = 0
    if pending_tts:
        engine, active_model = load_kokoro_engine()
        print(f"Generando {len(pending_tts)} clip(s) con Kokoro ({active_model})...")
        for narration, cfg, out_path in pending_tts:
            synthesize_step_mp3(
                engine=engine,
                narration=narration,
                tts_voice=cfg["tts_voice"],
                speed=cfg["speed"],
                out_path=out_path,
            )
            generated += 1

    reused = len(tts_paths) - generated

    sorted_entries = {k: entries[k] for k in sorted(entries.keys())}
    manifest = {
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "entries": sorted_entries,
    }
    MANIFEST_PATH.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    referenced_tts = {p.name for p in tts_paths}
    stale = [p.name for p in TTS_DIR.glob("*.mp3") if p.name not in referenced_tts]

    print(
        f"tour-audio listo: {len(steps)} pasos "
        f"({dani_count} grabaciones propias, {generated} TTS Kokoro generados, {reused} en caché)."
    )
    if stale:
        print(
            f"Nota: hay {len(stale)} archivo(s) TTS antiguos sin referenciar en {TTS_DIR} (conservados)."
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
