// 1. sayfa: Samanyolu ve içinde Güneş sistemi.
// Galaksi, araclar/samanyolu_dokusu.py'nin ürettiği dokudur; burada eğik bakılarak döndürülür. Güneş sisteminin yeri
// dokudaki gerçek yeridir (merkezden 8,2 kpc, Orion kolu). Açılışta yalnız galaksi görünür: Güneş'in yerindeki
// atan daireye tıklanınca büyüteç açılır (yine tıklanınca kapanır); büyütece tıklanınca Güneş sistemi bütün alanı kaplar.
// Boyutlar, uzaklıklar ve hızlar temsilîdir; sıralar, yönler ve "yakındaki gezegen daha hızlı döner" ilişkisi gerçektir.
(function () {
  var TAU = 2 * Math.PI, W = 904, H = 496;
  var YARI = 17, KPC = 20.4;                       // dokunun yarı kenarı (kpc); ekranda 1 kpc kaç birim
  var GX = 318, GX0 = 452, BUYUK0 = 1.15, GY = 250, BASIK = 0.58, YATIK = -0.23;   // galaksi merkezi, bakış eğikliği, ekrandaki yan yatıklığı
  var R_GUNES = 8.2, TUR = 260, ACI0 = 0.62;       // Güneş'in merkeze uzaklığı (kpc), bir dönüş (s), başlangıç açısı
  var MX = 742, MY = 258, MR = 142;                // büyüteç
  var YAZI = '"Source Sans 3", "Segoe UI", system-ui, sans-serif';

  var doku = new Image(); doku.src = 'varliklar/img/samanyolu.webp';
  var dugme = document.getElementById('b-samanyolu');
  dugme.style.cssText = 'left:' + 100 * (MX - MR) / W + '%;top:' + 100 * (MY - MR) / H + '%;width:' + 200 * MR / W + '%;height:' + 200 * MR / H + '%';
  var isaret = document.getElementById('b-samanyolu-yer');          // galaksideki dairenin üstünde gezen görünmez düğme
  var yakin = 0, hedef = 0;                        // 0: galaksi, 1: Güneş sistemi
  var acik = 0, acHedef = 0;                       // 0: büyüteç gizli, 1: açık
  function ac_(v) {
    acHedef = v; dugme.hidden = !v; isaret.setAttribute('aria-expanded', String(!!v));
    isaret.setAttribute('aria-label', v ? 'Güneş sistemini gizle' : 'Güneş sistemini göster');
  }
  isaret.addEventListener('click', function () { ac_(acHedef ? 0 : 1); });
  function yaklas(v) {
    hedef = v; isaret.hidden = !!v; dugme.setAttribute('aria-pressed', String(!!v));
    dugme.setAttribute('aria-label', v ? 'Galaksiye dön' : 'Güneş sistemine yaklaş');
  }
  dugme.addEventListener('click', function () { yaklas(hedef ? 0 : 1); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isaret.closest('.acik')) { if (hedef) yaklas(0); else if (acHedef) ac_(0); } });
  var sakin = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var rasgele = Sahne.rasgele, yumusak = Sahne.yumusak, yazi = Sahne.yazi;
  function ara(a, b, u) { return a + (b - a) * u; }

  // ---------------------------------------------------------------- arka plan
  var r1 = rasgele(8), gok = Sahne.yildizlar(7, 190), uzak = [], k;
  for (k = 0; k < 9; k++) uzak.push([r1() * W, r1() * H, 2.5 + r1() * 4, 0.25 + r1() * 0.5, r1() * TAU, r1()]);   // uzak galaksiler

  // galaksinin kendi yıldızlarından bir bölümü: merkeze yakın olan daha çabuk dolanır
  var r2 = rasgele(21), yildiz = [];
  for (k = 0; k < 620; k++) {
    var R = 1.2 + 13.6 * Math.pow(r2(), 0.75);
    yildiz.push([R, r2() * TAU, Math.min(3.2, R_GUNES / R), 0.45 + 0.75 * Math.pow(r2(), 3), r2() * TAU, 0.6 + r2() * 1.8,
      R < 4 ? '255,226,176' : (r2() < 0.7 ? '196,216,255' : '255,238,214'), (r2() - 0.5) * 0.5]);
  }

  var cE = Math.cos(YATIK), sE = Math.sin(YATIK);
  function yer(R, a, z, b) {                        // galaksi düzlemindeki nokta → ekran
    var x = R * Math.cos(a) * KPC * b, y = R * Math.sin(a) * KPC * BASIK * b - (z || 0) * KPC * b;
    return [x * cE - y * sE, x * sE + y * cE];
  }

  function galaksi(ctx, t, th, ox, oy, b, sol) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = sol;
    // merkezin çevresindeki soluk hâle
    ctx.save(); ctx.translate(ox, oy); ctx.rotate(YATIK); ctx.scale(1, 0.66);
    var h = ctx.createRadialGradient(0, 0, 0, 0, 0, 330 * b);
    h.addColorStop(0, 'rgba(150,150,190,0.16)'); h.addColorStop(0.5, 'rgba(90,110,170,0.06)'); h.addColorStop(1, 'rgba(60,80,140,0)');
    ctx.fillStyle = h; ctx.beginPath(); ctx.arc(0, 0, 330 * b, 0, TAU); ctx.fill(); ctx.restore();
    // disk
    if (doku.complete && doku.naturalWidth) {
      ctx.save(); ctx.translate(ox, oy); ctx.rotate(YATIK); ctx.scale(1, BASIK); ctx.rotate(th);
      var L = YARI * KPC * b;
      ctx.beginPath(); ctx.arc(0, 0, L * 0.985, 0, TAU); ctx.clip();
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(doku, -L, -L, 2 * L, 2 * L);
      ctx.globalAlpha = sol * 0.12; ctx.drawImage(doku, -L, -L, 2 * L, 2 * L);     // biraz daha parlak
      ctx.restore();
    }
    // şişkin merkez: disk eğik görünse de merkez küreye yakındır
    ctx.save(); ctx.translate(ox, oy); ctx.rotate(YATIK); ctx.scale(1, 0.78);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 62 * b);
    g.addColorStop(0, 'rgba(255,232,190,0.30)'); g.addColorStop(0.18, 'rgba(255,216,150,0.22)');
    g.addColorStop(0.5, 'rgba(255,190,116,0.10)'); g.addColorStop(1, 'rgba(255,180,110,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 62 * b, 0, TAU); ctx.fill(); ctx.restore();
    ctx.globalAlpha = 1;
    for (var i = 0; i < yildiz.length; i++) {
      var s = yildiz[i], p = yer(s[0], s[1] + TAU * t / TUR * s[2], s[7], b), par = 0.5 + 0.5 * Math.sin(t * s[5] + s[4]);
      ctx.fillStyle = 'rgba(' + s[6] + ',' + (sol * (0.25 + 0.6 * par)).toFixed(3) + ')';
      var q = s[3] * (0.8 + 0.5 * par) * Math.sqrt(b);
      ctx.beginPath(); ctx.arc(ox + p[0], oy + p[1], q, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- Güneş sistemi
  // yörünge: Neptün'ünkine oranı; yarıçap: büyüteçteki; dönem: gerçek (yıl). Ekranda hız ~ dönem^-0,5 (en dıştakiler de kıpırdasın)
  var GEZ = [
    { ad: 'Merkür', on: 1, yor: 0.170, r: 1.7, T: 0.241, a: 0.6 },
    { ad: 'Venüs', on: 2, yor: 0.250, r: 2.5, T: 0.615, a: 2.5 },
    { ad: 'Dünya', on: 9, yor: 0.335, r: 2.7, T: 1, a: 4.1 },
    { ad: 'Mars', on: 3, yor: 0.415, r: 2.1, T: 1.881, a: 5.6 },
    { ad: 'Jüpiter', on: 8, yor: 0.600, r: 7.4, T: 11.86, a: 0.35 },
    { ad: 'Satürn', on: 7, yor: 0.745, r: 6.0, T: 29.46, a: 2.75 },
    { ad: 'Uranüs', on: 6, yor: 0.875, r: 4.1, T: 84.0, a: 5.15 },
    { ad: 'Neptün', on: 5, yor: 1.000, r: 4.0, T: 164.8, a: 3.75 }];
  var r3 = rasgele(5), kusak = [], ic = [];
  for (k = 0; k < 170; k++) kusak.push([0.475 + 0.055 * r3(), r3() * TAU, 0.35 + 0.5 * r3(), 0.3 + 0.5 * r3()]);
  for (k = 0; k < 150; k++) ic.push([(r3() * 2 - 1), (r3() * 2 - 1), 0.3 + 0.8 * Math.pow(r3(), 3), 0.2 + 0.6 * r3()]);

  function kure(ctx, x, y, r, renkler, gx, gy) {   // (gx, gy): Güneş'e doğru birim vektör
    var g = ctx.createRadialGradient(x + gx * r * 0.55, y + gy * r * 0.55, r * 0.05, x + gx * r * 0.25, y + gy * r * 0.25, r * 1.3);
    g.addColorStop(0, renkler[0]); g.addColorStop(0.45, renkler[1]); g.addColorStop(1, renkler[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  function golge(ctx, x, y, r, gx, gy) {           // gece yarısı
    var g = ctx.createLinearGradient(x + gx * r, y + gy * r, x - gx * r, y - gy * r);
    g.addColorStop(0, 'rgba(0,0,12,0)'); g.addColorStop(0.48, 'rgba(0,0,12,0.10)'); g.addColorStop(1, 'rgba(0,0,12,0.78)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r + 0.3, 0, TAU); ctx.fill();
  }
  var RENK = {
    'Merkür': ['#e9e2d8', '#a49a8e', '#4a443d'], 'Venüs': ['#fff3d2', '#e6c27a', '#7c5a24'], 'Dünya': ['#a9dcff', '#2f7fdc', '#0c2a5e'],
    'Mars': ['#ffc4a0', '#d2603a', '#5e2110'], 'Jüpiter': ['#fbe9d0', '#d9b48a', '#6b4a30'], 'Satürn': ['#fff0c8', '#e0c184', '#6e5528'],
    'Uranüs': ['#e2fbff', '#8fd8e0', '#2f6a78'], 'Neptün': ['#bcd6ff', '#4a7cf0', '#15296e'] };

  function gezegen(ctx, g, x, y, r, gx, gy, t) {
    var i;
    if (g.ad === 'Satürn') halka(ctx, x, y, r, true);
    kure(ctx, x, y, r, RENK[g.ad], gx, gy);
    if (r > 5) {
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      if (g.ad === 'Jüpiter' || g.ad === 'Satürn') {
        ctx.translate(x, y); ctx.rotate(g.ad === 'Jüpiter' ? -0.06 : -0.35);
        var bant = g.ad === 'Jüpiter' ? [[-0.72, 0.16, .28], [-0.36, 0.2, .5], [0.02, 0.1, .22], [0.26, 0.22, .46], [0.68, 0.14, .26]] : [[-0.5, 0.18, .2], [0.05, 0.2, .22], [0.5, 0.16, .18]];
        for (i = 0; i < bant.length; i++) { ctx.fillStyle = 'rgba(140,82,44,' + bant[i][2] + ')'; ctx.fillRect(-r, bant[i][0] * r, 2 * r, bant[i][1] * r); }
        if (g.ad === 'Jüpiter') {                  // büyük kırmızı leke, gezegenle birlikte döner
          var u = ((t / 9) % 1) * 2.6 - 1.3;
          ctx.fillStyle = 'rgba(196,74,42,0.85)'; ctx.beginPath(); ctx.ellipse(u * r, 0.42 * r, 0.2 * r, 0.12 * r, 0, 0, TAU); ctx.fill();
        }
      } else if (g.ad === 'Dünya') {               // karalar ve bulutlar
        var kay = (t / 7) % 1;
        for (i = 0; i < 2; i++) {
          var dx = (i - kay) * 2.6 * r + 0.4 * r;
          ctx.fillStyle = '#4f9d57';
          ctx.beginPath(); ctx.ellipse(x + dx, y - 0.25 * r, 0.42 * r, 0.36 * r, 0.4, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.ellipse(x + dx + 0.25 * r, y + 0.42 * r, 0.24 * r, 0.36 * r, -0.2, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.ellipse(x + dx + 1.35 * r, y - 0.1 * r, 0.34 * r, 0.5 * r, 0.2, 0, TAU); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillRect(x - r, y - r, 2 * r, 0.17 * r); ctx.fillRect(x - r, y + 0.86 * r, 2 * r, 0.2 * r);
      }
      ctx.restore();
      golge(ctx, x, y, r, gx, gy);
    }
    if (g.ad === 'Satürn') halka(ctx, x, y, r, false);
  }
  function halka(ctx, x, y, r, arka) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35); ctx.scale(1, 0.34);
    [[1.52, 0.26, 'rgba(214,186,132,0.75)'], [1.92, 0.36, 'rgba(240,218,168,0.9)'], [2.2, 0.12, 'rgba(200,176,130,0.55)']].forEach(function (h) {
      ctx.strokeStyle = h[2]; ctx.lineWidth = h[1] * r;
      ctx.beginPath(); ctx.arc(0, 0, h[0] * r, arka ? Math.PI : 0, arka ? TAU : Math.PI); ctx.stroke();
    });
    ctx.restore();
  }

  // x0, y0: merkez; a: Neptün yörüngesinin yarı ekseni; e: basıklık; kr: gezegen büyütmesi; ya: ad yazılarının görünürlüğü
  function sistem(ctx, t, dt, x0, y0, a, e, kr, ya) {
    var i, liste = [];
    ctx.lineWidth = ara(0.8, 1.2, ya);
    for (i = 0; i < GEZ.length; i++) {
      ctx.strokeStyle = GEZ[i].ad === 'Dünya' ? 'rgba(140,200,255,0.6)' : 'rgba(170,190,235,0.28)';
      ctx.beginPath(); ctx.ellipse(x0, y0, a * GEZ[i].yor, a * GEZ[i].yor * e, 0, 0, TAU); ctx.stroke();
    }
    for (i = 0; i < kusak.length; i++) {           // asteroit kuşağı
      var q = kusak[i], b = q[1] - TAU * t / 24;
      ctx.fillStyle = 'rgba(214,196,170,' + q[3].toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(x0 + a * q[0] * Math.cos(b), y0 + a * q[0] * e * Math.sin(b), q[2] * Math.sqrt(kr), 0, TAU); ctx.fill();
    }
    for (i = 0; i < GEZ.length; i++) {             // kuzeyden bakınca saat yönünün tersine dolanırlar
      var g = GEZ[i], f = g.a - TAU * t / (10 * Math.sqrt(g.T));
      liste.push({ g: g, x: a * g.yor * Math.cos(f), y: a * g.yor * e * Math.sin(f), r: g.r * kr });
    }
    liste.push({ gunes: true, x: 0, y: 0 });
    liste.sort(function (p, s) { return p.y - s.y; });   // arkadakiler önce çizilir
    var rg = 8.6 * ara(1, 2.75, ya);
    var par = ctx.createRadialGradient(x0, y0, rg * 0.5, x0, y0, rg * (3.5 + 0.18 * Math.sin(t * 1.7)));
    par.addColorStop(0, 'rgba(255,214,110,0.75)'); par.addColorStop(0.35, 'rgba(255,170,60,0.24)'); par.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = par; ctx.beginPath(); ctx.arc(x0, y0, rg * 3.7, 0, TAU); ctx.fill();
    liste.forEach(function (p) {
      if (p.gunes) {
        var s = ctx.createRadialGradient(x0 - rg * 0.25, y0 - rg * 0.25, rg * 0.1, x0, y0, rg);
        s.addColorStop(0, '#fffbe6'); s.addColorStop(0.55, '#ffe07a'); s.addColorStop(1, '#ffad2e');
        ctx.fillStyle = s; ctx.beginPath(); ctx.arc(x0, y0, rg, 0, TAU); ctx.fill(); return;
      }
      var d = Math.hypot(p.x, p.y) || 1;
      gezegen(ctx, p.g, x0 + p.x, y0 + p.y, p.r, -p.x / d, -p.y / d, t);
      if (p.g.ad === 'Dünya') {                    // Ay
        var m = -TAU * t / 5.5, rm = p.r * 2.1;
        kure(ctx, x0 + p.x + rm * Math.cos(m), y0 + p.y + rm * 0.6 * Math.sin(m), Math.max(0.6, p.r * 0.27), ['#ffffff', '#c9c9cf', '#66666e'], -p.x / d, -p.y / d);
      }
    });
    if (ya > 0.02) adlar(ctx, liste, x0, y0, rg, ya);
  }

  // Her ad hep gezegeninin altında durur, yeri değişmez. Dünya en son yazılır ki adı hep okunsun.
  function adlar(ctx, liste, x0, y0, rg, ya) {
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
    ctx.font = '700 13.5px ' + YAZI; ctx.fillStyle = 'rgba(110,56,0,' + ya.toFixed(3) + ')'; ctx.fillText('Güneş', x0, y0 + 4.5);
    liste.filter(function (p) { return !p.gunes; }).sort(function (p, q) { return p.g.on - q.g.on; }).forEach(function (p) {
      var g = p.g, r = p.r * (g.ad === 'Satürn' ? 1.3 : 1);
      yazi(ctx, g.ad, x0 + p.x, y0 + p.y + r + 16.5, 14, g.ad === 'Dünya' ? 700 : 400, 'rgba(240,244,255,' + ya.toFixed(3) + ')', ya);
    });
  }

  // ---------------------------------------------------------------- kare
  Sahne('c-samanyolu', function (ctx, t, dt) {
    if (t === 0 && dt === 0) { yakin = acik = 0; yaklas(0); ac_(0); }   // sayfaya yeniden girildi
    if (sakin) t += 6;
    yakin += Math.sign(hedef - yakin) * Math.min(Math.abs(hedef - yakin), dt / (sakin ? 0.01 : 1.7));
    acik += Math.sign(acHedef - acik) * Math.min(Math.abs(acHedef - acik), dt / (sakin ? 0.01 : 1.4));
    var z = yumusak(yakin), ac = yumusak(acik);
    Sahne.gok(ctx, gok, t);
    var i, s;
    for (i = 0; i < uzak.length; i++) {
      s = uzak[i]; ctx.save(); ctx.translate(s[0], s[1]); ctx.rotate(s[4]); ctx.scale(1, s[3]);
      var u = ctx.createRadialGradient(0, 0, 0, 0, 0, s[2]);
      u.addColorStop(0, s[5] < 0.5 ? 'rgba(255,225,190,0.5)' : 'rgba(190,210,255,0.5)'); u.addColorStop(1, 'rgba(160,180,230,0)');
      ctx.fillStyle = u; ctx.beginPath(); ctx.arc(0, 0, s[2], 0, TAU); ctx.fill(); ctx.restore();
    }

    // galaksi: yaklaşırken Güneş'in yerine doğru büyür
    var th = ACI0 + TAU * t / TUR, bu0 = ara(BUYUK0, 1, ac), bu = bu0 * Math.pow(5, z), gp = yer(R_GUNES, th, 0, 1);
    var gx = ara(ara(GX0, GX, ac) + gp[0] * bu0, W / 2, z), gy = ara(GY + gp[1] * bu0, H / 2, z);   // Güneş'in ekrandaki yeri
    var ox = gx - gp[0] * bu, oy = gy - gp[1] * bu;
    isaret.style.left = 100 * gx / W + '%'; isaret.style.top = 100 * gy / H + '%';
    if (z < 0.995) galaksi(ctx, t, th, ox, oy, bu, yumusak(t / 1.4) * (1 - 0.6 * z));

    // Güneş'in yeri ve büyüteç
    var mx = ara(ara(gx, MX, ac), W / 2, z), my = ara(ara(gy, MY, ac), H / 2, z), mr = ara(ara(2, MR, ac), 525, z);
    var im = yumusak((t - 0.8) / 0.6) * (1 - z), nab = 0.5 + 0.5 * Math.sin(t * 2.6), rk = ara(9 + 6 * nab, 8 + 1.6 * nab, ac);   // büyüyüp küçülen daire
    if (ac > 0.01 && z < 0.98) {                                                  // işaretten büyütece giden ışık konisi
      var dx = mx - gx, dy = my - gy, d = Math.hypot(dx, dy);
      if (d > mr - rk + 2) {
        var fi = Math.atan2(dy, dx), w = Math.acos((rk - mr) / d);
        var kon = ctx.createLinearGradient(gx, gy, mx, my);
        kon.addColorStop(0, 'rgba(255,217,138,' + (0.20 * (1 - z)).toFixed(3) + ')'); kon.addColorStop(1, 'rgba(255,217,138,' + (0.04 * (1 - z)).toFixed(3) + ')');
        ctx.beginPath();
        ctx.moveTo(gx + rk * Math.cos(fi + w), gy + rk * Math.sin(fi + w)); ctx.lineTo(mx + mr * Math.cos(fi + w), my + mr * Math.sin(fi + w));
        ctx.lineTo(mx + mr * Math.cos(fi - w), my + mr * Math.sin(fi - w)); ctx.lineTo(gx + rk * Math.cos(fi - w), gy + rk * Math.sin(fi - w));
        ctx.closePath(); ctx.fillStyle = kon; ctx.fill();
        ctx.strokeStyle = 'rgba(255,217,138,' + (0.55 * (1 - z)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath();
        ctx.moveTo(gx + rk * Math.cos(fi + w), gy + rk * Math.sin(fi + w)); ctx.lineTo(mx + mr * Math.cos(fi + w), my + mr * Math.sin(fi + w));
        ctx.moveTo(gx + rk * Math.cos(fi - w), gy + rk * Math.sin(fi - w)); ctx.lineTo(mx + mr * Math.cos(fi - w), my + mr * Math.sin(fi - w));
        ctx.stroke();
      }
    }
    if (im > 0.01) {
      ctx.globalAlpha = im;
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(gx, gy, 2.4, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = ara(2.4, 1.8, ac); ctx.beginPath(); ctx.arc(gx, gy, rk, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (ac > 0.01) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ac * 1.6);
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.save(); ctx.clip();
      var bg = ctx.createRadialGradient(mx, my, 0, mx, my, mr);
      bg.addColorStop(0, '#16224a'); bg.addColorStop(0.6, '#0a1230'); bg.addColorStop(1, '#060a1c');
      ctx.fillStyle = bg; ctx.fillRect(mx - mr, my - mr, 2 * mr, 2 * mr);
      for (i = 0; i < ic.length; i++) {
        s = ic[i]; ctx.fillStyle = 'rgba(225,234,255,' + (s[3] * (0.6 + 0.4 * Math.sin(t * (0.5 + s[2]) + i))).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(mx + s[0] * mr, my + s[1] * mr, s[2] * ara(0.8, 1.25, z), 0, TAU); ctx.fill();
      }
      sistem(ctx, t, dt, mx, my, ara(129 * mr / MR, 420, z), ara(0.8, 0.5, z), ara(Math.max(0.05, 1.2 * mr / MR), 2.7, z), yumusak((z - 0.7) / 0.3));
      ctx.restore();
      if (z < 0.98) {
        ctx.strokeStyle = 'rgba(255,217,138,' + (0.95 * (1 - z)).toFixed(3) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }

    // yazılar
    var y1 = yumusak((acik - 0.75) / 0.25) * (1 - yumusak(z / 0.3));
    ctx.textBaseline = 'alphabetic';
    if (y1 > 0.01) {
      ctx.textAlign = 'center';
      yazi(ctx, 'Güneş sistemimiz', MX, MY - MR - 15, 20, 700, 'rgba(255,226,160,' + y1.toFixed(3) + ')', y1);
    }
  });
})();
