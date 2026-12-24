"""Takımyıldız ve burç sayfalarının gökyüzü verisini hazırlar: varliklar/js/gokyuzu.js

Kaynaklar:
  Yıldızların yeri, parlaklığı, rengi ve takımyıldız çizgileri: d3-celestial (Hipparcos kataloğu; Olaf Frohn, BSD-3).
      npm pack d3-celestial && tar xzf d3-celestial-*.tgz   →  package/data
  Takımyıldız sınırları: Uluslararası Astronomi Birliği (IAU, Delporte 1930); astropy get_constellation (Roman 1987).

Koordinatlar J2000 ekliptiğindedir (boylam, enlem; derece). 2. sayfanınkiler J2000 sağ açıklık ve dik açıklıktır.
Kullanım:  pip install astropy numpy ;  python araclar/gokyuzu_verisi.py <package/data klasörü>
"""
import json
import pathlib
import sys
import numpy as np
import astropy.units as u
from astropy.coordinates import SkyCoord, get_constellation

SRC = pathlib.Path(sys.argv[1])
DST = pathlib.Path(__file__).resolve().parent.parent / "varliklar" / "js" / "gokyuzu.js"
BURC = ["Psc", "Ari", "Tau", "Gem", "Cnc", "Leo", "Vir", "Lib", "Sco", "Oph", "Sgr", "Cap", "Aqr"]
AD = ["Balık", "Koç", "Boğa", "İkizler", "Yengeç", "Aslan", "Başak", "Terazi", "Akrep", "Yılancı", "Yay", "Oğlak", "Kova"]
EPS = np.radians(23.4392911)


def ekliptik(ra, dec):
    a, d = np.radians(ra), np.radians(dec)
    x, y, z = np.cos(d) * np.cos(a), np.cos(d) * np.sin(a), np.sin(d)
    y, z = y * np.cos(EPS) + z * np.sin(EPS), -y * np.sin(EPS) + z * np.cos(EPS)
    return np.degrees(np.arctan2(y, x)) % 360, np.degrees(np.arcsin(z))


def ekvator(lam):                                   # ekliptik üzerindeki noktanın sağ açıklığı ve dik açıklığı
    l = np.radians(lam)
    x, y, z = np.cos(l), np.sin(l) * np.cos(EPS), np.sin(l) * np.sin(EPS)
    return np.degrees(np.arctan2(y, x)) % 360, np.degrees(np.arcsin(z))


# ekliptiğin takımyıldız sınırlarını kestiği boylamlar
lam = np.arange(0, 360, 0.005)
ra, dec = ekvator(lam)
kod = get_constellation(SkyCoord(ra * u.deg, dec * u.deg, frame="icrs"), short_name=True)
gec = [(str(kod[i]), round(float(lam[i]), 2)) for i in range(1, len(kod)) if kod[i] != kod[i - 1]]
sinir = {k: b for k, b in gec}
assert set(sinir) == set(BURC) and len(gec) == 13, gec

yildiz = []
for f in json.load(open(SRC / "stars.6.json"))["features"]:
    r, d = f["geometry"]["coordinates"]
    bv = f["properties"]["bv"]
    yildiz.append((r % 360, d, f["properties"]["mag"], float(bv) if bv else 0.4))
Y = np.array(yildiz)
L, B = ekliptik(Y[:, 0], Y[:, 1])


def renk(bv):                                       # 0 mavi-beyaz · 1 beyaz · 2 sarı · 3 turuncu
    return 0 if bv < 0.0 else 1 if bv < 0.5 else 2 if bv < 1.1 else 3


cizgi = {f["id"]: f["geometry"]["coordinates"] for f in json.load(open(SRC / "constellations.lines.json"))["features"]}
burc = []
for k, ad in zip(BURC, AD):
    nokta, no, kol = [], {}, []
    for parca in cizgi[k]:
        s = []
        for r, d in parca:
            a = (round(r, 3), round(d, 3))
            if a not in no:
                j = int(np.argmin(((Y[:, 0] - r % 360 + 180) % 360 - 180) ** 2 * np.cos(np.radians(d)) ** 2 + (Y[:, 1] - d) ** 2))
                no[a] = len(nokta)
                l, b = ekliptik(r, d)
                nokta.append([round(float(l), 1), round(float(b), 1), round(float(Y[j, 2]), 1), renk(Y[j, 3])])
            s.append(no[a])
        kol.append(s)
    burc.append({"ad": ad, "bas": sinir[k], "yildiz": nokta, "cizgi": kol})
burc.sort(key=lambda b: b["bas"])

