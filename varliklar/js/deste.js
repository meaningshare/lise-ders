// Sunumun gezintisi ve görsellerin ortak çerçevesi.
// Sayfalar: index.html'deki her <section class="slayt" id="..."> bir sayfadır; adres #id ile doğrudan açılır.
(function () {
  var deste = document.getElementById('deste');
  var sayfalar = [].slice.call(deste.querySelectorAll('.slayt'));
  var geri = deste.querySelector('.geri'), ileri = deste.querySelector('.ileri'), sayac = deste.querySelector('.sayac');
  var su = -1, n = sayfalar.length;

  function bul(h) { for (var i = 0; i < n; i++) if ('#' + sayfalar[i].id === h) return i; return -1; }
  function git(i, adresKalsin) {
    if (i === su) return;
    su = i;
    sayfalar.forEach(function (s, j) { s.classList.toggle('acik', j === i); });
    sayac.textContent = (i + 1) + ' / ' + n;
    if (!adresKalsin) history.replaceState(null, '', '#' + sayfalar[i].id);
  }
  function adim(d) { if (n > 1) git((su + d + n) % n); }              // döngülü: son sayfadan ilk sayfaya
  geri.disabled = ileri.disabled = n < 2;
  geri.addEventListener('click', function () { adim(-1); });
  ileri.addEventListener('click', function () { adim(1); });

  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var d = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (d) { adim(d); e.preventDefault(); }
    else if (e.key === 'Home') { git(0); e.preventDefault(); }
    else if (e.key === 'End') { git(n - 1); e.preventDefault(); }
  });
  window.addEventListener('hashchange', function () { var k = bul(location.hash); if (k >= 0) git(k, true); });
  var x0 = null;                                                      // telefonda parmakla kaydırma
  function yer(p) { return Sahne.donuk() ? p.clientY : p.clientX; }   // sayfa çeyrek tur dönükse soldan sağa = yukarıdan aşağı
  var x1 = 0;
  deste.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? yer(e.touches[0]) : null; x1 = x0; }, { passive: true });
  deste.addEventListener('touchmove', function (e) { if (e.touches.length > 1) x0 = null; else x1 = yer(e.touches[0]); }, { passive: true });
  function birak() {                                                  // tarayıcı kaydırmayı üstlenirse touchend yerine touchcancel gelir
    if (x0 === null) return;
    var dx = x1 - x0; x0 = null;
    if (Math.abs(dx) > 50) adim(dx < 0 ? 1 : -1);
  }
  deste.addEventListener('touchend', birak); deste.addEventListener('touchcancel', birak);

  // yıldız: isim ve âyet şeridini açar, kapatır
  deste.addEventListener('click', function (e) {
    var y = e.target.closest('.yildiz'), p = e.target.closest('.isim');
    if (!y && !p) return;
    if (!y) y = deste.querySelector('[aria-controls="' + p.id + '"]');
    p = document.getElementById(y.getAttribute('aria-controls'));
    y.setAttribute('aria-expanded', String(p.classList.toggle('acik')));
  });

  var k0 = bul(location.hash);
  git(k0 < 0 ? 0 : k0, k0 < 0);
})();

// Telefonda sunum hep yatay durur; bunu deste.css yapar. Tam ekran kendiliğinden açılmaz: tarayıcı her girişte "tam ekrandan
// çıkmak için…" uyarısı gösterir ve sayfa bunu kapatamaz. Onun yerine:
//   1. tam ekran düğmesi: ekranı doldurur ve sayfayı yatay konuma sabitler; telefon döndürülünce sayfa dönmez. Tarayıcılar yön
//      kilidine yalnız tam ekranda izin verir; çıkınca kilidi kendileri kaldırır. iPhone'da bu özellik yok, düğme görünmez.
//   2. ilk parmak kaydırmada tarayıcı adres çubuğunu kendisi gizleyebilir (deste.css); burada yalnız gizlenip gizlenmediği izlenir
//   3. ana ekrana eklenen simgeden açılınca çubuk hiç görünmez, yön sabittir (uygulama.webmanifest)
(function () {
  var kok = document.documentElement, yon = window.screen && screen.orientation, d = document.querySelector('.tam-ekran');
  if (!kok.requestFullscreen || matchMedia('(display-mode: fullscreen)').matches) return;
  d.hidden = false;
  function sabitle() {                                                // o an yan tutuluyorsa o yönde, değilse sayfanın durduğu yönde
    if (!yon || !yon.lock) return;
    try { yon.lock(/^landscape/.test(yon.type) ? yon.type : 'landscape-primary').catch(function () {}); } catch (h) {}
  }
  d.addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    else kok.requestFullscreen({ navigationUI: 'hide' }).then(sabitle, function () {});
  });
  document.addEventListener('fullscreenchange', function () {
    var a = !!document.fullscreenElement;
    if (!a && yon && yon.unlock) try { yon.unlock(); } catch (h) {}
    d.setAttribute('aria-pressed', String(a)); d.setAttribute('aria-label', a ? 'Tam ekrandan çık' : 'Tam ekran yap ve sayfayı sabitle');
  });
})();
(function () {
  var olc = document.createElement('div'), kok = document.documentElement;
  olc.style.cssText = 'position:absolute;top:0;width:0;height:100lvh;visibility:hidden';                    // çubuk gizliyken pencerenin yüksekliği
  kok.appendChild(olc);
  function bak() { kok.classList.toggle('cubuk-gizli', olc.offsetHeight > 0 && window.innerHeight >= olc.offsetHeight - 2); }
  addEventListener('resize', bak); bak();
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); });        // tarayıcı "ana ekrana ekle" şeridini kendiliğinden çıkarmasın
})();

