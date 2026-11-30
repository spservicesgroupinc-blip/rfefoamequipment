/**
 * RFE Foam Equipment — Info Request Handler (Google Apps Script)
 *
 * Connects Quote Requests and Service Requests from the RFE Foam Equipment web app
 * to Google Sheets and automatically sends a professional branded thank-you email
 * (plus an optional internal notification to your team).
 *
 * ============================================================================
 * QUICK SETUP GUIDE
 * ============================================================================
 * 1. Create a new Google Sheet (or open an existing one) and open:
 *      Extensions -> Apps Script
 *    (Or go to https://script.google.com and create a standalone project.)
 *
 * 2. Replace the default editor code with the full contents of this Code.gs file
 *    and click Save.
 *
 * 3. In the toolbar function dropdown, select "setup" and click Run.
 *    - Approve the Google Sheets & Gmail permissions when prompted.
 *    - If running as a standalone script, setup() creates a new Google Sheet
 *      automatically and prints its URL in the Execution Log.
 *    - It creates and formats three tabs:
 *        • All Contacts
 *        • Quote Requests
 *        • Service Requests
 *
 * 4. (Optional) Select "testSubmission" and click Run to verify a test row is
 *    added to your sheet and a sample thank-you email arrives in your inbox.
 *
 * 5. Deploy as a Web App:
 *      Deploy -> New deployment -> Select type: Web app
 *      • Description: RFE Info Request Handler
 *      • Execute as: Me
 *      • Who has access: Anyone
 *    Click Deploy and copy the Web App URL (ends with /exec).
 *
 * 6. Add the Web App URL to your web app environment:
 *      VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_ID/exec
 *
 * (Optional) To customize internal notifications or reply-to without editing code,
 * add Script Properties in Project Settings -> Script Properties:
 *   • SPREADSHEET_ID     (auto-saved by setup() for standalone projects)
 *   • TEAM_NOTIFY_EMAIL  (defaults to the Google account that owns this script)
 *   • REPLY_TO_EMAIL     (defaults to TEAM_NOTIFY_EMAIL)
 * ============================================================================
 */

var CONFIG = {
  COMPANY_NAME: 'RFE Foam Equipment',
  COMPANY_TAGLINE: 'Industrial Spray Foam Equipment Sales & Service',
  COMPANY_WEBSITE: 'https://www.rfefoamequipment.com',

  // Leave blank to use the bound Google Sheet, or let setup() create one automatically.
  SPREADSHEET_ID: '',
  SPREADSHEET_NAME: 'RFE Foam Equipment — Info Requests',

  // Set to true to also email your team whenever a new quote or service request arrives.
  NOTIFY_TEAM: true,
  // Optional overrides (can also be set via Script Properties).
  TEAM_NOTIFY_EMAIL: '',
  REPLY_TO_EMAIL: '',

  SHEETS: {
    CONTACTS: 'All Contacts',
    QUOTES: 'Quote Requests',
    SERVICE: 'Service Requests',
  },

  STATUS_OPTIONS: ['New', 'Contacted', 'Quoted', 'Scheduled', 'Closed'],

  LIMITS: {
    NAME: 140,
    EMAIL: 254,
    PHONE: 40,
    SHORT_TEXT: 180,
    LONG_TEXT: 2500,
  },
};

/**
 * One-time setup function.
 * Run this once from the Apps Script editor to initialize the Google Sheet,
 * formatted headers, column widths, and status dropdowns.
 */
function setup() {
  var spreadsheet = getOrCreateSpreadsheet_();
  ensureSheetStructure_(spreadsheet);
  Logger.log('RFE Foam Equipment sheet is ready: ' + spreadsheet.getUrl());
  return {
    spreadsheetId: spreadsheet.getId(),
    spreadsheetUrl: spreadsheet.getUrl(),
  };
}

/**
 * Health check endpoint. Visiting the Web App URL in a browser confirms
 * the deployment is live without exposing any private spreadsheet details.
 */
function doGet() {
  return jsonResponse_({
    ok: true,
    service: CONFIG.COMPANY_NAME + ' Info Request Handler',
    status: 'ready',
  });
}

