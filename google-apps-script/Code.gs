function clean(value, maxLength) {
    return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}
function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}
function escapeHtml(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}
const siteUrl = 'https://landing.acteomanagement.com';
function emailLayout({ preheader, eyebrow, title, intro, content = '', ctaLabel, ctaUrl, footerNote = 'Conseil, coaching et formation pour dirigeants et équipes.', }) {
    const button = ctaLabel && ctaUrl
        ? `<table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin-top:28px">
        <tr>
          <td bgcolor="#4fb987" style="border-radius:6px">
            <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;padding:14px 22px;color:#071019;font-family:Arial,sans-serif;font-size:14px;font-weight:700;line-height:18px;text-decoration:none">${escapeHtml(ctaLabel)} &nbsp;→</a>
          </td>
        </tr>
      </table>`
        : '';
    return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f4f7f9;color:#172033">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(preheader)}&#847;&zwnj;&nbsp;&#8199;&#65279;</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f4f7f9">
      <tr>
        <td align="center" style="padding:28px 12px">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e1e7ec;border-radius:8px;overflow:hidden">
            <tr>
              <td bgcolor="#071019" style="padding:24px 38px;border-bottom:4px solid #4fb987">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td valign="middle">
                      <img src="${siteUrl}/logo-acteo.png" width="42" height="42" alt="Acteo Management" style="display:block;width:42px;height:42px;border:0">
                    </td>
                    <td align="right" valign="middle" style="font-family:Arial,sans-serif;font-size:12px;font-weight:700;line-height:16px;letter-spacing:1.4px;color:#ffffff">ACTEO MANAGEMENT</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:42px 38px 38px">
                <p style="margin:0 0 13px;font-family:Arial,sans-serif;font-size:11px;font-weight:700;line-height:16px;letter-spacing:1.6px;color:#277655">${escapeHtml(eyebrow.toUpperCase())}</p>
                <h1 style="margin:0 0 18px;font-family:Arial,sans-serif;font-size:32px;font-weight:600;line-height:38px;color:#071019;letter-spacing:0">${escapeHtml(title)}</h1>
                <p style="margin:0;font-family:Arial,sans-serif;font-size:16px;line-height:26px;color:#52606d">${escapeHtml(intro)}</p>
                ${content}
                ${button}
              </td>
            </tr>
            <tr>
              <td bgcolor="#0e1c2c" style="padding:26px 38px">
                <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:13px;font-weight:700;line-height:18px;color:#ffffff">${escapeHtml(footerNote)}</p>
                <p style="margin:0;font-family:Arial,sans-serif;font-size:12px;line-height:20px;color:#aeb8c3">France · Espagne · International<br><a href="${siteUrl}" style="color:#7ed8ab;text-decoration:none">landing.acteomanagement.com</a></p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}
function detailRow(label, value) {
    return `<tr>
    <td valign="top" style="width:112px;padding:8px 16px 8px 0;border-bottom:1px solid #e1e7ec;font-family:Arial,sans-serif;font-size:12px;font-weight:700;line-height:20px;color:#667085">${escapeHtml(label).toUpperCase()}</td>
    <td valign="top" style="padding:8px 0;border-bottom:1px solid #e1e7ec;font-family:Arial,sans-serif;font-size:14px;line-height:20px;color:#172033">${escapeHtml(value)}</td>
  </tr>`;
}
function detailTable(rows) {
    return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:26px;border-top:1px solid #e1e7ec">${rows}</table>`;
}
function messageBlock(message) {
    return `<div style="margin-top:24px;padding:20px;background:#f4f7f9;border-left:3px solid #4fb987;border-radius:0 6px 6px 0">
    <p style="margin:0 0 8px;font-family:Arial,sans-serif;font-size:11px;font-weight:700;line-height:16px;letter-spacing:1.2px;color:#277655">MESSAGE</p>
    <p style="margin:0;font-family:Arial,sans-serif;font-size:14px;line-height:22px;color:#344054">${escapeHtml(message).replaceAll('\n', '<br>')}</p>
  </div>`;
}
function contactEmails(name, email, service, message, from, contactTo) {
    return [
        ({
            from,
            to: [contactTo],
            reply_to: email,
            subject: `Nouvelle demande Acteo — ${service}`,
            text: `Nouvelle demande Acteo\n\nNom : ${name}\nEmail : ${email}\nBesoin : ${service}\n\nMessage :\n${message}`,
            html: emailLayout({
                preheader: `${name} souhaite échanger au sujet de ${service}.`,
                eyebrow: 'Nouvelle demande',
                title: 'Un nouveau besoin à qualifier.',
                intro: 'Une demande vient d’arriver depuis la landing Acteo. Vous pouvez répondre directement à cet email.',
                content: detailTable([
                    detailRow('Nom', name),
                    detailRow('Email', email),
                    detailRow('Besoin', service),
                ].join('')) + messageBlock(message),
                ctaLabel: `Répondre à ${name}`,
                ctaUrl: `mailto:${email}`,
            }),
        }),
        ({
            from,
            to: [email],
            reply_to: contactTo,
            subject: 'Nous avons bien reçu votre demande',
            text: `Bonjour ${name},\n\nMerci pour votre message. Nous l’avons bien reçu et nous revenons vers vous rapidement pour identifier le format le plus utile.\n\nVotre besoin : ${service}\n\nÀ bientôt,\nActeo Management`,
            html: emailLayout({
                preheader: 'Votre demande a bien été transmise à l’équipe Acteo.',
                eyebrow: 'Demande reçue',
                title: `Merci, ${name}.`,
                intro: 'Votre message a bien été transmis à l’équipe. Nous revenons vers vous rapidement pour comprendre votre contexte et identifier le format le plus utile.',
                content: detailTable(detailRow('Votre besoin', service)) + messageBlock(message),
                ctaLabel: 'Découvrir les formations',
                ctaUrl: `${siteUrl}/#courses`,
            }),
        }),
    ];
}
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

function checkResendConfiguration() {
  const p = PropertiesService.getScriptProperties();
  const k = p.getProperty('RESEND_API_KEY') || '';
  console.log(JSON.stringify({keyPresent: Boolean(k), keyFormatValid: /^re_[A-Za-z0-9_-]+$/.test(k), maskedPlaceholderOnly: /^[•*]+$/.test(k)}));
}
