"""Sunumun arka plan müziğini üretir: varliklar/ses/fon.mp3  (3 dakika 12 saniye, kesintisiz döngü)

Özgün bir parçadır; bütün sesler burada hesaplanır, hiçbir kayıt ya da hazır ses kullanılmaz (telif sorunu yoktur).
Yapı: yavaş değişen yaylı zemin (re minör) + kalın dem sesi + seyrek arp/kanun tınıları + nefesli (ney benzeri) uzun sesler + geniş yankı.

Kullanım:  python araclar/muzik.py      (numpy, scipy, ffmpeg)
"""
import pathlib
import shutil
import subprocess
import tempfile
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100
BAR = 12.0                                  # her akor 12 saniye
rng = np.random.default_rng(1931)
SEMI = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def hz(n):                                   # "Bb3" -> frekans
    s = SEMI[n[0]] + (-1 if n[1] == "b" else 1 if n[1] == "#" else 0)
    return 440.0 * 2 ** ((s + 12 * (int(n[-1]) + 1) - 69) / 12)


CHORDS = [                                   # yakın seslerle bağlanan akorlar
    "D3 A3 F4 A4", "Bb2 F3 D4 A4", "F3 C4 G4 A4", "C3 G3 E4 G4",
    "G2 D3 Bb3 F4", "D3 A3 D4 F4", "Bb2 F3 C4 D4", "A2 E3 A3 E4",
    "D3 A3 F4 A4", "Bb2 F3 D4 A4", "F3 C4 F4 A4", "C3 G3 E4 G4",
    "G2 D3 Bb3 D4", "Bb2 F3 D4 F4", "A2 E3 A3 D4", "D3 A3 D4 F4"]
BASS = "D2 Bb1 F2 C2 G1 D2 Bb1 A1 D2 Bb1 F2 C2 G1 Bb1 A1 D2".split()
ARP = ["D5 F5 A5 E5", "D5 F5 Bb4 A5", "C5 F5 A5 G5", "C5 E5 G5 D5", "D5 G5 Bb4 F5", "D5 F5 A5 A4", "C5 D5 F5 Bb4", "E5 A5 A4 B4",
       "D5 F5 A5 E5", "D5 F5 A5 Bb4", "C5 E5 A5 F5", "C5 E5 G5 D5", "D5 G5 A5 Bb4", "D5 G5 F5 Bb4", "D5 E5 A5 A4", "D5 F5 A5 D6"]
# nefesli ezgi: (akor sırası, akor içindeki saniye, ses, süre)
NEY = [(2, 1.0, "A4", 4.2), (2, 5.6, "G4", 2.2), (2, 8.0, "F4", 3.6),
       (3, 1.2, "G4", 3.0), (3, 4.6, "E4", 5.8),
       (5, 0.8, "D4", 2.4), (5, 3.4, "F4", 2.2), (5, 5.8, "A4", 5.4),
       (6, 1.6, "Bb4", 2.6), (6, 4.4, "A4", 2.2), (6, 6.8, "F4", 4.4),
       (7, 1.0, "E4", 6.5),
       (9, 0.8, "D5", 4.6), (9, 5.6, "C5", 2.0), (9, 7.8, "A4", 3.8),
       (10, 0.8, "C5", 3.0), (10, 4.0, "A4", 2.4), (10, 6.6, "G4", 2.0), (10, 8.8, "F4", 3.0),
       (11, 1.0, "G4", 6.0),
       (13, 0.8, "F4", 2.4), (13, 3.4, "G4", 2.4), (13, 6.0, "D4", 5.2),
       (14, 1.0, "E4", 5.0),
       (15, 0.6, "D4", 7.5)]
TOTAL = BAR * len(CHORDS) + 13
N = int(TOTAL * SR)
pad, bass, arp, ney = (np.zeros((N, 2), np.float32) for _ in range(4))


def put(buf, t0, x, pan):
    i = int(t0 * SR)
    j = max(0, -i)
    x = x[j:j + N - max(i, 0)]
    i = max(i, 0)
    a = (pan + 1) * np.pi / 4
    buf[i:i + len(x), 0] += x * np.cos(a)
    buf[i:i + len(x), 1] += x * np.sin(a)