/**
 * Main webhook endpoint for Quote Requests and Service Requests.
 * Accepts JSON sent as text/plain (CORS-friendly) or application/json,
 * as well as standard form-encoded POST bodies.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return jsonResponse_({
      ok: false,
      error: 'The request service is busy. Please try again in a moment.',
    });
  }

  try {
    var rawPayload = parsePayload_(e);

    // Silently accept honeypot-triggered bot submissions without logging or emailing.
    if (rawPayload && String(rawPayload.website || '').trim() !== '') {
      return jsonResponse_({
        ok: true,
        reference: sanitizeSingleLine_(rawPayload.reference || 'RFE-OK', 32),
        emailSent: false,
        timestamp: new Date().toISOString(),
      });
    }

    var validated = validatePayload_(rawPayload);
    if (!validated.ok) {
      return jsonResponse_({
        ok: false,
        error: validated.error,
      });
    }

    var record = validated.data;
    var spreadsheet = getOrCreateSpreadsheet_();
    ensureSheetStructure_(spreadsheet);

    var emailSent = false;
    try {
      sendThankYouEmail_(record);
      emailSent = true;
    } catch (mailError) {
      Logger.log('Thank-you email failed for ' + record.reference + ': ' + mailError);
    }

    appendToSheets_(spreadsheet, record, emailSent);

    if (CONFIG.NOTIFY_TEAM) {
      try {
        sendTeamNotificationEmail_(record, spreadsheet.getUrl());
      } catch (teamMailError) {
        Logger.log('Team notification failed for ' + record.reference + ': ' + teamMailError);
      }
    }

    return jsonResponse_({
      ok: true,
      reference: record.reference,
      requestType: record.requestType,
      emailSent: emailSent,
      timestamp: record.submittedAt,
    });
  } catch (err) {
    Logger.log('doPost error: ' + err);
    return jsonResponse_({
      ok: false,
      error: 'Unable to process your request right now. Please try again.',
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Convenience test function you can run directly inside the Apps Script editor.
 * Logs a test Quote Request and sends the thank-you email to your own account.
 */
function testSubmission() {
  var ownerEmail = Session.getEffectiveUser().getEmail();
  if (!ownerEmail) {
    throw new Error('Could not determine script owner email for testSubmission().');
  }

  var fakeEvent = {
    postData: {
      contents: JSON.stringify({
        requestType: 'quote',
        reference: 'RFE-Q-TEST',
        name: 'Alex Morgan — Apex Insulation',
        email: ownerEmail,
        phone: '(555) 234-8910',
        equipment: 'RH500 Hydraulic Proportioner',
        notes: 'Test submission from Apps Script editor — 210ft heated hose, 230V single phase.',
      }),
      type: 'text/plain',
    },
  };

  var response = doPost(fakeEvent);
  Logger.log('testSubmission result: ' + response.getContent());
  return response.getContent();
}

// ============================================================================
// PAYLOAD PARSING & VALIDATION
// ============================================================================

function parsePayload_(e) {
  if (!e) return {};

  if (e.postData && e.postData.contents) {
    var raw = String(e.postData.contents).trim();
    if (raw.charAt(0) === '{') {
      return JSON.parse(raw);
    }
  }

  if (e.parameter && Object.keys(e.parameter).length > 0) {
    return e.parameter;
  }

  return {};
}

