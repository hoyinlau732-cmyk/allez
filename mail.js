// ALLEZ mail module — the whole email chain goes through here.
// Provider: Resend (https://api.resend.com/emails), called with the
// global fetch (Node 18+, zero dependencies). The API key and the From
// address live ONLY in the host environment (RESEND_API_KEY /
// MAIL_FROM on Render) — never in this file, the repo or the client.
//
// Fully env-gated: with RESEND_API_KEY or MAIL_FROM unset, sendMail
// returns { ok:false, skipped:true } without any network call and
// without throwing, so the site behaves exactly as if the chain did
// not exist. Callers treat a skipped/failed send as a silent no-op
// (the reminder scheduler simply tries again on its next run; the
// reset flow deletes the unused token).
//
// Local testing hook: when MAIL_CAPTURE_FILE is set, sendMail appends
// one JSON line per message to that file instead of calling Resend,
// so the harness can prove what would have been sent with no real key.
const fs = require('fs');

const RESEND_API_KEY = process.env.RESEND_API_KEY || '';
const MAIL_FROM = process.env.MAIL_FROM || '';
const MAIL_CAPTURE_FILE = process.env.MAIL_CAPTURE_FILE || '';

function mailEnabled() {
  return !!(MAIL_CAPTURE_FILE || (RESEND_API_KEY && MAIL_FROM));
}

async function sendMail(msg) {
  const to = String((msg && msg.to) || '').trim();
  const subject = String((msg && msg.subject) || '');
  const text = String((msg && msg.text) || '');
  const html = msg && msg.html ? String(msg.html) : '';
  if (!to || !subject) return { ok: false, skipped: true };
  if (MAIL_CAPTURE_FILE) {
    try {
      fs.appendFileSync(MAIL_CAPTURE_FILE, JSON.stringify({ to: to, subject: subject, text: text, html: html, ts: Date.now() }) + '\n');
      return { ok: true, captured: true };
    } catch (e) { return { ok: false, error: 'capture: ' + (e && e.message) }; }
  }
  if (!RESEND_API_KEY || !MAIL_FROM) return { ok: false, skipped: true };
  try {
    const payload = { from: MAIL_FROM, to: [to], subject: subject, text: text };
    if (html) payload.html = html;
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      let detail = '';
      try { detail = String((await res.json()).message || ''); } catch (e) { /* body may not be JSON */ }
      return { ok: false, status: res.status, error: detail || ('HTTP ' + res.status) };
    }
    const data = await res.json().catch(() => ({}));
    return { ok: true, id: (data && data.id) || null };
  } catch (e) {
    return { ok: false, error: String((e && e.message) || e) };
  }
}

module.exports = { sendMail: sendMail, mailEnabled: mailEnabled };
