// ALLEZ standard entry form (標準版報名表格 v1) — a reusable,
// config-driven entry form any small organiser can adopt at near-zero
// setup. ALLEZ hosts the form on the event's entry page; every
// submission is delivered to the organiser and marked source 'ALLEZ';
// ALLEZ never handles money (fees are set and collected by the
// organiser). Delivery in v1 is mode (b): each organiser gets a private
// token link to view submissions, download a CSV and the attachments.
// A submission counts as DELIVERED only when the organiser has viewed,
// exported or acknowledged it (§3.3) — never merely because the link
// exists. Retention (§4.2): uploaded files are deleted 7 days after
// delivery; records 7 days after export, with a 30-day hard cap; a
// per-case dispute hold can push a record's deletion date (reason +
// new date recorded). Configs and submissions live in the durable
// store dir (DATA_DIR on Render) like every other store; organiser
// tokens are stored ONLY as SHA-256 hashes and are generated/rotated
// through the ADMIN_TOKEN-guarded admin endpoints — no token ever
// ships in this package or appears in a public page.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const shell = require('./shell');

const DAY = 24 * 3600 * 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

let D = null; // deps, set by init(): { storeFile, storeDir, bump, sessionUser, isEn, adminToken, commentBlocked, stripUrls }
let CONFIGS_FILE = '', SUBS_FILE = '', FILES_DIR = '';
let configsStore = { configs: [] };
let subsStore = { submissions: [], totals: {}, deletedFiles: 0, deletedRecords: 0 };
let configsDirty = false, configsTimer = null, subsDirty = false, subsTimer = null;

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function saveSoon(which) {
  if (which === 'configs') {
    configsDirty = true;
    if (!configsTimer) { configsTimer = setTimeout(() => { configsTimer = null; if (configsDirty) { configsDirty = false; try { fs.writeFileSync(CONFIGS_FILE, JSON.stringify(configsStore)); } catch (e) {} } }, 500); if (configsTimer.unref) configsTimer.unref(); }
  } else {
    subsDirty = true;
    if (!subsTimer) { subsTimer = setTimeout(() => { subsTimer = null; if (subsDirty) { subsDirty = false; try { fs.writeFileSync(SUBS_FILE, JSON.stringify(subsStore)); } catch (e) {} } }, 500); if (subsTimer.unref) subsTimer.unref(); }
  }
}
function loadJson(file, fallback) {
  try { const o = JSON.parse(fs.readFileSync(file, 'utf8')); if (o && typeof o === 'object') return o; } catch (e) {}
  return fallback;
}

// --- pilot seed: Sportiverse 茶跑 (Tea Run), 2027-01-23 — the only
// facts Lau has confirmed with Linus. No fee, quota, route or payment
// details exist yet, so the pilot config enables no payment-proof
// upload and no category list (nothing unverified is presented as
// fact). The pilot is unlisted: its form is reachable by direct link
// only and is linked from no public page.
const PILOT = {
  key: 'tea-run-2027', raceKey: '',
  eventName: '茶跑', eventNameEn: 'Tea Run',
  organiser: 'Sportiverse', organiserEn: 'Sportiverse',
  dateLabel: '2027 年 1 月 23 日', dateLabelEn: '23 Jan 2027',
  enabled: true, unlisted: true, memberGate: false, mergeContact: true,
  categories: [],
  fields: { roster: false, experience: false, size: false, emergency: false, emergencyRequired: false, paymentProof: false, paymentProofRequired: false, customQuestions: [] },
  payment: { mode: 'confirm', text: '', textEn: '' },
  contact: { whatsapp: '', email: '' },
  termsUrl: '',
  tokenHash: '', tokenExpiresAt: 0
};

function init(deps) {
  D = deps;
  CONFIGS_FILE = D.storeFile('entry-configs.json');
  SUBS_FILE = D.storeFile('entry-submissions.json');
  FILES_DIR = path.join(D.storeDir, 'entry-files');
  try { fs.mkdirSync(FILES_DIR, { recursive: true }); } catch (e) {}
  configsStore = loadJson(CONFIGS_FILE, { configs: [] });
  if (!Array.isArray(configsStore.configs)) configsStore = { configs: [] };
  subsStore = loadJson(SUBS_FILE, { submissions: [], totals: {}, deletedFiles: 0, deletedRecords: 0 });
  if (!Array.isArray(subsStore.submissions)) subsStore.submissions = [];
  if (!subsStore.totals || typeof subsStore.totals !== 'object') subsStore.totals = {};
  if (!configsStore.configs.some(c => c.key === PILOT.key)) {
    configsStore.configs.push(JSON.parse(JSON.stringify(PILOT)));
    saveSoon('configs');
  }
  // The tea run is a solo fun run: the participant IS the contact. Older
  // stored configs seeded it with a separate contact-name field (and the
  // generic team wording); merge the contact into the participant on
  // every boot — all other fields, including the organiser token, are
  // preserved untouched.
  const pilotCfg = configsStore.configs.find(c => c.key === PILOT.key);
  if (pilotCfg && pilotCfg.mergeContact !== true) {
    pilotCfg.mergeContact = true;
    saveSoon('configs');
  }
  cleanup();
  const t = setInterval(cleanup, 6 * 3600 * 1000);
  if (t.unref) t.unref();
}

