// 3. sayfa: Güneş yıl boyunca hangi burçların önünden geçer?
// Bakış Dünya'nın hemen arkasından Güneş'e doğrudur ve Dünya ile birlikte döner: Güneş'in arkasındaki takımyıldızlar sırayla geçer.
// Takvim bugünden başlar, 1 saniye = 1 hafta. Tıklayınca (ve her yılın sonunda kendiliğinden) gökyüzü 2000 yıl öncesine kayar,
// yine tıklayınca bugüne döner.
//
// Gerçek olanlar: yıldızların yerleri, takımyıldız sınırları (IAU), Güneş'in o tarihteki yeri (hata < 0,02°), mevsimler (eksenin yönü),
// eksen yalpasının hızı (yılda 50,29 yay saniyesi; bir tur ≈ 26.000 yıl). Temsilî olanlar: boyutlar, uzaklıklar, gündüz yıldızların görünmesi.
// Gazetedeki burçlar yıldızlara değil takvime bağlıdır: ilkbahar gün-gece eşitliğinden başlayan 30'ar derecelik 12 dilim.
(function () {
  var TAU = 2 * Math.PI, W = 904, H = 496, RAD = Math.PI / 180, yumusak = Sahne.yumusak, yazi = Sahne.yazi, i, j;
  function ara(a, b, u) { return a + (b - a) * u; }
  function sar(d) { return d - 360 * Math.round(d / 360); }            // −180 … 180
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var GAZETE = ['Koç', 'Boğa', 'İkizler', 'Yengeç', 'Aslan', 'Başak', 'Terazi', 'Akrep', 'Yay', 'Oğlak', 'Kova', 'Balık'];
  var GUN = 864e5, YALPA = 50.29 / 3600, GERI = 2000, BURC = GOKYUZU.burc, N = BURC.length;
  BURC.forEach(function (b, k) { b.son = BURC[(k + 1) % N].bas; b.gen = (b.son - b.bas + 360) % 360; b.orta = b.bas + b.gen / 2; });

  function boylam(ms) {                                                // Güneş'in o günün gök koordinatlarındaki boylamı
    var n = ms / GUN + 2440587.5 - 2451545, g = (357.528 + 0.9856003 * n) * RAD;
    return 280.460 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g);
  }
  function yil(ms) { return 2000 + (ms / GUN + 2440587.5 - 2451545) / 365.25; }
  function burcu(l) { for (var k = 0; k < N; k++) if ((l - BURC[k].bas + 720) % 360 < BURC[k].gen) return k; return 0; }

  // ---------------------------------------------------------------- gökyüzü şeridi (Dünya'dan bakınca doğu soldadır)
  var K = 4.75, EY = 176;                                              // bir derece kaç birim; Güneş'in yolunun yüksekliği
  function gokte(l, b, ls) { var d = sar(l - ls), x = W / 2 - d * K; return [x, EY - b * K + 0.00016 * (x - W / 2) * (x - W / 2), d]; }
  var RENK = ['190,212,255', '232,238,255', '255,240,208', '255,190,128'];
  function isima(r) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.16, 'rgba(' + r + ',0.9)'); g.addColorStop(0.36, 'rgba(' + r + ',0.22)'); g.addColorStop(1, 'rgba(' + r + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
  }
  var PARLAK = RENK.map(isima), BULUT = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(170,185,235,1)'); g.addColorStop(0.5, 'rgba(140,160,225,0.35)'); g.addColorStop(1, 'rgba(120,140,215,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
  })();
  // Samanyolu kuşağı: gökada düzleminin ekliptikteki izi; Yay yönünde (gökada merkezi) daha parlak
  var SAMAN = [], kb = 29.81 * RAD, kl = 180.02 * RAD, e1, e2, rs = Sahne.rasgele(17);
  e1 = [Math.cos(266.84 * RAD) * Math.cos(-5.54 * RAD), Math.sin(266.84 * RAD) * Math.cos(-5.54 * RAD), Math.sin(-5.54 * RAD)];          // merkez yönü
  var kut = [Math.cos(kb) * Math.cos(kl), Math.cos(kb) * Math.sin(kl), Math.sin(kb)];                                                    // gökada kutbu
  e2 = [kut[1] * e1[2] - kut[2] * e1[1], kut[2] * e1[0] - kut[0] * e1[2], kut[0] * e1[1] - kut[1] * e1[0]];
  for (i = 0; i < 360; i += 5) {
    var ci = Math.cos(i * RAD), si = Math.sin(i * RAD), v = [0, 1, 2].map(function (q) { return e1[q] * ci + e2[q] * si + kut[q] * (rs() - 0.5) * 0.09; });
    var en = Math.asin(v[2] / Math.hypot(v[0], v[1], v[2])) / RAD;
    if (Math.abs(en) < 50) SAMAN.push([Math.atan2(v[1], v[0]) / RAD, en, 5 + 4 * rs() + 4 * Math.max(0, ci), 0.05 + 0.075 * Math.pow(Math.max(0, ci), 3) + 0.03 * rs()]);
  }

  // ---------------------------------------------------------------- Dünya'nın yörüngesi
  var OX = W / 2, OY = 348, OA = 258, OB = 74;
  function yorunge(a, k) { return [OX + OA * k * Math.sin(a), OY + OB * k * Math.cos(a)]; }                  // a = 0: bakışın önü
  var yer = new Image(); yer.src = 'varliklar/img/gezegen/dunya.webp';

  function gunes(ctx, x, y, r, t) {
    var g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * (3.4 + 0.15 * Math.sin(t * 1.7)));
    g.addColorStop(0, 'rgba(255,214,110,0.8)'); g.addColorStop(0.35, 'rgba(255,170,60,0.26)'); g.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3.6, 0, TAU); ctx.fill();
    g = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r);
    g.addColorStop(0, '#fffbe6'); g.addColorStop(0.55, '#ffe07a'); g.addColorStop(1, '#ffad2e');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  function dunya(ctx, x, y, r, mevsim, t) {                             // mevsim: kuzey kutbunun Güneş'e göre yönü (0 = Güneş'e eğik)
    var e = 23.44 * RAD, ax = -Math.sin(e) * Math.sin(mevsim), ay = -Math.cos(e) - 0.28 * Math.sin(e) * Math.cos(mevsim), a = Math.atan2(ax, -ay);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.strokeStyle = 'rgba(220,232,255,0.85)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, -r * 1.55); ctx.lineTo(0, r * 1.55); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#2f7fdc'; ctx.fill(); ctx.save(); ctx.clip();
    if (yer.complete && yer.naturalWidth) { var k = (t / 14 % 1) * 4 * r; ctx.drawImage(yer, k - 4 * r - r, -r, 4 * r, 2 * r); ctx.drawImage(yer, k - r, -r, 4 * r, 2 * r); }
    ctx.restore(); ctx.rotate(-a);
    var g = ctx.createLinearGradient(0, -r, 0, r);                      // Güneş ileride: öndeki yüzün altı gecedir
    g.addColorStop(0, 'rgba(0,0,12,0)'); g.addColorStop(0.45, 'rgba(0,0,12,0.18)'); g.addColorStop(1, 'rgba(0,0,12,0.72)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r + 0.4, 0, TAU); ctx.fill(); ctx.restore();
  }

  // ---------------------------------------------------------------- bugün ↔ 2000 yıl önce
  var dugme = document.getElementById('b-burclar'), sakin = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bugun = 0, zaman = 0, bekle = 0, u = 0, hedef = 0, kendi = false;      // kendi: 2000 yıl öncesine tıklanmadan geçildi
  function gec(v) {
    hedef = v; dugme.classList.toggle('geri-don', !!v); dugme.setAttribute('aria-label', v ? 'Bugünkü gökyüzüne dön' : 'Gökyüzünü 2000 yıl öncesine götür');
  }
  dugme.addEventListener('click', function () { kendi = false; gec(hedef ? 0 : 1); bekle = 8; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cv.offsetParent && hedef) { gec(0); bekle = 5; } });

  var cv = Sahne('c-burclar', function (ctx, t, dt) {
    if (t === 0 && dt === 0) { gec(0); u = 0; kendi = false; zaman = bugun = Date.now(); bekle = 6; }          // sayfaya yeni girildi: bugün
    u += Math.sign(hedef - u) * Math.min(Math.abs(hedef - u), dt / (sakin ? 0.01 : 3.2));
    if (bekle > 0) { bekle -= dt; if (bekle <= 0 && kendi) { kendi = false; gec(0); bekle = 7; } }
    else if (!sakin) {
      var once = zaman; zaman += 7 * GUN * dt;
      if (once < bugun + 365.2422 * GUN && zaman >= bugun + 365.2422 * GUN) { zaman = bugun; bekle = 11; gec(1); kendi = true; }   // bir yıl tamamlandı
    }
    var ge = yumusak(u), tar = new Date(zaman), lt = boylam(zaman), ls = lt - YALPA * (yil(zaman) - 2000 - GERI * ge);   // lt: takvime göre, ls: yıldızlara göre
    ls = (ls % 360 + 360) % 360;
    var k0 = burcu(ls), s, p, q, r, b, a, c;

    // gökyüzü
    Sahne.gok(ctx, [], t);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < SAMAN.length; i++) {
      s = SAMAN[i]; p = gokte(s[0], s[1], ls); r = s[2] * K; if (p[0] < -r || p[0] > W + r) continue;
      ctx.globalAlpha = s[3]; ctx.drawImage(BULUT, p[0] - r, p[1] - r, 2 * r, 2 * r);
    }
    ctx.globalAlpha = 1; ctx.restore();
    for (i = 0; i < GOKYUZU.arka.length; i++) {
      s = GOKYUZU.arka[i]; p = gokte(s[0], s[1], ls); if (p[0] < -4 || p[0] > W + 4) continue;
      ctx.fillStyle = 'rgba(' + RENK[s[3]] + ',' + (Math.max(0.2, 0.85 - 0.13 * s[2]) * (0.85 + 0.15 * Math.sin(t * 1.6 + i))).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(0.6, 1.9 - 0.27 * s[2]), 0, TAU); ctx.fill();
    }

    // Güneş'in yolu, sınırlar, adlar
    ctx.lineCap = 'butt';
    for (i = 0; i < N; i++) {
      b = BURC[i]; a = sar(b.orta - ls); if (Math.abs(a) * K - b.gen * K / 2 > W / 2 + 10) continue;
      var secili = i === k0, sol = secili ? 1 : 0.42;
      ctx.strokeStyle = secili ? '#ffd98a' : 'rgba(178,192,226,0.5)'; ctx.lineWidth = secili ? 3 : 1.3; ctx.beginPath();
      for (j = 0; j <= 8; j++) { p = gokte(ls + a - b.gen / 2 + b.gen * j / 8, 0, ls); q = W / 2 - (a - b.gen / 2 + b.gen * j / 8) * K; ctx[j ? 'lineTo' : 'moveTo'](q, EY + 0.00016 * (q - W / 2) * (q - W / 2)); }
      ctx.stroke();
      q = W / 2 - (a - b.gen / 2) * K; r = EY + 0.00016 * (q - W / 2) * (q - W / 2);
      ctx.strokeStyle = 'rgba(200,212,240,0.75)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(q, r - 7); ctx.lineTo(q, r + 7); ctx.stroke();
      // şekil
      var yy = b.yildiz.map(function (y) { var d = a + sar(y[0] - b.orta), x = W / 2 - d * K; return [x, EY - y[1] * K + 0.00016 * (x - W / 2) * (x - W / 2)]; });
      ctx.strokeStyle = secili ? 'rgba(255,217,138,0.85)' : 'rgba(170,192,240,0.34)'; ctx.lineWidth = secili ? 1.7 : 1.1; ctx.beginPath();
      b.cizgi.forEach(function (c) { c.forEach(function (n, m) { ctx[m ? 'lineTo' : 'moveTo'](yy[n][0], yy[n][1]); }); });
      ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = secili ? 1 : 0.7;
      b.yildiz.forEach(function (y, n) { var g = Math.max(3.2, 11 - 1.75 * y[2]) * (secili ? 1.15 : 0.9); ctx.drawImage(PARLAK[y[3]], yy[n][0] - g, yy[n][1] - g, 2 * g, 2 * g); });
      ctx.restore();
    }

    // yörünge: ayların sınırları ve adları Dünya'nın o tarihteki yerine göre
    function aci(ms) { return sar(boylam(ms) - lt) * RAD; }
    ctx.strokeStyle = 'rgba(140,200,255,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(OX, OY, OA, OB, 0, 0, TAU); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var y0 = tar.getFullYear(), m0 = tar.getMonth(), arkadaki = [];
    for (i = -6; i < 6; i++) {
      a = aci(new Date(y0, m0 + i, 1).getTime()); p = yorunge(a, 0.975); q = yorunge(a, 1.025);
      ctx.strokeStyle = 'rgba(170,214,255,0.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      a = aci(new Date(y0, m0 + i, 15, 12).getTime()); c = Math.cos(a);
      p = [OX + OA * 1.13 * Math.sin(a), OY + OB * (c > 0 ? 1.44 : 1.2) * c]; s = 0.92 * yumusak((c + 0.75) / 0.9);
      if (s < 0.03) continue;
      yazi(ctx, AY[(m0 + i + 24) % 12], p[0], p[1], ara(12.5, 14.5, 0.5 + 0.5 * c), 400, 'rgba(176,216,255,' + s.toFixed(3) + ')', s);
    }
    ctx.textBaseline = 'alphabetic';

    // Dünya → Güneş → gökyüzü bakış doğrultusu
    var dy = OY + OB;
    q = ctx.createLinearGradient(0, dy, 0, EY); q.addColorStop(0, 'rgba(255,217,138,0.25)'); q.addColorStop(1, 'rgba(255,217,138,0.95)');
    ctx.strokeStyle = q; ctx.lineWidth = 1.8; ctx.setLineDash([7, 6]); ctx.lineDashOffset = sakin ? 0 : -(t * 16 % 13);
    ctx.beginPath(); ctx.moveTo(OX, EY); ctx.lineTo(OX, dy - 16); ctx.stroke(); ctx.setLineDash([]);
    r = 15 + 1.3 * Math.sin(t * 2.4);
    q = ctx.createRadialGradient(OX, EY, 0, OX, EY, r * 1.8); q.addColorStop(0, 'rgba(255,226,150,0.55)'); q.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = q; ctx.beginPath(); ctx.arc(OX, EY, r * 1.8, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(OX, EY, r, 0, TAU); ctx.stroke();
    gunes(ctx, OX, OY, 17, t);
    dunya(ctx, OX, dy, 15, (90 - lt) * RAD, sakin ? 0 : t);
    ctx.textAlign = 'left';
    yazi(ctx, 'Güneş', OX + 25, OY + 6, 15.5, 700, '#ffe2a0', 1);
    yazi(ctx, 'Dünya', OX + 23, dy - 7, 15.5, 700, '#d6ecff', 1);

    // adlar en üstte
    ctx.textAlign = 'center';
    for (i = 0; i < N; i++) {
      b = BURC[i]; p = gokte(b.yaz[0], b.yaz[1], ls); if (p[0] < -30 || p[0] > W + 30) continue;
      s = i === k0; yazi(ctx, b.ad, p[0], p[1] + 5, s ? 18 : 15, s ? 700 : 400, s ? '#ffe2a0' : 'rgba(214,225,250,0.88)', 1);
    }

    // göstergeler
    var gz = GAZETE[Math.floor(((lt % 360) + 360) % 360 / 30)], ad = BURC[k0].ad;
    ctx.textAlign = 'left';
    if (u < 0.5 && Math.abs(zaman - bugun) < GUN / 2) yazi(ctx, 'Bugün', 26, 440, 16, 700, '#ffe2a0', 1);
    yazi(ctx, tar.getDate() + ' ' + AY[tar.getMonth()], 26, 472, 29, 700, '#f0f4ff', 1);
    ctx.textAlign = 'right';
    yazi(ctx, 'Güneş’in arkasındaki', W - 26, 418, 16, 400, 'rgba(220,229,250,0.95)', 1);
    yazi(ctx, ad, W - 26, 448, 29, 700, '#ffe2a0', 1);
    yazi(ctx, 'Gazetede yazan: ' + gz, W - 26, 474, 17, 400, gz === ad ? 'rgba(178,222,190,0.95)' : 'rgba(255,170,150,0.95)', 1);

    ctx.textAlign = 'left'; a = 1 - yumusak(u / 0.4); c = yumusak((u - 0.6) / 0.4);
    if (a > 0.01) kutu(ctx, 'Bugünkü gökyüzü', 'Güneş yılda 13 takımyıldızın önünden geçer: 12 burç ve Yılancı', a);
    if (c > 0.01) kutu(ctx, '2000 yıl önceki gökyüzü', 'Gazete burçları bu göğe göre; Dünya’nın ekseni yalpaladığı için gök ≈ 28° kaydı', c);
    if (u > 0 && u < 1) { ctx.textAlign = 'center'; r = Math.min(1, 6 * u * (1 - u)); yazi(ctx, Math.round(GERI * ge / 50) * 50 + ' yıl önce', W / 2, 92, 24, 700, 'rgba(255,226,160,' + r.toFixed(3) + ')', r); }
  });
  function kutu(ctx, bir, iki, a) {
    ctx.font = '400 16.5px ' + Sahne.YAZI; var g = ctx.measureText(iki).width + 28;
    ctx.fillStyle = 'rgba(5,9,26,' + (0.72 * a).toFixed(3) + ')'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(12, 10, g, 54, 9); else ctx.rect(12, 10, g, 54); ctx.fill();
    yazi(ctx, bir, 26, 33, 18.5, 700, 'rgba(255,226,160,' + a.toFixed(3) + ')', a);
    yazi(ctx, iki, 26, 54, 16.5, 400, 'rgba(220,229,250,' + a.toFixed(3) + ')', a);
  }
})();
