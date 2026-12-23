/* YŌKAI VEIL — next drop countdown (home). Settings: window.NEXT_DROP in js/links.js */
(() => {
  'use strict';
  const D = window.NEXT_DROP, root = document.getElementById('nextdrop');
  if (!D || !root) return;
  const $ = s => root.querySelector(s), pad = n => String(n).padStart(2, '0');
  const end = new Date(D.date).getTime();
  $('#ndTitle').textContent = D.title || 'NEXT DROP';
  $('#ndNote').textContent = D.note || '';
  const dt = new Date(end);
  $('#ndDate').textContent = isNaN(end) ? '' : dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase() + ' · ' + dt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const els = { d: $('[data-u=d]'), h: $('[data-u=h]'), m: $('[data-u=m]'), s: $('[data-u=s]') };
  function tick() {
    let ms = end - Date.now();
    if (isNaN(ms) || ms <= 0) {
      root.classList.add('live'); $('#ndTitle').textContent = (D.title || 'DROP') + ' — LIVE';
      $('#ndNotify').hidden = true; $('#ndLive').hidden = false; $('#ndNote').textContent = 'The veil is open.';
      Object.values(els).forEach(e => e.textContent = '00'); return false;
    }
    const s = Math.floor(ms / 1000);
    const v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    for (const k in v) { const t = pad(v[k]); if (els[k].textContent !== t) { els[k].textContent = t; if (k === 's') { els[k].classList.remove('tk'); void els[k].offsetWidth; els[k].classList.add('tk'); } } }
    return true;
  }
  if (tick()) setInterval(tick, 1000);
  $('#ndNotify').addEventListener('click', async e => {
    const txt = `YŌKAI VEIL — notify me about ${D.title || 'the next drop'}`;
    try { await navigator.clipboard.writeText(txt); } catch (x) {}
    window.open((window.SOCIAL && window.SOCIAL.tg) || 'https://t.me/', '_blank', 'noopener');
    e.target.textContent = 'COPIED — PASTE IT IN THE CHAT'; setTimeout(() => { e.target.textContent = 'NOTIFY ME'; }, 3500);
  });
})();
