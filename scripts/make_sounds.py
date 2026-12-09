"""Generate Digital Sadhana's original sounds (no third-party audio).

Run:  python3 scripts/make_sounds.py
Writes 16-bit mono WAVs to assets/sounds/. Loops have whole cycles so they repeat seamlessly.
"""
import math
import os
import random
import struct
import wave

RATE = 22050
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "sounds")


def write(name, samples):
    os.makedirs(OUT, exist_ok=True)
    peak = max(1e-9, max(abs(s) for s in samples))
    scale = 0.89 / peak
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s * scale)) * 32767)) for s in samples))


def env(t, attack, decay):
    return min(1.0, t / attack) * math.exp(-t / decay) if attack > 0 else math.exp(-t / decay)


def bead():
    # a soft wooden "tok": short pitched click falling 760 -> 320 Hz
    n = int(RATE * 0.07)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / RATE
        f = 320 + 440 * math.exp(-t / 0.012)
        phase += 2 * math.pi * f / RATE
        tone = math.sin(phase) * 0.8 + math.sin(phase * 2.01) * 0.15
        out.append(tone * env(t, 0.002, 0.018))
    return out


def bell(dur, base, partials, decay, attack=0.004):
    n = int(RATE * dur)
    out = []
    for i in range(n):
        t = i / RATE
        s = 0.0
        for ratio, amp, dmul in partials:
            s += amp * math.sin(2 * math.pi * base * ratio * t) * math.exp(-t / (decay * dmul))
        out.append(s * min(1.0, t / attack))
    return out


BOWL = [(1.0, 1.0, 1.0), (2.76, 0.45, 0.6), (5.40, 0.22, 0.35), (8.93, 0.08, 0.2)]


def chime():
    notes = [523.25, 659.25, 783.99]
    n = int(RATE * 3.2)
    out = [0.0] * n
    for k, f in enumerate(notes):
        start = int(k * 0.22 * RATE)
        b = bell(3.2 - k * 0.22, f, [(1, 1, 1), (2.0, 0.25, 0.5), (3.0, 0.1, 0.3)], 0.9)
        for i, s in enumerate(b):
            if start + i < n:
                out[start + i] += s
    return out


def om_drone(seconds=8):
    # 136 Hz (traditional "Om" pitch, rounded so 8 s holds whole cycles) + fifth + octave, slow swell
    n = RATE * seconds
    out = []
    for i in range(n):
        t = i / RATE
        swell = 0.75 + 0.25 * math.sin(2 * math.pi * t / seconds)
        s = math.sin(2 * math.pi * 136 * t) + 0.35 * math.sin(2 * math.pi * 204 * t) + 0.2 * math.sin(2 * math.pi * 272 * t)
        out.append(s * swell)
    return out


def bowl_drone(seconds=8):
    # two slightly detuned bowl tones beating slowly (whole cycles in 8 s)
    n = RATE * seconds
    out = []
    for i in range(n):
        t = i / RATE
        s = math.sin(2 * math.pi * 432 * t) + math.sin(2 * math.pi * 432.5 * t) + 0.3 * math.sin(2 * math.pi * 1192 * t)
        out.append(s)
    return out


def rain(seconds=6):
    rnd = random.Random(108)
    n = RATE * seconds
    raw = []
    lp = 0.0
    for _ in range(n):
        lp += 0.18 * (rnd.uniform(-1, 1) - lp)  # soft low-pass
        raw.append(lp)
    # occasional drops
    for _ in range(seconds * 14):
        start = rnd.randrange(n)
        f = rnd.uniform(1800, 3200)
        for j in range(int(RATE * 0.03)):
            if start + j < n:
                t = j / RATE
                raw[start + j] += 0.25 * math.sin(2 * math.pi * f * t) * math.exp(-t / 0.006)
    # crossfade the tail into the head so the loop is seamless
    fade = int(RATE * 0.5)
    for i in range(fade):
        a = i / fade
        raw[i] = raw[i] * a + raw[n - fade + i] * (1 - a)
    return raw[: n - fade]


def purr(seconds=4):
    # cat purr: ~26 Hz pulses of low, filtered noise; 4 s with whole pulses so it loops
    rnd = random.Random(26)
    n = RATE * seconds
    out = []
    lp = 0.0
    for i in range(n):
        t = i / RATE
        lp += 0.04 * (rnd.uniform(-1, 1) - lp)
        pulse = max(0.0, math.sin(2 * math.pi * 26 * t)) ** 2
        breath = 0.7 + 0.3 * math.sin(2 * math.pi * t / seconds)
        out.append((lp * 6 + 0.25 * math.sin(2 * math.pi * 52 * t)) * pulse * breath)
    return out


def meow():
    # soft, short "mrrp" chirp: rising then falling pitch, gentle
    n = int(RATE * 0.45)
    out = []
    phase = 0.0
    for i in range(n):
        t = i / RATE
        f = 520 + 260 * math.sin(math.pi * min(1, t / 0.45))
        phase += 2 * math.pi * f / RATE
        s = math.sin(phase) + 0.35 * math.sin(phase * 2) + 0.15 * math.sin(phase * 3)
        out.append(s * math.sin(math.pi * t / 0.45) ** 1.5 * 0.6)
    return out


if __name__ == "__main__":
    write("bead.wav", bead())
    write("mala.wav", bell(2.2, 659.25, BOWL, 0.7))
    write("bell.wav", bell(6.0, 220.0, BOWL, 2.4))
    write("chime.wav", chime())
    write("om.wav", om_drone())
    write("bowl.wav", bowl_drone())
    write("rain.wav", rain())
    write("purr.wav", purr())
    write("mrrp.wav", meow())
    print("sounds written to", os.path.abspath(OUT))
