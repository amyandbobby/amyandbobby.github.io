/**
 * Amy & Bobby — RSVP receiver.
 * Paste this into a Google Sheet's Extensions → Apps Script, then deploy as a web app
 * (see invitation/rsvp/README.md). For each RSVP it:
 *   1. adds one row per guest to the sheet,
 *   2. emails the guest a confirmation, signed "Amy & Bobby" (replying to it reaches Amy), and
 *   3. emails Amy the RSVP (replying to it reaches the guest).
 */

// Amy's email address, typed between the quotes. She is emailed each RSVP, and a guest's reply to their confirmation
// goes to her. Left '', neither happens: replies go to the Google account that runs this script.
var AMY_EMAIL = '';
var EMAIL_AMY = true;            // set to false to stop Amy's "New RSVP" emails (guests' replies still go to her)
var SEND_CONFIRMATIONS = true;   // set to false to stop the guests' confirmation emails (the sheet still fills in)
var FROM_NAME = 'Amy & Bobby';   // the name guests see the confirmation come from
var SITE_URL = 'https://amyandbobby.github.io/invitation/';

var VERSION = 4;                 // shown when the web-app link is opened, to tell which version is live
var SHEET_NAME = 'RSVPs';
var HEADERS = ['Submitted', 'Reply ID', 'Guest', 'Attending', 'Dietary restrictions', 'Email', 'Note to the couple', 'Confirmation'];
// The most of each thing that is kept: the form's own limits, so nothing longer can be sent around the form.
var MAX = { guests: 12, name: 80, dietary: 200, email: 120, message: 2000 };
var EMAIL_RE = /^[^\s@,;]+@[^\s@,;.]+(\.[^\s@,;.]+)*\.[a-z]{2,}$/i;
var LINK_RE = /https?:|www\.|\.(com|net|org|info|biz|ru|cn|xyz|top|link|site|online|io|ly)\b/i;

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    // one reply at a time, so two arriving together can't write over each other's rows
    if (!lock.tryLock(20000)) throw new Error('Busy, please try again');
    var data = read_(e);

    // The site sends a reply again if the first answer didn't get back to it: do everything once per reply.
    var cache = CacheService.getScriptCache(), key = 'rsvp-' + data.id;
    var seen = data.id && cache.get(key);
    if (seen) return json_(JSON.parse(seen));

    // Save the reply first, so it's in the sheet even if an email can't go out; then note how the guest's email went.
    var sheet = getSheet_(), when = new Date(), first = sheet.getLastRow() + 1;
    var rows = data.guests.map(function (g) {
      return [when, clean_(data.id), clean_(g.name), g.attending === 'yes' ? 'Yes' : 'No', clean_(g.dietary), clean_(data.email), clean_(data.message), 'Sending…'];
    });
    sheet.getRange(first, 1, rows.length, HEADERS.length).setValues(rows);

    var confirmation = sendConfirmation_(data);
    var notified = emailAmy_(data, confirmation);
    try {
      var note = confirmation + (data.test ? ' · test, Amy not emailed' : '');
      sheet.getRange(first, HEADERS.length, rows.length, 1).setValues(rows.map(function () { return [note]; }));
    } catch (_) {}   // the reply is saved and the emails have gone: a missing note mustn't make the site send it all again

    // confirmed: the guest was emailed. notified: Amy was emailed (when not, the site sends her its own copy).
    var result = { ok: true, confirmed: confirmation === 'Sent', notified: notified };
    if (data.id) cache.put(key, JSON.stringify(result), 21600);   // 6 hours
    return json_(result);
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

// Opening the web-app link in a browser shows this: that it's live, which version, and what it's set to do.
function doGet() {
  return json_({ ok: true, message: 'RSVP endpoint is live.', version: VERSION, confirmations: SEND_CONFIRMATIONS, repliesGoToAmy: !!amy_(), emailsAmy: !!amy_() && EMAIL_AMY });
}

