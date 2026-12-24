#!/usr/bin/env python3
"""
Genera las voces neuronales de estudio de los doctores (M y F) en español paraguayo
usando Gemini Native TTS (gemini-2.5-flash-preview-tts · Orus / Kore) y codifica a MP3
con lameenc para cualquier unidad de patientScenes.ts.

Uso:
  python scripts/generar_voces_doc_py.py 5
  python scripts/generar_voces_doc_py.py 4 5
"""
import asyncio
import base64
import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
import lameenc

ROOT = Path(__file__).resolve().parent.parent
SCENES_PATH = ROOT / "src" / "data" / "scenes" / "patientScenes.ts"
PUBLIC_DIR = ROOT / "public"
ENV_PATH = ROOT / ".env.local"

MODEL = "gemini-2.5-flash-preview-tts"
VOICE_MALE = "Orus"
VOICE_FEMALE = "Kore"
EDGE_VOICE_MALE = "es-PY-MarioNeural"
EDGE_VOICE_FEMALE = "es-PY-TaniaNeural"


def load_api_key() -> str:
    for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        if line.startswith("GEMINI_API_KEY="):
            key = line.split("=", 1)[1].strip().strip('"').strip("'")
            if key:
                return key
    raise RuntimeError("GEMINI_API_KEY no encontrada en .env.local")


def extract_unit_block(source: str, unit_number: int) -> str:
    start_marker = f"\n  {unit_number}: {{"
    start_idx = source.find(start_marker)
    if start_idx == -1:
        raise ValueError(f"Unidad {unit_number} no encontrada en patientScenes.ts")
    next_marker = f"\n  {unit_number + 1}: {{"
    next_idx = source.find(next_marker, start_idx + 1)
    return source[start_idx:] if next_idx == -1 else source[start_idx:next_idx]


def extract_doctor_entries(block: str) -> list[tuple[str, str, str]]:
    pattern = re.compile(
        r"doctorSpeech:\s*(?:\n\s*)?'([^']+)'[\s\S]*?"
        r"doctorAudioUrlMale:\s*'([^']+)'[\s\S]*?"
        r"doctorAudioUrlFemale:\s*'([^']+)'",
        re.MULTILINE,
    )
    entries = []
    for match in pattern.finditer(block):
        entries.append((match.group(1).strip(), match.group(2).strip(), match.group(3).strip()))
    return entries


def pcm_to_mp3(pcm_bytes: bytes) -> bytes:
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(96)
    encoder.set_in_sample_rate(24000)
    encoder.set_channels(1)
    encoder.set_quality(2)
    return bytes(encoder.encode(pcm_bytes) + encoder.flush())


class QuotaExhaustedError(RuntimeError):
    """Raised when Gemini TTS returns HTTP 429 after retries."""


def synthesize_gemini_mp3(api_key: str, text: str, sex: str, out_path: Path) -> int:
    voice_name = VOICE_FEMALE if sex == "F" else VOICE_MALE
    gender_desc = "35-year-old Paraguayan female doctor" if sex == "F" else "35-year-old Paraguayan male doctor"
    prompt = (
        f"Act as a {gender_desc} from Ciudad del Este, Paraguay. "
        "Speak in natural Paraguayan Spanish with subtle Guaraní-Jopara cadence "
        "(soft palatal 'll' and 'y', flat-rising Paraguayan intonation, calm urgent clinical tone, "
        "never Argentine 'sh' and never Spain or Mexican accent). "
        f"Read ONLY the following line aloud:\n{text}"
    )
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={api_key}"
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": voice_name}
                }
            },
        },
    }

    last_err = None
    for attempt in range(1, 6):
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            inline = body["candidates"][0]["content"]["parts"][0]["inlineData"]
            pcm = base64.b64decode(inline["data"])
            mp3 = pcm_to_mp3(pcm)
            if len(mp3) < 1000:
                raise RuntimeError(f"MP3 demasiado pequeño: {len(mp3)}B")
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_bytes(mp3)
            return len(mp3)
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="replace")
            last_err = f"HTTP {e.code}: {err_body[:240]}"
            if e.code in (429, 500, 503):
                wait_s = min(8 * attempt, 35)
                print(f"    [retry {attempt}/5] {out_path.name} -> {e.code}, esperando {wait_s}s...", flush=True)
                time.sleep(wait_s)
                continue
            raise RuntimeError(last_err) from e
        except Exception as e:
            last_err = str(e)
            wait_s = 4 * attempt
            print(f"    [retry {attempt}/5] {out_path.name} -> {last_err}, esperando {wait_s}s...", flush=True)
            time.sleep(wait_s)

    if last_err and "HTTP 429" in last_err:
        raise QuotaExhaustedError(f"Cuota agotada en {out_path.name} tras 5 intentos: {last_err}")
    raise RuntimeError(f"Falló {out_path.name} tras 5 intentos: {last_err}")


