/**
 * Pozvánka na oslavu – ukládání odpovědí do této Google tabulky.
 *
 * Skript umí řádky jen PŘIDÁVAT. Přes web nikdo odpovědi nepřečte –
 * vidí je jen majitel tabulky. Postup zapojení je v NAVOD.md.
 *
 * Následující řádek omezí oprávnění skriptu jen na tuto jednu tabulku:
 * @OnlyCurrentDoc
 */

const SHEET_NAME = 'Odpovědi';
const HEADERS = ['Čas', 'Jméno', 'Pátek 8. 1.', 'Sobota 9. 1.', 'Nemůže ani jeden', 'S doprovodem', 'Osob', 'Dárek', 'Vzkaz'];

function doPost(e) {
  const p = (e && e.parameter) || {};

  // Past na roboty: člověk skryté pole „website“ nevyplní.
  if (p.website) return json_({ ok: true });

  const jmeno = clean_(p.jmeno, 100);
  if (!jmeno) return json_({ ok: false, error: 'Chybí jméno.' });

  const nemuze = yesNo_(p.nemuze) === 'ano';
  const plus1 = p.doprovod === '+1';

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    sheet_().appendRow([
      new Date(),
      jmeno,
      yesNo_(p.patek),
      yesNo_(p.sobota),
      nemuze ? 'ano' : 'ne',
      nemuze ? '' : (plus1 ? 'ano' : 'ne'),
      nemuze ? 0 : (plus1 ? 2 : 1),
      pick_(p.darek, ['společný', 'individuálně']),
      clean_(p.vzkaz, 1000),
    ]);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

// Otevření adresy v prohlížeči jen potvrdí, že skript běží. Žádná data nevrací.
function doGet() {
  return ContentService.createTextOutput('Formulář běží.');
}

// Vytvoří list „Odpovědi“ s hlavičkou (spustí se samo při první odpovědi).
function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME, 0);
  if (sh.getLastRow() === 0) {
    // Textové sloupce jako prostý text – jinak tabulka z „Pátek 8. 1.“ udělá datum.
    sh.getRange('B:F').setNumberFormat('@');
    sh.getRange('H:I').setNumberFormat('@');
    sh.getRange(1, 1, 1, HEADERS.length)
      .setNumberFormat('@')
      .setValues([HEADERS])
      .setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function clean_(value, max) {
  let s = String(value || '').trim().slice(0, max);
  // Text začínající = + - @ by tabulka brala jako vzorec.
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function yesNo_(value) {
  return value === 'ano' ? 'ano' : 'ne';
}

function pick_(value, allowed) {
  return allowed.indexOf(value) >= 0 ? value : '';
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
