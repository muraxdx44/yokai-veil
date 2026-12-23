/* YŌKAI VEIL — checkout: contacts + CDEK pick-up point → order number. Needs cart.js (window.YVCart). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = t => String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const T = x => (window.YVT ? window.YVT(x) : x);
  const API = () => window.ORDER_API || '';
  const CD = () => window.CDEK || {};
  const ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  function tempNumber() {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    let r = ''; const a = new Uint8Array(4); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.random() * 256);
    a.forEach(b => { r += ALPHA[b % ALPHA.length]; });
    return `YV-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${r}`;
  }
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  let el, snap, point = null, sending = false, key = uid(), widget = null, widgetFailed = false;

  function build() {
    el = document.createElement('div');
    el.className = 'co'; el.id = 'co'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    el.addEventListener('click', onClick);
    el.addEventListener('submit', onSubmit);
    el.addEventListener('input', onInput);
    addEventListener('keydown', e => { if (e.key === 'Escape' && el.classList.contains('on')) close(); });
  }

  function open() {
    if (!el) build();
    snap = window.YVCart.snapshot();
    if (!snap.units) return window.YVCart.open();
    point = null; sending = false; key = uid();
    paintForm();
    el.classList.add('on'); el.setAttribute('aria-hidden', 'false'); document.documentElement.style.overflow = 'hidden';
    setTimeout(() => { const f = $('#coName'); f && f.focus(); }, 400);
  }
  function close() { if (!el) return; el.classList.remove('on'); el.setAttribute('aria-hidden', 'true'); document.documentElement.style.overflow = ''; }

  function summary() {
    const { items, sub, off, total, kind, promoCode } = snap, fmt = window.YVCart.fmt;
    return `<ul class="co-items">${items.map(i => `<li><span>${esc(i.name)} <i>${esc(i.size || '')} × ${i.qty}</i></span><b>${fmt(i.price * i.qty)}</b></li>`).join('')}</ul>
      <dl class="co-sum"><div><dt>SUBTOTAL</dt><dd>${fmt(sub)}</dd></div>
      ${off ? `<div class="disc"><dt>${kind === 'promo' ? 'PROMO ' + esc(promoCode) : 'DISCOUNT −15% (5+ ITEMS)'}</dt><dd>−${fmt(off)}</dd></div>` : ''}
      <div class="tot"><dt>TOTAL</dt><dd>${fmt(total)}</dd></div>
      <div class="dlv"><dt>DELIVERY</dt><dd>CDEK — calculated at pick-up point</dd></div></dl>`;
  }

  function paintForm() {
    const manual = !CD().servicePath || widgetFailed;
    el.innerHTML = `<div class="co-bg" data-close></div>
    <div class="co-p">
      <header class="co-h"><div><small>[ CHECKOUT ]</small><h2>YOUR<br>DETAILS</h2></div><button type="button" class="cdr-x" data-close>CLOSE ✕</button></header>
      <form class="co-f" id="coForm" novalidate autocomplete="on">
        <div class="co-step"><span>01</span> CONTACTS</div>
        <label class="fld"><span>FULL NAME</span><input id="coName" name="name" type="text" autocomplete="name" placeholder="Ivanov Ivan Ivanovich" required></label>
        <label class="fld"><span>PHONE</span><input id="coPhone" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (900) 000-00-00" required></label>
        <div class="two">
          <label class="fld"><span>E-MAIL <em>OPTIONAL</em></span><input id="coMail" name="email" type="email" autocomplete="email" placeholder="you@mail.com"></label>
          <label class="fld"><span>TELEGRAM / WHATSAPP <em>OPTIONAL</em></span><input id="coMsg" name="messenger" type="text" placeholder="@username"></label>
        </div>

        <div class="co-step"><span>02</span> DELIVERY — CDEK PICK-UP POINT</div>
        <div class="co-pt" id="coPt">${pointHtml()}</div>
        <div class="co-map" id="coMapWrap" hidden><div id="coMap"></div></div>
        <div class="co-man" id="coMan" ${manual ? '' : 'hidden'}>
          <label class="fld"><span>CITY</span><input id="coCity" type="text" autocomplete="address-level2" placeholder="Moscow"></label>
          <label class="fld"><span>PICK-UP POINT ADDRESS OR CDEK CODE</span><input id="coAddr" type="text" placeholder="e.g. MSK123 or Lenina st. 1"></label>
        </div>
        <button type="button" class="cbtn full alt" id="coPick" ${manual ? 'hidden' : ''}>CHOOSE ON THE MAP →</button>

        <label class="fld"><span>COMMENT <em>OPTIONAL</em></span><textarea id="coNote" rows="2" placeholder="Anything we should know"></textarea></label>
        <input type="text" name="website" id="coHp" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp">

        <div class="co-step"><span>03</span> YOUR ORDER</div>
        ${summary()}
        <label class="chk"><input type="checkbox" id="coOk"><i></i><span>I agree to the processing of my personal data to fulfil this order.</span></label>
        <div class="co-err" id="coErr" role="alert"></div>
        <button type="submit" class="cbtn full" id="coSend">SEND ORDER →</button>
        <p class="cdr-note">After sending you get a unique order number. Payment is agreed in the chat after we confirm the order.</p>
      </form></div>`;
  }

  function pointHtml() {
    return point
      ? `<div class="pt-ok"><b>${esc(point.city || '')}</b><span>${esc(point.address || '')}</span><small>${point.code ? 'CDEK ' + esc(point.code) : ''}${point.price ? ' · ' + esc(point.price) + ' ₽' : ''}${point.days ? ' · ' + esc(point.days) : ''}</small><button type="button" id="coPick2">CHANGE</button></div>`
      : '';
  }
  function repaintPoint() { const b = $('#coPt'); if (b) b.innerHTML = pointHtml(); const pk = $('#coPick'); if (pk && point) pk.hidden = true; }

  /* phone mask */
  function onInput(e) {
    if (e.target.id === 'coPhone') {
      let d = e.target.value.replace(/\D/g, ''); if (d[0] === '8') d = '7' + d.slice(1); if (d && d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
      const p = d.slice(1); let o = d ? '+7' : '';
      if (p.length) o += ' (' + p.slice(0, 3); if (p.length >= 3) o += ')'; if (p.length > 3) o += ' ' + p.slice(3, 6); if (p.length > 6) o += '-' + p.slice(6, 8); if (p.length > 8) o += '-' + p.slice(8, 10);
      e.target.value = o;
    }
    const er = $('#coErr'); if (er) er.textContent = '';
    e.target.classList && e.target.classList.remove('bad');
  }

  /* CDEK widget */
  function loadWidget() {
    return new Promise((res, rej) => {
      if (window.CDEKWidget) return res();
      const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@cdek-it/widget@3'; s.async = true;
      s.onload = () => window.CDEKWidget ? res() : rej(new Error('no widget')); s.onerror = () => rej(new Error('load'));
      document.head.appendChild(s); setTimeout(() => rej(new Error('timeout')), 9000);
    });
  }
  async function pick() {
    const wrap = $('#coMapWrap'), btn = $('#coPick');
    if (!wrap) return;
    btn.disabled = true; btn.textContent = T('LOADING MAP…');
    try {
      await loadWidget();
      const c = CD();
      wrap.hidden = false;
      if (!widget) {
        const units = snap.units, [l, w, h] = c.size || [40, 30, 10];
        widget = new window.CDEKWidget({
          from: c.from || 'Москва', root: 'coMap', apiKey: c.yandexKey, servicePath: c.servicePath,
          defaultLocation: c.defaultCity || 'Москва', canChoose: true, hideDeliveryOptions: { door: true },
          goods: [{ width: w, height: Math.min(100, h * Math.max(1, units)), length: l, weight: Math.max(1, Math.round((c.weightGrams || 700) * units / 1000)) }],
          lang: window.YV_LANG === 'ru' ? 'rus' : 'eng', currency: 'RUB',
          onChoose(type, tariff, addr) {
            addr = addr || {}; tariff = tariff || {};
            point = { city: addr.city || addr.city_code || '', address: addr.address || addr.name || '', code: addr.code || '',
              price: tariff.delivery_sum || tariff.deliverySum || '', days: tariff.period_min ? (tariff.period_min + (tariff.period_max && tariff.period_max !== tariff.period_min ? '–' + tariff.period_max : '') + ' d.') : '' };
            wrap.hidden = true; repaintPoint(); const er = $('#coErr'); if (er) er.textContent = '';
          }
        });
      }
      btn.textContent = T('CHOOSE ON THE MAP →'); btn.disabled = false;
      wrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      widgetFailed = true; wrap.hidden = true; btn.hidden = true; const m = $('#coMan'); m.hidden = false;
      const er = $('#coErr'); er.textContent = T('THE MAP IS NOT AVAILABLE — TYPE THE CITY AND PICK-UP POINT BY HAND.');
    }
  }

  /* submit */
  function validate() {
    const v = id => ($(id).value || '').trim();
    const bad = (id, msg) => { $(id).classList.add('bad'); $(id).focus(); return msg; };
    if (v('#coName').split(/\s+/).filter(Boolean).length < 2 || v('#coName').length < 5) return bad('#coName', 'ENTER YOUR FULL NAME (SURNAME AND NAME).');
    if (v('#coPhone').replace(/\D/g, '').length !== 11) return bad('#coPhone', 'ENTER A VALID PHONE NUMBER.');
    if (v('#coMail') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('#coMail'))) return bad('#coMail', 'THE E-MAIL LOOKS WRONG.');
    if (!$('#coMan').hidden) {
      if (v('#coCity').length < 2) return bad('#coCity', 'ENTER THE CITY.');
      if (v('#coAddr').length < 3) return bad('#coAddr', 'ENTER THE PICK-UP POINT ADDRESS OR CODE.');
    } else if (!point) return 'CHOOSE A CDEK PICK-UP POINT ON THE MAP.';
    if (!$('#coOk').checked) return 'PLEASE CONFIRM THE DATA PROCESSING CONSENT.';
    return '';
  }
  async function onSubmit(e) {
    if (!e.target.closest('#coForm')) return; e.preventDefault();
    if (sending || $('#coHp').value) return;
    const er = $('#coErr'), msg = validate(); if (msg) { er.textContent = T(msg); return; }
    const v = id => ($(id).value || '').trim();
    const pt = !$('#coMan').hidden ? { city: v('#coCity'), address: v('#coAddr'), code: '', manual: true } : point;
    const s = window.YVCart.snapshot();
    const order = {
      key, temp: tempNumber(), ts: new Date().toISOString(), lang: window.YV_LANG || 'en',
      name: v('#coName'), phone: v('#coPhone'), email: v('#coMail'), messenger: v('#coMsg'), comment: v('#coNote'),
      delivery: { service: 'CDEK', type: 'pickup', city: pt.city, address: pt.address, code: pt.code, price: pt.price || '', days: pt.days || '', manual: !!pt.manual },
      items: s.items.map(i => ({ name: i.name, size: i.size, qty: i.qty, price: i.price, id: i.id })),
      sub: s.sub, discount: s.off, promo: s.kind === 'promo' ? s.promoCode : '', total: s.total, units: s.units
    };
    sending = true; const btn = $('#coSend'); btn.disabled = true; btn.textContent = T('SENDING…'); er.textContent = '';
    try {
      let number = order.temp, demo = false;
      if (API()) {
        const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 20000);
        const r = await fetch(API(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(order), signal: ctl.signal, redirect: 'follow' });
        clearTimeout(t);
        const raw = await r.text(); let j = null;
        try { j = JSON.parse(raw); } catch (pe) { throw new Error('HTTP ' + r.status + ': answer is not JSON (' + raw.slice(0, 60).replace(/\s+/g, ' ') + ')'); }
        if (!j || !j.ok) throw new Error('script says: ' + ((j && j.error) || 'bad response'));
        number = j.order || number;
      } else demo = true;
      done(order, number, demo);
    } catch (err) {
      sending = false; btn.disabled = false; btn.textContent = T('SEND ORDER →');
      er.textContent = T('COULD NOT SEND THE ORDER. CHECK THE CONNECTION AND TRY AGAIN — YOUR DATA IS KEPT.') + ' [' + String((err && err.message) || err).slice(0, 140) + ']';
      try { console.error('order send failed', err); } catch (x) {}
    }
  }

  function plain(order, number) {
    const f = window.YVCart.fmt, d = order.delivery;
    return [`YŌKAI VEIL — ${T('ORDER')} ${number}`, '',
      ...order.items.map((i, n) => `${n + 1}. ${i.name} — ${T('size')} ${i.size} × ${i.qty} = ${f(i.price * i.qty)}`), '',
      `${T('TOTAL')}: ${f(order.total)}`, '',
      `${order.name}`, `${order.phone}`, `CDEK: ${d.city}, ${d.address}${d.code ? ' (' + d.code + ')' : ''}`].join('\n');
  }

  async function done(order, number, demo) {
    const txt = plain(order, number);
    try { const k = 'yv_orders', a = JSON.parse(localStorage.getItem(k) || '[]'); a.unshift({ n: number, t: Date.now(), total: order.total }); localStorage.setItem(k, JSON.stringify(a.slice(0, 10))); } catch (e) {}
    window.YVCart.clear();
    const S = window.SOCIAL || {};
    let copied = false;
    if (demo) { try { await navigator.clipboard.writeText(txt); copied = true; } catch (e) {} }
    const wa = (S.wa || 'https://wa.me/') + ((S.wa || '').includes('?') ? '&' : '?') + 'text=' + encodeURIComponent(T('Hello! My order') + ' ' + number);
    el.innerHTML = `<div class="co-bg" data-close></div>
      <div class="co-p co-done">
        <header class="co-h"><div><small>${demo ? '[ DEMO — NOT SENT ]' : '[ ORDER ACCEPTED ]'}</small><h2>THANK<br>YOU.</h2></div><button type="button" class="cdr-x" data-close>CLOSE ✕</button></header>
        <div class="co-body">
          <p class="co-lead">YOUR ORDER NUMBER</p>
          <div class="co-num" id="coNum">${esc(number)}</div>
          <button type="button" class="cbtn full alt" id="coCopy" data-n="${esc(number)}">COPY THE NUMBER</button>
          <p class="cdr-note">${demo ? 'The order system is not connected yet, so nothing was sent automatically. The order text is copied — paste it into the chat with us.' : 'We received your order and will contact you in a messenger or by phone to confirm it and agree on payment.'}</p>
          <div class="co-keep"><b>SAVE THIS NUMBER.</b> If anything goes wrong, write to support with it — we find the order in seconds.</div>
          <div class="co-links"><a class="cbtn full" href="${esc(S.tg || 'https://t.me/')}" target="_blank" rel="noopener" data-copy="${esc(T('Hello! My order') + ' ' + number)}">WRITE TO SUPPORT IN TELEGRAM</a>
          <a class="cbtn full alt" href="${esc(wa)}" target="_blank" rel="noopener">OR IN WHATSAPP</a></div>
          <button type="button" class="co-close2" data-close>BACK TO THE SITE</button>
        </div></div>`;
    if (demo) { const S2 = window.SOCIAL || {}; if (!copied) $('.co-keep').insertAdjacentHTML('afterend', `<pre class="co-pre">${esc(txt)}</pre>`); }
  }

  function onClick(e) {
    const t = e.target;
    if (t.closest('[data-close]')) return close();
    if (t.closest('#coPick') || t.closest('#coPick2')) { if (t.closest('#coPick2')) { point = null; const pk = $('#coPick'); pk.hidden = false; repaintPoint(); } return pick(); }
    const c = t.closest('#coCopy');
    if (c) { navigator.clipboard && navigator.clipboard.writeText(c.dataset.n).then(() => { c.textContent = T('COPIED ✓'); }, () => {}); return; }
    const a = t.closest('[data-copy]'); if (a && navigator.clipboard) navigator.clipboard.writeText(a.dataset.copy).catch(() => {});
  }

  window.YVCheckout = { open, close };
})();