// ---------- config helpers ----------
function getConfig(key) { return configsStore.configs.find(c => c.key === key) || null; }
function hashToken(tok) { return crypto.createHash('sha256').update(String(tok || '')).digest('hex'); }
function configByToken(tok) {
  if (!tok) return null;
  const h = hashToken(tok);
  const hb = Buffer.from(h);
  for (const c of configsStore.configs) {
    if (!c.tokenHash) continue;
    const cb = Buffer.from(c.tokenHash);
    if (cb.length === hb.length && crypto.timingSafeEqual(cb, hb)) {
      if (c.tokenExpiresAt && Date.now() > c.tokenExpiresAt) return null;
      return c;
    }
  }
  return null;
}
function cleanConfig(input, existing) {
  const c = existing ? JSON.parse(JSON.stringify(existing)) : JSON.parse(JSON.stringify(PILOT));
  const s = (v, max) => D.stripUrls(String(v == null ? '' : v)).replace(/\s+/g, ' ').trim().slice(0, max);
  if (input.key !== undefined) c.key = String(input.key || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60);
  if (input.raceKey !== undefined) c.raceKey = String(input.raceKey || '').slice(0, 80);
  if (input.eventName !== undefined) c.eventName = s(input.eventName, 80);
  if (input.eventNameEn !== undefined) c.eventNameEn = s(input.eventNameEn, 80);
  if (input.organiser !== undefined) c.organiser = s(input.organiser, 60);
  if (input.organiserEn !== undefined) c.organiserEn = s(input.organiserEn, 60);
  if (input.dateLabel !== undefined) c.dateLabel = s(input.dateLabel, 60);
  if (input.dateLabelEn !== undefined) c.dateLabelEn = s(input.dateLabelEn, 60);
  if (input.enabled !== undefined) c.enabled = !!input.enabled;
  if (input.unlisted !== undefined) c.unlisted = !!input.unlisted;
  if (input.memberGate !== undefined) c.memberGate = !!input.memberGate;
  if (input.mergeContact !== undefined) c.mergeContact = !!input.mergeContact;
  if (input.teamEvent !== undefined) c.teamEvent = !!input.teamEvent;
  if (Array.isArray(input.categories)) c.categories = input.categories.map(x => s(x, 40)).filter(Boolean).slice(0, 30);
  if (input.fields && typeof input.fields === 'object') {
    const f = input.fields;
    ['roster', 'experience', 'size', 'emergency', 'emergencyRequired', 'paymentProof', 'paymentProofRequired'].forEach(k => { if (f[k] !== undefined) c.fields[k] = !!f[k]; });
    if (Array.isArray(f.customQuestions)) {
      c.fields.customQuestions = f.customQuestions.slice(0, 2).map(q => ({ zh: s(q && q.zh, 60), en: s(q && q.en, 60) })).filter(q => q.zh || q.en);
    }
  }
  if (input.payment && typeof input.payment === 'object') {
    if (input.payment.mode === 'publish' || input.payment.mode === 'confirm') c.payment.mode = input.payment.mode;
    if (input.payment.text !== undefined) c.payment.text = D.stripUrls(String(input.payment.text || '')).trim().slice(0, 1000);
    if (input.payment.textEn !== undefined) c.payment.textEn = D.stripUrls(String(input.payment.textEn || '')).trim().slice(0, 1000);
  }
  if (input.contact && typeof input.contact === 'object') {
    if (input.contact.whatsapp !== undefined) c.contact.whatsapp = String(input.contact.whatsapp || '').replace(/[^\d]/g, '').slice(0, 20);
    if (input.contact.email !== undefined) { const em = String(input.contact.email || '').trim().toLowerCase(); c.contact.email = EMAIL_RE.test(em) ? em : ''; }
  }
  if (input.termsUrl !== undefined) { const u = String(input.termsUrl || '').trim(); c.termsUrl = /^https:\/\//.test(u) ? u.slice(0, 300) : ''; }
  return c;
}

// ---------- field schema (drives rendering, cleaning and the CSV) ----------
function fieldDefs(cfg) {
  const f = cfg.fields || {};
  // Team wording (球隊名稱 / 隊數) only appears for team events; a solo
  // event like a fun run asks for the participant's own name and count.
  const team = !!cfg.teamEvent;
  const defs = [{ k: 'entrant_name', type: 'text', max: 60, req: true, zh: team ? '參加者姓名／球隊名稱' : '參加者姓名', en: team ? 'Participant name / Team name' : 'Participant name' }];
  if (!cfg.mergeContact) defs.push({ k: 'contact_name', type: 'text', max: 60, req: true, zh: '聯絡人姓名', en: 'Contact name' });
  defs.push({ k: 'phone', type: 'tel', req: true, zh: '聯絡電話（WhatsApp）', en: 'Phone (WhatsApp)' });
  defs.push({ k: 'email', type: 'email', req: true, zh: '電郵', en: 'Email' });
  if ((cfg.categories || []).length) defs.push({ k: 'category', type: 'select', req: true, options: cfg.categories, zh: '組別', en: 'Category' });
  defs.push({ k: 'quantity', type: 'number', req: true, zh: team ? '人數／隊數' : '人數', en: team ? 'Participants / Teams' : 'Participants' });
  if (f.roster) defs.push({ k: 'roster', type: 'textarea', max: 2000, req: false, roster: true, zh: '全隊名單', en: 'Team roster' });
  if (f.size) defs.push({ k: 'size', type: 'select', req: false, options: ['S', 'M', 'L', 'XL'], zh: '衣服尺碼', en: 'T-shirt size' });
  if (f.emergency) {
    defs.push({ k: 'emergency_name', type: 'text', max: 60, req: !!f.emergencyRequired, zh: '緊急聯絡人姓名', en: 'Emergency contact name' });
    defs.push({ k: 'emergency_phone', type: 'tel', req: !!f.emergencyRequired, zh: '緊急聯絡人電話', en: 'Emergency contact phone' });
  }
  if (f.experience) {
    defs.push({ k: 'exp_years', type: 'select', req: false, options: ['0–1 年', '2–3 年', '4 年或以上'], optionsEn: ['0–1 years', '2–3 years', '4 years or more'], zh: '跑齡', en: 'Running years' });
    defs.push({ k: 'exp_pb', type: 'text', max: 60, req: false, zh: '個人最佳成績（PB）', en: 'Personal best (PB)' });
  }
  (f.customQuestions || []).slice(0, 2).forEach((q, i) => defs.push({ k: 'cq' + (i + 1), type: 'text', max: 200, req: false, zh: q.zh || q.en || '', en: q.en || q.zh || '' }));
  defs.push({ k: 'remarks', type: 'textarea', max: 500, req: false, zh: '備註', en: 'Remarks' });
  return defs;
}
function defLabel(d, en) { return en ? (d.en || d.zh) : d.zh; }

// ---------- retention (§4.2) ----------
function deliveredAt(s) {
  const xs = [s.viewedAt, s.exportedAt, s.ackAt].filter(x => x > 0);
  return xs.length ? Math.min.apply(null, xs) : 0;
}
function recordDeleteAt(s) {
  let base = s.ts + 30 * DAY;
  if (s.exportedAt) base = Math.min(base, s.exportedAt + 7 * DAY);
  if (s.holdUntil && s.holdUntil > base) return s.holdUntil;
  return base;
}
function fileDeleteAt(s) {
  const d = deliveredAt(s);
  const rec = recordDeleteAt(s);
  return d ? Math.min(d + 7 * DAY, rec) : rec;
}
function deleteFileQuiet(name) {
  if (!name) return;
  try { const p = path.join(FILES_DIR, name); if (p.startsWith(FILES_DIR)) fs.unlinkSync(p); } catch (e) {}
}
function cleanup() {
  try {
    const now = Date.now();
    let changed = false;
    subsStore.submissions = subsStore.submissions.filter(s => {
      if (now >= recordDeleteAt(s)) {
        if (s.file && s.file.name) deleteFileQuiet(s.file.name);
        subsStore.deletedRecords = (subsStore.deletedRecords || 0) + 1;
        changed = true;
        return false;
      }
      if (s.file && !s.fileDeletedAt && now >= fileDeleteAt(s)) {
        deleteFileQuiet(s.file.name);
        s.file = null;
        s.fileDeletedAt = now;
        subsStore.deletedFiles = (subsStore.deletedFiles || 0) + 1;
        changed = true;
      }
      return true;
    });
    if (changed) saveSoon('subs');
  } catch (e) { /* cleanup must never break boot or a request */ }
}
function markDelivered(cfgKey, s) {
  if (deliveredAt(s)) return;
  const t = subsStore.totals[cfgKey] || (subsStore.totals[cfgKey] = { submissions: 0, delivered: 0 });
  t.delivered = (t.delivered || 0) + 1;
}

// ---------- multipart parsing (zero-dependency; this endpoint takes a
// real file upload, so the comment system's base64-in-JSON approach is
// not reused — §2.3). Browsers send a random boundary, so a plain
// boundary split is safe in practice.
function readMultipart(req, limit) {
  return new Promise((resolve, reject) => {
    const ct = String((req.headers && req.headers['content-type']) || '');
    const m = ct.match(/multipart\/form-data\s*;\s*boundary=(.+)$/i);
    if (!m) { reject(new Error('not multipart')); return; }
    const boundary = Buffer.from('--' + m[1].trim().replace(/^"|"$/g, ''));
    let size = 0; const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > (limit || 4000000)) { reject(new Error('too large')); req.destroy(); }
      else chunks.push(c);
    });
    req.on('end', () => { try { resolve(parseMultipart(Buffer.concat(chunks), boundary)); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}
function parseMultipart(buf, boundary) {
  const fields = {};
  let file = null;
  let pos = buf.indexOf(boundary);
  while (pos >= 0) {
    let start = pos + boundary.length;
    if (buf[start] === 13 && buf[start + 1] === 10) start += 2;
    if (buf[start] === 45 && buf[start + 1] === 45) break; // closing --
    const next = buf.indexOf(boundary, start);
    if (next < 0) break;
    let end = next;
    if (buf[end - 2] === 13 && buf[end - 1] === 10) end -= 2;
    const part = buf.slice(start, end);
    const he = part.indexOf('\r\n\r\n');
    if (he >= 0) {
      const head = part.slice(0, he).toString('utf8');
      const data = part.slice(he + 4);
      const nameM = head.match(/name="([^"]*)"/);
      const fileM = head.match(/filename="([^"]*)"/);
      if (nameM) {
        if (fileM && fileM[1]) {
          const ctM = head.match(/Content-Type:\s*([^\r\n]+)/i);
          file = { filename: fileM[1].slice(0, 120), contentType: ctM ? ctM[1].trim() : '', data: data };
        } else {
          fields[nameM[1]] = data.toString('utf8');
        }
      }
    }
    pos = next;
  }
  return { fields, file };
}
function sniffImage(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF) return { mime: 'image/jpeg', ext: '.jpg' };
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47 && buf[4] === 0x0D && buf[5] === 0x0A) return { mime: 'image/png', ext: '.png' };
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return { mime: 'image/webp', ext: '.webp' };
  return null;
}

