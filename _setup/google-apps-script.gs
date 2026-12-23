/**
 * YŌKAI VEIL — приём заказов: Telegram + Google Таблица.
 * Вставьте этот код в Google Apps Script (инструкция — SETUP-RU.md).
 * Секреты (токен бота, chat id) хранятся в «Свойствах скрипта», НЕ в коде сайта.
 */
const SHEET_NAME = 'Orders';
const HEAD = ['Номер заказа', 'Дата', 'Статус', 'ФИО', 'Телефон', 'E-mail', 'Мессенджер', 'Город', 'Пункт СДЭК', 'Код ПВЗ',
              'Доставка (₽)', 'Состав заказа', 'Сумма товаров', 'Скидка', 'Промокод', 'ИТОГО', 'Комментарий', 'Язык', 'key'];
const ALPHA = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const o = JSON.parse(e.postData.contents);
    const err = validate_(o);
    if (err) return json_({ ok: false, error: err });

    const sh = sheet_();
    const keys = lastColumn_(sh, HEAD.length);          // колонка key — защита от двойной отправки
    const dup = keys.indexOf(String(o.key));
    if (dup !== -1) return json_({ ok: true, order: sh.getRange(dup + 2, 1).getValue(), repeat: true });

    const number = uniqueNumber_(sh);
    const d = o.delivery || {};
    const items = (o.items || []).map(function (i, n) { return (n + 1) + '. ' + i.name + ' — ' + i.size + ' × ' + i.qty + ' = ' + (i.price * i.qty) + ' ₽'; }).join('\n');
    sh.appendRow([number, new Date(), 'НОВЫЙ', o.name, "'" + o.phone, o.email || '', o.messenger || '', d.city || '', d.address || '', d.code || '',
                  d.price || '', items, o.sub, o.discount || 0, o.promo || '', o.total, o.comment || '', o.lang || '', String(o.key)]);
    notify_(number, o, items);
    return json_({ ok: true, order: number });
  } catch (x) {
    return json_({ ok: false, error: String(x) });
  } finally {
    try { lock.releaseLock(); } catch (z) {}
  }
}

function doGet() { return json_({ ok: true, service: 'yokai-veil-orders' }); }

function validate_(o) {
  if (!o || typeof o !== 'object') return 'bad request';
  if (!o.key || !o.name || String(o.name).length < 4 || String(o.name).length > 120) return 'bad name';
  if (!/^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/.test(String(o.phone || ''))) return 'bad phone';
  if (!o.items || !o.items.length || o.items.length > 60) return 'bad items';
  if (!o.delivery || !o.delivery.city || !o.delivery.address) return 'bad delivery';
  if (!(Number(o.total) > 0)) return 'bad total';
  return '';
}

function uniqueNumber_(sh) {
  const used = {}; lastColumn_(sh, 1).forEach(function (v) { used[v] = 1; });
  const t = new Date(), p = function (n) { return ('0' + n).slice(-2); };
  const day = String(t.getFullYear()).slice(2) + p(t.getMonth() + 1) + p(t.getDate());
  for (var tries = 0; tries < 50; tries++) {
    var r = ''; for (var i = 0; i < 4; i++) r += ALPHA.charAt(Math.floor(Math.random() * ALPHA.length));
    var n = 'YV-' + day + '-' + r;
    if (!used[n]) return n;
  }
  return 'YV-' + day + '-' + Date.now().toString(36).toUpperCase();
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.appendRow(HEAD); sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold'); }
  return sh;
}
function lastColumn_(sh, col) {
  const n = sh.getLastRow() - 1; if (n < 1) return [];
  return sh.getRange(2, col, n, 1).getValues().map(function (r) { return String(r[0]); });
}
function esc_(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function notify_(number, o, items) {
  const p = PropertiesService.getScriptProperties();
  const token = p.getProperty('TG_TOKEN'), chat = p.getProperty('TG_CHAT_ID');
  if (!token || !chat) return;
  const d = o.delivery || {};
  const text =
    '🛒 <b>Новый заказ ' + esc_(number) + '</b>\n\n' +
    '<b>' + esc_(o.name) + '</b>\n' + esc_(o.phone) + (o.email ? '\n' + esc_(o.email) : '') + (o.messenger ? '\nСвязь: ' + esc_(o.messenger) : '') + '\n\n' +
    '📦 СДЭК, пункт выдачи:\n' + esc_(d.city) + ', ' + esc_(d.address) + (d.code ? ' (' + esc_(d.code) + ')' : '') +
    (d.price ? '\nДоставка по СДЭК: ' + esc_(d.price) + ' ₽' : '') + '\n\n' +
    esc_(items) + '\n\n' +
    (o.discount ? 'Скидка: −' + o.discount + ' ₽' + (o.promo ? ' (промокод ' + esc_(o.promo) + ')' : '') + '\n' : '') +
    '<b>ИТОГО: ' + o.total + ' ₽</b> (без доставки)' +
    (o.comment ? '\n\n💬 ' + esc_(o.comment) : '');
  UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({ chat_id: chat, text: text, parse_mode: 'HTML', disable_web_page_preview: true })
  });
}

function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }

/** Запустите вручную один раз после настройки — придёт тестовое сообщение в Telegram и разрешатся права. */
function testTelegram() {
  notify_('YV-TEST-0000', { name: 'Тест Тестович', phone: '+7 (900) 000-00-00', delivery: { city: 'Москва', address: 'Тестовый ПВЗ' }, total: 1000 }, '1. TEST — M × 1 = 1000 ₽');
}