// Sahne(id, ciz): canvas'ı 904 × 496 birimlik alana ölçekler ve yalnız görünürken çizer.
// ciz(ctx, t, dt): t sayfa açıldığından beri geçen süre (s); sayfaya her dönüşte 0'dan başlar.
window.Sahne = function (id, ciz) {
  var cv = document.getElementById(id), ctx = cv.getContext('2d'), son = null, t = 0;
  function kare(simdi) {
    requestAnimationFrame(kare);
    if (cv.offsetParent === null) { son = null; t = 0; return; }
    var w = Math.round(Sahne.en(cv) * Math.min(window.devicePixelRatio || 1, 2));
    if (w > 0 && w !== cv.width) { cv.width = w; cv.height = Math.round(w * 496 / 904); }
    var dt = son === null ? 0 : Math.min((simdi - son) / 1000, 0.05);
    son = simdi; t += dt;
    ctx.setTransform(cv.width / 904, 0, 0, cv.width / 904, 0, 0);
    ciz(ctx, t, dt);
  }
  requestAnimationFrame(kare);
  return cv;
};

// ---- görsellerin ortak yardımcıları
Sahne.donuk = function () { return matchMedia('(orientation: portrait) and (max-width: 500px) and (pointer: coarse)').matches; };        // deste.css'teki koşulla aynı
Sahne.en = function (cv) { var r = cv.getBoundingClientRect(); return Math.max(r.width, r.height); };        // sayfa dönükken de görselin uzun kenarı
Sahne.YAZI = '"Source Sans 3", "Segoe UI", system-ui, sans-serif';
Sahne.rasgele = function (a) { return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
Sahne.yumusak = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * u * (u * (u * 6 - 15) + 10); };
Sahne.yazi = function (ctx, s, x, y, boy, kalin, renk, sol) {        // koyu konturlu yazı; sol: 0-1 görünürlük (kontur için)
  ctx.font = kalin + ' ' + boy + 'px ' + Sahne.YAZI; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(5,9,26,' + (0.8 * sol).toFixed(3) + ')'; ctx.lineWidth = 3.5; ctx.strokeText(s, x, y);
  ctx.fillStyle = renk; ctx.fillText(s, x, y);
};
Sahne.gok = function (ctx, yildizlar, t) {                           // gece göğü: [x, y, yarıçap, evre, hız, renk]
  var g = ctx.createLinearGradient(0, 0, 0, 496), i, s;
  g.addColorStop(0, '#050918'); g.addColorStop(1, '#0a1430');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 904, 496);
  for (i = 0; i < yildizlar.length; i++) {
    s = yildizlar[i];
    ctx.fillStyle = (s[5] < 0.25 ? 'rgba(255,228,196,' : 'rgba(225,234,255,') + (0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * s[4] + s[3]))).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(s[0], s[1], s[2], 0, 2 * Math.PI); ctx.fill();
  }
};
Sahne.yildizlar = function (tohum, n) {
  var r = Sahne.rasgele(tohum), l = [];
  while (l.length < n) l.push([r() * 904, r() * 496, 0.35 + Math.pow(r(), 4) * 1.3, r() * 2 * Math.PI, 0.4 + r() * 1.4, r()]);
  return l;
};

// mr-ders'ten alınan görseller (manyetik-alan.js, gunes-ruzgari.js, proton.js) iki dillidir; bu sunumda Türkçesi seçilir.
window.manaL = function (tr) { return Array.isArray(tr) ? tr[0] : tr; };