// ---------- submission ----------
const entryLastPost = new Map(); // ip|key -> ts (60s limit, §6)
function cleanSubmission(cfg, fields) {
  const en = fields.lang === 'en';
  const err = m => ({ error: m });
  const out = {};
  for (const d of fieldDefs(cfg)) {
    let v = fields[d.k];
    v = v === undefined || v === null ? '' : String(v);
    if (d.type === 'textarea') v = D.stripUrls(v).trim().slice(0, d.max);
    else v = D.stripUrls(v).replace(/\s+/g, ' ').trim().slice(0, d.max || 200);
    if (d.req && !v) return err(en ? 'Please fill in every required field.' : '請填寫所有必填欄位。');
    if (v && D.commentBlocked(v)) return err(en ? 'Some words in the form cannot be submitted — please rephrase.' : '表格內容有字眼無法提交，請修改後再試。');
    if (d.type === 'email' && v && (!EMAIL_RE.test(v) || v.length > 254)) return err(en ? 'That email format looks wrong — please check it.' : '電郵格式不正確，請再檢查。');
    if (d.type === 'tel' && v && !/^\+?[\d][\d\s-]{5,19}$/.test(v)) return err(en ? 'That phone number looks wrong — please check it.' : '電話格式不正確，請再檢查。');
    if (d.type === 'select' && v && d.options.indexOf(v) < 0) return err(en ? 'Please choose from the list.' : '請從清單中選擇。');
    if (d.type === 'number') {
      const n = parseInt(v, 10);
      if (!Number.isInteger(n) || n < 1 || n > 99) return err(en ? 'Quantity must be between 1 and 99.' : '人數／隊數須為 1 至 99。');
      v = n;
    }
    out[d.k] = v;
  }
  if (cfg.mergeContact) out.contact_name = out.entrant_name;
  return { fields: out };
}
function handleSubmit(key, parsed, req) {
  const cfg = getConfig(key);
  const fields = (parsed && parsed.fields) || {};
  const en = fields.lang === 'en';
  if (!cfg || !cfg.enabled) return { status: 404, error: en ? 'This form is not open.' : '此表格暫未開放。' };
  if (fields.website) return { ok: true, dropped: true }; // honeypot: pretend success
  if (cfg.memberGate && !D.sessionUser(req)) return { status: 401, error: en ? 'Please register or sign in first.' : '請先登記或登入。' };
  const ip = String((req.socket && req.socket.remoteAddress) || 'unknown');
  const now = Date.now();
  const lk = ip + '|' + key;
  if (now - (entryLastPost.get(lk) || 0) < 60000) return { status: 429, error: en ? 'One entry per minute — please wait a moment and try again.' : '每分鐘只可提交一次，請稍候再試。' };
  const cleaned = cleanSubmission(cfg, fields);
  if (cleaned.error) return { error: cleaned.error };
  if (String(fields.consent || '') !== '1') return { error: en ? 'Please tick the consent box.' : '請勾選同意格。' };
  // attachment (§2.3): only when the organiser enabled it; type is
  // sniffed from the file bytes, never the name or declared type.
  let fileInfo = null;
  if (cfg.fields.paymentProof) {
    if (parsed.file && parsed.file.data && parsed.file.data.length) {
      const sniff = sniffImage(parsed.file.data);
      if (!sniff) return { error: en ? 'The payment record must be a JPG, PNG or WebP image.' : '付款紀錄須為 JPG、PNG 或 WebP 圖片。' };
      if (parsed.file.data.length > 2000000) return { error: en ? 'That file is too large — please keep it under 2 MB.' : '檔案太大，請保持在 2 MB 以內。' };
      const stored = crypto.randomBytes(16).toString('hex') + sniff.ext;
      try { fs.writeFileSync(path.join(FILES_DIR, stored), parsed.file.data); }
      catch (e) { return { status: 500, error: en ? 'The upload could not be saved — please try again.' : '上載未能儲存，請再試。' }; }
      fileInfo = { name: stored, orig: String(parsed.file.filename || 'payment-proof').slice(0, 120), mime: sniff.mime, size: parsed.file.data.length };
    } else if (cfg.fields.paymentProofRequired) {
      return { error: en ? 'Please attach your payment record.' : '請上載付款紀錄。' };
    }
  }
  entryLastPost.set(lk, now);
  if (entryLastPost.size > 1000) entryLastPost.clear();
  const emailLc = String(cleaned.fields.email || '').toLowerCase();
  const duplicate = subsStore.submissions.some(s => s.key === key && String(s.fields.email || '').toLowerCase() === emailLc);
  const sub = {
    id: 'e' + now.toString(36) + crypto.randomBytes(3).toString('hex'),
    key: key,
    fields: cleaned.fields,
    file: fileInfo,
    hadFile: !!fileInfo,
    fileDeletedAt: 0,
    source: 'ALLEZ',
    test: !!(D.adminToken && String(fields.allez_test || '') === D.adminToken),
    duplicate: duplicate,
    confirmToken: crypto.randomBytes(24).toString('hex'),
    ts: now,
    viewedAt: 0, exportedAt: 0, ackAt: 0,
    holdUntil: 0, holdReason: ''
  };
  subsStore.submissions.push(sub);
  const t = subsStore.totals[key] || (subsStore.totals[key] = { submissions: 0, delivered: 0 });
  t.submissions = (t.submissions || 0) + 1;
  saveSoon('subs');
  D.bump('event', 'submit_entry');
  D.bump('race', 'submit_entry:' + key);
  return { ok: true, confirmUrl: '/entry/' + encodeURIComponent(key) + '/confirmation/' + sub.confirmToken };
}
function findByConfirm(key, token) {
  if (!token) return null;
  return subsStore.submissions.find(s => s.key === key && s.confirmToken === token) || null;
}

// ---------- shared copy ----------
function orgName(cfg, en) { return en ? (cfg.organiserEn || cfg.organiser) : cfg.organiser; }
function evtName(cfg, en) { return en ? (cfg.eventNameEn || cfg.eventName) : cfg.eventName; }
function feesLine(cfg, en) {
  return en
    ? 'Fees for this event are set and collected directly by the organiser (' + orgName(cfg, en) + '). ALLEZ does not handle any payment.'
    : '本活動的費用由主辦方（' + orgName(cfg, en) + '）訂定及直接收取，ALLEZ 不經手任何款項。';
}
function consentText(cfg, en) {
  return en
    ? 'By submitting you agree that the organiser (' + orgName(cfg, en) + ') may use the details you provide to process this entry and contact you by phone, WhatsApp and email; ALLEZ will pass your details and any uploaded file directly to the organiser and will not keep them for any other purpose; uploaded files are deleted within 7 days after delivery. Fees are collected directly by the organiser — ALLEZ handles no payment; payment arrangements follow the organiser\u2019s instructions.'
    : '提交即表示你同意：主辦方（' + orgName(cfg, en) + '）可使用你填寫的資料處理本次報名，並以電話、WhatsApp 及電郵與你聯絡；ALLEZ 會把你填寫的資料及上載文件直接轉交主辦方，轉交後不會保留作其他用途，上載文件將於交付後 7 天內刪除。付款由主辦方直接收取，ALLEZ 不經手任何款項；付款安排以主辦方的指示為準。';
}
/* Step indicator shared by the form and confirmation pages. The
   middle step is the organiser's own confirmation — the delivery
   states the entrant can look up — so the three steps describe the
   real flow, not a review screen the form does not have. */
