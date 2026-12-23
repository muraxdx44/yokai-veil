/* YŌKAI VEIL — archive page */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const DATA = window.ARCHIVE || [];
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const redact = t => esc(t).replace(/\[\[(.+?)\]\]/g, '<span class="red" tabindex="0" title="classified">$1</span>');
  const code = c => `${c.season}${String(c.year).slice(2)}`;
  const flat = [];

  /* ── collections ── */
  const colsEl = $('#cols');
  DATA.forEach((c, ci) => {
    const sec = document.createElement('section');
    sec.className = 'col'; sec.id = 'c' + ci; sec.dataset.year = c.year;
    const n = c.pieces.length;
    sec.innerHTML = `
      <div class="col-h"><div class="col-no" aria-hidden="true">${pad(ci + 1)}</div>
        <h2><span>${esc(c.name)}</span></h2>
        <div class="col-meta"><span>${c.year} / ${c.season === 'SS' ? 'SPRING–SUMMER' : 'FALL–WINTER'} / ${pad(n)} PIECES</span>
          <p>${redact(c.note || '')}</p>
          <span class="st">ARCHIVED · FILE ${code(c)}-${pad(ci + 1)}</span></div></div>
      <div class="ar-grid n${n >= 4 ? 4 : 3}"></div>`;
    const g = $('.ar-grid', sec);
    c.pieces.forEach((p, pi) => {
      const seed = 5000 + ci * 50 + pi, idx = flat.length;
      flat.push({ c, p, ci, pi });
      const el = document.createElement('div');
      el.className = 'piece'; el.tabIndex = 0; el.dataset.i = idx; el.dataset.y = c.year;
      el.innerHTML = `<div class="pframe"><div class="pwin"><img src="${p.img}" alt="${esc(p.name)} — ${esc(c.name)} ${c.year}" loading="lazy" class="${p.fit || ''}"></div>
        ${frameImg(seed)}</div>
        <div class="pcap"><b>${esc(c.name)} ${c.year}</b><span>No.${pad(pi + 1)} — ${esc(p.name)}<em>ARCHIVED</em></span></div>`;
      g.appendChild(el);
    });
    colsEl.appendChild(sec);
  });

  /* ── stats count-up + typewriter ── */
  const years = [...new Set(DATA.map(c => c.year))];
  const targets = { stC: DATA.length, stP: flat.length, stY: years.length };
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  Object.entries(targets).forEach(([id, v]) => {
    const el = $('#' + id); if (!el) return;
    if (reduce) { el.textContent = pad(v); return; }
    const t0 = performance.now() + 500;
    (function tick(t) {
      const k = Math.min(1, Math.max(0, (t - t0) / 1200));
      el.textContent = pad(Math.round(v * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(tick);
    })(performance.now());
  });
  const line = (window.YVT||(x=>x))('NOTHING HERE IS FOR SALE. EVERYTHING HERE IS STILL WORN BY SOMEONE.');
  const ty = $('#type');
  if (reduce) ty.firstChild || (ty.textContent = line);
  else { let i = 0; setTimeout(function s() { ty.textContent = line.slice(0, ++i); if (i < line.length) setTimeout(s, 28 + Math.random() * 50); }, 900); }

  /* ── index rows + cursor preview ── */
  const list = $('#idxList'), peek = $('#peek'), pimg = $('img', peek);
  DATA.forEach((c, ci) => {
    const li = document.createElement('li');
    li.className = 'ar-row'; li.tabIndex = 0; li.dataset.c = ci;
    li.innerHTML = `<i>${pad(ci + 1)}</i><b>${esc(c.name)}</b><em>${c.year} ${c.season}<br>${pad(c.pieces.length)} PIECES</em>`;
    list.appendChild(li);
  });
  const go = ci => { const t = $('#c' + ci); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 80, behavior: reduce ? 'auto' : 'smooth' }); };
  let px = 0, py = 0, cx = 0, cy = 0, run = false, cyc = null, cur = -1;
  const loop = () => { cx += (px - cx) * .16; cy += (py - cy) * .16; peek.style.transform = `translate3d(${cx + 28}px,${cy - 120}px,0) rotate(${(px - cx) * .05}deg)`; if (run) requestAnimationFrame(loop); };
  const show = (ci) => {
    const ps = DATA[ci].pieces; let k = 0;
    const set = () => { const p = ps[k++ % ps.length]; pimg.src = p.img; pimg.className = p.fit || ''; };
    set(); clearInterval(cyc); cyc = setInterval(set, 650);
  };
  list.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!run) { cx = px; cy = py; run = true; requestAnimationFrame(loop); } });
  $$('.ar-row').forEach(r => {
    const ci = +r.dataset.c;
    r.addEventListener('pointerenter', e => { if (e.pointerType === 'touch') return; show(ci); peek.classList.add('on'); });
    r.addEventListener('pointerleave', () => { peek.classList.remove('on'); clearInterval(cyc); run = false; });
    r.addEventListener('click', () => go(ci));
    r.addEventListener('keydown', e => { if (e.key === 'Enter') go(ci); });
  });

  /* ── year filter ── */
  const chips = $('#yearChips');
  const mk = (label, val) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.y = val; b.innerHTML = `<span>${label}</span>`; chips.appendChild(b); };
  mk('ALL', 'all'); years.forEach(y => mk(y, y));
  function filter(y) {
    $$('.chip', chips).forEach(b => b.classList.toggle('on', b.dataset.y === String(y)));
    $$('.col').forEach(s => { s.hidden = !(y === 'all' || String(s.dataset.year) === String(y)); });
    io.disconnect(); $$('.piece,.col').forEach(el => { if (!el.hidden) io.observe(el); });
    try { history.replaceState(null, '', y === 'all' ? location.pathname : '#' + y); } catch (e) {}
  }
  chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; filter(b.dataset.y === 'all' ? 'all' : +b.dataset.y); });

  /* ── reveal ── */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.red').forEach(r => r.addEventListener('click', () => r.classList.toggle('open')));

  /* ── lightbox ── */
  const lb = $('#lb'), stage = $('#lbStage'), cap = $('#lbCap');
  let cursor = 0, vis = [];
  const open = i => {
    vis = $$('.piece').filter(p => !p.closest('.col').hidden).map(p => +p.dataset.i);
    cursor = vis.indexOf(i); if (cursor < 0) { cursor = 0; }
    paint(); lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
  };
  const close = () => { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };
  function paint() {
    const i = vis[cursor], { c, p, ci, pi } = flat[i];
    stage.innerHTML = `<div class="pframe"><div class="pwin"><img src="${p.img}" alt="${esc(p.name)}" class="${p.fit || ''}"></div>${frameImg(5000 + ci * 50 + pi)}</div>`;
    cap.innerHTML = `<b>${esc(c.name)} ${c.year}</b><br>No.${pad(pi + 1)} — ${esc(p.name)} · ARCHIVED · ${pad(cursor + 1)}/${pad(vis.length)}`;
  }
  const step = d => { cursor = (cursor + d + vis.length) % vis.length; paint(); };
  colsEl.addEventListener('click', e => { const p = e.target.closest('.piece'); if (p) open(+p.dataset.i); });
  colsEl.addEventListener('keydown', e => { const p = e.target.closest('.piece'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(+p.dataset.i); } });
  $('#lbX').onclick = close; $('#lbP').onclick = () => step(-1); $('#lbN').onclick = () => step(1);
  lb.addEventListener('click', e => { if (e.target === lb || e.target === stage) close(); });
  addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); sx = null; });

  const h = +location.hash.slice(1);
  filter(years.includes(h) ? h : 'all');
})();