function validatePayload_(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Missing request payload.' };
  }

  var requestType = String(raw.requestType || 'quote').trim().toLowerCase();
  if (requestType !== 'quote' && requestType !== 'service') {
    return { ok: false, error: 'Invalid request type.' };
  }

  var name = sanitizeSingleLine_(raw.name, CONFIG.LIMITS.NAME);
  var email = sanitizeSingleLine_(raw.email, CONFIG.LIMITS.EMAIL).toLowerCase();
  var phone = sanitizeSingleLine_(raw.phone, CONFIG.LIMITS.PHONE);

  if (name.length < 2) {
    return { ok: false, error: 'Please provide your name or company name.' };
  }

  if (!isValidEmail_(email)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }

  var submittedAt = new Date().toISOString();
  var fallbackPrefix = requestType === 'service' ? 'RFE-S-' : 'RFE-Q-';
  var reference = sanitizeSingleLine_(raw.reference, 32) ||
    (fallbackPrefix + String(new Date().getTime()).slice(-6));

  if (requestType === 'quote') {
    var equipment = sanitizeSingleLine_(raw.equipment, CONFIG.LIMITS.SHORT_TEXT);
    var notes = sanitizeMultiLine_(raw.notes, CONFIG.LIMITS.LONG_TEXT);

    if (!equipment) {
      return { ok: false, error: 'Please select the equipment you need quoted.' };
    }

    return {
      ok: true,
      data: {
        requestType: 'quote',
        reference: reference,
        name: name,
        email: email,
        phone: phone,
        equipment: equipment,
        notes: notes,
        responseWindow: 'Sales specialist response within 1 business day',
        submittedAt: submittedAt,
      },
    };
  }

  // Service request validation
  var model = sanitizeSingleLine_(raw.model, CONFIG.LIMITS.SHORT_TEXT);
  var serviceType = sanitizeSingleLine_(raw.serviceType, CONFIG.LIMITS.SHORT_TEXT);
  var urgencyRaw = String(raw.urgency || 'standard').trim().toLowerCase();
  var urgency = urgencyRaw === 'urgent' ? 'urgent' : 'standard';
  var issue = sanitizeMultiLine_(raw.issue, CONFIG.LIMITS.LONG_TEXT);

  if (!phone || phone.replace(/\D/g, '').length < 10) {
    return { ok: false, error: 'Please provide a valid 10-digit phone number.' };
  }
  if (model.length < 2) {
    return { ok: false, error: 'Please specify your equipment model.' };
  }
  if (!serviceType) {
    return { ok: false, error: 'Please select a service category.' };
  }
  if (issue.length < 10) {
    return { ok: false, error: 'Please describe the issue (at least 10 characters).' };
  }

  var responseWindow = urgency === 'urgent'
    ? 'Priority tech callback within 2 business hours'
    : 'Service coordinator response within 1 business day';

  return {
    ok: true,
    data: {
      requestType: 'service',
      reference: reference,
      name: name,
      email: email,
      phone: phone,
      model: model,
      serviceType: serviceType,
      urgency: urgency,
      urgencyLabel: urgency === 'urgent' ? 'Urgent · Rig down' : 'Standard',
      issue: issue,
      responseWindow: responseWindow,
      submittedAt: submittedAt,
    },
  };
}

// ============================================================================
// GOOGLE SHEETS MANAGEMENT
// ============================================================================

function getOrCreateSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var configuredId = CONFIG.SPREADSHEET_ID || props.getProperty('SPREADSHEET_ID');

  if (configuredId) {
    return SpreadsheetApp.openById(configuredId);
  }

  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    return active;
  }

  var created = SpreadsheetApp.create(CONFIG.SPREADSHEET_NAME);
  props.setProperty('SPREADSHEET_ID', created.getId());
  return created;
}

function ensureSheetStructure_(spreadsheet) {
  var schemas = [
    {
      name: CONFIG.SHEETS.CONTACTS,
      headers: [
        'Timestamp',
        'Reference ID',
        'Request Type',
        'Name / Company',
        'Email',
        'Phone',
        'Equipment / Model',
        'Priority / Service Type',
        'Notes / Issue Summary',
        'Status',
        'Thank-You Email Sent',
      ],
      widths: [165, 120, 120, 190, 220, 140, 220, 200, 320, 115, 145],
      statusColumn: 10,
    },
    {
      name: CONFIG.SHEETS.QUOTES,
      headers: [
        'Timestamp',
        'Reference ID',
        'Name / Company',
        'Email',
        'Phone',
        'Equipment Needed',
        'Project Details',
        'Status',
        'Thank-You Email Sent',
      ],
      widths: [165, 120, 190, 220, 140, 230, 340, 115, 145],
      statusColumn: 8,
    },
    {
      name: CONFIG.SHEETS.SERVICE,
      headers: [
        'Timestamp',
        'Reference ID',
        'Contact Name',
        'Email',
        'Phone',
        'Equipment Model',
        'Service Type',
        'Urgency',
        'Issue Description',
        'Response Window',
        'Status',
        'Thank-You Email Sent',
      ],
      widths: [165, 120, 180, 220, 140, 190, 220, 145, 340, 240, 115, 145],
      statusColumn: 11,
    },
  ];

  schemas.forEach(function (schema) {
    var sheet = spreadsheet.getSheetByName(schema.name);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(schema.name);
    }

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(schema.headers);
      var headerRange = sheet.getRange(1, 1, 1, schema.headers.length);
      headerRange
        .setFontWeight('bold')
        .setFontColor('#fff9ef')
        .setBackground('#141211')
        .setVerticalAlignment('middle');
      sheet.setRowHeight(1, 34);
      sheet.setFrozenRows(1);

      for (var i = 0; i < schema.widths.length; i++) {
        sheet.setColumnWidth(i + 1, schema.widths[i]);
      }

      var statusRule = SpreadsheetApp.newDataValidation()
        .requireValueInList(CONFIG.STATUS_OPTIONS, true)
        .setAllowInvalid(false)
        .build();
      sheet.getRange(2, schema.statusColumn, 500, 1).setDataValidation(statusRule);
    }
  });

  // Remove the default empty "Sheet1" if we created a fresh spreadsheet.
  var defaultSheet = spreadsheet.getSheetByName('Sheet1');
  if (defaultSheet && defaultSheet.getLastRow() === 0 && spreadsheet.getSheets().length > 1) {
    spreadsheet.deleteSheet(defaultSheet);
  }
}

