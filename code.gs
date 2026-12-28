/**
 * Backend RSVP per il sito Fabio & Sonia.
 * È il backend originale: non è necessario modificarlo per il restyling.
 */
const RSVP_SHEET_NAME = 'RSVP';
const RSVP_HEADERS = [
  'Ricevuta il', 'ID risposta', 'Evento', 'Esito', 'Referente', 'Email',
  'Telefono', 'Adulti', 'Bambini', 'Totale invitati', 'Categoria invitato',
  'Fascia età', 'Nome invitato', 'Allergie / intolleranze',
  'Dettaglio allergie / intolleranze', 'Messaggio',
];

function doGet() {
  return jsonResponse_({ ok: true, message: 'Il servizio RSVP è attivo.' });
}

function doPost(e) {
  try {
    const payload = parseRequest_(e);
    validatePayload_(payload);
    const lock = LockService.getDocumentLock();
    lock.waitLock(10000);
    try {
      const sheet = getOrCreateSheet_();
      const responseId = Utilities.getUuid();
      const receivedAt = new Date();
      const rows = rowsFromPayload_(payload, receivedAt, responseId);
      sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, RSVP_HEADERS.length).setValues(rows);
    } finally {
      lock.releaseLock();
    }
    return jsonResponse_({ ok: true });
  } catch (error) {
    console.error(error);
    return jsonResponse_({ ok: false, error: error.message || 'Errore durante il salvataggio.' });
  }
}

function parseRequest_(e) {
  if (!e || !e.postData || !e.postData.contents) throw new Error('Corpo della richiesta mancante.');
  try { return JSON.parse(e.postData.contents); }
  catch (_) { throw new Error('La richiesta non contiene JSON valido.'); }
}

function validatePayload_(payload) {
  if (!payload || payload.type !== 'wedding-rsvp') throw new Error('Formato RSVP non riconosciuto.');
  if (!payload.contact || !string_(payload.contact.fullName)) throw new Error('Il nome del referente è obbligatorio.');
  if (!['Conferma', 'Non partecipa'].includes(payload.attendance)) throw new Error('Esito RSVP non valido.');
  const guests = Array.isArray(payload.guests) ? payload.guests : [];
  if (payload.attendance === 'Conferma') {
    if (guests.length < 1 || guests.length > 24) throw new Error('Il numero degli invitati non è valido.');
    guests.forEach((guest) => {
      if (!['adult', 'child'].includes(guest.category) || !string_(guest.fullName)) throw new Error('Ogni invitato deve avere nome e categoria.');
      if (guest.dietaryType !== 'Nessuna' && !string_(guest.dietaryDetails)) throw new Error('Specifica l’allergia o l’intolleranza indicata.');
    });
  }
}

function getOrCreateSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(RSVP_SHEET_NAME);
  if (sheet) return sheet;
  sheet = spreadsheet.insertSheet(RSVP_SHEET_NAME);
  sheet.getRange(1, 1, 1, RSVP_HEADERS.length).setValues([RSVP_HEADERS]);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, RSVP_HEADERS.length).setBackground('#900d2c').setFontColor('#ffffff').setFontWeight('bold');
  sheet.autoResizeColumns(1, RSVP_HEADERS.length);
  return sheet;
}

function rowsFromPayload_(payload, receivedAt, responseId) {
  const contact = payload.contact || {};
  const totals = payload.totals || {};
  const common = [
    receivedAt, responseId, clean_(payload.eventName || 'Matrimonio Fabio e Sonia'),
    payload.attendance, clean_(contact.fullName), clean_(contact.email), clean_(contact.phone),
    number_(totals.adults), number_(totals.children), number_(totals.guests),
  ];
  const notes = clean_(payload.notes);
  const guests = Array.isArray(payload.guests) ? payload.guests : [];
  if (!guests.length) return [[...common, '—', '—', '—', '—', '—', notes]];
  return guests.map((guest) => [
    ...common, guest.category === 'adult' ? 'Adulto' : 'Bambino',
    clean_(guest.ageGroup), clean_(guest.fullName), clean_(guest.dietaryType || 'Nessuna'),
    clean_(guest.dietaryDetails), notes,
  ]);
}

function string_(value) { return typeof value === 'string' && value.trim().length > 0; }
function clean_(value) { return String(value || '').trim().replace(/[\r\n\t]+/g, ' '); }
function number_(value) {
  const result = Number.parseInt(value, 10);
  return Number.isFinite(result) && result >= 0 ? result : 0;
}
function jsonResponse_(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
