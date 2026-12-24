// 4. sayfa: Güneş ve sekiz gezegen, gerçek boyut oranlarıyla yan yana.
// Her görünümde bütün cisimler AYNI ölçekle çizilir (OLCEK: 1 000 km kaç birim). Aradaki boşluklar gerçek uzaklık değildir.
// Görünümler: 0 hepsi · 1 büyük gezegenler · 2 Merkür, Venüs, Dünya, Mars. Tıklayınca sıradakine geçer.
// Çaplar: NASA gezegen bilgi sayfaları (ekvator çapı). Kendi ekseninde dönüş hızları temsilîdir; sırası ve yönü gerçektir.
(function () {
  var TAU = 2 * Math.PI, W = 904, H = 496, OY = 248, TX = 1024, TY = 512;
  var yumusak = Sahne.yumusak, yazi = Sahne.yazi;

  // cap: km · basik: kutup çapı / ekvator çapı · gun: dönüş süresi (saat, eksi: ters yön) · yat: ekrandaki eksen yatıklığı
  // bak: bize dönük enlem (°) · renk: çok küçükken kullanılan ortalama renk
  var GUNES = { ad: 'Güneş', dosya: 'gunes', cap: 1391400, basik: 1, gun: 609, yat: 0.12, bak: 5, lon: 60, renk: '#ffb236' };
  var GEZ = [
    { ad: 'Merkür', dosya: 'merkur', cap: 4879, basik: 1, gun: 1407.6, yat: 0, bak: 4, lon: 0, renk: '#a59c92' },
    { ad: 'Venüs', dosya: 'venus', cap: 12104, basik: 1, gun: -5832.5, yat: 0.05, bak: -4, lon: 0, renk: '#e6c384' },
    { ad: 'Dünya', dosya: 'dunya', cap: 12756, basik: 0.997, gun: 23.9, yat: 0.41, bak: 14, lon: 40, renk: '#6f9fdc' },
    { ad: 'Mars', dosya: 'mars', cap: 6792, basik: 0.994, gun: 24.6, yat: 0.44, bak: 6, lon: 120, renk: '#d07a45' },
    { ad: 'Jüpiter', dosya: 'jupiter', cap: 142984, basik: 0.935, gun: 9.9, yat: 0.05, bak: -8, lon: -60, renk: '#c8a583' },
    { ad: 'Satürn', dosya: 'saturn', cap: 120536, basik: 0.902, gun: 10.7, yat: -0.2, bak: 17, lon: 0, renk: '#f0dcaa', halka: 1 },
    { ad: 'Uranüs', dosya: 'uranus', cap: 51118, basik: 0.977, gun: -17.2, yat: 1.45, bak: 25, lon: 0, renk: '#a4dfe6' },
    { ad: 'Neptün', dosya: 'neptun', cap: 49528, basik: 0.983, gun: 16.1, yat: 0.49, bak: -18, lon: 0, renk: '#5f92e4' }];

  // Görünümler: olcek, Güneş'in sağ kenarı ve gezegen merkezlerinin x'i; yazi: ad boyu; sayi: çapı yazılacak gezegenler
  var GOR = [
    { olcek: 0.30, kenar: 432, x: [466, 508, 552, 594, 648, 730, 806, 857], yazi: 13, sayi: [0, 0, 0, 0, 0, 0, 0, 0], ozet: 1 },
    { olcek: 1.06, kenar: 76, x: [102, 147, 192, 235, 336, 566, 743, 838], yazi: 13, sayi: [0, 0, 0, 0, 1, 1, 1, 1], ozet: 0 },
    { olcek: 12.5, kenar: 70, x: [165, 336, 556, 743, 1744, 4300, 8000, 9000], yazi: 18, sayi: [1, 1, 1, 1, 0, 0, 0, 0], ozet: 0 }];
  var HALKA = 2.27;                                                   // Satürn'ün ana halkalarının dış yarıçapı / gezegenin yarıçapı
  function yari(g, s) { return g.cap / 2000 * s; }
  function yan(g, s) { return yari(g, s) * (g.halka ? HALKA * Math.cos(g.yat) : 1); }
  function durumYap(v) {                                              // boşluklar kenardan kenara: geçişte cisimler birbirine binmez
    var d = { ls: Math.log(v.olcek), kenar: v.kenar, bos: [], sayi: v.sayi.slice(), yazi: v.yazi, ozet: v.ozet }, sag = v.kenar;
    GEZ.forEach(function (g, i) { var h = yan(g, v.olcek); d.bos.push(v.x[i] - h - sag); sag = v.x[i] + h; });
    return d;
  }
  function karistir(a, b, u) {
    function f(p, q) { return p + (q - p) * u; }
    return { ls: f(a.ls, b.ls), kenar: f(a.kenar, b.kenar), yazi: f(a.yazi, b.yazi), ozet: f(a.ozet, b.ozet),
      bos: a.bos.map(function (v, i) { return f(v, b.bos[i]); }), sayi: a.sayi.map(function (v, i) { return f(v, b.sayi[i]); }) };
  }
  var DURUM = GOR.map(durumYap);

  // ---------------------------------------------------------------- yüzey haritaları ve küreler
  [GUNES].concat(GEZ).forEach(function (g, i) {
    g.sira = i; g.donus = g.lon * TX / 360; g.hiz = 14 * Math.pow(24 / Math.abs(g.gun), 0.35) * (g.gun < 0 ? 1 : -1) * TX / 360;
    var im = new Image();
    im.onload = function () {
      try {
        var c = document.createElement('canvas'); c.width = TX; c.height = TY;
        var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, TX, TY);
        x.imageSmoothingQuality = 'high';
        var h = {}, n = TX;
        for (; n >= 128; n /= 2) {
          h[n] = new Uint32Array(x.getImageData(0, 0, n, n / 2).data.buffer);
          x.drawImage(c, 0, 0, n, n / 2, 0, 0, n / 2, n / 4);
        }
        g.harita = h;
      } catch (e) { /* dosyadan açılınca tarayıcı izin vermez: düz renkli küre çizilir */ }
    };
    im.src = 'varliklar/img/gezegen/' + g.dosya + '.webp';
  });
  var yakin = new Image(); yakin.src = 'varliklar/img/gezegen/gunes-yakin.webp';

  var KESIT = {};                                                     // N × N kürenin her pikseli haritanın neresine düşer
  function kesit(N, bak) {
    var ad = N + '/' + bak, k = KESIT[ad]; if (k) return k;
    var T = N > 256 ? 1024 : N > 128 ? 512 : N > 64 ? 256 : 128;      // haritanın çözünürlüğü kürenin boyuna uysun
    var s = Math.sin(bak * Math.PI / 180), c = Math.cos(bak * Math.PI / 180), yer = [], sat = [], sut = [], ort = [];
    for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) {
      var u = (2 * i + 1) / N - 1, v = 1 - (2 * j + 1) / N, r = Math.hypot(u, v), a = (1 - r) * N / 2 + 0.5;
      if (a <= 0) continue;
      if (r > 0.9995) { u *= 0.9995 / r; v *= 0.9995 / r; }
      var w = Math.sqrt(1 - u * u - v * v), y = v * c + w * s, z = w * c - v * s;
      yer.push(j * N + i); ort.push(Math.min(255, Math.round(a * 255)));
      sat.push(Math.min(T / 2 - 1, Math.floor((0.5 - Math.asin(Math.max(-1, Math.min(1, y))) / Math.PI) * T / 2)) * T);
      sut.push(Math.round((Math.atan2(u, z) / TAU + 0.5) * T * 256));
    }
    return KESIT[ad] = { T: T, yer: new Int32Array(yer), sat: new Int32Array(sat), sut: new Int32Array(sut), ort: new Uint8Array(ort) };
  }
  var BOY = [32, 64, 96, 128, 192, 256, 384, 512, 640], kare = 0;
  function kure(g, piksel) {                                          // dönmüş küreyi g.cv'ye çizer
    var N = BOY[BOY.length - 1], i;
    for (i = 0; i < BOY.length; i++) if (BOY[i] >= piksel) { N = BOY[i]; break; }
    if (N > 512 && g !== GUNES) N = 512;
    if (!g.cv) { g.cv = document.createElement('canvas'); g.cx = g.cv.getContext('2d'); }
    if (g.N !== N) { g.N = N; g.cv.width = g.cv.height = N; g.im = g.cx.createImageData(N, N); g.px = new Uint32Array(g.im.data.buffer); }
    else if ((kare + g.sira) % (N > 512 ? 4 : N > 192 ? 2 : 1)) return;   // büyük küreler birkaç karede bir yenilenir
    var k = kesit(N, g.bak), h = g.harita[k.T], px = g.px, yer = k.yer, sat = k.sat, sut = k.sut, ort = k.ort, n = yer.length;
    var kay = Math.round((((g.donus % TX) + TX) % TX) * 256 * k.T / TX), m = k.T - 1;
    for (i = 0; i < n; i++) {
      var q = sut[i] + kay, x = q >> 8, f = q & 255, a = h[sat[i] + (x & m)], b = h[sat[i] + (x + 1 & m)], e = 256 - f;
      px[yer[i]] = ort[i] << 24 | ((a & 0xff00ff) * e + (b & 0xff00ff) * f >>> 8) & 0xff00ff | ((a & 0xff00) * e + (b & 0xff00) * f >>> 8) & 0xff00;
    }
    g.cx.putImageData(g.im, 0, 0);
  }

  // ---------------------------------------------------------------- Güneş
  function gunes(ctx, x, R, s, t, px) {
    var u = yumusak((R - 230) / 420), i;                              // 0: bütün Güneş görünür, 1: yalnız kenarı
    var gen = Math.min(R * 0.42, 150), n = 1 + 0.04 * Math.sin(t * 1.3);
    var duz = R > 3000, p = duz ? ctx.createLinearGradient(x + R - 5, 0, x + R + gen * n, 0) : ctx.createRadialGradient(x, OY, R * 0.985, x, OY, R + gen * n);
    p.addColorStop(0, 'rgba(255,190,80,0.80)'); p.addColorStop(0.12, 'rgba(255,150,50,0.38)'); p.addColorStop(0.45, 'rgba(255,120,40,0.11)'); p.addColorStop(1, 'rgba(255,100,30,0)');
    ctx.fillStyle = p; ctx.fillRect(0, 0, Math.min(W, x + R + gen * 1.1), H);
    ctx.save(); ctx.beginPath(); ctx.arc(x, OY, R, 0, TAU); ctx.fillStyle = GUNES.renk; ctx.fill();
    if (GUNES.harita) {
      if (u < 0.99 || !GUNES.N) kure(GUNES, Math.min(640, 2 * R * px));
      ctx.save(); ctx.translate(x, OY); ctx.rotate(GUNES.yat); ctx.drawImage(GUNES.cv, -R, -R, 2 * R, 2 * R); ctx.restore();
    }
    if (u > 0.01 && yakin.complete && yakin.naturalWidth) {           // yakından: kaynayan gaz hücreleri, kendi ölçeğinde (40 000 km'lik kare)
      ctx.clip();
      var b = 40 * s / 512;
      for (i = 0; i < 2; i++) {
        var fz = (t / 9 + i / 2) % 1, x0 = x + R - 90;
        ctx.save(); ctx.globalAlpha = u * (i ? Math.sin(Math.PI * fz) : 1) * 0.95;
        ctx.translate(x0, 0); ctx.scale(b, b); ctx.translate(-(i ? Math.floor(t / 9 + 0.5) * 197 % 512 : 0), i ? 0 : 210);
        ctx.fillStyle = ctx.createPattern(yakin, 'repeat'); ctx.fillRect(-512, -512, 100 / b + 1536, H / b + 1536); ctx.restore();
      }
    }
    ctx.restore();
    var der = Math.min(R, 330 - 235 * u), k = duz ? ctx.createLinearGradient(x + R - der, 0, x + R, 0) : ctx.createRadialGradient(x, OY, R - der, x, OY, R);   // kenar kararması
    k.addColorStop(0, 'rgba(255,236,160,' + (0.22 * (1 - u)).toFixed(3) + ')'); k.addColorStop(0.55, 'rgba(255,170,60,0.05)');
    k.addColorStop(0.88, 'rgba(214,84,10,0.34)'); k.addColorStop(1, 'rgba(168,48,0,0.66)');
    ctx.fillStyle = k; ctx.beginPath(); ctx.arc(x, OY, R, 0, TAU); ctx.fill();
  }

  // ---------------------------------------------------------------- gezegen (ışık soldan, Güneş'ten gelir)
  function halka(ctx, r, arka) {                                      // gerçek oranlar: C, B, Cassini boşluğu, A
    [[1.239, 1.526, 'rgba(150,132,104,0.20)'], [1.526, 1.95, 'rgba(236,216,172,0.92)'], [1.66, 1.70, 'rgba(190,166,122,0.5)'],
     [2.03, 2.27, 'rgba(206,184,142,0.80)']].forEach(function (h) {
      ctx.strokeStyle = h[2]; ctx.lineWidth = (h[1] - h[0]) * r;
      ctx.beginPath(); ctx.arc(0, 0, (h[0] + h[1]) / 2 * r, arka ? Math.PI : 0, arka ? TAU : Math.PI); ctx.stroke();
    });
  }
  function gezegen(ctx, g, x, r, px) {
    var acik = Math.sin(g.bak * Math.PI / 180), kb = Math.sqrt(g.basik * g.basik * (1 - acik * acik) + acik * acik);
    if (r * px < 3.2) {                                               // birkaç piksellik cisim: düz, parlak nokta
      ctx.fillStyle = g.renk; ctx.beginPath(); ctx.arc(x, OY, r, 0, TAU); ctx.fill(); return;
    }
    ctx.save(); ctx.translate(x, OY); ctx.rotate(g.yat);
    if (g.halka) { ctx.save(); ctx.scale(1, acik); halka(ctx, r, true); ctx.restore(); }
    if (g.ad === 'Dünya' && r > 12) {                                 // atmosferin ince mavisi
      var at = ctx.createRadialGradient(0, 0, r * 0.98, 0, 0, r * 1.07);
      at.addColorStop(0, 'rgba(120,180,255,0.55)'); at.addColorStop(1, 'rgba(120,180,255,0)');
      ctx.fillStyle = at; ctx.beginPath(); ctx.arc(0, 0, r * 1.07, 0, TAU); ctx.fill();
    }
    ctx.save(); ctx.scale(1, kb);
    if (g.harita) {
      kure(g, 2 * r * px); ctx.save();
      var b = 1;
      if (2 * r * px > g.N) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); b = 1.008; }     // büyütülen kürenin kenarı pürüzsüz kalsın
      ctx.imageSmoothingQuality = 'high'; ctx.drawImage(g.cv, -r * b, -r * b, 2 * r * b, 2 * r * b); ctx.restore();
    }
    else { ctx.fillStyle = g.renk; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); }
    if (g.halka) {                                                    // halkaların gezegene düşen gölgesi
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.scale(1, acik / kb);
      ctx.strokeStyle = 'rgba(60,40,16,0.30)'; ctx.lineWidth = 0.42 * r; ctx.beginPath(); ctx.arc(0, -0.42 * r, 1.74 * r, 0, Math.PI); ctx.stroke(); ctx.restore();
    }
    ctx.rotate(-g.yat);
    var gl = ctx.createRadialGradient(-0.62 * r, -0.18 * r, r * 0.25, -0.38 * r, -0.08 * r, r * 1.5);
    gl.addColorStop(0, 'rgba(255,250,235,0.10)'); gl.addColorStop(0.42, 'rgba(0,0,14,0.04)'); gl.addColorStop(0.72, 'rgba(0,0,14,0.46)'); gl.addColorStop(1, 'rgba(0,0,14,0.93)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, r + 0.4 / px, 0, TAU); ctx.fill();
    ctx.restore();
    if (g.halka) { ctx.save(); ctx.scale(1, acik); halka(ctx, r, false); ctx.restore(); }
    ctx.restore();
  }

  // ---------------------------------------------------------------- görünümler arasında geçiş
  var dugme = document.getElementById('b-gezegenler'), sakin = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bas = DURUM[1], son = DURUM[1], u = 1, sure = 1, hangi = 1, acilis = true;
  function simdi() { return karistir(bas, son, yumusak(u)); }
  function gec(k) {
    if (k === 2) GEZ[2].donus = 78 * TX / 360;                        // Dünya yaklaşınca Türkiye öne gelsin
    bas = simdi(); son = DURUM[k]; u = 0; hangi = k; acilis = false;
    sure = sakin ? 0.01 : 1.5 + 0.35 * Math.abs(son.ls - bas.ls);
    dugme.classList.toggle('geri-don', k === 2);
    dugme.setAttribute('aria-label', ['Büyük gezegenlere yaklaş', 'Merkür, Venüs, Dünya ve Mars’a yaklaş', 'Bütün görünüme dön'][k]);
  }
  dugme.addEventListener('click', function () { gec(acilis ? 0 : (hangi + 1) % 3); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cv.offsetParent && hangi) gec(0); });

  var yildizlar = Sahne.yildizlar(12, 170);
  function sayi(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.') + ' km'; }

  var cv = Sahne('c-gezegenler', function (ctx, t, dt) {
    var px = cv.width / W, i;
    kare++;
    if (t === 0 && dt === 0) { bas = son = DURUM[1]; u = 1; hangi = 1; acilis = true; if (sakin) { gec(0); u = 1; } }   // sayfaya yeni girildi
    if (acilis && t > 2.2) gec(0);                                    // gezegenlerden geri çekilince Güneş'in büyüklüğü ortaya çıkar
    u = Math.min(1, u + dt / sure);
    [GUNES].concat(GEZ).forEach(function (g) { g.donus += g.hiz * dt; });
    var d = simdi(), s = Math.exp(d.ls), R = yari(GUNES, s), sag = d.kenar;
    Sahne.gok(ctx, yildizlar, t);
    gunes(ctx, d.kenar - R, R, s, t, px);

    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    for (i = 0; i < GEZ.length; i++) {
      var g = GEZ[i], r = yari(g, s), h = yan(g, s), x = sag + d.bos[i] + h; sag = x + h;
      if (x - h > W + 5) break;
      gezegen(ctx, g, x, r, px);
      if (x > W - 14) { if (r > 300) yazi(ctx, g.ad, W - 27, OY + 5, 13, 400, 'rgba(255,250,240,' + yumusak((r - 500) / 300).toFixed(3) + ')', 0.7); continue; }
      var alt = OY + (g.halka ? 1.1 * r : r) + (r < 5 ? 14 : 8), y = alt + d.yazi * 0.95;
      if (r < 5) {                                                    // küçücük cisimlerin yerini ince bir çizgi gösterir
        ctx.strokeStyle = 'rgba(178,192,226,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x, OY + r + 3); ctx.lineTo(x, alt); ctx.stroke();
      }
      yazi(ctx, g.ad, x, y, d.yazi, g.ad === 'Dünya' ? 700 : 400, '#f0f4ff', 1);
      if (d.sayi[i] > 0.02) yazi(ctx, sayi(g.cap), x, y + d.yazi * 1.15, d.yazi * 0.82, 400, 'rgba(178,192,226,' + d.sayi[i].toFixed(3) + ')', d.sayi[i]);
    }

    // Güneş'in adı, kendi üstünde
    var gx = Math.max(d.kenar - R, d.kenar / 2 - 1), gb = 15 + 13 * d.ozet;
    ctx.fillStyle = 'rgba(92,36,0,0.95)'; ctx.font = '700 ' + gb + 'px ' + Sahne.YAZI; ctx.fillText('Güneş', gx, OY + 5);
    if (d.ozet > 0.02) {
      ctx.fillStyle = 'rgba(92,36,0,' + (0.95 * d.ozet).toFixed(3) + ')'; ctx.font = '400 16px ' + Sahne.YAZI; ctx.fillText(sayi(GUNES.cap), gx, OY + 27);
    }
  });
})();