function appendToSheets_(spreadsheet, record, emailSent) {
  var formattedTime = Utilities.formatDate(
    new Date(record.submittedAt),
    Session.getScriptTimeZone(),
    'yyyy-MM-dd HH:mm:ss'
  );
  var emailFlag = emailSent ? 'Yes' : 'No';

  var contactsSheet = spreadsheet.getSheetByName(CONFIG.SHEETS.CONTACTS);
  if (record.requestType === 'quote') {
    contactsSheet.appendRow([
      formattedTime,
      sanitizeSheetCell_(record.reference),
      'Quote Request',
      sanitizeSheetCell_(record.name),
      sanitizeSheetCell_(record.email),
      sanitizeSheetCell_(record.phone || '—'),
      sanitizeSheetCell_(record.equipment),
      'Equipment Sales',
      sanitizeSheetCell_(record.notes || '—'),
      'New',
      emailFlag,
    ]);

    var quoteSheet = spreadsheet.getSheetByName(CONFIG.SHEETS.QUOTES);
    quoteSheet.appendRow([
      formattedTime,
      sanitizeSheetCell_(record.reference),
      sanitizeSheetCell_(record.name),
      sanitizeSheetCell_(record.email),
      sanitizeSheetCell_(record.phone || '—'),
      sanitizeSheetCell_(record.equipment),
      sanitizeSheetCell_(record.notes || '—'),
      'New',
      emailFlag,
    ]);
  } else {
    contactsSheet.appendRow([
      formattedTime,
      sanitizeSheetCell_(record.reference),
      'Service Request',
      sanitizeSheetCell_(record.name),
      sanitizeSheetCell_(record.email),
      sanitizeSheetCell_(record.phone),
      sanitizeSheetCell_(record.model),
      sanitizeSheetCell_(record.urgencyLabel + ' · ' + record.serviceType),
      sanitizeSheetCell_(record.issue),
      'New',
      emailFlag,
    ]);

    var serviceSheet = spreadsheet.getSheetByName(CONFIG.SHEETS.SERVICE);
    serviceSheet.appendRow([
      formattedTime,
      sanitizeSheetCell_(record.reference),
      sanitizeSheetCell_(record.name),
      sanitizeSheetCell_(record.email),
      sanitizeSheetCell_(record.phone),
      sanitizeSheetCell_(record.model),
      sanitizeSheetCell_(record.serviceType),
      sanitizeSheetCell_(record.urgencyLabel),
      sanitizeSheetCell_(record.issue),
      sanitizeSheetCell_(record.responseWindow),
      'New',
      emailFlag,
    ]);

    // Highlight urgent rig-down rows for immediate visibility in the sheet.
    if (record.urgency === 'urgent') {
      var lastRow = serviceSheet.getLastRow();
      serviceSheet.getRange(lastRow, 8).setBackground('#fbe4e6').setFontColor('#9a161d').setFontWeight('bold');
    }
  }
}

// ============================================================================
// PROFESSIONAL EMAIL TEMPLATES
// ============================================================================

function sendThankYouEmail_(record) {
  var isService = record.requestType === 'service';
  var isUrgent = isService && record.urgency === 'urgent';
  var replyTo = getReplyToEmail_();

  var subject = isService
    ? (isUrgent ? '[URGENT] ' : '') + 'Service request received — ' + CONFIG.COMPANY_NAME + ' [' + record.reference + ']'
    : 'Thank you for your quote request — ' + CONFIG.COMPANY_NAME + ' [' + record.reference + ']';

  var detailRows = isService
    ? [
        ['Reference ID', record.reference],
        ['Contact Name', record.name],
        ['Phone', record.phone],
        ['Equipment Model', record.model],
        ['Service Type', record.serviceType],
        ['Priority', record.urgencyLabel],
        ['Issue Summary', record.issue],
      ]
    : [
        ['Reference ID', record.reference],
        ['Name / Company', record.name],
        ['Email', record.email],
        ['Phone', record.phone || 'Not provided'],
        ['Equipment Requested', record.equipment],
        ['Project Details', record.notes || 'None provided'],
      ];

  var plainBody = buildThankYouPlainText_(record, detailRows);
  var htmlBody = buildThankYouHtml_(record, detailRows);

  var options = {
    name: CONFIG.COMPANY_NAME,
    htmlBody: htmlBody,
  };
  if (replyTo) {
    options.replyTo = replyTo;
  }

  MailApp.sendEmail(record.email, subject, plainBody, options);
}