def synthesize_edge_mp3(text: str, sex: str, out_path: Path) -> int:
    import edge_tts

    voice_name = EDGE_VOICE_FEMALE if sex == "F" else EDGE_VOICE_MALE
    out_path.parent.mkdir(parents=True, exist_ok=True)

    async def _run() -> None:
        comm = edge_tts.Communicate(text=text, voice=voice_name)
        await comm.save(str(out_path))

    last_err = None
    for attempt in range(1, 4):
        try:
            asyncio.run(_run())
            size = out_path.stat().st_size
            if size < 1000:
                raise RuntimeError(f"MP3 demasiado pequeño: {size}B")
            return size
        except Exception as e:
            last_err = str(e)
            wait_s = 2 * attempt
            print(f"    [retry {attempt}/3] {out_path.name} -> {last_err}, esperando {wait_s}s...", flush=True)
            time.sleep(wait_s)

    raise RuntimeError(f"Falló {out_path.name} tras 3 intentos (edge-tts): {last_err}")


def main() -> None:
    raw_args = sys.argv[1:]
    only_keys: set[str] | None = None
    skip_existing = False
    stop_on_quota = False
    engine = "gemini"
    unit_args: list[str] = []

    i = 0
    while i < len(raw_args):
        arg = raw_args[i]
        if arg == "--skip-existing":
            skip_existing = True
            i += 1
            continue
        if arg == "--stop-on-quota":
            stop_on_quota = True
            i += 1
            continue
        if arg == "--engine" and i + 1 < len(raw_args):
            engine = raw_args[i + 1].strip().lower()
            i += 2
            continue
        if arg.startswith("--engine="):
            engine = arg.split("=", 1)[1].strip().lower()
            i += 1
            continue
        if arg == "--only" and i + 1 < len(raw_args):
            only_keys = {k.strip() for k in raw_args[i + 1].split(",") if k.strip()}
            i += 2
            continue
        if arg.startswith("--only="):
            only_keys = {k.strip() for k in arg.split("=", 1)[1].split(",") if k.strip()}
            i += 1
            continue
        unit_args.append(arg)
        i += 1

    if not unit_args:
        print("Uso: python scripts/generar_voces_doc_py.py <unidad> [unidad2 ...] [--only q4,q5] [--skip-existing] [--engine gemini|edge]")
        sys.exit(1)

    if engine not in ("gemini", "edge"):
        raise ValueError(f"Motor inválido: {engine}. Usa 'gemini' o 'edge'.")

    api_key = load_api_key() if engine == "gemini" else ""
    source = SCENES_PATH.read_text(encoding="utf-8")
    generated_count = 0
    skipped_count = 0

    try:
        for arg in unit_args:
            unit_number = int(arg)
            block = extract_unit_block(source, unit_number)
            entries = extract_doctor_entries(block)
            if only_keys is not None:
                entries = [
                    entry
                    for entry in entries
                    if any(Path(entry[1]).stem.endswith(f"_{key}") for key in only_keys)
                ]
            if not entries:
                raise RuntimeError(f"Sin entradas doctorSpeech/doctorAudioUrl en Unidad {unit_number}")

            voice_label = f"{VOICE_MALE}/{VOICE_FEMALE}" if engine == "gemini" else f"{EDGE_VOICE_MALE}/{EDGE_VOICE_FEMALE}"
            engine_label = "Gemini Native TTS" if engine == "gemini" else "Edge Neural TTS"
            print(f"Generando {len(entries) * 2} voces {engine_label} (es-PY) para Unidad {unit_number:02d}...", flush=True)
            for speech, male_url, female_url in entries:
                male_path = PUBLIC_DIR / male_url.lstrip("/")
                female_path = PUBLIC_DIR / female_url.lstrip("/")

                if skip_existing and male_path.exists() and male_path.stat().st_size >= 1000:
                    m_size = male_path.stat().st_size
                    m_status = "SKIP"
                    skipped_count += 1
                else:
                    m_size = (
                        synthesize_gemini_mp3(api_key, speech, "M", male_path)
                        if engine == "gemini"
                        else synthesize_edge_mp3(speech, "M", male_path)
                    )
                    m_status = "OK"
                    generated_count += 1
                    time.sleep(0.5 if engine == "gemini" else 0.15)

                if skip_existing and female_path.exists() and female_path.stat().st_size >= 1000:
                    f_size = female_path.stat().st_size
                    f_status = "SKIP"
                    skipped_count += 1
                else:
                    f_size = (
                        synthesize_gemini_mp3(api_key, speech, "F", female_path)
                        if engine == "gemini"
                        else synthesize_edge_mp3(speech, "F", female_path)
                    )
                    f_status = "OK"
                    generated_count += 1
                    time.sleep(0.5 if engine == "gemini" else 0.15)

                print(f"  {m_status} {male_path.name} ({m_size}B) | {f_status} {female_path.name} ({f_size}B)", flush=True)

            print(f"Listo Unidad {unit_number:02d}: {len(entries) * 2} MP3 verificados con {voice_label}.", flush=True)
    except QuotaExhaustedError as exc:
        if stop_on_quota:
            print(f"QUOTA_REACHED: generated={generated_count} skipped={skipped_count} ({exc})", flush=True)
            return
        raise

    print(f"SUMMARY: generated={generated_count} skipped={skipped_count} status=COMPLETE", flush=True)


if __name__ == "__main__":
    main()