def bell(d, a, r):                           # yumuşak giriş ve çıkış
    n = int(d * SR)
    e = np.ones(n, np.float32)
    na, nr = int(a * SR), int(r * SR)
    e[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 2
    e[-nr:] *= np.cos(np.linspace(0, np.pi / 2, nr)) ** 2
    return e


# ---- zemin
for i, ch in enumerate(CHORDS):
    d = BAR + 6.5
    t = np.arange(int(d * SR), dtype=np.float32) / SR
    env = bell(d, 5.0, 6.5)
    for v, nt in enumerate(ch.split()):
        f = hz(nt)
        for k, cents in enumerate((-5.0, 0.5, 5.5)):
            ph = 2 * np.pi * (f * 2 ** (cents / 1200) * t + 0.0025 * f / 200 * np.sin(2 * np.pi * (0.11 + 0.03 * k) * t + rng.random() * 6)) + rng.random() * 6
            x = sum(np.sin(h * ph) / h ** (1.9 + 0.12 * h) for h in range(1, 7) if h * f < 5000)
            am = 1 + 0.18 * np.sin(2 * np.pi * (0.07 + 0.021 * v) * t + rng.random() * 6)
            put(pad, i * BAR, (x * env * am * 0.085 * (220 / max(f, 160)) ** 0.35).astype(np.float32), (-0.7, 0.0, 0.7)[k])
    f = hz(BASS[i])
    x = np.sin(2 * np.pi * f * t) + 0.34 * np.sin(4 * np.pi * f * t + 0.4) + 0.10 * np.sin(6 * np.pi * f * t)
    put(bass, i * BAR, (x * bell(d, 4.0, 6.5) * 0.15).astype(np.float32), 0.0)


# ---- arp / kanun benzeri seyrek tınılar
def pluck(f, vel, d=5.0):
    t = np.arange(int(d * SR), dtype=np.float32) / SR
    x = np.zeros_like(t)
    for h in range(1, 9):
        fh = f * h * (1 + 0.00025 * h * h)
        if fh > 9000:
            break
        x += np.sin(2 * np.pi * fh * t + h) * np.exp(-t * (0.9 + 0.75 * h)) / h ** 1.35
    return (x * np.minimum(t / 0.006, 1) * np.minimum((d - t) / 0.3, 1) * vel).astype(np.float32)


for i, ns in enumerate(ARP):
    ns = ns.split()
    at = [1.5, 3.0, 4.5, 7.5] if i % 2 == 0 else [0.75, 3.75, 6.0, 9.0]
    for k, (a, nt) in enumerate(zip(at, ns)):
        if i == 0 and k < 2:
            continue
        put(arp, i * BAR + a + rng.normal(0, 0.03), pluck(hz(nt), 0.075 * (1.0 if k == 0 else 0.72) * rng.uniform(0.85, 1.1)), rng.uniform(-0.45, 0.45))

# ---- nefesli
for ci, off, nt, d in NEY:
    f = hz(nt)
    n = int((d + 0.5) * SR)
    t = np.arange(n, dtype=np.float32) / SR
    env = bell(d + 0.5, min(0.55, d * 0.25), min(1.3, d * 0.4))
    vib = np.clip((t - 0.9) / 1.4, 0, 1) * 9.0 * np.sin(2 * np.pi * 4.7 * t)                      # yavaş yavaş gelen titreşim
    scoop = -38 * np.exp(-t / 0.09)
    ni = np.cumsum(rng.normal(0, 1, n)).astype(np.float32)
    drift = signal.lfilter([0.0004], [1, -0.9996], ni - ni.mean())
    drift = 3.5 * drift / (np.abs(drift).max() + 1e-6)
    ph = 2 * np.pi * np.cumsum(f * 2 ** ((vib + scoop + drift) / 1200)) / SR
    x = np.sin(ph) + 0.42 * np.sin(2 * ph + 0.6) + 0.24 * np.sin(3 * ph + 1.1) + 0.07 * np.sin(4 * ph) + 0.04 * np.sin(5 * ph)
    nz = rng.normal(0, 1, n).astype(np.float32)
    b, a = signal.butter(2, [f * 0.9 / (SR / 2), min(f * 3.6, 9000) / (SR / 2)], "band")
    br = signal.lfilter(b, a, nz)
    br /= np.abs(br).max()
    x = (x * 0.62 + br * (0.16 + 0.30 * np.exp(-t / 0.12))) * env
    put(ney, ci * BAR + off, (x * 0.105).astype(np.float32), 0.12)


# ---- yankı
def reverb(x, t60, lp, pre):
    n = int(t60 * 1.2 * SR)
    t = np.arange(n) / SR
    out = np.zeros_like(x)
    for c in range(2):
        ir = rng.normal(0, 1, n) * 10 ** (-3 * t / t60) * np.minimum(t / 0.04, 1)
        b, a = signal.butter(1, lp / (SR / 2))
        ir = signal.lfilter(b, a, ir)
        b, a = signal.butter(1, 170 / (SR / 2), "high")
        ir = signal.lfilter(b, a, ir)
        ir /= np.sqrt((ir ** 2).sum())
        w = signal.fftconvolve(x[:, c], np.r_[np.zeros(int(pre * SR)), ir])[:len(x)]
        out[:, c] = w
    return out


# zemin geride kalsın; ezgi ve tınılar biraz önde. Parça ortasına doğru hafifçe açılır.
seyir = np.interp(np.arange(N) / SR, [0, 24, 60, 100, 130, 170, TOTAL], [0.75, 0.85, 1.0, 0.85, 1.05, 1.0, 0.8])[:, None].astype(np.float32)
kat = {"zemin": (0.44 * pad + 0.36 * reverb(pad, 4.5, 2600, 0.03)) * seyir, "dem": 0.72 * bass,
       "arp": 1.35 * arp + 1.35 * reverb(arp, 5.5, 4200, 0.04), "nefes": 0.90 * ney + 1.15 * reverb(ney, 5.0, 3600, 0.05)}
b, a = signal.butter(1, [500 / (SR / 2), 6000 / (SR / 2)], "band")          # kulağın duyarlılığına kabaca yakın süzgeç
for ad, x in kat.items():
    y = signal.lfilter(b, a, x[:, 0])
    kare = np.sqrt((y[:len(y) // 2205 * 2205].reshape(-1, 2205) ** 2).mean(1) + 1e-12)
    print(f"{ad:6s} algılanan düzey: ortalama {20 * np.log10(np.median(kare)):.1f} dB, yüksek anlar {20 * np.log10(np.percentile(kare, 92)):.1f} dB")
mix = sum(kat.values())
b, a = signal.butter(2, 32 / (SR / 2), "high")
mix = signal.lfilter(b, a, mix, axis=0)
b, a = signal.butter(1, 8500 / (SR / 2))
mix = signal.lfilter(b, a, mix, axis=0)
L = int(BAR * len(CHORDS) * SR)                                            # döngü: sondaki yankı ve son akor başa eklenir; parça sessizliğe
mix[:N - L] += mix[L:] * np.linspace(1, 0, N - L)[:, None] ** 0.5          # inmeden başa bağlanır, açılışta da hemen duyulur
mix = mix[:L]
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.95) * 0.75) * 0.80
rms = np.sqrt((mix ** 2).mean())
print(f"süre {L / SR:.0f} s, tepe {np.abs(mix).max():.2f}, RMS {20 * np.log10(rms):.1f} dBFS")
out = pathlib.Path(__file__).resolve().parent.parent / "varliklar" / "ses" / "fon.mp3"
with tempfile.TemporaryDirectory() as d:
    w = pathlib.Path(d) / "a.wav"
    wavfile.write(w, SR, (mix * 32767).astype(np.int16))
    ff = shutil.which("ffmpeg")
    subprocess.run([ff, "-y", "-loglevel", "error", "-i", w, "-c:a", "libmp3lame", "-b:a", "112k", "-metadata", "title=Okumayi Ogreniyorum - fon muzigi", out], check=True)
print(out.name, out.stat().st_size // 1024, "KB")