function buildThankYouPlainText_(record, detailRows) {
  var isService = record.requestType === 'service';
  var lines = [
    'Hello ' + record.name + ',',
    '',
    isService
      ? 'Thank you for contacting ' + CONFIG.COMPANY_NAME + '. We have received your service and repair request and logged it with our technical dispatch team.'
      : 'Thank you for contacting ' + CONFIG.COMPANY_NAME + '. We have received your equipment quote request and our sales team is reviewing your specifications.',
    '',
    'Expected next step: ' + record.responseWindow + '.',
    '',
    'REQUEST SUMMARY',
    '----------------------------------------',
  ];

  detailRows.forEach(function (pair) {
    lines.push(pair[0] + ': ' + pair[1]);
  });

  lines.push(
    '----------------------------------------',
    '',
    'If you have additional rig specifications, photos, or questions, simply reply directly to this email and include reference ' + record.reference + '.',
    '',
    'Best regards,',
    CONFIG.COMPANY_NAME,
    CONFIG.COMPANY_TAGLINE,
    CONFIG.COMPANY_WEBSITE
  );

  return lines.join('\n');
}

function buildThankYouHtml_(record, detailRows) {
  var isService = record.requestType === 'service';
  var isUrgent = isService && record.urgency === 'urgent';

  var eyebrow = isService
    ? (isUrgent ? 'URGENT SERVICE DISPATCH · RIG DOWN' : 'SERVICE & REPAIR REQUEST')
    : 'EQUIPMENT QUOTE REQUEST';

  var headline = isService
    ? 'We have your service request.'
    : 'Thank you for your quote request.';

  var intro = isService
    ? 'Our technical support team has received your repair ticket and logged your contact details. Here is a summary for your records.'
    : 'Thank you for reaching out to ' + escapeHtml_(CONFIG.COMPANY_NAME) + '. Our equipment specialists have received your inquiry and will follow up with pricing and availability.';

  var rowsHtml = detailRows
    .map(function (pair) {
      return (
        '<tr>' +
        '<td style="padding:10px 14px;border-bottom:1px solid #e6dfd4;color:#615a53;font-size:13px;font-weight:600;width:36%;vertical-align:top;">' +
        escapeHtml_(pair[0]) +
        '</td>' +
        '<td style="padding:10px 14px;border-bottom:1px solid #e6dfd4;color:#141211;font-size:14px;vertical-align:top;white-space:pre-line;">' +
        escapeHtml_(pair[1]) +
        '</td>' +
        '</tr>'
      );
    })
    .join('');

  return (
    '<!doctype html>' +
    '<html><body style="margin:0;padding:0;background-color:#f4f0e9;font-family:\'Helvetica Neue\',Arial,sans-serif;color:#141211;">' +
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f0e9;padding:28px 16px;">' +
    '<tr><td align="center">' +
    '<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#fffdf9;border:1px solid #dfd9d0;border-radius:6px;overflow:hidden;">' +
    // Brand Header
    '<tr><td style="background-color:#141211;padding:24px 28px;border-bottom:4px solid #d91e26;">' +
    '<div style="font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:#e5b43b;font-weight:700;">' +
    escapeHtml_(eyebrow) +
    '</div>' +
    '<div style="margin-top:6px;font-size:24px;line-height:1.15;font-weight:800;color:#fff9ef;">' +
    escapeHtml_(CONFIG.COMPANY_NAME) +
    '</div>' +
    '</td></tr>' +
    // Body
    '<tr><td style="padding:28px;">' +
    '<p style="margin:0 0 10px;font-size:15px;color:#141211;">Hello ' + escapeHtml_(record.name) + ',</p>' +
    '<h1 style="margin:0 0 12px;font-size:22px;line-height:1.25;color:#141211;">' + escapeHtml_(headline) + '</h1>' +
    '<p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#4a443e;">' + intro + '</p>' +
    // Expected response callout
    '<div style="margin:0 0 22px;padding:14px 16px;background-color:#f9f5ee;border-left:4px solid ' +
    (isUrgent ? '#d91e26' : '#e5b43b') +
    ';border-radius:3px;">' +
    '<div style="font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#615a53;font-weight:700;">Expected Follow-Up</div>' +
    '<div style="margin-top:4px;font-size:15px;font-weight:700;color:#141211;">' +
    escapeHtml_(record.responseWindow) +
    '</div>' +
    '</div>' +
    // Details table
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e6dfd4;border-radius:4px;border-collapse:collapse;background-color:#faf8f3;">' +
    rowsHtml +
    '</table>' +
    '<p style="margin:22px 0 0;font-size:14px;line-height:1.6;color:#4a443e;">' +
    'Need to add rig details, voltage requirements, or photos? Reply directly to this email and keep reference <strong>' +
    escapeHtml_(record.reference) +
    '</strong> in the subject line.' +
    '</p>' +
    '</td></tr>' +
    // Footer
    '<tr><td style="padding:18px 28px;background-color:#f4f0e9;border-top:1px solid #dfd9d0;font-size:12px;color:#615a53;line-height:1.5;">' +
    '<strong style="color:#141211;">' + escapeHtml_(CONFIG.COMPANY_NAME) + '</strong> · ' +
    escapeHtml_(CONFIG.COMPANY_TAGLINE) + '<br />' +
    '<a href="' + escapeHtml_(CONFIG.COMPANY_WEBSITE) + '" style="color:#a81a20;text-decoration:none;">' +
    escapeHtml_(CONFIG.COMPANY_WEBSITE) +
    '</a>' +
    '</td></tr>' +
    '</table>' +
    '</td></tr></table>' +
    '</body></html>'
  );
}