function stepsHtml(en, active) {
  const steps = en ? ['Fill in the form', 'Organiser confirms', 'Done'] : ['填寫表格', '主辦方確認', '完成'];
  return '<div class="ef-steps">' + steps.map((s, i) => (i ? '<span class="ef-arrow">→</span>' : '') + '<span class="ef-step' + (i === active ? ' on' : (i < active ? ' done' : '')) + '">' + (i + 1) + '. ' + esc(s) + '</span>').join('') + '</div>';
}
function fmtDT(ts) {
  try { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ts)); }
  catch (e) { return new Date(ts).toISOString(); }
}
function fmtD(ts) {
  try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ts)); }
  catch (e) { return new Date(ts).toISOString().slice(0, 10); }
}

// ---------- form page ----------
function fieldHtml(d, en, user) {
  const id = 'ef-' + d.k;
  const reqMark = d.req ? ' *' : '';
  const reqAttr = d.req ? ' required' : '';
  if (d.type === 'select') {
    const opts = d.options.map((o, i) => '<option value="' + esc(o) + '">' + esc(d.optionsEn ? (en ? d.optionsEn[i] : o) : o) + '</option>').join('');
    return '<div class="fitem"><label>' + esc(defLabel(d, en)) + reqMark + '</label><select id="' + id + '" name="' + d.k + '"' + reqAttr + '><option value="">—</option>' + opts + '</select></div>';
  }
  if (d.type === 'textarea') {
    let extra = '';
    if (d.roster) {
      extra = '<p class="p-note">' + (en
        ? 'One person per line: name, plus group or division if needed. Please do NOT enter ID card numbers, home addresses or other sensitive details the organiser does not need.'
        : '請逐行填寫：姓名，以及組別（如需要）。請勿填寫身份證號碼、住址或其他主辦方不需要的敏感資料。') + '</p>'
        + '<p class="p-note">' + (en ? 'Example:<br>Chan Tai Man — Open group<br>Lee Siu Ming — Open group' : '範例：<br>陳大文 — 公開組<br>李小明 — 公開組') + '</p>';
    }
    return '<div class="fitem" style="margin-top:14px"><label>' + esc(defLabel(d, en)) + reqMark + '</label><textarea id="' + id + '" name="' + d.k + '" rows="' + (d.roster ? 6 : 3) + '" maxlength="' + d.max + '" style="width:100%"></textarea>' + extra + '</div>';
  }
  const type = d.type === 'tel' ? 'tel' : (d.type === 'email' ? 'email' : (d.type === 'number' ? 'number' : 'text'));
  let extra = '';
  if (d.type === 'number') extra += ' min="1" max="99" inputmode="numeric"';
  if (d.max) extra += ' maxlength="' + d.max + '"';
  if (d.k === 'email') extra += ' autocomplete="email"';
  if (d.k === 'phone' || d.k === 'emergency_phone') extra += ' autocomplete="tel"';
  if (d.k === 'entrant_name') extra += ' autocomplete="name"';
  const val = (d.k === 'email' && user && user.email) ? ' value="' + esc(user.email) + '"' : '';
  return '<div class="fitem"><label>' + esc(defLabel(d, en)) + reqMark + '</label><input id="' + id + '" name="' + d.k + '" type="' + type + '"' + extra + reqAttr + val + '></div>';
}
function formScript(cfg, en) {
  const s = [];
  s.push('<script>');
  s.push('var EF_KEY = ' + JSON.stringify(cfg.key) + ';');
  s.push('var EF_EN = ' + (en ? 'true' : 'false') + ';');
  s.push('var EF_HASFILE = ' + (cfg.fields.paymentProof ? 'true' : 'false') + ';');
  s.push('var EF_LABEL = ' + JSON.stringify(en ? ('Submit entry — ' + evtName(cfg, true)) : ('提交報名 — ' + evtName(cfg, false))) + ';');
  s.push('(function () {');
  s.push('var form = document.getElementById("ef-form"); if (!form) return;');
  s.push('var btn = document.getElementById("ef-submit");');
  s.push('var out = document.getElementById("ef-out");');
  s.push('var catSel = document.getElementById("ef-category"); var sumCat = document.getElementById("ef-sum-cat");');
  s.push('if (catSel && sumCat) { var updCat = function () { sumCat.textContent = catSel.value || "—"; }; catSel.addEventListener("change", updCat); updCat(); }');
  s.push('function showErr(m) { out.style.display = "block"; out.textContent = m; btn.disabled = false; btn.textContent = EF_LABEL; }');
  s.push('function prepFile(file, cb) {');
  s.push('  var okT = ["image/jpeg", "image/png", "image/webp"];');
  s.push('  if (okT.indexOf(file.type) < 0) { cb({ error: EF_EN ? "The payment record must be a JPG, PNG or WebP image." : "付款紀錄須為 JPG、PNG 或 WebP 圖片。" }); return; }');
  s.push('  var url = URL.createObjectURL(file);');
  s.push('  var img = new Image();');
  s.push('  img.onload = function () {');
  s.push('    var w = img.naturalWidth || 0, h = img.naturalHeight || 0;');
  s.push('    var need = file.size > 2000000 || Math.max(w, h) > 1600;');
  s.push('    if (!need) { URL.revokeObjectURL(url); cb({ file: file }); return; }');
  s.push('    var sc = 1600 / Math.max(w, h); if (sc > 1) sc = 1;');
  s.push('    var cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(w * sc)); cv.height = Math.max(1, Math.round(h * sc));');
  s.push('    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);');
  s.push('    URL.revokeObjectURL(url);');
  s.push('    if (cv.toBlob) cv.toBlob(function (b) { if (b && b.size <= 2000000) cb({ file: b, name: "payment-proof.jpg" }); else cb({ error: EF_EN ? "That file is too large — please keep it under 2 MB." : "檔案太大，請保持在 2 MB 以內。" }); }, "image/jpeg", 0.85);');
  s.push('    else cb({ error: EF_EN ? "That file could not be processed — try another." : "檔案未能處理，請試另一張。" });');
  s.push('  };');
  s.push('  img.onerror = function () { URL.revokeObjectURL(url); cb({ error: EF_EN ? "That file could not be read — try another." : "檔案未能讀取，請試另一張。" }); };');
  s.push('  img.src = url;');
  s.push('}');
  s.push('form.addEventListener("submit", function (ev) {');
  s.push('  ev.preventDefault();');
  s.push('  if (!form.checkValidity()) { form.reportValidity(); return; }');
  s.push('  btn.disabled = true; btn.textContent = EF_EN ? "Submitting…" : "提交中…";');
  s.push('  var fd = new FormData(form);');
  s.push('  function send() {');
  s.push('    fetch("/api/entry/" + encodeURIComponent(EF_KEY), { method: "POST", body: fd }).then(function (r) { return r.json(); }).then(function (d) {');
  s.push('      if (d && d.ok) {');
  s.push('        if (d.confirmUrl) { location.href = d.confirmUrl; return; }');
  s.push('        out.style.display = "block"; out.textContent = EF_EN ? "Received — thank you." : "已收到，謝謝。"; form.style.display = "none";');
  s.push('      } else showErr((d && d.error) || (EF_EN ? "Something went wrong — please try again." : "提交失敗，請再試。"));');
  s.push('    }).catch(function () { showErr(EF_EN ? "Network error — please try again." : "網絡錯誤，請再試。"); });');
  s.push('  }');
  s.push('  if (EF_HASFILE) {');
  s.push('    var fi = document.getElementById("ef-file");');
  s.push('    var f = fi && fi.files && fi.files[0];');
  s.push('    if (f) { prepFile(f, function (res) { if (res.error) { showErr(res.error); return; } fd.set("payment_proof", res.file, res.name || f.name); send(); }); return; }');
  s.push('  }');
  s.push('  send();');
  s.push('});');
  s.push('})();');
  s.push('</' + 'script>');
  return s.join('\n');
}
function formPage(lang, key, user) {
  const cfg = getConfig(key);
  if (!cfg || !cfg.enabled) return null;
  const en = lang === 'en';
  const L = (zh, enT) => en ? enT : zh;
  const org = orgName(cfg, en), evt = evtName(cfg, en);
  const dateTxt = en ? (cfg.dateLabelEn || cfg.dateLabel) : cfg.dateLabel;
  let inner = '';
  if (cfg.memberGate && !user) {
    inner = '<div class="panel"><p style="font-size:15px"><strong>' + L('報名要先登記做 ALLEZ 會員（免費）。', 'Entry is for ALLEZ members — registration is free.') + '</strong></p>'
      + '<p style="font-size:14px;margin-top:6px">' + L('登記並登入後即可在此填表，資料會直接交予主辦方。', 'Once you have registered and signed in, you can fill in the form here — your entry goes straight to the organiser.') + '</p>'
      + '<p style="font-size:13.5px;color:var(--dim);margin-top:8px">' + esc(feesLine(cfg, en)) + '</p>'
      + '<div style="margin-top:14px"><a class="btn btn-red" href="/account?next=' + encodeURIComponent('/entry/' + cfg.key) + '" style="text-decoration:none">' + L('登記／登入', 'Register / Sign in') + '</a></div></div>';
  } else {
    const defs = fieldDefs(cfg);
    const grid = defs.filter(d => d.type !== 'textarea');
    const areas = defs.filter(d => d.type === 'textarea');
    const sumBar = '<div class="ef-sumbar"><span><span class="k">' + L('賽事', 'Event') + '</span>' + esc(evt) + '</span>'
      + (dateTxt ? '<span><span class="k">' + L('日期', 'Date') + '</span>' + esc(dateTxt) + '</span>' : '')
      + ((cfg.categories || []).length ? '<span><span class="k">' + L('組別', 'Category') + '</span><span id="ef-sum-cat">—</span></span>' : '')
      + '<span><span class="k">' + L('費用', 'Fee') + '</span>' + L('由主辦方公布及收取', 'Set and collected by the organiser') + '</span></div>';
    let form = '<div class="panel">' + sumBar + '<p style="font-size:14.5px">' + L('在此填表報名，資料會直接交予主辦方（' + esc(org) + '）。', 'Enter here — your details go directly to the organiser (' + esc(org) + ').') + '</p>'
      + '<p style="font-size:13.5px;color:var(--dim);margin-top:6px">' + esc(feesLine(cfg, en)) + '</p>'
      + '<form id="ef-form" method="post" enctype="multipart/form-data" style="margin-top:14px">'
      + '<input type="hidden" name="lang" value="' + lang + '">'
      + '<div class="fgrid">' + grid.map(d => fieldHtml(d, en, user)).join('') + '</div>'
      + areas.map(d => fieldHtml(d, en, user)).join('');
    if (cfg.fields.paymentProof) {
      form += '<div class="fitem" style="margin-top:14px"><label>' + L('付款紀錄（入數紙／轉數快截圖）', 'Payment record (deposit slip / FPS screenshot)') + (cfg.fields.paymentProofRequired ? ' *' : '') + '</label><input id="ef-file" name="payment_proof" type="file" accept="image/jpeg,image/png,image/webp"' + (cfg.fields.paymentProofRequired ? ' required' : '') + '><p class="p-note">' + L('JPG、PNG 或 WebP，最大 2 MB。', 'JPG, PNG or WebP, up to 2 MB.') + '</p></div>';
    }
    form += '<div style="display:none" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>'
      + '<label style="display:flex;gap:8px;align-items:flex-start;font-size:13.5px;margin-top:16px;cursor:pointer"><input type="checkbox" name="consent" value="1" required style="width:18px;height:18px;flex:none;margin-top:2px"><span>' + esc(consentText(cfg, en)) + '</span></label>';
    if (cfg.termsUrl) form += '<p style="font-size:13px;margin-top:8px"><a href="' + esc(cfg.termsUrl) + '" target="_blank" rel="noopener">' + L('主辦方的個人資料收集條款', 'The organiser\u2019s personal data collection terms') + '</a></p>';
    form += '<div style="margin-top:16px"><button type="submit" class="btn btn-red" id="ef-submit">' + L('提交報名 — ' + evt, 'Submit entry — ' + evt) + '</button></div>'
      + '<div class="answer" id="ef-out" style="display:none"></div>'
      + '</form></div>';
    inner = form + formScript(cfg, en);
  }
  const body = '<section class="sec" style="margin-top:26px"><div class="sec-head"><h2>' + esc(evt) + ' — ' + L('報名', 'Entry') + '</h2><span class="line"></span></div>'
    + '<p class="sec-sub">' + esc(org) + (dateTxt ? ' · ' + esc(dateTxt) : '') + '</p>' + stepsHtml(en, 0) + inner + lookupPanel(en) + '</section>';
  const html = shell.page({
    title: 'ALLEZ — ' + evt + L('報名', ' — Entry'),
    page: 'entry', active: '', lang: lang, body: body,
    desc: en ? 'Enter ' + evt + ' by ' + org + ' on ALLEZ — your entry goes directly to the organiser.' : '在 ALLEZ 填表報名' + org + '主辦的' + evt + '，資料直接交予主辦方。'
  });
  return html.replace('</title>', '</title>\n<meta name="robots" content="noindex">');
}