# adların yeri: şekil çizgilerinin, sınırların ve Güneş'in yolunun üstüne binmeyen, dilimin ortasına en yakın boşluk
fark = lambda a, b: (a - b + 180) % 360 - 180
dolu = []
for b in burc:
    for c in b["cizgi"]:
        for i, j in zip(c, c[1:]):
            p, q = b["yildiz"][i], b["yildiz"][j]
            dolu += [(p[0] + fark(q[0], p[0]) * w, p[1] + (q[1] - p[1]) * w) for w in np.linspace(0, 1, 25)]
dolu = np.array(dolu)
konan = []
for n in sorted(range(13), key=lambda n: (burc[(n + 1) % 13]["bas"] - burc[n]["bas"]) % 360):
    b = burc[n]
    gen = (burc[(n + 1) % 13]["bas"] - b["bas"]) % 360
    orta, yari, iyi = b["bas"] + gen / 2, 0.95 * len(b["ad"]) + 0.8, None
    for dl in np.arange(-gen / 2, gen / 2 + 0.1, 0.5):
        for y in np.arange(-17, 24, 0.5):
            if abs(y) < 3.6:
                continue
            x = orta + dl
            u = np.abs(fark(dolu[:, 0], x)) < yari
            v = np.abs(dolu[:, 1] - y) < 2.3
            bedel = 3 * np.sum(u & v) + 0.35 * abs(dl) + 0.25 * abs(y) + (0.6 if y > 0 else 0)
            bedel += sum(60 for k in konan if abs(fark(k[0], x)) < yari + k[2] and abs(k[1] - y) < 4.6)
            if iyi is None or bedel < iyi[0]:
                iyi = (bedel, x, y)
    b["yaz"] = [round(float(iyi[1] % 360), 1), round(float(iyi[2]), 1)]
    konan.append((iyi[1], iyi[2], yari))
    print(b["ad"], b["yaz"], round(float(iyi[0]), 1))

arka = [[round(float(L[i]), 1), round(float(B[i]), 1), round(float(Y[i, 2]), 1), renk(Y[i, 3])]
        for i in np.argsort(Y[:, 2]) if Y[i, 2] < 4.4 and abs(B[i]) < 42]
# 2. sayfa: ünlü takımyıldızların şekilleri ve bütün gökyüzü (J2000 sağ açıklık, dik açıklık)
UNLU = ["UMa", "UMi", "Cas", "Ori", "Tau", "CMa", "Sco", "Cyg"]
unlu, sekil = {}, []
for k in UNLU:
    nokta, no, kol = [], {}, []
    for parca in cizgi[k]:
        c = []
        for r, d in parca:
            a = (round(r % 360, 2), round(d, 2))
            if a not in no:
                q = int(np.argmin(((Y[:, 0] - a[0] + 180) % 360 - 180) ** 2 * np.cos(np.radians(d)) ** 2 + (Y[:, 1] - d) ** 2))
                no[a] = len(nokta)
                sekil.append(q)
                nokta.append([a[0], a[1], round(float(Y[q, 2]), 1), renk(Y[q, 3])])
            c.append(no[a])
        kol.append(c)
    unlu[k] = {"yildiz": nokta, "cizgi": kol}
ulker = (np.abs(Y[:, 0] - 56.8) < 0.9) & (np.abs(Y[:, 1] - 24.1) < 0.8)
gok = [[round(float(Y[i, 0]), 1 + bool(ulker[i])), round(float(Y[i, 1]), 1 + bool(ulker[i])), round(float(Y[i, 2]), 1), renk(Y[i, 3])]
       for i in np.argsort(Y[:, 2]) if (Y[i, 2] < 5.0 or ulker[i]) and i not in set(sekil)]

js = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
DST.write_text(
    "// Gökyüzü verisi; araclar/gokyuzu_verisi.py üretir, elle değiştirilmez.\n"
    "// Yıldızlar ve çizgiler: d3-celestial (Hipparcos; LISANS-d3-celestial.txt). Sınırlar: IAU. Yıldız: [boylam, enlem, parlaklık (kadir), renk].\n"
    "window.GOKYUZU = {\n  // Güneş'in önünden geçtiği 13 takımyıldız; bas: Güneş'in girdiği boylam (J2000 ekliptik); yaz: adın yeri\n  burc: [\n    "
    + ",\n    ".join(js(b) for b in burc) + "],\n  arka: " + js(arka) + ",\n  // 2. sayfa: [sağ açıklık, dik açıklık, parlaklık, renk]\n  unlu: {\n    "
    + ",\n    ".join(f'"{k}": {js(v)}' for k, v in unlu.items()) + "},\n  gok: " + js(gok) + "\n};\n", encoding="utf-8")
print([(b["ad"], b["bas"]) for b in burc], len(arka), len(gok), DST.stat().st_size)
