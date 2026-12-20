/* YŌKAI VEIL — shop page */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const CATS = window.CATEGORIES, DATA = window.CATALOG, CUR = window.CURRENCY || '₽';
  const grid = $('#grid'), chipsEl = $('#chips'), gTitle = $('#gTitle'), gCount = $('#gCount');
  const next = $('#next'), nextTxt = $('#nextTxt'), wrap = $('#gridWrap');
  const GN = { men: 'MEN', women: 'WOMEN' };

  /* ───────── placeholder pictures ───────── */
  function placeholder(side, name) {
    const front = side === 'front', label = side === 'model' ? 'MODEL' : front ? 'FRONT' : 'BACK';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 570 800"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${front ? '#e4e4e1' : '#d3d3d0'}"/><stop offset="1" stop-color="${front ? '#bdbdba' : '#a9a9a6'}"/></linearGradient></defs><rect width="570" height="800" fill="url(#g)"/><text x="285" y="430" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-size="${label.length > 4 ? 120 : front ? 150 : 170}" fill="none" stroke="#8d8d8a" stroke-width="2">${label}</text><text x="285" y="500" text-anchor="middle" font-family="Courier New,monospace" font-size="22" letter-spacing="4" fill="#6b6b68">PHOTO PLACEHOLDER</text><text x="285" y="540" text-anchor="middle" font-family="Courier New,monospace" font-size="20" letter-spacing="3" fill="#777">${name.replace(/&/g, '&amp;')}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  const fmt = n => new Intl.NumberFormat('ru-RU').format(n).replace(/ /g, ' ') + ' ' + CUR;

  /* ───────── cards ───────── */
  const pad2 = n => String(n).padStart(2, '0');
  function card(p, i, g, c, ci) {
    const seed = (g === 'men' ? 1 : 2) * 1000 + ci * 40 + i + 1;
    const el = document.createElement('article');
    el.className = 'pcard pre';
    el.tabIndex = 0;
    el.setAttribute('data-flip', '');
    el.innerHTML =
      `<div class="pframe">
        <div class="pwin"><div class="pflip">
          <img class="pface front" alt="${p.name} — front" loading="lazy" src="${p.front || placeholder('front', p.name)}">
          <img class="pface back" alt="${p.name} — back" loading="lazy" src="${p.back || placeholder('back', p.name)}">
        </div></div>
        ${frameImg(seed)}
      </div>
      <div class="pmeta"><div class="pline"><span class="ptag">${g === 'men' ? 'M' : 'W'} / ${c.label} / ${pad2(i + 1)}</span><span class="phint">FRONT ⇄ BACK</span></div><h3>${p.name}</h3><div class="prow"><b class="price">${fmt(p.price)}</b><button class="add" type="button">+ ADD</button></div></div>`;
    el.addEventListener('click', e => {
      if (e.target.closest('.add')) return;
      openModal(i, g, c, ci);
    });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === el) openModal(i, g, c, ci); });
    $('.add', el).addEventListener('click', e => { e.stopPropagation(); openModal(i, g, c, ci); });
    return el;
  }


  /* ───────── product window ───────── */
  const md = $('#md'), mdFrame = $('#mdFrame'), mdSide = $('#mdSide');
  let cur = null, view = 0;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function sizeList(info, g) {
    if (info.sizes === 'shoe') return g === 'men' ? ['40','41','42','43','44','45','46'] : ['36','37','38','39','40','41'];
    return info.sizes;
  }
  function sizeTable(info, g, sizes) {
    const i0 = sizes.length;
    if (info.table === 'top') {
      const base = g === 'men' ? 94 : 84, ln = g === 'men' ? 68 : 62;
      return { h: ['SIZE', 'CHEST', 'LENGTH', 'SLEEVE'], r: sizes.map((s, i) => [s, base + i * 4, ln + i * 2, (g === 'men' ? 60 : 56) + i]) };
    }
    if (info.table === 'pant') {
      const w = g === 'men' ? 76 : 64;
      return { h: ['SIZE', 'WAIST', 'HIP', 'INSEAM'], r: sizes.map((s, i) => [s, w + i * 4, w + 20 + i * 4, (g === 'men' ? 78 : 74) + i]) };
    }
    if (info.table === 'shoe') {
      return { h: ['EU', 'FOOT LENGTH'], r: sizes.map((s, i) => [s, (24.8 + (+s - (g === 'men' ? 40 : 36)) * .67 + (g === 'men' ? 0 : -.9)).toFixed(1) + ' cm']) };
    }
    return null;
  }
  function paintModal() {
    const { i, g, c, ci } = cur, p = DATA[g][c.id][i];
    const info = Object.assign({}, window.PRODUCT_INFO[c.id] || {}, p);
    const sizes = sizeList(info, g) || ['ONE SIZE'];
    cur.sizes = sizes;
    const seed = (g === 'men' ? 1 : 2) * 1000 + ci * 40 + i + 1;
    const views = [
      { k: 'FRONT', src: p.front || placeholder('front', p.name) },
      { k: 'BACK', src: p.back || placeholder('back', p.name) },
      { k: 'MODEL', src: p.model || placeholder('model', p.name) }
    ];
    view = Math.min(view, views.length - 1);
    mdFrame.innerHTML = `<div class="pframe"><div class="pwin">${views.map((v, n) => `<img class="mv${n === view ? ' on' : ''}" alt="${esc(p.name)} — ${v.k.toLowerCase()}" src="${v.src}">`).join('')}</div>
      ${frameImg(seed)}</div>
      <div class="mv-tabs">${views.map((v, n) => `<button type="button" data-v="${n}" class="${n === view ? 'on' : ''}">${v.k}</button>`).join('')}</div>`;
    const tb = sizeTable(info, g, sizes);
    mdSide.innerHTML = `
      <small class="md-tag">${g === 'men' ? 'MEN' : 'WOMEN'} / ${c.label} / ${pad2(i + 1)}</small>
      <h2>${esc(p.name)}</h2>
      <b class="md-price">${fmt(p.price)}</b>
      <dl class="md-dl"><div><dt>MATERIAL</dt><dd>${esc(info.material || '—')}</dd></div><div><dt>FIT</dt><dd>${esc(info.fit || '—')}</dd></div></dl>
      <div class="md-sz"><div class="md-h"><span>SIZE</span>${tb ? '<button type="button" id="mdChart">SIZE CHART ↓</button>' : ''}</div>
        <div class="md-sizes">${sizes.map((s, n) => `<button type="button" class="${n === sizeSel ? 'on' : ''}" data-s="${n}">${s}</button>`).join('')}</div>
        ${tb ? `<div class="md-chart" id="mdTable"><div><table><thead><tr>${tb.h.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${tb.r.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table><p>Measurements in cm, flat garment. Between sizes — take the bigger one.</p></div></div>` : ''}
      </div>
      <div class="md-care"><div class="md-h"><span>CARE</span></div><ul>${(info.care || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
      <button type="button" class="md-add" id="mdAdd">+ ADD TO CART</button>`;
  }
  let sizeSel = 0;
  function openModal(i, g, c, ci) {
    cur = { i, g, c, ci }; view = 0; sizeSel = 0; paintModal();
    md.classList.add('on'); md.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; md.scrollTop = 0;
  }
  function closeModal() { md.classList.remove('on'); md.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
  function stepModal(d) { const n = DATA[cur.g][cur.c.id].length; cur.i = (cur.i + d + n) % n; view = 0; sizeSel = 0; paintModal(); }
  md.addEventListener('click', e => {
    const t = e.target;
    if (t === md || t.closest('#mdX')) return closeModal();
    if (t.closest('#mdP')) return stepModal(-1);
    if (t.closest('#mdN')) return stepModal(1);
    const v = t.closest('[data-v]'); if (v) { view = +v.dataset.v; $$('.mv', md).forEach((m, n) => m.classList.toggle('on', n === view)); $$('.mv-tabs button', md).forEach((b, n) => b.classList.toggle('on', n === view)); return; }
    const s = t.closest('[data-s]'); if (s) { sizeSel = +s.dataset.s; $$('.md-sizes button', md).forEach((b, n) => b.classList.toggle('on', n === sizeSel)); return; }
    if (t.closest('#mdChart')) { const tb = $('#mdTable'); tb.classList.toggle('open'); return; }
    const a = t.closest('#mdAdd');
    if (a) {
      const { i, g, c, ci, sizes } = cur, p = DATA[g][c.id][i];
      window.YVCart.add({ id: `${g}-${c.id}-${i}`, name: p.name, price: p.price, img: p.front || '', size: sizes[sizeSel], cat: c.label, catId: c.id, g, seed: 8000 + ci * 40 + i });
      a.textContent = 'ADDED ✓'; a.classList.add('done'); setTimeout(() => { a.textContent = '+ ADD TO CART'; a.classList.remove('done'); }, 1100);
    }
  });
  addEventListener('keydown', e => { if (!md.classList.contains('on')) return; if (e.key === 'Escape') closeModal(); if (e.key === 'ArrowLeft') stepModal(-1); if (e.key === 'ArrowRight') stepModal(1); });

  /* ───────── state ───────── */
  let G = 'men', C = 'pants', token = 0, timer = 0;

  function buildChips() {
    chipsEl.innerHTML = CATS.map(c => `<button type="button" class="chip" data-c="${c.id}"><span>${c.label}</span></button>`).join('');
    chipsEl.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) select(G, b.dataset.c, true); });
  }
  $$('[data-g]').forEach(b => b.addEventListener('click', () => select(b.dataset.g, C, true)));

  function paint() {
    $$('[data-g]').forEach(b => { b.classList.toggle('on', b.dataset.g === G); b.setAttribute('aria-selected', b.dataset.g === G); });
    $$('.chip').forEach(b => b.classList.toggle('on', b.dataset.c === C));
    const cat = CATS.find(c => c.id === C), ci = CATS.indexOf(cat), nx = CATS[(ci + 1) % CATS.length];
    gTitle.textContent = `${GN[G]} — ${cat.label}`;
    gCount.textContent = `${pad2(DATA[G][C].length)} PIECES`;
    nextTxt.textContent = nx.label;
    next.dataset.c = nx.id;
    const on = chipsEl.querySelector('.chip.on');
    if (on) chipsEl.scrollTo({ left: on.offsetLeft - 20, behavior: 'smooth' });
  }

  function render(first) {
    const my = ++token;
    clearTimeout(timer);
    const build = () => {
      if (my !== token) return;
      const cat = CATS.find(c => c.id === C), ci = CATS.indexOf(cat);
      grid.innerHTML = '';
      const els = DATA[G][C].map((p, i) => card(p, i, G, cat, ci));
      els.forEach(e => grid.appendChild(e));
      requestAnimationFrame(() => requestAnimationFrame(() => els.forEach((e, i) => { e.style.transitionDelay = `${i * 70}ms`; e.classList.remove('pre'); })));
    };
    const old = $$('.pcard', grid);
    if (first || !old.length) return build();
    old.forEach((e, i) => { e.style.transitionDelay = `${i * 35}ms`; e.classList.add('out'); });
    timer = setTimeout(build, 260 + old.length * 35);
  }

  function select(g, c, scroll) {
    if (g === G && c === C && grid.children.length) return;
    G = g; C = c;
    paint(); render(false);
    history.replaceState(null, '', `#${G}/${C}`);
    if (scroll) {
      const top = wrap.getBoundingClientRect().top + scrollY - 110;
      if (scrollY < top - 40) scrollTo({ top, behavior: 'smooth' });
    }
  }
  next.addEventListener('click', e => { e.preventDefault(); select(G, next.dataset.c, false); scrollTo({ top: wrap.getBoundingClientRect().top + scrollY - 110, behavior: 'smooth' }); });

  /* init (supports links like shop.html#women/hoodies) */
  buildChips();
  const m = location.hash.replace('#', '').split('/');
  if (GN[m[0]]) G = m[0];
  if (CATS.some(c => c.id === m[1])) C = m[1];
  paint(); render(true);
})();
