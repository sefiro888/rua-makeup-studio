/* Idiomas: ES (original) · EN · DE.  Traduce el DOM a partir del diccionario js/i18n-data.js.
   Las claves son el texto español normalizado (los titulares con <em>/<br> se traducen enteros). */
(function () {
  var DICT = window.RUA_I18N || { en: {}, de: {} };
  var LANGS = ['es', 'en', 'de'], LABEL = { es: 'Español', en: 'English', de: 'Deutsch' };
  var LET = /[A-Za-zÀ-ÿ]{2}/;
  var INL = { EM: 1, STRONG: 1, SUP: 1, BR: 1 };
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, SVG: 1, HEAD: 0 };
  var ATTRS = ['alt', 'aria-label', 'placeholder', 'title', 'data-name'];
  var META = ['description', 'og:title', 'og:description', 'twitter:title', 'twitter:description', 'og:image:alt'];
  var CARP = ['data-titulo', 'data-subtitulo', 'data-linea', 'data-pie', 'data-abrir', 'data-cerrar'];

  /* textos de la interfaz que genera el JS */
  var UI = {
    es: { lang: 'Idioma', gcount: 'Mostrando {a} de {b}', gmore: 'Ver más trabajos', lb: 'Visor de imágenes', close: 'Cerrar', prev: 'Anterior', next: 'Siguiente', copied: 'Hemos copiado tu mensaje. Pégalo en el chat de Instagram que se acaba de abrir.' },
    en: { lang: 'Language', gcount: 'Showing {a} of {b}', gmore: 'See more work', lb: 'Image viewer', close: 'Close', prev: 'Previous', next: 'Next', copied: 'We have copied your message. Paste it into the Instagram chat that just opened.' },
    de: { lang: 'Sprache', gcount: '{a} von {b} angezeigt', gmore: 'Mehr Arbeiten ansehen', lb: 'Bildbetrachter', close: 'Schließen', prev: 'Zurück', next: 'Weiter', copied: 'Wir haben Ihre Nachricht kopiert. Fügen Sie sie in den soeben geöffneten Instagram-Chat ein.' }
  };

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function canon(el) {
    var o = '';
    for (var c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) o += esc(c.nodeValue);
      else if (c.nodeType === 1) {
        if (c.tagName === 'BR') o += '<br>';
        else { var t = c.tagName.toLowerCase(); o += '<' + t + '>' + canon(c) + '</' + t + '>'; }
      }
    }
    return o;
  }
  function okInline(e) {
    if (!INL[e.tagName] || e.attributes.length) return false;
    for (var c = e.firstElementChild; c; c = c.nextElementSibling) if (!okInline(c)) return false;
    return true;
  }
  function isUnit(el) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) if (!okInline(c)) return false;
    return true;
  }
  function hasLet(k) { return LET.test(k.replace(/<[^>]+>/g, '')); }

  var recs = [], missing = {};
  function note(k) { if (!(k in (DICT.en || {})) && !(k in (DICT.de || {}))) missing[k] = 1; }

  function collect(el) {
    if (el.nodeType !== 1) return;
    if (el.tagName.toUpperCase() === 'SVG') {
      var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), tn;
      while ((tn = tw.nextNode())) { var ks = norm(tn.nodeValue); if (ks && hasLet(ks)) { recs.push({ t: 'n', n: tn, es: tn.nodeValue, k: ks }); note(ks); } }
      return;
    }
    if (SKIP[el.tagName.toUpperCase()]) return;
    var tag = el.tagName;
    var i, a;
    for (i = 0; i < ATTRS.length; i++) {
      a = el.getAttribute(ATTRS[i]);
      if (a && hasLet(a)) { var ka = norm(a); recs.push({ t: 'a', el: el, at: ATTRS[i], es: a, k: ka }); note(ka); }
    }
    if (tag === 'META') {
      var n = el.getAttribute('name') || el.getAttribute('property') || '';
      if (META.indexOf(n) > -1 && el.content) { var km = norm(el.content); recs.push({ t: 'a', el: el, at: 'content', es: el.content, k: km }); note(km); }
      return;
    }
    if (tag === 'TITLE') { var kt = norm(el.textContent); recs.push({ t: 'title', el: el, es: el.textContent, k: kt }); note(kt); return; }
    if (el.hasAttribute('data-carpeta')) recs.push({ t: 'carp', el: el, es: { a: CARP.map(function (n) { return el.getAttribute(n); }), h: el.getAttribute('data-hojas') } });
    if (isUnit(el) && el.textContent.trim()) {
      var k = norm(canon(el));
      if (hasLet(k)) { recs.push({ t: 'u', el: el, es: el.innerHTML, k: k }); note(k); }
      return;
    }
    for (var c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { var kk = norm(c.nodeValue); if (kk && hasLet(kk)) { recs.push({ t: 'n', n: c, es: c.nodeValue, k: kk }); note(kk); } }
      else if (c.nodeType === 1) collect(c);
    }
  }

  function tr(lang, k) { var d = DICT[lang]; return d && Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; }
  function mapCarp(lang, r) {
    var a = r.es.a;
    CARP.forEach(function (n, i) { if (a[i] == null) return; var v = lang === 'es' ? a[i] : tr(lang, norm(a[i])); r.el.setAttribute(n, v == null ? a[i] : v); });
    if (r.es.h) {
      try {
        var h = JSON.parse(r.es.h);
        h.forEach(function (o) { ['title', 'detail', 'alt'].forEach(function (f) { if (o[f]) { var v = lang === 'es' ? null : tr(lang, norm(o[f])); o['_' + f] = v; } }); });
        var out = JSON.parse(r.es.h);
        out.forEach(function (o, i) { ['title', 'detail', 'alt'].forEach(function (f) { if (h[i]['_' + f]) o[f] = h[i]['_' + f]; }); });
        r.el.setAttribute('data-hojas', JSON.stringify(out));
      } catch (e) {}
    }
  }

  var cur = 'es';
  function apply(lang) {
    recs.forEach(function (r) {
      var v = lang === 'es' ? null : tr(lang, r.k);
      switch (r.t) {
        case 'a': r.el.setAttribute(r.at, v == null ? r.es : v); break;
        case 'title': document.title = v == null ? r.es : v; break;
        case 'n': var m = /^(\s*)[\s\S]*?(\s*)$/.exec(r.es); r.n.nodeValue = v == null ? r.es : m[1] + v + m[2]; break;
        case 'carp': mapCarp(lang, r); break;
        case 'u':
          var want = v == null ? r.es : v;
          if (r.el.innerHTML !== want) {
            r.el.innerHTML = want;
            if (r.el.hasAttribute('data-split') && window.RuaSplit && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && r.done) window.RuaSplit(r.el);
          }
          r.done = true;
          break;
      }
    });
    document.documentElement.lang = lang;
  }

  function t(key, vars) {
    var s = (UI[cur] && UI[cur][key]) || UI.es[key] || key;
    if (vars) for (var n in vars) s = s.replace('{' + n + '}', vars[n]);
    return s;
  }
  window.RuaT = t;

  function buildSelector() {
    function make(extra) {
      var d = document.createElement('div');
      d.className = 'lang' + (extra ? ' ' + extra : '');
      d.setAttribute('role', 'group');
      d.setAttribute('aria-label', t('lang'));
      LANGS.forEach(function (l) {
        var b = document.createElement('button');
        b.type = 'button'; b.setAttribute('data-lang', l); b.lang = l;
        b.textContent = l.toUpperCase(); b.title = LABEL[l];
        b.addEventListener('click', function () { setLang(l); });
        d.appendChild(b);
      });
      return d;
    }
    var end = document.querySelector('.hdr-end');
    if (end) end.insertBefore(make(), end.firstChild);
    else { var f = make('lang-float'); document.body.appendChild(f); }
  }
  function mark() {
    var gs = document.querySelectorAll('.lang');
    for (var i = 0; i < gs.length; i++) {
      gs[i].setAttribute('aria-label', t('lang'));
      var bs = gs[i].querySelectorAll('button');
      for (var j = 0; j < bs.length; j++) {
        var on = bs[j].getAttribute('data-lang') === cur;
        bs[j].setAttribute('aria-pressed', on ? 'true' : 'false');
        bs[j].classList.toggle('on', on);
      }
    }
  }

  function setLang(l, initial) {
    if (LANGS.indexOf(l) < 0) l = 'es';
    var changed = l !== cur;
    cur = l;
    try { localStorage.setItem('ruaLang', l); } catch (e) {}
    if (!initial && /[?&]lang=/.test(location.search)) { try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])lang=\w+/, '$1lang=' + l) + location.hash); } catch (e) {} }
    apply(l);
    mark();
    if (!initial && changed) {
      window.dispatchEvent(new CustomEvent('rualang', { detail: { lang: l } }));
      if (document.querySelector('[data-carp-sec]')) { try { sessionStorage.setItem('ruaY', String(window.scrollY)); } catch (e) {} location.reload(); }
    }
  }
  window.RuaI18N = { set: setLang, get: function () { return cur; }, missing: function () { return Object.keys(missing); }, count: function () { return recs.length; } };

  function pick() {
    var q = /[?&]lang=(es|en|de)\b/.exec(location.search);
    if (q) return q[1];
    var s = null; try { s = localStorage.getItem('ruaLang'); } catch (e) {}
    if (s && LANGS.indexOf(s) > -1) return s;
    var n = (navigator.language || 'es').slice(0, 2).toLowerCase();
    return n === 'de' || n === 'en' ? n : 'es';
  }

  collect(document.documentElement);
  buildSelector();
  var start = pick();
  cur = 'es';
  setLang(start, true);
  if (start !== 'es') cur = start;
  mark();
  try { var y = sessionStorage.getItem('ruaY'); if (y) { sessionStorage.removeItem('ruaY'); addEventListener('load', function () { setTimeout(function () { window.scrollTo(0, +y); }, 60); }); } } catch (e) {}
})();
