"""Samanyolu'nun yukarıdan (kuzey galaktik kutbundan) görünen dokusunu üretir: varliklar/img/samanyolu.webp

Görsel fotoğraf değildir (galaksimizi dışarıdan kimse fotoğraflayamaz); gökbilimin çizdiği haritaya göre hesaplanır:
  - çubuklu merkez: yarı uzunluk ~4,5 kpc, Güneş–merkez doğrultusuyla ~28° açı
  - dört ana kol, eğim açısı ~12,5°: Kalkan–Erboğa ve Kahraman (güçlü), Yay–Karina ve Cetvel–Dış (zayıf)
  - Güneş merkezden 8,2 kpc (~26–27 bin ışık yılı) uzakta, Yay ve Kahraman kolları arasındaki kısa Orion (Yerel) kolunda
Dokuda Güneş +x yönündedir (sağ, orta). Kuzeyden bakınca galaksi saat yönünde döner; kollar dönüşün gerisinde kalır.

Kullanım:  python araclar/samanyolu_dokusu.py      (numpy, scipy, pillow)
"""
import pathlib
import numpy as np
from PIL import Image
from scipy import ndimage as ni

N = 1800                 # doku kenarı (piksel)
HALF = 17.0              # dokunun yarı kenarı (kpc); js/samanyolu.js'teki YARI ile aynı olmalı
PITCH = np.radians(12.5)
R_SUN = 8.2
rng = np.random.default_rng(1931)

ax = (np.arange(N) + 0.5) / N * 2 * HALF - HALF
X, Y = np.meshgrid(ax.astype(np.float32), ax.astype(np.float32))      # Y aşağı doğru; açı saat yönünde büyür
R = np.hypot(X, Y) + 1e-3
B = np.arctan2(Y, X)                                                  # Güneş'e göre açı (dönüş yönünde +)
PX = 2 * HALF / N                                                     # kpc / piksel


# ---------------------------------------------------------------- gürültü
def grid_noise(shape, wrap0=False):
    g = rng.random(shape).astype(np.float32)
    if wrap0:
        g[-1] = g[0]
    return g


def iso(cells, octaves=5, gain=0.55):
    out, amp, tot = np.zeros((N, N), np.float32), 1.0, 0.0
    for o in range(octaves):
        c = int(cells * 2 ** o) + 3
        g = grid_noise((c, c))
        cy = (np.arange(N) / N * (c - 3) + 1)
        out += amp * ni.map_coordinates(g, np.meshgrid(cy, cy, indexing="ij"), order=1 if o > 3 else 3, mode="nearest")
        tot += amp
        amp *= gain
    return out / tot


def spiral(ns, nr, octaves=4, gain=0.55, warp=None):
    """Kol boyunca uzayan gürültü: s kolu dikine kesen (2π'de dönemli), ln R kol boyunca ilerleyen koordinattır."""
    s = (B + np.log(R) / np.tan(PITCH)) / (2 * np.pi)
    if warp is not None:
        s = s + warp
    s = s % 1.0
    lr = np.log(R / 0.3) / np.log(HALF * 1.5 / 0.3)
    out, amp, tot = np.zeros((N, N), np.float32), 1.0, 0.0
    for o in range(octaves):
        a, b = ns * 2 ** o, nr * 2 ** o
        g = grid_noise((a, b + 2))
        out += amp * ni.map_coordinates(g, [s * a, np.clip(lr, 0, 1) * b], order=1, mode="grid-wrap")
        tot += amp
        amp *= gain
    return out / tot


def norm(a):
    lo, hi = np.percentile(a, [1, 99])
    return np.clip((a - lo) / (hi - lo), 0, 1)


n_big, n_mid, n_fine = norm(iso(5)), norm(iso(14)), norm(iso(46, 4, 0.7))
wob = (n_big - 0.5) * 0.050 + (n_mid - 0.5) * 0.030 + (n_fine - 0.5) * 0.012
n_fil = norm(spiral(26, 40, 4, 0.6, wob))
n_dust = norm(spiral(34, 60, 4, 0.65, wob * 1.6))


