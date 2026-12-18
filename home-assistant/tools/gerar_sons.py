"""Gera os sons curtos que vêm com a integração.

Todos são sintetizados aqui (sem gravações de terceiros), então podem ser
distribuídos livremente. Precisa de numpy e do ffmpeg com libmp3lame.

    python tools/gerar_sons.py
"""

from __future__ import annotations

from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np

RATE = 44100
OUT = Path(__file__).resolve().parents[1] / "custom_components" / "simulador_presenca" / "sounds"


def silence(seconds: float) -> np.ndarray:
    return np.zeros(int(RATE * seconds))


def tone(
    freq: float,
    seconds: float,
    partials: list[tuple[float, float, float]],
    attack: float = 0.004,
) -> np.ndarray:
    """Soma de parciais (multiplicador, amplitude, decaimento em s)."""
    t = np.arange(int(RATE * seconds)) / RATE
    out = np.zeros_like(t)
    for mult, amp, tau in partials:
        out += amp * np.sin(2 * np.pi * freq * mult * t) * np.exp(-t / tau)
    env = np.minimum(1.0, t / attack) if attack else 1.0
    return out * env


def mix(parts: list[tuple[float, np.ndarray]], total: float) -> np.ndarray:
    out = np.zeros(int(RATE * total))
    for start, sig in parts:
        i = int(RATE * start)
        j = min(len(out), i + len(sig))
        out[i:j] += sig[: j - i]
    return out


def bell(freq: float, seconds: float, tau: float = 0.5) -> np.ndarray:
    return tone(freq, seconds, [(1, 1.0, tau), (2.0, 0.35, tau * 0.6), (3.01, 0.12, tau * 0.35)])


def marimba(freq: float, seconds: float = 0.6) -> np.ndarray:
    return tone(freq, seconds, [(1, 1.0, 0.22), (3.93, 0.25, 0.05), (9.2, 0.05, 0.02)], 0.002)


def midi(n: int) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


def plim() -> np.ndarray:
    return mix([(0.0, bell(880.0, 1.2, 0.35)), (0.13, bell(1318.5, 1.2, 0.4))], 1.4)


def microondas() -> np.ndarray:
    beep_len = 0.42
    t = np.arange(int(RATE * beep_len)) / RATE
    beep = np.sin(2 * np.pi * 2050 * t) + 0.22 * np.sin(2 * np.pi * 6150 * t)
    fade = np.minimum(1.0, np.minimum(t / 0.008, (beep_len - t) / 0.012))
    beep *= fade * 0.6
    return mix([(i * 0.72, beep) for i in range(3)], 2.2)


def celular() -> np.ndarray:
    # Melodia original, curtinha, em ritmo de colcheia.
    notes = [76, 79, 83, 88, None, 86, 83, 79, 81, None]
    step = 0.17
    parts = [(i * step, marimba(midi(n))) for i, n in enumerate(notes) if n is not None]
    phrase = mix(parts, len(notes) * step + 0.5)
    return np.concatenate([phrase, silence(0.25), phrase])


def campainha() -> np.ndarray:
    return mix([(0.0, bell(659.25, 1.6, 0.7)), (0.62, bell(523.25, 2.0, 0.9))], 2.8)


def timer() -> np.ndarray:
    strike = tone(3150, 0.09, [(1, 1.0, 0.03), (1.37, 0.6, 0.02), (2.11, 0.25, 0.012)], 0.001)
    parts = []
    for burst in range(2):
        base = burst * 1.35
        parts += [(base + k / 22, strike) for k in range(22)]
    return mix(parts, 2.8)


def write_mp3(name: str, signal: np.ndarray) -> None:
    peak = np.max(np.abs(signal)) or 1.0
    signal = signal / peak * 10 ** (-3 / 20)  # pico em -3 dBFS
    pcm = (signal * 32767).astype("<i2")
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        wav_path = Path(tmp) / f"{name}.wav"
        with wave.open(str(wav_path), "wb") as wav:
            wav.setnchannels(1)
            wav.setsampwidth(2)
            wav.setframerate(RATE)
            wav.writeframes(pcm.tobytes())
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error", "-i", str(wav_path),
                "-codec:a", "libmp3lame", "-b:a", "96k", "-ac", "1",
                "-map_metadata", "-1", str(OUT / f"{name}.mp3"),
            ],
            check=True,
        )
    print(f"{name}.mp3  {len(signal) / RATE:.1f}s")


if __name__ == "__main__":
    for fn in (plim, microondas, celular, campainha, timer):
        write_mp3(fn.__name__, fn())
