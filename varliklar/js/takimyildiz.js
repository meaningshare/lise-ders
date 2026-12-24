// 2. sayfa: takımyıldızdaki yıldızlar gerçekten yan yana mı? (Avcı / Orion)
// Dünya'dan görünen şekil açılır; sonra bakış yana kayar ve yıldızların uzaklıklarının çok farklı olduğu görünür.
// Tıklayınca iki bakış arasında geçilir. Yıldızların yönleri (Hipparcos) ve uzaklıkları ölçülmüş değerlerdir; yandan görünüş
// gerçek orantıdadır. Yalnız yıldızların çizim büyüklüğü temsilîdir: gökyüzündeki parlaklıklarını gösterir. Yandan görünüşte
// yıldızlardan bize gelen ışık da görünür.
//
// Uzaklıkların kaynağı (1 parsek = 3,2616 ışık yılı):
//   Bellatrix 77 pc, Saiph 198 pc, Rigel 264 pc : Hipparcos, van Leeuwen 2007
//   Betelgeuse 168 (+27 −15) pc                 : Joyce ve ark. 2020, ApJ 902, 63 (başka ölçümler 500–720 ışık yılı arasında)
//   Kemer'in üç yıldızı 380 pc, Meissa 395 pc   : Foley ve ark. 2023, ApJ 947, 66 (tek tek uzaklıkları kesin bilinmiyor; ortalama)
(function () {
  var TAU = 2 * Math.PI, W = 904, H = 496, RAD = Math.PI / 180, yumusak = Sahne.yumusak, yazi = Sahne.yazi, i;
  function ara(a, b, u) { return a + (b - a) * u; }
  var RA0 = 83.9, DE0 = 0.1;                                           // bakış yönü: Avcı'nın ortası

  // yön (sağ açıklık, dik açıklık) → birim vektör: x ileri, y sola (doğu), z yukarı (kuzey)
  function yon(ra, de) {
    var a = (ra - RA0) * RAD, d = de * RAD, x = Math.cos(d) * Math.cos(a), y = Math.cos(d) * Math.sin(a), z = Math.sin(d), e = DE0 * RAD;
    return [x * Math.cos(e) + z * Math.sin(e), y, z * Math.cos(e) - x * Math.sin(e)];
  }
  // yanda: yandan görünüşte yazının yıldıza göre yeri [x, y, hiza]; onde: Dünya'dan görünüşte
  var Y = [
    { ad: 'Betelgeuse', ra: 88.793, de: 7.407, ly: 548, yaz: '≈ 550', m: 0.45, renk: 3, onde: [-17, 5, 'right'], yanda: [0, -34, 'center'] },
    { ad: 'Bellatrix', ra: 81.283, de: 6.350, ly: 252, yaz: '≈ 250', m: 1.64, renk: 0, onde: [15, 5, 'left'], yanda: [0, -34, 'center'] },
    { ad: 'Meissa', ra: 83.785, de: 9.934, ly: 1288, yaz: '≈ 1.300', m: 3.39, renk: 0, onde: [12, 4, 'left'], yanda: [0, -30, 'center'] },
    { ad: 'Mintaka', ra: 83.002, de: -0.299, ly: 1239, m: 2.25, renk: 0 },
    { ad: 'Alnilam', ra: 84.053, de: -1.202, ly: 1239, m: 1.69, renk: 0 },
    { ad: 'Alnitak', ra: 85.190, de: -1.943, ly: 1239, m: 1.74, renk: 0 },
    { ad: 'Saiph', ra: 86.939, de: -9.670, ly: 646, yaz: '≈ 650', m: 2.07, renk: 0, onde: [-15, 5, 'right'], yanda: [0, 27, 'center'] },
    { ad: 'Rigel', ra: 78.634, de: -8.202, ly: 861, yaz: '≈ 860', m: 0.18, renk: 0, onde: [18, 5, 'left'], yanda: [0, 30, 'center'] }];
  Y.forEach(function (s) { var v = yon(s.ra, s.de); s.p = [v[0] * s.ly, v[1] * s.ly, v[2] * s.ly]; });
  var KOL = [[2, 0], [2, 1], [0, 1], [0, 5], [1, 3], [3, 4], [4, 5], [5, 6], [3, 7], [6, 7]];   // şekli çizen kenarlar

  var ARKA = GOKYUZU.avci.filter(function (s) {                        // çevredeki öteki gerçek yıldızlar (uzaklıkları gösterilmez)
    return !Y.some(function (y) { return Math.abs(y.ra - s[0]) < 0.05 && Math.abs(y.de - s[1]) < 0.05; });
  }).map(function (s) { return { v: yon(s[0], s[1]), r: Math.max(0.65, 2.1 - 0.26 * s[2]), a: Math.max(0.4, 1.2 - 0.13 * s[2]), renk: s[3], f: s[0] * 7 % TAU }; });
  var RENK = ['190,212,255', '232,238,255', '255,240,208', '255,190,128'], gok = Sahne.yildizlar(63, 170);

  // yıldız ışıması bir kez çizilir, sonra resim olarak basılır
  function isima(r) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.10, 'rgba(255,255,255,0.95)'); g.addColorStop(0.17, 'rgba(' + r + ',0.62)');
    g.addColorStop(0.42, 'rgba(' + r + ',0.15)'); g.addColorStop(1, 'rgba(' + r + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
  }
  var PARLAK = RENK.map(isima);

  // ---------------------------------------------------------------- bakış: Avcı'ya doğru duran kamera, bir noktanın çevresinde yana döner
  var PX = 690, kam = {};
  function kamera(u) {
    var q = u * 90 * RAD, e = u * 6 * RAD, D = PX * Math.pow(2500 / PX, u);
    kam.f = 1130 * Math.pow(1.262, u); kam.D = D;
    // ileri, sol ve yukarı birim vektörleri
    kam.i = [Math.cos(q) * Math.cos(e), Math.sin(q) * Math.cos(e), -Math.sin(e)];
    kam.s = [-Math.sin(q), Math.cos(q), 0];
    kam.y = [Math.cos(q) * Math.sin(e), Math.sin(q) * Math.sin(e), Math.cos(e)];
    kam.ox = W / 2 + 12 * u; kam.oy = ara(H / 2, 236, u);
  }
  function nokta(p) {                                                  // uzaydaki nokta → [ekran x, ekran y, derinlik]
    var x = p[0] - PX, y = p[1], z = p[2];
    var d = x * kam.i[0] + y * kam.i[1] + z * kam.i[2] + kam.D, s = x * kam.s[0] + y * kam.s[1], v = x * kam.y[0] + y * kam.y[1] + z * kam.y[2];
    return [kam.ox - kam.f * s / d, kam.oy - kam.f * v / d, d];
  }
  function sonsuz(v) {                                                 // çok uzaktaki yıldız: yalnız yönü değişir
    var d = v[0] * kam.i[0] + v[1] * kam.i[1] + v[2] * kam.i[2];
    if (d < 0.15) return null;
    return [kam.ox - kam.f * (v[0] * kam.s[0] + v[1] * kam.s[1]) / d, kam.oy - kam.f * (v[0] * kam.y[0] + v[1] * kam.y[1] + v[2] * kam.y[2]) / d];
  }

  var dugme = document.getElementById('b-takimyildiz'), sakin = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var u = 0, hedef = 0, acilis = true, isik = null, k;
  function gec(v) {
    hedef = v; acilis = false; dugme.classList.toggle('geri-don', !!v);
    dugme.setAttribute('aria-label', v ? 'Dünya’dan bak' : 'Yandan bak');
  }
  dugme.addEventListener('click', function () { gec(hedef ? 0 : 1); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cv.offsetParent && hedef) gec(0); });

  var cv = Sahne('c-takimyildiz', function (ctx, t, dt) {
    if (t === 0 && dt === 0) { gec(0); u = 0; acilis = true; }        // sayfaya yeni girildi
    if (acilis && t > 7) gec(1);                                       // şekil görüldükten sonra bakış kendiliğinden yana kayar
    u += Math.sign(hedef - u) * Math.min(Math.abs(hedef - u), dt / (sakin ? 0.01 : 4.2));
    var b = yumusak(u), giris = sakin ? 1 : yumusak((t - 0.5) / 2.6), on = 1 - yumusak(u / 0.25), yan = yumusak((u - 0.72) / 0.28), s, p, q, r;
    kamera(b);

    Sahne.gok(ctx, [], t);
    for (i = 0; i < gok.length; i++) {
      s = gok[i]; ctx.fillStyle = 'rgba(225,234,255,' + ((0.12 + 0.4 * yan) * (0.45 + 0.3 * Math.sin(t * s[4] + s[3]))).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(s[0], s[1], s[2] * 0.85, 0, TAU); ctx.fill();
    }
    for (i = 0; i < ARKA.length; i++) {
      s = ARKA[i]; p = sonsuz(s.v);
      if (!p || p[0] < -5 || p[0] > W + 5 || p[1] < -5 || p[1] > H + 5) continue;
      ctx.fillStyle = 'rgba(' + RENK[s.renk] + ',' + (s.a * (0.82 + 0.18 * Math.sin(t * 1.9 + s.f)) * (1 - 0.7 * yan)).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(p[0], p[1], s.r, 0, TAU); ctx.fill();
    }

    // bizden yıldızlara giden bakış çizgileri ve uzaklık cetveli
    var biz = nokta([0, 0, 0]), gor = yumusak((u - 0.35) / 0.4), ek = Y.map(function (y) { return nokta(y.p); });
    if (gor > 0.01) {
      ctx.lineWidth = 1;
      for (i = 0; i < Y.length; i++) {
        q = ctx.createLinearGradient(biz[0], biz[1], ek[i][0], ek[i][1]);
        q.addColorStop(0, 'rgba(255,217,138,' + (0.34 * gor).toFixed(3) + ')'); q.addColorStop(1, 'rgba(150,185,255,' + (0.24 * gor).toFixed(3) + ')');
        ctx.strokeStyle = q; ctx.beginPath(); ctx.moveTo(biz[0], biz[1]); ctx.lineTo(ek[i][0], ek[i][1]); ctx.stroke();
      }
    }
    if (yan > 0.01) {
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
      var a0 = nokta([0, 0, -345]), a1 = nokta([1330, 0, -345]);
      ctx.strokeStyle = 'rgba(178,192,226,' + (0.65 * yan).toFixed(3) + ')'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.stroke();
      for (i = 0; i <= 1250; i += 250) {
        p = nokta([i, 0, -345]);
        ctx.strokeStyle = 'rgba(178,192,226,' + (0.8 * yan).toFixed(3) + ')'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(p[0], p[1] - 5); ctx.lineTo(p[0], p[1] + 5); ctx.stroke();
        yazi(ctx, i ? String(i).replace(/\B(?=(\d{3})+$)/g, '.') : '0', p[0], p[1] + 22, 14.5, 400, 'rgba(200,212,240,' + yan.toFixed(3) + ')', yan);
      }
      yazi(ctx, 'Bize uzaklık (ışık yılı)', W / 2 + 12, a0[1] + 46, 16, 700, 'rgba(200,212,240,' + yan.toFixed(3) + ')', yan);
    }

    // aynı anda yola çıkan ışık: hepsi aynı hızla gelir (1 saniyede 100 yıl), yakındaki yıldızınki önce varır
    if (yan > 0.5 && !sakin) {
      isik = isik === null ? 0 : (isik + dt) % 15.5;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < Y.length; i++) {
        r = 1 - isik * 100 / Y[i].ly; if (r <= 0) continue;
        for (k = 0; k < 5; k++) {
          q = Math.min(1, r + k * 9 / Y[i].ly); p = [ara(biz[0], ek[i][0], q), ara(biz[1], ek[i][1], q)]; s = 6.5 - k;
          ctx.globalAlpha = (0.95 - 0.19 * k) * Math.min(1, isik * 2); ctx.drawImage(PARLAK[2], p[0] - s, p[1] - s, 2 * s, 2 * s);
        }
      }
      ctx.restore();
    } else isik = null;

    // şekli çizen çizgiler: açılışta sırayla belirir
    ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (i = 0; i < KOL.length; i++) {
      r = Math.max(0, Math.min(1, giris * KOL.length - i)); if (!r) continue;
      p = ek[KOL[i][0]]; q = ek[KOL[i][1]];
      ctx.strokeStyle = 'rgba(255,217,138,' + (0.72 - 0.27 * b).toFixed(3) + ')';
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(ara(p[0], q[0], r), ara(p[1], q[1], r)); ctx.stroke();
    }

    // yıldızlar
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < Y.length; i++) {
      s = Y[i]; r = (30 - 5.6 * s.m) * (1 + 0.05 * Math.sin(t * 2.3 + i * 1.7)) * (1 - 0.15 * b);
      ctx.drawImage(PARLAK[s.renk], ek[i][0] - r, ek[i][1] - r, 2 * r, 2 * r);
    }
    ctx.restore();
    if (gor > 0.01) {                                                  // biz: Güneş sistemi
      ctx.globalAlpha = gor; q = ctx.createRadialGradient(biz[0], biz[1], 0, biz[0], biz[1], 20);
      q.addColorStop(0, '#fff8dc'); q.addColorStop(0.22, '#ffd35c'); q.addColorStop(0.3, 'rgba(255,190,70,0.4)'); q.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = q; ctx.beginPath(); ctx.arc(biz[0], biz[1], 20, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }

    // yazılar
    ctx.textBaseline = 'alphabetic';
    var ad = giris * on;
    if (ad > 0.01) {
      for (i = 0; i < Y.length; i++) if (Y[i].onde) {
        ctx.textAlign = Y[i].onde[2];
        yazi(ctx, Y[i].ad, ek[i][0] + Y[i].onde[0], ek[i][1] + Y[i].onde[1], 16, 400, 'rgba(240,244,255,' + ad.toFixed(3) + ')', ad);
      }
      ctx.textAlign = 'left'; yazi(ctx, 'Avcı’nın kemeri', ek[3][0] + 16, ek[3][1] + 6, 16, 400, 'rgba(240,244,255,' + ad.toFixed(3) + ')', ad);
    }
    if (yan > 0.01) {
      for (i = 0; i < Y.length; i++) if (Y[i].yaz) etiket(ctx, Y[i].ad, Y[i].yaz, ek[i], Y[i].yanda, yan);
      etiket(ctx, 'Kemer (3 yıldız)', '≈ 1.200', ek[5], [0, 26, 'center'], yan);
      ctx.textAlign = 'center'; yazi(ctx, 'Biz', biz[0], biz[1] - 20, 17, 700, 'rgba(255,226,160,' + yan.toFixed(3) + ')', yan);
    }
    ctx.textAlign = 'left';
    baslik(ctx, 'Dünya’dan görünüş', ['Avcı (Orion): gökyüzündeki', '88 takımyıldızdan biri'], on * (sakin ? 1 : yumusak(t / 1.2)));
    baslik(ctx, 'Yandan görünüş', ['Yıldızların uzaklıkları çok farklı; bu şekil yalnız bizim bulunduğumuz yerden görünür', 'Hareket eden noktalar: aynı anda yola çıkan ışık (1 saniye = 100 yıl)'], yan);
  });
  function etiket(ctx, ad, yaz, p, d, a) {                             // ad ve altında uzaklık
    ctx.textAlign = d[2];
    yazi(ctx, ad, p[0] + d[0], p[1] + d[1], 16, 700, 'rgba(240,244,255,' + a.toFixed(3) + ')', a);
    yazi(ctx, yaz, p[0] + d[0], p[1] + d[1] + 17, 15.5, 400, 'rgba(255,226,160,' + a.toFixed(3) + ')', a);
  }
  function baslik(ctx, bir, iki, a) {
    if (a < 0.01) return;
    yazi(ctx, bir, 24, 36, 20, 700, 'rgba(255,226,160,' + a.toFixed(3) + ')', a);
    for (var j = 0; j < iki.length; j++) yazi(ctx, iki[j], 24, 59 + 21 * j, 16.5, 400, 'rgba(220,229,250,' + a.toFixed(3) + ')', a);
  }
})();