// ---------- confirmation page (retrievable by the entrant's private
// link — the substitute receipt while email sending is not live) ----
function confirmationPage(lang, key, token) {
  const cfg = getConfig(key);
  if (!cfg || !cfg.enabled) return null;
  const s = findByConfirm(key, token);
  if (!s) return null;
  const en = lang === 'en';
  const L = (zh, enT) => en ? enT : zh;
  const org = orgName(cfg, en), evt = evtName(cfg, en);
  const f = s.fields || {};
  const rows = [];
  rows.push([L('提交時間', 'Submitted'), fmtDT(s.ts)]);
  rows.push([L('參加者', 'Participant'), f.entrant_name || '']);
  if (f.category) rows.push([L('組別', 'Category'), f.category]);
  rows.push([L('人數／隊數', 'Participants / Teams'), String(f.quantity || '')]);
  const rowsHtml = rows.map(r => '<div class="fitem"><label>' + esc(r[0]) + '</label><div style="font-size:15.5px;font-weight:800">' + esc(r[1]) + '</div></div>').join('');
  let payHtml;
  if (cfg.payment.mode === 'publish' && (en ? cfg.payment.textEn : cfg.payment.text)) {
    payHtml = '<p style="font-size:14.5px;margin-top:6px">' + esc(en ? cfg.payment.textEn : cfg.payment.text).replace(/\n/g, '<br>') + '</p>';
  } else {
    payHtml = '<p style="font-size:14.5px;margin-top:6px">' + L('主辦方會直接聯絡你，提供付款方法及確認報名。', 'The organiser will contact you directly with payment details and to confirm your entry.') + '</p>';
  }
  let contactBtn = '';
  if (cfg.contact.whatsapp) {
    const waText = encodeURIComponent(L('你好，我剛剛經 ALLEZ 提交了「' + evt + '」的報名。', 'Hello, I have just submitted my entry for "' + evt + '" via ALLEZ.'));
    contactBtn = '<a class="btn btn-red" href="https://wa.me/' + cfg.contact.whatsapp + '?text=' + waText + '" target="_blank" rel="noopener" style="text-decoration:none">' + L('WhatsApp 聯絡主辦方', 'Contact the organiser on WhatsApp') + '</a>';
  } else if (cfg.contact.email) {
    contactBtn = '<a class="btn btn-red" href="mailto:' + esc(cfg.contact.email) + '" style="text-decoration:none">' + L('電郵聯絡主辦方', 'Email the organiser') + '</a>';
  }
  const body = '<section class="sec" style="margin-top:26px"><div class="sec-head"><h2>' + L('已收到你的報名', 'Entry received') + '</h2><span class="line"></span></div>'
    + '<p class="sec-sub">' + esc(evt) + ' · ' + esc(org) + '</p>' + stepsHtml(en, 2)
    + '<p style="font-size:13.5px;margin-bottom:10px"><a href="/entry/' + encodeURIComponent(key) + '#lookup" style="color:var(--accent);font-weight:700">' + L('之後查閱處理進度 →', 'Check the handling status later →') + '</a></p>'
    + '<div class="panel"><p style="font-size:15px"><strong>' + L('報名已直接交予主辦方。', 'Your entry has gone directly to the organiser.') + '</strong></p>'
    + '<div class="fgrid" style="margin-top:12px">' + rowsHtml + '</div>'
    + (s.hadFile ? '<p class="p-note" style="margin-top:10px">' + L('你上載的文件會於交付主辦方後 7 天內刪除。', 'Your uploaded file will be deleted within 7 days after delivery to the organiser.') + '</p>' : '')
    + '<p class="p-note" style="margin-top:10px">' + L('請保存本頁連結，隨時回來查看確認。', 'Keep this page\u2019s link — come back to this confirmation any time.') + '</p>'
    + '</div></section>'
    + '<section class="sec"><div class="sec-head"><h2>' + L('付款安排', 'Payment') + '</h2><span class="line"></span></div>'
    + '<div class="panel">' + payHtml
    + '<p style="font-size:13.5px;color:var(--dim);margin-top:8px">' + esc(feesLine(cfg, en)) + '</p>'
    + (contactBtn ? '<div style="margin-top:14px">' + contactBtn + '</div>' : '')
    + '</div></section>'
    + '<section class="sec"><div class="panel"><p style="font-size:15px"><strong>' + L('下次更方便', 'Make it easier next time') + '</strong></p>'
    + '<p style="font-size:14px;margin-top:6px">' + L('開設免費 ALLEZ 帳戶，管理你的比賽清單與報名提醒。', 'Create a free ALLEZ account to manage your race list and entry reminders.') + '</p>'
    + '<div style="margin-top:12px"><a class="btn btn-line" href="/account" style="text-decoration:none">' + L('登記／登入', 'Register / Sign in') + '</a></div></div></section>';
  const html = shell.page({
    title: 'ALLEZ — ' + L('報名確認', 'Entry confirmation'),
    page: 'entry', active: '', lang: lang, body: body,
    desc: en ? 'Your entry confirmation.' : '你的報名確認。'
  });
  return html.replace('</title>', '</title>\n<meta name="robots" content="noindex">');
}

