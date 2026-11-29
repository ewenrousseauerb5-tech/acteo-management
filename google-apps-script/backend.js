// Append this file after the preserved email template helpers in Code.gs.
const HEADERS = ['Identifiant', 'Date', 'Nom', 'Email', 'Besoin', 'Message', 'Statut', 'Email équipe', 'Email client', 'Dernière tentative'];

function setup() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SPREADSHEET_ID')) {
    const book = SpreadsheetApp.create('Acteo — Demandes de contact');
    const sheet = book.getSheets()[0].setName('Demandes');
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setBackground('#0e1c2c').setFontColor('#ffffff').setFontWeight('bold');
    sheet.setColumnWidth(1, 270);
    sheet.setColumnWidth(2, 160);
    sheet.setColumnWidths(3, 3, 220);
    sheet.setColumnWidth(6, 480);
    sheet.setColumnWidths(7, 4, 180);
    sheet.getRange('A:J').setVerticalAlignment('top').setWrap(true);
    props.setProperty('SPREADSHEET_ID', book.getId());
  }
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'retryPendingEmails')) {
    ScriptApp.newTrigger('retryPendingEmails').timeBased().everyMinutes(10).create();
  }
  console.log('https://docs.google.com/spreadsheets/d/' + props.getProperty('SPREADSHEET_ID'));
}

function getContactSheet() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Setup required');
  return SpreadsheetApp.openById(id).getSheetByName('Demandes');
}

function jsonReply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  // No contact information or configuration is exposed by this endpoint.
  return jsonReply({ service: 'acteo-contact', version: 1 });
}

function safeCell(value) {
  return /^[=+\-@\t\r]/.test(value) ? "'" + value : value;
}

function validateContact(body) {
  if (body.type !== 'contact') throw new Error('Invalid type');
  const data = {
    id: clean(body.requestId, 80),
    name: clean(body.name, 120),
    email: clean(body.email, 254).toLowerCase(),
    service: clean(body.service, 160),
    message: clean(body.message, 4000),
  };
  if (!/^[a-f0-9-]{36}$/.test(data.id) || data.name.length < 2 || !validEmail(data.email) || !data.service || data.message.length < 10) {
    throw new Error('Invalid fields');
  }
  return data;
}

function doPost(event) {
  try {
    if (!event || !event.postData || event.postData.contents.length > 16000) return jsonReply({ ok: false, error: 'Invalid request' });
    const body = JSON.parse(event.postData.contents);
    if (clean(body.website, 100)) return jsonReply({ ok: true });
    const data = validateContact(body);
    const props = PropertiesService.getScriptProperties();
    if (!props.getProperty('RESEND_API_KEY')) return jsonReply({ ok: false, error: 'Service unavailable' });
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(10000)) return jsonReply({ ok: false, error: 'Busy, retry' });
    let row;
    try {
      const sheet = getContactSheet();
      const count = sheet.getLastRow();
      const match = count > 1 ? sheet.getRange(2, 1, count - 1, 1).createTextFinder(data.id).matchEntireCell(true).findNext() : null;
      if (match) {
        row = match.getRow();
        const saved = sheet.getRange(row, 3, 1, 4).getValues()[0];
        if (JSON.stringify(saved) !== JSON.stringify([data.name, data.email, data.service, data.message].map(safeCell))) return jsonReply({ ok: false, error: 'Request conflict' });
      } else {
        const cache = CacheService.getScriptCache();
        const digest = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, data.email));
        if (cache.get('email:' + digest)) return jsonReply({ ok: false, error: 'Please wait before sending again' });
        const day = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd');
        const total = Number(props.getProperty('COUNT_' + day) || 0);
        if (total >= 50) return jsonReply({ ok: false, error: 'Daily limit' });
        sheet.appendRow([data.id, new Date(), ...[data.name, data.email, data.service, data.message].map(safeCell), 'À traiter', '', '', '']);
        row = sheet.getLastRow();
        SpreadsheetApp.flush();
        props.setProperty('COUNT_' + day, String(total + 1));
        cache.put('email:' + digest, '1', 60);
      }
    } finally { lock.releaseLock(); }
    try { deliverContactEmails(row); } catch (_) { console.warn('Email queued for retry'); }
    // Success means durably saved. Email failures remain queued and visible in Sheets.
    return jsonReply({ ok: true });
  } catch (_) {
    return jsonReply({ ok: false, error: 'Unable to save request' });
  }
}

function deliverContactEmails(row) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  try {
    const sheet = getContactSheet();
    const values = sheet.getRange(row, 1, 1, HEADERS.length).getValues()[0];
    const [id, created, storedName, storedEmail, storedService, storedMessage] = values;
    if (Date.now() - new Date(created).getTime() > 23 * 3600000) {
      // Resend deduplicates for 24h. Stop automatic retries before that expires.
      if (!values[7] || !values[8]) sheet.getRange(row, 7).setValue('Emails à vérifier manuellement');
      return;
    }
    const restore = value => String(value).replace(/^'(?=[=+\-@\t\r])/, '');
    const props = PropertiesService.getScriptProperties();
    const messages = contactEmails(restore(storedName), restore(storedEmail), restore(storedService), restore(storedMessage), props.getProperty('RESEND_FROM') || 'Acteo Management <d.bessot@acteomanagement.com>', props.getProperty('CONTACT_TO') || 'd.bessot@acteomanagement.com');
    for (let i = 0; i < messages.length; i++) {
      if (values[7 + i]) continue;
      const result = UrlFetchApp.fetch('https://api.resend.com/emails', {
        method: 'post', contentType: 'application/json',
        headers: { Authorization: 'Bearer ' + props.getProperty('RESEND_API_KEY'), 'Idempotency-Key': 'acteo/' + id + '/' + i },
        payload: JSON.stringify(messages[i]), muteHttpExceptions: true,
      });
      sheet.getRange(row, 10).setValue(new Date());
      if (result.getResponseCode() < 200 || result.getResponseCode() >= 300) throw new Error('Resend request failed');
      const receipt = JSON.parse(result.getContentText());
      if (!receipt.id) throw new Error('Missing email receipt');
      sheet.getRange(row, 8 + i).setValue(receipt.id);
      SpreadsheetApp.flush();
    }
  } finally { lock.releaseLock(); }
}

function retryPendingEmails() {
  const sheet = getContactSheet();
  const end = sheet.getLastRow();
  if (end < 2) return;
  const rows = sheet.getRange(2, 1, end - 1, HEADERS.length).getValues();
  let attempts = 0;
  for (let i = 0; i < rows.length && attempts < 10; i++) {
    if ((!rows[i][7] || !rows[i][8]) && Date.now() - new Date(rows[i][1]).getTime() < 23 * 3600000) {
      attempts++;
      try { deliverContactEmails(i + 2); } catch (_) { console.warn('Email retry pending'); }
    }
  }
}
