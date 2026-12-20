/* YŌKAI VEIL — cart (side drawer + floating button on every page except the home page).
   Stored in this browser (localStorage). 5+ items in the cart = 15% off everything. */
(() => {
  'use strict';
  const KEY = 'yv_cart_v2', CUR = window.CURRENCY || '₽';
  const DISCOUNT_FROM = 5, DISCOUNT = 0.15, MAX_QTY = 9;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const fmt = n => new Intl.NumberFormat('ru-RU').format(Math.round(n)).replace(/\s| /g, ' ') + ' ' + CUR;
  const pad2 = n => String(n).padStart(2, '0');
  const isHome = !!$('#hero');

  let items = [];
  try { items = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(items)) items = []; } catch (e) { items = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} };

  /* ── maths ── */
  function calc() {
    const units = items.reduce((s, i) => s + i.qty, 0);
    const sub = items.reduce((s, i) => s + i.qty * i.price, 0);
    const off = units >= DISCOUNT_FROM ? Math.round(sub * DISCOUNT) : 0;
    return { units, sub, off, total: sub - off };
  }

  /* ── DOM ── */
  const fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'cfab'; fab.setAttribute('aria-label', 'Open cart');
  fab.innerHTML = '<img src="assets/logo-sym.png" alt=""><span class="cfab-t">CART</span><b class="cfab-n">0</b><span class="cfab-s"></span>';
  if (!isHome) document.body.appendChild(fab);

  const dr = document.createElement('aside');
  dr.className = 'cdr'; dr.id = 'cdr'; dr.setAttribute('aria-hidden', 'true'); dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-label', 'Cart');
  dr.innerHTML = `<div class="cdr-bg" data-close></div>
    <div class="cdr-p">
      <header class="cdr-h"><div><small>[ YOUR ORDER ]</small><h2>CART<span id="cdN">(0)</span></h2></div><button type="button" class="cdr-x" data-close>CLOSE ✕</button></header>
      <div class="cdr-promo" id="cdPromo"></div>
      <div class="cdr-list" id="cdList"></div>
      <footer class="cdr-f" id="cdFoot"></footer>
      <div class="cdr-toast" id="cdToast" role="status"></div>
    </div>`;
  document.body.appendChild(dr);

  /* ── render ── */
  function render() {
    const { units, sub, off, total } = calc();
    $$('.cart').forEach(c => { c.textContent = `CART(${units})`; });
    $('.cfab-n', fab).textContent = pad2(units);
    $('.cfab-s', fab).textContent = units ? fmt(total) : '';
    fab.classList.toggle('has', units > 0);
    $('#cdN').textContent = `(${units})`;

    const promo = $('#cdPromo');
    if (!units) promo.innerHTML = '';
    else if (units >= DISCOUNT_FROM) promo.innerHTML = `<div class="pr-t"><b>−15% UNLOCKED</b><span>${DISCOUNT_FROM}+ ITEMS</span></div><div class="pr-bar"><i style="width:100%"></i></div>`;
    else promo.innerHTML = `<div class="pr-t"><b>ADD ${DISCOUNT_FROM - units} MORE → −15%</b><span>${units} / ${DISCOUNT_FROM}</span></div><div class="pr-bar"><i style="width:${units / DISCOUNT_FROM * 100}%"></i></div>`;

    const list = $('#cdList');
    if (!items.length) {
      list.innerHTML = `<div class="cdr-empty"><b>EMPTY.</b><p>Nothing behind the veil yet.</p><a class="cbtn" href="shop.html">GO TO SHOP</a></div>`;
    } else {
      list.innerHTML = items.map((it, k) => `<article class="ci" data-k="${k}">
        <a class="cpic" href="shop.html#${it.g || 'men'}/${esc(it.catId || '')}" tabindex="-1" aria-hidden="true"><div class="cwin">${it.img ? `<img src="${esc(it.img)}" alt="">` : `<span>${esc((it.name || '').slice(0, 2))}</span>`}</div>${frameImg(it.seed || 7000 + k, 'cfr')}</a>
        <div class="ci-b"><div class="ci-top"><h3>${esc(it.name)}</h3><button type="button" class="ci-rm" data-rm="${k}" aria-label="Remove ${esc(it.name)}">REMOVE ✕</button></div>
          <small>${it.g ? (it.g === 'men' ? 'MEN' : 'WOMEN') + ' / ' : ''}${esc(it.cat || '')} / SIZE ${esc(it.size || '—')}</small>
          <div class="ci-row"><div class="qty"><button type="button" data-q="-1" data-k="${k}" aria-label="Less">−</button><span>${it.qty}</span><button type="button" data-q="1" data-k="${k}" aria-label="More">+</button></div><b class="ci-p">${fmt(it.price * it.qty)}</b></div></div>
      </article>`).join('');
    }

    $('#cdFoot').innerHTML = !items.length ? '' : `
      <dl><div><dt>SUBTOTAL</dt><dd>${fmt(sub)}</dd></div>
      ${off ? `<div class="disc"><dt>DISCOUNT −15%</dt><dd>−${fmt(off)}</dd></div>` : ''}
      <div class="tot"><dt>TOTAL</dt><dd>${fmt(total)}</dd></div></dl>
      <button type="button" class="cbtn full" id="cdOrder">ORDER IN TELEGRAM →</button>
      <div class="cdr-sub"><button type="button" id="cdWa">OR WHATSAPP</button><button type="button" id="cdClear">CLEAR CART</button></div>
      <p class="cdr-note">The order text is copied for you — paste it into the chat. Delivery &amp; payment are agreed there.</p>`;
  }

  /* ── actions ── */
  let lastRemoved = null, toastT = 0;
  function toast(html, undo) {
    const t = $('#cdToast'); t.innerHTML = html + (undo ? ' <button type="button" id="cdUndo">UNDO</button>' : '');
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4200);
  }
  function add(p) {
    const found = items.find(i => i.id === p.id && i.size === p.size);
    if (found) found.qty = Math.min(MAX_QTY, found.qty + 1);
    else items.push(Object.assign({ qty: 1 }, p));
    save(); render();
    fab.classList.remove('kick'); void fab.offsetWidth; fab.classList.add('kick');
    $$('.cart').forEach(c => { c.classList.remove('kick'); void c.offsetWidth; c.classList.add('kick'); });
  }
  function remove(k) {
    const el = $(`.ci[data-k="${k}"]`);
    const done = () => { lastRemoved = { it: items[k], k }; items.splice(k, 1); save(); render(); toast('REMOVED FROM CART.', true); };
    if (el) { el.classList.add('out'); setTimeout(done, 330); } else done();
  }
  function orderText() {
    const { units, sub, off, total } = calc();
    return ['YŌKAI VEIL — ORDER', '',
      ...items.map((i, n) => `${n + 1}. ${i.name} — size ${i.size} × ${i.qty} = ${fmt(i.price * i.qty)}`), '',
      `Items: ${units}`, `Subtotal: ${fmt(sub)}`, ...(off ? [`Discount −15%: −${fmt(off)}`] : []), `TOTAL: ${fmt(total)}`].join('\n');
  }
  async function send(kind) {
    const txt = orderText(); let ok = false;
    try { await navigator.clipboard.writeText(txt); ok = true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (e2) {} ta.remove();
    }
    const S = window.SOCIAL || {};
    let url = kind === 'wa' ? (S.wa || 'https://wa.me/') : (S.tg || 'https://t.me/');
    if (kind === 'wa') url += (url.includes('?') ? '&' : '?') + 'text=' + encodeURIComponent(txt);
    window.open(url, '_blank', 'noopener');
    toast(ok ? 'ORDER COPIED — PASTE IT IN THE CHAT.' : 'OPEN THE CHAT AND SEND YOUR ORDER.');
  }

  dr.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-close]')) return close();
    const rm = t.closest('[data-rm]'); if (rm) return remove(+rm.dataset.rm);
    const q = t.closest('[data-q]');
    if (q) { const it = items[+q.dataset.k]; if (!it) return; it.qty += +q.dataset.q; if (it.qty < 1) return remove(+q.dataset.k); it.qty = Math.min(MAX_QTY, it.qty); save(); render(); return; }
    if (t.closest('#cdUndo') && lastRemoved) { items.splice(lastRemoved.k, 0, lastRemoved.it); lastRemoved = null; save(); render(); $('#cdToast').classList.remove('on'); return; }
    if (t.closest('#cdOrder')) return send('tg');
    if (t.closest('#cdWa')) return send('wa');
    if (t.closest('#cdClear')) { if (confirm('Remove everything from the cart?')) { items = []; save(); render(); } }
  });

  let lastFocus = null;
  function open() { lastFocus = document.activeElement; render(); dr.classList.add('on'); dr.setAttribute('aria-hidden', 'false'); document.documentElement.style.overflow = 'hidden'; setTimeout(() => $('.cdr-x', dr).focus(), 60); }
  function close() { dr.classList.remove('on'); dr.setAttribute('aria-hidden', 'true'); document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  addEventListener('keydown', e => { if (e.key === 'Escape' && dr.classList.contains('on')) close(); });
  fab.addEventListener('click', open);
  document.addEventListener('click', e => { const a = e.target.closest('a.cart'); if (a) { e.preventDefault(); open(); } });

  /* floating button "chases" the scroll: springy lag */
  if (!isHome && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    let y = 0, v = 0, lastS = scrollY, target = 0;
    addEventListener('scroll', () => { target = Math.max(-46, Math.min(46, (lastS - scrollY) * .9)); lastS = scrollY; }, { passive: true });
    (function loop() {
      v += (target - y) * .09; v *= .82; y += v; target *= .86;
      fab.style.setProperty('--fy', y.toFixed(2) + 'px');
      requestAnimationFrame(loop);
    })();
  }
  addEventListener('storage', e => { if (e.key === KEY) { try { items = JSON.parse(e.newValue || '[]'); } catch (x) { items = []; } render(); } });

  window.YVCart = { add, open, close };
  render();
})();
