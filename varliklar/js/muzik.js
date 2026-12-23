// Arka plan müziği: sayfa açılınca kendiliğinden başlar, sunum boyunca başa dönerek çalar.
// Tarayıcı izinsiz sesi engellerse (adres elle açılınca çoğu tarayıcı engeller) görselin ortasında
// bir oynat düğmesi çıkar; ilk tıklamada ya da tuşa basışta müzik başlar. Engel yoksa düğme hiç görünmez.
// Engeli kaldırmak için: Chrome > site ayarları > Ses > İzin ver.
// Sağ alttaki düğme ya da M tuşu sesi kapatır, açar. Sekme arka plandayken müzik durur.
(function () {
  var DUZEY = 1;                                                      // ses düzeyi (0–1)
  var dugme = document.querySelector('.ses'), acik = true, hedef = 0, son = null, donuyor = false;
  var ses = new Audio('varliklar/ses/fon.mp3?s=2'); ses.loop = true; ses.preload = 'auto'; ses.volume = 0;
  var ayarli = (function () { var a = new Audio(); a.volume = 0.5; return a.volume === 0.5; })();        // iPhone'da ses düzeyi hep 1 kalır: kısmadan durdur
  var OLAY = ['pointerdown', 'pointerup', 'click', 'touchend', 'keydown'];

  function goster() {
    var c = !ses.paused && acik;
    dugme.classList.toggle('sessiz', !c); dugme.setAttribute('aria-pressed', String(c)); dugme.setAttribute('aria-label', c ? 'Müziği kapat' : 'Müziği aç'); dugme.title = c ? 'Müziği kapat (M)' : 'Müziği aç (M)';
  }
  function kis(simdi) {                                               // ses düzeyi yumuşakça değişir
    var dt = son === null ? 0 : Math.min(0.1, (simdi - son) / 1000), f = hedef - ses.volume; son = simdi;
    ses.volume = Math.max(0, Math.min(1, ses.volume + Math.sign(f) * Math.min(Math.abs(f), dt * DUZEY / (f > 0 ? 0.4 : 0.6))));
    if (ses.volume === hedef || Math.abs(hedef - ses.volume) < 0.001) { donuyor = false; son = null; if (!hedef) { ses.pause(); goster(); } return; }
    requestAnimationFrame(kis);
  }
  function duzey(h) { hedef = h; if (!ayarli) { if (!h) { ses.pause(); goster(); } return; } if (!donuyor) { donuyor = true; son = null; requestAnimationFrame(kis); } }
  function cal() {
    var p = ses.play();
    if (p && p.then) p.then(function () { birak(); kaldir(); duzey(DUZEY); goster(); }, function (h) { goster(); if (h && h.name === 'NotAllowedError' && !denendi) perdele(); denendi = true; });
  }

  // tarayıcı sesi engelledi: açık sayfanın görselinin üstünde oynat düğmesi
  var perde = null, denendi = false;
  function yerlestir() {
    var g = perde && document.querySelector('.slayt.acik .sahne canvas');
    if (!g) return;
    var r = g.getBoundingClientRect(), o = perde.firstChild.style;
    o.left = r.left + 'px'; o.top = r.top + 'px'; o.width = r.width + 'px'; o.height = r.height + 'px';
  }
  function perdele() {
    perde = document.createElement('div'); perde.className = 'perde';
    perde.innerHTML = '<button type="button" aria-label="Sunumu müzikle başlat"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><path d="M40 29.5v41L73 50z"/></svg></button>';
    document.body.appendChild(perde); document.body.classList.add('bekliyor'); yerlestir();
    addEventListener('resize', yerlestir); addEventListener('scroll', yerlestir, true); addEventListener('hashchange', yerlestir); addEventListener('keydown', tus, true);
  }
  function kaldir() {
    if (!perde) return;
    var p = perde; perde = null; document.body.classList.remove('bekliyor'); p.classList.add('gidiyor'); setTimeout(function () { p.remove(); }, 450);
    removeEventListener('resize', yerlestir); removeEventListener('scroll', yerlestir, true); removeEventListener('hashchange', yerlestir); removeEventListener('keydown', tus, true);
  }
  function tus(e) {                                                   // ilk tuş yalnız müziği başlatır, sayfa çevirmez
    if (yenileme(e) || e.ctrlKey || e.metaKey || e.altKey || /^(Tab|Shift|Control|Alt|Meta|AltGraph|CapsLock|F\d+)$/.test(e.key)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.key === 'Escape') kaldir(); else cal();
  }
  function yenileme(e) { return !e.altKey && !e.shiftKey && ((e.key === 'F5' && !e.ctrlKey && !e.metaKey) || ((e.key === 'r' || e.key === 'R') && (e.ctrlKey || e.metaKey))); }
  function ilk(e) { if (e.key && yenileme(e)) return; if (acik && ses.paused && !(e.target.closest && e.target.closest('.ses')) && e.key !== 'm' && e.key !== 'M') cal(); }
  function birak() { OLAY.forEach(function (o) { document.removeEventListener(o, ilk, true); }); }
  OLAY.forEach(function (o) { document.addEventListener(o, ilk, true); });

  function degistir() {
    if (ses.paused || !acik) { acik = true; cal(); }
    else { acik = false; duzey(0); dugme.classList.add('sessiz'); dugme.setAttribute('aria-pressed', 'false'); dugme.setAttribute('aria-label', 'Müziği aç'); dugme.title = 'Müziği aç (M)'; }
  }
  dugme.addEventListener('click', degistir);
  document.addEventListener('keydown', function (e) { if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) degistir(); });
  // F5 / Ctrl+R: yenilemeyi sayfa kendisi yapınca tarayıcı müziğin baştan kendiliğinden başlamasına izin verir.
  document.addEventListener('keydown', function (e) { if (yenileme(e)) { e.preventDefault(); location.reload(); } });
  var durdu = false;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { durdu = !ses.paused; ses.pause(); } else if (durdu && acik) { durdu = false; cal(); }
  });
  goster(); cal();
})();