# ---------------------------------------------------------------- kollar
def arm(r0, width, off=0.0, pitch=PITCH):
    """r0: kolun Güneş doğrultusundaki (B = 0) yarıçapı. Kol çizgisine dik uzaklığa göre Gauss profili."""
    q = np.log(R / r0) / np.tan(pitch) + B + wob * 7
    d = (q + np.pi) % (2 * np.pi) - np.pi                             # en yakın sarıma göre faz
    dist = R * np.sin(pitch) * d - off
    w = width * (0.80 + 0.085 * R) * (0.8 + 0.45 * n_big)
    return np.exp(-(dist / w) ** 2)


ratio = np.exp(np.pi / 2 * np.tan(PITCH))
R_PER = 10.0
arms = [(R_PER / ratio ** 2, 0.62, 1.0),    # Kalkan–Erboğa
        (R_PER / ratio, 0.50, 0.70),        # Yay–Karina
        (R_PER, 0.62, 1.0),                 # Kahraman
        (R_PER * ratio, 0.52, 0.66)]        # Cetvel–Dış
A = sum(k * arm(r, w) for r, w, k in arms)
core_a = sum(k * arm(r, w * 0.42) for r, w, k in arms)
dust = sum(k * arm(r, w * 0.30, off=-0.55 * (0.55 + 0.055 * 8)) for r, w, k in arms)     # kolların iç kenarında

# Orion (Yerel) kolu: Yay ile Kahraman arasında kısa bir kol
tp = np.tan(np.radians(11.4))
d_loc = (R - 8.45 * np.exp(-B * tp)) * np.cos(np.radians(11.4))
taper = 1 / (1 + np.exp((np.abs(B - 0.22) - 0.62) / 0.09))
local = np.exp(-(d_loc / 0.42) ** 2) * taper
A, core_a = A + 0.72 * local, core_a + 0.62 * np.exp(-(d_loc / 0.24) ** 2) * taper

ramp = 1 / (1 + np.exp(-(R - 3.6) / 0.45))                            # kollar çubuğun ucunda başlar
edge = 1 / (1 + np.exp((R - 14.6 - 1.6 * (n_big - 0.5)) / 0.75))
A, core_a, dust = A * ramp, core_a * ramp, dust * ramp

# ---------------------------------------------------------------- çubuk ve şişkin merkez
th = np.radians(28)
xb, yb = X * np.cos(th) + Y * np.sin(th), -X * np.sin(th) + Y * np.cos(th)
bar = np.exp(-(np.abs(xb / 3.6) ** 2.6 + np.abs(yb / 0.95) ** 2.0))
bulge = np.exp(-(np.hypot(xb / 1.25, yb / 0.95)) ** 1.25)
bar_dust = np.exp(-((yb - 0.42 * np.sign(xb) * np.clip(np.abs(xb) / 2.2, 0, 1)) / (0.07 + 0.13 * n_mid)) ** 2) \
    * np.clip((np.abs(xb) - 0.7) / 0.8, 0, 1) * np.clip((4.3 - np.abs(xb)) / 0.8, 0, 1)

# ---------------------------------------------------------------- ışık (doğrusal RGB)
disk = np.exp(-R / 4.3) * edge * (1 - 0.55 * np.exp(-(R / 3.6) ** 4))      # çubuğun iki yanı daha sönük
fil = 0.35 + 1.1 * n_fil ** 1.4
clump = 0.55 + 0.9 * n_mid * n_fine
img = np.zeros((N, N, 3), np.float32)


def add(m, col):
    for c in range(3):
        img[..., c] += m * col[c]


