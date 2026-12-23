"""2. sayfadaki Güneş ve gezegenlerin yüzey haritalarını hazırlar: varliklar/img/gezegen/*.webp (1024 × 512, enlem-boylam).

Kaynaklar (kamu malı NASA görselleri; klasör yolu bağımsız değişken olarak verilir):
  Jupiter.jpg, Saturn.jpg, Mars.jpg, Neptune.jpg   github.com/nasa/NASA-3D-Resources › Images and Textures
  BlueMarble.jpg                                    NASA Earth Observatory, Blue Marble (bulutlar burada eklenir)
Merkür, Venüs (bulut örtüsü), Uranüs ve Güneş yüzeyi hesaplanarak çizilir; yalnız görünüşü andırır, harita değildir.

Kullanım:  python araclar/gezegen_dokulari.py <kaynak klasörü>
"""
import pathlib
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ni

SRC = pathlib.Path(sys.argv[1])
DST = pathlib.Path(__file__).resolve().parent.parent / "varliklar" / "img" / "gezegen"
W, H = 1024, 512
rng = np.random.default_rng(38)
lat = np.pi / 2 - (np.arange(H) + 0.5) / H * np.pi
lon = (np.arange(W) + 0.5) / W * 2 * np.pi
LON, LAT = np.meshgrid(lon, lat)
XYZ = np.stack([np.cos(LAT) * np.cos(LON), np.cos(LAT) * np.sin(LON), np.sin(LAT)], -1).astype(np.float32)


def noise3(p, freq, octaves=5, gain=0.5, stretch=(1, 1, 1)):
    """Küre üzerinde dikişsiz gürültü (3 boyutlu ızgaradan)."""
    out, amp, tot = np.zeros(p.shape[:2], np.float32), 1.0, 0.0
    for _ in range(octaves):
        g = rng.random((48, 48, 48)).astype(np.float32)
        q = [(p[..., i] * stretch[i] * freq + 97.3) % 48 for i in range(3)]
        out += amp * ni.map_coordinates(g, q, order=1, mode="grid-wrap")
        tot += amp
        amp *= gain
        freq *= 2.03
    out /= tot
    lo, hi = np.percentile(out, [1, 99])
    return np.clip((out - lo) / (hi - lo), 0, 1)


def ramp(v, stops):
    xs = [s[0] for s in stops]
    return np.stack([np.interp(v, xs, [s[1][c] for s in stops]) for c in range(3)], -1)