// ---------- race detail page section (only for listed configs) -------
function entrySection(r, lang) {
  if (!r) return '';
  const cfg = configsStore.configs.find(c => c.enabled && !c.unlisted && c.raceKey && c.raceKey === r.sourceKey);
  if (!cfg) return '';
  const en = lang === 'en';
  return '<section class="sec" id="sec-entry"><div class="sec-head"><h2>' + (en ? 'Entry' : '報名') + '</h2><span class="line"></span></div>'
    + '<p class="sec-sub">' + (en ? 'Enter here — your details go directly to the organiser (' + esc(orgName(cfg, en)) + ').' : '在此填表報名，資料會直接交予主辦方（' + esc(orgName(cfg, en)) + '）。') + '</p>'
    + '<div class="panel"><p style="font-size:13.5px;color:var(--dim)">' + esc(feesLine(cfg, en)) + '</p>'
    + '<div style="margin-top:12px"><a class="btn btn-red" href="/entry/' + encodeURIComponent(cfg.key) + '" style="text-decoration:none">' + (en ? 'Enter' : '報名') + '</a></div></div></section>';
}

// ---------- organiser view (delivery mode b) ----------
function statusOf(s, en) {
  if (s.ackAt) return en ? 'Confirmed received' : '已確認收到';
  if (s.exportedAt) return en ? 'Exported' : '已匯出';
  if (s.viewedAt) return en ? 'Viewed' : '已查看';
  return en ? 'Not delivered yet' : '未交付';
}
function organiserScript(tok, en) {
  const s = [];
  s.push('<script>');
  s.push('var OG_TOK = ' + JSON.stringify(tok) + ';');
  s.push('var OG_EN = ' + (en ? 'true' : 'false') + ';');
  s.push('function ogPost(path, body, btn) {');
  s.push('  if (btn) btn.disabled = true;');
  s.push('  fetch("/organiser/" + encodeURIComponent(OG_TOK) + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) }).then(function (r) { return r.json(); }).then(function (d) {');
  s.push('    if (d && d.ok) location.reload(); else { alert(OG_EN ? "Failed — please try again." : "未能完成，請再試。"); if (btn) btn.disabled = false; }');
  s.push('  }).catch(function () { alert(OG_EN ? "Network error — please try again." : "網絡錯誤，請再試。"); if (btn) btn.disabled = false; });');
  s.push('}');
  s.push('function ogAckAll(btn) { ogPost("/ack", { all: true }, btn); }');
  s.push('function ogAck(id, btn) { ogPost("/ack", { id: id }, btn); }');
  s.push('function ogHold(id, btn) {');
  s.push('  var reason = document.getElementById("hold-reason-" + id).value;');
  s.push('  var until = document.getElementById("hold-until-" + id).value;');
  s.push('  if (!reason || !until) { alert(OG_EN ? "Please give a reason and a new deletion date." : "請填寫暫緩原因及新的刪除日期。"); return; }');
  s.push('  ogPost("/hold", { id: id, reason: reason, until: until }, btn);');
  s.push('}');
  s.push('</' + 'script>');
  return s.join('\n');
}
function organiserPage(lang, tok) {
  const cfg = configByToken(tok);
  if (!cfg) return null;
  const en = lang === 'en';
  const L = (zh, enT) => en ? enT : zh;
  const now = Date.now();
  const subs = subsStore.submissions.filter(s => s.key === cfg.key);
  // Opening this page IS delivery for every record not yet delivered (§3.3).
  let changed = false;
  for (const s of subs) if (!s.viewedAt) { markDelivered(cfg.key, s); s.viewedAt = now; changed = true; }
  if (changed) saveSoon('subs');
  subs.sort((a, b) => b.ts - a.ts);
  const defs = fieldDefs(cfg);
  const deliveredCount = subs.filter(s => deliveredAt(s) > 0).length;
  const rows = subs.map(s => {
    const del = recordDeleteAt(s);
    const daysLeft = Math.max(0, Math.ceil((del - now) / DAY));
    const warnAttr = daysLeft <= 7 ? ' style="color:#b01e1e' + (daysLeft <= 3 ? ';font-weight:700' : '') + '"' : '';
    const fieldRows = defs.filter(d => s.fields[d.k] !== '' && s.fields[d.k] != null).map(d =>
      '<div style="display:flex;gap:10px;font-size:14px;padding:3px 0"><span style="flex:none;width:130px;color:var(--dim)">' + esc(defLabel(d, en)) + '</span><span style="white-space:pre-wrap;word-break:break-word">' + esc(s.fields[d.k]) + '</span></div>').join('');
    let fileHtml = '';
    if (s.file) fileHtml = '<div style="margin-top:6px;font-size:14px"><a href="/organiser/' + encodeURIComponent(tok) + '/file/' + encodeURIComponent(s.id) + '">' + L('下載附件', 'Download attachment') + ' (' + esc(s.file.orig || 'file') + ')</a></div>';
    else if (s.fileDeletedAt) fileHtml = '<div style="margin-top:6px;font-size:13.5px;color:var(--dim)">' + L('附件已按保存期限刪除。', 'The attachment has been deleted per the retention period.') + '</div>';
    let holdHtml;
    if (s.holdUntil && s.holdUntil > now) {
      holdHtml = '<p style="font-size:13.5px;margin-top:8px">' + L('已暫緩刪除至 ', 'Deletion on hold until ') + fmtD(s.holdUntil) + (s.holdReason ? '（' + esc(s.holdReason) + '）' : '') + '</p>';
    } else {
      holdHtml = '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
        + '<input type="text" id="hold-reason-' + s.id + '" placeholder="' + L('暫緩原因（如：付款爭議）', 'Hold reason (e.g. payment dispute)') + '" maxlength="200" style="flex:1;min-width:180px">'
        + '<input type="date" id="hold-until-' + s.id + '">'
        + '<button type="button" class="btn btn-line" onclick="ogHold(\'' + s.id + '\', this)">' + L('暫緩刪除', 'Hold deletion') + '</button></div>';
    }
    return '<div class="panel" style="margin-top:12px">'
      + '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline"><strong style="font-size:15.5px">' + esc(s.fields.entrant_name || '') + '</strong>'
      + '<span style="font-size:13px;color:var(--dim)">' + fmtDT(s.ts) + (s.test ? ' · ' + L('測試', 'Test') : '') + (s.duplicate ? ' · ' + L('可能重複', 'Possible duplicate') : '') + '</span></div>'
      + '<div style="margin-top:6px">' + fieldRows + '</div>' + fileHtml
      + '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px;font-size:13.5px"><span class="pill on">' + esc(statusOf(s, en)) + '</span>'
      + '<span' + warnAttr + '>' + L('此記錄將於 ', 'This record will be deleted in ') + daysLeft + L(' 天後刪除', ' day(s)') + '</span>'
      + (s.ackAt ? '' : '<button type="button" class="btn btn-line" onclick="ogAck(\'' + s.id + '\', this)">' + L('確認收到', 'Confirm received') + '</button>')
      + '</div>' + holdHtml + '</div>';
  }).join('');
  const body = '<section class="sec" style="margin-top:26px"><div class="sec-head"><h2>' + esc(evtName(cfg, en)) + ' — ' + L('報名記錄', 'Entries') + '</h2><span class="line"></span></div>'
    + '<p class="sec-sub">' + esc(orgName(cfg, en)) + '</p>'
    + '<div class="panel"><p style="font-size:14.5px">' + (en
      ? subs.length + ' entries in total; ' + deliveredCount + ' delivered (viewed, exported or confirmed).'
      : '共 ' + subs.length + ' 份報名記錄，其中 ' + deliveredCount + ' 份已交付（已查看、匯出或確認）。') + '</p>'
    + '<p style="font-size:13.5px;color:var(--dim);margin-top:6px">' + L('資料保存：上載文件於交付後 7 天刪除；報名記錄於匯出後 7 天刪除，最長保留 30 天。每份記錄下方會顯示尚餘天數。資料一經匯出，保存責任歸主辦方，請自行備份。', 'Retention: uploaded files are deleted 7 days after delivery; entry records 7 days after export, and never kept beyond 30 days. Each record below shows its remaining days. Once exported, keeping the data is the organiser\u2019s responsibility — please keep your own backup.') + '</p>'
    + '<p style="font-size:13.5px;color:var(--dim);margin-top:6px">' + L('收費原則：主辦單位首屆免費使用報名渠道；其後每場收取定額服務費。服務費只涵蓋報名渠道服務，不影響賽事的展示次序或推介。', 'Fees: organisers use the entry channel free for their first edition; a flat per-event service fee applies thereafter. The fee covers the entry-channel service only and never affects listing order or recommendations.') + '</p>'
    + (cfg.tokenExpiresAt ? '<p style="font-size:13.5px;color:var(--dim);margin-top:6px">' + L('本頁連結有效期至 ', 'This page link is valid until ') + fmtD(cfg.tokenExpiresAt) + '。</p>' : '')
    + '<div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-red" href="/organiser/' + encodeURIComponent(tok) + '/csv" style="text-decoration:none">' + L('下載 CSV', 'Download CSV') + '</a>'
    + '<button type="button" class="btn btn-line" onclick="ogAckAll(this)">' + L('全部確認收到', 'Confirm all received') + '</button></div></div>'
    + (subs.length ? rows : '<div class="panel" style="margin-top:12px"><p>' + L('暫時未有報名。', 'No entries yet.') + '</p></div>')
    + '</section>' + organiserScript(tok, en);
  const html = shell.page({
    title: 'ALLEZ — ' + evtName(cfg, en) + L('報名記錄', ' — Entries'),
    page: 'entry', active: '', lang: lang, body: body,
    desc: en ? 'Entries for the organiser.' : '主辦方的報名記錄。'
  });
  return html.replace('</title>', '</title>\n<meta name="robots" content="noindex">');
}
function csvFor(cfg) {
  const defs = fieldDefs(cfg);
  const csvCell = v => { const s = String(v == null ? '' : v); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const headers = ['提交時間'].concat(defs.map(d => d.zh)).concat(['來源', '附件', '狀態', '重複', '測試']);
  const lines = [headers.map(csvCell).join(',')];
  const subs = subsStore.submissions.filter(s => s.key === cfg.key).slice().sort((a, b) => a.ts - b.ts);
  for (const s of subs) {
    const row = [fmtDT(s.ts)]
      .concat(defs.map(d => s.fields[d.k] == null ? '' : s.fields[d.k]))
      .concat(['ALLEZ', s.file ? '有' : (s.hadFile ? '已刪除' : ''), statusOf(s, false), s.duplicate ? '是' : '', s.test ? '是' : '']);
    lines.push(row.map(csvCell).join(','));
  }
  return '\uFEFF' + lines.join('\r\n');
}
function organiserCsv(tok) {
  const cfg = configByToken(tok);
  if (!cfg) return null;
  const csv = csvFor(cfg); // built BEFORE marking, so statuses are honest
  const now = Date.now();
  let changed = false;
  for (const s of subsStore.submissions) if (s.key === cfg.key && !s.exportedAt) { markDelivered(cfg.key, s); s.exportedAt = now; changed = true; }
  if (changed) saveSoon('subs');
  return { filename: 'allez-entries-' + cfg.key + '.csv', body: csv };
}
function organiserFile(tok, id) {
  const cfg = configByToken(tok);
  if (!cfg) return null;
  const s = subsStore.submissions.find(x => x.key === cfg.key && x.id === id);
  if (!s || !s.file) return null;
  const p = path.join(FILES_DIR, s.file.name);
  if (!p.startsWith(FILES_DIR)) return null;
  let data;
  try { data = fs.readFileSync(p); } catch (e) { return null; }
  if (!s.exportedAt) { markDelivered(cfg.key, s); s.exportedAt = Date.now(); saveSoon('subs'); }
  return { data: data, mime: s.file.mime, filename: s.file.orig || 'attachment' };
}
function organiserAck(tok, body) {
  const cfg = configByToken(tok);
  if (!cfg) return null;
  const now = Date.now();
  let changed = false;
  for (const s of subsStore.submissions) {
    if (s.key !== cfg.key) continue;
    if (!(body && body.all) && s.id !== (body && body.id)) continue;
    if (!s.ackAt) { markDelivered(cfg.key, s); s.ackAt = now; changed = true; }
  }
  if (changed) saveSoon('subs');
  return { ok: true };
}
function organiserHold(tok, body) {
  const cfg = configByToken(tok);
  if (!cfg) return null;
  const s = subsStore.submissions.find(x => x.key === cfg.key && x.id === (body && body.id));
  if (!s) return { error: 'not found' };
  const reason = D.stripUrls(String((body && body.reason) || '')).replace(/\s+/g, ' ').trim().slice(0, 200);
  const until = Date.parse(String((body && body.until) || '') + 'T23:59:59+08:00');
  if (!reason || isNaN(until) || until <= Date.now()) return { error: 'reason and a future date are required' };
  s.holdUntil = until;
  s.holdReason = reason;
  saveSoon('subs');
  return { ok: true };
}

// ---------- admin (ADMIN_TOKEN-guarded; wired in server.js) ----------
function adminConfigs() {
  return configsStore.configs.map(c => { const o = JSON.parse(JSON.stringify(c)); delete o.tokenHash; o.hasToken = !!c.tokenHash; return o; });
}
function adminSaveConfig(body) {
  if (!body || !body.key) return { error: 'key required' };
  const existing = getConfig(body.key);
  const cfg = cleanConfig(body, existing);
  if (!cfg.key || !cfg.eventName) return { error: 'key and eventName required' };
  const i = configsStore.configs.findIndex(c => c.key === cfg.key);
  if (i >= 0) configsStore.configs[i] = cfg; else configsStore.configs.push(cfg);
  saveSoon('configs');
  const o = JSON.parse(JSON.stringify(cfg));
  delete o.tokenHash;
  o.hasToken = !!cfg.tokenHash;
  return { ok: true, config: o };
}
function adminToken(body) {
  const cfg = getConfig(body && body.key);
  if (!cfg) return { error: 'unknown key' };
  const tok = crypto.randomBytes(32).toString('hex');
  cfg.tokenHash = hashToken(tok);
  const days = Math.min(365, Math.max(1, parseInt(body.days, 10) || 90));
  cfg.tokenExpiresAt = Date.now() + days * DAY;
  saveSoon('configs');
  return { ok: true, url: '/organiser/' + tok, expiresAt: cfg.tokenExpiresAt };
}
function adminRevoke(body) {
  const cfg = getConfig(body && body.key);
  if (!cfg) return { error: 'unknown key' };
  cfg.tokenHash = '';
  cfg.tokenExpiresAt = 0;
  saveSoon('configs');
  return { ok: true };
}
function adminDelete(body) {
  const i = subsStore.submissions.findIndex(s => s.id === (body && body.id));
  if (i < 0) return { error: 'unknown id' };
  const s = subsStore.submissions[i];
  if (s.file && s.file.name) deleteFileQuiet(s.file.name);
  subsStore.submissions.splice(i, 1);
  saveSoon('subs');
  return { ok: true };
}

/* Entrant-side lookup （查閱我的報名）: the confirmation token is the
   credential — the same secret that opens the confirmation page.
   Accepts the bare token or the full confirmation link. Returns
   only that one submission's own delivery state: never the entrant
   list, never another submission, never organiser data. */
const LOOKUP_DESC = {
  pending: ['主辦方尚未查看這份報名。', 'The organiser has not picked this entry up yet.'],
  viewed: ['主辦方已查看這份報名，處理中。', 'The organiser has viewed this entry and is processing it.'],
  exported: ['主辦方已匯出這份報名作處理。', 'The organiser has exported this entry for processing.'],
  ack: ['主辦方已確認收到這份報名，並會直接聯絡你跟進。', 'The organiser has confirmed receipt and will contact you directly.']
};
function handleLookup(body, en) {
  const raw = String((body && body.code) || '').trim();
  let token = raw;
  const marker = '/confirmation/';
  const mi = raw.indexOf(marker);
  if (mi >= 0) token = raw.slice(mi + marker.length);
  token = token.split(/[?#/\s]/)[0];
  if (!token || token.length < 16) return { error: en ? 'Enter the confirmation code from your confirmation page.' : '請輸入確認頁上的確認編號。' };
  for (const cfg of configsStore.configs) {
    const key = cfg.key;
    const sub = findByConfirm(key, token);
    if (!sub) continue;
    const state = sub.ackAt ? 'ack' : (sub.exportedAt ? 'exported' : (sub.viewedAt ? 'viewed' : 'pending'));
    return {
      ok: true,
      event: evtName(cfg, en),
      organiser: orgName(cfg, en),
      submittedAt: sub.ts || 0,
      status: statusOf(sub, en),
      statusDesc: LOOKUP_DESC[state][en ? 1 : 0],
      category: sub.category || '',
      quantity: sub.quantity || ''
    };
  }
  return { error: en ? 'No entry matches that code — check the code on your confirmation page and try again.' : '找不到對應的報名 — 請核對確認頁上的編號再試。' };
}
function lookupScript(en) {
  const s = [];
  s.push('<script>');
  s.push('var LK_EN = ' + (en ? 'true' : 'false') + ';');
  s.push('(function () {');
  s.push('var btn = document.getElementById("lk-btn"); var out = document.getElementById("lk-out"); var inp = document.getElementById("lk-code");');
  s.push('if (!btn || !out || !inp) return;');
  s.push('function esc2(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }');
  s.push('btn.addEventListener("click", function () {');
  s.push('  var code = inp.value.trim();');
  s.push('  if (!code) { out.textContent = LK_EN ? "Enter your confirmation code first." : "請先輸入確認編號。"; return; }');
  s.push('  btn.disabled = true; out.textContent = LK_EN ? "Looking up…" : "查閱中…";');
  s.push('  fetch("/api/entry-lookup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: code }) }).then(function (r) { return r.json(); }).then(function (d) {');
  s.push('    btn.disabled = false;');
  s.push('    if (!d || d.error) { out.textContent = (d && d.error) || (LK_EN ? "Lookup failed — please try again." : "查閱失敗，請再試。"); return; }');
  s.push('    var when = d.submittedAt ? new Date(d.submittedAt).toLocaleString(LK_EN ? "en-GB" : "zh-HK") : "";');
  s.push('    var h = "<div style=\\"border:1px solid var(--border);border-radius:10px;padding:12px 14px\\"><div style=\\"font-weight:800\\">" + esc2(d.event) + "</div>"');
  s.push('      + "<div style=\\"margin-top:4px\\">" + (LK_EN ? "Status: " : "狀態：") + "<strong>" + esc2(d.status) + "</strong></div>"');
  s.push('      + "<div style=\\"color:var(--dim);font-size:13.5px;margin-top:2px\\">" + esc2(d.statusDesc) + "</div>"');
  s.push('      + (when ? "<div style=\\"color:var(--dim);font-size:13.5px\\">" + (LK_EN ? "Submitted " : "提交時間 ") + esc2(when) + "</div>" : "")');
  s.push('      + (d.category ? "<div style=\\"color:var(--dim);font-size:13.5px\\">" + (LK_EN ? "Category: " : "組別：") + esc2(d.category) + "</div>" : "")');
  s.push('      + "</div>";');
  s.push('    out.innerHTML = h;');
  s.push('  }).catch(function () { btn.disabled = false; out.textContent = LK_EN ? "Network error — please try again." : "網絡錯誤，請再試。"; });');
  s.push('});');
  s.push('})();');
  s.push('</' + 'script>');
  return s.join('\n');
}
function lookupPanel(en) {
  const L = (zh, enT) => en ? enT : zh;
  return '<div class="panel" id="lookup" style="margin-top:14px"><h3 style="margin:0 0 6px;font-size:16px">' + L('查閱我的報名', 'Look up my entry') + '</h3>'
    + '<p style="font-size:13.5px;color:var(--dim);margin:0 0 10px">' + L('貼上確認頁的完整連結或確認編號，即可查看主辦方的處理進度。', 'Paste the full link or the code from your confirmation page to see how the organiser is handling your entry.') + '</p>'
    + '<div style="display:flex;gap:8px;flex-wrap:wrap"><input type="text" id="lk-code" placeholder="' + L('確認編號或確認頁連結', 'Confirmation code or page link') + '" style="flex:1 1 260px">'
    + '<button type="button" class="btn btn-ink" id="lk-btn">' + L('查閱', 'Look up') + '</button></div>'
    + '<div id="lk-out" style="margin-top:10px;font-size:14px"></div></div>'
    + lookupScript(en);
}

// Verified-participation lookup for the comment system (2026-12-17):
// the set of lowercased emails holding a non-test submission under any
// config that maps to the given race key (config key itself, or the
// config's raceKey field). Server-side use only — server.js turns a
// match into a boolean mark on the comment; the set never leaves.
function verifiedEmailsFor(raceKey) {
  const out = new Set();
  if (!raceKey) return out;
  const cfgKeys = new Set();
  for (const c of configsStore.configs) {
    if (c && (c.key === raceKey || c.raceKey === raceKey)) cfgKeys.add(c.key);
  }
  if (!cfgKeys.size) return out;
  for (const s of subsStore.submissions) {
    if (!s || s.test || !cfgKeys.has(s.key)) continue;
    const em = String((s.fields && s.fields.email) || '').trim().toLowerCase();
    if (em) out.add(em);
  }
  return out;
}

module.exports = {
  init, formPage, confirmationPage, entrySection, handleSubmit, readMultipart, handleLookup,
  organiserPage, organiserCsv, organiserFile, organiserAck, organiserHold,
  adminConfigs, adminSaveConfig, adminToken, adminRevoke, adminDelete, getConfig,
  verifiedEmailsFor
};