// Reads a reply as the site sends it, keeping only what's expected and nothing longer than the form allows.
function read_(e) {
  var d = JSON.parse(e.postData.contents);
  if (!d || !Array.isArray(d.guests)) throw new Error('No guests');
  var guests = d.guests.slice(0, MAX.guests).map(function (g) {
    g = g || {};
    return { name: text_(g.name, MAX.name), attending: g.attending === 'yes' ? 'yes' : 'no', dietary: text_(g.dietary, MAX.dietary) };
  }).filter(function (g) { return g.name; });
  if (!guests.length) throw new Error('No guests');
  return {
    id: text_(d.id, 60), email: text_(d.email, MAX.email), guests: guests,
    message: String(d.message == null ? '' : d.message).trim().slice(0, MAX.message),   // line breaks are kept
    bot: !!d.bot,     // the form's hidden box was filled in, which people can't do: possibly spam
    test: !!d.test,   // sent from a preview of the site, not the real one: saved and confirmed, but Amy isn't emailed
  };
}

/* The guest's confirmation. Returns what to note in the sheet: Sent, or why it wasn't. A problem here never loses
   the reply: the row is already there. */
function sendConfirmation_(data) {
  if (!SEND_CONFIRMATIONS) return 'Off';
  if (data.bot) return 'Not sent (possible spam)';
  var to = data.email;
  if (!EMAIL_RE.test(to)) return 'Not sent (email looks wrong)';
  // a name or a diet doesn't have a web address in it: this keeps the form from being used to email links to strangers
  if (data.guests.some(function (g) { return LINK_RE.test(g.name) || LINK_RE.test(g.dietary); })) return 'Not sent (possible spam: a web address in a name)';
  try {
    if (MailApp.getRemainingDailyQuota() < 1) return 'Not sent (daily email limit reached)';
    var guests = data.guests, coming = guests.filter(function (g) { return g.attending === 'yes'; });
    var first = firstName_(guests[0].name);
    var subject = coming.length ? 'Your RSVP for Amy & Bobby’s wedding' : 'Thank you for letting us know';
    var intro = coming.length
      ? 'We’ve received your RSVP, and we can’t wait to celebrate with you.'
      : 'We’ve received your RSVP. We’ll miss you, and you’ll be with us in spirit.';
    var said = function (g) {
      return g.attending === 'yes' ? 'Joyfully accepts' + (g.dietary ? ' · ' + g.dietary : '') : 'Regretfully declines';
    };

    var text = 'Dear ' + first + ',\n\n' + intro + '\n\n' +
      guests.map(function (g) { return g.name + ': ' + said(g); }).join('\n') + '\n\n' +
      (coming.length ? 'Sunday, March 7, 2027\nGuests arrive at 4:00 PM\nThe House on the River\n301 SW 3rd Ave, Fort Lauderdale, FL 33312\nGarden formal\n\n' : '') +
      'If anything changes, just reply to this email.\n\nWith love,\nAmy & Bobby\n\n' + SITE_URL;

    var row = function (g) {
      return '<tr><td style="padding:6px 18px 6px 0;font:15px Georgia,serif;color:#262A1E">' + esc_(g.name) + '</td>' +
        '<td style="padding:6px 0;font:italic 15px Georgia,serif;color:' + (g.attending === 'yes' ? '#8E3B52' : '#3A3E30') + '">' + esc_(said(g)) + '</td></tr>';
    };
    var html =
      '<div style="background:#F3ECE0;padding:32px 16px">' +
      '<div style="max-width:520px;margin:0 auto;background:#FBF7EF;border:1px solid #E2D7C1;padding:36px 32px;text-align:center">' +
        '<p style="margin:0 0 6px;font:13px Georgia,serif;letter-spacing:3px;text-transform:uppercase;color:#76602F">Amy &amp; Bobby</p>' +
        '<h1 style="margin:0 0 18px;font:italic 30px Georgia,serif;color:#8E3B52;font-weight:normal">Thank you, ' + esc_(first) + '!</h1>' +
        '<p style="margin:0 0 22px;font:17px/1.5 Georgia,serif;color:#3A3E30">' + esc_(intro) + '</p>' +
        '<table role="presentation" style="margin:0 auto 24px;border-collapse:collapse;text-align:left">' + guests.map(row).join('') + '</table>' +
        (coming.length
          ? '<p style="margin:0 0 24px;font:15px/1.7 Georgia,serif;color:#3A3E30">Sunday, March 7, 2027<br>Guests arrive at 4:00&nbsp;PM<br>' +
            'The House on the River<br>301 SW 3rd Ave, Fort Lauderdale, FL 33312<br>Garden formal</p>'
          : '') +
        '<p style="margin:0 0 24px;font:15px/1.6 Georgia,serif;color:#3A3E30">If anything changes, just reply to this email.</p>' +
        '<p style="margin:0 0 26px;font:italic 17px Georgia,serif;color:#3A3E30">With love,<br>Amy &amp; Bobby</p>' +
        '<a href="' + SITE_URL + '" style="display:inline-block;padding:12px 26px;border:1px solid #262A1E;color:#262A1E;text-decoration:none;font:13px Georgia,serif;letter-spacing:2px;text-transform:uppercase">Our wedding website</a>' +
      '</div></div>';

    var mail = { to: to, subject: subject, body: text, htmlBody: html, name: FROM_NAME };
    if (amy_()) mail.replyTo = amy_();   // the guest's reply goes to Amy
    MailApp.sendEmail(mail);
    return 'Sent';
  } catch (err) {
    return 'Not sent (' + String(err && err.message || err).slice(0, 120) + ')';
  }
}