def load(name):
    im = np.asarray(Image.open(SRC / name).convert("RGB").resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
    k = 28                                                    # sol ve sağ kenarı birbirine kaynat
    w = np.linspace(0.5, 1, k)[None, :, None]
    a, b = im[:, :k].copy(), im[:, -k:][:, ::-1].copy()
    im[:, :k] = a * w + b * (1 - w)
    im[:, -k:] = (b * w + a * (1 - w))[:, ::-1]
    return im


def tone(im, sat=1.0, gamma=1.0, gain=1.0):
    g = im.mean(-1, keepdims=True)
    return np.clip(np.clip(g + (im - g) * sat, 0, 1) ** gamma * gain, 0, 1)


def save(name, im, q=86):
    f = DST / f"{name}.webp"
    Image.fromarray((np.clip(im, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f, quality=q, method=6)
    print(f.name, f.stat().st_size // 1024, "KB", "ortalama renk", tuple(int(v * 255) for v in im[128:384].mean((0, 1))))


# ---- Dünya: Blue Marble + bulutlar
e = tone(load("BlueMarble.jpg"), 1.15, 0.80, 1.05)
warp = XYZ + 0.22 * np.stack([noise3(XYZ, 3, 3), noise3(XYZ, 3, 3), noise3(XYZ, 3, 3)], -1)
c = noise3(warp, 5, 6, 0.55, (1, 1, 1.9))
belt = 0.55 + 0.35 * np.exp(-(LAT / 0.13) ** 2) + 0.45 * np.exp(-((np.abs(LAT) - 0.95) / 0.28) ** 2)
c = np.clip((c * belt - 0.40) / 0.32, 0, 1)[..., None] * 0.88
save("dunya", e * (1 - c) + np.array([0.97, 0.98, 1.0]) * c, 88)

# ---- Mars, Jüpiter, Satürn, Neptün: NASA haritaları, gerçek görünüşe yakın renge çekilmiş
m = load("Mars.jpg")
save("mars", tone(m * np.array([1.16, 0.90, 0.80]), 1.05, 0.88, 1.05))
j = tone(load("Jupiter.jpg"), 0.62, 0.72, 1.0)
save("jupiter", np.clip(j * np.array([1.04, 0.98, 0.98]) + np.array([0.03, 0.03, 0.05]), 0, 1), 88)
s = load("Saturn.jpg")
s = 0.8 * s.mean(1, keepdims=True) + 0.2 * s
g = ni.gaussian_filter1d(s.mean(-1), 1.0, axis=0)
g = (g - g.min()) / (g.max() - g.min())
save("saturn", ramp(g, [(0, (0.62, 0.48, 0.30)), (0.45, (0.84, 0.70, 0.47)), (0.8, (0.95, 0.86, 0.65)), (1, (1.0, 0.95, 0.80))]))
nn = load("Neptune.jpg")
g = ni.gaussian_filter(nn.mean(-1), (1.2, 2), mode=("nearest", "wrap"))
g[-14:] = g[-15]
g = np.clip((g - 0.22) / 0.42, 0, 1)
save("neptun", ramp(g, [(0, (0.20, 0.36, 0.72)), (0.5, (0.31, 0.51, 0.88)), (1, (0.62, 0.80, 1.0))]))

# ---- Uranüs: neredeyse düz, kutba doğru hafif açılan camgöbeği
u = 0.5 + 0.35 * np.sin(LAT) + 0.10 * np.sin(LAT * 7) + 0.05 * (noise3(XYZ, 3, 4, 0.5, (0.4, 0.4, 5)) - 0.5)
save("uranus", ramp(np.clip(u, 0, 1), [(0, (0.50, 0.76, 0.81)), (0.5, (0.62, 0.86, 0.89)), (1, (0.82, 0.96, 0.96))]))

# ---- Venüs: açık sarı bulut örtüsü
sh = XYZ.copy()
a = 0.9 * np.abs(LAT)                                         # rüzgârla geriye kıvrılan "Y" biçimli kuşaklar
sh[..., 0], sh[..., 1] = np.cos(LAT) * np.cos(LON + a), np.cos(LAT) * np.sin(LON + a)
v = 0.65 * noise3(sh + 0.12 * noise3(XYZ, 4, 3)[..., None], 2.2, 5, 0.5, (0.8, 0.8, 3.2)) + 0.35 * noise3(sh, 7, 4, 0.5, (0.5, 0.5, 3.5))
save("venus", ramp(v, [(0, (0.72, 0.53, 0.30)), (0.45, (0.88, 0.73, 0.47)), (0.8, (0.97, 0.88, 0.67)), (1, (1.0, 0.96, 0.83))]))

# ---- Merkür: kraterli gri-kahve yüzey
h = 0.55 * noise3(XYZ, 3, 6, 0.55) + 0.45 * noise3(XYZ, 9, 5, 0.6)
alb = 0.42 + 0.26 * h
relief = np.zeros((H, W), np.float32)
for r in np.sort(0.007 * (1 + rng.pareto(1.55, 1500)).clip(1, 20))[::-1]:
    p = rng.normal(size=3)
    p /= np.linalg.norm(p)
    pl = np.arcsin(p[2])
    y0, y1 = np.searchsorted(-lat, [-(pl + 3 * r), -(pl - 3 * r)])
    if y1 <= y0:
        continue
    d = np.arccos(np.clip(XYZ[y0:y1] @ p, -1, 1)) / r
    relief[y0:y1] = np.where(d < 1.0, relief[y0:y1] * 0.35, relief[y0:y1])
    relief[y0:y1] += -0.75 * np.exp(-(d / 0.72) ** 4) + 0.62 * np.exp(-((d - 1.02) / 0.17) ** 2)
    if rng.random() < 0.035 and r < 0.05:                     # genç kraterlerin parlak ışınları
        q = np.arctan2(XYZ[y0:y1] @ np.cross(p, [0.3, 0.5, 0.8]), XYZ[y0:y1] @ np.cross(p, [0.8, -0.2, 0.5]))
        alb[y0:y1] += 0.30 * np.exp(-d / 1.1) * (0.5 + 0.5 * np.cos(q * 9 + rng.random() * 6))
lit = np.roll(relief, 1, 1) - np.roll(relief, -1, 1)
alb = np.clip(alb - 0.20 * lit + 0.05 * relief, 0, 1)
save("merkur", ramp(alb, [(0, (0.13, 0.12, 0.11)), (0.5, (0.56, 0.52, 0.48)), (1, (0.98, 0.95, 0.90))]))

# ---- Güneş: benekli parlak yüzey, birkaç leke kümesi
g = 0.5 * noise3(XYZ, 11, 5, 0.65) + 0.32 * noise3(XYZ, 38, 3, 0.7) + 0.18 * noise3(XYZ, 3, 3)
spot = np.ones((H, W), np.float32)
fac = np.zeros((H, W), np.float32)
for la, lo in [(0.30, 0.9), (-0.24, 2.0), (0.20, 3.3), (-0.36, 4.3), (0.40, 5.3), (-0.17, 5.9)]:
    for k in range(6):
        b, l_, r = la + rng.normal(0, 0.028), lo + rng.normal(0, 0.075), 0.007 + 0.022 * rng.random() ** 2
        p = np.array([np.cos(b) * np.cos(l_), np.cos(b) * np.sin(l_), np.sin(b)])
        d = np.arccos(np.clip(XYZ @ p, -1, 1)) / r
        spot *= 1 - 0.45 * np.exp(-(d / 1.5) ** 4) - 0.38 * np.exp(-(d / 0.75) ** 4)
        fac += 0.10 * np.exp(-(d / 5) ** 2) * (0.4 + g)
v = np.clip(0.30 + 0.62 * g + fac, 0, 1) * spot
save("gunes", ramp(v, [(0, (0.28, 0.07, 0.01)), (0.25, (0.80, 0.30, 0.03)), (0.5, (1.0, 0.62, 0.13)), (0.75, (1.0, 0.80, 0.31)), (1, (1.0, 0.95, 0.66))]), 84)

# ---- Güneş yüzeyinin yakından görünüşü: kaynayan gaz hücreleri (her biri ~1 400 km), kenarları birleşen 40 000 km'lik kare
N, n = 512, 820
pts = rng.random((n, 2)) * N
d1, d2 = np.full((N, N), 1e9, np.float32), np.full((N, N), 1e9, np.float32)
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
wx = ni.gaussian_filter(rng.normal(size=(N, N)), 7, mode="wrap") * 95
wy = ni.gaussian_filter(rng.normal(size=(N, N)), 7, mode="wrap") * 95
for px, py in pts:
    dx = (xx + wx - px + N / 2) % N - N / 2
    dy = (yy + wy - py + N / 2) % N - N / 2
    d = np.hypot(dx, dy)
    d2 = np.where(d < d1, d1, np.minimum(d2, d))
    d1 = np.minimum(d1, d)
cell = np.clip((d2 - d1) / 7.5, 0, 1) ** 0.7
v = 0.30 + 0.52 * cell + 0.16 * ni.gaussian_filter(rng.normal(size=(N, N)), 20, mode="wrap") * 30
save("gunes-yakin", ramp(np.clip(v, 0, 1), [(0, (0.55, 0.16, 0.01)), (0.35, (0.93, 0.45, 0.06)), (0.65, (1.0, 0.70, 0.20)), (1, (1.0, 0.92, 0.55))]), 80)
