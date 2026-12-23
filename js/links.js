/* YŌKAI VEIL — site settings: contact links + next drop date. Change them HERE, they update on every page.
   Right now they open the messenger's home page (no account yet). Examples:
   telegram:  'https://t.me/your_username'     instagram: 'https://instagram.com/your_username'
   whatsapp:  'https://wa.me/79001234567'      vk:        'https://vk.com/your_page'      */
window.SOCIAL = {
  tg: 'https://t.me/',
  ig: 'https://instagram.com/',
  wa: 'https://wa.me/',
  vk: 'https://vk.com/'
};
/* NEXT DROP — the countdown on the home page. date: ISO with time zone (this one is Moscow time).
   After the date passes the block turns into "LIVE NOW". title/note are free text. */
window.NEXT_DROP = { title: 'DROP 02', date: '2027-01-30T20:00:00+03:00', note: 'Heavier. Darker. Fewer pieces.' };
/* ORDERS — where the checkout form sends orders (see _setup/SETUP-RU.md).
   api:   the Google Apps Script "Web app" URL that receives orders (Telegram + Google Sheet). Empty = demo mode:
          the order text is copied and Telegram opens instead.
   CDEK:  yandexKey = free Yandex Maps JS API key; servicePath = URL of the CDEK widget service (service.php);
          both empty = the customer types the pick-up point by hand.  from = your shipping city. */
window.ORDER_API = 'https://script.google.com/macros/s/AKfycbxt2MxvrmgXolGXoNRQuvW32Hkmyyj8mJ95syseJed6GJKguH5lFdSAFrYdhp4aIlA9/exec';
window.CDEK = { yandexKey: '', servicePath: '', from: 'Москва', defaultCity: 'Москва', weightGrams: 700, size: [40, 30, 10] };
document.querySelectorAll('[data-soc]').forEach(a => {
  const u = window.SOCIAL[a.dataset.soc]; if (u) a.href = u;
  a.target = '_blank'; a.rel = 'noopener';
});