/* Amy's email about the reply. Returns true if it was sent: the site then knows not to send her its own copy. A
   problem here never loses the reply: the row is already there. */
function emailAmy_(data, confirmation) {
  var amy = amy_();
  if (!EMAIL_AMY || !amy || data.test) return false;
  try {
    if (MailApp.getRemainingDailyQuota() < 1) return false;
    var guests = data.guests, coming = guests.filter(function (g) { return g.attending === 'yes'; }).length, away = guests.length - coming;
    var names = guests.map(function (g) { return g.name; }).join(' & ');
    var subject = ((data.bot ? '[Possible spam] ' : '') + 'New RSVP: ' + names + ' (' + (coming ? coming + ' attending' : 'not attending') + ')').slice(0, 200);
    var count = [coming ? coming + ' attending' : '', away ? away + ' not attending' : ''].filter(String).join(' · ');
    var said = function (g) { return g.attending === 'yes' ? 'Joyfully accepts' : 'Regretfully declines'; };
    var diet = function (g) { return g.attending === 'yes' ? (g.dietary || 'None') : '—'; };
    var canReply = EMAIL_RE.test(data.email), who = firstName_(guests[0].name);
    var spam = data.bot ? 'This reply filled in a hidden box that people can’t see, so it may be spam. It’s in the guest list, and no confirmation was emailed.' : '';
    var listUrl = ''; try { listUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl(); } catch (_) {}

    var text = (spam ? spam + '\n\n' : '') +
      guests.map(function (g) { return g.name + ': ' + said(g) + (g.attending === 'yes' ? ' (dietary: ' + diet(g) + ')' : ''); }).join('\n') + '\n\n' +
      'Email: ' + (data.email || '—') + '\n' +
      'Note to the couple: ' + (data.message || '—') + '\n' +
      'Confirmation email to the guest: ' + confirmation + '\n' +
      (canReply ? '\nReply to this email to write back to ' + who + '.\n' : '') +
      (listUrl ? '\nThe guest list: ' + listUrl + '\n' : '');

    var td = 'padding:8px 16px 8px 0;font:15px Georgia,serif;color:#262A1E;vertical-align:top;text-align:left;border-bottom:1px solid #EAE0CC';
    var th = 'padding:0 16px 6px 0;font:11px Georgia,serif;letter-spacing:2px;text-transform:uppercase;color:#76602F;text-align:left;font-weight:normal';
    var row = function (g) {
      return '<tr><td style="' + td + '">' + esc_(g.name) + '</td>' +
        '<td style="' + td + ';font-style:italic;color:' + (g.attending === 'yes' ? '#8E3B52' : '#3A3E30') + '">' + said(g) + '</td>' +
        '<td style="' + td + ';padding-right:0">' + esc_(diet(g)) + '</td></tr>';
    };
    var line = function (label, value) {
      return '<p style="margin:0 0 14px;font:15px/1.5 Georgia,serif;color:#262A1E"><span style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#76602F">' + label + '</span><br>' + value + '</p>';
    };
    var html =
      '<div style="background:#F3ECE0;padding:28px 16px">' +
      '<div style="max-width:560px;margin:0 auto;background:#FBF7EF;border:1px solid #E2D7C1;padding:32px 30px">' +
        '<p style="margin:0 0 6px;font:12px Georgia,serif;letter-spacing:3px;text-transform:uppercase;color:#76602F">New RSVP</p>' +
        '<h1 style="margin:0 0 6px;font:italic 26px/1.25 Georgia,serif;color:#8E3B52;font-weight:normal">' + esc_(names) + '</h1>' +
        '<p style="margin:0 0 22px;font:15px Georgia,serif;color:#3A3E30">' + count + '</p>' +
        (spam ? '<p style="margin:0 0 22px;padding:12px 14px;border:1px solid #E2D7C1;background:#F3ECE0;font:14px/1.5 Georgia,serif;color:#3A3E30">' + esc_(spam) + '</p>' : '') +
        '<table role="presentation" style="border-collapse:collapse;width:100%;margin:0 0 22px">' +
          '<tr><th style="' + th + '">Guest</th><th style="' + th + '">Reply</th><th style="' + th + ';padding-right:0">Dietary</th></tr>' +
          guests.map(row).join('') + '</table>' +
        line('Email', esc_(data.email || '—')) +
        line('Note to the couple', esc_(data.message || '—').replace(/\n/g, '<br>')) +
        line('Confirmation email to the guest', esc_(confirmation)) +
        (canReply ? '<p style="margin:22px 0 0;font:italic 15px/1.5 Georgia,serif;color:#3A3E30">Reply to this email to write back to ' + esc_(who) + '.</p>' : '') +
        (listUrl ? '<p style="margin:22px 0 0"><a href="' + esc_(listUrl) + '" style="display:inline-block;padding:11px 24px;border:1px solid #262A1E;color:#262A1E;text-decoration:none;font:12px Georgia,serif;letter-spacing:2px;text-transform:uppercase">Open the guest list</a></p>' : '') +
      '</div></div>';

    var mail = { to: amy, subject: subject, body: text, htmlBody: html, name: 'Wedding RSVPs' };
    if (canReply) mail.replyTo = data.email;   // Amy's reply goes to the guest
    MailApp.sendEmail(mail);
    return true;
  } catch (err) {
    return false;
  }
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

// Amy's address, if one has been typed in above and it looks like an email address.
function amy_() {
  var a = String(AMY_EMAIL || '').trim();
  return EMAIL_RE.test(a) ? a : '';
}

function firstName_(n) {
  var f = String(n || '').trim().split(/\s+/)[0] || 'friend';
  return f.charAt(0).toUpperCase() + f.slice(1);
}

// One line of text, no longer than max.
function text_(v, max) {
  return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
}

// Text going into an email's HTML: shown as written, never read as code.
function esc_(v) {
  return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Stops a reply that starts with = + - @ from being read as a spreadsheet formula.
function clean_(v) {
  var s = String(v == null ? '' : v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
