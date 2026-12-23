/* YŌKAI VEIL — EN/RU switcher. Page loads in EN, then is translated in place. Choice saved in localStorage (yv_lang). */
(function () {
  let lang = 'en';
  try { lang = localStorage.getItem('yv_lang') === 'ru' ? 'ru' : 'en'; } catch (e) {}
  window.YV_LANG = lang;
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const RU = () => window.RU || {};
  const RX = (window.RU_RX || []).map(r => [new RegExp(r[0]), r[1]]);
  const G = { M: 'М', W: 'Ж' };
  const cache = new Map();

  function tr(str) {
    if (lang !== 'ru' || !str) return str;
    const lead = str.match(/^\s*/)[0], trail = str.match(/\s*$/)[0];
    const k = norm(str); if (!k) return str;
    let r = cache.get(k);
    if (r === undefined) { r = one(k); cache.set(k, r); }
    return r === k ? str : lead + r + trail;
  }
  function one(k) {
    const d = RU();
    if (d[k] != null) return d[k];
    for (const [re, rep] of RX) {
      const m = k.match(re); if (!m) continue;
      return rep.replace(/\{T:(\d)\}/g, (_, i) => one(m[i])).replace(/\{G:(\d)\}/g, (_, i) => G[m[i]] || m[i]).replace(/\$(\d)/g, (_, i) => m[i]);
    }
    for (const sep of [' — ', ' / ', ' · ', ': ', ', ']) {
      if (k.includes(sep)) {
        const parts = k.split(sep), out = parts.map(p => one(p));
        if (out.some((o, i) => o !== parts[i])) return out.join(sep);
      }
    }
    return k;
  }
  window.YVT = tr;

  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  function walk(root) {
    if (lang !== 'ru' || !root) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1) return;
    if (/^(SCRIPT|STYLE|CANVAS)$/.test(root.tagName)) return;
    attrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ALL, { acceptNode: n => n.nodeType === 3 || (n.nodeType === 1 && !/^(SCRIPT|STYLE|CANVAS)$/.test(n.tagName)) ? 1 : 3 });
    let n; while ((n = w.nextNode())) n.nodeType === 3 ? fixText(n) : attrs(n);
  }
  function fixText(n) {
    if (!n.nodeValue.trim()) return;
    const p = n.parentNode; if (p && /^(SCRIPT|STYLE)$/.test(p.tagName)) return;
    const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v;
  }
  function attrs(el) {
    for (const a of ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (v) { const t = tr(v); if (t !== v) el.setAttribute(a, t); } }
  }

  function buildToggle() {
    const mk = cls => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lang ' + cls; b.setAttribute('aria-label', 'Language');
      b.innerHTML = `<span class="${lang === 'en' ? 'on' : ''}" data-l="en">EN</span><i>/</i><span class="${lang === 'ru' ? 'on' : ''}" data-l="ru">RU</span>`;
      b.addEventListener('click', e => {
        const to = lang === 'en' ? 'ru' : 'en';
        try { localStorage.setItem('yv_lang', to); } catch (x) {}
        location.reload();
      });
      return b;
    };
    const navr = document.querySelector('.navr'), menu = document.querySelector('.menu');
    if (navr) navr.insertBefore(mk('lang-d'), navr.firstChild);
    if (menu) menu.appendChild(mk('lang-m'));
  }

  function start() {
    document.documentElement.lang = lang;
    buildToggle();
    if (lang !== 'ru') return;
    document.title = tr(document.title);
    walk(document.body);
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'characterData') fixText(m.target);
        else if (m.type === 'attributes') attrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
