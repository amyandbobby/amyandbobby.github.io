/**
 * Amy & Bobby — RSVP receiver.
 * Paste this into a Google Sheet's Extensions → Apps Script, then deploy as a web app
 * (see invitation/rsvp/README.md). Each guest on a reply becomes one row.
 */

// Optional: an address to email whenever an RSVP comes in. Leave '' for no emails.
var NOTIFY_EMAIL = '';
var SHEET_NAME = 'RSVPs';
var HEADERS = ['Submitted', 'Reply ID', 'Guest', 'Attending', 'Dietary restrictions', 'Email', 'Note to the couple'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var data = JSON.parse(e.postData.contents);
    if (!data || !Array.isArray(data.guests) || !data.guests.length) throw new Error('No guests');

    var sheet = getSheet_();
    var when = new Date();
    var rows = data.guests.slice(0, 12).map(function (g) {
      return [
        when,
        clean_(data.id),
        clean_(g.name),
        g.attending === 'yes' ? 'Yes' : 'No',
        clean_(g.dietary),
        clean_(data.email),
        clean_(data.message),
      ];
    });
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);

    if (NOTIFY_EMAIL) {
      var lines = data.guests.map(function (g) {
        return '• ' + g.name + ' — ' + (g.attending === 'yes' ? 'attending' : 'not attending') + (g.dietary ? ' (' + g.dietary + ')' : '');
      });
      MailApp.sendEmail(NOTIFY_EMAIL, 'New RSVP: ' + data.guests[0].name,
        lines.join('\n') + '\n\nEmail: ' + data.email + (data.message ? '\nNote: ' + data.message : ''));
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the web-app URL in a browser shows this, so you can check the deployment works.
function doGet() {
  return json_({ ok: true, message: 'RSVP endpoint is live.' });
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

// Keep text short, and stop a reply starting with = + - @ from being read as a spreadsheet formula.
function clean_(v) {
  var s = String(v == null ? '' : v).slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
