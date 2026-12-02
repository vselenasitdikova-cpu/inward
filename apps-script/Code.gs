/**
 * INWARD · связь приложения с Google-таблицей.
 *
 * Как установить (один раз, ~5 минут):
 * 1. Открой таблицу «INWARD — второй мозг» → Расширения → Apps Script.
 * 2. Удали всё в файле Code.gs и вставь этот код целиком. Нажми «Сохранить» (дискета).
 * 3. Справа сверху «Начать развёртывание» → «Новое развёртывание».
 *    Тип (шестерёнка) → «Веб-приложение».
 *    Запуск от имени: «Я». Кто имеет доступ: «Все».
 * 4. «Начать развёртывание» → разреши доступ к своему аккаунту (Дополнительно → перейти к проекту).
 * 5. Скопируй «URL веб-приложения» (https://script.google.com/macros/s/…/exec)
 *    и вставь его в приложении INWARD: вкладка «Дневник» → «Связь с Google-таблицей».
 *
 * Защита: первое устройство, которое подключится, задаёт секретный ключ.
 * Без ключа данные не читаются и не пишутся. Ключ переносится на другие устройства кодом INWARD-….
 */

var STATE_SHEET = '_state';
var MSG_SHEET = 'Claude';

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (!checkKey_(p.key)) return out_({ ok: false, err: 'неверный ключ' });
  if (p.mode === 'today') return todayBrief_();
  var st = readState_();
  return out_({ ok: true, at: st.at, state: st.json, msgs: readMsgs_() });
}

function doPost(e) {
  var b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, err: 'плохой запрос' }); }
  if (!checkKey_(b.key)) return out_({ ok: false, err: 'неверный ключ' });
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var cur = readState_();
    if (b.state && (!cur.at || (b.at || 0) >= cur.at)) {
      writeState_(b.state, b.at || Date.now());
      if (b.tables) for (var name in b.tables) writeTable_(name, b.tables[name]);
    }
    return out_({ ok: true, at: Math.max(cur.at || 0, b.at || 0) });
  } finally { lock.releaseLock(); }
}

/* Первый ключ запоминается. Сбросить: Настройки проекта → Свойства скрипта → удалить KEY. */
function checkKey_(key) {
  if (!key) return false;
  var props = PropertiesService.getScriptProperties(), saved = props.getProperty('KEY');
  if (!saved) { props.setProperty('KEY', key); return true; }
  return saved === key;
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function sheet_(name) {
  var ss = SpreadsheetApp.getActive(), sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  return sh;
}

/* Полное состояние игры хранится JSON-ом по кускам в скрытом листе _state. */
function readState_() {
  var sh = sheet_(STATE_SHEET), n = sh.getLastRow();
  if (n < 1) return { at: 0, json: null };
  var v = sh.getRange(1, 1, n, 2).getValues(), at = +v[0][1] || 0, json = '';
  for (var i = 0; i < v.length; i++) json += v[i][0];
  return { at: at, json: json || null };
}
function writeState_(json, at) {
  var sh = sheet_(STATE_SHEET), size = 45000, rows = [];
  for (var i = 0; i < json.length; i += size) rows.push([json.slice(i, i + size), i === 0 ? at : '']);
  sh.clear();
  sh.getRange(1, 1, rows.length, 2).setNumberFormat('@').setValues(rows);
  if (!sh.isSheetHidden()) sh.hideSheet();
}

/* Читаемые листы: Сводка, Дни, Итоги, Задачи, Материалы, Награды, Дневник. */
function writeTable_(name, rows) {
  if (!rows || !rows.length || name === STATE_SHEET || name === MSG_SHEET) return;
  var sh = sheet_(name), w = 0;
  rows.forEach(function (r) { if (r.length > w) w = r.length; });
  rows = rows.map(function (r) { while (r.length < w) r.push(''); return r.map(function (c) { return c == null ? '' : String(c); }); });
  sh.clearContents();
  sh.getRange(1, 1, rows.length, w).setNumberFormat('@').setValues(rows);
  sh.getRange(1, 1, 1, w).setFontWeight('bold');
  sh.setFrozenRows(1);
}

/* Лист «Claude»: сюда Claude пишет сообщения, приложение показывает их на вкладке «Сегодня».
   Колонки: Дата | Сообщение | id (id можно не заполнять). */
function readMsgs_() {
  var sh = sheet_(MSG_SHEET), n = sh.getLastRow();
  if (n < 2) return [];
  var v = sh.getRange(2, 1, n - 1, 3).getDisplayValues(), res = [];
  v.forEach(function (r, i) { if (r[1]) res.push({ date: r[0], text: r[1], id: r[2] || ('row' + (i + 2) + '-' + r[0]) }); });
  return res.slice(-10);
}

/* Короткая сводка на сегодня — для виджета на iPhone. */
function todayBrief_() {
  var sh = SpreadsheetApp.getActive().getSheetByName('Сводка');
  var o = { ok: true };
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues().forEach(function (r) { o[r[0]] = r[1]; });
  return out_(o);
}
