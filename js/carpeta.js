/* Carpeta portfolio (componente de MSTUDIO/Cleó) adaptado a Rua: admite varias carpetas por página y se colorea con la marca de cada casa.
   Al abrirla se quita el clip, la tapa gira sobre el lomo y salen las láminas. Sin dependencias. */
(() => {
  document.querySelectorAll('[data-carpeta]').forEach(root => {
  const hojas = JSON.parse(root.dataset.hojas).slice(0, 4), n = hojas.length;
  const ASPECT = .75, SPINE = .07, HINT_H = 26, PR = 1.36, c01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const PAPER = [{ dx: .05, dy: -.04, w: .9, h: .955, r: -1.6 }, { dx: .062, dy: .004, w: .94, h: .93, r: 1.1 }, { dx: .055, dy: .036, w: .86, h: .96, r: -.5 }];
  const STACK = [{ dx: -.02, r: -2.2 }, { dx: .025, r: 1.4 }, { dx: -.01, r: -.8 }, { dx: .015, r: .6 }];
  const SPREAD = [-3, 1.6, -1.4, 2.8];
  const layoutFor = (W, H) => {
    const compact = W < 700, g = compact ? 16 : W < 1100 ? 40 : 56, vp = compact ? 18 : 28, cy = (H - vp - HINT_H) / 2, areaH = cy * 2 - vp * 2;
    const fh = Math.max(120, Math.round(compact ? Math.min(areaH / 1.14, (W - g * 2) / 1.1 / ASPECT) : Math.min(areaH / 1.3, H * .66, (W / 2 - g) / 1.23 / ASPECT)));
    const fw = Math.round(fh * ASPECT), closed = { x: W / 2 - fw / 2, y: cy - fh / 2 };
    const cols = compact ? 2 : Math.max(1, n), rows = Math.ceil(Math.max(1, n) / cols), gap = Math.max(12, Math.round(fw * .06));
    const turn = Math.sin(((compact ? 1.5 : 3) * Math.PI) / 180) * (PR / 2);
    const pw = Math.floor(Math.min((W - g * 2 - gap * (cols - 1)) / (cols + turn * 2), fw * .66, compact ? (fh * 1.1 - gap * (rows - 1)) / rows / PR : fw)), ph = Math.round(pw * PR);
    const cards = hojas.map((_, i) => { const c = i % cols, r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols); return { x: W / 2 + (c - (inRow - 1) / 2) * (pw + gap), y: cy + (r - (rows - 1) / 2) * (ph + gap), r: compact ? SPREAD[i % 4] * .5 : SPREAD[i % 4] }; });
    const bcW = fw * (compact ? .24 : .27), jaw = { x: closed.x + fw - (bcW * 8) / 120, y: closed.y + fh * .415 }, hintTop = H - vp - HINT_H;
    const rest = compact ? { x: W / 2 + fw * .3, y: closed.y + fh + (hintTop - closed.y - fh) * .52, r: -16 } : { x: jaw.x + fw * .43 + bcW * .92, y: closed.y + fh * .97, r: 18 };
    const via = compact ? { x: jaw.x + bcW * .55, y: jaw.y + (rest.y - jaw.y) * .35 } : { x: jaw.x + (rest.x - jaw.x) * .85, y: jaw.y };
    return { W, H, compact, g, vp, cy, fw, fh, closed, pw, ph, gap, cards, bcW, jaw, rest, via };
  };
  const restState = open => { const v = open ? 1 : 0; return { cover: v, vc: 0, clip: v, vk: 0, prints: hojas.map(() => v), vp: hojas.map(() => 0) }; };
  const step = (S, open, ms) => {
    let left = Math.min(ms, 100) / 1000;
    while (left > 1e-6) {
      const dt = Math.min(left, .008); left -= dt;
      const clipTo = open || S.cover > .02 ? 1 : 0; S.vk += ((clipTo - S.clip) * 110 - S.vk * 19) * dt; S.clip += S.vk * dt;
      let home = true; for (let i = 0; i < n; i++) if (S.prints[i] > .06) home = false;
      const coverTo = open ? (S.clip > .4 || S.cover > .001 ? 1.07 : -.07) : home ? -.07 : 1.07;
      S.vc += ((coverTo - S.cover) * 22 - S.vc * 5.4) * dt; S.cover += S.vc * dt;
      if (S.cover > 1) { S.cover = 1; S.vc = S.vc > .3 ? -S.vc * .3 : 0; } else if (S.cover < 0) { S.cover = 0; S.vc = S.vc < -.3 ? -S.vc * .24 : 0; }
      for (let i = 0; i < n; i++) {
        const p = S.prints[i];
        const to = open ? ((S.cover > .56 && (i === n - 1 || S.prints[i + 1] > .2)) || p > .02 ? 1 : 0) : (i === 0 || S.prints[i - 1] < .8 || p < .98 ? 0 : 1);
        S.vp[i] += ((to - p) * 90 - S.vp[i] * 15.5) * dt; S.prints[i] = p + S.vp[i] * dt;
      }
    }
    const goal = open ? 1 : 0; let still = Math.abs(S.clip - goal) < .002 && Math.abs(S.vk) < .02 && S.cover === goal && S.vc === 0;
    for (let i = 0; i < n; i++) if (Math.abs(S.prints[i] - goal) > .002 || Math.abs(S.vp[i]) > .02) still = false;
    if (still) { S.clip = goal; S.vk = 0; for (let i = 0; i < n; i++) { S.prints[i] = goal; S.vp[i] = 0; } }
    return still;
  };
  const pose = (L, S, lift) => {
    const angle = c01(S.cover) * 180, cos = Math.cos(angle * Math.PI / 180);
    const leftEdge = L.compact ? 0 : Math.min(0, SPINE * L.fw + (1 - SPINE) * L.fw * cos), bx = L.W / 2 - (leftEdge + L.fw) / 2, by = L.closed.y;
    const prints = hojas.map((_, i) => {
      const k = STACK[i % 4], p = S.prints[i], pc = c01(p), hx = bx + L.fw * (.535 + k.dx);
      const hy = by + L.fh * (.04 + i * .012) + L.ph / 2 - lift * (1 - c01(S.cover * 6)) * (.06 + .012 * i) * L.fh, c = L.cards[i];
      const swing = Math.max(-5, Math.min(5, S.vp[i] * 1.5)) * (c.x < hx ? 1 : -1);
      return { x: hx + (c.x - hx) * p, y: hy + (c.y - hy) * p, r: k.r + (c.r - k.r) * p + swing * Math.sin(pc * Math.PI), p };
    });
    const u = Math.max(0, Math.min(1.02, S.clip));
    const jx = (1 - u) * (1 - u) * L.jaw.x + 2 * (1 - u) * u * L.via.x + u * u * L.rest.x, jy = (1 - u) * (1 - u) * L.jaw.y + 2 * (1 - u) * u * L.via.y + u * u * L.rest.y;
    return { bx, by, angle, front: angle < 90, flash: Math.sin(angle * Math.PI / 180) * .2, clip: { x: jx, y: jy, r: L.rest.r * u }, prints };
  };

  const uid = 'c' + Math.random().toString(36).slice(2, 7);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ds = root.dataset;
  root.classList.add('carp-root');
  root.innerHTML = `<div class="carp-glow" aria-hidden="true"></div><div class="carp-rig" style="visibility:hidden"><div class="carp-shell">
<div class="carp-back" aria-hidden="true"></div><div class="carp-tab" aria-hidden="true"></div>
${PAPER.map((k, i) => `<div class="carp-paper${i === PAPER.length - 1 ? ' carp-ruled' : ''}" aria-hidden="true" style="left:${((.5 + k.dx - k.w / 2) * 100).toFixed(2)}%;top:${((.5 + k.dy - k.h / 2) * 100).toFixed(2)}%;width:${(k.w * 100).toFixed(2)}%;height:${(k.h * 100).toFixed(2)}%;transform:rotate(${k.r}deg)"></div>`).join('')}
${hojas.map(h => `<div class="carp-sheet" role="group" aria-label="${esc(h.title)}" inert><div class="carp-in"><div class="carp-photo"><img src="${esc(h.image)}" alt="${esc(h.alt || h.title)}" decoding="async" draggable="false"></div><div class="carp-cap"><a class="carp-name" href="${esc(h.href)}">${esc(h.title)}</a><span class="carp-code">${esc(h.code || '')}</span><span class="carp-det">${esc(h.detail || '')}</span></div></div></div>`).join('')}
<div class="carp-cover" style="left:${SPINE * 100}%"><div class="carp-sheen" aria-hidden="true"></div><div class="carp-face">
<div class="carp-head"><h2 class="carp-title">${esc(ds.titulo || 'Portfolio')}</h2><p>${esc(ds.subtitulo || '')}</p><p>${esc(ds.linea || '')}</p></div>
<div class="carp-foot"><p>${esc(ds.pie || '')}</p><img class="carp-mark" src="${esc(ds.logo || 'img/rua-mark-oro.png')}" alt="" width="150" height="150"></div>
<svg class="carp-pclip" viewBox="0 0 24 94" aria-hidden="true"><defs><linearGradient id="${uid}p" x1="0" y1="0" x2="1" y2="0" gradientTransform="rotate(18 .5 .5)"><stop offset="0" stop-color="#8c8c8c"/><stop offset=".3" stop-color="#fafaf8"/><stop offset=".5" stop-color="#7a7a7a"/><stop offset=".72" stop-color="#e4e4e0"/><stop offset="1" stop-color="#6b6b6b"/></linearGradient></defs><path d="M9 26V72a4.5 4.5 0 0 0 9 0V12a8 8 0 0 0-16 0V80a10 10 0 0 0 20 0V30" fill="none" stroke="url(#${uid}p)" stroke-width="2.1" stroke-linecap="round"/></svg>
</div></div>
<div class="carp-spine" style="width:${SPINE * 100}%" aria-hidden="true"></div>
<svg class="carp-bclip" viewBox="0 0 120 64" aria-hidden="true"><defs><linearGradient id="${uid}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fafaf8"/><stop offset=".5" stop-color="#8c8c8c"/><stop offset="1" stop-color="#e4e4e0"/></linearGradient><linearGradient id="${uid}b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2a2a"/><stop offset=".35" stop-color="#0a0a0a"/><stop offset="1" stop-color="#1c1c1c"/></linearGradient><linearGradient id="${uid}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="${uid}k"><path d="M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z"/></clipPath></defs>
<path d="M80 15C60 19 46 27 31 23.5a9 9 0 1 0 0 17C46 37 60 45 80 49" fill="none" stroke="url(#${uid}w)" stroke-width="2.6" stroke-linecap="round"/><path d="M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z" fill="url(#${uid}b)"/><g clip-path="url(#${uid}k)"><rect class="carp-gloss" x="86" y="5" width="9" height="54" fill="url(#${uid}g)"/></g><path d="M76 5v54" stroke="#3a3a3a" stroke-width="1.4"/></svg>
</div></div><button type="button" class="carp-hint" aria-expanded="false"><i aria-hidden="true"></i><span>${esc(ds.abrir || 'Abrir carpeta')}</span></button>`;

  const $ = s => root.querySelector(s), shell = $('.carp-shell'), cover = $('.carp-cover'), face = $('.carp-face'), rig = $('.carp-rig'), hint = $('.carp-hint');
  const sheets = [...root.querySelectorAll('.carp-sheet')], bclip = $('.carp-bclip'), pclip = $('.carp-pclip'), grad = root.querySelector('#' + uid + 'p'), gloss = $('.carp-gloss');
  const m = { L: null, S: restState(false), open: false, raf: 0, last: 0, mx: 0, my: 0, tx: 0, ty: 0, vx: 0, vy: 0, hover: 0, lift: 0, vl: 0 };
  const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('sin-mov');

  const paint = () => {
    const L = m.L; if (!L) return; const P = pose(L, m.S, m.lift), amp = 10 - 7.5 * (P.angle / 180);
    shell.style.transformOrigin = (L.W / 2 - P.bx).toFixed(1) + 'px ' + (L.cy - P.by).toFixed(1) + 'px';
    shell.style.transform = `translate3d(${P.bx.toFixed(2)}px,${P.by.toFixed(2)}px,0) rotateX(${(-m.ty * amp).toFixed(3)}deg) rotateY(${(m.tx * amp).toFixed(3)}deg)`;
    shell.style.setProperty('--lx', (50 + m.tx * 40).toFixed(1) + '%'); shell.style.setProperty('--ly', (38 + m.ty * 34).toFixed(1) + '%'); shell.style.setProperty('--fl', P.flash.toFixed(3));
    cover.style.transform = `rotateY(${(-P.angle).toFixed(2)}deg)`; face.style.opacity = P.front ? '1' : '0';
    P.prints.forEach((q, i) => { const el = sheets[i], deep = (1 - c01(q.p)) * L.fw * .007 * (1 + i * .2);
      el.style.transform = `translate3d(${(q.x - L.pw / 2 - P.bx - m.tx * deep).toFixed(2)}px,${(q.y - L.ph / 2 - P.by - m.ty * deep).toFixed(2)}px,0) rotate(${q.r.toFixed(3)}deg)`; el.style.zIndex = P.front ? '2' : '6'; });
    bclip.style.transform = `translate3d(${(P.clip.x - L.jaw.x - (P.bx - L.closed.x)).toFixed(2)}px,${(P.clip.y - L.jaw.y).toFixed(2)}px,0) rotate(${P.clip.r.toFixed(2)}deg)`;
    if (grad) grad.setAttribute('gradientTransform', `rotate(${(18 + m.tx * 50 + m.ty * 24).toFixed(1)} .5 .5)`);
    if (gloss) gloss.setAttribute('x', (86 + m.tx * 9).toFixed(1));
  };
  const kick = () => {
    if (m.raf) return; m.last = 0;
    const tick = () => {
      const now = performance.now(), dt = m.last ? Math.min(100, now - m.last) : 16; m.last = now; let still = true;
      if (reducido()) { m.S = restState(m.open); m.tx = m.ty = m.vx = m.vy = m.lift = m.vl = 0; }
      else {
        still = step(m.S, m.open, dt); let left = dt / 1000;
        while (left > 1e-6) { const h = Math.min(left, .008); left -= h;
          m.vx += ((m.mx - m.tx) * 70 - m.vx * 11.5) * h; m.tx += m.vx * h; m.vy += ((m.my - m.ty) * 70 - m.vy * 11.5) * h; m.ty += m.vy * h; m.vl += ((m.hover - m.lift) * 150 - m.vl * 14) * h; m.lift += m.vl * h; }
        if (Math.abs(m.mx - m.tx) > .002 || Math.abs(m.my - m.ty) > .002 || Math.abs(m.vx) > .01 || Math.abs(m.vy) > .01 || Math.abs(m.hover - m.lift) > .003 || Math.abs(m.vl) > .01) still = false;
      }
      paint(); m.raf = still ? 0 : requestAnimationFrame(tick);
    };
    m.raf = requestAnimationFrame(tick);
  };
  const aplicar = () => {
    const L = m.L; if (!L) return; const { fw, fh, pw, ph } = L;
    root.style.setProperty('--t', Math.max(11, Math.min(19, fw * .031)).toFixed(2) + 'px'); root.style.setProperty('--s', Math.max(7, Math.min(10.5, fw * .0165)).toFixed(2) + 'px');
    root.style.setProperty('--c', Math.max(9.5, Math.min(13, pw * .056)).toFixed(2) + 'px'); root.style.setProperty('--m', Math.max(6, Math.round(pw * .05)) + 'px');
    shell.style.width = fw + 'px'; shell.style.height = fh + 'px'; $('.carp-tab').style.display = L.compact ? 'none' : '';
    sheets.forEach(s => { s.style.width = pw + 'px'; s.style.height = ph + 'px'; });
    const pcH = fh * .17; pclip.setAttribute('width', pcH * 24 / 94); pclip.setAttribute('height', pcH); pclip.style.top = (-pcH * .13) + 'px';
    bclip.setAttribute('width', L.bcW); bclip.setAttribute('height', L.bcW * 64 / 120); bclip.style.marginLeft = (fw - L.bcW * 104 / 120) + 'px'; bclip.style.marginTop = (fh * .415 - L.bcW * 32 / 120) + 'px';
    hint.style.bottom = L.vp + 'px'; hint.style.height = HINT_H + 'px'; rig.style.visibility = 'visible'; paint();
  };
  new ResizeObserver(es => { const r = es[0].contentRect; if (r.width < 10 || r.height < 10) return; m.L = layoutFor(r.width, r.height); aplicar(); }).observe(root);

  const toggle = next => {
    const to = next === undefined ? !m.open : next; if (to === m.open) return; m.open = to; if (to) m.hover = 0;
    root.classList.toggle('carp-open', to); hint.setAttribute('aria-expanded', to); $('span', hint) ; hint.lastElementChild.textContent = to ? (ds.cerrar || 'Cerrar carpeta') : (ds.abrir || 'Abrir carpeta');
    sheets.forEach(s => s.toggleAttribute('inert', !to)); kick();
  };
  shell.addEventListener('click', e => { if (e.target.closest('.carp-sheet') && m.open) return; toggle(); });
  hint.addEventListener('click', () => toggle());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && m.open) toggle(false); });
  root.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || reducido()) return; const r = root.getBoundingClientRect(); m.mx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); m.my = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)); kick(); });
  root.addEventListener('pointerleave', () => { m.mx = m.my = 0; m.hover = 0; kick(); });
  shell.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || reducido()) return; m.hover = m.open ? 0 : 1; kick(); });
  shell.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; m.hover = 0; kick(); });
  });
})();
