/* YŌKAI VEIL — contact links. Change them HERE, they update on every page.
   Right now they open the messenger's home page (no account yet). Examples:
   telegram:  'https://t.me/your_username'     instagram: 'https://instagram.com/your_username'
   whatsapp:  'https://wa.me/79001234567'      vk:        'https://vk.com/your_page'      */
window.SOCIAL = {
  tg: 'https://t.me/',
  ig: 'https://instagram.com/',
  wa: 'https://wa.me/',
  vk: 'https://vk.com/'
};
document.querySelectorAll('[data-soc]').forEach(a => {
  const u = window.SOCIAL[a.dataset.soc]; if (u) a.href = u;
  a.target = '_blank'; a.rel = 'noopener';
});
