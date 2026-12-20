/* YŌKAI VEIL — flickering / distorting wordmark (same behaviour as the end of the intro video) */
(() => {
  'use strict';
  const gc = document.getElementById('fWord');
  if (!gc) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gx = gc.getContext('2d');
  const gimg = new Image();
  let white = null, GW = 0, GH = 0, gReady = false, gVisible = false;
  const R = (a, b) => a + Math.random() * (b - a);
  let gMode = 'calm', gUntil = 0, gSlices = [], gA = 1, gSy = 1, gDx = 0, gSeen = 0;

  gimg.onload = () => {
    white = document.createElement('canvas'); white.width = gimg.naturalWidth; white.height = gimg.naturalHeight;
    const w = white.getContext('2d'); w.drawImage(gimg, 0, 0); w.globalCompositeOperation = 'source-in'; w.fillStyle = '#fff'; w.fillRect(0, 0, white.width, white.height);
    gReady = true; size();
  };
  gimg.src = 'assets/logo-word.png';

  function size() {
    const dpr = Math.min(2, devicePixelRatio || 1), r = gc.getBoundingClientRect();
    GW = gc.width = Math.round(r.width * dpr); GH = gc.height = Math.round(r.height * dpr);
    gc._d = 0;
  }
  addEventListener('resize', size);
  new IntersectionObserver(es => es.forEach(e => { gVisible = e.isIntersecting; if (gVisible && !gSeen) gSeen = performance.now(); }), { threshold: .1 }).observe(gc);

  function pick(ts) {
    const young = ts - gSeen < 1100;                         // violent flicker-in when it first appears
    const r = Math.random();
    if (young) { gMode = r < .4 ? 'squash' : r < .7 ? 'tear' : r < .85 ? 'dim' : 'ghost'; gUntil = ts + R(40, 110); }
    else if (r < .38) { gMode = 'calm'; gUntil = ts + R(350, 1200); }
    else if (r < .60) { gMode = 'squash'; gUntil = ts + R(90, 220); }
    else if (r < .80) { gMode = 'tear'; gUntil = ts + R(100, 240); }
    else if (r < .92) { gMode = 'ghost'; gUntil = ts + R(100, 260); }
    else { gMode = 'dim'; gUntil = ts + R(60, 150); }
    gSy = R(.18, .6); gA = R(.25, .65); gDx = R(-.025, .025) * GW;
    gSlices = []; let y = 0;
    while (y < GH) { const h = R(.06, .3) * GH; gSlices.push([y, Math.min(h, GH - y), Math.random() < .6 ? R(-.06, .06) * GW : 0]); y += h; }
  }

  function frame(ts) {
    requestAnimationFrame(frame);
    if (!gReady || !gVisible || !GW) return;
    const dw = GW, dh = GW * white.height / white.width, y0 = (GH - dh) / 2;
    if (reduce) { if (!gc._d) { gc._d = 1; gx.clearRect(0, 0, GW, GH); gx.drawImage(white, 0, y0, dw, dh); } return; }
    if (ts > gUntil) pick(ts);
    gx.clearRect(0, 0, GW, GH);
    gx.globalAlpha = 1;
    if (gMode === 'calm') {
      gx.globalAlpha = Math.random() < .06 ? .8 : 1;
      gx.drawImage(white, Math.random() < .05 ? R(-3, 3) : 0, y0, dw, dh);
    } else if (gMode === 'squash') {                         // sudden vertical squash
      const h = dh * gSy; gx.drawImage(white, gDx, (GH - h) / 2, dw, h);
      gx.globalAlpha = .25; gx.drawImage(white, -gDx * .6, y0, dw, dh);
    } else if (gMode === 'tear') {                           // horizontal slices slide sideways
      const sh = white.height / dh;
      for (const [sy, h, dx] of gSlices) {
        const srcY = Math.max(0, (sy - y0) * sh), srcH = h * sh;
        if (srcY >= white.height || srcY + srcH <= 0) continue;
        gx.drawImage(white, 0, srcY, white.width, Math.min(srcH, white.height - srcY), dx, sy, dw, Math.min(h, dh - (sy - y0)));
      }
      gx.globalAlpha = .35; gx.fillStyle = '#fff'; gx.fillRect(0, R(0, GH), GW, Math.max(1, GH * .008));
    } else if (gMode === 'ghost') {                          // doubled image
      gx.globalAlpha = .9; gx.drawImage(white, 0, y0, dw, dh);
      gx.globalAlpha = .4; gx.drawImage(white, gDx * 1.4, y0 + R(-6, 6), dw, dh);
      gx.globalAlpha = .22; const h = dh * .5; gx.drawImage(white, -gDx, (GH - h) / 2, dw, h);
    } else {                                                 // dim flicker
      gx.globalAlpha = gA; gx.drawImage(white, gDx * .3, y0, dw, dh);
    }
    gx.globalAlpha = 1;
  }
  requestAnimationFrame(frame);
})();