function sendTeamNotificationEmail_(record, sheetUrl) {
  var notifyEmail = getTeamNotifyEmail_();
  if (!notifyEmail || !isValidEmail_(notifyEmail)) return;

  var isService = record.requestType === 'service';
  var prefix = isService && record.urgency === 'urgent' ? '[URGENT RIG DOWN] ' : '';
  var subject = prefix + 'New ' + (isService ? 'Service' : 'Quote') + ' Request: ' + record.name + ' [' + record.reference + ']';

  var lines = [
    'A new ' + (isService ? 'service' : 'quote') + ' request was submitted on the RFE Foam Equipment website.',
    '',
    'Reference: ' + record.reference,
    'Name / Company: ' + record.name,
    'Email: ' + record.email,
    'Phone: ' + (record.phone || 'Not provided'),
  ];

  if (isService) {
    lines.push(
      'Equipment Model: ' + record.model,
      'Service Type: ' + record.serviceType,
      'Urgency: ' + record.urgencyLabel,
      'Issue: ' + record.issue
    );
  } else {
    lines.push(
      'Equipment Needed: ' + record.equipment,
      'Project Details: ' + (record.notes || 'None provided')
    );
  }

  lines.push('', 'View in Google Sheet: ' + sheetUrl);

  MailApp.sendEmail(notifyEmail, subject, lines.join('\n'), {
    name: CONFIG.COMPANY_NAME + ' Website',
    replyTo: record.email,
  });
}

// ============================================================================
// SECURITY & SANITIZATION HELPERS
// ============================================================================

function getTeamNotifyEmail_() {
  var props = PropertiesService.getScriptProperties();
  return (
    CONFIG.TEAM_NOTIFY_EMAIL ||
    props.getProperty('TEAM_NOTIFY_EMAIL') ||
    Session.getEffectiveUser().getEmail()
  );
}

function getReplyToEmail_() {
  var props = PropertiesService.getScriptProperties();
  return (
    CONFIG.REPLY_TO_EMAIL ||
    props.getProperty('REPLY_TO_EMAIL') ||
    getTeamNotifyEmail_()
  );
}

function isValidEmail_(value) {
  if (!value || /[\r\n,;]/.test(value)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function sanitizeSingleLine_(value, maxLength) {
  return String(value || '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, maxLength || 200);
}

function sanitizeMultiLine_(value, maxLength) {
  return String(value || '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength || 2500);
}

/**
 * Prevents spreadsheet formula injection (CSV/Excel/Sheets formula execution)
 * by prefixing cells that start with =, +, -, @, tab, or carriage return.
 */
function sanitizeSheetCell_(value) {
  var text = String(value == null ? '' : value);
  if (/^[=+\-@\t\r]/.test(text)) {
    return "'" + text;
  }
  return text;
}

function escapeHtml_(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}
