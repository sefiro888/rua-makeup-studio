/* Portada "telón": la costura se desliza de una casa a otra; la elegida ocupa la escena y la otra queda de franja al fondo. */
(function () {
  var raiz = document.getElementById('telon'); if (!raiz) return;
  var caraE = raiz.querySelector('.cara-mk'), caraV = raiz.querySelector('.cara-bs');
  var marcoE = caraE.querySelector('.marco'), marcoV = caraV.querySelector('.marco');
  var costura = raiz.querySelector('.costura-viva'), sombra = raiz.querySelector('.sombra-telon'), joya = raiz.querySelector('.joya');
  var linea = raiz.querySelector('.indice-linea'), botonesIndice = raiz.querySelectorAll('.indice button');
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  var PAUSA = 6500, VIAJE = 1900;
  var estrecho = function () { return raiz.clientWidth < 760; };
  function posicion(casa) { if (casa === 'ambas') return 0.5; var f = estrecho() ? 0.13 : 0.16; return casa === 'mk' ? 1 - f : f; }
  var suave = function (t) { return t < 0.5 ? 16 * Math.pow(t, 5) : 1 - Math.pow(-2 * t + 2, 5) / 2; };
  var st = { x: 0.5, casa: 'ambas', viaje: null, arrastre: null, asomo: 0, asomoMeta: 0, progreso: 1 - 1700 / PAUSA, quietoHasta: 0, encima: false };
  function ir(casa, inmediato) {
    st.casa = casa; raiz.dataset.casa = casa === 'ambas' ? 'mk' : casa;
    botonesIndice.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.ir === casa)); });
    var d = posicion(casa);
    if (inmediato || reducido.matches) { st.x = d; st.viaje = null; }
    else st.viaje = { desde: st.x, hasta: d, t0: performance.now(), dur: VIAJE * Math.min(1, 0.45 + Math.abs(d - st.x) * 1.1) };
    st.progreso = 0;
  }
  var otra = function () { return st.casa === 'mk' ? 'bs' : 'mk'; };
  var tocado = function (ms) { st.quietoHasta = performance.now() + (ms || 12000); raiz.classList.add('tocado'); };
  function pintar() {
    var w = raiz.clientWidth, x = Math.max(0, Math.min(1, st.x + st.asomo)), px = x * w;
    caraV.style.clipPath = 'inset(0 0 0 ' + px.toFixed(1) + 'px)';
    costura.style.transform = 'translateX(' + px.toFixed(1) + 'px)';
    sombra.style.left = px.toFixed(1) + 'px';
    marcoE.style.transform = 'translateX(' + (px / 2 - marcoE.offsetWidth / 2).toFixed(1) + 'px)';
    marcoV.style.transform = 'translateX(' + ((px + w) / 2 - marcoV.offsetWidth / 2).toFixed(1) + 'px)';
    var xV = posicion('bs'), xE = posicion('mk'), t = Math.max(0, Math.min(1, (x - xV) / (xE - xV)));
    joya.style.setProperty('--t', t.toFixed(4)); joya.style.setProperty('--corte', t > 0.015 && t < 0.985 ? '1' : '0');
    var u = estrecho() ? 0.6 : 0.45;
    [[caraE, x], [caraV, 1 - x]].forEach(function (p) { p[0].classList.toggle('activa', p[1] >= u); p[0].classList.toggle('menor', p[1] <= 0.26); });
  }
  var visible = true, ultimo = performance.now();
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(raiz);
  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    var dt = Math.min(100, ahora - ultimo); ultimo = ahora; if (!visible) return;
    if (st.viaje) { var t = Math.min(1, (ahora - st.viaje.t0) / st.viaje.dur); st.x = st.viaje.desde + (st.viaje.hasta - st.viaje.desde) * suave(t); if (t >= 1) st.viaje = null; }
    else if (st.arrastre) st.x += (st.arrastre.meta - st.x) * 0.3;
    st.asomo += (st.asomoMeta - st.asomo) * 0.08;
    if (!reducido.matches && !st.arrastre && !st.viaje && !st.encima && ahora > st.quietoHasta) {
      st.progreso += dt / PAUSA; if (st.progreso >= 1) ir(st.casa === 'ambas' ? 'mk' : otra());
    }
    var p = st.casa === 'ambas' || st.viaje ? 0 : Math.min(1, st.progreso).toFixed(3);
    linea.style.setProperty('--p', p); joya.style.setProperty('--p', p); pintar();
  }
  if (estrecho()) { caraV.classList.remove('activa'); ir('mk', true); st.progreso = 0.25; } else ir('ambas', true);
  requestAnimationFrame(cuadro);
  addEventListener('resize', function () { if (!st.viaje && !st.arrastre) st.x = posicion(st.casa); });
  joya.addEventListener('pointerdown', function (e) { joya.setPointerCapture(e.pointerId); st.viaje = null; st.arrastre = { id: e.pointerId, meta: st.x, x0: e.clientX, movido: 0, r: raiz.getBoundingClientRect() }; tocado(); });
  joya.addEventListener('pointermove', function (e) { var d = st.arrastre; if (!d || d.id !== e.pointerId) return; d.meta = Math.max(0.06, Math.min(0.94, (e.clientX - d.r.left) / d.r.width)); d.movido = Math.max(d.movido, Math.abs(e.clientX - d.x0)); });
  function soltar(e) { var d = st.arrastre; if (!d || d.id !== e.pointerId) return; st.arrastre = null; tocado(); if (d.movido < 5) { ir(st.casa === 'ambas' ? 'mk' : otra()); return; } ir(st.x >= 0.5 ? 'mk' : 'bs'); }
  joya.addEventListener('pointerup', soltar); joya.addEventListener('pointercancel', soltar);
  joya.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { e.preventDefault(); ir('bs'); tocado(); } else if (e.key === 'ArrowRight') { e.preventDefault(); ir('mk'); tocado(); } });
  var dedo = null;
  raiz.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || e.target.closest('.joya')) return; dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; });
  raiz.addEventListener('pointerup', function (e) { if (!dedo || dedo.id !== e.pointerId) return; var dx = e.clientX - dedo.x, dy = e.clientY - dedo.y, r = performance.now() - dedo.t < 700; dedo = null; if (r && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) { ir(dx < 0 ? 'bs' : 'mk'); tocado(); } });
  raiz.addEventListener('pointercancel', function () { dedo = null; });
  raiz.querySelectorAll('[data-ir]').forEach(function (b) { b.addEventListener('click', function () { ir(b.dataset.ir); tocado(); }); });
  raiz.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') st.encima = true; });
  raiz.addEventListener('pointerleave', function () { st.encima = false; st.asomoMeta = 0; });
  raiz.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || st.arrastre) return;
    var r = raiz.getBoundingClientRect(), u = (e.clientX - r.left) / r.width;
    st.asomoMeta = reducido.matches ? 0 : (st.casa === 'mk' && u > st.x) ? -0.035 : (st.casa === 'bs' && u < st.x) ? 0.035 : 0;
  });
  caraE.addEventListener('focusin', function (e) { if (!e.target.classList.contains('rotulo') && st.casa !== 'mk') { ir('mk'); tocado(20000); } });
  caraV.addEventListener('focusin', function (e) { if (!e.target.classList.contains('rotulo') && st.casa !== 'bs') { ir('bs'); tocado(20000); } });
})();
