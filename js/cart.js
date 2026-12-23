/* YŌKAI VEIL — cart (side drawer + floating button on every page except the home page).
   Stored in this browser (localStorage). 5+ items in the cart = 15% off everything. */
(() => {
  'use strict';
  const KEY = 'yv_cart_v2', CUR = window.CURRENCY || '₽';
  const DISCOUNT_FROM = 5, DISCOUNT = 0.15, MAX_QTY = 9;
  /* PROMO CODES (SAMPLE — edit freely).  type: 'percent' | 'fixed' (₽), min: minimum order sum.
     STACK=false → promo code and the 5+ items discount do NOT combine, the bigger one applies. */
  const PROMOS = {
    YOKAI10: { type: 'percent', value: 10 },
    FIRST500: { type: 'fixed', value: 500, min: 5000 }
  };
  const STACK = false;
  let promoCode = ''; try { promoCode = localStorage.getItem('yv_promo') || ''; } catch (e) {}
  let promoMsg = '';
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
    const bulk = units >= DISCOUNT_FROM ? Math.round(sub * DISCOUNT) : 0;
    const pr = PROMOS[promoCode]; let promo = 0, tooLow = false;
    if (pr && sub) {
      if (pr.min && sub < pr.min) tooLow = true;
      else promo = pr.type === 'percent' ? Math.round(sub * pr.value / 100) : Math.min(pr.value, sub);
    }
    let off, kind = '';
    if (STACK) { off = Math.min(sub, bulk + promo); kind = 'both'; }
    else if (promo > bulk) { off = promo; kind = 'promo'; } else if (bulk) { off = bulk; kind = 'bulk'; } else off = 0;
    return { units, sub, bulk, promo, tooLow, off, kind, total: sub - off };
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
    const { units, sub, off, total, kind, bulk, promo: promoOff, tooLow } = calc();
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

    const pr = PROMOS[promoCode];
    $('#cdFoot').innerHTML = !items.length ? '' : `
      <form class="promo" id="cdPromoForm" autocomplete="off">${pr ? `<div class="promo-on"><span>PROMO <b>${esc(promoCode)}</b>${tooLow ? ' — MIN. ORDER ' + fmt(pr.min) : !STACK && promoOff && bulk > promoOff ? ' — 15% IS BETTER, APPLIED' : ''}</span><button type="button" id="cdPromoX">REMOVE ✕</button></div>`
        : `<input id="cdCode" type="text" placeholder="PROMO CODE" aria-label="Promo code" autocapitalize="characters" spellcheck="false"><button type="submit">APPLY</button>`}</form>
      <div class="promo-msg" id="cdPromoMsg" role="status">${esc(promoMsg)}</div>
      <dl><div><dt>SUBTOTAL</dt><dd>${fmt(sub)}</dd></div>
      ${(kind === 'bulk' || kind === 'both') && bulk ? `<div class="disc"><dt>DISCOUNT −15% (5+ ITEMS)</dt><dd>−${fmt(bulk)}</dd></div>` : ''}
      ${(kind === 'promo' || kind === 'both') && promoOff ? `<div class="disc"><dt>PROMO ${esc(promoCode)}</dt><dd>−${fmt(promoOff)}</dd></div>` : ''}
      <div class="tot"><dt>TOTAL</dt><dd>${fmt(total)}</dd></div></dl>
      <button type="button" class="cbtn full" id="cdCheckout">CHECKOUT →</button>
      <div class="cdr-sub"><button type="button" id="cdOrder">OR ORDER IN TELEGRAM</button><button type="button" id="cdClear">CLEAR CART</button></div>
      <p class="cdr-note">Next step: your contacts and a CDEK pick-up point. You get an order number right after sending.</p>`;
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
    const { units, sub, off, total, kind } = calc();
    const T = window.YVT || (x => x);
    return [T('YŌKAI VEIL — ORDER'), '',
      ...items.map((i, n) => `${n + 1}. ${i.name} — ${T('size')} ${i.size} × ${i.qty} = ${fmt(i.price * i.qty)}`), '',
      `${T('Items')}: ${units}`, `${T('Subtotal')}: ${fmt(sub)}`, ...(off ? [`${kind === 'promo' ? T('PROMO') + ' ' + promoCode : kind === 'both' ? T('Discounts') : T('Discount') + ' −15%'}: −${fmt(off)}`] : []), `${T('TOTAL')}: ${fmt(total)}`].join('\n');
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
    if (t.closest('#cdCheckout')) { if (window.YVCheckout) { close(); window.YVCheckout.open(); } return; }
    if (t.closest('#cdClear')) { if (confirm((window.YVT||(x=>x))('Remove everything from the cart?'))) { items = []; save(); render(); } }
  });

  dr.addEventListener('submit', e => {
    if (!e.target.closest('#cdPromoForm')) return; e.preventDefault();
    const v = ($('#cdCode').value || '').trim().toUpperCase(); if (!v) return;
    if (PROMOS[v]) { promoCode = v; promoMsg = 'PROMO CODE APPLIED.'; try { localStorage.setItem('yv_promo', v); } catch (x) {} }
    else promoMsg = 'THIS CODE DOES NOT EXIST.';
    render();
  });
  dr.addEventListener('click', e => { if (e.target.closest('#cdPromoX')) { promoCode = ''; promoMsg = ''; try { localStorage.removeItem('yv_promo'); } catch (x) {} render(); } });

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

  window.YVCart = { add, open, close,
    snapshot: () => Object.assign({ items: items.map(i => Object.assign({}, i)), promoCode }, calc()),
    clear: () => { items = []; promoCode = ''; promoMsg = ''; try { localStorage.removeItem('yv_promo'); } catch (e) {} save(); render(); },
    fmt };
  render();
})();
