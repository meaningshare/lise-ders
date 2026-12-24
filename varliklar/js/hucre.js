// 8. sayfa: hücrenin içindeki faaliyetler.
// Görünümler: 0 bütün hücre · 1 ribozom (protein üretimi) · 2 kinezin (taşıma) · 3 ATP sentaz (enerji). Tıklayınca sıradakine
// geçer: görüntü önce hücreye geri çekilir, sonra yeni yere dalar. Boyutlar ve hızlar temsilîdir; işleyiş sırası gerçektir.
(function () {
  var TAU = 2 * Math.PI, W = 904, H = 496, yumusak = Sahne.yumusak, yazi = Sahne.yazi, k;
  function ara(a, b, u) { return a + (b - a) * u; }
  function kes(u) { return u - Math.floor(u); }
  function bez(p, u) {                                                // kübik eğri üzerinde nokta
    var v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
    return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]];
  }
  function daire(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }
  function top(ctx, x, y, r, a, b, c) {                               // ışığı sol üstten alan küre
    var g = ctx.createRadialGradient(x - 0.35 * r, y - 0.4 * r, 0.05 * r, x, y, r * 1.05);
    g.addColorStop(0, a); g.addColorStop(0.5, b); g.addColorStop(1, c); ctx.fillStyle = g; daire(ctx, x, y, r); ctx.fill();
  }
  function parla(ctx, x, y, r, renk, sol) {                           // yumuşak ışık (renk: 'r,g,b')
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(' + renk + ',' + sol.toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + renk + ',0)');
    ctx.fillStyle = g; daire(ctx, x, y, r); ctx.fill();
  }
  function kapsul(ctx, L, w) { ctx.beginPath(); ctx.arc(L - w, 0, w, -TAU / 4, TAU / 4); ctx.arc(-L + w, 0, w, TAU / 4, -TAU / 4); ctx.closePath(); }
  function cizgi(ctx, p, renk, en) {                                  // yumuşak geçen çizgi: [x, y, x, y, ...]
    ctx.strokeStyle = renk; ctx.lineWidth = en; ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    for (var i = 2; i < p.length - 2; i += 2) ctx.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
    ctx.lineTo(p[p.length - 2], p[p.length - 1]); ctx.stroke();
  }
  var rnd = Sahne.rasgele(41);

  // ================================================================ 0 · bütün hücre
  var CX = 452, CY = 250, RX = 420, RY = 226, NX = 318, NY = 232, NR = 84;
  function zar(a, t, pay) {
    var s = 1 + 0.018 * Math.sin(3 * a + 0.7) + 0.012 * Math.sin(5 * a + 2) + 0.005 * Math.sin(4 * a + t * 0.9) + 0.004 * Math.sin(7 * a - t * 0.7);
    return [CX + (RX * s + pay) * Math.cos(a), CY + (RY * s + pay) * Math.sin(a)];
  }
  function zarYolu(ctx, t, pay) {
    ctx.beginPath();
    for (var i = 0; i < 150; i++) { var p = zar(i / 150 * TAU, t, pay); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
    ctx.closePath();
  }
  var KALABALIK = [], bokeh = [];
  while (KALABALIK.length < 460) {                                    // sitoplazmadaki sayısız molekül
    var u0 = rnd() * 2 - 1, v0 = rnd() * 2 - 1;
    if (u0 * u0 + v0 * v0 < 0.93) KALABALIK.push([CX + u0 * RX, CY + v0 * RY, 0.7 + 1.5 * Math.pow(rnd(), 3), rnd() * TAU, 0.4 + rnd(), ['150,230,225', '255,205,150', '190,190,255', '170,240,170'][Math.floor(rnd() * 4)], 0.14 + 0.3 * rnd()]);
  }
  for (k = 0; k < 26; k++) bokeh.push([rnd() * W, rnd() * H, 8 + 34 * rnd(), 0.3 + rnd() * 0.7, rnd() * TAU, 0.03 + 0.06 * rnd(), rnd()]);

  // granüllü endoplazmik retikulum: çekirdeği saran, kıvrılarak devam eden tek bir zar
  var ER = [], ERIB = [], j, a0;
  for (j = 0; j < 5; j++) {
    var b0 = -66 + 3 * j, b1 = 74 - 5 * j, n = 34;
    for (k = 0; k <= n; k++) {
      a0 = (j % 2 ? ara(b1, b0, k / n) : ara(b0, b1, k / n)) * Math.PI / 180;
      var re = NR + 17 + 13 * j + 2.4 * Math.sin(6 * a0 + j);
      ER.push(NX + re * Math.cos(a0), NY + re * Math.sin(a0));
      if (k % 2) ERIB.push(NX + (re + 5.5) * Math.cos(a0), NY + (re + 5.5) * Math.sin(a0));
    }
    if (j < 4) { a0 = ((j % 2 ? b0 : b1) + (j % 2 ? -3 : 3)) * Math.PI / 180; re = NR + 23.5 + 13 * j; ER.push(NX + re * Math.cos(a0), NY + re * Math.sin(a0)); }
  }
  var MITO = [[194, 368, 44, 18, -0.45], [470, 424, 48, 18, 0.05], [712, 130, 48, 19, 0.45], [724, 344, 52, 21, -0.4], [186, 116, 42, 17, -0.55], [598, 330, 42, 17, 0.85]];
  function mito(ctx, m, t, i) {
    ctx.save(); ctx.translate(m[0], m[1] + 1.5 * Math.sin(t * 0.7 + i * 2)); ctx.rotate(m[4] + 0.02 * Math.sin(t * 0.5 + i));
    var L = m[2], w = m[3], q = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7), x, s = 1;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.scale(1, 0.62); parla(ctx, 0, 0, L * 1.55, '255,130,60', 0.20 + 0.14 * q); ctx.restore();
    var g = ctx.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#ffbe8c'); g.addColorStop(0.45, '#e8713f'); g.addColorStop(1, '#8f2f19');
    ctx.fillStyle = g; kapsul(ctx, L, w); ctx.fill();
    ctx.fillStyle = '#6d2010'; kapsul(ctx, L - 4, w - 4); ctx.fill();
    ctx.save(); kapsul(ctx, L - 4, w - 4); ctx.clip();
    ctx.lineCap = ctx.lineJoin = 'round';
    [[4.2, '#f08a55'], [1.5, 'rgba(255,226,190,' + (0.6 + 0.4 * q).toFixed(2) + ')']].forEach(function (c) {      // içteki kıvrımlar
      ctx.lineWidth = c[0]; ctx.strokeStyle = c[1];
      for (x = -L + 11, s = 1; x < L - 7; x += 7.5, s = -s) { ctx.beginPath(); ctx.moveTo(x - 1.5, s * w); ctx.quadraticCurveTo(x + 2, s * w * 0.2, x, -s * w * 0.42); ctx.stroke(); }
    });
    ctx.restore(); ctx.restore();
  }
  function golgi(ctx, t) {
    ctx.save(); ctx.translate(586, 196); ctx.rotate(-1.35); ctx.lineCap = 'round';
    for (var i = 0; i < 6; i++) {
      var y = (i - 2.5) * 13, L = 58 - Math.abs(i - 2.3) * 7, f = i / 5, isik = Math.max(0, Math.sin(t * 1.5 - i * 0.9));
      var renk = 'rgb(' + Math.round(ara(255, 250, f)) + ',' + Math.round(ara(202, 112, f)) + ',' + Math.round(ara(112, 160, f)) + ')';
      ctx.strokeStyle = 'rgba(70,24,50,0.8)'; ctx.lineWidth = 11; yay(); ctx.strokeStyle = renk; ctx.lineWidth = 8.5; yay();
      ctx.strokeStyle = 'rgba(255,250,235,' + (0.25 + 0.4 * isik).toFixed(2) + ')'; ctx.lineWidth = 2.2; yay(-1.5);
      top(ctx, -L - 2, y + 9, 5.6, '#fff3dd', renk, '#7a2f4a'); top(ctx, L + 2, y + 9, 5.6, '#fff3dd', renk, '#7a2f4a');
    }
    function yay(e) { ctx.beginPath(); ctx.moveTo(-L, y + 8 + (e || 0)); ctx.quadraticCurveTo(0, y - 11 + (e || 0), L, y + 8 + (e || 0)); ctx.stroke(); }
    ctx.restore();
  }
  function cekirdek(ctx, t) {
    var i, a, g = ctx.createRadialGradient(NX - 26, NY - 30, 8, NX, NY, NR);
    parla(ctx, NX, NY, NR * 1.35, '150,110,255', 0.28);
    g.addColorStop(0, '#9c7fe8'); g.addColorStop(0.6, '#5a3fae'); g.addColorStop(1, '#33206f');
    ctx.fillStyle = g; daire(ctx, NX, NY, NR); ctx.fill();
    ctx.save(); daire(ctx, NX, NY, NR - 4); ctx.clip(); ctx.lineCap = 'round';
    for (i = 0; i < 9; i++) {                                         // kromatin iplikleri
      ctx.strokeStyle = 'rgba(226,208,255,' + (0.16 + 0.05 * (i % 3)) + ')'; ctx.lineWidth = 2.4; ctx.beginPath();
      for (var q = 0; q <= 60; q++) {
        var h = q / 60 * TAU * 0.8 + i * 0.7;
        var x = NX + NR * 0.84 * Math.sin(h * (1 + (i % 3) * 0.5) + i + t * 0.04) * Math.cos(h * 0.7 + i * 2), y = NY + NR * 0.84 * Math.cos(h * (1 + (i % 2)) + i * 1.3 - t * 0.03);
        if (q) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    top(ctx, NX + 30, NY - 30, 21, '#c9a6ff', '#7a4fd0', '#43258c');  // çekirdekçik
    ctx.restore();
    dna(ctx, NX - 12, NY + 14, 104, 11, -0.42, t);
    ctx.strokeStyle = '#cdb9ff'; ctx.lineWidth = 2; daire(ctx, NX, NY, NR); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,130,240,0.9)'; ctx.lineWidth = 2; daire(ctx, NX, NY, NR - 5); ctx.stroke();
    for (i = 0; i < 22; i++) {                                        // çekirdek gözenekleri
      a = i / 22 * TAU + 0.14; ctx.save(); ctx.translate(NX + (NR - 2.5) * Math.cos(a), NY + (NR - 2.5) * Math.sin(a)); ctx.rotate(a);
      ctx.fillStyle = '#1c1147'; ctx.fillRect(-4.5, -3, 9, 6); ctx.fillStyle = '#ffd9a0'; ctx.fillRect(-4.5, -4.2, 9, 1.6); ctx.fillRect(-4.5, 2.6, 9, 1.6); ctx.restore();
    }
  }
  function dna(ctx, x, y, L, b, aci, t) {                             // dönen çift sarmal
    ctx.save(); ctx.translate(x, y); ctx.rotate(aci); ctx.lineCap = 'round';
    var R4 = ['#ff9a7a', '#7fd4ff', '#ffe28a', '#a5e89a'], q, i, f = 0.115;
    for (i = 0, q = -L / 2; q <= L / 2; q += 6, i++) {
      var h = Math.sin(q * f + t * 1.1) * b;
      ctx.lineWidth = 1.8; ctx.strokeStyle = R4[i * 7 % 4]; ctx.beginPath(); ctx.moveTo(q, h); ctx.lineTo(q, 0); ctx.stroke();
      ctx.strokeStyle = R4[(i * 7 + 2) % 4]; ctx.beginPath(); ctx.moveTo(q, 0); ctx.lineTo(q, -h); ctx.stroke();
    }
    [1, -1].forEach(function (s) {
      ctx.strokeStyle = s > 0 ? '#ffffff' : '#e3d4ff'; ctx.lineWidth = 2.6; ctx.beginPath();
      for (q = -L / 2; q <= L / 2; q += 2) { var h = s * Math.sin(q * f + t * 1.1) * b; if (q > -L / 2) ctx.lineTo(q, h); else ctx.moveTo(q, h); }
      ctx.stroke();
    });
    ctx.restore();
  }
  function kesecik(ctx, x, y, r, renk, koyu) {
    top(ctx, x, y, r, '#ffffff', renk, koyu);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; daire(ctx, x - r * 0.15, y + r * 0.3, r * 0.17); ctx.fill(); daire(ctx, x + r * 0.35, y, r * 0.15); ctx.fill();
  }
  var LIZO = [[520, 366, 15], [672, 262, 13], [640, 418, 14], [282, 92, 12]];
  var TUP = [-0.28, 0.04, 0.42, 0.95, 1.75, -0.95, -1.6], MERKEZ = [516, 276];
  var BESIN = [                                                        // zardaki kapılardan giren besinler ve oksijen → mitokondriler
    [-30, 330, 60, 322, 100, 362, 160, 368], [40, 60, 90, 92, 120, 100, 158, 122], [440, 530, 446, 480, 452, 460, 462, 432],
    [900, 440, 850, 400, 806, 372, 762, 350], [800, 10, 780, 60, 750, 90, 722, 116]];
  var SALGI1 = [462, 148, 484, 120, 512, 132, 532, 172], SALGI2 = [636, 208, 700, 222, 790, 236, 862, 262];

  var KIVILCIM = document.createElement('canvas'); KIVILCIM.width = KIVILCIM.height = 48; parla(KIVILCIM.getContext('2d'), 24, 24, 24, '255,214,110', 1);
  function hucre(ctx, t, yaziSol) {
    var i, u, p, a, s;
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#040d1a'); g.addColorStop(1, '#0a1c30');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (i = 0; i < bokeh.length; i++) { s = bokeh[i]; parla(ctx, s[0] + 14 * Math.sin(t * 0.1 * s[3] + s[4]), s[1] + 10 * Math.cos(t * 0.12 * s[3] + s[4]), s[2], '90,170,200', s[5] * 1.4); }
    // gövde
    g = ctx.createRadialGradient(CX - 60, CY - 60, 40, CX, CY, RX);
    g.addColorStop(0, '#1f6877'); g.addColorStop(0.55, '#124458'); g.addColorStop(1, '#0b2a40');
    zarYolu(ctx, t, 0); ctx.fillStyle = g; ctx.fill();
    for (i = 0; i < KALABALIK.length; i++) {
      s = KALABALIK[i]; ctx.fillStyle = 'rgba(' + s[5] + ',' + s[6].toFixed(2) + ')';
      daire(ctx, s[0] + 3 * Math.sin(t * s[4] + s[3]), s[1] + 3 * Math.cos(t * s[4] * 0.9 + s[3] * 2), s[2]); ctx.fill();
    }
    // hücre iskeleti: taşıma yolları
    ctx.lineCap = 'round';
    for (i = 0; i < TUP.length; i++) {
      p = zar(TUP[i], t, -10); ctx.strokeStyle = 'rgba(150,235,205,0.30)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(MERKEZ[0], MERKEZ[1]);
      ctx.quadraticCurveTo((MERKEZ[0] + p[0]) / 2 + 14, (MERKEZ[1] + p[1]) / 2 - 12, p[0], p[1]); ctx.stroke();
      ctx.strokeStyle = 'rgba(225,255,240,0.35)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
    // ER
    ctx.lineJoin = 'round'; cizgi(ctx, ER, '#1d2c74', 10); cizgi(ctx, ER, '#5a78e6', 7); cizgi(ctx, ER, 'rgba(190,206,255,0.7)', 2);
    ctx.fillStyle = '#ffcb86'; for (i = 0; i < ERIB.length; i += 2) { daire(ctx, ERIB[i], ERIB[i + 1], 1.9); ctx.fill(); }
    cekirdek(ctx, t);
    ctx.save(); ctx.translate(MERKEZ[0], MERKEZ[1]); ctx.rotate(0.5); ctx.fillStyle = '#c8ffe6'; ctx.fillRect(-9, -3, 11, 6); ctx.rotate(TAU / 4); ctx.fillRect(-2, -10, 6, 11); ctx.restore();
    golgi(ctx, t);
    for (i = 0; i < LIZO.length; i++) {                               // lizozomlar: atıkları parçalar
      s = LIZO[i]; var lx = s[0] + 3 * Math.sin(t * 0.6 + i), ly = s[1] + 3 * Math.cos(t * 0.5 + i * 2);
      top(ctx, lx, ly, s[2], '#d8ffb4', '#6cc257', '#1f5a2a');
      for (u = 0; u < 5; u++) { a = t * 0.9 + u * 1.256 + i; ctx.fillStyle = 'rgba(20,70,30,0.7)'; daire(ctx, lx + s[2] * 0.5 * Math.cos(a), ly + s[2] * 0.5 * Math.sin(a * 1.1), 1.8); ctx.fill(); }
    }
    for (i = 0; i < MITO.length; i++) mito(ctx, MITO[i], t, i);
    // besinler zardaki kapılardan girer, mitokondriye gider
    for (i = 0; i < BESIN.length; i++) for (var n = 0; n < 3; n++) {
      u = kes(t / 8 + n / 3 + i * 0.13); p = bez(BESIN[i], u); a = Math.min(1, u * 6, (1 - u) * 6);
      ctx.fillStyle = 'rgba(255,232,140,' + a.toFixed(2) + ')'; ctx.strokeStyle = 'rgba(150,104,20,' + a.toFixed(2) + ')'; ctx.lineWidth = 1; ctx.beginPath();
      for (var h = 0; h < 6; h++) ctx.lineTo(p[0] + 4.6 * Math.cos(h * TAU / 6 + t), p[1] + 4.6 * Math.sin(h * TAU / 6 + t)); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // ATP: mitokondrilerden yayılan enerji
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < MITO.length; i++) for (n = 0; n < 9; n++) {
      u = kes(t / 4.2 + n / 9 + i * 0.21); a = n * 2.4 + i; s = MITO[i]; h = 16 + 62 * u;
      ctx.globalAlpha = 0.95 * Math.sin(Math.PI * u); ctx.drawImage(KIVILCIM, s[0] + (h + 12) * Math.cos(a) - 6, s[1] + h * 0.8 * Math.sin(a) - 6, 12, 12);
    }
    ctx.restore();
    // çekirdekten çıkan mRNA ve onu okuyan ribozomlar
    u = kes(t / 7); a = Math.sin(Math.PI * Math.min(1, u * 1.15)); p = bez([NX - 6, NY + NR - 6, NX - 16, NY + NR + 24, 306, 350, 304, 384], yumusak(Math.min(1, u * 1.15)));
    dalga(ctx, p[0] - 20, p[1], 40, t, 'rgba(255,190,214,' + Math.max(0, a).toFixed(2) + ')');
    dalga(ctx, 240, 392, 150, t * 0.3, '#ffb6d0');
    for (i = 0; i < 4; i++) {
      u = kes(t / 13 + i / 4); a = Math.min(1, u * 9, (1 - u) * 9); var rx = 244 + 142 * u, ry = 392 + 5 * Math.sin((rx - 240) * 0.09 + t * 0.6);
      ctx.save(); ctx.globalAlpha = a;
      for (n = 0; n < Math.floor(u * 12); n++) { ctx.fillStyle = ['#8ff0c2', '#ffd479', '#8fd0ff', '#ff9f9f'][n % 4]; daire(ctx, rx - 1 + 6 * Math.sin(n * 0.9 + t * 0.8), ry - 13 - n * 2.9, 2.2); ctx.fill(); }
      top(ctx, rx, ry - 6, 8, '#ffe6bd', '#f0a24f', '#8a4a16'); top(ctx, rx, ry + 5, 6, '#ffe6bd', '#e08a3c', '#7a3d10'); ctx.restore();
    }
    // salgı yolu: ER → Golgi → hücre zarı → dışarı
    for (i = 0; i < 3; i++) {
      u = kes(t / 12 + i / 3);
      if (u < 0.24) { p = bez(SALGI1, yumusak(u / 0.24)); kesecik(ctx, p[0], p[1], 6 * Math.min(1, u * 14), '#7d97ff', '#26357c'); }
      else if (u > 0.42 && u < 0.86) { p = bez(SALGI2, (u - 0.42) / 0.44); kesecik(ctx, p[0], p[1] - 8 + 1.6 * Math.sin(t * 7 + i), 8.5 * Math.min(1, (u - 0.42) * 14), '#ff9dc0', '#7d2850'); }
      else if (u >= 0.86) {
        s = (u - 0.86) / 0.14; parla(ctx, 866, 254, 26 * (1 - s), '255,160,200', 0.7 * (1 - s));
        for (n = 0; n < 9; n++) { ctx.fillStyle = 'rgba(255,205,225,' + (1 - s).toFixed(2) + ')'; daire(ctx, 868 + (14 + 5 * (n % 3)) * s * 2, 254 + (n - 4) * 11 * s, 2.4); ctx.fill(); }
      }
    }
    // hücre zarı: çift katman, üstünde kapı proteinleri
    zarYolu(ctx, t, 0); ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(80,200,220,0.16)'; ctx.lineWidth = 24; ctx.stroke();
    ctx.strokeStyle = '#7fdbe4'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = '#175268'; ctx.lineWidth = 4.6; ctx.stroke();
    for (i = 0; i < 46; i++) {
      a = i / 46 * TAU + 0.05; p = zar(a, t, 0); s = zar(a + 0.01, t, 0);
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.atan2(s[1] - p[1], s[0] - p[0])); ctx.fillStyle = ['#ffbf7a', '#9be8a8', '#c5b0ff'][i % 3];
      ctx.beginPath(); ctx.ellipse(-3, 0, 2.7, 7, 0, 0, TAU); ctx.ellipse(3, 0, 2.7, 7, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
    if (yaziSol > 0.01) {
      ctx.save(); ctx.globalAlpha = yaziSol; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      [['Çekirdek', NX, NY + 62, 16, 700], ['Endoplazmik retikulum', 466, 84, 14, 400], ['Golgi', 600, 112, 14, 400], ['Mitokondri', 716, 392, 14, 400],
       ['Ribozom', 316, 424, 14, 400], ['Lizozom', 676, 292, 14, 400]].forEach(function (e) { yazi(ctx, e[0], e[1], e[2], e[3], e[4], '#f0f4ff', 1); });
      ctx.textAlign = 'right'; yazi(ctx, 'Hücre zarı', W - 16, 74, 14, 400, '#f0f4ff', 1);
      ctx.strokeStyle = 'rgba(178,192,226,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(W - 46, 82); p = zar(-0.52, t, 5); ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.restore();
    }
  }
  function dalga(ctx, x, y, L, t, renk) {
    ctx.strokeStyle = renk; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath();
    for (var q = 0; q <= L; q += 4) { var h = y + 5 * Math.sin(q * 0.09 + t * 2); if (q) ctx.lineTo(x + q, h); else ctx.moveTo(x, h); }
    ctx.stroke();
  }

  // ================================================================ yakın planların ortak zemini
  var TOZ = []; for (k = 0; k < 130; k++) TOZ.push([rnd() * W, rnd() * H, 0.8 + 5 * Math.pow(rnd(), 4), rnd() * TAU, 0.3 + rnd() * 0.9, 0.12 + 0.3 * rnd()]);
  function zemin(ctx, t, a, b, akis) {
    var g = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.5, W * 0.62); g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < bokeh.length; i++) { var s = bokeh[i], x = ((s[0] - akis * (0.15 + 0.2 * s[6])) % (W + 120) + W + 120) % (W + 120) - 60; parla(ctx, x, s[1] + 12 * Math.sin(t * 0.2 + s[4]), s[2] * 1.7, '130,215,215', s[5] * 1.6); }
    for (i = 0; i < TOZ.length; i++) {
      s = TOZ[i]; x = ((s[0] - akis * (0.4 + 0.08 * s[2]) + 5 * Math.sin(t * s[4] + s[3])) % W + W) % W;
      ctx.fillStyle = 'rgba(190,240,235,' + s[5].toFixed(2) + ')'; daire(ctx, x, s[1] + 5 * Math.cos(t * s[4] + s[3]), s[2]); ctx.fill();
    }
  }
  function baslik(ctx, ad, bilgi) {
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    yazi(ctx, ad, 28, 44, 22, 700, '#ffe2a0', 1); yazi(ctx, bilgi, 28, 69, 16, 400, '#f0f4ff', 1);
  }
  function lekeli(tohum, n, bx, by) {                                  // moleküle benzeyen pürüzlü gövde
    var r = Sahne.rasgele(tohum), l = [];
    while (l.length < n) { var a = r() * TAU, d = Math.sqrt(r()) * 0.93; l.push([bx * d * Math.cos(a), by * d * Math.sin(a), (0.13 + 0.15 * r()) * Math.min(bx, by), r()]); }
    return l;
  }
  var SAKLI = {};
  function govde(ctx, x, y, bx, by, l, renk, sol) {                    // bir kez çizilir, sonra resim olarak konur
    var o = Math.min(3, Math.max(1, Math.ceil(ctx.canvas.width / W * 2) / 2)), ad = [bx, by, renk[1], o].join(), c = SAKLI[ad], R = Math.max(bx, by);
    if (!c) {
      c = SAKLI[ad] = document.createElement('canvas'); c.width = c.height = Math.ceil(2.3 * R * o); var d = c.getContext('2d'); d.scale(o, o); d.translate(1.15 * R, 1.15 * R);
      d.beginPath();
      for (var i = 0; i <= 72; i++) { var a = i / 72 * TAU, s = 1 + 0.035 * Math.sin(5 * a + 1) + 0.03 * Math.sin(9 * a) + 0.02 * Math.sin(14 * a + 2); d.lineTo(bx * s * Math.cos(a), by * s * Math.sin(a)); }
      d.closePath(); d.clip(); d.save(); d.scale(1, by / bx);
      var g = d.createRadialGradient(-bx * 0.35, -bx * 0.45, bx * 0.08, 0, 0, bx * 1.12); g.addColorStop(0, renk[0]); g.addColorStop(0.55, renk[1]); g.addColorStop(1, renk[2]);
      d.fillStyle = g; d.fillRect(-1.2 * bx, -1.2 * bx, 2.4 * bx, 2.4 * bx); d.restore();
      for (i = 0; i < l.length; i++) {
        var q = l[i], h = d.createRadialGradient(q[0] - q[2] * 0.3, q[1] - q[2] * 0.4, 0, q[0], q[1], q[2]);
        h.addColorStop(0, 'rgba(255,255,255,' + (0.10 + 0.16 * q[3]).toFixed(2) + ')'); h.addColorStop(0.75, 'rgba(255,255,255,0.02)'); h.addColorStop(1, 'rgba(0,0,30,0.12)');
        d.fillStyle = h; daire(d, q[0], q[1], q[2]); d.fill();
      }
    }
    ctx.save(); ctx.globalAlpha *= sol; ctx.drawImage(c, x - 1.15 * R, y - 1.15 * R, 2.3 * R, 2.3 * R); ctx.restore();
  }

  // ================================================================ 1 · ribozom
  var BUYUK = lekeli(3, 90, 140, 94), KUCUK = lekeli(8, 60, 126, 44);
  var ZN = [430, 186, 428, 150, 430, 112, 442, 84, 474, 62, 522, 60, 556, 86, 598, 106, 648, 88, 672, 50, 722, 40, 758, 74, 744, 120, 778, 154, 828, 138, 852, 96, 900, 84, 960, 90], ZINCIR = [];
  (function () {                                                      // protein zincirinin izlediği yol, eşit aralıklı noktalar
    var p = [], i, q, x, y, d = 0, son = null;
    for (i = 0; i < ZN.length / 2 - 1; i++) for (q = 0; q < 24; q++) {
      var c = [-1, 0, 1, 2].map(function (o) { var m = Math.max(0, Math.min(ZN.length / 2 - 1, i + o)); return [ZN[2 * m], ZN[2 * m + 1]]; }), u = q / 24;
      p.push([0, 1].map(function (e) { return 0.5 * (2 * c[1][e] + (c[2][e] - c[0][e]) * u + (2 * c[0][e] - 5 * c[1][e] + 4 * c[2][e] - c[3][e]) * u * u + (3 * c[1][e] - c[0][e] - 3 * c[2][e] + c[3][e]) * u * u * u); }));
    }
    son = p[0]; ZINCIR.push(son);
    for (i = 1; i < p.length; i++) {
      x = p[i][0] - p[i - 1][0]; y = p[i][1] - p[i - 1][1]; var L = Math.hypot(x, y), once = d; d += L;
      for (q = Math.floor(once) + 1; q <= d; q++) ZINCIR.push([p[i - 1][0] + x * (q - once) / L, p[i - 1][1] + y * (q - once) / L]);
    }
  })();
  var AMINO = [['#fff0c8', '#ffc24d', '#8a5200'], ['#d8f4ff', '#58b8ff', '#0e4a86'], ['#e2ffd8', '#74d66a', '#1d6420'], ['#ffdcd8', '#ff7d6e', '#8a1f18'], ['#f2deff', '#b98aff', '#4d2494'], ['#d6fff6', '#4fdcc4', '#0c6456']];
  var BAZ = ['#ff8f6b', '#7ad0ff', '#ffe07a', '#9be58a'];
  function karma(i) { return ((i * 2654435761 >>> 0) >>> 13) >>> 0; }
  function amino(i) { return AMINO[karma(i + 900) % 6]; }
  function trna(ctx, x, y, no, sol) {                                  // mRNA'yı tanıyan ucu altta, amino asit üstte
    ctx.save(); ctx.globalAlpha *= sol; ctx.translate(x, y); ctx.lineCap = ctx.lineJoin = 'round';
    [[9.5, '#1b6d62'], [6, '#5fd3bb'], [1.8, 'rgba(236,255,250,0.8)']].forEach(function (c) {      // yonca yaprağı biçimi: üç ilmek, bir sap
      ctx.lineWidth = c[0]; ctx.strokeStyle = c[1]; ctx.beginPath(); ctx.moveTo(0, -98); ctx.lineTo(0, -46);
      ctx.moveTo(-8, -66); ctx.lineTo(8, -66); ctx.stroke();
      ctx.beginPath(); ctx.arc(-15, -66, 7.2, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(15, -66, 7.2, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -34, 11.5, 0, TAU); ctx.stroke();
    });
    for (var b = 0; b < 3; b++) { ctx.fillStyle = BAZ[(karma(no * 3 + b) + 2) % 4]; ctx.fillRect(-16 + b * 13, -20, 7, 12); }
    ctx.restore();
  }
  function ribozom(ctx, t) {
    var P = 1.9, n = Math.floor(t / P), u = kes(t / P), s = yumusak((u - 0.58) / 0.30), K = 54, i, x, y, d, p;
    zemin(ctx, t, '#175064', '#071a2b', 0);
    function my(x) { return 306 + 16 * Math.sin(x * 0.014 + 1.2) * Math.min(1, Math.max(0, Math.abs(x - 430) - 130) / 160); }
    govde(ctx, 430, 346, 126, 46, KUCUK, ['#ffd9a6', '#e79a52', '#8a4a1c'], 1);
    govde(ctx, 430, 204, 142, 96, BUYUK, ['#b9c4ff', '#6b79dc', '#2c2f86'], 1);
    var tn = ctx.createLinearGradient(0, 110, 0, 300); tn.addColorStop(0, 'rgba(18,16,64,0.75)'); tn.addColorStop(1, 'rgba(18,16,64,0.45)');   // tünel ve okuma yuvası
    ctx.strokeStyle = tn; ctx.lineCap = 'round'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(430, 114); ctx.lineTo(430, 190); ctx.stroke();
    ctx.fillStyle = 'rgba(18,16,64,0.42)'; ctx.beginPath(); ctx.ellipse(432, 246, 104, 62, 0, 0, TAU); ctx.fill();
    // mRNA: üçerli harflerle kayar
    ctx.strokeStyle = '#ff9fc4'; ctx.lineWidth = 7; ctx.beginPath(); for (x = -10; x <= W + 10; x += 10) ctx.lineTo(x, my(x)); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,248,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    var kay = (n + s) * K, ilk = Math.floor((kay - 460) / 18);
    for (i = ilk; i < ilk + 56; i++) {
      x = 430 - 18 + i * 18 - kay + ((i % 3 + 3) % 3 - 1) * -4; y = my(x);
      ctx.fillStyle = BAZ[karma(i + 3000) % 4]; ctx.fillRect(x - 3.5, y - 15, 7, 13);
    }
    // tRNA'lar: gelen, zinciri tutan, boş ayrılan
    var gel = yumusak(u / 0.42), git = yumusak(u / 0.5);
    if (u < 0.55) trna(ctx, 376 - 170 * git, 300 - 60 * git + 40 * git * git, n - 1, 1 - git);
    trna(ctx, 430 - K * s, 300, n, 1);
    var ax = u < 0.58 ? ara(700, 484, gel) : 484 - K * s, ay = u < 0.58 ? ara(250, 300, gel) - 46 * Math.sin(Math.PI * gel) : 300;
    trna(ctx, ax, ay, n + 1, Math.min(1, u * 8));
    for (i = 1; i < 3; i++) { x = 690 + 82 * i + 12 * Math.sin(t * 0.7 + i); y = 376 + 16 * i + 8 * Math.cos(t * 0.6 + i * 2); ctx.save(); ctx.translate(x, y); ctx.scale(0.8, 0.8); ctx.rotate(0.3 * Math.sin(t * 0.5 + i)); trna(ctx, 0, 60, n + i + 1, 0.8); top(ctx, 0, -46, 9, amino(n + i + 1)[0], amino(n + i + 1)[1], amino(n + i + 1)[2]); ctx.restore(); }
    // protein zinciri
    var nk = [], Zn = Math.min(ZINCIR.length - 1, 1e9);
    for (i = 0; i < 70; i++) {
      d = (i + s) * 17; if (d > Zn) break; p = ZINCIR[Math.round(d)];
      var serbest = Math.min(1, Math.max(0, (d - 90) / 80)); nk.push([p[0] + serbest * 5 * Math.sin(t * 1.1 + i * 0.5), p[1] + serbest * 5 * Math.cos(t * 0.9 + i * 0.6), n - i]);
    }
    if (u > 0.46) nk.unshift([ax, ay - 112, n + 1]);
    ctx.strokeStyle = 'rgba(235,245,255,0.75)'; ctx.lineWidth = 4; ctx.beginPath(); nk.forEach(function (q) { ctx.lineTo(q[0], q[1]); }); ctx.stroke();
    if (u <= 0.46) nk.unshift([ax, ay - 112, n + 1]);
    for (i = nk.length - 1; i >= 0; i--) { var c = amino(nk[i][2]); top(ctx, nk[i][0], nk[i][1], 9, c[0], c[1], c[2]); }
    if (u > 0.44 && u < 0.62) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; parla(ctx, 457, 188, 46, '255,240,180', 0.9 * Math.sin(Math.PI * (u - 0.44) / 0.18)); ctx.restore(); }
    govde(ctx, 430, 204, 142, 96, BUYUK, ['#b9c4ff', '#6b79dc', '#2c2f86'], 0.20);
    baslik(ctx, 'Ribozom', 'Protein üretir: saniyede yaklaşık 5 amino asit ekler');
    ctx.textAlign = 'center'; yazi(ctx, 'mRNA', 120, my(120) + 30, 15, 400, '#ffc6dc', 1); yazi(ctx, 'protein', 590, 142, 15, 400, '#f0f4ff', 1); yazi(ctx, 'tRNA', 694, 420, 15, 400, '#a8f0de', 1);
  }

  // ================================================================ 2 · kinezin
  function kinezin(ctx, t) {
    var P = 1.15, n = Math.floor(t / P), u = kes(t / P), e = yumusak(u / 0.6), D = 60, X = D * (n - 0.5 + e), i, j, x;
    zemin(ctx, t, '#1a4a63', '#07182a', X * 0.9);
    // mikrotübül
    for (j = 4; j >= 0; j--) for (i = 0; i < 38; i++) {
      var ofs = ((-X % D) + D) % D; x = -D + ofs + i * D / 2 + j * 4 + (452 % D) - D; if (x < -20 || x > W + 20) continue;
      var c = Math.floor(i % 2) ? ['#d8ffe9', '#5cc79a', '#14553c'] : ['#e4f4ff', '#5fa8d8', '#17466e'], y = 372 + j * 25;
      ctx.globalAlpha = 1 - 0.13 * j; top(ctx, x, y, 16.4, c[0], c[1], c[2]);
    }
    ctx.globalAlpha = 1;
    var gl = ctx.createLinearGradient(0, 360, 0, H); gl.addColorStop(0, 'rgba(4,14,26,0)'); gl.addColorStop(1, 'rgba(4,14,26,0.75)'); ctx.fillStyle = gl; ctx.fillRect(0, 360, W, H - 360);
    // ayaklar ve boyun
    var hx = 452, hy = 284 + 4 * Math.cos(TAU * u), ayak = [[452 + D * n - X, 344, n], [452 + D * (n - 1 + 2 * e) - X, 340 - 24 * Math.sin(Math.PI * e), n + 1]];
    if (n % 2) ayak.reverse();
    ayak.forEach(function (a, i) {
      ctx.lineCap = 'round'; [[11, i ? '#7a3f10' : '#6b2a55'], [7, i ? '#ffb45a' : '#ff8fc0']].forEach(function (c) { ctx.lineWidth = c[0]; ctx.strokeStyle = c[1]; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo((hx + a[0]) / 2 + 9, (hy + a[1]) / 2 - 8, a[0], a[1] - 6); ctx.stroke(); });
      ctx.save(); ctx.translate(a[0], a[1]); ctx.scale(1.25, 1); top(ctx, 0, 0, 16, '#fff4e0', i ? '#ffa640' : '#ff78b4', i ? '#7a3f10' : '#6b1f4c'); ctx.restore();
    });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; if (u < 0.3) parla(ctx, 452 + D * n - X, 346, 40, '255,220,120', 0.95 * Math.sin(Math.PI * u / 0.3)); ctx.restore();   // her adımda bir ATP harcanır
    // sap: birbirine sarılı iki iplik
    var vx = 440 - 10 * Math.sin(TAU * u) + 5 * Math.sin(t * 0.8), vy = 138 + 5 * Math.sin(t * 1.1), q;
    [0, Math.PI].forEach(function (f, i) {
      ctx.strokeStyle = i ? '#ffb45a' : '#ff8fc0'; ctx.lineWidth = 5; ctx.beginPath();
      for (q = 0; q <= 1.001; q += 0.04) ctx.lineTo(ara(hx, vx, q) + 5 * Math.sin(q * 15 + f), ara(hy, vy + 92, q)); ctx.stroke();
    });
    top(ctx, hx, hy, 8, '#fff4e0', '#ffc27a', '#7a3f10');
    // yük kesesi
    parla(ctx, vx, vy, 150, '255,150,200', 0.25);
    var g = ctx.createRadialGradient(vx - 36, vy - 40, 6, vx, vy, 96); g.addColorStop(0, 'rgba(255,240,250,0.95)'); g.addColorStop(0.35, 'rgba(255,170,205,0.80)'); g.addColorStop(0.85, 'rgba(196,84,140,0.80)'); g.addColorStop(1, 'rgba(120,36,84,0.95)');
    ctx.fillStyle = g; daire(ctx, vx, vy, 94); ctx.fill();
    for (i = 0; i < 26; i++) { var r = 74 * Math.sqrt((i + 0.5) / 26), a = i * 2.4 + 0.25 * Math.sin(t * 0.7 + i), m = AMINO[i % 6]; ctx.globalAlpha = 0.8; top(ctx, vx + r * Math.cos(a), vy + r * Math.sin(a), 7 + (i % 3) * 2, m[0], m[1], m[2]); }
    ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(255,214,232,0.9)'; ctx.lineWidth = 3; daire(ctx, vx, vy, 94); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,190,218,0.7)'; daire(ctx, vx, vy, 86); ctx.stroke();
    baslik(ctx, 'Motor protein (kinezin)', 'Yükü 8 nanometrelik adımlarla taşır');
    ctx.textAlign = 'center'; yazi(ctx, 'protein dolu kesecik', 646, 120, 15, 400, '#f0f4ff', 1); yazi(ctx, 'mikrotübül (taşıma yolu)', 150, 344, 15, 400, '#bff5dd', 1);
  }

  // ================================================================ 3 · ATP sentaz
  var PROTON = []; for (k = 0; k < 46; k++) PROTON.push([rnd() * W, 104 + 88 * rnd(), rnd() * TAU, 0.5 + rnd()]);
  function hart(ctx, x, y, sol) { ctx.globalAlpha = sol; top(ctx, x, y, 8, '#fff6d8', '#ffc83d', '#a35c00'); ctx.fillStyle = '#5a3000'; ctx.fillRect(x - 3.6, y - 0.9, 7.2, 1.8); ctx.fillRect(x - 0.9, y - 3.6, 1.8, 7.2); ctx.globalAlpha = 1; }
  function molekul(ctx, x, y, ad, sol) {
    ctx.save(); ctx.globalAlpha = Math.max(0, sol); if (ad === 'ATP') parla(ctx, x, y, 44, '255,220,120', 0.8);
    top(ctx, x, y, 19, ad === 'ATP' ? '#fffbe0' : '#e2e9f5', ad === 'ATP' ? '#ffd23f' : '#8ea6c8', ad === 'ATP' ? '#b06a00' : '#3a4e70');
    ctx.fillStyle = ad === 'ATP' ? '#5a3000' : '#14233c'; ctx.font = '700 13px ' + Sahne.YAZI; ctx.textAlign = 'center'; ctx.fillText(ad, x, y + 4.5); ctx.restore();
  }
  function sentaz(ctx, t) {
    var th = t * 1.5, X = 452, Y = 246, i, a, x, s, NC = 10, kay = th / (TAU / NC), f = kes(kay);
    zemin(ctx, t, '#5c2a22', '#1c0b12', 0);
    var g = ctx.createLinearGradient(0, 84, 0, 220); g.addColorStop(0, 'rgba(255,180,90,0)'); g.addColorStop(1, 'rgba(255,180,90,0.20)'); ctx.fillStyle = g; ctx.fillRect(0, 84, W, 136);
    for (i = 0; i < PROTON.length; i++) { s = PROTON[i]; hart(ctx, s[0] + 10 * Math.sin(t * s[3] + s[2]), s[1] + 8 * Math.cos(t * s[3] * 1.1 + s[2]), 0.9); }
    // zar: iki sıra lipit
    for (i = 0, x = 4; x < W; x += 13, i++) {
      if (x > X - 66 && x < X + 116) continue; s = 2.5 * Math.sin(x * 0.02 + t * 0.9);
      ctx.strokeStyle = 'rgba(255,214,170,0.55)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      [-1, 1].forEach(function (y) { ctx.beginPath(); ctx.moveTo(x - 2.5, Y + s + y * 26); ctx.quadraticCurveTo(x - 5, Y + s + y * 14, x - 2.5, Y + s + y * 3); ctx.moveTo(x + 2.5, Y + s + y * 26); ctx.quadraticCurveTo(x + 5, Y + s + y * 14, x + 2.5, Y + s + y * 3); ctx.stroke(); top(ctx, x, Y + s + y * 31, 6.4, '#fff0da', '#e89a63', '#8a4420'); });
    }
    // sabit yan sap
    ctx.lineCap = 'round'; [[13, '#17544a'], [8, '#6fd9c2']].forEach(function (c) { ctx.lineWidth = c[0]; ctx.strokeStyle = c[1]; ctx.beginPath(); ctx.moveTo(X + 92, 262); ctx.bezierCurveTo(X + 106, 320, X + 128, 400, X + 52, 436); ctx.stroke(); });
    // giren ve çıkan protonlar (sağdaki kanal)
    for (i = 0; i < 3; i++) { s = (i + f) / 3; hart(ctx, ara(X + 128, X + 60, yumusak(s)), ara(140, Y - 8, s), Math.min(1, s * 4)); s = (i + f) / 3; hart(ctx, ara(X + 60, X + 170, s), ara(Y + 12, 372, s), 1 - s * s); }
    // dönen halka ve mil
    var h = []; for (i = 0; i < NC; i++) { a = th + i * TAU / NC; h.push([Math.cos(a), Math.sin(a), i]); }
    h.sort(function (p, q) { return p[1] - q[1]; });
    function c(p) {
      var q = 0.5 + 0.5 * p[1], cx = X + 47 * p[0], cy = Y + 9 * p[1], gg = ctx.createLinearGradient(cx - 12, 0, cx + 12, 0), k1 = Math.round(ara(70, 190, q)), k2 = Math.round(ara(90, 214, q));
      gg.addColorStop(0, 'rgb(' + k1 + ',' + k2 + ',255)'); gg.addColorStop(1, 'rgb(' + Math.round(k1 * 0.42) + ',' + Math.round(k2 * 0.45) + ',' + Math.round(ara(120, 190, q)) + ')');
      ctx.fillStyle = gg; ctx.save(); ctx.translate(cx, cy); ctx.rotate(TAU / 4); kapsul(ctx, 42, 12.5); ctx.restore(); ctx.fill(); ctx.strokeStyle = 'rgba(16,24,70,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
      if (p[2] % 10 !== 9) hart(ctx, cx, cy - 2, 0.35 + 0.65 * q);
    }
    var on = h.slice(5), arka = h.slice(0, 5); arka.forEach(c);
    var BAS = 398, b = []; for (i = 0; i < 6; i++) { a = i * TAU / 6 + 0.3; b.push([Math.cos(a), Math.sin(a), i, a]); } b.sort(function (p, q) { return p[1] - q[1]; });
    function lob(p) {
      var beta = p[2] % 2, isik = beta ? Math.pow(Math.max(0, Math.cos(th - p[3])), 6) : 0, q = 0.5 + 0.5 * p[1], cx = X + 47 * p[0], cy = BAS + 12 * p[1];
      ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 1.42); ctx.globalAlpha = 1;
      top(ctx, 0, 0, 35, beta ? '#fff0b8' : '#ffd8c4', beta ? '#f2b63c' : '#e87a58', beta ? '#8a5200' : '#7a2a1a'); ctx.fillStyle = 'rgba(20,6,14,' + (0.45 * (1 - q)).toFixed(2) + ')'; daire(ctx, 0, 0, 35.4); ctx.fill();
      if (isik > 0.02) { ctx.globalCompositeOperation = 'lighter'; parla(ctx, 0, 0, 40, '255,225,130', 0.75 * isik); } ctx.restore();
    }
    b.slice(0, 3).forEach(lob);
    var ml = ctx.createLinearGradient(X - 13, 0, X + 13, 0); ml.addColorStop(0, '#dfe6ff'); ml.addColorStop(0.45, '#7f92ec'); ml.addColorStop(1, '#2a3484');
    ctx.fillStyle = ml; ctx.fillRect(X - 13, Y + 34, 26, 118);
    for (i = 0; i < 12; i++) { a = th + i * 0.55; if (Math.sin(a) > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (0.55 * Math.sin(a)).toFixed(2) + ')'; daire(ctx, X + 11 * Math.cos(a), Y + 40 + i * 8, 2.6); ctx.fill(); } }   // milin dönüşü görünsün
    on.forEach(c); b.slice(3).forEach(lob);
    // kanal proteini
    govde(ctx, X + 88, Y, 27, 44, lekeli(5, 16, 27, 44), ['#c9fff0', '#4fbfa6', '#14574b'], 0.88);
    // ADP girer, ATP çıkar: her turda üç tane
    for (i = 0; i < 3; i++) {
      s = kes(th / TAU + i / 3); var yon = i === 1 ? -1 : i === 2 ? 1 : (Math.floor(th / TAU) % 2 ? 1 : -1);
      if (s < 0.38) molekul(ctx, ara(X + yon * 330, X + yon * 84, yumusak(s / 0.38)), ara(330 + 26 * i, 400, yumusak(s / 0.38)), 'ADP', Math.min(1, s * 9) * Math.min(1, (0.38 - s) * 12));
      else if (s > 0.44) { var q = (s - 0.44) / 0.56; molekul(ctx, X + yon * (84 + 300 * q), 408 + 52 * Math.sin(q * 2.2) - 30 * q, 'ATP', Math.min(1, q * 7) * Math.min(1, (1 - q) * 3)); }
    }
    baslik(ctx, 'ATP sentaz', 'Mitokondride enerji üretir: saniyede 100’den fazla tur atar');
    ctx.textAlign = 'right'; yazi(ctx, 'hidrojen iyonları (H⁺)', W - 28, 78, 15, 400, '#ffe2a0', 1); ctx.textAlign = 'left'; yazi(ctx, 'mitokondri iç zarı', 28, 304, 15, 400, '#ffd9bd', 1);
  }

  // ================================================================ görünümler arasında geçiş
  var YAKIN = [null, [316, 390, ribozom], [760, 236, kinezin], [724, 344, sentaz]];
  var ADLAR = ['Ribozoma yaklaş', 'Taşıyıcı motora yaklaş', 'Enerji üretimine yaklaş', 'Bütün hücreye dön'];
  var dugme = document.getElementById('b-hucre'), odak = 0, hedef = 0, z = 0, sakin = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function gec(n) { hedef = n; dugme.classList.toggle('geri-don', n === 3); dugme.setAttribute('aria-label', ADLAR[n]); }
  dugme.addEventListener('click', function () { gec((hedef + 1) % 4); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cv.offsetParent && hedef) gec(0); });

  var cv = Sahne('c-hucre', function (ctx, t, dt) {
    if (t === 0 && dt === 0) { odak = z = 0; gec(0); }                 // sayfaya yeni girildi
    var hiz = sakin ? 99 : 1;
    if (odak !== hedef) { z = Math.max(0, z - dt * hiz / 1.0); if (z === 0) odak = hedef; }
    else if (odak) z = Math.min(1, z + dt * hiz / 1.5);
    var e = yumusak(z), f = YAKIN[odak], ic = yumusak((e - 0.45) / 0.4);
    if (ic < 0.999) {
      var b = Math.exp(2.5 * e);
      ctx.save();
      if (f) { ctx.translate(ara(f[0], W / 2, e), ara(f[1], H / 2, e)); ctx.scale(b, b); ctx.translate(-f[0], -f[1]); }
      hucre(ctx, t, 1 - yumusak(z / 0.35)); ctx.restore();
    }
    if (f && ic > 0.001) {
      ctx.save(); ctx.globalAlpha = 1;
      if (ic < 0.999) {                                               // yakın plan ayrı bir tuvale çizilip saydam bindirilir
        if (!ara2.width || ara2.width !== cv.width) { ara2.width = cv.width; ara2.height = cv.height; }
        var c2 = ara2.getContext('2d'), o = cv.width / W; c2.setTransform(o, 0, 0, o, 0, 0); f[2](c2, t);
        ctx.globalAlpha = ic; ctx.drawImage(ara2, 0, 0, W, H);
      } else f[2](ctx, t);
      ctx.restore();
    }
  });
  var ara2 = document.createElement('canvas');
})();
