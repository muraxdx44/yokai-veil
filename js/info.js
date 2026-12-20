/* YŌKAI VEIL — info page. Edit REVIEWS and FAQ below.
   The reviews are SAMPLE texts — replace them with real ones before launch. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const REVIEWS = [
    { t: 'The jacket is heavier and stranger in person than in photos. Exactly what I wanted.', n: 'ALEXEY', c: 'MOSCOW', p: 'ONI JACKET' },
    { t: 'Shipped in two days, packed like a gift. Fit true to the size chart.', n: 'MARIA', c: 'SAINT PETERSBURG', p: 'CINDER DENIM' },
    { t: 'Zip hoodie survived a month of daily wear and looks better now. Sleeves are long, as promised.', n: 'DMITRY', c: 'KAZAN', p: 'ZIP HOODIE' },
    { t: 'Asked about size in Telegram, got an answer in ten minutes with measurements. Rare.', n: 'KSENIA', c: 'SARATOV', p: 'PARADE TEE' },
    { t: 'Exchange for another size was painless. The pieces are the real thing.', n: 'IVAN', c: 'EKATERINBURG', p: 'ASH PARKA' },
    { t: 'Wore it to a show, three strangers asked where it is from.', n: 'ANNA', c: 'MINSK', p: 'MONK COAT' }
  ];
  const FAQ = [
    ['How do I choose a size?', 'Open any piece in the shop: there is a size chart with measurements in cm. If you are between sizes, take the bigger one — the cut is loose by design. Still unsure? Send us your height and weight in a messenger.'],
    ['Are pieces restocked?', 'Usually not. Every drop is a small run, and sold-out pieces move to the Archive. Follow our channels to hear about the next one.'],
    ['Can I change or cancel an order?', 'Until it is handed to the courier — yes. Write to us in a messenger with your order number.'],
    ['How do I wash the pieces?', 'Care instructions are on each piece in the shop. In short: cold wash, inside out, no tumble dry, no bleach.'],
    ['Do you make custom pieces or collaborations?', 'Sometimes. Write to us in a messenger with a short description and references.'],
    ['Where do I find my order status?', 'We send the track number to the messenger you used when ordering.']
  ];

  /* chips → scroll */
  const chips = $('#inChips');
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const t = $('#' + b.dataset.t);
    window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 110, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  });
  const secs = ['delivery', 'returns', 'reviews', 'faq'].map(id => $('#' + id));
  addEventListener('scroll', () => {
    let cur = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    $$('.chip', chips).forEach((b, i) => b.classList.toggle('on', i === cur));
  }, { passive: true });

  /* reviews slider */
  const tr = $('#rvTrack'); let k = 0;
  tr.innerHTML = REVIEWS.map(r => `<article class="rvc"><q>${esc(r.t)}</q><footer><span>${esc(r.n)}<br>${esc(r.c)}</span><span>${esc(r.p)}</span></footer></article>`).join('');
  const upd = () => {
    const cards = $$(".rvc", tr), w = cards[0].offsetWidth + parseFloat(getComputedStyle(tr).columnGap || 20);
    const max = Math.max(0, Math.ceil((tr.scrollWidth - tr.parentElement.clientWidth) / w));
    k = Math.min(Math.max(k, 0), max);
    tr.style.transform = `translateX(${-k * w}px)`;
    $('#rvC').textContent = `${String(k + 1).padStart(2, '0')} / ${String(max + 1).padStart(2, '0')}`;
    return max;
  };
  $('#rvP').onclick = () => { k--; upd(); };
  $('#rvN').onclick = () => { const m = upd(); k = k >= m ? 0 : k + 1; upd(); };
  addEventListener('resize', upd); upd();

  /* faq */
  $('#faqList').innerHTML = FAQ.map(([q, a]) => `<div class="faq-i"><button class="faq-q" type="button" aria-expanded="false">${esc(q)}<i>+</i></button><div class="faq-a"><div><p>${esc(a)}</p></div></div></div>`).join('');
  $('#faqList').addEventListener('click', e => {
    const b = e.target.closest('.faq-q'); if (!b) return;
    const it = b.parentElement, o = it.classList.toggle('open'); b.setAttribute('aria-expanded', o);
  });
})();
