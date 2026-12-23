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

  /* ───────── saved / recent (this browser) ───────── */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  let wish = new Set(store.get('yv_wish', []));
  let recent = store.get('yv_recent', []);               // [{g,c,i}] newest first
  const pid = (g, cid, i) => `${g}-${cid}-${i}`;
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2z"/></svg>';
  const savedN = $('#savedN');
  function syncSaved() { if (savedN) savedN.textContent = wish.size; store.set('yv_wish', [...wish]); $$('.wish').forEach(b => { const on = wish.has(b.dataset.id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
  function toggleWish(id) { wish.has(id) ? wish.delete(id) : wish.add(id); syncSaved(); if (mode === 'saved') render(false); }

  /* sold-out data: p.soldOut = whole piece, p.sold = ['S','M'] sizes */
  const isSold = (p, size) => !!p.soldOut || (Array.isArray(p.sold) && p.sold.includes(size));
  const allSold = (p, sizes) => !!p.soldOut || sizes.every(s => isSold(p, s));
  const sizesOf = (p, c, g) => sizeList(Object.assign({}, window.PRODUCT_INFO[c.id] || {}, p), g) || ['ONE SIZE'];

  /* ───────── cards ───────── */
  const pad2 = n => String(n).padStart(2, '0');
  function card(p, i, g, c, ci) {
    const seed = (g === 'men' ? 1 : 2) * 1000 + ci * 40 + i + 1;
    const id = pid(g, c.id, i), sold = allSold(p, sizesOf(p, c, g));
    const el = document.createElement('article');
    el.className = 'pcard pre' + (sold ? ' sold' : '');
    el.tabIndex = 0;
    el.setAttribute('data-flip', '');
    el.innerHTML =
      `<div class="pframe">
        <div class="pwin"><div class="pflip">
          <img class="pface front" alt="${p.name} — front" loading="lazy" src="${p.front || placeholder('front', p.name)}">
          <img class="pface back" alt="${p.name} — back" loading="lazy" src="${p.back || placeholder('back', p.name)}">
        </div></div>
        ${sold ? '<span class="soldtag">SOLD OUT</span>' : ''}
        <button class="wish${wish.has(id) ? ' on' : ''}" type="button" data-id="${id}" aria-pressed="${wish.has(id)}" aria-label="Save ${p.name}">${STAR}</button>
        ${frameImg(seed)}
      </div>
      <div class="pmeta"><div class="pline"><span class="ptag">${g === 'men' ? 'M' : 'W'} / ${c.label} / ${pad2(i + 1)}</span><span class="phint">FRONT ⇄ BACK</span></div><h3>${p.name}</h3><div class="prow"><b class="price">${fmt(p.price)}</b><button class="add" type="button">${sold ? 'NOTIFY ME' : '+ ADD'}</button></div></div>`;
    el.addEventListener('click', e => {
      if (e.target.closest('.add,.wish')) return;
      openModal(i, g, c, ci);
    });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === el) openModal(i, g, c, ci); });
    $('.add', el).addEventListener('click', e => { e.stopPropagation(); openModal(i, g, c, ci); });
    $('.wish', el).addEventListener('click', e => { e.stopPropagation(); toggleWish(id); });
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
  const catById = id => CATS.find(c => c.id === id);
  const PAIRS = { tshirts: ['pants', 'bombers', 'footwear'], pants: ['tshirts', 'hoodies', 'footwear'], footwear: ['pants', 'tshirts', 'accessories'],
    accessories: ['hoodies', 'pants', 'bombers'], hoodies: ['pants', 'footwear', 'accessories'], zip: ['pants', 'footwear', 'tshirts'], bombers: ['tshirts', 'pants', 'footwear'] };
  function strip(items) {
    return items.map(({ g, c, i }) => { const cat = catById(c), p = DATA[g][c][i];
      return `<button type="button" class="st" data-o="${g}|${c}|${i}" title="${esc(p.name)}"><img src="${p.front || placeholder('front', p.name)}" alt="${esc(p.name)}"><span>${esc(p.name)}</span></button>`; }).join('');
  }
  function paintModal() {
    const { i, g, c, ci } = cur, p = DATA[g][c.id][i];
    const info = Object.assign({}, window.PRODUCT_INFO[c.id] || {}, p);
    const sizes = sizeList(info, g) || ['ONE SIZE'];
    cur.sizes = sizes;
    const id = pid(g, c.id, i), seed = (g === 'men' ? 1 : 2) * 1000 + ci * 40 + i + 1;
    if (sizeSel < 0) { const k = sizes.findIndex(s => !isSold(p, s)); sizeSel = k < 0 ? 0 : k; }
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
    const sizeSold = isSold(p, sizes[sizeSel]), every = allSold(p, sizes);
    const worn = (PAIRS[c.id] || []).map(cid => ({ g, c: cid, i: i % DATA[g][cid].length }));
    const rec = recent.filter(r => !(r.g === g && r.c === c.id && r.i === i)).slice(0, 6);
    mdSide.innerHTML = `
      <div class="md-topline"><small class="md-tag">${g === 'men' ? 'MEN' : 'WOMEN'} / ${c.label} / ${pad2(i + 1)}</small>
        <button type="button" class="md-wish${wish.has(id) ? ' on' : ''}" data-id="${id}" aria-pressed="${wish.has(id)}">${STAR}<span>${wish.has(id) ? 'SAVED' : 'SAVE'}</span></button></div>
      <h2>${esc(p.name)}</h2>
      <b class="md-price${every ? ' gone' : ''}">${fmt(p.price)}${every ? '<em>SOLD OUT</em>' : ''}</b>
      <dl class="md-dl"><div><dt>MATERIAL</dt><dd>${esc(info.material || '—')}</dd></div><div><dt>FIT</dt><dd>${esc(info.fit || '—')}</dd></div></dl>
      <div class="md-sz"><div class="md-h"><span>SIZE</span>${tb ? '<button type="button" id="mdChart">SIZE CHART ↓</button>' : ''}</div>
        <div class="md-sizes">${sizes.map((s, n) => `<button type="button" class="${n === sizeSel ? 'on' : ''}${isSold(p, s) ? ' no' : ''}" data-s="${n}" title="${isSold(p, s) ? 'Sold out' : ''}">${s}</button>`).join('')}</div>
        ${tb ? `<div class="md-chart" id="mdTable"><div><table><thead><tr>${tb.h.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${tb.r.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table><p>Measurements in cm, flat garment. Between sizes — take the bigger one.</p></div></div>` : ''}
      </div>
      <div class="md-care"><div class="md-h"><span>CARE</span></div><ul>${(info.care || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
      <button type="button" class="md-add${sizeSold ? ' notify' : ''}" id="mdAdd">${sizeSold ? (every ? 'SOLD OUT — NOTIFY ME' : 'THIS SIZE IS SOLD OUT — NOTIFY ME') : '+ ADD TO CART'}</button>
      <div class="md-note" id="mdNote" role="status"></div>
      <div class="md-strips">
        <div><div class="md-h"><span>WORN WITH</span></div><div class="strip">${strip(worn)}</div></div>
        ${rec.length ? `<div><div class="md-h"><span>RECENTLY VIEWED</span></div><div class="strip">${strip(rec)}</div></div>` : ''}
      </div>`;
  }
  let sizeSel = -1;
  function pushRecent(i, g, c) {
    recent = [{ g, c: c.id, i }, ...recent.filter(r => !(r.g === g && r.c === c.id && r.i === i))].slice(0, 8);
    store.set('yv_recent', recent);
  }
  function openModal(i, g, c, ci) {
    const first = !md.classList.contains('on');
    cur = { i, g, c, ci }; view = 0; sizeSel = -1; paintModal(); pushRecent(i, g, c);
    md.classList.add('on'); md.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; md.scrollTop = 0;
  }
  function closeModal() { md.classList.remove('on'); md.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
  function stepModal(d) { const n = DATA[cur.g][cur.c.id].length; cur.i = (cur.i + d + n) % n; view = 0; sizeSel = -1; paintModal(); pushRecent(cur.i, cur.g, cur.c); }
  async function notifyMe(p, size, all) {
    const txt = `YŌKAI VEIL — notify me when back in stock:\n${p.name}${all ? '' : ' — size ' + size}`;
    let ok = false;
    try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {}
    window.open((window.SOCIAL && window.SOCIAL.tg) || 'https://t.me/', '_blank', 'noopener');
    const n = $('#mdNote'); if (n) n.textContent = ok ? 'REQUEST COPIED — PASTE IT IN THE CHAT, WE WILL WRITE WHEN IT IS BACK.' : 'OPEN THE CHAT AND ASK TO BE NOTIFIED.';
  }
  md.addEventListener('click', e => {
    const t = e.target;
    if (t === md || t.closest('#mdX')) return closeModal();
    if (t.closest('#mdP')) return stepModal(-1);
    if (t.closest('#mdN')) return stepModal(1);
    const v = t.closest('[data-v]'); if (v) { view = +v.dataset.v; $$('.mv', md).forEach((m, n) => m.classList.toggle('on', n === view)); $$('.mv-tabs button', md).forEach((b, n) => b.classList.toggle('on', n === view)); return; }
    const s = t.closest('[data-s]'); if (s) { sizeSel = +s.dataset.s; const keep = $('#mdTable') && $('#mdTable').classList.contains('open'); paintModal(); if (keep) $('#mdTable').classList.add('open'); return; }
    if (t.closest('#mdChart')) { const tb = $('#mdTable'); tb.classList.toggle('open'); return; }
    const w = t.closest('.md-wish'); if (w) { toggleWish(w.dataset.id); w.classList.toggle('on', wish.has(w.dataset.id)); $('span', w).textContent = wish.has(w.dataset.id) ? 'SAVED' : 'SAVE'; return; }
    const o = t.closest('[data-o]'); if (o) { const [g, cid, ii] = o.dataset.o.split('|'); const cat = catById(cid); return openModal(+ii, g, cat, CATS.indexOf(cat)); }
    const a = t.closest('#mdAdd');
    if (a) {
      const { i, g, c, ci, sizes } = cur, p = DATA[g][c.id][i], size = sizes[sizeSel];
      if (isSold(p, size)) return notifyMe(p, size, allSold(p, sizes));
      window.YVCart.add({ id: pid(g, c.id, i), name: p.name, price: p.price, img: p.front || '', size, cat: c.label, catId: c.id, g, seed: 8000 + ci * 40 + i });
      a.textContent = 'ADDED ✓'; a.classList.add('done'); setTimeout(() => { a.textContent = '+ ADD TO CART'; a.classList.remove('done'); }, 1100);
    }
  });
  addEventListener('keydown', e => { if (!md.classList.contains('on')) return; if (e.key === 'Escape') closeModal(); if (e.key === 'ArrowLeft') stepModal(-1); if (e.key === 'ArrowRight') stepModal(1); });

  /* ───────── state ───────── */
  let G = 'men', C = 'pants', token = 0, timer = 0, mode = 'cat', Q = '';
  const qEl = $('#q'), savedBtn = $('#savedBtn');

  function buildChips() {
    chipsEl.innerHTML = CATS.map(c => `<button type="button" class="chip" data-c="${c.id}"><span>${c.label}</span></button>`).join('');
    chipsEl.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { setMode('cat'); select(G, b.dataset.c, true); } });
  }
  $$('[data-g]').forEach(b => b.addEventListener('click', () => { setMode('cat'); select(b.dataset.g, C, true); }));

  function setMode(m) {
    if (m === mode) return;
    mode = m; if (m !== 'search') { Q = ''; if (qEl) qEl.value = ''; }
    paint(); render(false);
  }

  /* what is on screen right now */
  function items() {
    const out = [];
    const walk = f => ['men', 'women'].forEach(g => CATS.forEach((c, ci) => (DATA[g][c.id] || []).forEach((p, i) => { if (f(p, g, c, i)) out.push({ p, i, g, c, ci }); })));
    if (mode === 'saved') walk((p, g, c, i) => wish.has(pid(g, c.id, i)));
    else if (mode === 'search') {
      const words = Q.toLowerCase().split(/\s+/).filter(Boolean);
      walk((p, g, c) => { const hay = `${p.name} ${c.label} ${c.id} ${g}`.toLowerCase(); return words.every(w => hay.includes(w)); });
    } else { const cat = CATS.find(c => c.id === C), ci = CATS.indexOf(cat); DATA[G][C].forEach((p, i) => out.push({ p, i, g: G, c: cat, ci })); }
    return out;
  }

  function paint() {
    const cat = CATS.find(c => c.id === C), ci = CATS.indexOf(cat), nx = CATS[(ci + 1) % CATS.length];
    $$('[data-g]').forEach(b => { const on = mode === 'cat' && b.dataset.g === G; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    $$('.chip').forEach(b => b.classList.toggle('on', mode === 'cat' && b.dataset.c === C));
    if (savedBtn) savedBtn.classList.toggle('on', mode === 'saved');
    if (mode === 'saved') gTitle.textContent = 'SAVED';
    else if (mode === 'search') gTitle.textContent = `SEARCH — “${Q.toUpperCase()}”`;
    else gTitle.textContent = `${GN[G]} — ${cat.label}`;
    gCount.textContent = `${pad2(items().length)} PIECES`;
    nextTxt.textContent = nx.label; next.dataset.c = nx.id;
    next.style.display = mode === 'cat' ? '' : 'none';
    const on = chipsEl.querySelector('.chip.on');
    if (on) chipsEl.scrollTo({ left: on.offsetLeft - 20, behavior: 'smooth' });
  }

  function render(first) {
    const my = ++token;
    clearTimeout(timer);
    const build = () => {
      if (my !== token) return;
      grid.innerHTML = '';
      const list = items();
      if (!list.length) {
        grid.innerHTML = `<div class="sp-empty"><b>${mode === 'saved' ? 'NOTHING SAVED.' : 'NOTHING FOUND.'}</b><p>${mode === 'saved' ? 'Tap the star on a piece to keep it here.' : 'Try another word: a piece, a category, men or women.'}</p></div>`;
        return;
      }
      const els = list.map(x => card(x.p, x.i, x.g, x.c, x.ci));
      els.forEach(e => grid.appendChild(e));
      requestAnimationFrame(() => requestAnimationFrame(() => els.forEach((e, i) => { e.style.transitionDelay = `${Math.min(i, 12) * 70}ms`; e.classList.remove('pre'); })));
    };
    const old = $$('.pcard', grid);
    if (first || !old.length) return build();
    old.forEach((e, i) => { e.style.transitionDelay = `${Math.min(i, 12) * 35}ms`; e.classList.add('out'); });
    timer = setTimeout(build, 260 + Math.min(old.length, 12) * 35);
  }

  function select(g, c, scroll) {
    if (mode === 'cat' && g === G && c === C && grid.children.length) return;
    G = g; C = c;
    paint(); render(false);
    history.replaceState(null, '', `#${G}/${C}`);
    if (scroll) {
      const top = wrap.getBoundingClientRect().top + scrollY - 110;
      if (scrollY < top - 40) scrollTo({ top, behavior: 'smooth' });
    }
  }
  next.addEventListener('click', e => { e.preventDefault(); select(G, next.dataset.c, false); scrollTo({ top: wrap.getBoundingClientRect().top + scrollY - 110, behavior: 'smooth' }); });

  /* search + saved */
  let qT = 0;
  if (qEl) {
    qEl.addEventListener('input', () => {
      clearTimeout(qT);
      qT = setTimeout(() => {
        const v = qEl.value.trim();
        if (v) { Q = v; mode = 'search'; paint(); render(false); history.replaceState(null, '', '#search'); }
        else if (mode === 'search') { mode = 'cat'; Q = ''; paint(); render(false); history.replaceState(null, '', `#${G}/${C}`); }
      }, 160);
    });
    qEl.addEventListener('keydown', e => { if (e.key === 'Escape') { qEl.value = ''; qEl.dispatchEvent(new Event('input')); qEl.blur(); } });
  }
  if (savedBtn) savedBtn.addEventListener('click', () => {
    if (mode === 'saved') { mode = 'cat'; } else { mode = 'saved'; Q = ''; if (qEl) qEl.value = ''; }
    paint(); render(false); history.replaceState(null, '', mode === 'saved' ? '#saved' : `#${G}/${C}`);
    const top = wrap.getBoundingClientRect().top + scrollY - 110; if (scrollY < top - 40) scrollTo({ top, behavior: 'smooth' });
  });
  addEventListener('storage', e => { if (e.key === 'yv_wish') { wish = new Set(store.get('yv_wish', [])); syncSaved(); if (mode === 'saved') render(false); } });

  /* init (supports links like shop.html#women/hoodies, #saved) */
  buildChips();
  const m = location.hash.replace('#', '').split('/');
  if (GN[m[0]]) G = m[0];
  if (CATS.some(c => c.id === m[1])) C = m[1];
  if (m[0] === 'saved') mode = 'saved';
  syncSaved(); paint(); render(true);
})();
