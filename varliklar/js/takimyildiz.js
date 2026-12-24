// 2. sayfa: gökyüzünün en meşhur takımyıldızları.
// Sekiz takımyıldız sırayla gösterilir; bakış, gerçek gökyüzünde birinden ötekine kayar. Görselin sağ yarısına dokununca sonraki,
// sol yarısına dokununca önceki gelir. Hiç dokunulmazsa sıra kendiliğinden ilerler; ilk dokunuştan sonra yalnız dokununca değişir.
// Yıldızların yerleri, parlaklıkları ve renkleri gerçektir (Hipparcos; gokyuzu.js). Çizgiler yaygın kullanılan şekillerdir.
//
// Bilgilerin kaynağı: Sirius 8,6 ışık yılı (Hipparcos); Antares'in çapı Güneş'inkinin yaklaşık 700 katı (Ohnaka ve ark. 2013: 680).
(function () {
  var TAU = 2 * Math.PI, W = 904, H = 496, RAD = Math.PI / 180, yumusak = Sahne.yumusak, yazi = Sahne.yazi, i;
  function ara(a, b, u) { return a + (b - a) * u; }

  // yon: bakışın ortası [sağ açıklık, dik açıklık]; don: ekranda dönüş (derece); olc: 1 derece kaç birim
  // adlar: [ad, sağ açıklık, dik açıklık, x, y, hiza]
  var T = [
    { k: 'UMa', ad: 'Büyük Ayı', yon: [171, 51.5], don: 0, olc: 10.3, gor: 'İlkbahar akşamları en yüksekte',
      bilgi: ['Yedi parlak yıldızı bir kepçeye', 'benzer: Büyük Kepçe. Merak’tan', 'Dubhe’ye uzanan çizgi Kutup', 'Yıldızı’nı gösterir.'],
      kepce: [[165.93, 61.75], [165.46, 56.38], [178.46, 53.69], [183.86, 57.03], [193.51, 55.96], [200.98, 54.93], [206.89, 49.31]], ok: [[165.93, 61.75], [37.95, 89.26]],
      adlar: [['Dubhe', 165.93, 61.75, 14, -6, 'left'], ['Merak', 165.46, 56.38, 14, 14, 'left'], ['Mizar', 200.98, 54.93, 4, -14, 'center'], ['Alkaid', 206.89, 49.31, -4, 24, 'center']] },
    { k: 'UMi', ad: 'Küçük Ayı', yon: [236, 80.5], don: 0, olc: 19, gor: 'Bütün yıl görünür',
      bilgi: ['Kuyruğunun ucundaki Kutup', 'Yıldızı neredeyse tam kuzeydedir;', 'bütün gök onun çevresinde', 'dönüyor gibi görünür.'],
      adlar: [['Kutup Yıldızı', 37.95, 89.26, 16, 6, 'left'], ['Kochab', 222.68, 74.16, 16, 6, 'left'], ['Pherkad', 230.18, 71.83, 0, 25, 'center']] },
    { k: 'Cas', ad: 'Koltuk', yon: [15, 60.2], don: 0, olc: 24, gor: 'Bütün yıl görünür',
      bilgi: ['Beş parlak yıldızı W harfi çizer.', 'Kutup Yıldızı’na göre Büyük Ayı’nın', 'karşı tarafındadır. Öteki adı', 'Kraliçe’dir.'],
      adlar: [['Schedar', 10.13, 56.54, 0, 28, 'center'], ['Caph', 2.29, 59.15, 16, 5, 'left'], ['Segin', 28.6, 63.67, 0, -16, 'center'], ['Ruchbah', 21.45, 60.24, 0, 27, 'center']] },
    { k: 'Ori', ad: 'Avcı', yon: [83.5, 4.5], don: 0, olc: 13.4, gor: 'Kış akşamları',
      bilgi: ['Betelgeuse kızıl, Rigel mavimsidir:', 'yıldızın rengi sıcaklığını gösterir.', 'Mavi yıldız kızıl yıldızdan daha', 'sıcaktır.'],
      adlar: [['Betelgeuse', 88.79, 7.41, -18, 6, 'right'], ['Bellatrix', 81.28, 6.35, 13, -8, 'left'], ['Rigel', 78.63, -8.2, 20, 6, 'left'], ['Saiph', 86.94, -9.67, -15, 6, 'right'], ['Kemer', 85.19, -1.94, -16, 8, 'right']] },
    { k: 'Tau', ad: 'Boğa', yon: [68.5, 15.5], don: 0, olc: 13.2, gor: 'Kış akşamları',
      bilgi: ['Aldebaran, Boğa’nın kızıl gözüdür.', 'Omzundaki Ülker (Süreyya), yüzlerce', 'yıldızı olan genç bir kümedir.'],
      adlar: [['Aldebaran', 68.98, 16.51, -17, 12, 'right'], ['Elnath', 81.57, 28.61, 0, -15, 'center'], ['Ülker', 56.8, 24.1, 0, -18, 'center']] },
    { k: 'CMa', ad: 'Büyük Köpek', yon: [103.5, -21.5], don: 0, olc: 18, gor: 'Kış akşamları',
      bilgi: ['Sirius (Akyıldız, Şi’râ) gece', 'göğünün en parlak yıldızıdır.', 'Bize uzaklığı yalnız 8,6 ışık yılıdır.'],
      adlar: [['Sirius', 101.29, -16.72, 26, 2, 'left'], ['Mirzam', 95.67, -17.96, 15, 6, 'left'], ['Adhara', 104.66, -28.97, 12, 20, 'left'], ['Wezen', 107.1, -26.39, -14, 2, 'right']] },
    { k: 'Sco', ad: 'Akrep', yon: [253.5, -31.5], don: 0, olc: 15, gor: 'Yaz akşamları, güney ufkunda',
      bilgi: ['Kalbindeki Antares kızıl bir', 'üstdevdir: çapı Güneş’inkinin', 'yaklaşık 700 katıdır.'],
      adlar: [['Antares', 247.35, -26.43, -17, 0, 'right'], ['Shaula', 263.4, -37.1, 4, -16, 'center'], ['Dschubba', 240.08, -22.62, 14, 6, 'left']] },
    { k: 'Cyg', ad: 'Kuğu', yon: [303.5, 40.5], don: 0, olc: 14.2, gor: 'Yaz akşamları tepede',
      bilgi: ['Samanyolu boyunca uçan bir kuşa', 'benzer. Gagasındaki Albireo,', 'teleskopla bakınca biri sarı, biri', 'mavi iki yıldızdır.'],
      adlar: [['Deneb', 310.36, 45.28, -8, -17, 'center'], ['Sadr', 305.56, 40.26, 15, -4, 'left'], ['Albireo', 292.68, 27.96, 14, 8, 'left']] }];
  var N = T.length, CX = 572, CY = 250;                                // takımyıldızın ekrandaki yeri; solda yazı durur

  function yon(ra, de) { var a = ra * RAD, d = de * RAD; return [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d)]; }
  function dordey(t) {                                                 // bakış yönü → dördey: ekranın sağı, yukarısı ve arkası
    var a = t.yon[0] * RAD, d = t.yon[1] * RAD, r = t.don * RAD, c = Math.cos(r), s = Math.sin(r);
    var sag = [Math.sin(a), -Math.cos(a), 0], yuk = [-Math.sin(d) * Math.cos(a), -Math.sin(d) * Math.sin(a), Math.cos(d)], f = yon(t.yon[0], t.yon[1]);
    var x = [0, 1, 2].map(function (n) { return c * sag[n] + s * yuk[n]; }), y = [0, 1, 2].map(function (n) { return c * yuk[n] - s * sag[n]; }), z = [-f[0], -f[1], -f[2]];
    var iz = x[0] + y[1] + z[2];
    if (iz > 0) { s = 2 * Math.sqrt(iz + 1); return [s / 4, (y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s]; }
    if (x[0] > y[1] && x[0] > z[2]) { s = 2 * Math.sqrt(1 + x[0] - y[1] - z[2]); return [(y[2] - z[1]) / s, s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s]; }
    if (y[1] > z[2]) { s = 2 * Math.sqrt(1 + y[1] - x[0] - z[2]); return [(z[0] - x[2]) / s, (y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s]; }
    s = 2 * Math.sqrt(1 + z[2] - x[0] - y[1]); return [(x[1] - y[0]) / s, (z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4];
  }
  function karis(p, q, u) {                                            // iki bakış arasında en kısa yoldan dönüş
    var c = p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3], g = c < 0 ? -1 : 1, a = Math.acos(Math.min(1, Math.abs(c))), s = Math.sin(a);
    var m = s < 1e-5 ? 1 - u : Math.sin((1 - u) * a) / s, n = (s < 1e-5 ? u : Math.sin(u * a) / s) * g;
    return p.map(function (v, k) { return m * v + n * q[k]; });
  }
  T.forEach(function (t) {
    t.q = dordey(t);
    var v = GOKYUZU.unlu[t.k]; t.cizgi = v.cizgi; t.yildiz = v.yildiz.map(function (s) { return { v: yon(s[0], s[1]), m: s[2], renk: s[3] }; });
    t.uzun = 0; t.cizgi.forEach(function (c) { t.uzun += c.length - 1; });
    t.adlar.forEach(function (a) { a.v = yon(a[1], a[2]); });
    ['kepce', 'ok'].forEach(function (n) { if (t[n]) t[n] = t[n].map(function (p) { return yon(p[0], p[1]); }); });
  });

  var RENK = ['190,212,255', '232,238,255', '255,240,208', '255,176,112'];
  var ARKA = GOKYUZU.gok.map(function (s) { return { v: yon(s[0], s[1]), r: Math.max(0.8, 2.6 - 0.36 * s[2]), a: Math.max(0.45, 1.15 - 0.13 * s[2]), renk: s[3], f: s[0] * 7 % TAU }; });
  function leke(n, duraklar) {                                         // yumuşak ışık bir kez çizilir, sonra resim olarak basılır
    var c = document.createElement('canvas'); c.width = c.height = n;
    var x = c.getContext('2d'), g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    duraklar.forEach(function (d) { g.addColorStop(d[0], 'rgba(' + d[1] + ')'); });
    x.fillStyle = g; x.fillRect(0, 0, n, n); return c;
  }
  var PARLAK = RENK.map(function (r) { return leke(128, [[0, '255,255,255,1'], [0.10, '255,255,255,0.95'], [0.17, r + ',0.7'], [0.42, r + ',0.17'], [1, r + ',0']]); });
  var BULUT = leke(64, [[0, '170,185,235,1'], [0.5, '140,160,225,0.35'], [1, '120,140,215,0']]);
  // Samanyolu kuşağı: gökada düzleminin gerçek yeri; merkez yönünde (Yay, Akrep) daha parlak
  var SAMAN = [], e1 = yon(266.405, -28.936), kut = yon(192.859, 27.128), r1 = Sahne.rasgele(29);
  var e2 = [kut[1] * e1[2] - kut[2] * e1[1], kut[2] * e1[0] - kut[0] * e1[2], kut[0] * e1[1] - kut[1] * e1[0]];
  for (i = 0; i < 360; i += 3.5) {
    var ci = Math.cos(i * RAD), si = Math.sin(i * RAD), kay = (r1() - 0.5) * 0.1;
    SAMAN.push({ v: [0, 1, 2].map(function (n) { return e1[n] * ci + e2[n] * si + kut[n] * kay; }), r: 5 + 4 * r1() + 3 * Math.max(0, ci), a: 0.05 + 0.055 * Math.pow(Math.max(0, ci), 2) + 0.035 * r1() });
  }

  // ---------------------------------------------------------------- bakış (stereografik izdüşüm)
  var X, Y, Z, olc = 12;
  function bakis(q) {
    var n = Math.hypot(q[0], q[1], q[2], q[3]), w = q[0] / n, x = q[1] / n, y = q[2] / n, z = q[3] / n;
    X = [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y)];
    Y = [2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x)];
    Z = [2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
  }
  function ekran(v) {
    var d = -(v[0] * Z[0] + v[1] * Z[1] + v[2] * Z[2]); if (d < -0.2) return null;
    var k = 2 * olc / RAD / (1 + d);
    return [CX + k * (v[0] * X[0] + v[1] * X[1] + v[2] * X[2]), CY - k * (v[0] * Y[0] + v[1] * Y[1] + v[2] * Y[2])];
  }

  // ---------------------------------------------------------------- sıra
  var BEKLE = 9, YOL = 2.1, sakin = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var simdi = 0, eski = 0, q0 = T[0].q, o0 = T[0].olc, sure = 0, elle = false;      // sure: bu takımyıldıza geçeli kaç saniye oldu
  function bak() { return karis(q0, T[simdi].q, yumusak(sure / YOL)); }
  function gec(d) { q0 = bak(); o0 = olc; eski = simdi; simdi = (simdi + d + N) % N; sure = sakin ? YOL + 9 : 0; }
  document.getElementById('b-takimyildiz-ileri').addEventListener('click', function () { elle = true; gec(1); });
  document.getElementById('b-takimyildiz-geri').addEventListener('click', function () { elle = true; gec(-1); });

  function sekil(ctx, s, ac, sol) {                                    // ac: çizgilerin ne kadarı çizildi; sol: görünürlük
    if (sol < 0.01) return;
    var p = s.yildiz.map(function (y) { return ekran(y.v); }), n = 0;
    ctx.lineCap = 'round'; ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,217,138,' + ((s.kepce ? 0.42 : 0.72) * sol).toFixed(3) + ')';
    s.cizgi.forEach(function (c) {
      for (var k = 1; k < c.length; k++) {
        var u = Math.max(0, Math.min(1, ac * s.uzun - n++)), a = p[c[k - 1]], b = p[c[k]]; if (!u || !a || !b) continue;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(ara(a[0], b[0], u), ara(a[1], b[1], u)); ctx.stroke();
      }
    });
    if (!s.kepce) return;
    var kp = s.kepce.map(ekran); if (kp.indexOf(null) >= 0) return;
    ctx.lineWidth = 2.8; ctx.strokeStyle = 'rgba(255,217,138,' + (0.95 * sol * ac).toFixed(3) + ')'; ctx.beginPath();
    [3, 0, 1, 2, 3, 4, 5, 6].forEach(function (n, m) { ctx[m ? 'lineTo' : 'moveTo'](kp[n][0], kp[n][1]); }); ctx.stroke();
  }
  function yildizlar(ctx, s, t, sol) {
    s.yildiz.forEach(function (y, k) {
      var p = ekran(y.v); if (!p || p[0] < -40 || p[0] > W + 40 || p[1] < -40 || p[1] > H + 40) return;
      var r = Math.max(5, 29 - 5.4 * y.m) * ara(0.72, 1, sol) * (1 + 0.05 * Math.sin(t * 2.3 + k * 1.7));
      ctx.drawImage(PARLAK[y.renk], p[0] - r, p[1] - r, 2 * r, 2 * r);
    });
  }
  function kutba(ctx, ok, t, a) {                                      // Dubhe'den Kutup Yıldızı'na giden ok, görselin üst kenarına kadar
    var p = ekran(ok[0]), r = ekran(ok[1]), b = Math.atan2(r[1] - p[1], r[0] - p[0]), c = Math.cos(b), s = Math.sin(b);
    var k = Math.min(Math.hypot(r[0] - p[0], r[1] - p[1]) - 14, (p[1] - 34) / Math.max(0.2, -s));
    ctx.strokeStyle = ctx.fillStyle = 'rgba(150,205,255,' + (0.9 * a).toFixed(3) + ')'; ctx.lineWidth = 1.7; ctx.setLineDash([6, 6]); ctx.lineDashOffset = sakin ? 0 : -(t * 14 % 12);
    ctx.beginPath(); ctx.moveTo(p[0] + 14 * c, p[1] + 14 * s); ctx.lineTo(p[0] + k * c, p[1] + k * s); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.translate(p[0] + (k + 6) * c, p[1] + (k + 6) * s); ctx.rotate(b); ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-7, -5); ctx.lineTo(-7, 5); ctx.fill(); ctx.restore();
    ctx.textAlign = 'left'; yazi(ctx, 'Kutup Yıldızı’na', p[0] + k * c + 14, p[1] + k * s + 6, 15.5, 400, 'rgba(180,220,255,' + a.toFixed(3) + ')', a);
  }
  function bilgi(ctx, s, a) {                                          // solda ad ve bilgi
    if (a < 0.01) return;
    ctx.textAlign = 'left'; yazi(ctx, s.ad, 26, 48, 30, 700, 'rgba(255,226,160,' + a.toFixed(3) + ')', a);
    s.bilgi.forEach(function (b, n) { yazi(ctx, b, 26, 80 + 23 * n, 17, 400, 'rgba(224,232,251,' + a.toFixed(3) + ')', a); });
    yazi(ctx, s.gor, 26, 89 + 23 * s.bilgi.length, 16, 700, 'rgba(168,212,255,' + a.toFixed(3) + ')', a);
  }

  Sahne('c-takimyildiz', function (ctx, t, dt) {
    if (t === 0 && dt === 0) { simdi = eski = 0; q0 = T[0].q; o0 = T[0].olc; sure = YOL; elle = false; }                  // sayfaya yeni girildi
    sure += dt;
    if (!elle && !sakin && sure > YOL + BEKLE) gec(1);
    var S = T[simdi], u = yumusak(sure / YOL), s, p, r;
    olc = o0 * Math.pow(S.olc / o0, u) * (1 - 0.3 * Math.sin(Math.PI * u)); bakis(bak());

    // gökyüzü
    Sahne.gok(ctx, [], t);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < SAMAN.length; i++) {
      s = SAMAN[i]; p = ekran(s.v); r = s.r * olc; if (!p || p[0] < -r || p[0] > W + r || p[1] < -r || p[1] > H + r) continue;
      ctx.globalAlpha = s.a; ctx.drawImage(BULUT, p[0] - r, p[1] - r, 2 * r, 2 * r);
    }
    ctx.restore();
    for (i = 0; i < ARKA.length; i++) {
      s = ARKA[i]; p = ekran(s.v); if (!p || p[0] < -4 || p[0] > W + 4 || p[1] < -4 || p[1] > H + 4) continue;
      ctx.fillStyle = 'rgba(' + RENK[s.renk] + ',' + (s.a * (0.85 + 0.15 * Math.sin(t * 1.8 + s.f))).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p[0], p[1], s.r, 0, TAU); ctx.fill();
    }

    // şekiller: eskisinin çizgileri solar, yenisininkiler sırayla çizilir
    var ac = yumusak((sure - YOL * 0.62) / 1.7), ad = yumusak((sure - YOL - 0.2) / 0.9), git = eski === simdi ? 0 : 1 - yumusak(sure / 0.7);
    sekil(ctx, T[eski], 1, git); sekil(ctx, S, ac, 1);
    if (S.ok && ad > 0.01) kutba(ctx, S.ok, t, ad);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < N; i++) yildizlar(ctx, T[i], t, i === simdi ? u : i === eski ? 1 - u : 0);
    ctx.restore();

    // yazılar
    ctx.textBaseline = 'alphabetic';
    if (ad > 0.01) S.adlar.forEach(function (n) {
      p = ekran(n.v); ctx.textAlign = n[5]; yazi(ctx, n[0], p[0] + n[3], p[1] + n[4], 16, 400, 'rgba(240,244,255,' + ad.toFixed(3) + ')', ad);
    });
    if (git > 0.01) bilgi(ctx, T[eski], git); else bilgi(ctx, S, yumusak((sure - (eski === simdi ? YOL : 0.8)) / 0.9));
    ctx.textAlign = 'left'; yazi(ctx, 'Gökyüzünde 88 takımyıldız var', 26, 473, 15, 400, 'rgba(190,204,238,0.9)', 1);
    for (i = 0; i < N; i++) {                                          // sıradaki yeri gösteren noktalar
      ctx.fillStyle = i === simdi ? '#ffd98a' : 'rgba(178,192,226,0.4)'; ctx.beginPath(); ctx.arc(CX + (i - (N - 1) / 2) * 17, 475, i === simdi ? 4.2 : 3, 0, TAU); ctx.fill();
    }
  });
})();
