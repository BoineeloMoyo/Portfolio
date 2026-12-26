/**
 * Portfolio contact form -> Gmail
 * --------------------------------
 * A free Google Apps Script web app. The portfolio's contact form POSTs here,
 * and the script emails the message to TO_ADDRESS from your own Google account.
 * Deploy it while signed in as boimoyo@gmail.com (see README.md in this folder).
 */

var TO_ADDRESS = "boimoyo@gmail.com";
var MAX = { name: 100, email: 200, subject: 200, message: 5000 };

function doPost(e) {
  var p = (e && e.parameter) || {};

  // Honeypot: real visitors never tick the hidden "botcheck" box.
  if (p.botcheck) return json({ success: true });

  var name = clean(p.name, MAX.name);
  var email = clean(p.email, MAX.email);
  var subject = clean(p.subject, MAX.subject);
  var message = clean(p.message, MAX.message);

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !subject || message.length < 10) {
    return json({ success: false, message: "Please fill in every field." });
  }

  // Light flood protection: one message per sender address per minute.
  var cache = CacheService.getScriptCache();
  var key = "sent:" + email.toLowerCase();
  if (cache.get(key)) {
    return json({ success: false, message: "Please wait a minute before sending again." });
  }
  cache.put(key, "1", 60);

  var body = [
    "New message from your portfolio contact form",
    "",
    "Name:    " + name,
    "Email:   " + email,
    "Subject: " + subject,
    "Page:    " + clean(p.page, 300),
    "",
    message
  ].join("\n");

  MailApp.sendEmail({
    to: TO_ADDRESS,
    replyTo: email,
    name: "Portfolio contact form",
    subject: "Portfolio: " + subject,
    body: body
  });

  return json({ success: true });
}

// Lets you open the web app URL in a browser to check that it is live.
function doGet() {
  return ContentService.createTextOutput("Portfolio contact form endpoint is running.");
}

function clean(value, max) {
  return String(value || "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