add(0.62 * disk * (0.6 + 0.4 * n_big + 0.5 * n_fil * n_mid), (1.0, 0.86, 0.70))
add(0.075 * edge * np.exp(-R / 9) * (0.4 + 1.2 * n_fil * n_mid), (0.62, 0.76, 1.10))        # kollar arası soluk mavi ışık                               # yaşlı yıldızlar
arm_fall = np.exp(-np.clip(R - 3.5, 0, None) / 8.5) * edge
add(0.36 * A * arm_fall * fil * clump, (0.62, 0.78, 1.10))                               # kolların mavi ışığı
add(0.42 * core_a * arm_fall * fil ** 1.3 * clump ** 1.6, (0.72, 0.86, 1.12))
add(1.05 * bar * (0.75 + 0.5 * n_mid), (1.0, 0.80, 0.54))
add(1.55 * bulge, (1.0, 0.86, 0.62))
add(1.5 * np.exp(-(R / 0.42) ** 1.3), (1.0, 0.95, 0.85))

# toz şeritleri: ışığı soğurur, maviyi daha çok (kızarma)
tau = 1.35 * dust * (0.25 + 1.3 * n_dust ** 1.5) + 0.85 * (n_dust ** 3) * np.clip(A, 0, 1) * ramp + 0.75 * bar_dust * (0.15 + 1.1 * n_dust * n_fine + 0.4 * n_mid)
tau += 0.55 * n_dust ** 2 * n_mid * ramp
for c, k in enumerate((0.80, 1.0, 1.28)):
    img[..., c] *= np.exp(-tau * k)

# ---------------------------------------------------------------- pembe bulutsular (yeni yıldız doğan bölgeler)
p = np.clip(core_a, 0, 1.2) ** 2 * arm_fall * (n_mid ** 2) * (R > 3.8) * (R < 14)
p = p.ravel() / p.sum()
hii = np.zeros((N, N), np.float32)
idx = rng.choice(N * N, 420, p=p)
np.add.at(hii, (idx // N, idx % N), rng.pareto(1.7, 420).clip(0.15, 5).astype(np.float32))
add(ni.gaussian_filter(hii, 2.6) * 9.0 * 0.55, (1.0, 0.30, 0.46))
add(ni.gaussian_filter(hii, 1.0) * 1.6 * 0.6, (1.0, 0.62, 0.72))


# ---------------------------------------------------------------- tek tek yıldızlar
def stars(dens, count, col, lo, hi, a, blur=0.0):
    q = dens.ravel().astype(np.float64)
    q /= q.sum()
    i = rng.choice(N * N, count, p=q)
    f = (lo * (1 + rng.pareto(a, count))).clip(0, hi).astype(np.float32)
    m = np.zeros((N, N), np.float32)
    np.add.at(m, (i // N, i % N), f)
    add(ni.gaussian_filter(m, blur) if blur else m, col)


att = np.exp(-tau)
stars((0.35 * disk + 0.02 * edge * np.exp(-R / 9)) * att, 160000, (1.0, 0.88, 0.72), 0.022, 0.5, 2.2)
stars((A ** 1.5) * arm_fall * fil * att, 220000, (0.74, 0.87, 1.10), 0.034, 0.8, 2.0)
stars((core_a ** 2) * arm_fall * fil * att, 2600, (0.80, 0.90, 1.10), 1.2, 9.0, 1.7, blur=0.75)     # parlak mavi devler
stars(edge * np.exp(-R / 7), 1200, (1.0, 0.86, 0.70), 0.9, 5.0, 2.0, blur=0.7)

# ---------------------------------------------------------------- hafif parıltı, ton eşleme, kayıt
glow = np.stack([ni.zoom(ni.gaussian_filter(img[::4, ::4, c], 9), 4, order=1)[:N, :N] for c in range(3)], -1)
img = img + 0.22 * glow
img *= (1 / (1 + np.exp((R - 15.9) / 0.28)))[..., None]
out = np.arcsinh(img * 9.0) / np.arcsinh(9.0 * 3.3)
sat = 1.5
lum = out.mean(-1, keepdims=True)
out = np.clip(lum + (out - lum) * sat, 0, 1) ** 1.10
out[R > HALF - 0.2] = 0
dst = pathlib.Path(__file__).resolve().parent.parent / "varliklar" / "img" / "samanyolu.webp"
im = Image.fromarray((out * 255 + 0.5).astype(np.uint8))
im.save(dst, quality=84, method=5)
print(dst, dst.stat().st_size // 1024, "KB")
