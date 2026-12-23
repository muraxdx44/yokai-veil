/* YŌKAI VEIL — main.js (no dependencies) */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ───────── INTRO ───────── */
  const root = document.documentElement;
  const intro = $('#intro'), vid = $('#introVideo');
  let introDone = false;

  function finishIntro() {
    if (introDone) return; introDone = true;
    document.body.classList.add('ready');
    if (intro) { intro.classList.add('out'); setTimeout(() => intro.remove(), 1400); }
    setTimeout(() => { root.classList.remove('locked'); window.scrollTo(0, 0); if (window.__metrics) window.__metrics(); }, 900);
  }

  if (intro && !reduce) {
    root.classList.add('locked');
    vid.addEventListener('ended', finishIntro);
    vid.addEventListener('error', finishIntro);
    const p = vid.play();
    if (p && p.catch) p.catch(() => { vid.muted = true; vid.play().catch(finishIntro); });
    setTimeout(finishIntro, 12000);                       // safety net
    $('#skip').addEventListener('click', finishIntro);
  } else {
    if (intro) intro.remove();
    document.body.classList.add('ready');
  }

  /* ───────── NAV / CURSOR / MISC ───────── */
  const burger = $('#burger'), menu = $('#menu');
  if (burger) burger.addEventListener('click', () => { burger.classList.toggle('x'); const o = menu.classList.toggle('open'); const bl = $('b', burger); if (bl) bl.textContent = o ? 'CLOSE' : 'MENU'; document.body.classList.toggle('menu-open', o); document.documentElement.style.overflow = o ? 'hidden' : ''; });
  try { const n = +localStorage.getItem('yv_cart') || 0; $$('.cart').forEach(c => { c.textContent = `CART(${n})`; }); } catch (e) {}
  const here = location.pathname.split('/').pop() || 'index.html';
  $$('.menu a').forEach(a => { if (a.getAttribute('href') === here) a.classList.add('on'); });

  const cur = $('.cur');
  if (cur && matchMedia('(hover:hover)').matches) {
    document.body.classList.add('has-cur');
    cur.innerHTML = '<img src="assets/cursor-cross.png" alt="">';
    const ci = $('img', cur);
    let cx = 0, cy = 0, tx = 0, ty = 0, first = true, swing = 0;
    addEventListener('mousemove', e => {
      tx = e.clientX; ty = e.clientY;
      if (first) { cx = tx; cy = ty; first = false; }
      cur.classList.add('show');
    });
    document.documentElement.addEventListener('mouseleave', () => cur.classList.remove('show'));
    addEventListener('mousedown', () => cur.classList.add('down'));
    addEventListener('mouseup', () => cur.classList.remove('down'));
    (function loop() {
      const px = cx; cx += (tx - cx) * .32; cy += (ty - cy) * .32;
      swing += ((cx - px) * 1.6 - swing) * .2;                    // the cross swings with the movement
      cur.style.transform = `translate(${cx}px,${cy}px)`;
      ci.style.rotate = Math.max(-35, Math.min(35, swing)) + 'deg';
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseover', e => cur.classList.toggle('big', !!e.target.closest('a,button,[data-flip],.pcard,.piece,.ar-row,.faq-q')));
  }

  $$('[data-scroll]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); const t = $(a.getAttribute('href')); if (t) scrollTo({ top: t.offsetTop, behavior: 'smooth' });
  }));
  $$('[data-top]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); }));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));

  /* ───────── SCROLL ENGINE ───────── */
  const hero = $('#hero');
  if (!hero) return;                                       // stub pages stop here

  const heroStick = $('#heroStick'), hSym = $('#hSym'), hWord = $('#hWord'), hTag = $('#hTag');
  const about = $('#about'), manifesto = $('#manifesto');
  const mq = $('#mqIn'), models = $('#models');
  const drop = $('#drop');
  const cam = $('#cam'), pcs = $$('.pc'), bws = $$('.bw'), bgword = $('.bgword');
  const cardSets = $$('.cards');
  const ret = $('#ret'), retTxt = $('#retTxt');
  const veil = $('#veil');
  const scrim = $('#scrim'), bar = $('#bar'), cnt = $('#cnt');
  const arch = $('#archive'), track = $('#track'), plates = $$('.plate');
  const foot = $('#foot');

  // manifesto → words
  manifesto.innerHTML = (window.YVT||(x=>x))(manifesto.textContent.trim().replace(/\s+/g,' ')).split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  const words = $$('.w', manifesto);

  // models strip → clone set so the loop is seamless
  const set0 = mq.firstElementChild;
  for (let i = 0; i < 2; i++) { const c = set0.cloneNode(true); c.setAttribute('aria-hidden', 'true'); mq.appendChild(c); }

  /* pieces: camera keyframes (fx, fy = point on the image 0..1, s = zoom) */
  const PIECES = [
    { kf: [{ fx: .5, fy: .5, s: 1 }, { fx: .40, fy: .20, s: 2.1 }, { fx: .64, fy: .50, s: 2.2 }, { fx: .36, fy: .83, s: 2.2 }] },
    { kf: [{ fx: .5, fy: .5, s: 1 }, { fx: .62, fy: .26, s: 1.65 }, { fx: .32, fy: .47, s: 1.65 }, { fx: .45, fy: .90, s: 1.65 }] }
  ];
  // timeline (local 0..1 per piece)
  const SEG = [[.14, .22, 0, 1], [.34, .42, 1, 2], [.54, .62, 2, 3], [.74, .82, 3, 0]];
  const cardAt = t => (t > .09 && t < .20) ? 0 : (t >= .22 && t < .37) ? 1 : (t >= .42 && t < .57) ? 2 : (t >= .62 && t < .77) ? 3 : (t >= .80 && t < .90) ? 0 : -1;

  let vw = innerWidth, vh = innerHeight, S = {};
  function metrics() {
    vw = innerWidth; vh = innerHeight;
    const m = el => { const r = el.getBoundingClientRect(); return { top: r.top + scrollY, len: Math.max(1, el.offsetHeight - vh) }; };
    S = { hero: m(hero), about: m(about), drop: m(drop), arch: m(arch), foot: m(foot), models: m(models) };
    S.trackW = track.scrollWidth;
  }
  window.__metrics = metrics;
  addEventListener('resize', metrics);
  addEventListener('load', metrics);
  metrics();

  let target = scrollY, now = scrollY, vel = 0;
  addEventListener('scroll', () => { target = scrollY; }, { passive: true });
  const prog = s => clamp((now - s.top) / s.len);
  const hex = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t)))})`;


  let lastWord = -1, lastCard = [-2, -2], lastActive = -1;

  function frame(ts) {
    const tm = ts / 1000;
    const prev = now;
    now += (target - now) * (reduce ? 1 : .11);
    if (Math.abs(target - now) < .05) now = target;
    vel = now - prev;

    /* HERO: light → dark, everything stays upright and readable */
    {
      const p = prog(S.hero), q = smooth(.15, .85, p);
      heroStick.style.background = hex([233, 233, 231], [12, 12, 12], q);
      heroStick.style.color = q > .5 ? '#fff' : '#000';
      hWord.style.filter = `invert(${q})`;
      hSym.style.filter = `invert(${q})`;
      hWord.style.transform = `translate(-50%,-50%) translateY(${-p * 10}vh)`;
      hSym.style.transform = `translate(-50%,-50%) translateY(${-p * 22}vh)`;
      hTag.style.color = q > .5 ? '#fff' : '#000';
      hTag.style.marginTop = `${-p * 12}vh`;
      const fade = 1 - smooth(.65, 1, p);
      hSym.style.opacity = document.body.classList.contains('ready') ? fade : 0;
    }

    /* ABOUT: words light up one by one */
    {
      const p = prog(S.about), n = words.length, k = clamp((p - .08) / .72) * (n + 4);
      if (Math.floor(k) !== lastWord) {
        lastWord = Math.floor(k);
        words.forEach((w, i) => { w.style.opacity = (.14 + clamp((k - i) / 3) * .86).toFixed(3); });
      }
    }

    /* MODELS strip drifts with scroll, leans into the scroll speed */
    {
      const w = set0.offsetWidth || 1;
      const x = -((now * .6 + tm * 28) % w);
      mq.style.transform = `translate3d(${x}px,0,0) skewX(${clamp(-vel * .18, -8, 8)}deg)`;
    }

    /* DROP: veil tears open → camera scans the details → veil closes */
    {
      const g = prog(S.drop);
      const inRange = now > S.drop.top - vh && now < S.drop.top + S.drop.len + vh;
      if (inRange) {
        const active = g < .5 ? 0 : 1;
        const t = active === 0 ? g * 2 : g * 2 - 1;
        const P = PIECES[active];

        if (active !== lastActive) {
          lastActive = active;
          pcs.forEach((p, k) => p.classList.toggle('on', k === active));
          bws.forEach((b, k) => b.classList.toggle('on', k === active));
          cardSets.forEach((c, k) => c.classList.toggle('act', k === active));
          cnt.textContent = `0${active + 1} / 02`;
        }

        // plain fade through black between pieces
        const open = smooth(.03, .15, t) - smooth(.86, .97, t);
        veil.style.opacity = (1 - open).toFixed(3);

        // camera
        let a = P.kf[0], b = P.kf[0], k = 0;
        for (const [t0, t1, i, j] of SEG) if (t >= t0) { k = smooth(t0, t1, t); a = P.kf[i]; b = P.kf[j]; }
        const fx = mix(a.fx, b.fx, k), fy = mix(a.fy, b.fy, k);
        let s = mix(a.s, b.s, k);
        const zf = clamp((s - 1) / .8);
        const el = pcs[active];
        const W = el.offsetWidth, H = el.offsetHeight;
        const wide = vw > 760;
        const tgx = wide ? vw * .67 : vw * .5, tgy = wide ? vh * .5 : vh * .40;
        const px = (tgx - vw / 2) * zf, py = (tgy - vh / 2) * zf;
        const opening = 1 + (1 - smooth(.03, .17, t)) * .22;      // slow push-out while the veil opens
        s *= opening;
        const ox = (fx - .5) * W, oy = (fy - .5) * H;
        const tx = px - s * ox, ty = py - s * oy;
        cam.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
        el.style.filter = `drop-shadow(0 30px 40px rgba(0,0,0,.6)) brightness(${(.55 + .45 * smooth(.03, .15, t)).toFixed(3)})`;

        // reticle
        ret.style.left = `${vw / 2 + px}px`; ret.style.top = `${vh / 2 + py}px`;
        ret.style.opacity = clamp((zf - .5) * 2) * (1 - smooth(.74, .8, t));
        ret.style.transform = `scale(${1.25 - .25 * clamp((zf - .5) * 2)})`;
        retTxt.textContent = `X ${fx.toFixed(2)} / Y ${fy.toFixed(2)}`;

        // background word follows the camera, slightly slower
        bgword.style.transform = `translate3d(${(tx * .12).toFixed(1)}px,${(ty * .12).toFixed(1)}px,0) scale(${(1 + (s - 1) * .05).toFixed(4)})`;

        // text cards
        const ci = cardAt(t);
        if (ci !== lastCard[active] || true) {
          lastCard[active] = ci;
          [...cardSets[active].children].forEach((c, n) => c.classList.toggle('on', n === ci));
        }
        scrim.style.opacity = clamp((zf - .3) * 1.5);
        bar.style.transform = `scaleX(${g})`;
      }
    }

    /* ARCHIVE: tilted plates slide past */
    {
      const p = prog(S.arch), e2 = smooth(0, 1, p);
      const dist = Math.max(0, S.trackW - vw * .72);
      track.style.transform = `translate3d(${-dist * e2}px,0,0) rotateY(${mix(-20, -8, e2)}deg) rotateX(${mix(7, 2, e2)}deg) rotateZ(-3deg)`;
      plates.forEach(pl => { const d = parseFloat(pl.dataset.d); pl.style.transform = `translate3d(0,${(p - .5) * d * -vh * 1.6}px,${d * 220}px)`; });
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
