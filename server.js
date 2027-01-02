// ALLEZ — own-server backend
// Zero dependencies. Node 18+ (uses global fetch).
// Holds the DeepSeek API key server-side only. The browser never sees it.
// All AI answers are grounded ONLY in races.json (the verified race data
// exported from the ALLEZ calendar). The model is instructed never to
// invent races, dates, fees or prize money.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mail = require('./mail');
const OGIMAGES = require('./ogimages');

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.DEEPSEEK_API_KEY || '';
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-flash';
const PUBLIC_DIR = path.join(__dirname, 'public');

// --- durable store directory. When DATA_DIR is set (on Render it points
// at the Persistent Disk mount, e.g. /var/data), the mutable JSON stores
// (stats, comments, reminders) live there so they survive redeploys and
// restarts. When unset, they stay beside this file as before. On boot, if
// a store file is missing in DATA_DIR but a legacy copy exists beside this
// file, the legacy copy is migrated over once (existing DATA_DIR files are
// never overwritten).
const DATA_DIR = process.env.DATA_DIR || '';
const STORE_DIR = DATA_DIR || __dirname;
if (DATA_DIR) { try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) { /* store writes are best-effort anyway */ } }
function storeFile(name) {
  const target = path.join(STORE_DIR, name);
  if (DATA_DIR && !fs.existsSync(target)) {
    const legacy = path.join(__dirname, name);
    if (fs.existsSync(legacy)) { try { fs.copyFileSync(legacy, target); } catch (e) { /* start fresh if the copy fails */ } }
  }
  return target;
}

const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'races.json'), 'utf8'));
const RACES = DATA.races || [];
// Time-limited price notes (early bird etc.) must not outlive their
// stated end date: a dated early-bird parenthetical is stripped in
// memory once its date has passed, so cards, search and the assistant
// context never show an expired offer. races.json on disk is untouched
// here (data corrections land in the file itself via the patrol).
(function stripExpiredEarlyBird() {
  const today = hkToday();
  const re = /[（(][^）)]*(?:早鳥|early bird)[^）)]*?(\d{4})[ 年\-/](\d{1,2})[ 月\-/](\d{1,2})[^）)]*[）)]/gi;
  for (const r of RACES) {
    for (const k of ['feeNote', 'feeNoteEn']) {
      if (!r[k]) continue;
      r[k] = r[k].replace(re, function (m, y, mo, d) {
        const end = y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        return end < today ? '' : m;
      }).replace(/\s{2,}/g, ' ').trim();
    }
  }
})();
// Guide-template flags (2026-12-18): most guideSteps are one of a
// handful of shared generic templates carried verbatim by dozens of
// races (measured: the guide texts fall into singleton sets — written
// for one race — and shared sets of 53–89 races; nothing in between).
// A guide whose exact text is carried by more than one race is a
// template, so the detail payload flags it guideGeneric /
// guideGenericEn and the client labels it 通用指南 / "General guide"
// instead of presenting it as race-specific reporting. Computed here
// at boot from the data itself — no hand-maintained list to drift,
// and races.json on disk is untouched.
(function flagGenericGuides() {
  const count = (field) => {
    const m = new Map();
    for (const r of RACES) {
      if (Array.isArray(r[field]) && r[field].length) {
        const k = JSON.stringify(r[field]);
        m.set(k, (m.get(k) || 0) + 1);
      }
    }
    return m;
  };
  const zh = count('guideSteps'), en = count('guideStepsEn');
  for (const r of RACES) {
    if (Array.isArray(r.guideSteps) && r.guideSteps.length) r.guideGeneric = (zh.get(JSON.stringify(r.guideSteps)) || 0) > 1;
    if (Array.isArray(r.guideStepsEn) && r.guideStepsEn.length) r.guideGenericEn = (en.get(JSON.stringify(r.guideStepsEn)) || 0) > 1;
  }
})();
const RANKINGS = JSON.parse(fs.readFileSync(path.join(__dirname, 'rankings.json'), 'utf8'));
const byKey = new Map(RACES.map(r => [r.sourceKey, r]));

// --- public catalogue scope (2026-12-16, Lau): the public catalogue
// shows only four sport categories — 跑步 (running, road), 田徑
// (athletics), 越野 (trail: sport 'running' with raceType 'trail') and
// 三鐵 (triathlon). Entries of every other sport stay in races.json
// untouched and are hidden here, at the serving layer, so restoring
// them later is a one-line change to VISIBLE_SPORTS. PUBLIC_RACES
// feeds every public surface: the JSON payloads, sitemap, ICS export,
// assistant/match/compare/checklist retrieval and detail pages.
const VISIBLE_SPORTS = new Set(['running', 'athletics', 'triathlon']);
// Per-race exception (2026-12-26): a shelved-sport race carrying
// cataloguePublic: true is public on its own. Used for HYROX Hong
// Kong — the one HYROX stop the catalogue lists publicly; every other
// shelved-sport entry stays hidden exactly as before.
const PUBLIC_RACES = RACES.filter(r => VISIBLE_SPORTS.has(r.sport) || r.cataloguePublic === true);
const publicByKey = new Map(PUBLIC_RACES.map(r => [r.sourceKey, r]));

// --- race payload variants, built once at boot (races.json is static
// for the life of the process, and every data change ships with a
// redeploy, so the JSON strings and ETags below are stable per boot).
// SLIM_FIELDS is the exact field set the client bootstrap consumes —
// list cards, fuzzy search, filters, calendar, countdowns, beginner
// list, /my — audited field-by-field against shell.js. Heavy
// detail-only fields (guideSteps, organiser notes, ballot dates,
// post-race URLs…) stay out of the slim payload; the full card on the
// detail page / SCHKM hub fetches its one race from /api/race/<key>.
// races.json itself is never modified here — only what is served.
const SLIM_FIELDS = ['sourceKey', 'nameZh', 'nameEn', 'region', 'sport', 'raceType', 'startDate', 'endDate', 'dateLabel', 'dateLabelEn', 'venue', 'venueEn', 'organiser', 'organiserEn', 'eventsNote', 'eventsNoteEn', 'entryMethod', 'entryMethodEn', 'qualifyNoteEn', 'feeNote', 'feeNoteEn', 'nameJa', 'organiserJa', 'venueJa', 'feeNoteJa', 'entryMethodJa', 'eventsNoteJa', 'qualifyNoteJa', 'nameKo', 'organiserKo', 'venueKo', 'feeNoteKo', 'entryMethodKo', 'eventsNoteKo', 'qualifyNoteKo', 'entryDeadline', 'entryStatus', 'certNote', 'note', 'noteEn', 'deep', 'sourceUrl', 'entryType', 'entryOpenDate', 'ballotOpenDate', 'ballotOpenMonth', 'ballotCloseDate', 'ballotResultDate', 'lastVerified', 'verifiedAt', 'qualifyNote', 'tbcKind', 'keyRace', 'payDeadline', 'payNote', 'payNoteEn', 'docsList', 'docsListEn', 'preracePack', 'deadlineTime', 'deadlineTz', 'deadlineTzEn', 'deadlineTimeHkt', 'openTime', 'openTz', 'openTzEn', 'openTimeHkt', 'ballotOpenTime', 'ballotOpenTz', 'ballotOpenTzEn', 'ballotOpenTimeHkt', 'ballotCloseTime', 'ballotCloseTz', 'ballotCloseTzEn', 'ballotCloseTimeHkt', 'ballotResultTime', 'ballotResultTz', 'ballotResultTzEn', 'ballotResultTimeHkt', 'startTime', 'startTimeEn', 'entryWindowOpen', 'entryWindowClose', 'entryWindowLabelZh', 'entryWindowLabelEn', 'entryWindowTzZh', 'entryWindowTzEn', 'openRouteNote', 'openRouteNoteEn', 'aliases', 'partialNote', 'partialNoteEn', 'deadlineLabelZh', 'deadlineLabelEn', 'entryRoutes', 'openSegments', 'fee', 'stages', 'coreTier'];
function slimRace(r) { const o = {}; for (const k of SLIM_FIELDS) if (r[k] !== undefined) o[k] = r[k]; o.hasPkg = hasLivePackageSrv(r); return o; }
function etagFor(str) { return '"' + crypto.createHash('sha1').update(str).digest('hex').slice(0, 20) + '"'; }
const RACES_JSON = JSON.stringify(Object.assign({}, DATA, { races: PUBLIC_RACES, count: PUBLIC_RACES.length }));
const RACES_ETAG = etagFor(RACES_JSON);
// Freshness markers (decided-queue, 2026-12-21): the stored document's
// generatedAt / sourceLastCheckedAt went stale (16 / 18 Dec) while the
// catalogue's lastVerified reached 21 Dec, so AI agents reading the
// full payload were told the data was older than it is. The markers
// are computed, never stored: sourceLastCheckedAt is the catalogue's
// maximum lastVerified, and the full-catalogue route stamps
// generatedAt at response time (its ETag stays over the data payload,
// like raceQueryResponse, so revalidation still works).
const MAX_LAST_VERIFIED = PUBLIC_RACES.reduce((m, r) => { const v = r.lastVerified || r.verifiedAt || ''; return v > m ? v : m; }, '');
function racesJsonNow() { return JSON.stringify(Object.assign({}, DATA, { generatedAt: new Date().toISOString(), sourceLastCheckedAt: MAX_LAST_VERIFIED || DATA.sourceLastCheckedAt, races: PUBLIC_RACES, count: PUBLIC_RACES.length })); }
const DATA_SLIM = Object.assign({}, DATA, { generatedAt: new Date().toISOString(), sourceLastCheckedAt: MAX_LAST_VERIFIED || DATA.sourceLastCheckedAt, races: PUBLIC_RACES.map(slimRace), count: PUBLIC_RACES.length });
const RACES_SLIM_JSON = JSON.stringify(DATA_SLIM);
const RACES_SLIM_ETAG = etagFor(RACES_SLIM_JSON);
const RANKINGS_JSON = JSON.stringify(RANKINGS);
const RANKINGS_ETAG = etagFor(RANKINGS_JSON);
const RACE_JSON_BY_KEY = new Map(PUBLIC_RACES.map(r => { const s = JSON.stringify(r); return [r.sourceKey, { json: s, etag: etagFor(s) }]; }));

// --- lightweight usage counters (aggregate counts only; no IPs or user
// agents are read or stored). The AI-referral counter below matches the
// Referer hostname against a fixed list of AI assistants in memory
// only — the referrer itself is never stored, just the per-source
// aggregate count. Persisted to stats.json in the store dir
// (DATA_DIR when set — see above — so counters survive redeploys).
const STATS_FILE = storeFile('stats.json');
const TRACK_EVENTS = ['view_rankings', 'use_match', 'use_filters', 'view_compact_toggle', 'profile_started', 'profile_completed', 'post_comment', 'view_partners', 'click_package', 'door_first', 'door_regular', 'door_elite', 'door_overseas', 'list_add', 'entered_mark', 'ical_export', 'outbound_entry', 'share_click', 'share_whatsapp', 'share_card', 'reminder_prompt', 'reminder_signup', 'coach_demand', 'share_match', 'ics_subscribe', 'member_register', 'member_login', 'view_running_class', 'submit_running_class', 'calc_to_profile', 'submit_entry', 'calendar_match_click'];
let stats = { startedAt: new Date().toISOString(), pageLoads: 0, endpoints: {}, events: {}, outbound: {}, aiReferrals: {}, days: {} };
try {
  const loaded = JSON.parse(fs.readFileSync(STATS_FILE, 'utf8'));
  if (loaded && typeof loaded === 'object') stats = Object.assign(stats, loaded);
} catch (e) { /* first run or unreadable file: start fresh */ }
function hkToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
let statsDirty = false, statsTimer = null;
function saveStats() {
  if (!statsDirty) return;
  statsDirty = false;
  try { fs.writeFileSync(STATS_FILE, JSON.stringify(stats)); } catch (e) { /* ephemeral fs: ignore */ }
}
function bump(bucket, name) {
  try {
    const day = hkToday();
    if (!stats.days[day]) stats.days[day] = { pageLoads: 0, endpoints: {}, events: {}, aiReferrals: {} };
    const d = stats.days[day];
    if (bucket === 'page') { stats.pageLoads++; d.pageLoads++; }
    else if (bucket === 'ai') {
      if (!stats.aiReferrals) stats.aiReferrals = {};
      if (!d.aiReferrals) d.aiReferrals = {};
      stats.aiReferrals[name] = (stats.aiReferrals[name] || 0) + 1; d.aiReferrals[name] = (d.aiReferrals[name] || 0) + 1;
    }
    else if (bucket === 'api') { stats.endpoints[name] = (stats.endpoints[name] || 0) + 1; d.endpoints[name] = (d.endpoints[name] || 0) + 1; }
    else if (bucket === 'event') { stats.events[name] = (stats.events[name] || 0) + 1; d.events[name] = (d.events[name] || 0) + 1; }
    else if (bucket === 'outbound') {
      if (!stats.outbound) stats.outbound = {};
      if (!d.outbound) d.outbound = {};
      stats.outbound[name] = (stats.outbound[name] || 0) + 1; d.outbound[name] = (d.outbound[name] || 0) + 1;
    }
    const keys = Object.keys(stats.days).sort();
    while (keys.length > 90) { delete stats.days[keys.shift()]; }
    statsDirty = true;
    if (!statsTimer) { statsTimer = setTimeout(() => { statsTimer = null; saveStats(); }, 1000); if (statsTimer.unref) statsTimer.unref(); }
  } catch (e) { /* counters must never break a request */ }
}

// --- AI-assistant referrals (agent-readability layer, 2026-12-19).
// When a visitor arrives from an AI assistant, that assistant has just
// cited ALLEZ as its source — the influence metric the AI-era strategy
// tracks. Explicit hostname list; the matched source name is the only
// thing counted (aggregate counts, see the stats note above).
const AI_REFERRER_HOSTS = [
  ['chatgpt.com', 'chatgpt'], ['chat.openai.com', 'chatgpt'],
  ['perplexity.ai', 'perplexity'], ['claude.ai', 'claude'],
  ['gemini.google.com', 'gemini'], ['copilot.microsoft.com', 'copilot'],
  ['deepseek.com', 'deepseek']
];
function aiReferrerOf(req) {
  try {
    const ref = String((req.headers && (req.headers.referer || req.headers.referrer)) || '');
    if (!ref) return null;
    const host = new URL(ref).hostname.toLowerCase();
    for (const [h, name] of AI_REFERRER_HOSTS) if (host === h || host.endsWith('.' + h)) return name;
    return null;
  } catch (e) { return null; }
}
// Every page-load call site goes through here so the AI-referral check
// runs exactly where a page load is counted — no more, no less.
function bumpPage(req) {
  bump('page');
  const ai = aiReferrerOf(req);
  if (ai) bump('ai', ai);
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

// --- participant comments （參賽後感）, one list per race. Persisted to
// comments.json in the store dir (DATA_DIR when set, so comments survive
// redeploys) with the same best-effort pattern as stats.json (debounced
// write; storage failures never break a request). Each comment carries an
// id + timestamp so individual comments can be removed later (no
// moderation UI in v1).
const COMMENTS_FILE = storeFile('comments.json');
const COMMENT_TAGS = ['完成', 'PB', '第一次參加', '志願者', '完賽', '第一次參賽'];
// Optional "toughest part" segment tag on race comments (2026-12-17).
const COMMENT_SEGS = ['頭段', '中段', '尾段', '補給', '天氣', '其他'];
// Optional self-reported finish-time band, shown beside the commenter's name
// so star ratings carry the reviewer's level as context. Free text is never
// accepted — only these fixed bands.
const COMMENT_BANDS = ['前三名', '前十名', '前 50 名', '順利完成', '不便透露', '全馬 3 小時內', '全馬 3–4 小時', '全馬 4–5 小時', '全馬 5 小時以上', '半馬 2 小時內', '半馬 2 小時以上', '10K 1 小時內', '10K 1 小時以上', '其他距離／項目'];
let commentsStore = { comments: [] };
try {
  const loadedC = JSON.parse(fs.readFileSync(COMMENTS_FILE, 'utf8'));
  if (loadedC && Array.isArray(loadedC.comments)) commentsStore = loadedC;
} catch (e) { /* first run or unreadable file: start empty */ }
let commentsDirty = false, commentsTimer = null;
function saveComments() {
  if (!commentsDirty) return;
  commentsDirty = false;
  try { fs.writeFileSync(COMMENTS_FILE, JSON.stringify(commentsStore)); } catch (e) { /* ephemeral fs: ignore */ }
}
function markCommentsDirty() {
  commentsDirty = true;
  if (!commentsTimer) { commentsTimer = setTimeout(() => { commentsTimer = null; saveComments(); }, 1000); if (commentsTimer.unref) commentsTimer.unref(); }
}

// --- deadline-reminder signups: email + the race they want reminding about.
// Persisted to reminders.json in the store dir (DATA_DIR when set, so
// signups survive redeploys) with the same best-effort pattern as comments.
// As a belt-and-braces measure, set REMINDER_WEBHOOK_URL to forward every
// signup to a durable service (mailing-list provider / sheet webhook) the
// moment it arrives; signups can also be harvested via
// GET /api/reminders/export (ADMIN_TOKEN). Signups are never exposed by
// /api/stats (count only).
const REMINDERS_FILE = storeFile('reminders.json');
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const REMINDER_WEBHOOK_URL = process.env.REMINDER_WEBHOOK_URL || '';
let remindersStore = { signups: [] };
try {
  const loadedR = JSON.parse(fs.readFileSync(REMINDERS_FILE, 'utf8'));
  if (loadedR && Array.isArray(loadedR.signups)) remindersStore = loadedR;
} catch (e) { /* first run or unreadable file: start empty */ }
function saveReminders() {
  try { fs.writeFileSync(REMINDERS_FILE, JSON.stringify(remindersStore)); } catch (e) { /* ephemeral fs: ignore */ }
}
// Lifecycle stages a signup can cover. Dates are ALWAYS derived here
// from the race record — the client only names the stages it wants, so a
// stored stage date can never disagree with the published race data.
/* Server mirror of the client's entryPhase/window rules (shell.js):
   a stored multi-round window decides upcoming/open/closed by the
   clock, and a future opening date beats a stored "open". Reminder
   stages, the entry pack, status notices and the assistant context
   all read this, so an email can never claim entries are open in a
   gap between rounds. */
/* ==== wave 13 shared block — stage instants + fee-publication guard ====
   This block is IDENTICAL in server.js, shell.js (client script) and
   tools/consistency-check.js. Keep all three copies in sync.
   A stage (entry deadline / ballot close / opening) that carries a
   verified local time flips at that moment, not at the end of its
   date: the instant is computed from the stored timezone label, or
   from the stored Hong Kong-time conversion when no label maps.
   A stage with no computable time returns null and keeps the
   long-standing date behaviour (open through the deadline day).
   feeClaimsUnpublished: a fee note whose own claim is that the
   current fee is unpublished, with every amount it carries sitting
   inside a parenthesis (prior-year reference prices), is NOT a
   price — derivations must return nothing for it, so no surface can
   render an estimate the organiser never published for this edition. */
var STAGE_TZ_ZONES = {
  '香港時間': 'Asia/Hong_Kong', 'Hong Kong time': 'Asia/Hong_Kong',
  '台灣時間': 'Asia/Taipei', 'Taiwan time': 'Asia/Taipei',
  '中國時間': 'Asia/Shanghai', 'China time': 'Asia/Shanghai',
  '新加坡時間': 'Asia/Singapore', 'Singapore time': 'Asia/Singapore',
  '日本時間': 'Asia/Tokyo', 'Japan time': 'Asia/Tokyo',
  '韓國時間': 'Asia/Seoul', 'Korea time': 'Asia/Seoul',
  '越南時間': 'Asia/Ho_Chi_Minh', 'Vietnam time': 'Asia/Ho_Chi_Minh',
  '泰國時間': 'Asia/Bangkok', 'Thailand time': 'Asia/Bangkok',
  '印度時間': 'Asia/Kolkata', 'India time': 'Asia/Kolkata', 'India time (IST)': 'Asia/Kolkata',
  '意大利時間': 'Europe/Rome', 'Italy time': 'Europe/Rome',
  '西班牙時間': 'Europe/Madrid', 'Spain time': 'Europe/Madrid',
  '中歐時間': 'Europe/Amsterdam', 'Central European Time': 'Europe/Amsterdam',
  '波蘭時間': 'Europe/Warsaw', 'Poland time': 'Europe/Warsaw',
  '英國時間': 'Europe/London', 'UK time': 'Europe/London', 'British time': 'Europe/London',
  '澳洲東部時間': 'Australia/Sydney', 'Australian Eastern Time': 'Australia/Sydney',
  '土耳其時間': 'Europe/Istanbul', 'Turkey time': 'Europe/Istanbul',
  '太平洋時間': 'America/Los_Angeles', 'Pacific Time': 'America/Los_Angeles', 'PT': 'America/Los_Angeles',
  // Wave C (critique fix, 2026-12-19): labels the catalogue already
  // carries but the map missed — without a zone, stageInstantMs fell
  // back to reading the stored Hong Kong clock on the LOCAL date, so
  // a conversion that crosses midnight (e.g. Boston's 17:00 Eastern
  // close = 05:00 Hong Kong NEXT day) produced an instant a day
  // early, and the display could not show the shifted Hong Kong date.
  // Each mapping below reproduces the record's own stored Hong Kong
  // clock exactly. 中部時間 is Mexico Central on the only record that
  // carries it (Puerto Vallarta); the US reading lives under
  // 美國中部時間 / US Central Time, and the Chinese label is looked
  // up first, so Puerto Vallarta resolves to Mexico City.
  '美東時間': 'America/New_York', 'Eastern Time': 'America/New_York',
  '美國中部時間': 'America/Chicago', 'US Central Time': 'America/Chicago',
  '中部時間': 'America/Mexico_City', 'Central Time': 'America/Chicago',
  '中歐夏令時間': 'Europe/Amsterdam', 'CEST': 'Europe/Amsterdam',
  '南非時間': 'Africa/Johannesburg', 'South Africa time': 'Africa/Johannesburg'
};
function zonedInstantMs(dateStr, timeStr, zone) {
  var dp = String(dateStr || '').slice(0, 10).split('-'), tp = String(timeStr || '').split(':');
  if (dp.length < 3 || tp.length < 2) return null;
  var guess = Date.UTC(+dp[0], +dp[1] - 1, +dp[2], +tp[0], +tp[1]);
  if (isNaN(guess)) return null;
  function offsetAt(ms) {
    try {
      var parts = {};
      new Intl.DateTimeFormat('en-US', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).forEach(function (x) { parts[x.type] = x.value; });
      return Date.UTC(+parts.year, +parts.month - 1, +parts.day, (+parts.hour) % 24, +parts.minute, +parts.second) - ms;
    } catch (e) { return null; }
  }
  var off = offsetAt(guess);
  if (off === null) return null;
  var inst = guess - off, off2 = offsetAt(inst);
  if (off2 !== null && off2 !== off) inst = guess - off2;
  return inst;
}
function stageInstantMs(dateStr, timeStr, tzLabel, tzEnLabel, timeHktStr) {
  if (!dateStr || !timeStr) return null;
  var zone = STAGE_TZ_ZONES[String(tzLabel || '')] || STAGE_TZ_ZONES[String(tzEnLabel || '')] || null;
  if (zone) return zonedInstantMs(dateStr, timeStr, zone);
  if (timeHktStr) {
    var t = Date.parse(String(dateStr).slice(0, 10) + 'T' + String(timeHktStr).slice(0, 5) + ':00+08:00');
    return isNaN(t) ? null : t;
  }
  return null;
}
/* STRUCTURED-FIRST (fee/stage migration, 2026-12-19): a record that
   carries a structured stages[] list answers stage-instant questions
   from it; the flat fields below remain the fallback for records
   whose stages are still null. stageOf returns the first stage of
   the given kind, or null. */
function stageOf(r, kind) {
  if (!r || !Array.isArray(r.stages)) return null;
  for (var i = 0; i < r.stages.length; i++) if (r.stages[i].kind === kind && !r.stages[i].reference) return r.stages[i];
  return null;
}
function closingInstantMs(r) {
  var ecS = stageOf(r, 'entry-close'), bcS = stageOf(r, 'ballot-close');
  if (ecS) {
    var ts = stageInstantMs(ecS.date, ecS.time, ecS.tzLabelZh, ecS.tzLabelEn, ecS.timeHkt);
    if (ts !== null) return ts;
    if (bcS && ecS.date === bcS.date) return stageInstantMs(bcS.date, bcS.time, bcS.tzLabelZh, bcS.tzLabelEn, bcS.timeHkt);
    return null;
  }
  if (!r.entryDeadline && bcS) return stageInstantMs(bcS.date, bcS.time, bcS.tzLabelZh, bcS.tzLabelEn, bcS.timeHkt);
  if (r.entryDeadline) {
    var t = stageInstantMs(r.entryDeadline, r.deadlineTime, r.deadlineTz, r.deadlineTzEn, r.deadlineTimeHkt);
    if (t !== null) return t;
    if (r.ballotCloseDate && r.entryDeadline === r.ballotCloseDate) return stageInstantMs(r.ballotCloseDate, r.ballotCloseTime, r.ballotCloseTz, r.ballotCloseTzEn, r.ballotCloseTimeHkt);
    return null;
  }
  if (r.ballotCloseDate) return stageInstantMs(r.ballotCloseDate, r.ballotCloseTime, r.ballotCloseTz, r.ballotCloseTzEn, r.ballotCloseTimeHkt);
  return null;
}
function openingInstantMs(r) {
  var boS = stageOf(r, 'ballot-open'), eoS = stageOf(r, 'entry-open');
  if (boS) return stageInstantMs(boS.date, boS.time, boS.tzLabelZh, boS.tzLabelEn, boS.timeHkt);
  if (!r.ballotOpenDate && eoS) return stageInstantMs(eoS.date, eoS.time, eoS.tzLabelZh, eoS.tzLabelEn, eoS.timeHkt);
  if (r.ballotOpenDate) return stageInstantMs(r.ballotOpenDate, r.ballotOpenTime, r.ballotOpenTz, r.ballotOpenTzEn, r.ballotOpenTimeHkt);
  if (r.entryOpenDate) return stageInstantMs(r.entryOpenDate, r.openTime, r.openTz, r.openTzEn, r.openTimeHkt);
  return null;
}
function firstSegmentInstantMs(r) {
  // Wave A (critique fix, 2026-12-19): a segmented opening (Amsterdam:
  // half 10:00 / marathon 12:00 / 7.5K 14:00 CET) makes the race
  // enterable from the FIRST segment's instant. The phase engine used
  // to gate on the headline entry-open stage alone, so the API, the
  // cards and the detail page disagreed for hours on opening day.
  // Structured segment stages first; the flat openSegments list (on
  // the entry-open date) is the fallback. Null when the race has no
  // segments or none of them carries a resolvable instant.
  let best = null;
  const consider = t => { if (t !== null && (best === null || t < best)) best = t; };
  if (r && Array.isArray(r.stages)) {
    for (const s of r.stages) {
      if (s && s.kind === 'entry-open-segment') consider(stageInstantMs(s.date, s.time, s.tzLabelZh, s.tzLabelEn, s.timeHkt));
    }
  }
  if (best === null && r && Array.isArray(r.openSegments) && r.openSegments.length) {
    const od = entryOpenDateSrv(r);
    if (od) for (const s of r.openSegments) consider(stageInstantMs(od, s.time, s.tz, s.tzEn, s.timeHkt));
  }
  return best;
}
function feeClaimsUnpublished(f) {
  var s = String(f || '');
  if (!s) return false;
  var claim = /(報名費|費用)(金額)?(官方)?(未有公布|未公布|尚未公布|未有公佈|尚未公佈)/.test(s)
    || /(未有公布|未公布|尚未公布)(報名費|費用)/.test(s)
    || /fees? (are |is )?not (yet )?(published|announced)/i.test(s)
    || /fees? not yet (published|announced)/i.test(s)
    || /has not published[^。]{0,40}fee/i.test(s)
    || /not yet (published|announced)[^。]{0,40}fees?/i.test(s);
  if (!claim) return false;
  var bare = s.replace(/[（(][^（）()]*[）)]/g, ' ');
  return !/(US[$]|HK[$]|NT[$]|JP¥|A[$]|NZ[$]|S[$]|€|£|¥|USD|EUR|GBP|AUD|JPY|KRW|TWD|SGD|CNY|RMB|THB|CHF|CAD|INR|PHP|VND|IDR|DKK|SEK|NOK|ISK|QAR|AED|RM)[ ]?[0-9]/.test(bare);
}
/* ==== end wave 13 shared block ==== */

/* STRUCTURED-FIRST (fee/stage migration, 2026-12-19): whether the
   fee is officially unpublished is a stored fact on migrated
   records (fee.status); the prose guard remains the fallback. */
function feeUnpublishedRace(r) {
  if (r && r.fee) return r.fee.status === 'unannounced';
  return feeClaimsUnpublished(r ? r.feeNote : '');
}

function entryWindowSrv(r) {
  // STRUCTURED-FIRST: the entry-window stage carries the same ISO
  // instants the flat fields carry; flat fields are the fallback.
  const ws = stageOf(r, 'entry-window');
  if (ws) {
    const o = Date.parse(ws.openInstant), c = Date.parse(ws.closeInstant);
    if (isNaN(o) || isNaN(c) || c < o) return null;
    return { open: o, close: c };
  }
  if (!r.entryWindowOpen || !r.entryWindowClose) return null;
  const o = Date.parse(r.entryWindowOpen), c = Date.parse(r.entryWindowClose);
  if (isNaN(o) || isNaN(c) || c < o) return null;
  return { open: o, close: c };
}
function entryOpenDateSrv(r) {
  // STRUCTURED-FIRST: window / ballot-open / entry-open stage dates,
  // each falling back to its flat field when the stage is absent.
  if (entryWindowSrv(r)) {
    const ws = stageOf(r, 'entry-window');
    return String(ws ? ws.openInstant : r.entryWindowOpen).slice(0, 10);
  }
  const boS = stageOf(r, 'ballot-open');
  if (boS && boS.date) return boS.date;
  if (r.ballotOpenDate) return r.ballotOpenDate;
  const eoS = stageOf(r, 'entry-open');
  if (eoS && eoS.date) return eoS.date;
  return r.entryOpenDate || null;
}
/* Bridge Turn 13 (R118): server twin of shell.js routeStatusOf for
   the one question the phase machine needs — is any stored route
   open right now (its own window, time-aware where a time is stored)? */
function hasOpenRouteSrv(r) {
  if (!Array.isArray(r.entryRoutes)) return false;
  const today = hkToday();
  return r.entryRoutes.some(rt => {
    if (!rt || rt.soldOut || rt.status === 'sold_out' || rt.status === 'soldout') return false;
    if (rt.closeDate) {
      const cms = stageInstantMs(rt.closeDate, rt.closeTime, rt.closeTz, rt.closeTzEn, rt.closeTimeHkt);
      if (cms !== null ? Date.now() > cms : rt.closeDate < today) return false;
    }
    if (rt.openDate) {
      const oms = stageInstantMs(rt.openDate, rt.openTime, rt.openTz, rt.openTzEn, rt.openTimeHkt);
      if (oms !== null ? Date.now() < oms : rt.openDate > today) return false;
    }
    if (rt.status === 'closed' || rt.status === 'pending') return false;
    return rt.status === 'open' || !!rt.openDate || !!rt.closeDate;
  });
}
/* Bridge Turn 57 (R225, mirror of shell.js stageRouteOpenNow): a
   route window stored only as paired route-open / route-close
   stages (Nagoya's elite/qualifying entry) is a live route too. */
function stageRouteOpenNowSrv(r) {
  if (!Array.isArray(r.stages)) return false;
  const opens = {}, closes = {};
  for (const s of r.stages) { if (!s || !s.routeType) continue; if (s.kind === 'route-open') opens[s.routeType] = s; else if (s.kind === 'route-close') closes[s.routeType] = s; }
  const today = hkToday();
  for (const tp of Object.keys(closes)) {
    const o = opens[tp], c = closes[tp]; if (!o || !c) continue;
    const oms = stageInstantMs(o.date, o.time, o.tzLabelZh, o.tzLabelEn, o.timeHkt);
    const cms = stageInstantMs(c.date, c.time, c.tzLabelZh, c.tzLabelEn, c.timeHkt);
    if (oms !== null && cms !== null) { if (Date.now() >= oms && Date.now() <= cms) return true; continue; }
    if (o.date <= today && c.date >= today) return true;
  }
  return false;
}
function anyRouteOpenSrv(r) { return hasOpenRouteSrv(r) || stageRouteOpenNowSrv(r); }
/* Bridge Turn 57 (R225): routes stored only as paired stage windows,
   in entryRoutes shape, for the agentRace projection. */
function derivedStageRoutesSrv(r) {
  if (!Array.isArray(r.stages)) return [];
  const have = new Set((Array.isArray(r.entryRoutes) ? r.entryRoutes : []).map(x => x && x.type).filter(Boolean));
  const pairs = {};
  for (const s of r.stages) { if (!s || !s.routeType || (s.kind !== 'route-open' && s.kind !== 'route-close')) continue; (pairs[s.routeType] = pairs[s.routeType] || {})[s.kind] = s; }
  const out = [];
  for (const tp of Object.keys(pairs)) {
    const o = pairs[tp]['route-open'], c = pairs[tp]['route-close'];
    if (!o || !c || have.has(tp)) continue;
    out.push({ type: tp, nameZh: c.labelZh || o.labelZh || null, nameEn: c.labelEn || o.labelEn || null,
      openDate: o.date, openTime: o.time || null, openTzEn: o.tzLabelEn || null, openTimeHkt: o.timeHkt || null,
      closeDate: c.date, closeTime: c.time || null, closeTzEn: c.tzLabelEn || null, closeTimeHkt: c.timeHkt || null });
  }
  return out;
}
function entryPhaseSrv(r) {
  const w = entryWindowSrv(r);
  if (w) {
    const nowMs = Date.now();
    if (nowMs < w.open) return 'upcoming';
    if (nowMs <= w.close) return r.entryType === 'ballot' ? 'ballot-open' : 'open';
    return 'closed';
  }
  if (r.entryStatus === 'closed' || r.entryStatus === 'soldout') return 'closed';
  let effDl = r.entryDeadline || (r.entryType === 'ballot' ? r.ballotCloseDate : null);
  // Bridge R70 (mirror of shell.js): a partial race's headline deadline
  // can be past while a stored route is still open — measure the
  // LATEST verified closing on the record before flipping to closed.
  if (r.entryStatus === 'partial') {
    let lat = effDl;
    const ecSt = stageOf(r, 'entry-close'), bcSt = stageOf(r, 'ballot-close');
    if (ecSt && ecSt.date && (!lat || ecSt.date > lat)) lat = ecSt.date;
    if (bcSt && bcSt.date && (!lat || bcSt.date > lat)) lat = bcSt.date;
    if (Array.isArray(r.entryRoutes)) for (const rt of r.entryRoutes) { if (rt.closeDate && (!lat || rt.closeDate > lat)) lat = rt.closeDate; }
    if (Array.isArray(r.stages)) for (const sc of r.stages) { if (sc && sc.kind === 'route-close' && sc.date && (!lat || sc.date > lat)) lat = sc.date; }
    if (lat && lat >= hkToday()) effDl = lat;
  }
  // Wave 13: a stage carrying a verified time flips at that moment,
  // not at the end of its date — the HKAAA pre-season trial kept
  // showing open for three hours after its 14:00 close because the
  // phase only compared dates. closingInstantMs returns null for
  // date-only stages, which keep the date comparison below.
  const closeMs = closingInstantMs(r);
  // Bridge R200/R201: for a partial race the ballot close is NOT the
  // final closing — groups still open first-come (Lavaredo 10K;
  // Mont-Blanc 10K / Vertical KM / Young Race / Mini-Cross) carry no
  // deadline and stay open until full, so the ballot-close instant
  // must not stamp the whole race closed. The R70 latest-closing
  // measure (effDl) decides instead: a partial race is closed only
  // when every verified closing on the record has passed and no
  // stored route is open now.
  if (r.entryStatus === 'partial') {
    if (!anyRouteOpenSrv(r) && effDl && effDl < hkToday()) return 'closed';
  }
  else if (closeMs !== null) { if (Date.now() > closeMs) return anyRouteOpenSrv(r) ? 'partial' : 'closed'; }
  else if (effDl && effDl < hkToday()) return 'closed';
  const od = entryOpenDateSrv(r);
  if (od && od > hkToday()) {
    // Bridge Turn 13 (R118, mirror of shell.js entryPhase): a stored
    // route that is open NOW (UTMB PTL team applications, open while
    // the main ballot is still weeks away) makes the race partially
    // enterable today — the future headline opening must not stamp
    // the whole race as not yet open.
    if (hasOpenRouteSrv(r)) return 'partial';
    return 'upcoming';
  }
  // Wave A: segmented openings flip at the first segment's instant,
  // not the headline entry-open stage — one story across API, cards
  // and detail page (see firstSegmentInstantMs).
  const segMs = firstSegmentInstantMs(r);
  if (segMs !== null) {
    if (Date.now() < segMs) return 'upcoming';
    // Bridge Turn 49 (R217, mirror of shell.js): a stored partial stays
    // partial once its segments open.
    if (r.entryStatus === 'partial') return 'partial';
    return r.entryType === 'ballot' ? 'ballot-open' : 'open';
  }
  const openMs = openingInstantMs(r);
  if (openMs !== null && od && od === hkToday() && Date.now() < openMs) return 'upcoming';
  // Bridge R310 (mirror of shell.js entryPhase): a stored "tbc"
  // whose verified opening instant has passed is open.
  if (r.entryStatus === 'tbc' && openMs !== null && Date.now() >= openMs) return r.entryType === 'ballot' ? 'ballot-open' : 'open';
  const openSupported = !!(r.entryDeadline || r.ballotCloseDate || r.ballotOpenDate || r.lastVerified || r.verifiedAt);
  // Bridge Turn 14 (R123, mirror of shell.js): headline deadline ==
  // ballot close with the ballot window open today => ballot-open.
  if (r.entryStatus === 'open' && openSupported && r.ballotOpenDate && r.ballotCloseDate && r.entryDeadline && r.entryDeadline === r.ballotCloseDate && r.ballotOpenDate <= hkToday() && r.ballotCloseDate >= hkToday()) return 'ballot-open';
  if (r.entryStatus === 'open' && openSupported) return r.entryType === 'ballot' ? 'ballot-open' : 'open';
  // Partial entry (wave 11, mirror of shell.js): headline distances
  // full/closed, some distances still take general entries.
  if (r.entryStatus === 'partial' && openSupported) return 'partial';
  if (od) return 'upcoming';
  if (r.tbcKind === 'upcoming') return 'upcoming';
  if (r.tbcKind === 'unannounced') return 'unannounced';
  if (r.tbcKind === 'unchecked') return 'unchecked';
  return (r.lastVerified || r.verifiedAt) ? 'unannounced' : 'unchecked';
}
function entryWindowTextSrv(r, en) {
  const w = entryWindowSrv(r);
  if (!w) return '';
  const oStr = String(r.entryWindowOpen), cStr = String(r.entryWindowClose);
  const oDate = oStr.slice(0, 10), oTime = oStr.slice(11, 16), cTime = cStr.slice(11, 16);
  const label = en ? (r.entryWindowLabelEn || r.entryWindowLabelZh || '') : (r.entryWindowLabelZh || '');
  const tz = en ? (r.entryWindowTzEn || r.entryWindowTzZh || '') : (r.entryWindowTzZh || '');
  const hkParts = t => {
    try {
      const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      const parts = {}; f.formatToParts(new Date(t)).forEach(x => { parts[x.type] = x.value; });
      return { date: parts.year + '-' + parts.month + '-' + parts.day, time: parts.hour + ':' + parts.minute };
    } catch (e) { return null; }
  };
  const hkO = hkParts(w.open), hkC = hkParts(w.close);
  const md = d => en ? (Number(d.slice(8, 10)) + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(d.slice(5, 7)) - 1]) : (Number(d.slice(5, 7)) + '月' + Number(d.slice(8, 10)) + '日');
  let hkTxt = '';
  if (hkO && hkC) {
    const hkRange = (hkO.date !== oDate ? md(hkO.date) + ' ' : '') + hkO.time + '–' + (hkC.date !== hkO.date ? md(hkC.date) + ' ' : '') + hkC.time;
    hkTxt = en ? ' (' + hkRange + ' Hong Kong time)' : '（香港 ' + hkRange + '）';
  }
  const upcoming = entryPhaseSrv(r) === 'upcoming';
  if (en) return (upcoming ? 'Next round: ' : '') + (label ? label + ', ' : '') + md(oDate) + ', ' + oTime + '–' + cTime + (tz ? ' ' + tz : '') + hkTxt;
  return (upcoming ? '下一輪：' : '') + (label ? label + ' ' : '') + md(oDate) + ' ' + oTime + '–' + cTime + (tz ? ' ' + tz : '') + hkTxt;
}
// STRUCTURED-FIRST (fee/stage migration, 2026-12-19): reminder stage
// dates come from stages[] when the record carries them; each flat
// field remains the fallback for records whose stages are still null.
function stageDateSrv(r, kind) {
  const s = stageOf(r, kind);
  return (s && s.date) ? s.date : null;
}
const REMINDER_STAGE_DATES = {
  open: r => entryOpenDateSrv(r),
  ballotClose: r => stageDateSrv(r, 'ballot-close') || r.ballotCloseDate || null,
  results: r => stageDateSrv(r, 'ballot-result') || r.ballotResultDate || null,
  deadline: r => stageDateSrv(r, 'entry-close') || r.entryDeadline || null,
  payment: r => stageDateSrv(r, 'payment-deadline') || r.payDeadline || null
};
function reminderStagesFor(body, race) {
  if (!Array.isArray(body.stages)) return null;
  const out = [];
  for (const name of body.stages) {
    const fn = REMINDER_STAGE_DATES[String(name)];
    if (!fn) continue;
    const date = fn(race);
    if (date && !out.some(s => s.stage === String(name))) out.push({ stage: String(name), date: date });
  }
  return out.length ? out : null;
}
const reminderLastPost = new Map();
const lookupHits = new Map(); // ip -> [ts] for /api/entry-lookup throttling
// Wave 14 anti-abuse for reminder signups. Already in place before
// this wave: a honeypot field, a 5-second per-IP throttle and
// duplicate-signup merging. What was missing: any ceiling on VOLUME —
// one IP could subscribe arbitrary third-party addresses all day.
// Now: sliding windows per IP (20 new signups / hour) and per email
// address (30 new signups / day), counted on new signups only, so a
// burst of signups for someone else's inbox stops early.
const reminderIpHits = new Map(); // ip -> [ts]
const reminderEmailHits = new Map(); // email -> [ts]
function reminderWindow(map, key, now, spanMs, max) {
  const fresh = (map.get(key) || []).filter(t => now - t < spanMs);
  if (fresh.length >= max) { map.set(key, fresh); return false; }
  fresh.push(now); map.set(key, fresh);
  if (map.size > 5000) map.clear();
  return true;
}
function handleReminderPost(body, req) {
  if (body.website) return { ok: true }; // honeypot: silently drop bots
  const email = String(body.email || '').trim().toLowerCase();
  const raceKey = String(body.raceKey || '');
  const race = byKey.get(raceKey);
  if (!race) return { error: isEn(body) ? 'Race not found.' : '找不到這場賽事。' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return { error: isEn(body) ? 'That email format looks wrong — please check it.' : 'email 格式不正確，請再檢查。' };
  const clientKey = String((req.socket && req.socket.remoteAddress) || 'unknown');
  const now = Date.now();
  if (now - (reminderLastPost.get(clientKey) || 0) < 5000) return { error: isEn(body) ? 'Too fast — wait a few seconds and try again.' : '太快了，等幾秒再試。' };
  reminderLastPost.set(clientKey, now);
  const isNewSignup = !remindersStore.signups.some(x => x.email === email && x.raceKey === raceKey);
  if (isNewSignup) {
    if (!reminderWindow(reminderIpHits, clientKey, now, 3600000, 20)) return { error: isEn(body) ? 'Too many signups from this connection — please try again later.' : '這個連線的登記次數過多，請稍後再試。' };
    if (!reminderWindow(reminderEmailHits, email, now, 86400000, 30)) return { error: isEn(body) ? 'That email address has reached its signup limit for today.' : '這個電郵地址今日的登記次數已達上限。' };
  }
  const stages = reminderStagesFor(body, race);
  const existing = remindersStore.signups.find(x => x.email === email && x.raceKey === raceKey);
  if (existing) {
    const langNow = isEn(body) ? 'en' : 'zh';
    if (existing.lang !== langNow) { existing.lang = langNow; saveReminders(); }
    if (stages) {
      const have = new Set((existing.stages || []).map(s => s.stage));
      let changed = false;
      for (const s of stages) if (!have.has(s.stage)) { (existing.stages = existing.stages || []).push(s); changed = true; }
      if (changed) saveReminders();
    }
    return { ok: true, already: true };
  }
  const signup = {
    email: email, raceKey: raceKey,
    raceName: race.nameZh || race.nameEn || '',
    entryDeadline: race.entryDeadline || null,
    source: ['want', 'outbound', 'openings', 'lifecycle', 'next', 'more'].includes(String(body.source)) ? String(body.source) : 'want',
    lang: isEn(body) ? 'en' : 'zh',
    ts: now
  };
  if (stages) signup.stages = stages;
  remindersStore.signups.push(signup);
  saveReminders();
  bump('event', 'reminder_signup');
  if (REMINDER_WEBHOOK_URL) {
    fetch(REMINDER_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(signup) }).catch(function () {});
  }
  return { ok: true };
}
/* One-click unsubscribe (wave 7): every signup carries a random token;
   reminder and status-change emails link to /unsubscribe?t=<token>,
   which removes exactly that signup. The token is generated lazily for
   signups that predate the field, the first time an email is composed
   for them. Replying to an email stays as the manual fallback. */
function unsubTokenFor(signup) {
  if (!signup.unsub) { signup.unsub = crypto.randomBytes(16).toString('hex'); saveReminders(); }
  return signup.unsub;
}
function unsubUrlFor(signup) { return 'https://allez.hk/unsubscribe?t=' + unsubTokenFor(signup); }
function handleRemindersExport(url) {
  if (!ADMIN_TOKEN || url.searchParams.get('token') !== ADMIN_TOKEN) return null;
  const escCsv = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const rows = [['email', 'raceKey', 'raceName', 'entryDeadline', 'source', 'stages', 'signedUpAt']];
  for (const x of remindersStore.signups) rows.push([x.email, x.raceKey, x.raceName, x.entryDeadline, x.source, (x.stages || []).map(s => s.stage + ':' + s.date).join(';'), new Date(x.ts).toISOString()]);
  return rows.map(r => r.map(escCsv).join(',')).join('\n') + '\n';
}
// --- admin member list. Guard: the ADMIN_TOKEN (same pattern as the
// reminders export) OR a member session whose email is on the owner
// allowlist below (Lau's choice, 16 Dec 2026 — he opens the page
// signed in as himself instead of pasting the token). Lau is the only
// user. Returns emails + account metadata ONLY: never password
// hashes, salts or session tokens. Profile data is reduced to which
// of the 8 account-page fields are filled.
// Owner allowlist: server-side ONLY, never sent to any client or
// included in any response. Env ADMIN_EMAILS (comma-separated)
// overrides the default.
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || 'hoyinlau732@gmail.com')
  .split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
function isAdminRequest(url, req) {
  if (ADMIN_TOKEN && url.searchParams.get('token') === ADMIN_TOKEN) return true;
  const u = req ? sessionUser(req) : null;
  return !!(u && ADMIN_EMAILS.indexOf(String(u.email || '').toLowerCase()) >= 0);
}
const PROFILE_FIELD_CHECKS = [
  ['name', (u, p) => !!(u.name && String(u.name).trim())],
  ['gender', (u, p) => !!(p && p.gender)],
  ['birthYear', (u, p) => !!(p && p.birthYear)],
  ['pb', (u, p) => !!(p && p.pb && ['5k', '10k', 'half', 'marathon'].some(d => Number(p.pb[d]) > 0))],
  ['runYears', (u, p) => !!(p && p.runYears)],
  ['distPrefs', (u, p) => !!(p && Array.isArray(p.distPrefs) && p.distPrefs.length)],
  ['regions', (u, p) => !!(p && Array.isArray(p.regions) && p.regions.length)],
  ['emailReminders', (u, p) => !!(p && typeof p.emailReminders === 'boolean')]
];
function handleAdminMembers(url, req) {
  if (!isAdminRequest(url, req)) return null;
  const users = usersStore.users.map(u => {
    const p = u.profile || null;
    const filled = PROFILE_FIELD_CHECKS.filter(pr => { try { return pr[1](u, p); } catch (e) { return false; } }).map(pr => pr[0]);
    return {
      email: u.email,
      name: u.name || '',
      provider: u.provider === 'google' ? 'google' : 'password',
      createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : null,
      profileFilled: filled.length,
      profileFields: filled,
      listCount: u.list ? Object.keys(u.list).length : 0
    };
  });
  users.sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
  return { count: users.length, users: users };
}
// Standalone admin page for the member list: not linked from any
// public page, noindex, absent from the sitemap. The page itself is
// just a shell — all data comes from the guarded endpoint above.
// Flow: an owner member session loads the table directly; a visitor
// with no session gets a login prompt (return path brings them back);
// a non-owner session gets an access-denied line. The token form
// stays as a small secondary fallback.
function adminMembersPage() {
  return '<!DOCTYPE html>\n<html lang="zh-Hant">\n<head>\n<meta charset="utf-8">\n'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
    + '<meta name="robots" content="noindex, nofollow">\n<title>ALLEZ 管理 — 會員名單</title>\n'
    + '<style>body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;margin:24px;color:#1c2430;background:#f6f7f5}'
    + 'h1{font-size:20px}input,button{font-size:15px;padding:8px 10px}'
    + 'table{border-collapse:collapse;margin-top:16px;background:#fff;width:100%}'
    + 'th,td{border:1px solid #d8dcd6;padding:6px 9px;font-size:13.5px;text-align:left;vertical-align:top}'
    + 'th{background:#eef0ec}#msg{margin-top:12px;color:#8a1f1f}.dim{color:#68707a}'
    + 'a.btn{display:inline-block;background:#1c2430;color:#fff;padding:9px 16px;border-radius:6px;text-decoration:none;font-size:15px}'
    + '.small{font-size:13.5px;color:#68707a;margin-top:20px}</style>\n</head>\n<body>\n'
    + '<h1>ALLEZ 會員名單</h1>\n'
    + '<div id="msg">載入中…</div>\n'
    + '<div id="gate" style="display:none">\n'
    + '<p id="loginbox" style="display:none">請先登入管理員帳戶。<br><br><a class="btn" href="/account?next=%2Fadmin%2Fmembers">前往登入</a></p>\n'
    + '<form id="f" class="small"><label>或以管理員密鑰載入 <input id="tok" type="password" autocomplete="off" size="28"></label> '
    + '<button type="submit">載入</button></form>\n'
    + '</div>\n'
    + '<div id="out"></div>\n'
    + '<div id="reports"></div>\n'
    + '<script>\n'
    + 'var FIELD_LABELS = { name: "顯示名稱", gender: "性別", birthYear: "出生年份", pb: "PB", runYears: "跑齡", distPrefs: "想跑距離", regions: "有興趣地區", emailReminders: "電郵提醒" };\n'
    + 'function cell(text) { var td = document.createElement("td"); td.textContent = text == null ? "" : String(text); return td; }\n'
    + 'function render(data) {\n'
    + '  var out = document.getElementById("out"); out.textContent = "";\n'
    + '  var p = document.createElement("p"); p.textContent = "共 " + data.count + " 個會員帳戶"; out.appendChild(p);\n'
    + '  var table = document.createElement("table");\n'
    + '  var head = document.createElement("tr");\n'
    + '  ["電郵", "登入方式", "顯示名稱", "註冊日期", "履歷 (已填/8)", "已填欄位", "清單場數"].forEach(function (h) { var th = document.createElement("th"); th.textContent = h; head.appendChild(th); });\n'
    + '  table.appendChild(head);\n'
    + '  data.users.forEach(function (u) {\n'
    + '    var tr = document.createElement("tr");\n'
    + '    tr.appendChild(cell(u.email));\n'
    + '    tr.appendChild(cell(u.provider === "google" ? "Google" : "電郵+密碼"));\n'
    + '    tr.appendChild(cell(u.name || "—"));\n'
    + '    tr.appendChild(cell(u.createdAt ? u.createdAt.slice(0, 10) : "—"));\n'
    + '    tr.appendChild(cell(u.profileFilled + " / 8"));\n'
    + '    tr.appendChild(cell(u.profileFields.map(function (k) { return FIELD_LABELS[k] || k; }).join("、")));\n'
    + '    tr.appendChild(cell(u.listCount));\n'
    + '    table.appendChild(tr);\n'
    + '  });\n'
    + '  out.appendChild(table);\n'
    + '}\n'
    + 'function renderReports(data) {\n'
    + '  var host = document.getElementById("reports"); host.textContent = "";\n'
    + '  var h = document.createElement("h1"); h.style.marginTop = "28px"; h.textContent = "留言舉報（共 " + data.total + " 宗）"; host.appendChild(h);\n'
    + '  if (!data.reports.length) { var p0 = document.createElement("p"); p0.textContent = "暫時未有舉報。"; host.appendChild(p0); return; }\n'
    + '  var table = document.createElement("table");\n'
    + '  var head = document.createElement("tr");\n'
    + '  ["舉報時間", "賽事", "留言者", "留言內容", "留言時間", "狀態"].forEach(function (x) { var th = document.createElement("th"); th.textContent = x; head.appendChild(th); });\n'
    + '  table.appendChild(head);\n'
    + '  data.reports.forEach(function (rp) {\n'
    + '    var tr = document.createElement("tr");\n'
    + '    tr.appendChild(cell(new Date(rp.ts).toISOString().slice(0, 16).replace("T", " ")));\n'
    + '    tr.appendChild(cell(rp.raceId));\n'
    + '    tr.appendChild(cell(rp.comment ? rp.comment.name : "（留言已刪除）"));\n'
    + '    tr.appendChild(cell(rp.comment ? rp.comment.text : ""));\n'
    + '    tr.appendChild(cell(rp.comment ? new Date(rp.comment.ts).toISOString().slice(0, 10) : ""));\n'
    + '    tr.appendChild(cell(rp.comment ? (rp.comment.hidden ? "已隱藏" : "公開中") : "—"));\n'
    + '    table.appendChild(tr);\n'
    + '  });\n'
    + '  host.appendChild(table);\n'
    + '}\n'
    + 'function loadReports(tok) {\n'
    + '  var u = "/api/admin/reports" + (tok ? "?token=" + encodeURIComponent(tok) : "");\n'
    + '  fetch(u).then(function (r) { if (!r.ok) throw new Error("forbidden"); return r.json(); }).then(renderReports).catch(function () {});\n'
    + '}\n'
    + 'function showGate(denied) {\n'
    + '  var msg = document.getElementById("msg");\n'
    + '  document.getElementById("gate").style.display = "";\n'
    + '  if (denied) { msg.textContent = "此頁面只供網站管理員使用。"; }\n'
    + '  else { msg.textContent = ""; document.getElementById("loginbox").style.display = ""; }\n'
    + '}\n'
    + 'fetch("/api/admin/members").then(function (r) {\n'
    + '  if (!r.ok) throw new Error("forbidden");\n'
    + '  return r.json();\n'
    + '}).then(function (data) { document.getElementById("msg").textContent = ""; render(data); loadReports(""); }).catch(function () {\n'
    + '  fetch("/api/auth/me").then(function (r) { return r.json(); }).then(function (me) { showGate(!!(me && me.user)); }).catch(function () { showGate(false); });\n'
    + '});\n'
    + 'document.getElementById("f").addEventListener("submit", function (ev) {\n'
    + '  ev.preventDefault();\n'
    + '  var tok = document.getElementById("tok").value.trim();\n'
    + '  var msg = document.getElementById("msg"); msg.textContent = "載入中…";\n'
    + '  fetch("/api/admin/members?token=" + encodeURIComponent(tok)).then(function (r) {\n'
    + '    if (!r.ok) throw new Error("forbidden");\n'
    + '    return r.json();\n'
    + '  }).then(function (data) { msg.textContent = ""; document.getElementById("gate").style.display = "none"; render(data); loadReports(tok); }).catch(function () { msg.textContent = "密鑰不正確或載入失敗。"; });\n'
    + '});\n'
    + '</script>\n</body>\n</html>';
}
// --- member accounts (v1, OPTIONAL — guests keep full access to
// everything; nothing on the site is gated by an account). Persisted to
// users.json in the store dir (DATA_DIR when set, so accounts survive
// redeploys) with the same best-effort debounced-write pattern as
// comments. Passwords are NEVER stored in plaintext: scrypt hashes with
// per-user random salts (node:crypto, no new dependencies). Sessions are
// random tokens in an httpOnly cookie; the token map persists to
// sessions.json (see below), so restarts and redeploys keep members
// signed in for the cookie's 30 days.
// Member emails are personal data: they are never exposed by any public
// endpoint (only counts via /api/stats) and never shared with partners.
// Password reset exists via the email chain (see the reset block
// below): it is fully env-gated on the mail module, and until the
// Resend key is set on the host the forgot endpoint answers generically
// and sends nothing.
const USERS_FILE = storeFile('users.json');
let usersStore = { users: [] };
try {
  const loadedU = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
  if (loadedU && Array.isArray(loadedU.users)) usersStore = loadedU;
} catch (e) { /* first run or unreadable file: start empty */ }
let usersDirty = false, usersTimer = null;
function saveUsers() {
  if (!usersDirty) return;
  usersDirty = false;
  try { fs.writeFileSync(USERS_FILE, JSON.stringify(usersStore)); } catch (e) { /* ephemeral fs: ignore */ }
}
function markUsersDirty() {
  usersDirty = true;
  if (!usersTimer) { usersTimer = setTimeout(() => { usersTimer = null; saveUsers(); }, 500); if (usersTimer.unref) usersTimer.unref(); }
}
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(String(pw), salt, 64);
  return 'scrypt$' + salt.toString('hex') + '$' + hash.toString('hex');
}
function verifyPassword(pw, stored) {
  try {
    const parts = String(stored || '').split('$');
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
    const salt = Buffer.from(parts[1], 'hex');
    const expect = Buffer.from(parts[2], 'hex');
    if (!salt.length || !expect.length) return false;
    const got = crypto.scryptSync(String(pw), salt, expect.length);
    return got.length === expect.length && crypto.timingSafeEqual(got, expect);
  } catch (e) { return false; }
}
const sessions = new Map(); // token -> { email, exp }
// Sessions persist to sessions.json in the store dir (DATA_DIR when
// set), so a redeploy or restart no longer logs every member out —
// the 30-day cookie outlives the process. Loaded at boot with expired
// tokens pruned; writes use the same debounced best-effort pattern as
// users.json. (A password reset also clears the member's sessions —
// see the reset block below.)
const SESSIONS_FILE = storeFile('sessions.json');
try {
  const loadedS = JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf8'));
  const now0 = Date.now();
  if (loadedS && typeof loadedS === 'object') {
    for (const tok of Object.keys(loadedS)) {
      const s = loadedS[tok];
      if (s && s.email && s.exp > now0) sessions.set(tok, { email: s.email, exp: s.exp });
    }
  }
} catch (e) { /* first run or unreadable file: start empty */ }
let sessionsDirty = false, sessionsTimer = null;
function saveSessions() {
  if (!sessionsDirty) return;
  sessionsDirty = false;
  try {
    const now = Date.now(), out = {};
    for (const [k, v] of sessions) if (v.exp > now) out[k] = v;
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(out));
  } catch (e) { /* ephemeral fs: ignore */ }
}
function markSessionsDirty() {
  sessionsDirty = true;
  if (!sessionsTimer) { sessionsTimer = setTimeout(() => { sessionsTimer = null; saveSessions(); }, 500); if (sessionsTimer.unref) sessionsTimer.unref(); }
}
const SESSION_TTL_MS = 30 * 24 * 3600 * 1000;
function newSession(email) {
  if (sessions.size > 5000) { const now = Date.now(); for (const [k, v] of sessions) if (v.exp < now) sessions.delete(k); }
  const tok = crypto.randomBytes(32).toString('hex');
  sessions.set(tok, { email: email, exp: Date.now() + SESSION_TTL_MS });
  markSessionsDirty();
  return tok;
}
function parseCookies(req) {
  const out = {};
  String((req.headers && req.headers.cookie) || '').split(';').forEach(function (p) {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  });
  return out;
}
function sessionUser(req) {
  const tok = parseCookies(req).allez_session;
  if (!tok) return null;
  const s = sessions.get(tok);
  if (!s) return null;
  if (Date.now() > s.exp) { sessions.delete(tok); markSessionsDirty(); return null; }
  return usersStore.users.find(u => u.email === s.email) || null;
}
function sessionSetCookie(req, tok) {
  const secure = String((req.headers && req.headers['x-forwarded-proto']) || '') === 'https' ? '; Secure' : '';
  return 'allez_session=' + tok + '; Path=/; Max-Age=' + Math.floor(SESSION_TTL_MS / 1000) + '; HttpOnly; SameSite=Lax' + secure;
}
function sessionClearCookie(req) {
  const secure = String((req.headers && req.headers['x-forwarded-proto']) || '') === 'https' ? '; Secure' : '';
  return 'allez_session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax' + secure;
}
// Auth rate limit, same in-memory pattern as comments/reminders: at most
// 10 register/login attempts per minute per client.
const authAttempts = new Map();
function authRateLimited(req) {
  const clientKey = String((req.socket && req.socket.remoteAddress) || 'unknown');
  const now = Date.now();
  const arr = (authAttempts.get(clientKey) || []).filter(t => now - t < 60000);
  if (arr.length >= 10) { authAttempts.set(clientKey, arr); return true; }
  arr.push(now);
  if (authAttempts.size > 1000) authAttempts.clear();
  authAttempts.set(clientKey, arr);
  return false;
}
// Whitelist-clean a member profile before storing: only the fields the
// /match + /my UI and the /account Profile section actually use, strings
// length-capped, pb values numeric, enum fields checked.
function cleanProfile(p) {
  if (p === null || p === undefined) return null;
  if (typeof p !== 'object' || Array.isArray(p)) return null;
  const out = {};
  const strKeys = ['sport', 'region', 'level', 'goal', 'budget', 'months', 'shoe', 'diet', 'target', 'expMode', 'coach', 'coachArea'];
  strKeys.forEach(function (k) {
    const v = p[k];
    if (typeof v === 'string' && v) out[k] = v.slice(0, 200);
    else if (typeof v === 'number' && isFinite(v)) out[k] = String(v).slice(0, 200);
  });
  // Gender uses the same two values as the /match form and p.pb.sex.
  if (p.gender === 'male' || p.gender === 'female') out.gender = p.gender;
  if (p.age !== undefined && p.age !== null && p.age !== '') {
    const a = Number(p.age);
    if (isFinite(a) && a >= 0 && a <= 120) out.age = a;
  }
  // Profile-page fields (all optional): birth year (year only), running
  // years band, preferred distances, interested regions, and the
  // email-reminder opt-in preference (a stored preference only — email
  // sending is not live yet).
  const by = Number(p.birthYear);
  if (Number.isInteger(by) && by >= 1900 && by <= new Date().getFullYear()) out.birthYear = by;
  if (['lt1', 'y1-3', 'y3-5', 'y5p'].indexOf(p.runYears) >= 0) out.runYears = p.runYears;
  function cleanEnumArray(v, allowed, cap) {
    if (!Array.isArray(v)) return null;
    const seen = [];
    v.forEach(function (x) { if (allowed.indexOf(x) >= 0 && seen.indexOf(x) < 0) seen.push(x); });
    return seen.length ? seen.slice(0, cap) : null;
  }
  const dp = cleanEnumArray(p.distPrefs, ['5k', '10k', 'half', 'full', 'trail'], 5);
  if (dp) out.distPrefs = dp;
  const rg = cleanEnumArray(p.regions, ['hong_kong', 'japan', 'taiwan', 'other'], 4);
  if (rg) out.regions = rg;
  if (typeof p.emailReminders === 'boolean') out.emailReminders = p.emailReminders;
  if (p.pb && typeof p.pb === 'object' && !Array.isArray(p.pb)) {
    const pb = {};
    if (p.pb.sex === 'male' || p.pb.sex === 'female') pb.sex = p.pb.sex;
    const band = Number(p.pb.ageBand);
    if (Number.isInteger(band) && band >= 0 && band <= 8) pb.ageBand = band;
    ['5k', 'marathon', 'half', '10k'].forEach(function (d) {
      const v = Number(p.pb[d]);
      if (isFinite(v) && v > 0 && v < 30000) pb[d] = Math.round(v);
    });
    if (Object.keys(pb).length) out.pb = pb;
  }
  const upd = Number(p.updatedAt);
  if (isFinite(upd) && upd > 0) out.updatedAt = upd;
  if (JSON.stringify(out).length > 8000) return null;
  return out;
}
// Whitelist-clean a member list: keys must be real race keys, states must
// be the two the UI uses, tags the four grade values.
function cleanList(o) {
  const out = {};
  if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
  Object.keys(o).slice(0, 500).forEach(function (k) {
    if (!byKey.has(k)) return;
    const v = o[k];
    if (!v || typeof v !== 'object') return;
    if (v.st !== 'want' && v.st !== 'entered') return;
    const tag = ['A', 'B', 'C'].includes(v.tag) ? v.tag : '';
    const ts = Number(v.ts);
    out[k] = { st: v.st, tag: tag, ts: isFinite(ts) && ts > 0 ? ts : Date.now() };
  });
  return out;
}
function publicUser(u) { return { email: u.email, name: u.name || '' }; }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function handleRegister(body, req) {
  if (authRateLimited(req)) return { status: 429, error: isEn(body) ? 'Too many attempts — wait a minute and try again.' : '嘗試次數太多，等一分鐘再試。' };
  const email = String(body.email || '').trim().toLowerCase();
  const pw = String(body.password || '');
  const name = stripUrls(body.name).replace(/\s+/g, ' ').trim().slice(0, 30);
  if (!EMAIL_RE.test(email) || email.length > 254) return { error: isEn(body) ? 'That email format looks wrong — please check it.' : 'email 格式不正確，請再檢查。' };
  if (pw.length < 8) return { error: isEn(body) ? 'Password needs at least 8 characters.' : '密碼最少 8 個字。' };
  if (pw.length > 200) return { error: isEn(body) ? 'Password is too long — keep it under 200 characters.' : '密碼太長，最多 200 個字。' };
  if (body.terms !== true) return { error: isEn(body) ? 'Please agree to the Terms and Privacy Policy first.' : '請先同意使用條款與私隱政策。' };
  if (usersStore.users.some(u => u.email === email)) return { error: isEn(body) ? 'This email is already registered — try logging in.' : '這個電郵已經登記 — 請嘗試登入。' };
  const u = { email: email, pass: hashPassword(pw), name: name, createdAt: Date.now(), profile: null, list: {} };
  usersStore.users.push(u);
  markUsersDirty();
  bump('event', 'member_register');
  return { ok: true, user: publicUser(u), profile: null, list: {}, setCookie: sessionSetCookie(req, newSession(email)) };
}
function handleLogin(body, req) {
  if (authRateLimited(req)) return { status: 429, error: isEn(body) ? 'Too many attempts — wait a minute and try again.' : '嘗試次數太多，等一分鐘再試。' };
  const email = String(body.email || '').trim().toLowerCase();
  const pw = String(body.password || '');
  const u = usersStore.users.find(x => x.email === email);
  // One generic error either way — never reveal which part was wrong.
  if (!u || !verifyPassword(pw, u.pass)) return { error: isEn(body) ? 'Email or password is not correct.' : '電郵或者密碼不正確。' };
  bump('event', 'member_login');
  return { ok: true, user: publicUser(u), profile: u.profile || null, list: u.list || {}, setCookie: sessionSetCookie(req, newSession(email)) };
}
function handleLogout(req) {
  const tok = parseCookies(req).allez_session;
  if (tok && sessions.delete(tok)) markSessionsDirty();
  return { ok: true, setCookie: sessionClearCookie(req) };
}
// ============================================================
// Email chain (2026-12-17): reminder scheduler + password reset.
// Everything is env-gated on the mail module (./mail): with no
// RESEND_API_KEY / MAIL_FROM on the host, the scheduler never runs a
// send and the forgot endpoint answers generically without creating
// tokens — the site behaves exactly as before the chain existed.
// ============================================================
const MAIL_STAGE_LABELS = {
  open: { zh: '開報', en: 'Entries open' },
  ballotClose: { zh: '抽籤截止', en: 'Ballot closes' },
  results: { zh: '公布結果', en: 'Results announced' },
  deadline: { zh: '報名截止', en: 'Entry deadline' },
  payment: { zh: '繳費期限', en: 'Payment deadline' }
};
function escHtml(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
// "Today" as a Hong Kong calendar date (YYYY-MM-DD), so the 7-day /
// 1-day offsets land on the reader's dates regardless of where the
// host runs (Render is UTC).
function hkTodayStr() {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  } catch (e) {
    return new Date().toISOString().slice(0, 10);
  }
}
function daysUntilDate(dateStr, todayStr) {
  const a = Date.parse(String(dateStr || '') + 'T00:00:00Z');
  const b = Date.parse(String(todayStr || '') + 'T00:00:00Z');
  if (!isFinite(a) || !isFinite(b)) return null;
  return Math.round((a - b) / 86400000);
}
// --- sent log: one entry per (signup, stage, offset) ever emailed, so
// restarts and redeploys can never double-send. Persisted like the
// other stores (mail-sent.json in the store dir).
const MAIL_SENT_FILE = storeFile('mail-sent.json');
let mailSentStore = { keys: {} };
try {
  const loadedM = JSON.parse(fs.readFileSync(MAIL_SENT_FILE, 'utf8'));
  if (loadedM && loadedM.keys && typeof loadedM.keys === 'object') mailSentStore = loadedM;
} catch (e) { /* first run: start empty */ }
let mailSentDirty = false, mailSentTimer = null;
function saveMailSent() {
  if (!mailSentDirty) return;
  mailSentDirty = false;
  try { fs.writeFileSync(MAIL_SENT_FILE, JSON.stringify(mailSentStore)); } catch (e) { /* ephemeral fs: ignore */ }
}
function markMailSentDirty() {
  mailSentDirty = true;
  if (!mailSentTimer) { mailSentTimer = setTimeout(() => { mailSentTimer = null; saveMailSent(); }, 500); if (mailSentTimer.unref) mailSentTimer.unref(); }
}
function reminderEmail(signup, stageName, stageDate, daysLeft) {
  const race = byKey.get(signup.raceKey);
  const nameZh = signup.raceName || (race && (race.nameZh || race.nameEn)) || signup.raceKey;
  const nameEn = (race && race.nameEn) || signup.raceName || signup.raceKey;
  const lbl = MAIL_STAGE_LABELS[stageName] || { zh: stageName, en: stageName };
  const url = 'https://allez.hk/race/' + encodeURIComponent(signup.raceKey);
  const en = signup.lang === 'en';
  const zhSubject = 'ALLEZ 提醒：' + nameZh + ' — ' + lbl.zh + ' ' + stageDate + '（尚餘 ' + daysLeft + ' 天）';
  const enSubject = 'ALLEZ reminder: ' + nameEn + ' — ' + lbl.en + ' ' + stageDate + ' (' + daysLeft + (daysLeft === 1 ? ' day' : ' days') + ' to go)';
  const packZh = reminderPackLines(signup, race, false);
  const packEn = reminderPackLines(signup, race, true);
  const zhBody = [
    '你好：',
    '',
    '你曾在 ALLEZ 登記「' + nameZh + '」的提醒。',
    lbl.zh + '日期為 ' + stageDate + '，尚餘 ' + daysLeft + ' 天。',
    '',
    '賽事詳情：' + url
  ].concat(packZh ? [''].concat(packZh) : []).concat([
    '',
    '一鍵取消這場賽事的提醒：' + unsubUrlFor(signup),
    '回覆本電郵亦可聯絡 ALLEZ 團隊，或告訴我們取消提醒。',
    '',
    '— ALLEZ 團隊'
  ]).join('\n');
  const enBody = [
    'Hello,',
    '',
    'You asked ALLEZ to remind you about ' + nameEn + '.',
    lbl.en + ': ' + stageDate + ' — ' + daysLeft + (daysLeft === 1 ? ' day' : ' days') + ' to go.',
    '',
    'Race details: ' + url
  ].concat(packEn ? [''].concat(packEn) : []).concat([
    '',
    'Stop reminders for this race in one click: ' + unsubUrlFor(signup),
    'You can also reply to this email to reach the ALLEZ team, or to stop reminders.',
    '',
    '— The ALLEZ team'
  ]).join('\n');
  const main = en ? enBody : zhBody;
  const short = en
    ? '中文摘要：你曾在 ALLEZ 登記「' + nameZh + '」的提醒；' + lbl.zh + '日期為 ' + stageDate + '，尚餘 ' + daysLeft + ' 天。詳情：' + url
    : 'In English: You asked ALLEZ to remind you about ' + nameEn + '. ' + lbl.en + ': ' + stageDate + ' (' + daysLeft + (daysLeft === 1 ? ' day' : ' days') + ' to go). Details: ' + url;
  const text = main + '\n\n— — —\n' + short + '\n';
  const srcUrl = race && race.sourceUrl ? race.sourceUrl : '';
  const unsubUrl = unsubUrlFor(signup);
  const linkify = l => {
    let h = escHtml(l).replace(escHtml(url), '<a href="' + url + '">' + url + '</a>');
    if (srcUrl && srcUrl !== url) h = h.replace(escHtml(srcUrl), '<a href="' + escHtml(srcUrl) + '">' + escHtml(srcUrl) + '</a>');
    h = h.replace(escHtml(unsubUrl), '<a href="' + unsubUrl + '">' + unsubUrl + '</a>');
    return h;
  };
  const htmlMain = (en ? enBody : zhBody).split('\n').map(l => l ? '<p style="margin:0 0 10px">' + linkify(l) + '</p>' : '').join('');
  const html = '<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#1a1a1a">' + htmlMain
    + '<p style="margin:16px 0 0;font-size:13px;color:#666">' + escHtml(short).replace(escHtml(url), '<a href="' + url + '">' + url + '</a>') + '</p></div>';
  return { subject: en ? enSubject : zhSubject, text: text, html: html };
}
// One scheduler pass: for every stored signup, every stage — its date
// recomputed from the current race record, see runReminderScheduler —
// gets its "about a week before" email (offset 7) and its "day before"
// email (offset 1). The week-before email fires when the stage is
// exactly 7 Hong Kong days away — OR, as a catch-up, at the first pass
// that finds the stage 2–6 days away with the week-before email not yet
// sent (a signup created inside the 7-day window, or a missed pass, can
// never otherwise receive it). The catch-up copy carries the true
// days-left figure, so it never claims to be a 7-day notice. At d === 1
// only the day-before email fires (it supersedes the catch-up). A
// failed send is NOT logged, so the next pass retries it.
// Has this signup already been sent this stage at this offset, under
// ANY date? Reminder sent-log keys embed the stage date, and a date
// that moved after an earlier send would otherwise mint a fresh key
// and mail the same notice twice. Reminder keys are the only ones in
// the log shaped email|raceKey|stage|date|offset (the others carry
// 'chg|' / 'rvi|' style prefixes), so the five-part shape is a safe
// discriminator.
function reminderAlreadySent(email, raceKey, stage, off) {
  for (const k in mailSentStore.keys) {
    const p = k.split('|');
    if (p.length === 5 && p[0] === email && p[1] === raceKey && p[2] === stage && p[4] === String(off)) return true;
  }
  return false;
}
let reminderRunActive = false;
async function runReminderScheduler() {
  if (reminderRunActive) return;
  if (!mail.mailEnabled()) return;
  reminderRunActive = true;
  try {
    const today = hkTodayStr();
    for (const signup of remindersStore.signups) {
      // Stage dates are recomputed from the CURRENT race record at
      // send time (2026-12-18): the dates stored on the signup are a
      // snapshot from signup day, and race dates move — a deadline
      // brought forward must remind against the new date, never the
      // stale one. The stored snapshot survives only as a fallback
      // for a race that has left the catalogue. A stage the current
      // record no longer dates simply drops out: no reminder is sent
      // against a date that no longer exists.
      let stages;
      const raceNow = byKey.get(signup.raceKey);
      if (raceNow) {
        const names = (Array.isArray(signup.stages) ? signup.stages : []).map(s => s && s.stage).filter(Boolean);
        if (!names.length && signup.entryDeadline) names.push('deadline');
        stages = reminderStagesFor({ stages: names }, raceNow) || [];
      } else {
        stages = Array.isArray(signup.stages) ? signup.stages.slice() : [];
        if (!stages.length && signup.entryDeadline) stages = [{ stage: 'deadline', date: signup.entryDeadline }];
      }
      for (const st of stages) {
        if (!st || !st.date) continue;
        const d = daysUntilDate(st.date, today);
        if (d === null || d < 1) continue;
        const offsets = d === 1 ? [1] : (d === 7 ? [7] : (d < 7 ? [7] : []));
        for (const off of offsets) {
          const key = signup.email + '|' + signup.raceKey + '|' + st.stage + '|' + st.date + '|' + off;
          if (mailSentStore.keys[key]) continue;
          if (reminderAlreadySent(signup.email, signup.raceKey, st.stage, off)) continue;
          const em = reminderEmail(signup, st.stage, st.date, d);
          const r = await mail.sendMail({ to: signup.email, subject: em.subject, text: em.text, html: em.html });
          if (r && r.ok) { mailSentStore.keys[key] = Date.now(); markMailSentDirty(); }
        }
      }
    }
    saveMailSent();
    await runStatusChangePass();
    await runReviewInvitePass();
  } catch (e) { /* a scheduler failure must never take the server down */ }
  reminderRunActive = false;
}
function startMailScheduler() {
  if (!mail.mailEnabled()) { console.log('ALLEZ mail: disabled (RESEND_API_KEY / MAIL_FROM not set)'); return; }
  console.log('ALLEZ mail: enabled — reminder scheduler on (boot + every 6h)');
  runReminderScheduler();
  const t = setInterval(runReminderScheduler, 6 * 3600 * 1000);
  if (t.unref) t.unref();
}
// ============================================================
// Status-change notices (2026-12-17): a per-race fingerprint of the
// material entry fields is snapshotted to status-snapshot.json in
// the store dir. Each scheduler pass compares the live catalogue
// against the snapshot; when a race's fingerprint moves, everyone
// who registered a reminder for that race (any source) gets ONE
// email describing what changed, in their stored language. The
// very first pass after the snapshot file is created only writes
// the baseline — it never emails, so enabling the chain cannot
// blast out stale "changes". Sent keys live in the same mail-sent
// log with a 'chg|' prefix, so restarts never re-send a change.
// A patrol data update + deploy therefore triggers notices on the
// next scheduler pass (boot pass included) with no extra wiring.
// Insurance build (2026-12-20): recipients now include members who
// SAVED the race (profile email-reminder opt-outs respected), the
// fingerprint carries a per-stage time signature so deadline TIME
// moves alert too, and every alert decision is console-logged.
// ============================================================
const STATUS_FIELDS = ['entryStatus', 'entryType', 'entryOpenDate', 'ballotOpenDate', 'ballotCloseDate', 'ballotResultDate', 'payDeadline', 'entryDeadline', 'entryWindowOpen', 'entryWindowClose', 'startDate', 'endDate'];
const STATUS_FIELD_LABELS = {
  entryStatus: { zh: '報名狀態', en: 'Entry status' },
  entryType: { zh: '報名方式', en: 'Entry method' },
  entryOpenDate: { zh: '開報日期', en: 'Entries open' },
  ballotOpenDate: { zh: '抽籤開始', en: 'Ballot opens' },
  ballotCloseDate: { zh: '抽籤截止', en: 'Ballot closes' },
  ballotResultDate: { zh: '抽籤結果公布', en: 'Ballot results' },
  payDeadline: { zh: '繳費期限', en: 'Payment deadline' },
  entryDeadline: { zh: '報名截止', en: 'Entry deadline' },
  entryWindowOpen: { zh: '下一輪開始', en: 'Next round opens' },
  entryWindowClose: { zh: '下一輪結束', en: 'Next round closes' },
  startDate: { zh: '比賽日期', en: 'Race date' },
  endDate: { zh: '比賽日期（完）', en: 'Race end date' }
};
const STAGE_CHANGE_LABELS = {
  'stage:route-open': { zh: '開報時間', en: 'Entries open' },
  'stage:entry-open': { zh: '開報時間', en: 'Entries open' },
  'stage:ballot-open': { zh: '抽籤開始時間', en: 'Ballot opens' },
  'stage:ballot-close': { zh: '抽籤截止時間', en: 'Ballot closes' },
  'stage:ballot-result': { zh: '抽籤結果公布時間', en: 'Ballot results' },
  'stage:payment-deadline': { zh: '繳費期限時間', en: 'Payment deadline' },
  'stage:entry-close': { zh: '報名截止時間', en: 'Entry deadline' }
};
function statusValueText(field, v, en) {
  // Stage-signature values are "date time timeHkt" segments: render
  // the date plus the Hong Kong time when one is stored (that is
  // the clock the reader acts on), else the stored local time.
  if (field.indexOf('stage:') === 0) {
    if (v === null || v === undefined || v === '') return en ? 'not announced yet' : '未公布';
    const p = String(v).split(' ').filter(Boolean);
    if (p.length < 2) return p[0] || String(v);
    if (p.length >= 3 && p[2] !== p[1]) return en ? (p[0] + ' ' + p[2] + ' Hong Kong time') : (p[0] + ' ' + p[2] + '（香港時間）');
    return p[0] + ' ' + p[1];
  }
  if (v === null || v === undefined || v === '') return en ? 'not announced yet' : '未公布';
  if (field === 'entryStatus') {
    if (v === 'open') return en ? 'Open for entries' : '接受報名中';
    if (v === 'partial') return en ? 'Some distances open' : '部分組別接受報名';
    if (v === 'closed') return en ? 'Entries closed' : '報名已截止';
    return en ? 'To be confirmed' : '待核實';
  }
  if (field === 'entryWindowOpen' || field === 'entryWindowClose') return String(v).slice(0, 10) + ' ' + String(v).slice(11, 16);
  if (field === 'entryType') {
    if (v === 'ballot') return en ? 'Ballot' : '抽籤';
    if (v === 'fcfs') return en ? 'First come, first served' : '先到先得';
    if (v === 'qualifying') return en ? 'Qualifying standard' : '達標制';
    if (v === 'mixed') return en ? 'Mixed' : '混合';
    return String(v);
  }
  return String(v);
}
// Stage signature (insurance build, 2026-12-20): the flat fields
// above carry DATES only, so a deadline that moved from 19:00 to
// 12:00 on the same date was invisible to the change pass — yet the
// time is exactly what a runner acts on. The fingerprint therefore
// also carries, per entry-stage kind, the stage's date + local time
// + Hong Kong time as one comparable string. Only the first stage
// of each kind counts (stageOf semantics, same as the reminder
// scheduler). Kinds with no stored stage contribute nothing.
const STAGE_SIG_KINDS = ['route-open', 'entry-open', 'ballot-open', 'ballot-close', 'ballot-result', 'payment-deadline', 'entry-close'];
function stageSigOf(r) {
  const parts = [];
  for (const kind of STAGE_SIG_KINDS) {
    const s = stageOf(r, kind);
    if (s && s.date) parts.push(kind + '=' + [s.date, s.time || '', s.timeHkt || ''].join(' '));
  }
  return parts.join(';');
}
function raceFingerprint(r) {
  const o = {};
  for (const f of STATUS_FIELDS) o[f] = r[f] === undefined ? null : r[f];
  o.__stageSig = stageSigOf(r);
  return JSON.stringify(o);
}
const STATUS_SNAPSHOT_FILE = storeFile('status-snapshot.json');
let statusSnapshot = { races: {} };
let statusBaselinePending = true;
try {
  const loadedSnap = JSON.parse(fs.readFileSync(STATUS_SNAPSHOT_FILE, 'utf8'));
  if (loadedSnap && loadedSnap.races && typeof loadedSnap.races === 'object') { statusSnapshot = loadedSnap; statusBaselinePending = Object.keys(loadedSnap.races).length === 0; }
} catch (e) { /* first run: baseline pass writes it */ }
let statusSnapDirty = false, statusSnapTimer = null;
function saveStatusSnapshot() {
  if (!statusSnapDirty) return;
  statusSnapDirty = false;
  try { fs.writeFileSync(STATUS_SNAPSHOT_FILE, JSON.stringify(statusSnapshot)); } catch (e) { /* ephemeral fs: ignore */ }
}
function markStatusSnapDirty() {
  statusSnapDirty = true;
  if (!statusSnapTimer) { statusSnapTimer = setTimeout(() => { statusSnapTimer = null; saveStatusSnapshot(); }, 500); if (statusSnapTimer.unref) statusSnapTimer.unref(); }
}
function statusChangeEmail(signup, race, changes, kind) {
  // kind 'saved': the recipient never registered a reminder — they
  // saved the race in their member list. The intro must say so, and
  // the footer points at the profile email-reminder switch instead
  // of a reminder unsubscribe token they do not hold.
  const saved = kind === 'saved';
  const nameZh = signup.raceName || (race && (race.nameZh || race.nameEn)) || signup.raceKey;
  const nameEn = (race && race.nameEn) || signup.raceName || signup.raceKey;
  const url = 'https://allez.hk/race/' + encodeURIComponent(signup.raceKey);
  const en = signup.lang === 'en';
  const lblOf = f => STATUS_FIELD_LABELS[f] || STAGE_CHANGE_LABELS[f] || { zh: f, en: f };
  const linesZh = changes.map(c => '・' + lblOf(c.field).zh + '：' + statusValueText(c.field, c.from, false) + ' → ' + statusValueText(c.field, c.to, false));
  const linesEn = changes.map(c => '- ' + lblOf(c.field).en + ': ' + statusValueText(c.field, c.from, true) + ' -> ' + statusValueText(c.field, c.to, true));
  const zhSubject = 'ALLEZ 賽事更新：' + nameZh;
  const enSubject = 'ALLEZ race update: ' + nameEn;
  const packZh = reminderPackLines(signup, race, false);
  const packEn = reminderPackLines(signup, race, true);
  const zhBody = [
    '你好：',
    '',
    saved
      ? '你曾在 ALLEZ 儲存「' + nameZh + '」。這場賽事的資料有以下更新：'
      : '你曾在 ALLEZ 登記「' + nameZh + '」的提醒。這場賽事的資料有以下更新：',
    ''
  ].concat(linesZh).concat(packZh ? [''].concat(packZh) : []).concat([
    '',
    '賽事詳情：' + url,
    '',
    '最新消息以主辦單位官方公布為準。'
  ]).concat(saved ? [
    '如不想再收到已儲存賽事的更新電郵，可登入 ALLEZ 於個人檔案關閉「電郵提醒」，或回覆本電郵告訴我們。'
  ] : [
    '一鍵取消這場賽事的提醒：' + unsubUrlFor(signup),
    '回覆本電郵亦可聯絡 ALLEZ 團隊，或告訴我們取消提醒。'
  ]).concat([
    '',
    '— ALLEZ 團隊'
  ]).join('\n');
  const enBody = [
    'Hello,',
    '',
    saved
      ? 'You saved ' + nameEn + ' on ALLEZ. Its details have been updated:'
      : 'You asked ALLEZ to remind you about ' + nameEn + '. The race details have been updated:',
    ''
  ].concat(linesEn).concat(packEn ? [''].concat(packEn) : []).concat([
    '',
    'Race details: ' + url,
    '',
    'Always check the organiser\'s latest announcement for the final word.'
  ]).concat(saved ? [
    'To stop update emails for races you saved, sign in to ALLEZ and turn off email reminders in your profile, or reply to this email.'
  ] : [
    'Stop reminders for this race in one click: ' + unsubUrlFor(signup),
    'You can also reply to this email to reach the ALLEZ team, or to stop reminders.'
  ]).concat([
    '',
    '— The ALLEZ team'
  ]).join('\n');
  const main = en ? enBody : zhBody;
  const short = en
    ? (saved
      ? '中文摘要：你曾在 ALLEZ 儲存「' + nameZh + '」；這場賽事的資料有更新。詳情：' + url
      : '中文摘要：你曾在 ALLEZ 登記「' + nameZh + '」的提醒；這場賽事的資料有更新。詳情：' + url)
    : (saved
      ? 'In English: You saved ' + nameEn + ' on ALLEZ; its details have been updated. Details: ' + url
      : 'In English: You asked ALLEZ to remind you about ' + nameEn + '; its details have been updated. Details: ' + url);
  const text = main + '\n\n— — —\n' + short + '\n';
  const srcUrl2 = race && race.sourceUrl ? race.sourceUrl : '';
  // A 'saved' recipient holds no reminder signup, so no unsubscribe
  // token exists for them — never mint one against a stub record.
  const unsubUrl2 = saved ? '' : unsubUrlFor(signup);
  const linkify2 = l => {
    let h = escHtml(l).replace(escHtml(url), '<a href="' + url + '">' + url + '</a>');
    if (srcUrl2 && srcUrl2 !== url) h = h.replace(escHtml(srcUrl2), '<a href="' + escHtml(srcUrl2) + '">' + escHtml(srcUrl2) + '</a>');
    if (unsubUrl2) h = h.replace(escHtml(unsubUrl2), '<a href="' + unsubUrl2 + '">' + unsubUrl2 + '</a>');
    return h;
  };
  const htmlMain = (en ? enBody : zhBody).split('\n').map(l => l ? '<p style="margin:0 0 10px">' + linkify2(l) + '</p>' : '').join('');
  const html = '<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#1a1a1a">' + htmlMain
    + '<p style="margin:16px 0 0;font-size:13px;color:#666">' + escHtml(short).replace(escHtml(url), '<a href="' + url + '">' + url + '</a>') + '</p></div>';
  return { subject: en ? enSubject : zhSubject, text: text, html: html };
}
async function runStatusChangePass() {
  // Baseline pass: record the current catalogue, email nobody.
  if (statusBaselinePending) {
    for (const r of PUBLIC_RACES) statusSnapshot.races[r.sourceKey] = raceFingerprint(r);
    statusBaselinePending = false;
    markStatusSnapDirty(); saveStatusSnapshot();
    return;
  }
  // Group recipients per race (one email per person per change):
  // everyone who registered a reminder for the race, plus — since
  // the insurance build (2026-12-20) — every member who SAVED the
  // race in their list: a saved race is a plan too, and a moved
  // deadline strands it exactly the same way. Members who turned
  // email reminders off in their profile are skipped; an address
  // holding both a reminder and a save gets the reminder version,
  // once (the map is keyed by lower-cased email).
  const byRace = new Map();
  const addRecipient = (raceKey, emailKey, rec) => {
    if (!byRace.has(raceKey)) byRace.set(raceKey, new Map());
    const m = byRace.get(raceKey);
    if (!m.has(emailKey)) m.set(emailKey, rec);
  };
  for (const s of remindersStore.signups) {
    if (!s || !s.email || !s.raceKey) continue;
    addRecipient(s.raceKey, String(s.email).trim().toLowerCase(), s);
  }
  const chgOptedOut = new Set();
  for (const u of usersStore.users) {
    if (u && u.profile && u.profile.emailReminders === false) chgOptedOut.add(String(u.email || '').trim().toLowerCase());
  }
  for (const u of usersStore.users) {
    if (!u || !u.email || !u.list || typeof u.list !== 'object') continue;
    const em = String(u.email).trim().toLowerCase();
    if (!em || chgOptedOut.has(em)) continue;
    for (const raceKey of Object.keys(u.list)) {
      if (!u.list[raceKey]) continue;
      addRecipient(raceKey, em, { email: u.email, raceKey: raceKey, raceName: '', lang: 'zh', kind: 'saved' });
    }
  }
  for (const r of PUBLIC_RACES) {
    const fp = raceFingerprint(r);
    const prev = statusSnapshot.races[r.sourceKey];
    if (prev === fp) continue;
    statusSnapshot.races[r.sourceKey] = fp;
    markStatusSnapDirty();
    if (prev === undefined) continue; // newly catalogued race: baseline it silently
    let prevObj = {};
    try { prevObj = JSON.parse(prev); } catch (e) { prevObj = {}; }
    const nowObj = JSON.parse(fp);
    const changes = [];
    for (const f of STATUS_FIELDS) {
      const a = prevObj[f] === undefined ? null : prevObj[f];
      const b = nowObj[f] === undefined ? null : nowObj[f];
      if (a !== b) changes.push({ field: f, from: a, to: b });
    }
    // Stage-time diff (insurance build, 2026-12-20): per-kind
    // comparison of the fingerprint's stage signature, so a moved
    // deadline TIME is reported with its Hong Kong time, not just
    // the date. Baseline guard: a snapshot written before the
    // signature existed carries no __stageSig — such races simply
    // re-baseline this pass, so the upgrade itself never reads as
    // a catalogue-wide simultaneous "change".
    if (prevObj.__stageSig !== undefined && nowObj.__stageSig !== undefined && prevObj.__stageSig !== nowObj.__stageSig) {
      const parseSig = s => {
        const m = {};
        for (const part of String(s || '').split(';')) {
          if (!part) continue;
          const eq = part.indexOf('=');
          if (eq > 0) m[part.slice(0, eq)] = part.slice(eq + 1);
        }
        return m;
      };
      const sigA = parseSig(prevObj.__stageSig), sigB = parseSig(nowObj.__stageSig);
      for (const kind of STAGE_SIG_KINDS) {
        const a = sigA[kind] === undefined ? null : sigA[kind];
        const b = sigB[kind] === undefined ? null : sigB[kind];
        if (a !== b) changes.push({ field: 'stage:' + kind, from: a, to: b });
      }
    }
    if (!changes.length) continue;
    // Every alert decision is logged (insurance build, 2026-12-20):
    // what changed, how many people were eligible, and how the
    // sends resolved — the pass must never move data silently.
    const fieldList = changes.map(c => c.field).join(',');
    const recipients = byRace.get(r.sourceKey);
    if (!recipients || !recipients.size) {
      console.log('ALLEZ mail: change ' + r.sourceKey + ' fields=' + fieldList + ' recipients=0 sent=0');
      continue;
    }
    const fpTag = crypto.createHash('sha1').update(fp).digest('hex').slice(0, 12);
    let sentN = 0, dupN = 0, failN = 0;
    for (const signup of recipients.values()) {
      const key = 'chg|' + signup.email + '|' + r.sourceKey + '|' + fpTag;
      if (mailSentStore.keys[key]) { dupN++; continue; }
      const em = statusChangeEmail(signup, r, changes, signup.kind === 'saved' ? 'saved' : 'reminder');
      const res = await mail.sendMail({ to: signup.email, subject: em.subject, text: em.text, html: em.html });
      if (res && res.ok) { mailSentStore.keys[key] = Date.now(); markMailSentDirty(); sentN++; } else { failN++; }
    }
    console.log('ALLEZ mail: change ' + r.sourceKey + ' fields=' + fieldList + ' recipients=' + recipients.size + ' sent=' + sentN + ' already-sent=' + dupN + ' failed=' + failN);
  }
  saveStatusSnapshot(); saveMailSent();
}
// ============================================================
// Post-race review invitations (2026-12-18): reviews are
// participant-only now, so once a race is over the people closest
// to it are invited back to share a 後感 — everyone who registered
// a reminder for the race and every member who saved it, 1–3 days
// after the race's last day. The link lands on the race page with
// the review section open. One invite per person per edition,
// deduped in the same mail-sent log ('rvi|' keys, race end date in
// the key so the next edition invites afresh); members who turned
// email reminders off are skipped. A failed send is NOT logged, so
// the next pass inside the window retries it.
// ============================================================
function reviewInviteEmail(race, en) {
  const nameZh = race.nameZh || race.nameEn || race.sourceKey;
  const nameEn = race.nameEn || race.nameZh || race.sourceKey;
  const url = 'https://allez.hk/race/' + encodeURIComponent(race.sourceKey) + '?cmt=' + encodeURIComponent(race.sourceKey);
  const zhSubject = 'ALLEZ：分享你的「' + nameZh + '」參賽後感';
  const enSubject = 'ALLEZ: share your runner review of ' + nameEn;
  const zhBody = [
    '你好：',
    '',
    '「' + nameZh + '」已經結束。ALLEZ 的參賽後感只開放予參賽者分享 — 如你有參賽，誠邀你留下賽後感，幫助其他跑手了解這場賽事。',
    '登入後如尚未標記，請先在賽事頁標記「已報名」，即可分享。',
    '',
    '分享參賽後感：' + url,
    '',
    '如你並未參加這場賽事，可忽略此電郵。',
    '',
    '— ALLEZ 團隊'
  ].join('\n');
  const enBody = [
    'Hello,',
    '',
    nameEn + ' is over. Runner reviews on ALLEZ are shared by participants — if you took part, you are invited to leave your review and help other runners get to know this race.',
    'After signing in, mark yourself as entered on the race page if you have not already, and you can post right away.',
    '',
    'Share your review: ' + url,
    '',
    'If you did not take part in this race, please ignore this email.',
    '',
    '— The ALLEZ team'
  ].join('\n');
  const main = en ? enBody : zhBody;
  const short = en
    ? '中文摘要：「' + nameZh + '」已經結束，誠邀參賽者到 ALLEZ 分享參賽後感：' + url
    : 'In English: ' + nameEn + ' is over — participants are invited to share a runner review on ALLEZ: ' + url;
  const text = main + '\n\n— — —\n' + short + '\n';
  const htmlMain = main.split('\n').map(l => l ? '<p style="margin:0 0 10px">' + escHtml(l).replace(escHtml(url), '<a href="' + url + '">' + url + '</a>') + '</p>' : '').join('');
  const html = '<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#1a1a1a">' + htmlMain
    + '<p style="margin:16px 0 0;font-size:13px;color:#666">' + escHtml(short).replace(escHtml(url), '<a href="' + url + '">' + url + '</a>') + '</p></div>';
  return { subject: en ? enSubject : zhSubject, text: text, html: html };
}
async function runReviewInvitePass() {
  const today = hkTodayStr();
  const optedOut = new Set();
  for (const u of usersStore.users) {
    if (u && u.profile && u.profile.emailReminders === false) optedOut.add(String(u.email || '').toLowerCase());
  }
  for (const race of PUBLIC_RACES) {
    if (!race || !race.sourceKey) continue;
    const endD = race.endDate || race.startDate;
    if (!endD) continue;
    const d = daysUntilDate(endD, today);
    if (d === null || d > -1 || d < -3) continue;
    const seen = new Map();
    for (const s of remindersStore.signups) {
      if (!s || s.raceKey !== race.sourceKey) continue;
      const em = String(s.email || '').trim().toLowerCase();
      if (em && !seen.has(em)) seen.set(em, s.lang === 'en' ? 'en' : 'zh');
    }
    for (const u of usersStore.users) {
      if (!u || !u.list || !u.list[race.sourceKey]) continue;
      const em = String(u.email || '').trim().toLowerCase();
      if (em && !seen.has(em)) seen.set(em, 'zh');
    }
    for (const pair of seen) {
      const em = pair[0], lang = pair[1];
      if (optedOut.has(em)) continue;
      const key = 'rvi|' + em + '|' + race.sourceKey + '|' + endD;
      if (mailSentStore.keys[key]) continue;
      const msg = reviewInviteEmail(race, lang === 'en');
      const r = await mail.sendMail({ to: em, subject: msg.subject, text: msg.text, html: msg.html });
      if (r && r.ok) { mailSentStore.keys[key] = Date.now(); markMailSentDirty(); }
    }
  }
  saveMailSent();
}
// --- password reset tokens: only the SHA-256 hash is stored, never
// the token itself. Single-use, 1-hour expiry, persisted so a redeploy
// inside the hour does not kill a link already in someone's inbox.
const RESET_TOKENS_FILE = storeFile('reset-tokens.json');
let resetTokens = [];
try {
  const loadedT = JSON.parse(fs.readFileSync(RESET_TOKENS_FILE, 'utf8'));
  if (Array.isArray(loadedT)) resetTokens = loadedT.filter(t => t && t.h && t.email && t.exp > Date.now());
} catch (e) { /* first run: start empty */ }
let resetDirty = false, resetTimer = null;
function saveResetTokens() {
  if (!resetDirty) return;
  resetDirty = false;
  try { fs.writeFileSync(RESET_TOKENS_FILE, JSON.stringify(resetTokens)); } catch (e) { /* ephemeral fs: ignore */ }
}
function markResetDirty() {
  resetDirty = true;
  if (!resetTimer) { resetTimer = setTimeout(() => { resetTimer = null; saveResetTokens(); }, 500); if (resetTimer.unref) resetTimer.unref(); }
}
function resetTokenHash(tok) { return crypto.createHash('sha256').update(String(tok)).digest('hex'); }
function resetEmail(email, link, en) {
  const zhSubject = 'ALLEZ — 重設你的密碼';
  const enSubject = 'ALLEZ — Reset your password';
  const zhBody = [
    '你好：',
    '',
    '我們收到重設 ALLEZ 帳戶密碼的要求。請在一小時內開啟以下連結，設定新密碼：',
    '',
    link,
    '',
    '如你沒有提出這個要求，可以不用理會本電郵，你的密碼不會有任何更改。',
    '回覆本電郵即可聯絡 ALLEZ 團隊。',
    '',
    '— ALLEZ 團隊'
  ].join('\n');
  const enBody = [
    'Hello,',
    '',
    'We received a request to reset the password for your ALLEZ account. Open this link within one hour to set a new password:',
    '',
    link,
    '',
    'If you did not ask for this, you can ignore this email — your password will not change.',
    'Reply to this email to reach the ALLEZ team.',
    '',
    '— The ALLEZ team'
  ].join('\n');
  const main = en ? enBody : zhBody;
  const short = en
    ? '中文摘要：重設 ALLEZ 帳戶密碼的連結（提出要求後一小時內有效）：' + link + ' 如非你本人提出，請不用理會。'
    : 'In English: reset link for your ALLEZ account password (valid for one hour): ' + link + ' If you did not ask for this, please ignore this email.';
  const text = main + '\n\n— — —\n' + short + '\n';
  const htmlMain = main.split('\n').map(l => l ? '<p style="margin:0 0 10px">' + escHtml(l).replace(escHtml(link), '<a href="' + link + '">' + link + '</a>') + '</p>' : '').join('');
  const html = '<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#1a1a1a">' + htmlMain
    + '<p style="margin:16px 0 0;font-size:13px;color:#666">' + escHtml(short).replace(escHtml(link), '<a href="' + link + '">' + link + '</a>') + '</p></div>';
  return { subject: en ? enSubject : zhSubject, text: text, html: html };
}
// ============================================================
// Subscribable season calendar (2026-12-17): the one-off .ics
// export becomes a feed a calendar app can subscribe to. A token
// (random, unguessable) identifies the subscriber; the feed serves
// every stage of the races tied to that token: the keys stored on
// the token (a guest's local list at subscribe time), the races
// that email registered reminders for, and — for member tokens —
// the account's synced list. Tokens live in ics-tokens.json in the
// store dir. The token URL is the credential; treat it like one.
// ============================================================
const ICS_TOKENS_FILE = storeFile('ics-tokens.json');
let icsTokensStore = { tokens: {} };
try {
  const loadedIcs = JSON.parse(fs.readFileSync(ICS_TOKENS_FILE, 'utf8'));
  if (loadedIcs && loadedIcs.tokens && typeof loadedIcs.tokens === 'object') icsTokensStore = loadedIcs;
} catch (e) { /* first run */ }
let icsTokDirty = false, icsTokTimer = null;
function saveIcsTokens() {
  if (!icsTokDirty) return;
  icsTokDirty = false;
  try { fs.writeFileSync(ICS_TOKENS_FILE, JSON.stringify(icsTokensStore)); } catch (e) { /* ephemeral fs: ignore */ }
}
function markIcsTokDirty() {
  icsTokDirty = true;
  if (!icsTokTimer) { icsTokTimer = setTimeout(() => { icsTokTimer = null; saveIcsTokens(); }, 500); if (icsTokTimer.unref) icsTokTimer.unref(); }
}
function findIcsToken(email, member) {
  for (const t of Object.keys(icsTokensStore.tokens)) {
    const rec = icsTokensStore.tokens[t];
    if (rec && rec.email === email && !!rec.member === !!member) return { token: t, rec: rec };
  }
  return null;
}
function createIcsToken(email, member, keys) {
  const found = findIcsToken(email, member);
  if (found) {
    const merged = new Set(found.rec.keys || []);
    for (const k of keys || []) if (publicByKey.has(k)) merged.add(k);
    found.rec.keys = Array.from(merged);
    markIcsTokDirty(); saveIcsTokens();
    return found.token;
  }
  const token = crypto.randomBytes(18).toString('hex');
  icsTokensStore.tokens[token] = { email: email, member: !!member, keys: (keys || []).filter(k => publicByKey.has(k)), createdAt: new Date().toISOString() };
  markIcsTokDirty(); saveIcsTokens();
  return token;
}
function resolveSubKeys(rec) {
  const keys = new Set(rec.keys || []);
  for (const s of remindersStore.signups) if (s && s.email === rec.email && s.raceKey && publicByKey.has(s.raceKey)) keys.add(s.raceKey);
  if (rec.member) {
    const u = usersStore.users.find(x => x.email === rec.email);
    if (u) for (const k of (u.listKeys || [])) if (publicByKey.has(k)) keys.add(k);
  }
  return Array.from(keys);
}
// POST /api/ics/subscribe {email, keys[]} — guest subscription link.
function handleIcsSubscribe(body) {
  const email = String(body.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) return { status: 400, error: isEn(body) ? 'Enter a valid email address.' : '請輸入有效的電郵地址。' };
  const keys = Array.isArray(body.keys) ? body.keys.map(String).filter(k => publicByKey.has(k)).slice(0, 60) : [];
  const token = createIcsToken(email, false, keys);
  bump('event', 'ics_subscribe');
  return { ok: true, url: SITE_BASE + '/api/deadlines.ics?sub=' + token };
}
// GET /api/ics/my-subscribe — member subscription link (session).
function handleIcsMySubscribe(req) {
  const u = sessionUser(req);
  if (!u) return { status: 401, error: 'not logged in' };
  const token = createIcsToken(u.email, true, []);
  bump('event', 'ics_subscribe');
  return { ok: true, url: SITE_BASE + '/api/deadlines.ics?sub=' + token };
}
// ============================================================
// Entry pack by email (2026-12-17): POST /api/entry-pack {raceKey}
// — a signed-in member taps 「電郵我報名詳情」 on a race page and
// receives that race's entry pack at their account email. The pack
// is composed ONLY from the race's stored fields (official link,
// entry dates with their existing date-nature labels, fee note,
// guide steps, document checklist, pre-race pack); a field the
// record does not have is simply absent — never invented, never
// padded. The SAME composer (entryPackSections) also supplies the
// pack appended to reminder and status-change emails for signups
// that express entry intent — one composer, never forked.
// Language follows the request's page language, the same way
// reminder signups store theirs (member accounts store no
// language). Rate limit (in-memory, same pattern as the auth and
// lookup throttles): the same race at most once per 24 hours per
// member, at most 10 packs per member per 24 hours; only a
// successful send is recorded, so a failed send never burns quota.
// ============================================================
const entryPackLog = new Map(); // email -> [{ k: raceKey, t: ts }]
const EP_SAME_RACE_MS = 24 * 3600 * 1000;
const EP_DAY_MS = 24 * 3600 * 1000;
const EP_DAY_CAP = 10;
function entryPackRetryMin(email, raceKey) {
  const now = Date.now();
  const arr = (entryPackLog.get(email) || []).filter(x => now - x.t < EP_DAY_MS);
  entryPackLog.set(email, arr);
  if (arr.length >= EP_DAY_CAP) return Math.max(1, Math.ceil((arr[0].t + EP_DAY_MS - now) / 60000));
  for (const x of arr) if (x.k === raceKey && now - x.t < EP_SAME_RACE_MS) return Math.max(1, Math.ceil((x.t + EP_SAME_RACE_MS - now) / 60000));
  return 0;
}
function entryPackRecord(email, raceKey) {
  const arr = entryPackLog.get(email) || [];
  arr.push({ k: raceKey, t: Date.now() });
  entryPackLog.set(email, arr);
  if (entryPackLog.size > 2000) entryPackLog.clear();
}
// The ONE entry-pack composer. Returns the pack's content lines
// (sections separated by '' lines, no leading/trailing ''), built
// ONLY from the race's stored fields; a section whose field the
// record does not have is omitted entirely — no filler, no
// estimates, no "to be confirmed" padding inside an email. The
// entry-status line appears only when the status is definitive
// (open/closed) AND the record has been verified (lastVerified),
// mirroring the site's own display rule — an unverified "open" is
// never emailed as fact. Used by the on-demand entry-pack email
// AND appended to reminder / status-change emails (below).
function entryPackSections(race, en) {
  const L = {
    official: en ? 'Official entry link' : '官方報名連結',
    dates: en ? 'Entry dates' : '報名日期',
    status: en ? 'Entry status' : '報名狀態',
    open: en ? 'Entries open' : '開報',
    ballotOpen: en ? 'Ballot opens' : '抽籤開始',
    ballotClose: en ? 'Ballot closes' : '抽籤截止',
    results: en ? 'Ballot results announced' : '抽籤結果公布',
    payment: en ? 'Payment deadline' : '繳費期限',
    payNote: en ? 'Payment' : '繳費',
    deadline: en ? 'Entry deadline' : '報名截止',
    method: en ? 'How to enter' : '報名方式',
    fee: en ? 'Entry fee' : '費用',
    steps: en ? 'Entry steps' : '報名步驟',
    docs: en ? 'Documents to prepare' : '文件清單',
    prerace: en ? 'Pre-race pack' : '賽前資訊'
  };
  const out = [];
  const push = arr => { if (out.length) out.push(''); for (const l of arr) out.push(l); };
  if (race.sourceUrl) push([L.official + ': ' + race.sourceUrl]);
  const dateLines = [];
  const _phase = entryPhaseSrv(race);
  if (race.lastVerified && (_phase === 'open' || _phase === 'ballot-open' || _phase === 'partial' || _phase === 'closed' || _phase === 'upcoming')) dateLines.push(L.status + ': ' + (_phase === 'ballot-open' ? (en ? 'Ballot open' : '抽籤進行中') : _phase === 'open' ? (en ? 'Open for entries' : '接受報名中') : _phase === 'partial' ? (en ? 'Some distances open' : '部分組別接受報名') : _phase === 'upcoming' ? (en ? 'Not yet open' : '尚未開報') : (en ? 'Entries closed' : '報名已截止')));
  if (entryWindowSrv(race)) dateLines.push(entryWindowTextSrv(race, en));
  const openDate = entryWindowSrv(race) ? null : (race.ballotOpenDate || race.entryOpenDate);
  if (openDate) dateLines.push((race.ballotOpenDate ? L.ballotOpen : L.open) + ': ' + openDate);
  if (race.ballotCloseDate) dateLines.push(L.ballotClose + ': ' + race.ballotCloseDate);
  if (race.ballotResultDate) dateLines.push(L.results + ': ' + race.ballotResultDate);
  if (race.payDeadline) dateLines.push(L.payment + ': ' + race.payDeadline);
  else if (race.payNote || race.payNoteEn) dateLines.push(L.payNote + ': ' + (en ? (race.payNoteEn || race.payNote) : race.payNote));
  if (!entryWindowSrv(race) && race.entryDeadline && race.entryDeadline !== race.ballotCloseDate) dateLines.push(L.deadline + ': ' + race.entryDeadline);
  const method = en ? (race.entryMethodEn || race.entryMethod) : race.entryMethod;
  if (method) dateLines.push(L.method + ': ' + method);
  if (dateLines.length) push([L.dates + ':'].concat(dateLines.map(d => '- ' + d)));
  const fee = en ? (race.feeNoteEn || race.feeNote) : race.feeNote;
  if (fee) push([L.fee + ': ' + fee]);
  const steps = en ? (race.guideStepsEn || race.guideSteps) : race.guideSteps;
  if (steps && steps.length) push([L.steps + ':'].concat(steps.map((s, i) => (i + 1) + '. ' + s)));
  const docs = en ? (race.docsListEn || race.docsList) : race.docsList;
  if (docs && docs.length) push([L.docs + ':'].concat(docs.map(d => '- ' + d)));
  const pp = race.preracePack;
  if (pp && pp.sections && pp.sections.length) {
    const secs = en ? (pp.sectionsEn || pp.sections) : pp.sections;
    const block = [L.prerace + (pp.edition ? ' · ' + pp.edition : '') + ':'];
    for (const s of secs) {
      block.push('', s.title);
      for (const row of (s.rows || [])) block.push('- ' + row[0] + ': ' + row[1]);
    }
    push(block);
  }
  return out;
}
// Which reminder signups receive the pack inside their reminder /
// status-change emails: the ones expressing intent to enter THIS
// race — want (race-page reminder), lifecycle (ballot cycle),
// openings (opening-week table) and more (the same signup form
// hosted in the card's sheet; same intent, different doorway).
// Excluded: next (a next-edition alert — this record's pack
// describes the edition whose entry already closed, so attaching
// it would mislead) and outbound (a by-the-way signup offered
// after the visitor already clicked through to the official entry
// page). Returns the pack lines with their heading, or null.
function reminderPackLines(signup, race, en) {
  if (!race) return null;
  const src = signup.source || 'want';
  if (['want', 'lifecycle', 'openings', 'more'].indexOf(src) < 0) return null;
  const secs = entryPackSections(race, en);
  if (!secs.length) return null;
  return [(en ? 'Entry details:' : '報名資料：')].concat(secs);
}
function entryPackEmail(race, en) {
  const nameZh = race.nameZh || race.nameEn || race.sourceKey;
  const nameEn = race.nameEn || race.nameZh || race.sourceKey;
  const name = en ? nameEn : nameZh;
  const url = 'https://allez.hk/race/' + encodeURIComponent(race.sourceKey);
  const L = {
    intro: en ? 'You tapped "Email me the entry details" on this race\'s page on ALLEZ. Here is its entry pack, for offline reference.' : '你剛在 ALLEZ 的賽事頁按了「電郵我報名詳情」，以下是這場賽事的報名資料，方便你離線查閱。',
    raceDate: en ? 'Race date' : '比賽日期',
    page: en ? 'Race page' : '賽事頁',
    latest: en ? 'Always check the organiser\'s latest announcement for the final word.' : '最新消息以主辦單位官方公布為準。',
    reply: en ? 'Reply to this email to reach the ALLEZ team.' : '回覆本電郵即可聯絡 ALLEZ 團隊。',
    sign: en ? '— The ALLEZ team' : '— ALLEZ 團隊'
  };
  const lines = ['ALLEZ', '', name];
  if (race.startDate) lines.push(L.raceDate + ': ' + race.startDate + (race.endDate && race.endDate !== race.startDate ? ' – ' + race.endDate : ''));
  lines.push('', L.intro);
  const secs = entryPackSections(race, en);
  if (secs.length) { lines.push(''); for (const l of secs) lines.push(l); }
  lines.push('', L.page + ': ' + url, '', L.latest, L.reply, '', L.sign);
  const short = en
    ? '中文摘要：你剛在 ALLEZ 按了「電郵我報名詳情」，「' + nameZh + '」的報名資料已整理如上。賽事頁：' + url
    : 'In English: You asked ALLEZ to email you the entry details for ' + nameEn + '; the full pack is above. Race page: ' + url;
  const text = lines.join('\n') + '\n\n— — —\n' + short + '\n';
  const linkify = s => escHtml(s).replace(escHtml(url), '<a href="' + url + '">' + url + '</a>').replace(race.sourceUrl ? escHtml(race.sourceUrl) : '\u0000', race.sourceUrl ? '<a href="' + escHtml(race.sourceUrl) + '">' + escHtml(race.sourceUrl) + '</a>' : '');
  const htmlMain = lines.map(l => l ? '<p style="margin:0 0 10px">' + linkify(l) + '</p>' : '').join('');
  const html = '<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#1a1a1a">' + htmlMain
    + '<p style="margin:16px 0 0;font-size:13px;color:#666">' + linkify(short) + '</p></div>';
  return { subject: (en ? 'ALLEZ entry details: ' : 'ALLEZ 報名詳情：') + name, text: text, html: html };
}
async function handleEntryPack(body, req) {
  const u = sessionUser(req);
  if (!u) return { status: 401, ok: false, error: 'not_logged_in' };
  const race = publicByKey.get(String(body.raceKey || ''));
  if (!race) return { status: 404, ok: false, error: 'race_not_found' };
  if (!mail.mailEnabled()) return { status: 503, ok: false, error: 'mail_unavailable' };
  const retry = entryPackRetryMin(u.email, race.sourceKey);
  if (retry) return { status: 429, ok: false, error: 'rate_limited', retryAfterMin: retry };
  const em = entryPackEmail(race, isEn(body));
  const r = await mail.sendMail({ to: u.email, subject: em.subject, text: em.text, html: em.html });
  if (!r || !r.ok) return { status: (r && r.skipped) ? 503 : 502, ok: false, error: (r && r.skipped) ? 'mail_unavailable' : 'send_failed' };
  entryPackRecord(u.email, race.sourceKey);
  bump('event', 'entry_pack_sent');
  return { ok: true, sent: true };
}
// POST /api/auth/forgot — ALWAYS the same generic answer, whether or
// not the email has an account, so the endpoint can never be used to
// enumerate members. A token is created only when the account exists
// AND the mail chain is live; if the send fails the token is removed
// again (a dead link in no inbox is worse than none).
async function handleForgot(body, req) {
  if (authRateLimited(req)) return { status: 429, error: isEn(body) ? 'Too many attempts — wait a minute and try again.' : '嘗試次數太多，等一分鐘再試。' };
  const email = String(body.email || '').trim().toLowerCase();
  const generic = { ok: true };
  if (!EMAIL_RE.test(email) || email.length > 254) return generic;
  const u = usersStore.users.find(x => x.email === email);
  if (!u || !mail.mailEnabled()) return generic;
  const tok = crypto.randomBytes(32).toString('hex');
  resetTokens = resetTokens.filter(t => t.email !== email && t.exp > Date.now());
  resetTokens.push({ h: resetTokenHash(tok), email: email, exp: Date.now() + 3600 * 1000 });
  markResetDirty(); saveResetTokens();
  const em = resetEmail(email, 'https://allez.hk/account?reset=' + tok, isEn(body));
  const r = await mail.sendMail({ to: email, subject: em.subject, text: em.text, html: em.html });
  if (!r || !r.ok) {
    resetTokens = resetTokens.filter(t => t.h !== resetTokenHash(tok));
    markResetDirty(); saveResetTokens();
  }
  return generic;
}
// POST /api/auth/reset { token, newPassword } — validates the token
// (hash match, unexpired), sets the new password with the same scrypt
// scheme as registration, burns the token and clears every session
// for the account. Works for Google-provider accounts too: the token
// proves control of the mailbox, which is the same trust basis as the
// Google sign-in itself, so setting a password is legitimate account
// recovery (reasoning logged in the 2026-12-17 build log).
function handleReset(body, req) {
  if (authRateLimited(req)) return { status: 429, error: isEn(body) ? 'Too many attempts — wait a minute and try again.' : '嘗試次數太多，等一分鐘再試。' };
  const tok = String(body.token || '');
  const pw = String(body.newPassword || '');
  const bad = { error: isEn(body) ? 'That reset link is invalid or has expired — please request a new one.' : '這條重設連結無效或已過期，請重新申請。' };
  if (!tok) return bad;
  const h = resetTokenHash(tok);
  const rec = resetTokens.find(t => t.h === h);
  if (!rec || rec.exp <= Date.now()) {
    if (rec) { resetTokens = resetTokens.filter(t => t !== rec); markResetDirty(); saveResetTokens(); }
    return bad;
  }
  if (pw.length < 8) return { error: isEn(body) ? 'Password needs at least 8 characters.' : '密碼最少 8 個字。' };
  if (pw.length > 200) return { error: isEn(body) ? 'Password is too long — keep it under 200 characters.' : '密碼太長，最多 200 個字。' };
  const u = usersStore.users.find(x => x.email === rec.email);
  if (!u) { resetTokens = resetTokens.filter(t => t !== rec); markResetDirty(); saveResetTokens(); return bad; }
  u.pass = hashPassword(pw);
  if (!u.provider) u.provider = 'email';
  markUsersDirty(); saveUsers();
  resetTokens = resetTokens.filter(t => t !== rec);
  markResetDirty(); saveResetTokens();
  let cleared = false;
  for (const [k, v] of sessions) if (v.email === u.email) { sessions.delete(k); cleared = true; }
  if (cleared) markSessionsDirty();
  bump('event', 'member_reset');
  return { ok: true, user: publicUser(u), profile: u.profile || null, list: u.list || {}, setCookie: sessionSetCookie(req, newSession(u.email)) };
}
// --- "Sign in with Google" (OAuth 2.0 authorization-code flow,
// server-side, hand-rolled on the global fetch — no new dependencies).
// OPTIONAL and dark-launched: unless BOTH GOOGLE_CLIENT_ID and
// GOOGLE_CLIENT_SECRET are set in the host environment, the routes 404
// and the /account page does not render the button at all. A Google
// sign-in lands on the SAME account store and the SAME session cookie
// as the password flow: an existing account with that email is signed
// in as-is; a new email creates an account with provider 'google' and
// NO password hash (pass stays null — verifyPassword already fails
// closed on a non-scrypt value, so the password form can never sign
// such an account in, and no password UI anywhere assumes one exists).
// The redirect URI is derived from the request host, so both allez.hk
// and the onrender.com host work once each is whitelisted in the
// Google Cloud Console.
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const GOOGLE_ENABLED = !!(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);
function googleRedirectUri(req) {
  const proto = String((req.headers && req.headers['x-forwarded-proto']) || 'https').split(',')[0].trim() || 'https';
  const host = String((req.headers && req.headers.host) || 'allez.hk');
  return proto + '://' + host + '/api/auth/google/callback';
}
function safeNextPath(v) {
  const s = String(v || '');
  return (s.charAt(0) === '/' && s.charAt(1) !== '/' && s.indexOf('\\') < 0 && s.length <= 200) ? s : '/account';
}
function googleStateSign(payloadB64) {
  return crypto.createHmac('sha256', GOOGLE_CLIENT_SECRET).update(payloadB64).digest('base64url');
}
function handleGoogleStart(req, url) {
  if (!GOOGLE_ENABLED) return null;
  const next = safeNextPath(url.searchParams.get('next'));
  const nonce = crypto.randomBytes(16).toString('hex');
  const payloadB64 = Buffer.from(JSON.stringify({ n: nonce, next: next, exp: Date.now() + 10 * 60 * 1000 })).toString('base64url');
  const state = payloadB64 + '.' + googleStateSign(payloadB64);
  const qs = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: googleRedirectUri(req),
    response_type: 'code',
    scope: 'openid email profile',
    state: state,
    access_type: 'online',
    prompt: 'select_account'
  });
  const secure = String((req.headers && req.headers['x-forwarded-proto']) || '') === 'https' ? '; Secure' : '';
  return {
    location: 'https://accounts.google.com/o/oauth2/v2/auth?' + qs.toString(),
    cookie: 'allez_gstate=' + nonce + '; Path=/; Max-Age=600; HttpOnly; SameSite=Lax' + secure
  };
}
async function handleGoogleCallback(req, url) {
  const fail = { location: '/account', cookies: ['allez_gstate=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax'] };
  if (!GOOGLE_ENABLED) return null;
  try {
    if (authRateLimited(req)) return fail;
    const code = String(url.searchParams.get('code') || '');
    const state = String(url.searchParams.get('state') || '');
    if (!code || !state || url.searchParams.get('error')) return fail;
    // State: HMAC-signed payload (nonce + return path + expiry), and the
    // nonce must also match the cookie set at flow start (CSRF binding).
    const dot = state.lastIndexOf('.');
    if (dot <= 0) return fail;
    const payloadB64 = state.slice(0, dot);
    const gotSig = Buffer.from(state.slice(dot + 1));
    const expSig = Buffer.from(googleStateSign(payloadB64));
    if (gotSig.length !== expSig.length || !crypto.timingSafeEqual(gotSig, expSig)) return fail;
    let payload;
    try { payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')); } catch (e) { return fail; }
    if (!payload || !payload.n || !payload.exp || Date.now() > payload.exp) return fail;
    if (parseCookies(req).allez_gstate !== payload.n) return fail;
    const next = safeNextPath(payload.next);
    // Exchange the code, then read the profile from Google's userinfo
    // endpoint with the access token — server-side, so the identity is
    // Google-verified, never taken from the browser.
    const tokRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: googleRedirectUri(req),
        grant_type: 'authorization_code'
      }).toString()
    });
    if (!tokRes.ok) return fail;
    const tok = await tokRes.json();
    if (!tok || !tok.access_token) return fail;
    const uiRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { 'Authorization': 'Bearer ' + tok.access_token }
    });
    if (!uiRes.ok) return fail;
    const ui = await uiRes.json();
    const email = String((ui && ui.email) || '').trim().toLowerCase();
    if (!ui || ui.email_verified !== true || !EMAIL_RE.test(email) || email.length > 254) return fail;
    let u = usersStore.users.find(x => x.email === email);
    if (!u) {
      const gname = stripUrls(String(ui.name || '')).replace(/\s+/g, ' ').trim().slice(0, 30);
      u = { email: email, pass: null, provider: 'google', name: gname, createdAt: Date.now(), profile: null, list: {} };
      usersStore.users.push(u);
      markUsersDirty();
      bump('event', 'member_register');
    } else if (!u.name && ui.name) {
      u.name = stripUrls(String(ui.name)).replace(/\s+/g, ' ').trim().slice(0, 30);
      markUsersDirty();
    }
    bump('event', 'member_google_login');
    return {
      location: next,
      cookies: [sessionSetCookie(req, newSession(email)), 'allez_gstate=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax']
    };
  } catch (e) { return fail; }
}
function handleMe(req) {
  const u = sessionUser(req);
  if (!u) return { user: null };
  return { user: publicUser(u), profile: u.profile || null, list: u.list || {} };
}
function handleListSave(body, req) {
  const u = sessionUser(req);
  if (!u) return { status: 401, error: 'not logged in' };
  u.list = cleanList(body.list);
  markUsersDirty();
  return { ok: true };
}
function handleProfileSave(body, req) {
  const u = sessionUser(req);
  if (!u) return { status: 401, error: 'not logged in' };
  if (body.profile !== null && body.profile !== undefined) {
    const cleaned = cleanProfile(body.profile);
    if (cleaned === null) return { error: isEn(body) ? 'That profile could not be saved.' : '個人檔案無法儲存。' };
    u.profile = cleaned;
  } else {
    u.profile = null;
  }
  markUsersDirty();
  return { ok: true };
}
function handleNameSave(body, req) {
  const u = sessionUser(req);
  if (!u) return { status: 401, error: 'not logged in' };
  u.name = stripUrls(body.name).replace(/\s+/g, ' ').trim().slice(0, 30);
  markUsersDirty();
  return { ok: true, user: publicUser(u) };
}
function stripUrls(s) {
  return String(s || '').replace(/https?:\/\/\S+/gi, '').replace(/\bwww\.\S+/gi, '');
}
// simple in-memory rate limit: at most one comment per 10s per client
const commentLastPost = new Map();
// Light-touch word filter: hard spam / commercial-abuse terms only. Mild
// runner slang is deliberately NOT blocked — the visitor comes first; the
// daily patrol + admin hide handle the grey area.
const COMMENT_BLOCKLIST = ['賭博', '博彩', '娛樂城', '網上賭場', '線上賭', '貸款', '借錢app', '威而鋼', '壯陽', '援交', '色情網', '穩賺', '日入過萬', '保證獲利', '加微信', '加line搵', 'casino', 'viagra', 'porn', 'crypto signal'];
function commentBlocked(s) {
  const t = String(s || '').toLowerCase();
  return COMMENT_BLOCKLIST.some(w => t.indexOf(w.toLowerCase()) >= 0);
}
// Photo uploads were retired on 2026-12-17: comments are text-only.
// Photos stored on older comments stay in the store untouched (no data
// loss) but are no longer served or rendered.
function publicComment(c) { return { id: c.id, name: c.name, tag: c.tag, band: c.band || '', text: c.text, ts: c.ts, rating: c.rating || 0, subs: c.subs || null, photo: '', useful: c.useful || 0, parentId: c.parentId || '', seg: c.seg || '' }; }
// Verified-participation lookup (2026-12-17): the set of emails that
// hold a non-test entry-form submission for this race, via entry.js.
// Matching is server-side only; the raw list never leaves the server.
function verifiedSetFor(raceId) {
  try { return entryMod && entryMod.verifiedEmailsFor ? entryMod.verifiedEmailsFor(raceId) : new Set(); }
  catch (e) { return new Set(); }
}
function withVerified(pc, raw, vset) {
  pc.verified = !!(raw && raw.aemail && vset.has(String(raw.aemail).toLowerCase()));
  return pc;
}
// Review gate (2026-12-18, Lau's decision): 後感 are participant-only.
// A member may post on a race only once the race is over (Hong Kong
// date, against the race's end date where it has one) AND they carry a
// participation signal: (a) an entry-form submission for that race
// matched server-side by email — those posters keep the 核實參賽
// badge — or (b) an "entered" mark in their own member list. Page keys
// with no race record (the Hakone spectator page) are not race reviews
// and keep the open behaviour they have always had.
function reviewEligibility(req, raceId) {
  const race = byKey.get(raceId);
  if (!race) return { canPost: true, verified: false, reason: 'open' };
  const user = req ? sessionUser(req) : null;
  if (!user) return { canPost: false, verified: false, reason: 'anon' };
  const endD = race.endDate || race.startDate;
  const d = endD ? daysUntilDate(endD, hkTodayStr()) : null;
  if (d === null || d >= 0) return { canPost: false, verified: false, reason: 'pre' };
  const email = String(user.email || '').toLowerCase();
  if (verifiedSetFor(raceId).has(email)) return { canPost: true, verified: true, reason: 'ok' };
  const lst = (user.list && typeof user.list === 'object') ? user.list[raceId] : null;
  if (lst && lst.st === 'entered') return { canPost: true, verified: false, reason: 'ok' };
  return { canPost: false, verified: false, reason: 'notpart' };
}
function reviewGateError(body, reason) {
  const en = isEn(body);
  if (reason === 'anon') return en ? 'Runner reviews are for participants — please sign in first.' : '參賽後感只供參賽者分享，請先登入。';
  if (reason === 'pre') return en ? 'This race has not finished yet — reviews open to participants after race day.' : '這場比賽尚未結束，參賽後感會於比賽後開放予參賽者分享。';
  return en ? 'Runner reviews are for participants — if you took part, mark yourself as entered on the race page, or sign in with the email you entered with.' : '參賽後感只供參賽者分享。如你有參賽，請先在賽事頁標記已報名，或以報名時使用的電郵登入。';
}
// Comment threads keyed by race sourceKey, plus a small allowlist of
// dedicated page keys for form pages that have no race entry of their
// own (the Hakone Ekiden page — a spectator event, not an enterable race).
const PAGE_CMT_KEYS = new Set(['hakone-2027']);
function cmtKeyOk(id) { return byKey.has(id) || PAGE_CMT_KEYS.has(id); }
function handleCommentsGet(url, req) {
  const raceId = String(url.searchParams.get('raceId') || '');
  if (!cmtKeyOk(raceId)) return { error: 'race not found' };
  const visible = commentsStore.comments.filter(c => c.raceId === raceId && !c.hidden);
  // Top-level comments carry the ratings; replies are plain text
  // hanging off a parent. Legacy comments have no parentId — top-level.
  const all = visible.filter(c => !c.parentId);
  const repliesByParent = {};
  visible.filter(c => c.parentId).forEach(r => {
    (repliesByParent[r.parentId] = repliesByParent[r.parentId] || []).push(r);
  });
  const rated = all.filter(c => Number.isInteger(c.rating) && c.rating >= 1 && c.rating <= 5);
  const ratingAvg = rated.length ? Math.round((rated.reduce((s, c) => s + c.rating, 0) / rated.length) * 10) / 10 : 0;
  const vset = verifiedSetFor(raceId);
  const list = all.sort((a, b) => b.ts - a.ts).slice(0, 100).map(c => {
    const pc = withVerified(publicComment(c), c, vset);
    // Replies show oldest-first under their parent; a hidden parent never
    // reaches this list, so its replies stay hidden with it.
    pc.replies = (repliesByParent[c.id] || []).sort((a, b) => a.ts - b.ts).slice(0, 50).map(r => withVerified(publicComment(r), r, vset));
    return pc;
  });
  // "Toughest part" distribution over top-level comments that set one.
  const segDist = {};
  let segTotal = 0;
  for (const c of all) if (c.seg && COMMENT_SEGS.includes(c.seg)) { segDist[c.seg] = (segDist[c.seg] || 0) + 1; segTotal++; }
  const subAvg = {};
  ['course', 'water', 'bags', 'transport'].forEach(f => {
    const vals = all.map(c => (c.subs && Number.isInteger(c.subs[f]) && c.subs[f] >= 1 && c.subs[f] <= 5) ? c.subs[f] : null).filter(v => v !== null);
    subAvg[f] = { avg: vals.length ? Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10) / 10 : 0, count: vals.length };
  });
  return { comments: list, ratingAvg, ratingCount: rated.length, subAvg, segDist, segTotal, elig: reviewEligibility(req, raceId) };
}
function handleCommentsPost(body, req) {
  const raceId = String(body.raceId || '');
  if (!cmtKeyOk(raceId)) return { error: 'race not found' };
  // Participant-only gate (2026-12-18): anonymous, pre-race and
  // non-participant posts are refused before anything else runs.
  const elig = reviewEligibility(req, raceId);
  if (!elig.canPost) return { error: reviewGateError(body, elig.reason) };
  const clientKey = String((req.socket && req.socket.remoteAddress) || 'unknown');
  const now = Date.now();
  if (now - (commentLastPost.get(clientKey) || 0) < 10000) return { error: isEn(body) ? 'No rush — wait a few seconds and post again.' : '不用急，等幾秒再留言。' };
  const text = stripUrls(body.text).replace(/\s+/g, ' ').trim();
  if (!text) return { error: isEn(body) ? 'Write a line first.' : '請先寫下一句。' };
  if (text.length > 300) return { error: isEn(body) ? 'Comments are limited to 300 characters' : '留言最長 300 字' };
  const name = stripUrls(body.name).replace(/\s+/g, ' ').trim().slice(0, 30) || (isEn(body) ? 'Participant' : '參加者');
  if (commentBlocked(text) || commentBlocked(name)) return { error: isEn(body) ? 'Some words in that comment cannot go up — try rephrasing.' : '留言中有字眼無法發佈，請改一改再試。' };
  // Replies (YouTube-style, one level only): parentId must name a visible
  // top-level comment on the same race. A reply is plain text — ratings,
  // tags, bands and sub-ratings stay with the top-level form.
  let parentId = '';
  if (body.parentId) {
    const parent = commentsStore.comments.find(x => x.id === String(body.parentId));
    if (!parent || parent.hidden || parent.raceId !== raceId || parent.parentId) return { error: isEn(body) ? 'That comment cannot be replied to any more.' : '那句留言現在無法回覆。' };
    parentId = parent.id;
  }
  // Ratings are OPTIONAL (user-first): no rating is a perfectly good
  // comment. Aggregates only ever count comments that carry one.
  const ratingRaw = Number(body.rating);
  const rating = (!parentId && Number.isInteger(ratingRaw) && ratingRaw >= 1 && ratingRaw <= 5) ? ratingRaw : 0;
  const tagRaw = parentId ? '' : String(body.tag || '').trim();
  const bandRaw = parentId ? '' : String(body.band || '').trim();
  const segRaw = parentId ? '' : String(body.seg || '').trim();
  const subsRaw = (!parentId && body.subs && typeof body.subs === 'object') ? body.subs : {};
  const subs = {};
  ['course', 'water', 'bags', 'transport'].forEach(f => {
    const v = Number(subsRaw[f]);
    if (Number.isInteger(v) && v >= 1 && v <= 5) subs[f] = v;
  });
  // Photo uploads retired (2026-12-17): any photo field in the request
  // is ignored — comments are text-only now.
  const photo = '';
  // The poster's account email is stored server-side only (never in
  // publicComment) so a later read can mark entry-form-verified
  // participants. Guests post without one and simply never match.
  const poster = req ? sessionUser(req) : null;
  const comment = {
    id: 'c' + now.toString(36) + Math.random().toString(36).slice(2, 7),
    raceId,
    name,
    tag: COMMENT_TAGS.includes(tagRaw) ? tagRaw : '',
    band: COMMENT_BANDS.includes(bandRaw) ? bandRaw : '',
    seg: COMMENT_SEGS.includes(segRaw) ? segRaw : '',
    text,
    rating,
    subs: Object.keys(subs).length ? subs : null,
    photo,
    useful: 0,
    parentId,
    hidden: false,
    ts: now,
    aemail: poster ? String(poster.email || '').toLowerCase() : '',
  };
  commentsStore.comments.push(comment);
  if (commentsStore.comments.length > 5000) commentsStore.comments = commentsStore.comments.slice(-5000);
  if (commentLastPost.size > 1000) commentLastPost.clear();
  commentLastPost.set(clientKey, now);
  markCommentsDirty();
  return { ok: true, comment: withVerified(publicComment(comment), comment, verifiedSetFor(raceId)) };
}
// 「推」/ useful vote on a comment: one per client per comment (in-memory
// dedupe; the count itself persists with the comment).
const usefulVoted = new Set();
function handleCommentUseful(body, req) {
  const id = String(body.id || '');
  const c = commentsStore.comments.find(x => x.id === id);
  if (!c || c.hidden) return { error: 'comment not found' };
  const clientKey = String((req.socket && req.socket.remoteAddress) || 'unknown') + '|' + id;
  if (usefulVoted.has(clientKey)) return { ok: true, useful: c.useful || 0, already: true };
  if (usefulVoted.size > 5000) usefulVoted.clear();
  usefulVoted.add(clientKey);
  c.useful = (c.useful || 0) + 1;
  markCommentsDirty();
  return { ok: true, useful: c.useful };
}
// --- comment reports (wave 14): a 舉報 button on every comment.
// Anyone (signed in or not) can report; the report is stored with the
// comment id and a timestamp, and nothing about the comment's public
// display changes. Reports surface only to the admin (owner session
// or ADMIN_TOKEN) via /api/admin/reports and the admin page. One
// report per client per comment (in-memory dedupe, like the useful
// vote) plus a 5-second per-IP throttle keep the button from becoming
// a spam channel itself.
const REPORTS_FILE = storeFile('reports.json');
let reportsStore = { reports: [] };
try {
  const loadedRp = JSON.parse(fs.readFileSync(REPORTS_FILE, 'utf8'));
  if (loadedRp && Array.isArray(loadedRp.reports)) reportsStore = loadedRp;
} catch (e) { /* first run: start empty */ }
let reportsDirty = false, reportsTimer = null;
function saveReports() {
  if (!reportsDirty) return;
  reportsDirty = false;
  try { fs.writeFileSync(REPORTS_FILE, JSON.stringify(reportsStore)); } catch (e) { /* ephemeral fs: ignore */ }
}
function markReportsDirty() {
  reportsDirty = true;
  if (!reportsTimer) { reportsTimer = setTimeout(() => { reportsTimer = null; saveReports(); }, 1000); if (reportsTimer.unref) reportsTimer.unref(); }
}
const reportVoted = new Set();
const reportLastPost = new Map();
function handleCommentReport(body, req) {
  const id = String(body.id || '');
  const c = commentsStore.comments.find(x => x.id === id);
  if (!c || c.hidden) return { error: isEn(body) ? 'Comment not found.' : '找不到這句留言。' };
  const clientKey = String((req.socket && req.socket.remoteAddress) || 'unknown');
  const now = Date.now();
  if (now - (reportLastPost.get(clientKey) || 0) < 5000) return { error: isEn(body) ? 'Too fast — wait a few seconds and try again.' : '太快了，等幾秒再試。' };
  reportLastPost.set(clientKey, now);
  const dedupeKey = clientKey + '|' + id;
  if (reportVoted.has(dedupeKey)) return { ok: true, already: true };
  if (reportVoted.size > 5000) reportVoted.clear();
  reportVoted.add(dedupeKey);
  reportsStore.reports.push({ id: 'r' + now.toString(36) + Math.random().toString(36).slice(2, 7), commentId: id, raceId: c.raceId, ts: now });
  if (reportsStore.reports.length > 5000) reportsStore.reports = reportsStore.reports.slice(-5000);
  markReportsDirty();
  return { ok: true };
}
function handleAdminReports(url, req) {
  if (!isAdminRequest(url, req)) return null;
  const byId = new Map(commentsStore.comments.map(c => [c.id, c]));
  const list = reportsStore.reports.slice().sort((a, b) => b.ts - a.ts).slice(0, 300).map(rp => {
    const c = byId.get(rp.commentId);
    return { id: rp.id, commentId: rp.commentId, raceId: rp.raceId, ts: rp.ts, comment: c ? { name: c.name, text: c.text, ts: c.ts, hidden: !!c.hidden } : null };
  });
  return { reports: list, total: reportsStore.reports.length };
}
// Admin (daily patrol): list every comment incl. hidden, newest first,
// with comments from the last 48h flagged `fresh` for review; hide/unhide
// one comment. Guarded by ADMIN_TOKEN like the reminders export.
function handleAdminCommentsList(url) {
  if (!ADMIN_TOKEN || url.searchParams.get('token') !== ADMIN_TOKEN) return null;
  const now = Date.now();
  const list = commentsStore.comments.slice().sort((a, b) => b.ts - a.ts).slice(0, 300).map(c => ({
    id: c.id, raceId: c.raceId, name: c.name, text: c.text, ts: c.ts,
    rating: c.rating || 0, useful: c.useful || 0, hidden: !!c.hidden,
    parentId: c.parentId || '',
    fresh: now - c.ts < 48 * 3600 * 1000
  }));
  return { comments: list, total: commentsStore.comments.length };
}
function handleAdminCommentHide(body, url) {
  const token = String(body.token || url.searchParams.get('token') || '');
  if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) return null;
  const c = commentsStore.comments.find(x => x.id === String(body.id || ''));
  if (!c) return { error: 'comment not found' };
  c.hidden = body.hidden !== false;
  markCommentsDirty();
  return { ok: true, id: c.id, hidden: c.hidden };
}

function icsEsc(s) { return String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
function svgEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function ogSvg(r) {
  const title = r ? (r.nameZh || r.nameEn || '') : '全世界比賽，一站盡覽';
  const sub = r ? [r.dateLabel || r.startDate || '日期待公佈', r.venue || '', r.entryDeadline ? '截止 ' + r.entryDeadline : ''].filter(Boolean).join(' · ') : '截止倒數 · 報名教學 · 參賽後感';
  const t = title.length > 20 ? title.slice(0, 20) + '…' : title;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">'
    + '<rect width="1200" height="630" fill="#10130e"/><rect width="1200" height="10" fill="#d92323"/>'
    + '<text x="56" y="120" font-family="Archivo, sans-serif" font-size="72" font-weight="900" fill="#f5f7f1">ALLEZ<tspan fill="#d92323">.</tspan></text>'
    + '<text x="56" y="300" font-family="sans-serif" font-size="52" font-weight="900" fill="#f5f7f1">' + svgEsc(t) + '</text>'
    + '<text x="56" y="380" font-family="sans-serif" font-size="30" fill="#c9cdc2">' + svgEsc(sub) + '</text>'
    + '<text x="56" y="560" font-family="Archivo, sans-serif" font-size="28" font-weight="700" fill="#ff6b64">allez.hk</text></svg>';
}
// Races that have a dedicated 形勢 page elsewhere on the site — the race
// detail page links across to it.
const FORM_PAGE_LINKS = {
  'taipei-marathon-2026': { href: '/taipei', title: '台北馬拉松 2026 形勢頁', sub: '精英陣容、賽會紀錄、賽道看點。', go: '看形勢 →' }
};
const FORM_PAGE_LINKS_EN = {
  'taipei-marathon-2026': { href: '/taipei', title: 'Taipei Marathon 2026 — form guide', sub: 'Elite field, course records, course guide.', go: 'See the form guide →' }
};
// Post-race one-stop: once a race day has passed, link out to the official
// results / photos / certificate pages — but ONLY where an official URL is
// actually in the data (null fields render nothing), plus the review prompt.
function postRaceSection(r, lang) {
  const en = lang === 'en';
  const day = r.endDate || r.startDate;
  if (!day || day >= hkToday()) return '';
  const links = [];
  if (r.resultsUrl) links.push([en ? 'Official results' : '官方成績', r.resultsUrl]);
  if (r.photosUrl) links.push([en ? 'Race photos' : '賽事相片', r.photosUrl]);
  if (r.certUrl) links.push([en ? 'Finisher certificate' : '完賽證書', r.certUrl]);
  if (!links.length) return '';
  const btns = links.map(function (l) { return '<a class="btn btn-line" href="' + svgEsc(l[1]) + '" target="_blank" rel="noopener" style="text-decoration:none">' + l[0] + ' ↗</a>'; }).join('')
    + '<a class="btn btn-red" href="/race/' + encodeURIComponent(r.sourceKey) + '?cmt=1" style="text-decoration:none">' + (en ? 'Finished it? Leave a line' : '結束了？留一句即可') + '</a>';
  return '<section class="sec" id="sec-postrace"><div class="sec-head"><h2>' + (en ? 'After the race' : '賽後') + '</h2><span class="line"></span></div>'
    + '<p class="sec-sub">' + (en ? 'The race is over — results, photos and certificates are on the official pages.' : '比賽已經完結 — 成績、相片與證書請到官方領取。') + '</p>'
    + '<div class="panel"><div style="display:flex;gap:10px;flex-wrap:wrap">' + btns + '</div></div></section>';
}
// Travel package: where a licensed travel agency sells a package for this
// race (entry + hotel), link out to it. The entry claim is the provider's,
// not ALLEZ's — copy attributes it, and no price is shown (prices live on
// the provider's page). Renders only when r.travelPackage is in the data.
// Two destinations, kept clearly separate (Bryan, 15 Dec): the entry
// package is Holication's; race training points to ALLEZ's own
// /running-class page (same Sportiverse course info plus the
// source-tracked sign-up form) — internal link since 15 Dec 17:14, once
// Linus confirmed the source attribution lands in Sportiverse's Sheet.
const TRAINING_URL = '/running-class';
function trainingBtn(en) {
  return '<a class="btn btn-line" href="' + TRAINING_URL + '" style="text-decoration:none">' + (en ? 'Race training — Sportiverse ↗' : '比賽訓練 — Sportiverse ↗') + '</a>';
}
function partnerNote(en) {
  return '<p class="p-note">' + (en
    ? 'Sportiverse is a cooperation partner of ALLEZ; the race training classes are provided by Sportiverse.'
    : 'Sportiverse 為 ALLEZ 的合作夥伴；比賽訓練課程由 Sportiverse 提供。') + '</p>';
}
function packageSection(r, lang) {
  const tp = r.travelPackage;
  if (!tp || !tp.url) return '';
  const raceDay = r.endDate || r.startDate;
  if (raceDay && raceDay < hkToday()) return '';
  const en = lang === 'en';
  const provider = tp.provider || 'Holication';
  if (tp.soldOut) {
    // Review bridge R56 (2026-12-20): a sold-out package keeps its badge
    // and explanation but no longer renders a live purchase button —
    // a buy link beside a sold-out badge contradicts itself.
    return '<section class="sec" id="sec-package"><div class="sec-head"><h2>' + (en ? 'Race travel package' : '海外賽事套票') + '</h2><span class="line"></span></div>'
      + '<p class="sec-sub">' + (en ? 'Overseas race package (race entry + hotel) — provided by Holication, a licensed travel agency. This package is sold out.' : '海外賽事套票（含參賽名額＋酒店）— 由持牌旅行社 Holication 提供。這個套票已經售罄。') + '</p>'
      + '<div class="panel"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span class="badge b-closed">' + (en ? 'Package sold out' : '套票已售罄') + '</span>' + trainingBtn(en) + '</div>' + partnerNote(en) + '</div></section>';
  }
  // Review bridge R296 (2027-01-01): when this edition's entries have
  // closed, the package section must close with them — the routes list
  // on this same page already follows the race phase for the package
  // route (R100 principle), but this section only handled sold-out /
  // not-yet-open / unannounced, so a closed race (Gaomei, closed
  // 2026-12-31 23:59) still rendered a live booking button at the foot
  // of its own page. No CTA, a closed badge, same shape as sold-out.
  const phasePkgEarly = entryPhaseSrv(r);
  if (phasePkgEarly === 'closed') {
    return '<section class="sec" id="sec-package"><div class="sec-head"><h2>' + (en ? 'Race travel package' : '海外賽事套票') + '</h2><span class="line"></span></div>'
      + '<p class="sec-sub">' + (en ? 'Overseas race package (race entry + hotel) — provided by Holication, a licensed travel agency. Entries for this edition have closed, so package entries have closed too.' : '海外賽事套票（含參賽名額＋酒店）— 由持牌旅行社 Holication 提供。本屆賽事報名已經截止，套票報名亦已截止。') + '</p>'
      + '<div class="panel"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span class="badge b-closed">' + (en ? 'Package entries closed' : '套票報名已截止') + '</span>' + trainingBtn(en) + '</div>' + partnerNote(en) + '</div></section>';
  }
  const btn = '<a class="btn btn-red" href="' + svgEsc(tp.url) + '" target="_blank" rel="noopener" style="text-decoration:none">' + (en ? 'Entry package — ' + provider + ' ↗' : '報名套票 — ' + provider + ' ↗') + '</a>';
  // Review bridge R9 (2026-12-20): when the race's own entry has not
  // opened yet (e.g. Daegu's next window is still to come), the
  // package banner must say so — the package being listed is not the
  // race being enterable today.
  const phasePkg = entryPhaseSrv(r);
  const notOpen = phasePkg === 'upcoming'
    ? '<span class="badge b-tbc">' + (en ? 'Race entry not yet open' : '賽事尚未開報') + '</span>'
      + (entryWindowSrv(r) ? '<span style="font-size:13px">' + svgEsc(entryWindowTextSrv(r, en)) + '</span>' : '')
    : phasePkg === 'unannounced'
    // Bridge Turn 12 (R100 residual): beside a "not yet enterable"
    // notice, a bare package link left readers guessing whether the
    // package itself could be bought — the package section now states
    // the race's own arrangements are unannounced too.
    ? '<span class="badge b-tbc">' + (en ? 'Race arrangements not yet announced' : '賽事安排：官方未公布') + '</span>'
    : '';
  return '<section class="sec" id="sec-package"><div class="sec-head"><h2>' + (en ? 'Race travel package' : '海外賽事套票') + '</h2><span class="line"></span></div>'
    + '<p class="sec-sub">' + (en ? 'Overseas race package (race entry + hotel) — provided by Holication, a licensed travel agency. See Holication for prices.' : '海外賽事套票（含參賽名額＋酒店）— 由持牌旅行社 Holication 提供。價錢以 Holication 為準。') + '</p>'
    + '<div class="panel">' + (notOpen ? '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px">' + notOpen + '</div>' : '') + '<div style="display:flex;gap:10px;flex-wrap:wrap">' + btn + trainingBtn(en) + '</div>' + partnerNote(en) + '</div></section>';
}
// Canonical public base for every generated absolute URL (sitemap, OG
// tags, robots). The Render hostname stays reachable, but generated
// URLs always use the custom domain.
const SITE_BASE = 'https://allez.hk';
function sitemapXml() {
  const base = SITE_BASE;
  // Wave 14: private pages (/account, /my) never go to search engines.
  // Wave A (critique fix, 2026-12-19): EVERY public race page is
  // listed — the wave-14 completeness filter left most of the public
  // catalogue out of the sitemap (106 URLs against 291 public race
  // pages), so search engines never saw pages the site itself links
  // everywhere. The 5/5 completeness gate still governs 精選, home
  // featuring and match recommendations; listing a page here makes no
  // claim about its completeness. <lastmod> rides on the race's own
  // verified date where one exists.
  const routes = ['/', '/races', '/calendar', '/packages', '/running-class', '/beginner', '/match', '/deadlines', '/rankings', '/partners', '/trust', '/about', '/privacy', '/terms', '/schkm', '/hakone', '/taipei', '/column'];
  const escX = u => u.replace(/&/g, '&amp;');
  const routeUrls = routes.map(p => '  <url><loc>' + escX(base + p) + '</loc></url>');
  const raceUrls = PUBLIC_RACES.map(r => {
    const v = String(r.lastVerified || r.verifiedAt || '').slice(0, 10);
    const lm = /^\d{4}-\d{2}-\d{2}$/.test(v) ? '<lastmod>' + v + '</lastmod>' : '';
    return '  <url><loc>' + escX(base + '/race/' + encodeURIComponent(r.sourceKey)) + '</loc>' + lm + '</url>';
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + routeUrls.concat(raceUrls).join('\n') + '\n</urlset>\n';
}
const OPENAPI_SPEC = require('./openapi');
// Agent-readability layer (2026-12-19): /llms.txt — the llms.txt
// convention file telling AI assistants what ALLEZ is, where the key
// pages are, and which machine-readable endpoints exist. Every claim
// here is one the site itself makes (Beta; data from organisers'
// official pages, verified); only routes that actually exist are
// listed. No race counts, no availability promises.
const LLMS_TXT = `# ALLEZ

> ALLEZ 是一個賽事日曆網站，整理世界各地跑步、田徑及三項鐵人賽事的比賽日期、報名截止時間、報名方法與費用，另收錄 HYROX 香港站。資料來自各賽事主辦單位的官方頁面，並經核實後刊出；網站目前為 Beta 版，資料持續核實更新中。
> ALLEZ is a race calendar for running, athletics and triathlon events worldwide — plus the HYROX Hong Kong race: race dates, entry deadlines, how to enter, and entry fees. Information comes from each organiser's official pages and is verified before publication. The site is in Beta; data is verified and updated continuously.

## 主要頁面 Key pages

- [賽事列表 All races](https://allez.hk/races): 全部公開賽事，可按地區、項目、報名狀態篩選。All public races, filterable by region, sport and entry status.
- [截止倒數 Entry deadlines](https://allez.hk/deadlines): 即將截止的報名與抽籤，按時間排列。Upcoming entry and ballot deadlines, soonest first.
- [開報週表 Entry openings](https://allez.hk/openings): 即將開放報名的賽事。Races whose entry opens soon.
- [賽事日曆 Race calendar](https://allez.hk/calendar): 按月份查看比賽日期。Race dates by month.
- [海外賽事套票 Overseas race packages](https://allez.hk/packages): 連同酒店的海外賽事套票，由持牌旅行社 Holication 提供。Overseas race packages with hotel, provided by licensed travel agency Holication.
- [達標計數機 Standards calculator](https://allez.hk/rankings): 賽事達標時間與成績預測工具。Qualifying-standard and finish-time tools.
- [渣打香港馬拉松 Standard Chartered Hong Kong Marathon](https://allez.hk/schkm): 專頁。Event hub page.
- [箱根驛傳 Hakone Ekiden](https://allez.hk/hakone): 專頁。Event hub page.
- [台北馬拉松 Taipei Marathon](https://allez.hk/taipei): 專頁。Event hub page.
- [我們如何核實資料 How we verify data](https://allez.hk/trust): 資料核實方法與更正處理。How race data is verified and corrected.
- [關於 ALLEZ About](https://allez.hk/about)

## 機器可讀數據 Machine-readable data

建議 AI 助理先用查詢參數縮窄範圍，只取需要的賽事，不要一次下載全部記錄。AI assistants: query with parameters first and fetch only the races you need, rather than downloading the full catalogue.

- 賽事查詢 Race query: https://allez.hk/api/races?<參數> ，回傳精簡記錄清單（JSON），參數見下。Filtered race list as compact JSON records; parameters below.
- [全部賽事 JSON](https://allez.hk/api/races): 不帶已知查詢參數時，回傳全部公開賽事的完整記錄。With no recognised query parameters, full records for all public races.
- [精簡賽事 JSON](https://allez.hk/api/races/slim): 精簡欄位版本。Lightweight field subset.
- 單場賽事 JSON Single race: https://allez.hk/api/race/<key> ，例如 https://allez.hk/api/race/valencia-marathon-2027 。One race's full record by its key.
- [API 規格 OpenAPI spec](https://allez.hk/openapi.json): 公開讀取 API 的 OpenAPI 3 規格：路徑、查詢參數與回傳欄位。OpenAPI 3 description of the public read API: paths, query parameters and response fields.
- [截止消息 JSON Deadlines feed (JSON)](https://allez.hk/feeds/deadlines.json): 未來報名及抽籤截止的機器可讀清單：賽事、截止日期與時間（當地時間及香港時間）、ALLEZ 賽事頁連結。參數：coreTier=1 只列核心賽事；withinDays=N 只列 N 日內；limit=N 回傳上限。Machine-readable list of upcoming entry and ballot deadlines: race, closing date and time (local and Hong Kong time), and the ALLEZ race-page link. Parameters: coreTier=1 for core-tier races only, withinDays=N, limit=N.
- [截止消息日曆 Deadlines feed (iCalendar)](https://allez.hk/feeds/deadlines.ics): 同一截止清單的 iCalendar 版本，可直接訂閱；支援 coreTier=1 及 withinDays=N 參數。The same deadline list as a subscribable iCalendar feed; accepts the coreTier=1 and withinDays=N parameters.
- [報名截止日曆 Deadlines calendar (personal subscription)](https://allez.hk/api/deadlines.ics): 個人訂閱版截止日曆（可用 sub 訂閱代碼或 keys 指定賽事）。Personal-subscription deadlines calendar (per-user sub token, or keys to pick races).
- [網站地圖 Sitemap](https://allez.hk/sitemap.xml): 全部公開頁面與賽事頁連結。All public page and race-page URLs.

### 賽事查詢參數 Query parameters

參數可自由組合。Parameters combine freely.

- region：地區代碼，如 japan、hong_kong、taiwan、korea、spain、usa。Region code as stored.
- sport：running（跑步）/ athletics（田徑）/ triathlon（三項鐵人）。
- raceType：road（路跑）/ trail（越野）/ track（場地）/ other（其他）。
- phase：報名狀態。open＝目前可報名（包括抽籤開放中及部分項目仍可報名）；亦可指定 ballot-open（抽籤申請開放中）、partial（部分項目仍可報名）、upcoming（尚未開放）、closed（已截止）、unannounced（報名詳情待公佈）、unchecked（資料待確認）。Entry phase; open means entry is currently possible.
- entryType：ballot（抽籤）/ fcfs（先到先得）/ qualifying（達標）/ mixed（混合）。
- keyRace=1：重點海外賽事。Key overseas races.
- hasPkg=1：設有連酒店套票的賽事。Races with a hotel package.
- coreTier=1：核心賽事——本站資源集中的 80 場核心層（深層指南與覆核優先處理）；記錄內的 coreTier 欄位標示同一層別。Core-tier races: the 80-race core layer where this site concentrates its deep guides and re-verification; the coreTier field in each record marks the same tier.
- homeTier=1|2：首頁「重點海外賽事」模組的兩層制層別（見下文 homeTier 欄位說明）；只適用於該模組的賽事，其餘賽事沒有此欄位。The homepage key-overseas module tier (see the homeTier field note below); only races in that module carry the field.
- deadlineWithinDays=N：報名或抽籤將於 N 日內截止（以香港日期計，不包括已截止）。Entry or ballot closing within N days (Hong Kong date, excluding closed races).
- startAfter=YYYY-MM-DD / startBefore=YYYY-MM-DD：比賽日期範圍（包括該日）。Race-date range, inclusive.
- q=關鍵字：在中英文賽事名稱及別名中搜尋。Substring search over Chinese and English race names and aliases.
- limit=N：回傳上限（預設 50；超出上限會自動收窄至全部公開賽事數目）。Maximum records returned (default 50, clamped to the catalogue size).

例子 Examples:

- 日本目前可報名的賽事 Japan races open for entry: https://allez.hk/api/races?region=japan&phase=open
- 30 日內截止 Closing within 30 days: https://allez.hk/api/races?deadlineWithinDays=30
- 重點賽事連套票 Key races with packages: https://allez.hk/api/races?keyRace=1&hasPkg=1
- 核心賽事 Core-tier races: https://allez.hk/api/races?coreTier=1&limit=100

回傳格式 Response: { generatedAt, count, totalMatching, filters, sort, races }。count 為今次回傳數目，totalMatching 為符合條件的總數；如 count 小於 totalMatching，請加大 limit。count is how many records this response carries; totalMatching is the full match count — raise limit if count is smaller. 一般按比賽日期排序（未定日期排最後）；deadlineWithinDays 查詢按最近的截止日期排序。Sorted by race date (undated last), or by nearest closing date for deadlineWithinDays queries. 參數值不正確會回傳 400 錯誤並列出可用值；未知參數會被忽略。Invalid values return a 400 error listing accepted values; unknown parameters are ignored.

### 欄位說明 Field notes

- url：該賽事在 ALLEZ 的頁面，引用時請連結此頁。The race's ALLEZ page — link here when citing.
- phase（記錄內）：open 一般報名開放中；ballot-open 抽籤申請開放中；partial 部分項目已滿、其餘仍可報名；upcoming 尚未開放；closed 已截止；unannounced 報名詳情待公佈；unchecked 資料待確認。Entry phase of the record.
- entryDeadline / ballotCloseDate：報名截止／抽籤申請截止日期；deadlineTime 為截止時間（當地時間，時區見 deadlineTzEn），deadlineTimeHkt 為香港時間；ballotCloseTimeHkt 為抽籤截止的香港時間。未有公佈的欄位不會出現，不會估算。Entry / ballot closing dates; deadlineTime is local time (zone in deadlineTzEn), deadlineTimeHkt and ballotCloseTimeHkt are Hong Kong time. Unpublished fields are omitted, never guessed.
- entryClosedEarly：true 表示一般報名已喺原定截止日之前額滿截止；呢類賽事唔會回傳 entryDeadline 同 entry-close 階段，唔好將原定日期當做仍可報名嘅截止；仍開放嘅候補等途徑照列喺 entryRoutes。true means general entry closed (sold out) before its originally announced deadline; entryDeadline and the entry-close stage are omitted for such races, and any route still open (such as a waiting list) stays listed in entryRoutes.
- fee.headline：官方公佈的一般報名費代表金額（amount 連 currency）。fee.status 為 unannounced 表示費用待公佈；沒有 fee 欄位表示未有費用資料。The published headline entry fee; unannounced means fees are not yet published, and no fee field means no fee data yet.
- fee.items / fee.surcharges：主辦單位公佈的各組別費用組成（每項含 kind、labelZh、amount、currency）及附加費；引用個別組別價格時請用此欄，勿只引 headline。The full published fee composition: every category price (kind, labelZh, amount, currency) plus surcharges. Quote category prices from here, not from the headline alone.
- docsList：報名所需文件（主辦單位公布的要求，如證件、成績證明、醫療證明）；docsListEn 為英文版。Documents required for entry as published by the organiser; docsListEn is the English version.
- stages：賽事階段時間表（開報、截止、抽籤、比賽日等節點，各含日期、時間與時區）。Stage timeline — entry opening, closing, ballot and race-day nodes, each with date, time and time zone.
- guideSteps / preracePack：報名步驟指南／賽前資料（選手包領取地點、時段與規則、比賽日安排）；英文版為 guideStepsEn 及 preracePack 內的 sectionsEn。Step-by-step entry guide / pre-race pack (collection venue, hours and rules, race-day arrangements); English in guideStepsEn and preracePack.sectionsEn.
- qualifyNote：參賽資格說明（達標時間、年齡下限等主辦單位公布的要求）；qualifyNoteEn 為英文版。Eligibility requirements as published by the organiser (qualifying times, age limits); qualifyNoteEn is the English version.
- hasPkg / keyRace：true 分別表示設有連酒店套票／屬重點海外賽事。true marks a hotel package / a key overseas race.
- coreTier：1 表示屬核心賽事層（見上文 coreTier=1 參數）。1 marks a core-tier race (see the coreTier=1 parameter above).
- homeTier：首頁「重點海外賽事」模組的層別。1＝仍可行動（報名開放／抽籤開放／部分組別開放／即將開報），在首頁置頂顯示；2＝已截止或報名詳情未公布的重點大賽，在首頁摺疊顯示，附下屆抽籤時間（主辦未公布的場次沒有可引用的下屆日期）與下屆開報提醒登記。不在該模組、或已完賽的賽事沒有此欄位。The homepage key-overseas tier: 1 = still actionable (entries open, ballot open, partly open, or opening soon), shown on top; 2 = closed or unannounced majors, shown folded with next-edition ballot timing and a next-edition reminder signup. Races outside the module, or already finished, omit the field.
- lastVerified：該賽事資料最後核實日期。引用截止時間或費用前，請留意此日期；網站為 Beta 版，資料持續更新，報名或付款前請再到主辦單位官方頁面（sourceUrl）確認。Date the record was last verified. Check it before quoting a deadline or fee; the site is in Beta and data keeps updating, so confirm on the organiser's official page (sourceUrl) before entering or paying.

每場賽事的詳情頁（https://allez.hk/race/<key>）附有 schema.org SportsEvent 結構化資料（JSON-LD）。Each race detail page also carries schema.org SportsEvent structured data (JSON-LD).
`;

// Agent-readability layer v2 (2026-12-19): queryable filtered JSON on
// GET /api/races?<params>, documented in LLMS_TXT above. With NO
// recognised query parameter the route returns the pre-existing
// full-catalogue payload byte-for-byte (same string, same ETag), so
// existing clients — including any appending unknown parameters such
// as cache-busters — are untouched. Once one recognised parameter is
// present the response is a compact agent projection in an envelope,
// so an assistant answering "which Japan races are still open"
// downloads kilobytes instead of the whole catalogue. Phase is derived
// per request by entryPhaseSrv, the same machine the pages use, never
// the stored entryStatus. Invalid values of recognised parameters get
// a 400 JSON error naming the parameter and the accepted values;
// numeric limits are clamped; unknown parameters are ignored and
// echoed back as ignoredParams so a mistyped name is visible.
const RACE_QUERY_PARAMS = ['region', 'sport', 'raceType', 'phase', 'entryType', 'keyRace', 'hasPkg', 'coreTier', 'homeTier', 'deadlineWithinDays', 'startAfter', 'startBefore', 'q', 'limit'];
const RACE_QUERY_ENUMS = {
  sport: ['running', 'athletics', 'triathlon', 'hyrox'],
  raceType: ['road', 'trail', 'track', 'other'],
  entryType: ['ballot', 'fcfs', 'qualifying', 'mixed'],
  // 'open' is the agent-facing group (entry currently possible:
  // open + ballot-open + partial); the rest are exact phase values.
  phase: ['open', 'ballot-open', 'partial', 'upcoming', 'closed', 'unannounced', 'unchecked']
};
const RACE_QUERY_REGIONS = Array.from(new Set(PUBLIC_RACES.map(r => r.region).filter(Boolean))).sort();
// Per-race agent projection: stored fields copied as-is, absent
// fields omitted (never null-filled, never estimated). fee carries
// the full published composition ({status, items, surcharges,
// headline}); the entry-pack fields (docsList, guideSteps,
// preracePack), stages and qualifyNote ride along so an assistant
// answering from a filtered query sees the same facts as the race
// page (agent-readability extension, 2026-12-19).
/* Home two-tier (2026-12-26, decided): the homepage key-overseas
   module's split, mirrored for agents. The module is built from the
   editorial featured-15 (shell.js FEATURED15), Hong Kong's own
   flagship excluded (it has its own hub presence). homeTier 1 =
   still actionable (entries open / ballot open / partly open /
   opening soon), shown on top; homeTier 2 = closed or unannounced
   majors, shown folded with next-edition timing and a reminder
   signup. Races outside the module, or already finished, carry no
   homeTier. */
const HOME_FEATURED15_SRV = ['schkm-2027', 'taipei-marathon-2026', 'xiamen-marathon-2027', 'kyoto-marathon-2027', 'osaka-marathon-2027', 'tokyo-marathon-2027', 'wan-jin-shi-marathon-2027', 'seoul-marathon-2027', 'boston-marathon-2027', 'london-marathon-2027', 'gold-coast-marathon-2027', 'berlin-marathon-2027', 'chicago-marathon-2027', 'nyc-marathon-2027', 'valencia-marathon-2027'];
function homeTierSrv(r, phase) {
  if (HOME_FEATURED15_SRV.indexOf(r.sourceKey) < 0) return 0;
  if (r.region === 'hong_kong') return 0;
  const d = r.endDate || r.startDate;
  if (d && d < hkToday()) return 0;
  return (phase === 'open' || phase === 'ballot-open' || phase === 'partial' || phase === 'upcoming') ? 1 : 2;
}
function agentRace(r, phase) {
  const o = {
    key: r.sourceKey,
    url: 'https://allez.hk/race/' + encodeURIComponent(r.sourceKey),
    nameZh: r.nameZh, nameEn: r.nameEn,
    region: r.region, sport: r.sport, raceType: r.raceType
  };
  if (r.startDate) o.startDate = r.startDate;
  if (r.endDate) o.endDate = r.endDate;
  if (r.venue) o.venue = r.venue;
  // Bridge turn 28 (R180/R197 residual): the English venue / organiser
  // and the events / note lines were stored but never projected here,
  // so agents reading the API fell back to the Chinese venue and
  // missed side-event notes entirely. Project them as stored.
  const agentVenueEn = r.venueEn || VENUE_EN[r.sourceKey];
  if (agentVenueEn) o.venueEn = agentVenueEn;
  if (r.organiser) o.organiser = r.organiser;
  if (r.organiserEn) o.organiserEn = r.organiserEn;
  if (r.eventsNote) o.eventsNote = r.eventsNote;
  if (r.eventsNoteEn) o.eventsNoteEn = r.eventsNoteEn;
  if (r.note) o.note = r.note;
  if (r.noteEn) o.noteEn = r.noteEn;
  if (r.entryType) o.entryType = r.entryType;
  o.phase = phase;
  // Bridge turn 56 (R222 residual, API layer): a race that closed early
  // (sold out) while its stored entryDeadline is still in the future must
  // not export that future date as a live deadline — the pages already
  // suppress it (shell.js dlChip / detail rows say only 已截止 plus any
  // open alternative route). Mirror that here: omit entryDeadline, its
  // time fields and the entry-close stage, and flag entryClosedEarly so
  // agents can tell the closure was early rather than date-expired.
  const earlyClosed = phase === 'closed' && !!r.entryDeadline && r.entryDeadline > hkToday();
  if (earlyClosed) o.entryClosedEarly = true;
  if (r.entryDeadline && !earlyClosed) o.entryDeadline = r.entryDeadline;
  if (r.deadlineTime && !earlyClosed) o.deadlineTime = r.deadlineTime;
  if (r.deadlineTzEn && !earlyClosed) o.deadlineTzEn = r.deadlineTzEn;
  if (r.deadlineTimeHkt && !earlyClosed) o.deadlineTimeHkt = r.deadlineTimeHkt;
  if (r.ballotOpenDate) o.ballotOpenDate = r.ballotOpenDate;
  if (r.ballotOpenTimeHkt) o.ballotOpenTimeHkt = r.ballotOpenTimeHkt;
  if (r.ballotCloseDate) o.ballotCloseDate = r.ballotCloseDate;
  if (r.ballotCloseTimeHkt) o.ballotCloseTimeHkt = r.ballotCloseTimeHkt;
  if (r.ballotCloseDateHkt) o.ballotCloseDateHkt = r.ballotCloseDateHkt;
  if (r.ballotResultDate) o.ballotResultDate = r.ballotResultDate;
  if (r.entryMethod) o.entryMethod = r.entryMethod;
  if (r.entryMethodEn) o.entryMethodEn = r.entryMethodEn;
  if (r.feeNote) o.feeNote = r.feeNote;
  if (r.feeNoteEn) o.feeNoteEn = r.feeNoteEn;
  if (Array.isArray(r.entryRoutes) && r.entryRoutes.length) o.entryRoutes = r.entryRoutes;
  // Bridge Turn 57 (R225): surface routes stored only as paired stage
  // windows (e.g. Nagoya elite/qualifying) in the projection too.
  const derivedRoutes = derivedStageRoutesSrv(r);
  if (derivedRoutes.length) o.entryRoutes = (o.entryRoutes || []).concat(derivedRoutes);
  if (r.openRouteNote) o.openRouteNote = r.openRouteNote;
  if (r.openRouteNoteEn) o.openRouteNoteEn = r.openRouteNoteEn;
  if (r.fee && r.fee.status) {
    o.fee = { status: r.fee.status };
    if (Array.isArray(r.fee.items) && r.fee.items.length) {
      o.fee.items = r.fee.items.map(it => {
        const x = {};
        for (const k of ['kind', 'labelZh', 'labelEn', 'amount', 'currency', 'unit']) if (it[k] !== undefined) x[k] = it[k];
        return x;
      });
    }
    if (Array.isArray(r.fee.surcharges) && r.fee.surcharges.length) o.fee.surcharges = r.fee.surcharges;
    if (r.fee.headline) {
      const h = {};
      for (const k of ['amount', 'currency', 'kind']) if (r.fee.headline[k] !== undefined) h[k] = r.fee.headline[k];
      if (Object.keys(h).length) o.fee.headline = h;
    }
  }
  if (Array.isArray(r.stages) && r.stages.length) o.stages = earlyClosed ? r.stages.filter(s => !(s && s.kind === 'entry-close' && s.date === r.entryDeadline)) : r.stages;
  if (r.qualifyNote) o.qualifyNote = r.qualifyNote;
  if (r.qualifyNoteEn) o.qualifyNoteEn = r.qualifyNoteEn;
  if (Array.isArray(r.docsList) && r.docsList.length) o.docsList = r.docsList;
  if (Array.isArray(r.docsListEn) && r.docsListEn.length) o.docsListEn = r.docsListEn;
  if (Array.isArray(r.guideSteps) && r.guideSteps.length) o.guideSteps = r.guideSteps;
  if (Array.isArray(r.guideStepsEn) && r.guideStepsEn.length) o.guideStepsEn = r.guideStepsEn;
  if (r.preracePack) o.preracePack = r.preracePack;
  o.hasPkg = hasLivePackageSrv(r);
  o.keyRace = !!r.keyRace;
  const homeTier = homeTierSrv(r, phase);
  if (homeTier) o.homeTier = homeTier;
  if (r.coreTier) o.coreTier = r.coreTier;
  if (r.lastVerified) o.lastVerified = r.lastVerified;
  if (r.sourceUrl) o.sourceUrl = r.sourceUrl;
  return o;
}
function raceQueryResponse(sp) {
  const bad = (parameter, value, accepted) => ({ error: { error: 'invalid_parameter', parameter, value, accepted } });
  const filters = {};
  // Enum-like parameters: case-insensitive, validated against the
  // stored vocabulary so a typo is a 400 with the accepted values,
  // not a silently empty list.
  for (const p of ['region', 'sport', 'raceType', 'phase', 'entryType']) {
    if (!sp.has(p)) continue;
    const raw = sp.get(p);
    const v = String(raw).trim().toLowerCase();
    const accepted = p === 'region' ? RACE_QUERY_REGIONS : RACE_QUERY_ENUMS[p];
    if (!accepted.includes(v)) return bad(p, raw, accepted);
    filters[p] = v;
  }
  for (const p of ['keyRace', 'hasPkg', 'coreTier']) {
    if (!sp.has(p)) continue;
    const raw = sp.get(p);
    const v = String(raw).trim().toLowerCase();
    if (v === '1' || v === 'true') filters[p] = true;
    else if (v === '0' || v === 'false') filters[p] = false;
    else return bad(p, raw, ['1', '0']);
  }
  if (sp.has('homeTier')) {
    const raw = sp.get('homeTier');
    const v = String(raw).trim();
    if (v === '1' || v === '2') filters.homeTier = Number(v);
    else return bad('homeTier', raw, ['1', '2']);
  }
  if (sp.has('deadlineWithinDays')) {
    const raw = sp.get('deadlineWithinDays');
    if (!/^\d+$/.test(String(raw).trim())) return bad('deadlineWithinDays', raw, 'integer >= 0');
    filters.deadlineWithinDays = Math.min(Number(raw), 3650);
  }
  for (const p of ['startAfter', 'startBefore']) {
    if (!sp.has(p)) continue;
    const raw = sp.get(p);
    const v = String(raw).trim();
    // Round-trip through Date so 2027-02-30 is rejected, not rolled.
    const d = /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + 'T00:00:00Z') : null;
    if (!d || isNaN(d) || d.toISOString().slice(0, 10) !== v) return bad(p, raw, 'YYYY-MM-DD');
    filters[p] = v;
  }
  if (filters.startAfter && filters.startBefore && filters.startAfter > filters.startBefore) {
    return bad('startAfter', filters.startAfter, 'on or before startBefore (' + filters.startBefore + ')');
  }
  if (sp.has('q')) {
    const v = String(sp.get('q')).trim().slice(0, 100);
    if (!v) return bad('q', sp.get('q'), 'non-empty search text');
    filters.q = v;
  }
  let limit = 50;
  if (sp.has('limit')) {
    const raw = sp.get('limit');
    if (!/^-?\d+$/.test(String(raw).trim())) return bad('limit', raw, 'integer (clamped to 1..' + PUBLIC_RACES.length + ')');
    limit = Math.max(1, Math.min(Number(raw), PUBLIC_RACES.length));
  }
  filters.limit = limit;
  const ignoredParams = Array.from(new Set(Array.from(sp.keys()).filter(k => !RACE_QUERY_PARAMS.includes(k))));

  const today = hkToday();
  const horizon = filters.deadlineWithinDays !== undefined
    ? new Date(Date.parse(today + 'T00:00:00Z') + filters.deadlineWithinDays * 86400000).toISOString().slice(0, 10)
    : null;
  const qLower = filters.q ? filters.q.toLowerCase() : null;
  const rows = [];
  for (const r of PUBLIC_RACES) {
    if (filters.region && r.region !== filters.region) continue;
    if (filters.sport && r.sport !== filters.sport) continue;
    if (filters.raceType && r.raceType !== filters.raceType) continue;
    if (filters.entryType && r.entryType !== filters.entryType) continue;
    if (filters.keyRace !== undefined && !!r.keyRace !== filters.keyRace) continue;
    if (filters.coreTier !== undefined && !!r.coreTier !== filters.coreTier) continue;
    if (filters.hasPkg !== undefined && hasLivePackageSrv(r) !== filters.hasPkg) continue;
    if (filters.startAfter && (!r.startDate || r.startDate < filters.startAfter)) continue;
    if (filters.startBefore && (!r.startDate || r.startDate > filters.startBefore)) continue;
    if (qLower) {
      const hay = [r.nameZh, r.nameEn].concat(Array.isArray(r.aliases) ? r.aliases : [])
        .filter(Boolean).join('\n').toLowerCase();
      if (!hay.includes(qLower)) continue;
    }
    const phase = entryPhaseSrv(r);
    if (filters.homeTier !== undefined && homeTierSrv(r, phase) !== filters.homeTier) continue;
    if (filters.phase) {
      const ok = filters.phase === 'open'
        ? (phase === 'open' || phase === 'ballot-open' || phase === 'partial')
        : phase === filters.phase;
      if (!ok) continue;
    }
    // Next closing date: the earliest entry/ballot close still ahead.
    // A mixed race whose ballot already closed but whose general entry
    // deadline is near still counts — that deadline is the actionable
    // one — and a ballot closing soon counts even when the entry
    // deadline is later.
    let nextClose = null;
    if (horizon) {
      if (phase === 'closed') continue;
      const closes = [r.entryDeadline, r.ballotCloseDate].filter(d => d && d >= today && d <= horizon).sort();
      if (!closes.length) continue;
      nextClose = closes[0];
    }
    rows.push({ r, phase, nextClose });
  }
  const byStart = (a, b) => {
    const sa = a.r.startDate || '9999-12-31', sb = b.r.startDate || '9999-12-31';
    return sa < sb ? -1 : sa > sb ? 1 : (a.r.sourceKey < b.r.sourceKey ? -1 : 1);
  };
  let sort;
  if (horizon) {
    rows.sort((a, b) => (a.nextClose < b.nextClose ? -1 : a.nextClose > b.nextClose ? 1 : byStart(a, b)));
    sort = 'nextCloseDate asc, then startDate asc (nulls last)';
  } else {
    rows.sort(byStart);
    sort = 'startDate asc (nulls last)';
  }
  const payload = {
    count: Math.min(rows.length, limit),
    totalMatching: rows.length,
    filters, sort,
    races: rows.slice(0, limit).map(x => agentRace(x.r, x.phase))
  };
  if (ignoredParams.length) payload.ignoredParams = ignoredParams;
  // The ETag hashes the data payload, not generatedAt, so revalidation
  // can 304 while the catalogue and phases are unchanged; a phase flip
  // at a deadline instant changes the payload and therefore the ETag.
  return {
    body: JSON.stringify(Object.assign({ generatedAt: new Date().toISOString() }, payload)),
    etag: etagFor(JSON.stringify(payload))
  };
}

// Agent-readability layer (2026-12-20): public deadlines feed —
// /feeds/deadlines.json and /feeds/deadlines.ics, one computation
// feeding both formats. Every upcoming entry-close / ballot-close
// in the public catalogue, built structured-first from stages[]
// with the flat fields as fallback; instants come from the same
// stageInstantMs the phase engine uses, so the feed, the pages and
// the API tell one story. A deadline with a verified time on file
// is a timed event; a date-only deadline stays an all-day entry —
// a time is never invented. Races the phase engine already counts
// as closed are excluded. (The older /api/deadlines.ics route is
// the personal subscription calendar — per-user tokens, saved-race
// keys — and keeps its own semantics; this feed is the public one.)
const DEADLINE_FEED_LABELS = {
  'entry-close': { zh: '報名截止', en: 'Entry deadline' },
  'ballot-close': { zh: '抽籤截止', en: 'Ballot closes' }
};
function deadlineCandidate(r, kind) {
  const s = stageOf(r, kind);
  if (s && s.date) {
    return { kind: kind, date: s.date, time: s.time || null, tzLabelZh: s.tzLabelZh || null, tzLabelEn: s.tzLabelEn || null, ianaZone: s.ianaZone || null, timeHkt: s.timeHkt || null };
  }
  if (kind === 'entry-close') {
    if (!r.entryDeadline) return null;
    return { kind: kind, date: r.entryDeadline, time: r.deadlineTime || null, tzLabelZh: r.deadlineTz || null, tzLabelEn: r.deadlineTzEn || null, ianaZone: null, timeHkt: r.deadlineTimeHkt || null };
  }
  if (!r.ballotCloseDate) return null;
  return { kind: kind, date: r.ballotCloseDate, time: r.ballotCloseTime || null, tzLabelZh: r.ballotCloseTz || null, tzLabelEn: r.ballotCloseTzEn || null, ianaZone: null, timeHkt: r.ballotCloseTimeHkt || null };
}
function zoneParts(ms, zone) {
  try {
    const parts = {};
    new Intl.DateTimeFormat('en-US', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).forEach(function (x) { parts[x.type] = x.value; });
    return { date: parts.year + '-' + parts.month + '-' + parts.day, time: (parts.hour === '24' ? '00' : parts.hour) + ':' + parts.minute };
  } catch (e) { return null; }
}
function deadlineFeedEvents() {
  const today = hkTodayStr();
  const now = Date.now();
  const events = [];
  for (const r of PUBLIC_RACES) {
    const phase = entryPhaseSrv(r);
    if (phase === 'closed') continue;
    const cands = [];
    for (const kind of ['ballot-close', 'entry-close']) {
      const c = deadlineCandidate(r, kind);
      if (!c) continue;
      if (!c.ianaZone) c.ianaZone = STAGE_TZ_ZONES[String(c.tzLabelZh || '')] || STAGE_TZ_ZONES[String(c.tzLabelEn || '')] || null;
      c.instant = stageInstantMs(c.date, c.time, c.tzLabelZh, c.tzLabelEn, c.timeHkt);
      if (c.instant !== null) { if (c.instant <= now) continue; }
      else if (c.date < today) continue;
      cands.push(c);
    }
    if (!cands.length) continue;
    // An entry close and a ballot close on the SAME date are one
    // deadline moment (Valencia: the ballot stage is date-only, the
    // entry-close stage carries the verified time) — merge them,
    // keeping whichever candidate resolved an instant.
    let merged;
    if (cands.length === 2 && cands[0].date === cands[1].date) {
      const timed = cands.filter(c => c.instant !== null);
      const base = timed.length ? timed[0] : cands[0];
      merged = [{
        kind: r.entryType === 'ballot' ? 'ballot-close' : 'entry-close',
        kinds: cands.map(c => c.kind),
        date: base.date, time: base.time, tzLabelZh: base.tzLabelZh, tzLabelEn: base.tzLabelEn,
        ianaZone: base.ianaZone,
        instant: timed.length ? Math.min.apply(null, timed.map(c => c.instant)) : null
      }];
    } else {
      merged = cands.map(c => ({ kind: c.kind, kinds: [c.kind], date: c.date, time: c.time, tzLabelZh: c.tzLabelZh, tzLabelEn: c.tzLabelEn, ianaZone: c.ianaZone, instant: c.instant }));
    }
    for (const m of merged) {
      const lab = DEADLINE_FEED_LABELS[m.kind];
      const ev = {
        key: r.sourceKey,
        nameZh: r.nameZh || null, nameEn: r.nameEn || null,
        url: SITE_BASE + '/race/' + encodeURIComponent(r.sourceKey),
        kind: m.kind, kinds: m.kinds,
        labelZh: lab.zh, labelEn: lab.en,
        date: m.date,
        time: m.time || null,
        timeZone: m.ianaZone || null,
        timeZoneLabelZh: m.tzLabelZh || null,
        timeZoneLabelEn: m.tzLabelEn || null,
        instant: m.instant !== null ? new Date(m.instant).toISOString() : null,
        hongKong: m.instant !== null ? zoneParts(m.instant, 'Asia/Hong_Kong') : null,
        allDay: m.instant === null,
        raceDate: r.startDate || null,
        phase: phase
      };
      if (r.coreTier) ev.coreTier = r.coreTier;
      if (r.lastVerified) ev.lastVerified = r.lastVerified;
      if (r.sourceUrl) ev.sourceUrl = r.sourceUrl;
      ev._ms = m.instant;
      ev._sort = m.instant !== null ? m.instant : Date.parse(m.date + 'T12:00:00Z');
      events.push(ev);
    }
  }
  events.sort((a, b) => (a._sort - b._sort) || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  return events;
}
function deadlinesFeedQuery(sp) {
  const bad = (parameter, value, accepted) => ({ error: { error: 'invalid_parameter', parameter: parameter, value: value, accepted: accepted } });
  const filters = {};
  if (sp.has('coreTier')) {
    const raw = sp.get('coreTier');
    const v = String(raw).trim().toLowerCase();
    if (v === '1' || v === 'true') filters.coreTier = true;
    else if (v === '0' || v === 'false') filters.coreTier = false;
    else return bad('coreTier', raw, ['1', '0']);
  }
  if (sp.has('withinDays')) {
    const raw = sp.get('withinDays');
    if (!/^\d+$/.test(String(raw).trim())) return bad('withinDays', raw, 'integer >= 0');
    filters.withinDays = Math.min(Number(raw), 3650);
  }
  let limit = null;
  if (sp.has('limit')) {
    const raw = sp.get('limit');
    if (!/^-?\d+$/.test(String(raw).trim())) return bad('limit', raw, 'integer (clamped to 1..1000)');
    limit = Math.max(1, Math.min(Number(raw), 1000));
    filters.limit = limit;
  }
  let events = deadlineFeedEvents();
  if (filters.coreTier !== undefined) events = events.filter(e => !!e.coreTier === filters.coreTier);
  if (filters.withinDays !== undefined) {
    const horizon = new Date(Date.parse(hkTodayStr() + 'T00:00:00Z') + filters.withinDays * 86400000).toISOString().slice(0, 10);
    events = events.filter(e => e.date <= horizon);
  }
  const totalMatching = events.length;
  if (limit !== null) events = events.slice(0, limit);
  return { filters: filters, totalMatching: totalMatching, events: events };
}
function deadlineFeedPublic(ev) {
  const o = {};
  for (const k of Object.keys(ev)) if (k.charAt(0) !== '_') o[k] = ev[k];
  return o;
}
function icsStampUtc(ms) {
  const d = new Date(ms);
  const p = n => String(n).padStart(2, '0');
  return d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + 'T' + p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds()) + 'Z';
}
function icsStampInZone(ms, zone) {
  const parts = zoneParts(ms, zone);
  if (!parts) return null;
  return parts.date.replace(/-/g, '') + 'T' + parts.time.replace(':', '') + '00';
}
function deadlinesFeedIcs(q) {
  const stamp = icsStampUtc(Date.now());
  const dstr = d => d.replace(/-/g, '');
  const nextDay = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); };
  const evs = q.events.map(ev => {
    const lines = ['BEGIN:VEVENT', 'UID:' + ev.key + '-' + ev.kind + '-feed@allez', 'DTSTAMP:' + stamp];
    // Timed only when a verified instant resolved: with an IANA
    // zone the event sits in the race's local time; without one it
    // is stamped in UTC. A time that cannot be resolved to an
    // instant stays an all-day entry, with the stored local time
    // carried in the description — never silently re-zoned.
    if (ev._ms !== null && ev.timeZone && icsStampInZone(ev._ms, ev.timeZone)) {
      lines.push('DTSTART;TZID=' + ev.timeZone + ':' + icsStampInZone(ev._ms, ev.timeZone));
      lines.push('DTEND;TZID=' + ev.timeZone + ':' + icsStampInZone(ev._ms + 3600000, ev.timeZone));
    } else if (ev._ms !== null) {
      lines.push('DTSTART:' + icsStampUtc(ev._ms));
      lines.push('DTEND:' + icsStampUtc(ev._ms + 3600000));
    } else {
      lines.push('DTSTART;VALUE=DATE:' + dstr(ev.date));
      lines.push('DTEND;VALUE=DATE:' + dstr(nextDay(ev.date)));
    }
    lines.push('SUMMARY:' + icsEsc((ev.nameZh || ev.nameEn || '') + '（' + ev.labelZh + '）'));
    const desc = [];
    if (ev.hongKong) desc.push('香港時間 Hong Kong time: ' + ev.hongKong.date + ' ' + ev.hongKong.time);
    if (ev.time) desc.push('當地時間 Local time: ' + ev.date + ' ' + ev.time + (ev.timeZoneLabelEn ? ' (' + ev.timeZoneLabelEn + ')' : ''));
    else desc.push('日期 Date: ' + ev.date);
    if (ev.nameEn) desc.push(ev.nameEn);
    desc.push('ALLEZ: ' + ev.url);
    lines.push('DESCRIPTION:' + icsEsc(desc.join(' · ')));
    lines.push('URL:' + ev.url);
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc((ev.nameZh || ev.nameEn || '') + ' 7 日後' + ev.labelZh), 'TRIGGER:-P7D', 'END:VALARM');
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc((ev.nameZh || ev.nameEn || '') + ' 明日' + ev.labelZh), 'TRIGGER:-P1D', 'END:VALARM');
    lines.push('END:VEVENT');
    return lines.join('\r\n');
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ALLEZ//deadlines feed//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:ALLEZ 報名截止 Entry deadlines'].concat(evs, ['END:VCALENDAR']).join('\r\n') + '\r\n';
}

// English venue lines for the key races whose stored venue is Chinese.
// Mirrors VENUE_EN in shell.js (the client card's map) — keep the two in
// step; these are plain venue names already in the verified record.
const VENUE_EN = { 'honolulu-marathon-2026': 'Start: Ala Moana Blvd (Queen Street); finish: Kapiolani Park', 'honolulu-marathon-2027': 'Start: Ala Moana Blvd (Queen Street); finish: Kapiolani Park', 'nara-marathon-2026': 'Start: Rohto Field Nara (Konoike Athletic Stadium); Nara-Tenri course', 'mt-fuji-international-marathon-2026': 'Lake Kawaguchi, Funatsu shore (Lake Kawaguchi-Lake Saiko loop course)', 'taipei-marathon-2026': 'Starts at Taipei City Hall plaza; finishes at Taipei Stadium (marathon)', 'chiang-mai-marathon-2026': 'Start: Tha Phae Gate', 'xiamen-marathon-2027': 'Start/finish: Xiamen International Conference & Exhibition Center', 'bangkok-marathon-2027': 'Start/finish: Sanam Chai Road (beside the Grand Palace); early-morning start (marathon 00:30)', 'kyoto-marathon-2027': 'Starts at Nishikyogoku Athletic Park stadium; finishes in front of Heian Shrine', 'osaka-marathon-2027': 'Starts in front of the Osaka Prefectural Government building; finishes at Osaka Castle Park', 'tokyo-marathon-2027': 'Starts in front of the Tokyo Metropolitan Government Building; finishes at Gyoko-dori, Tokyo Station', 'nagoya-womens-marathon-2027': 'Start and finish: Vantelin Dome Nagoya', 'wan-jin-shi-marathon-2027': 'Start/finish at Pacific Hot Spring Hotel, Emerald Bay, Wanli, New Taipei City; course through Wanli, Jinshan and Shimen', 'paris-marathon-2027': 'Start: Champs-Elysees; finish: Avenue Foch', 'rotterdam-marathon-2027': 'Start: Schiedamsedijk (by the Erasmus Bridge); finish: Coolsingel', 'boston-marathon-2027': 'Start: Hopkinton; finish: Boylston Street, Boston (Copley Square)', 'london-marathon-2027': 'Start: Greenwich / Blackheath; finish: The Mall', 'berlin-marathon-2027': 'Start: Strasse des 17. Juni (near the Brandenburg Gate)', 'chicago-marathon-2027': 'Start/finish: Grant Park', 'amsterdam-marathon-2027': 'Start/finish: Olympic Stadium', 'nyc-marathon-2027': 'Start: Fort Wadsworth, Staten Island; finish: Central Park', 'valencia-marathon-2027': 'Valencia, Spain', 'kanazawa-marathon-2027': 'Kanazawa, Ishikawa, Japan', 'kobe-marathon-2027': 'Kobe, Hyogo, Japan', 'fukuoka-marathon-2027': 'Fukuoka City to Itoshima, Fukuoka, Japan', 'hokkaido-marathon-2027': 'Sapporo, Hokkaido, Japan', 'singapore-marathon-2027': 'Singapore city centre', 'melbourne-marathon-2027': 'Melbourne, Australia', 'cebu-marathon-2027': 'Start and finish: SM Seaside City Cebu Grounds (the course crosses the CCLEX bridge)', 'dubai-marathon-2027': 'Marathon start: Umm Suqeim Road; 10K & 4K start: Al Sufouh Road', 'mumbai-marathon-2027': 'Start and finish: to be announced (TBD)' };
// Wave 14 SEO title: 「<賽事名> <年份>｜<城市>・報名截止・費用 — ALLEZ」
// built ONLY from verified stored fields — the year comes from
// startDate, the city from the venue's first clause (or the region
// label when the venue clause is unusable), and the 報名截止／費用
// intent words appear only when the record actually carries a
// deadline / a published fee. A missing element is omitted, never
// filled in. Every race with a known startDate carries its year.
function raceCitySrv(r, en) {
  if (en) {
    const v = String(VENUE_EN[r.sourceKey] || '');
    const first = v.split(/[;,]/)[0].trim();
    if (first && first.length <= 40 && !/^(start|finish)/i.test(first)) return first;
    return '';
  }
  const v = String(r.venue || '');
  const first = v.split(/[，、·]/)[0].trim().replace(/(起步|起點)$/, '');
  if (first && first.length <= 16) return first;
  return REGION_ZH[r.region] || '';
}
function raceTitleSrv(r, lang) {
  const en = lang === 'en';
  let name = en ? (r.nameEn || r.nameZh || '') : (r.nameZh || r.nameEn || '');
  const yr = r.startDate ? String(r.startDate).slice(0, 4) : '';
  if (yr && name.indexOf(yr) < 0) name += ' ' + yr;
  const parts = [];
  const city = raceCitySrv(r, en);
  if (city) parts.push(city);
  if (r.entryDeadline || r.ballotCloseDate) parts.push(en ? 'Entry deadline' : '報名截止');
  if (r.feeNote && !feeUnpublishedRace(r)) parts.push(en ? 'Entry fee' : '費用');
  return name + (parts.length ? (en ? ' | ' : '｜') + parts.join('・') : '') + ' — ALLEZ';
}
// Agent-readability layer (2026-12-19): schema.org SportsEvent JSON-LD
// for the race detail page, generated ONLY from fields the record
// itself carries — a field the record doesn't have is left out, never
// filled in. eventStatus: the record stores no cancellation or
// postponement fact anywhere (entryStatus is an ENTRY status, not the
// event's), so the only claim made is EventScheduled, and only when a
// startDate is on file. offers rides solely on the structured fee
// (fee migration, 2026-12-19): one Offer per published fee item, or
// the headline where no item is usable; unannounced / unmigrated fees
// emit no offers at all.
function raceJsonLd(r, lang) {
  const en = lang === 'en';
  const o = { '@context': 'https://schema.org', '@type': 'SportsEvent' };
  const name = en ? (r.nameEn || r.nameZh || '') : (r.nameZh || r.nameEn || '');
  const alt = en ? (r.nameZh || '') : (r.nameEn || '');
  if (name) o.name = name;
  if (alt && alt !== name) o.alternateName = alt;
  const okDate = d => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));
  if (okDate(r.startDate)) {
    o.startDate = r.startDate;
    o.eventStatus = 'https://schema.org/EventScheduled';
    if (okDate(r.endDate) && r.endDate !== r.startDate) o.endDate = r.endDate;
  }
  // Bridge Turn 12 (R110/R116/R117 residual): the English subtitle
  // ignored the record's own venueEn and fell back to the Chinese
  // venue for every race outside the hard-coded VENUE_EN dictionary.
  const venueTxt = en ? (r.venueEn || VENUE_EN[r.sourceKey] || r.venue || '') : (r.venue || '');
  const orgTxt = en ? (r.organiserEn || r.organiser || '') : (r.organiser || '');
  if (venueTxt) o.location = { '@type': 'Place', name: venueTxt };
  if (r.organiser) o.organizer = { '@type': 'Organization', name: orgTxt || r.organiser };
  o.url = SITE_BASE + '/race/' + encodeURIComponent(r.sourceKey);
  const f = r.fee;
  if (f && f.status === 'published') {
    const ph = entryPhaseSrv(r);
    const avail = (ph === 'open' || ph === 'ballot-open' || ph === 'partial') ? 'https://schema.org/InStock'
      : (r.entryStatus === 'soldout' ? 'https://schema.org/SoldOut' : null);
    // Item-level offers (agent-readability extension, 2026-12-19):
    // every published fee item is itself a price for a category, so
    // each becomes an Offer; the category label rides as the offer
    // name on the Chinese page (items carry labelZh only). With no
    // usable items, fall back to the single headline offer.
    const items = (Array.isArray(f.items) ? f.items : []).filter(it => typeof it.amount === 'number' && it.currency);
    if (items.length) {
      o.offers = items.map(it => {
        const off = { '@type': 'Offer', price: it.amount, priceCurrency: it.currency, url: o.url };
        // Review bridge R42 fix (2026-12-20): the category name rides on
        // every offer, in English where the item carries labelEn and in
        // Chinese otherwise — a nameless offer renders downstream as a
        // bare "Tickets: <amount>" with no distance or audience.
        const nm = it.labelEn || it.labelZh;
        if (nm) off.name = nm;
        if (avail) off.availability = avail;
        return off;
      });
    } else if (f.headline && typeof f.headline.amount === 'number' && f.headline.currency) {
      const offer = { '@type': 'Offer', price: f.headline.amount, priceCurrency: f.headline.currency, url: o.url };
      // Review bridge R59 follow-up (2026-12-20): the headline fallback
      // offer gets a name too (the race's published fee note, or a plain
      // "Entry fee"), so no nameless offer can render downstream as a
      // bare "Tickets: <amount>".
      const hnm = (en ? (r.feeNoteEn || r.feeNote) : (r.feeNote || r.feeNoteEn)) || (en ? 'Entry fee' : '報名費');
      if (hnm) offer.name = hnm;
      if (avail) offer.availability = avail;
      o.offers = offer;
    }
  }
  return JSON.stringify(o).replace(/</g, '\\u003c');
}
function raceLanding(r, lang) {
  const shell = require('./shell');
  const en = lang === 'en';
  const venueTxt = en ? (r.venueEn || VENUE_EN[r.sourceKey] || r.venue || '') : (r.venue || '');
  const orgTxt = en ? (r.organiserEn || r.organiser || '') : (r.organiser || '');
  let name = en ? (r.nameEn || r.nameZh || '') : (r.nameZh || r.nameEn || '');
  // Same-name editions (e.g. Honolulu 2026 vs 2027) carry their year in
  // the title so the two can never be mistaken for one another.
  const yr = r.startDate ? String(r.startDate).slice(0, 4) : '';
  if (yr && name.indexOf(yr) < 0 && PUBLIC_RACES.some(o => o.sourceKey !== r.sourceKey && (o.nameZh === r.nameZh || (o.nameEn && r.nameEn && o.nameEn === r.nameEn)))) name += ' ' + yr;
  const ogImg = SITE_BASE + '/og/race/' + encodeURIComponent(r.sourceKey) + '.png';
  const dateTbcTxt = (r.tbcKind === 'unannounced' || r.lastVerified) ? (en ? 'Date: not yet announced' : '日期：官方未公布') : (en ? 'Date: to be confirmed' : '日期：待核實');
  const dateTxt = en ? (r.startDate || dateTbcTxt) : (r.dateLabel || r.startDate || dateTbcTxt);
  const ogDescTxt = [dateTxt, venueTxt, entryWindowSrv(r) ? entryWindowTextSrv(r, en) : (r.entryDeadline ? (en ? 'Entry deadline ' : '報名截止 ') + r.entryDeadline : '')].filter(Boolean).join(' · ');
  // The detail page: the client script renders the race's FULL card into
  // #race-detail (same component as the /schkm hub) — details, 報名教學,
  // reviews and the reminder capture all live here; list cards link here.
  // ?cmt=1 opens the review box (WhatsApp seed links arrive via the
  // /races?cmt=<key> redirect in the client script).
  const fl = (en ? FORM_PAGE_LINKS_EN : FORM_PAGE_LINKS)[r.sourceKey];
  const formCard = fl ? '<a class="rk-linkcard" href="' + fl.href + '"><span class="t">' + svgEsc(fl.title) + '</span><br><span style="color:var(--dim);font-size:13.5px">' + svgEsc(fl.sub) + '</span><br><span class="go">' + svgEsc(fl.go) + '</span></a>' : '';
  const body = '<section class="sec" style="margin-top:26px"><div class="sec-head"><h2>' + svgEsc(name) + '</h2><span class="line"></span><a class="btn btn-line" href="/races" style="text-decoration:none">' + (en ? '← All races' : '← 全部賽事') + '</a></div>'
    + '<p class="sec-sub">' + svgEsc([dateTxt, venueTxt, orgTxt].filter(Boolean).join(' · ')) + '</p>'
    + '<div id="race-detail" data-key="' + svgEsc(r.sourceKey) + '"><div class="skel" aria-hidden="true"><div class="sk-bar w40"></div><div class="sk-bar w70"></div><div class="sk-bar w55"></div><div class="sk-bar"></div><div class="sk-bar w70"></div></div></div>' + formCard + '</section>'
    + packageSection(r, lang)
    + postRaceSection(r, lang)
    // Standard entry form: non-empty only when a listed organiser
    // config is bound to this race (the unlisted pilot never shows).
    + entryMod.entrySection(r, lang);
  // Wave 14: the head composer emits the OG/Twitter set itself (title,
  // description, image, canonical) — the old post-hoc meta injection
  // duplicated every OG tag. Thin records (below the 5/5 completeness
  // gate) carry noindex until their core facts are on file.
  return shell.page({
    title: raceTitleSrv(r, lang), page: 'race', active: 'races', lang: lang, body,
    jsonLd: raceJsonLd(r, lang),
    desc: ogDescTxt, ogDesc: ogDescTxt, ogImage: ogImg,
    canonical: SITE_BASE + '/race/' + encodeURIComponent(r.sourceKey),
    noindex: !isCompleteSrv(r)
  });
}

// Thinking is DISABLED by default (2026-12-17 latency fix): DeepSeek
// enables hidden reasoning by default (high reasoning_effort), and on
// these grounded writing tasks the eligibility/budget reasoning is
// already done deterministically above (matchVerdict / system-check
// lines) — the model only writes prose from supplied data. Measured
// hidden reasoning on the match prompt was 3,100–4,300+ tokens, which
// was pure latency (19–35s answers) and caused the empty-answer bug
// when it ate the whole max_tokens budget. A caller that ever needs
// reasoning can pass thinking: 'enabled' through deepseek().
async function deepseekOnce(messages, temperature, maxTokens, timeoutMs, thinking = 'disabled') {
  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + API_KEY },
    body: JSON.stringify({ model: MODEL, messages, temperature, max_tokens: maxTokens, thinking: { type: thinking } }),
    // A hung upstream must surface as an error the visitor can retry,
    // not as a page that spins forever.
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error('DeepSeek HTTP ' + res.status);
  const data = await res.json();
  const choice = (data.choices && data.choices[0]) || {};
  return {
    content: ((choice.message && choice.message.content) || '').trim(),
    finishReason: choice.finish_reason || '',
    completionTokens: (data.usage && data.usage.completion_tokens) || 0,
  };
}

async function deepseek(messages, { temperature = 0.4, maxTokens = 3000, timeoutMs = 30000, thinking = 'disabled' } = {}) {
  if (!API_KEY) throw new Error('DEEPSEEK_API_KEY not set');
  let first = null, firstErr = null;
  try { first = await deepseekOnce(messages, temperature, maxTokens, timeoutMs, thinking); }
  catch (e) { firstErr = e; }
  if (first && first.content) return first.content;
  // History (pre-2026-12-17): thinking was left at the API default
  // (enabled), so hidden reasoning and the visible answer shared the
  // max_tokens budget. On the long matching prompts (/api/match,
  // /api/recommend) the reasoning alone could consume the whole budget
  // — finish_reason came back "length" and the answer was an empty
  // string while the candidate list was correct (blank-answer bug,
  // 17 Dec 2026; measured reasoning on the real match prompt ran
  // 3,100–4,300+ tokens against a 4,500 budget). Thinking is now
  // disabled by default (see deepseekOnce), so max_tokens is a pure
  // writing cap; this retry remains as a safety net for an empty or
  // truncated answer. Retry ONCE with a much larger budget; if it is
  // still empty, fail loudly so the visitor gets a retryable error
  // instead of a blank box.
  // The retry now also covers a FAILED first attempt (wave 5, 17 Dec):
  // a slow upstream that hit the abort timeout used to surface as an
  // instant HTTP 500 ("The operation was aborted due to timeout" —
  // reproduced live on /api/match) with no second chance, which is what
  // visitors saw as sporadic "connection errors" on 幫我選/問賽事.
  const retryTokens = Math.min(Math.max(maxTokens * 2, 12000), 16000);
  if (firstErr) console.error('deepseek: first attempt failed (' + firstErr.message + '); retrying once with max_tokens=' + retryTokens);
  else console.error('deepseek: empty answer (finish_reason=' + first.finishReason + ', completion_tokens=' + first.completionTokens + '); retrying once with max_tokens=' + retryTokens);
  const retry = await deepseekOnce(messages, temperature, retryTokens, Math.max(timeoutMs, 60000), thinking);
  if (retry.content) return retry.content;
  throw new Error('DeepSeek returned an empty answer');
}

const REGION_ZH = { hong_kong: '香港', japan: '日本', taiwan: '台灣', korea: '韓國', china: '中國', thailand: '泰國', singapore: '新加坡', malaysia: '馬來西亞', vietnam: '越南', philippines: '菲律賓', india: '印度', indonesia: '印尼', kazakhstan: '哈薩克', usa: '美國', canada: '加拿大', mexico: '墨西哥', panama: '巴拿馬', brazil: '巴西', chile: '智利', argentina: '阿根廷', peru: '秘魯', ecuador: '厄瓜多爾', uk: '英國', ireland: '愛爾蘭', france: '法國', germany: '德國', spain: '西班牙', portugal: '葡萄牙', italy: '意大利', netherlands: '荷蘭', denmark: '丹麥', sweden: '瑞典', norway: '挪威', finland: '芬蘭', iceland: '冰島', switzerland: '瑞士', austria: '奧地利', czechia: '捷克', poland: '波蘭', latvia: '拉脫維亞', croatia: '克羅地亞', slovenia: '斯洛文尼亞', romania: '羅馬尼亞', greece: '希臘', turkey: '土耳其', andorra: '安道爾', australia: '澳洲', new_zealand: '紐西蘭', south_africa: '南非', oman: '阿曼', qatar: '卡塔爾', uae: '阿聯酋' };
const SPORT_ZH = { running: '跑步', trail: '越野', triathlon: '三鐵', hyrox: 'HYROX', athletics: '田徑', cycling: '單車', swimming: '游泳', football: '足球', basketball: '籃球', volleyball: '排球', other: '其他' };
// The public catalogue's four categories: trail is not a stored sport —
// it is sport 'running' with raceType 'trail' (the calendar's split).
// A sport filter value of 'trail' must match exactly those races.
function sportMatches(r, sport) {
  if (sport === 'trail') return r.sport === 'running' && r.raceType === 'trail';
  return r.sport === sport;
}

// Reader-facing entry status for the assistant context — the raw
// entryStatus code (open/tbc/closed) must never reach the model, or it
// leaks into answers. Mirrors the card badges' meaning.
function statusLabelForAi(r) {
  const day = r.endDate || r.startDate;
  if (day && day < hkToday()) return '賽事已完結';
  const p = entryPhaseSrv(r);
  if (p === 'closed') return '報名已截止（比賽尚未舉行）';
  if (p === 'ballot-open') return '抽籤進行中';
  if (p === 'open') return '接受報名中';
  if (p === 'partial') return '部分組別接受報名（其餘組別已截止，詳見報名方法）';
  if (p === 'upcoming') return entryWindowSrv(r) ? '尚未開報（' + entryWindowTextSrv(r, false) + '）' : '尚未開報';
  return (r.tbcKind === 'unannounced' || r.lastVerified) ? '官方尚未公布報名安排' : '報名安排待核實';
}
// HKD estimate for the assistant context, mirroring the card's fxLine
// (same rates, amounts kept in fee-note order) so answers quote the
// same conversion the visitor sees on the card.
const FX_SRV = { USD: 7.83, EUR: 8.45, GBP: 10.12, AUD: 5.11, NZD: 4.22, CAD: 5.45, CHF: 9.08, JPY: 0.0485, KRW: 0.00591, TWD: 0.237, SGD: 6.04, THB: 0.231, CNY: 1.17, MYR: 1.88, PHP: 0.122, VND: 0.0003, IDR: 0.000425, INR: 0.087, QAR: 2.15, AED: 2.13, DKK: 1.13, SEK: 0.75, NOK: 0.77, ISK: 0.063, ZAR: 0.44, BRL: 1.38, PLN: 1.87 };
// Display symbol per currency for PAIRED conversions (fix 2026-12-19,
// live AI-answer test Q10): fxEstimate used to list bare HK$ figures
// in fee-note order, and the model spliced one race's Aquabike
// conversion (NZ$299 ≈ HK$1,260) onto its NZ$29 membership add-on.
// Every conversion is now printed glued to the source amount it was
// computed from, so a quoted HK$ figure can only travel with its own
// amount; amounts with no pair in the line carry no conversion at all.
const FX_SYM = { USD: 'US$', EUR: '€', GBP: '£', AUD: 'A$', NZD: 'NZ$', CAD: 'C$', CHF: 'CHF ', JPY: '¥', KRW: '₩', TWD: 'NT$', SGD: 'S$', THB: '฿', CNY: 'CNY ', MYR: 'RM ', PHP: '₱', VND: '₫', IDR: 'Rp ', INR: '₹', QAR: 'QAR ', AED: 'AED ', DKK: 'DKK ', SEK: 'SEK ', NOK: 'NOK ', ISK: 'ISK ' };
function fxPair(code, amt, hkd) { return (FX_SYM[code] || (code + ' ')) + Number(amt).toLocaleString('en-US') + ' ≈ HK$' + Number(hkd).toLocaleString('en-US'); }
function fxEstimate(r) {
  // STRUCTURED-FIRST (fee/stage migration, 2026-12-19): a record with
  // a structured fee converts its flagged genuine amounts (fxSrv
  // items, in stored text order) with the same dedupe/rounding tail
  // as below. The prose grab remains ONLY as the fallback for
  // records whose fee is still null.
  if (r && r.fee) {
    if (!r.feeNote || r.region === 'hong_kong') return '';
    if (r.fee.status !== 'published') return '';
    const seenS = {}, partsS = [];
    const flaggedS = (r.fee.items || []).filter((it) => it.fxSrv);
    // Cross-check 2026-12-27: mirror of the client fxLine rule — when
    // the stored headline is the verified actual charge (entry fee +
    // mandatory processing fee — Great North Run £73.50 = £70 + £3.50),
    // a single flagged item converts at the headline, not the bare
    // entry item (£70 ≈ HK$708 understated the real charge).
    const useHeadlineS = flaggedS.length === 1 && r.fee.headline && r.fee.headline.currency === flaggedS[0].currency && r.fee.headline.amount && r.fee.headline.amount !== flaggedS[0].amount;
    for (const it of flaggedS) {
      const amtS = useHeadlineS ? r.fee.headline.amount : it.amount;
      const hkdS = amtS * FX_SRV[it.currency];
      if (!(hkdS > 0)) continue;
      const vS = hkdS >= 1000 ? Math.round(hkdS / 10) * 10 : Math.round(hkdS);
      const kS = it.currency + ':' + amtS;
      if (seenS[kS]) continue; seenS[kS] = 1;
      partsS.push(fxPair(it.currency, amtS, vS));
    }
    return partsS.length ? partsS.slice(0, 8).join(' / ') + '（港幣估算）' : '';
  }
  if (!r.feeNote || r.region === 'hong_kong') return '';
  if (feeClaimsUnpublished(r.feeNote)) return '';
  const f = String(r.feeNote), found = [];
  function grab(re, code) {
    let mm; re.lastIndex = 0;
    while ((mm = re.exec(f)) && found.length < 12) {
      let raw = mm[1];
      if (/^[0-9]{1,3}([.][0-9]{3})+$/.test(raw)) raw = raw.split('.').join('');
      else if (raw.indexOf(',') >= 0 && raw.indexOf('.') >= 0) raw = raw.split('.').join('').split(',').join('.');
      const amt = parseFloat(raw.split(',').join(''));
      if (!(amt > 0) || !FX_SRV[code]) continue;
      // Wave 18: mirror of the client fxLine/feeHkd genuine-amount
      // rule — non-entry amounts (deposit, discount, add-on, card
      // pre-authorisation, admin/service fee, charity minimum) are
      // skipped, so the first converted figure is the entry fee.
      const before = f.slice(Math.max(0, mm.index - 12), mm.index);
      const after = f.slice(mm.index + mm[0].length, mm.index + mm[0].length + 14);
      if (/減|按金|訂金|另加|另購|加購|預授權|deposit|discount|pre-author/i.test(before)) continue;
      if (/籌款/.test(f.slice(Math.max(0, mm.index - 24), mm.index))) continue;
      if (/[+＋][ ]?$/.test(before)) continue;
      if (/^[ ]?[（(、，；]?[ ]?(按金|訂金|行政費|服務費|手續費|平台費|預授權|service fee|admin fee|pre-author)/i.test(after)) continue;
      if (/^[ ]off([ ]|,|$)/i.test(after)) continue;
      found.push({ code, amt, idx: mm.index });
    }
  }
  grab(/US[$][ ]?([0-9,]+(?:[.][0-9]+)?)/g, 'USD'); grab(/(?:^|[^A-Za-z])USD[ ]?([0-9,]+)/g, 'USD');
  grab(/€[ ]?([0-9,]+(?:[.,][0-9]+)?)/g, 'EUR'); grab(/(?:^|[^A-Za-z])EUR[ ]?([0-9,]+)/g, 'EUR');
  grab(/NT[$][ ]?([0-9,]+)/g, 'TWD'); grab(/(?:^|[^A-Za-z])TWD[ ]?([0-9,]+)/g, 'TWD');
  grab(/JP¥[ ]?([0-9,]+)/g, 'JPY'); grab(/(?:^|[^A-Za-z])JPY[ ]?([0-9,]+)/g, 'JPY');
  if (r.region === 'japan') grab(/(?:^|[^A-Za-z0-9])¥[ ]?([0-9,]+)/g, 'JPY');
  grab(/(?:^|[^A-Za-z])KRW[ ]?([0-9,]+)/g, 'KRW');
  // Wave B (19 Dec critique): £ / A$ / NZ$ grabs carry the decimal
  // group, exactly as the client feeHkd — without it £79.99 truncated
  // to £79 here (HK$799) while the card derived HK$809, so the match
  // layer and the card quoted different fees for the same race.
  grab(/£[ ]?([0-9,]+(?:[.,][0-9]+)?)/g, 'GBP'); grab(/(?:^|[^A-Za-z])GBP[ ]?([0-9,]+)/g, 'GBP');
  grab(/A[$][ ]?([0-9,]+(?:[.][0-9]+)?)/g, 'AUD'); grab(/(?:^|[^A-Za-z])AUD[ ]?([0-9,]+)/g, 'AUD');
  grab(/NZ[$][ ]?([0-9,]+(?:[.][0-9]+)?)/g, 'NZD');
  grab(/(?:^|[^A-Za-z])S[$][ ]?([0-9,]+)/g, 'SGD'); grab(/(?:^|[^A-Za-z])SGD[ ]?([0-9,]+)/g, 'SGD');
  grab(/(?:^|[^A-Za-z])RM[ ]?([0-9,]+)/g, 'MYR'); grab(/(?:^|[^A-Za-z])THB[ ]?([0-9,]+)/g, 'THB'); grab(/฿[ ]?([0-9,]+)/g, 'THB');
  grab(/(?:^|[^A-Za-z])CNY[ ]?([0-9,]+)/g, 'CNY'); grab(/(?:^|[^A-Za-z])RMB[ ]?([0-9,]+)/g, 'CNY');
  grab(/(?:^|[^A-Za-z])VND[ ]?([0-9,]+)/g, 'VND'); grab(/(?:^|[^A-Za-z])PHP[ ]?([0-9,]+)/g, 'PHP'); grab(/(?:^|[^A-Za-z])IDR[ ]?([0-9,]+)/g, 'IDR');
  grab(/(?:^|[^A-Za-z])CAD[ ]?([0-9,]+)/g, 'CAD'); grab(/(?:^|[^A-Za-z])CHF[ ]?([0-9,]+)/g, 'CHF');
  // Wave 8: currency parity with the client fee parser (wave 5) — the
  // server used to price none of these, so an INR/QAR/AED fee read as
  // "fee unknown" to the match/chat verdicts while the card showed it.
  grab(/(?:^|[^A-Za-z])INR[ ]?([0-9,]+)/g, 'INR'); grab(/₹[ ]?([0-9,]+)/g, 'INR');
  grab(/(?:^|[^A-Za-z])QAR[ ]?([0-9,]+)/g, 'QAR'); grab(/(?:^|[^A-Za-z])AED[ ]?([0-9,]+)/g, 'AED');
  grab(/(?:^|[^A-Za-z])DKK[ ]?([0-9,]+)/g, 'DKK'); grab(/(?:^|[^A-Za-z])SEK[ ]?([0-9,]+)/g, 'SEK');
  grab(/(?:^|[^A-Za-z])NOK[ ]?([0-9,]+)/g, 'NOK'); grab(/(?:^|[^A-Za-z])ISK[ ]?([0-9,]+)/g, 'ISK');
  if (r.region === 'taiwan') grab(/([0-9,]+)[ ]?元/g, 'TWD');
  if (r.region === 'china') grab(/([0-9,]+)[ ]?元/g, 'CNY');
  if (!found.length) return '';
  found.sort((a, b) => a.idx - b.idx);
  const seen = {}, parts = [];
  for (const x of found) {
    const hkd = x.amt * FX_SRV[x.code];
    const v = hkd >= 1000 ? Math.round(hkd / 10) * 10 : Math.round(hkd);
    const k2 = x.code + ':' + x.amt;
    if (seen[k2]) continue; seen[k2] = 1;
    parts.push(fxPair(x.code, x.amt, v));
  }
  return parts.length ? parts.slice(0, 8).join(' / ') + '（港幣估算）' : '';
}

function raceLine(r, withGuide) {
  const parts = [
    '賽事：' + (r.nameZh || '') + (r.nameEn ? '（' + r.nameEn + '）' : ''),
    '地區：' + (REGION_ZH[r.region] || r.region || '未有提供'),
    '運動：' + (SPORT_ZH[r.sport] || r.sport || '未有提供') + (r.raceType === 'trail' ? '（越野）' : ''),
    '日期：' + (r.dateLabel || r.startDate || '待公佈') + (r.endDate && r.endDate !== r.startDate ? ' 至 ' + r.endDate : ''),
    '地點：' + (r.venue || '未有提供'),
    '主辦：' + (r.organiser || '未有提供'),
    '組別：' + (r.eventsNote || '未有提供'),
    '報名方法：' + (r.entryMethod || '未有提供'),
    '費用：' + (r.feeNote || '未有提供'),
    '報名截止：' + (r.entryDeadline || '未有提供'),
    '報名狀態：' + statusLabelForAi(r),
    '獎金：' + (r.prizeNote || '官方未有公布'),
  ];
  const fxSrv = fxEstimate(r);
  if (fxSrv) parts.push('費用（港幣估算）：' + fxSrv);
  // Fix 2026-12-19 (live AI-answer test Q6): the flat qualifyNote
  // field was never fed to the model — only deep.qualify was — so a
  // race whose age/licence requirements live ONLY in qualifyNote
  // (Madrid: 18+ on race day + RFEA licence) was described as having
  // "no requirements listed", the opposite of the stored data. 72 of
  // 346 records carry the field (avg ~114 chars, max 432), so the
  // per-race token cost is small and bounded; fed in full, never
  // truncated, because a cut requirement reads as a wrong one.
  if (r.qualifyNote) parts.push('參賽資格：' + r.qualifyNote);
  if (r.certNote) parts.push('認證：' + r.certNote);
  if (r.deep) {
    if (r.deep.cert) parts.push('深度資料・認證：' + r.deep.cert);
    if (r.deep.elevation) parts.push('深度資料・爬升：' + r.deep.elevation);
    if (r.deep.weather) parts.push('深度資料・往年氣溫：' + r.deep.weather);
    if (r.deep.qualify) parts.push('深度資料・達標線：' + r.deep.qualify);
  }
  if (r.note) parts.push('備註：' + r.note);
  if (withGuide && Array.isArray(r.guideSteps) && r.guideSteps.length) {
    parts.push('報名步驟：\n' + r.guideSteps.map((s, i) => (i + 1) + '. ' + s).join('\n'));
  }
  if (r.sourceUrl) parts.push('官方頁面：' + r.sourceUrl);
  return parts.join('\n');
}

const GROUND_RULES = '你是 ALLEZ 的助手，協助回答訪客關於比賽與報名的問題。ALLEZ 是一個體育比賽資訊平台。說話要自然、像真人一樣回答，不用提自己是什麼技術。回答一律使用正式書面繁體中文。鐵規：'
  + '（1）你只可以根據下面提供的賽事資料回答，不可以介紹、提及或者虛構資料中沒有的賽事；'
  + '（2）日期、費用、獎金、截止日期只可以照抄資料，資料沒有寫就說明「站內資料未有提供／以官方公布為準」，絕對不可以估或者作；'
  + '（3）用繁體中文（廣東話書面語）回答，簡潔清楚；'
  + '（4）如果資料中沒有符合條件的賽事，老實說沒有，不要勉強推介。'
  + '（5）資料如有「費用（港幣估算）」，回答費用時要一併引用，不可說沒有港幣換算；報名狀態只可照資料的說法，不可用英文代碼或者其他字眼。'
  + '（6）資料中的「系統核對」行只是給你的內部判定依據，回答時絕對不可引用、複述或提及「系統核對」四字，也不可重複同一句說話，不可中途道歉重答 — 一次過寫完最終答案。'
  + '（7）資料如標明某場賽事有「報名條件（必填）」（例如須持註冊運動員編號），該條件是硬性規定：回答時必須原樣講明，不可淡化、不可改寫成「建議」或「最好有」，更不可在同一答案內先說毋須、後說必須，或暗示未符合條件也可報名；只能說明先完成註冊、或向主辦單位查詢。'
  + '（8）「系統核對・結論」為「未推介」的賽事，只可引用該行列出的原因說明，一個字都不可另加理由；費用是否超出訪客預算，只可以按「系統核對」行的港幣費用與「相對訪客預算」判定來說，不可自行按費用原文的個別金額推斷（原文可能列出多個組別，較平的組別可能仍在預算之內）。'
  + '（9）港幣換算只可以引用「費用（港幣估算）」行內與該原幣金額配對的估算值；該行沒有為某個金額提供配對估算的，只可照列原幣金額，絕對不可自行換算或估計港幣金額，更不可將另一金額的估算配到這個金額上。';

// English-mode visitors (body.lang === 'en', set by the client from the
// page language): rule (3) is overridden — answer in English. All other
// grounding rules still apply in full.
function sysRules(body) {
  if (body && body.lang === 'en') {
    // Fix 2026-12-19 (live AI-answer test Q8): a single override
    // appended AFTER the long Chinese rules was ignored once in ten
    // (an English-mode visitor got a full Traditional-Chinese
    // answer). The override now BOOKENDS the rules — first thing and
    // last thing the model reads — and handleMatch/handleChat add a
    // final reminder at the end of the user prompt as well.
    const override = 'LANGUAGE OVERRIDE — HIGHEST PRIORITY: the visitor is using the English version of the site, so rule (3) below does NOT apply. You MUST write your ENTIRE answer in clear, natural English — every sentence, heading and list item — even though the rules and the race data are written in Chinese. Never answer in Chinese. Use the official English race names where the data provides them. Every other rule still applies exactly.';
    return override + '\n' + GROUND_RULES + '\n' + override;
  }
  return GROUND_RULES;
}
function isEn(body) { return !!(body && body.lang === 'en'); }

// --- retrieval for free-text chat: score races against the question ---
const REGION_WORDS = Object.entries(REGION_ZH).map(([code, zh]) => [zh, code]);
const SPORT_WORDS = [['三鐵', 'triathlon'], ['鐵人', 'triathlon'], ['HYROX', 'hyrox'], ['田徑', 'athletics'], ['場地賽', 'athletics'], ['單車', 'cycling'], ['游泳', 'swimming'], ['游水', 'swimming'], ['足球', 'football'], ['籃球', 'basketball'], ['排球', 'volleyball'], ['馬拉松', 'running'], ['跑', 'running']];

// --- filter-first question parsing (wave 8, item A) ---------------
// The chat used to SCORE every race and hand the top 12 to the model,
// so a question naming Japan in March still carried Wuxi (China, full
// marathon) into the context — the model then had to apologise for its
// own shortlist. Stated constraints are now HARD filters applied
// before scoring: a named region is never relaxed (it is the line the
// visitor drew), then distance, then month — month and distance relax
// only when they would empty the region's list, so the model can
// honestly say "not in March, but in January there is …" from real
// dates instead of inventing a match.
const REGION_WORDS_EN = [['hong kong', 'hong_kong'], ['japan', 'japan'], ['taiwan', 'taiwan'], ['korea', 'korea'], ['thailand', 'thailand'], ['singapore', 'singapore'], ['vietnam', 'vietnam'], ['malaysia', 'malaysia'], ['china', 'china'], ['macau', 'macau'], ['macao', 'macau']];
function questionRegions(q) {
  const out = new Set();
  for (const [zh, code] of REGION_WORDS) if (q.includes(zh)) out.add(code);
  const low = q.toLowerCase();
  for (const [w, code] of REGION_WORDS_EN) if (low.includes(w)) out.add(code);
  return [...out];
}
function questionMonths(q) {
  const out = new Set();
  const t = String(q || '');
  const range = t.match(/(\d{1,2})\s*月?\s*(?:至|到|[-–—~～])\s*(\d{1,2})\s*月/);
  if (range) {
    const A = Number(range[1]), B = Number(range[2]);
    if (A >= 1 && A <= 12 && B >= 1 && B <= 12) { let cur = A; for (let i = 0; i < 12; i++) { out.add(cur); if (cur === B) break; cur = cur % 12 + 1; } }
  }
  for (const m of t.matchAll(/(\d{1,2})\s*月/g)) { const n = Number(m[1]); if (n >= 1 && n <= 12) out.add(n); }
  return [...out];
}
function questionDistances(q) {
  const out = new Set();
  if (/半馬|半程/.test(q)) out.add('half');
  if (/全馬|全程馬拉松/.test(q)) out.add('full');
  if (/超馬/.test(q)) out.add('ultra');
  if (/10\s*[kK公里]|十公里/.test(q)) out.add('10k');
  if (/5\s*[kK公里]|五公里/.test(q)) out.add('5k');
  return [...out];
}
function raceDistancesSrv(r) {
  const t = String(r.eventsNote || '') + ' ' + String(r.nameZh || '') + ' ' + String(r.nameEn || '');
  const out = new Set();
  if (/半馬|半程|21\s*[kK]|half/i.test(t)) out.add('half');
  if (/全馬|全程|42\s*[kK]|full marathon/i.test(t)) out.add('full');
  if (/10\s*[kK]|10公里/.test(t)) out.add('10k');
  if (/5\s*[kK]|5公里/.test(t)) out.add('5k');
  if (/超馬|100\s*[kK]|100公里|50\s*[kK]|50公里|ultra/i.test(t)) out.add('ultra');
  return out;
}
function retrieve(question, limit) {
  const q = String(question || '');
  const qBudget = budgetNumOf(q);
  const regions = questionRegions(q);
  const months = questionMonths(q);
  const dists = questionDistances(q);
  let pool = PUBLIC_RACES;
  if (regions.length) pool = pool.filter(r => regions.includes(r.region));
  if (dists.length) {
    const g = pool.filter(r => { const rd = raceDistancesSrv(r); return !rd.size || dists.some(d => rd.has(d)); });
    if (g.length) pool = g;
  }
  if (months.length) {
    const g = pool.filter(r => r.startDate && months.includes(Number(r.startDate.slice(5, 7))));
    if (g.length) pool = g;
  }
  if (regions.length && !pool.length) return [];
  const scored = pool.map(r => {
    let s = 0;
    // A budget named in the question boosts open races inside it, so
    // the grounded candidates reach the context window (wave 4).
    if (qBudget) {
      const p0 = entryPhaseSrv(r);
      if (p0 === 'open' || p0 === 'ballot-open') { const f0 = feeHkdOf(r); if (f0 !== null && f0 <= qBudget) s += 3; }
    }
    const monthMatch = q.match(/(\d{1,2})\s*月/);
    if (monthMatch && r.startDate) {
      if (Number(r.startDate.slice(5, 7)) === Number(monthMatch[1])) s += 3;
    }
    for (const [zh, code] of REGION_WORDS) if (q.includes(zh) && r.region === code) s += 4;
    for (const [w, code] of SPORT_WORDS) if (q.includes(w) && r.sport === code) s += 2;
    if ((q.includes('越野') || q.includes('山跑') || q.includes('trail')) && r.raceType === 'trail') s += 3;
    if ((q.includes('半馬')) && r.eventsNote && r.eventsNote.includes('半')) s += 1;
    const hay = ((r.nameZh || '') + ' ' + (r.nameEn || '') + ' ' + (r.venue || '')).toLowerCase();
    for (const tok of q.toLowerCase().split(/[\s,，、]+/)) if (tok.length >= 2 && hay.includes(tok)) s += 2;
    if (entryPhaseSrv(r) === 'open' || entryPhaseSrv(r) === 'ballot-open') s += 0.5;
    return { r, s };
  }).filter(x => x.s > 0).sort((a, b) => b.s - a.s || String(a.r.startDate).localeCompare(String(b.r.startDate)));
  let picked = scored.slice(0, limit).map(x => x.r);
  if (!picked.length) {
    // Wave 8: the open-races fallback must stay inside a stated region
    // — falling back to the global open list is what put a China race
    // in front of a Japan question in the first place.
    if (regions.length) {
      picked = pool.slice().sort((a, b) => String(a.startDate || '9999').localeCompare(String(b.startDate || '9999'))).slice(0, limit);
    } else {
      picked = PUBLIC_RACES.filter(r => (entryPhaseSrv(r) === 'open' || entryPhaseSrv(r) === 'ballot-open') && r.startDate)
        .sort((a, b) => String(a.startDate).localeCompare(String(b.startDate))).slice(0, limit);
    }
  }
  return picked;
}

// Deterministic digest of every race whose entries are open (or whose
// ballot is open) right now, built from stored fields only — the same
// system-check facts the match tool binds to. The per-race assistant
// gets this alongside its own race, so a general question ("any Hong
// Kong 10K under HK$500 still open?") is answered from the site's real
// open list instead of the model's impression of one race's page.
function openRacesDigest() {
  const t = hkToday();
  const open = PUBLIC_RACES.filter(r => {
    if (!r.startDate || r.startDate < t) return false;
    const p = entryPhaseSrv(r);
    return p === 'open' || p === 'ballot-open' || p === 'partial';
  }).sort((a, b) => String(a.entryDeadline || a.ballotCloseDate || a.startDate).localeCompare(String(b.entryDeadline || b.ballotCloseDate || b.startDate)));
  return open.map(r => {
    const fee = feeHkdOf(r);
    const peNote = perEventNoteSrv(r);
    return '- ' + (r.nameZh || r.nameEn) + '（' + (REGION_ZH[r.region] || r.region) + (r.eventsNote ? '；' + String(r.eventsNote).slice(0, 60) : '') + '）'
      + '；系統核對：報名狀態＝' + statusLabelForAi(r)
      + (fee !== null ? '；費用（港幣）＝約 HK$' + fee : '；費用（港幣）＝未有提供')
      + (associationGateSrv(r) ? '；報名條件（必填）＝須持相關屬會／機構的註冊運動員編號方可報名，未註冊者不能報名' : '')
      + (peNote ? '；' + peNote : '')
      + ((r.entryDeadline || (entryPhaseSrv(r) !== 'partial' && r.ballotCloseDate)) ? '；截止＝' + (r.entryDeadline || r.ballotCloseDate) : '')
      + (entryPhaseSrv(r) === 'partial' && r.entryMethod ? '；報名方法＝' + String(r.entryMethod).slice(0, 200) : '');
  }).join('\n');
}

async function handleChat(body) {
  const q = String(body.question || '').slice(0, 500).trim();
  if (!q) return { error: 'missing question' };
  const picked = retrieve(q, 12);
  // Wave 8: a stated region with no catalogue races at all gets an
  // honest deterministic answer — never a model answer padded with
  // races from somewhere else.
  if (!picked.length) {
    return { answer: isEn(body) ? 'No races in the region you named are on the site yet. Try another region or month.' : '你提到的地區，站內暫時未有賽事資料。可以試下其他地區或者月份。', races: [] };
  }
  // Same deterministic discipline as the match tool (wave 4): a budget
  // named in the question is parsed here, every candidate carries its
  // system-check line and verdict, and recommendable races are put
  // first — the model may not deny an open, in-budget race exists when
  // its own context marks that race 可推介.
  const budgetNum = budgetNumOf(q);
  // Wave 18: profileText is '' on purpose — a chat question is NOT
  // evidence of membership. Passing q let any question containing
  // 註冊 lift the association gate, so the model first said no
  // registration was needed, then quoted the mandatory number.
  const verdictOf = r => matchVerdict(r, { budgetNum, age: 0, gender: '', level: '', profileText: '', requireComplete: true });
  // Package priority (18 Dec): inside the recommendable group, a race
  // with a live package leads. The package key only ever compares two
  // recommendable races, so it can never promote a 未推介 race — not
  // even within the not-recommended tail.
  const ordered = picked.slice().sort((a, b) => (verdictOf(b).ok ? 1 : 0) - (verdictOf(a).ok ? 1 : 0)
    || ((verdictOf(a).ok && verdictOf(b).ok) ? (hasLivePackageSrv(b) ? 1 : 0) - (hasLivePackageSrv(a) ? 1 : 0) : 0));
  const context = ordered.map(r => {
    const v = verdictOf(r);
    return raceLine(r, false) + '\n' + matchCheckLine(r, budgetNum) + '\n' + (v.ok ? '系統核對・結論：可推介' : '系統核對・結論：未推介 — ' + v.reasons.join('；')) + (v.notes && v.notes.length ? '\n系統核對・條件：' + v.notes.join('；') + '（引用這場費用時必須一併講明）' : '');
  }).join('\n\n');
  const answer = await deepseek([
    { role: 'system', content: sysRules(body) },
    { role: 'user', content: '賽事資料：\n' + context + '\n\n訪客問題：' + q + '\n\n請根據資料回答。如果有符合的賽事，逐場列出名稱、日期、地點、組別、報名方法與費用重點，並提醒報名截止（如有）。重要：每場賽事附有「系統核對」與「系統核對・結論」兩行，由系統按資料判定。結論為「可推介」的賽事即是現正接受報名（或抽籤進行中）而又符合訪客所講條件（包括預算）的賽事 — 不可說成沒有這類賽事，不可說它未開放或者超出預算；結論為「未推介」的，只可引用該行列出的原因。提及任何一場賽事時，必須按其「報名狀態」一行講明該場的狀態；報名已截止或賽事已完結的，只可作下屆參考簡短提及，不可寫成現正可報名的建議，亦不可不標明狀態。' + (isEn(body) ? '\n\nFINAL REMINDER: Write the ENTIRE answer in English.' : '') },
  ], { temperature: 0.4, maxTokens: 3500 });
  return { answer, races: ordered.map(r => r.sourceKey) };
}

// --- shared candidate discipline for the matching tools -----------
// The candidate list must never contradict the site's own race list:
// races that are actually open come first (by date), then upcoming,
// then unverified, then closed — and the budget comparison is done
// here, in numbers, not left for the model to guess from prose.
// Budget extraction (wave 6, 17 Dec): the old version took the FIRST
// number in the text, so "香港 10K 賽事喺 HK$500 以下？" parsed the
// budget as 10 (from "10K") and the verdict layer then marked HK$350
// races over-budget. Extraction now (1) erases distance / date / age /
// counter tokens so their numbers can never be mistaken for money,
// (2) prefers amounts tied to a budget marker (HK$, 預算, 以下/以內,
// 元, budget/under), and (3) falls back to the largest remaining
// plausible money amount (the profile form's budget field is usually
// just a bare number), or null when nothing money-like remains.
function budgetNumOf(s) {
  const t = String(s || '').replace(/,/g, '')
    .replace(/\d+(?:\.\d+)?\s*(?:km|公里|公尺|米)/gi, ' ')     // 10km / 10 公里 / 5000 米
    .replace(/\d+(?:\.\d+)?\s*[kK](?![a-zA-Z0-9])/g, ' ')      // 10K / 21k
    .replace(/\d{4}\s*年/g, ' ')                               // years: 2027 年
    .replace(/\d{1,2}\s*月/g, ' ')                             // months: 3 月
    .replace(/\d{1,2}\s*(?:日|號)/g, ' ')                      // days: 15 日 / 15 號
    .replace(/\d{1,2}\s*歲/g, ' ')                             // ages: 28 歲
    .replace(/\d+\s*(?:場|次|個|位|人)/g, ' ');                // counters: 2 場
  const markerRes = [
    /HK\$\s*(\d+(?:\.\d+)?)/i,
    /(?:預算|budget)\s*(?:係|是|為|:|：|of|is)?\s*(?:HK)?\$?\s*(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:以下|以內|之内)/,
    /(?:under|below|max(?:imum)?)\s*(?:HK)?\$?\s*(\d+(?:\.\d+)?)/i,
    /(\d+(?:\.\d+)?)\s*(?:港幣|港元|元|蚊)/,
    /\$\s*(\d+(?:\.\d+)?)/,
  ];
  for (const re of markerRes) { const m = t.match(re); if (m) return Number(m[1]); }
  // Review bridge R7 (2026-12-20): a budget typed as a bare number
  // ("10") carries no marker, and the >=30 floor below silently
  // dropped it, so the budget gate never ran and over-budget races
  // were recommended. A field that is ONLY a number is a budget.
  const bare = t.trim().replace(/,/g, '');
  if (/^\d+(?:\.\d+)?$/.test(bare)) return Number(bare);
  const rest = (t.match(/\d+(?:\.\d+)?/g) || []).map(Number).filter(n => n >= 30 && n <= 100000);
  return rest.length ? Math.max(...rest) : null;
}
// Month-list parsing (wave 6, 17 Dec): the old version grabbed every
// number in the text, so "2027 年 1 至 3 月" became {1, 3} and
// February races were silently filtered out. Ranges (至/到/-) now
// expand — wrapping across the year end (11 至 2 月 → {11,12,1,2}) —
// while explicit lists (1月、3月) stay unexpanded.
function monthNumsOf(s) {
  const t = String(s || '').replace(/\d{4}\s*年/g, ' ');
  const out = new Set();
  const rest = t.replace(/(\d{1,2})\s*(?:至|到|[-–—~～])\s*(\d{1,2})/g, (m, a, b) => {
    const A = Number(a), B = Number(b);
    if (A >= 1 && A <= 12 && B >= 1 && B <= 12) {
      let cur = A;
      for (let i = 0; i < 12; i++) { out.add(cur); if (cur === B) break; cur = cur % 12 + 1; }
    }
    return ' ';
  });
  for (const m of rest.match(/\d{1,2}/g) || []) { const n = Number(m); if (n >= 1 && n <= 12) out.add(n); }
  return [...out];
}
function feeHkdOf(r) {
  // STRUCTURED-FIRST (fee/stage migration, 2026-12-19): the stored
  // headline is the first genuine entry fee — HKD amounts are quoted
  // as stored, foreign amounts convert with FX_SRV and the same
  // rounding the prose derivation below used. The regex derivation
  // remains ONLY as the fallback for records whose fee is still null.
  if (r && r.fee) {
    if (r.fee.status !== 'published' || !r.fee.headline) return null;
    const hS = r.fee.headline;
    if (hS.currency === 'HKD') return hS.amount;
    const vS = hS.amount * (FX_SRV[hS.currency] || 0);
    if (!(vS > 0)) return null;
    return vS >= 1000 ? Math.round(vS / 10) * 10 : Math.round(vS);
  }
  const f = String(r.feeNote || '');
  if (feeClaimsUnpublished(f)) return null;
  // Same early-bird rule as the client feeHkd (wave 9): an amount
  // inside an early-bird parenthesis ("HK$380（早鳥優惠 HK$350）") is
  // a discounted variant of the headline price, never the figure the
  // budget gate or the match payload quotes while a regular price
  // exists. Keep the two implementations in step.
  const ebSpans = [];
  const spanRe = /[（(][^（）()]*[）)]/g; let sm;
  while ((sm = spanRe.exec(f))) { if (/早鳥|早割|early bird/i.test(sm[0])) ebSpans.push([sm.index, sm.index + sm[0].length]); }
  const inEb = idx => ebSpans.some(s => idx >= s[0] && idx < s[1]);
  const hk = [], eb = [];
  for (const x of f.matchAll(/HK\$\s?([0-9,]+(?:\.[0-9]+)?)/g)) {
    const n = Number(x[1].replace(/,/g, ''));
    if (!(n > 0)) continue;
    // Wave 18: same genuine-amount rule as the client — skip
    // discount/deposit/add-on/pre-authorisation amounts, then take
    // the FIRST genuine amount in text order, not the minimum (the
    // minimum priced a HK$50 member discount as a race's fee).
    const before = f.slice(Math.max(0, x.index - 12), x.index);
    const after = f.slice(x.index + x[0].length, x.index + x[0].length + 14);
    if (/減|按金|訂金|另加|另購|加購|預授權|deposit|discount|pre-author/i.test(before)) continue;
    if (/籌款/.test(f.slice(Math.max(0, x.index - 24), x.index))) continue;
    if (/[+＋][ ]?$/.test(before)) continue;
    if (/^[ ]?[（(、，；]?[ ]?(按金|訂金|行政費|服務費|手續費|平台費|預授權|service fee|admin fee|pre-author)/i.test(after)) continue;
    if (/^[ ]off([ ]|,|$)/i.test(after)) continue;
    (inEb(x.index) ? eb : hk).push({ i: x.index, n });
  }
  if (hk.length) { hk.sort((a, b) => a.i - b.i); return hk[0].n; }
  if (eb.length) { eb.sort((a, b) => a.i - b.i); return eb[0].n; }
  const fx = fxEstimate(r);
  const m = fx.match(/HK\$([0-9,]+)/);
  return m ? Number(m[1].replace(/,/g, '')) : null;
}
// --- per-event fees (wave 14) --------------------------------------
// Some races price PER EVENT （每項/按項/per event): the stored figure
// is the price of ONE event, and a runner entering three events pays
// three times that. Quoting the bare figure beside a budget reads as
// the total, which is wrong — wherever the price is quoted in match /
// beginner / chat output, the per-event condition rides with it. The
// budget GATE stays on the stored figure (the task's ruling); only
// the visible condition changes. The ×3 total is computed only when
// the fee note carries exactly one unambiguous HK$ amount outside
// discount parentheses; otherwise the stored note is quoted as-is.
function perEventFeeSrv(r) {
  // STRUCTURED-FIRST (fee/stage migration, 2026-12-19): per-event
  // pricing is a stored fact (fee.perEvent / fee.perEventAmount) on
  // migrated records; the prose detection below is the fallback.
  if (r && r.fee) {
    if (!r.fee.perEvent) return null;
    return { per: (r.fee.perEventAmount != null ? r.fee.perEventAmount : null), note: String(r.feeNote || '') };
  }
  const f = String(r.feeNote || '') + ' ' + String(r.feeNoteEn || '');
  if (!/(每項|按項|per event)/i.test(f)) return null;
  const note = String(r.feeNote || '');
  // Amounts inside parentheses are discounts/conditions, not the
  // headline per-event price — strip them before counting, or a
  // "每項 HK$200（會員每項減 HK$50）" note reads as two prices.
  const bare = note.replace(/（[^）]*）/g, '').replace(/\([^)]*\)/g, '');
  const amounts = [];
  for (const x of bare.matchAll(/HK\$\s?([0-9,]+(?:\.[0-9]+)?)/g)) {
    const n = Number(x[1].replace(/,/g, ''));
    if (n > 0 && !amounts.includes(n)) amounts.push(n);
  }
  return { per: amounts.length === 1 ? amounts[0] : null, note };
}
function perEventNoteSrv(r) {
  const pe = perEventFeeSrv(r);
  if (!pe) return '';
  if (pe.per !== null) return '費用按項計：每項 HK$' + pe.per.toLocaleString('en-US') + '，報三項共 HK$' + (pe.per * 3).toLocaleString('en-US');
  return '費用按項計：' + pe.note;
}
// --- live packages (18 Dec, Lau) -----------------------------------
// A race "has a package" when the catalogue carries a Holication
// package for it that is not sold out — the same inventory the
// /packages page lists as available. Package races lead the home
// overseas module and, inside the recommendable group only, the
// match/chat candidate order: a package can break a tie, it can
// never lift a race over a verdict, a budget gate or the beginner
// home-region filter.
function hasLivePackageSrv(r) {
  return !!(r && r.travelPackage && r.travelPackage.url && !r.travelPackage.soldOut);
}
// --- completeness gate (wave 8, item H) ---------------------------
// A race earns recommendation surfaces (精選 / home featured /
// /api/match 推介) only when all five core facts a runner acts on are
// on file: verified status, a known fee, a known closing date, a
// venue and an entry method. The score is computed from stored fields
// only; the client computes the same score for the curated lists.
// Shell records (e.g. association series entries with no fee, no
// deadline and no venue) stay in the full catalogue and in search —
// they just never headline a recommendation.
function completenessSrv(r) {
  const parts = {
    verified: !!((r.lastVerified || r.verifiedAt) && r.tbcKind !== 'unchecked'),
    fee: feeHkdOf(r) !== null,
    // Bridge R314: route-only closing dates count as known (mirror of shell).
    deadline: !!(r.entryDeadline || r.ballotCloseDate || (r.entryRoutes && r.entryRoutes.some(rt => rt && rt.closeDate))),
    venue: !!r.venue,
    method: !!r.entryMethod
  };
  return { parts, score: Object.values(parts).filter(Boolean).length };
}
function isCompleteSrv(r) { return completenessSrv(r).score === 5; }
function missingCoreSrv(r) {
  const p = completenessSrv(r).parts, out = [];
  if (!p.verified) out.push('狀態未核實');
  if (!p.fee) out.push('費用未有提供');
  if (!p.deadline) out.push('截止日期未有提供');
  if (!p.venue) out.push('地點未有提供');
  if (!p.method) out.push('報名方法未有提供');
  return out;
}
// Association-gated entry (wave 8, item B3): some races can only be
// entered by registered association athletes — the entry channel
// itself demands a registration number (HKAAA races via clubs /
// schools), or the eligibility note makes registration a condition
// for participants in general. A note scoped to an elite or category
// group does NOT gate general entry (Nagoya's elite group, Beppu's
// categories 1–3) and is ignored here.
function associationGateSrv(r) {
  const m = String(r.entryMethod || '');
  if (/註冊(?:運動員)?編號|registered athlete/i.test(m)) return true;
  const q = String(r.qualifyNote || '') + ' ' + String((r.deep && r.deep.qualify) || '');
  if (q && !/精英|組別\s*[0-9]|elite|categor/i.test(q) && /(?:必須|須|需|只接受|只限)[^。；]{0,24}註冊|註冊(?:運動員|選手|會員)(?:方可|才可|始)/.test(q)) return true;
  return false;
}
// Wave 18: the ONLY way a registration gate lifts is an AFFIRMATIVE
// statement of membership in the profile text ("我是田總註冊會員"、
// "已有註冊編號"). Merely mentioning 註冊/會員 — e.g. a chat question
// like "冇註冊編號報唔報得" — must NOT lift it. Wave 17 passed the
// visitor's chat question itself as profileText, so any question
// containing 註冊 satisfied the gate and the assistant then
// contradicted its own opening sentence.
function profileConfirmsRegistration(profileText) {
  const t = String(profileText || '');
  return /(我係|我是|本人係|本人是|已有|我有|持有|i am|i have|already (a |an )?(registered|member)|registered member)/i.test(t) && /註冊|會員|編號|HKAAA|田總|member|registered/i.test(t);
}
function phaseRankSrv(r) {
  const p = entryPhaseSrv(r);
  if (p === 'open' || p === 'ballot-open') return 0;
  if (p === 'partial' || p === 'upcoming') return 1;
  if (p === 'closed') return 3;
  return 2;
}
function prioritiseCandidates(cand) {
  cand.sort((a, b) => phaseRankSrv(a) - phaseRankSrv(b) || String(a.startDate).localeCompare(String(b.startDate)));
  return cand;
}
// Deterministic per-race verdict for the matching tools, computed from
// the stored data only — never left to the model to infer from prose.
// A race is recommendable when it is open (or in ballot), within the
// visitor's budget, and no stated requirement in the data excludes this
// visitor. An age limit or a sex-specific field only excludes when the
// visitor actually supplied the value that fails it; an unknown age or
// gender is a "confirm at the official page" note, not an exclusion.
// Every exclusion carries the specific verified reason, so the answer
// can never flatly contradict the open-race list on the same page.
function matchVerdict(r, opts) {
  const reasons = [];
  const p = entryPhaseSrv(r);
  if (p === 'closed') reasons.push('報名已截止');
  else if (p === 'partial') reasons.push('主要組別已截止，只餘部分組別接受報名（' + String(r.entryMethod || '').slice(0, 120) + '），不列入推介');
  else if (p === 'upcoming') reasons.push('尚未開報');
  else if (p !== 'open' && p !== 'ballot-open') reasons.push('報名安排尚未核實');
  const fee = feeHkdOf(r);
  if (opts.budgetNum && fee !== null && fee > opts.budgetNum) reasons.push('費用約 HK$' + fee + '，超出預算 HK$' + opts.budgetNum);
  // Wave 8 (B1): a stated budget cannot be met by an unknown fee — the
  // race may be listed as unconfirmed, never as recommendable.
  if (opts.budgetNum && fee === null) reasons.push('費用未有提供，未能確認在預算 HK$' + opts.budgetNum + ' 內');
  // Wave 8 (B3): association-registration-gated races are out for a
  // profile that does not indicate it holds that registration.
  if (associationGateSrv(r) && !profileConfirmsRegistration(opts.profileText)) reasons.push('參賽者須為註冊運動員（例如田總註冊）方可報名，訪客未有表明已註冊');
  // Wave 8 (H): below-threshold records are never recommendations;
  // the reason names the missing core facts, so a chat answer may
  // still mention the race as not recommended, with the gap stated.
  if (opts.requireComplete && !isCompleteSrv(r)) reasons.push('核心資料未齊（' + missingCoreSrv(r).join('、') + '），不列入推介');
  const nameHay = ((r.nameZh || '') + ' ' + (r.nameEn || '')).toLowerCase();
  if (opts.gender === 'male' && /(女子|女性|women|ladies)/.test(nameHay)) reasons.push('賽事只設女子組別');
  if (opts.age) {
    const txt = ((r.eventsNote || '') + ' ' + (r.qualifyNote || '') + ' ' + ((r.deep && r.deep.qualify) || ''));
    // Review bridge R7 (2026-12-20): the gate used to recognise only
    // 年滿X歲 / X歲或以上, so races stating their minimum as X歲以上,
    // 滿X歲 or an age range (12-75歲) were never age-gated at all.
    // Collect every explicit minimum-age phrasing; the race's
    // effective minimum is the LOWEST (its most open category).
    // Age-group bands (18至39歲…) are qualifying standards, not
    // minimum ages, and 未滿 (an upper bound) never counts.
    let minAge = null;
    const take = (n) => { if (n >= 3 && n <= 99 && (minAge === null || n < minAge)) minAge = n; };
    for (const m of txt.matchAll(/年滿\s*(\d{1,2})\s*歲|(?<!未)滿\s*(\d{1,2})\s*歲|(\d{1,2})\s*歲或以上|(\d{1,2})\s*歲以上/g)) {
      take(Number(m[1] || m[2] || m[3] || m[4]));
    }
    for (const m of txt.matchAll(/(\d{1,2})\s*[-–]\s*(\d{1,2})\s*歲/g)) take(Number(m[1]));
    if (minAge !== null && opts.age < minAge) reasons.push('年齡下限為 ' + minAge + ' 歲，訪客年齡未達');
  }
  if (!opts.level) {
    const q = String(r.qualifyNote || '') + ' ' + String((r.deep && r.deep.qualify) || '');
    if (q && !/未有成績門檻|無成績門檻|沒有成績門檻/.test(q) && /(達標|資格成績|成績門檻|qualifying)/i.test(q)) reasons.push('須達標或資格成績，訪客未有提供成績');
  }
  // Wave 14: non-blocking conditions that must still be SAID wherever
  // the price is quoted — a per-event fee is the standing case: the
  // gate above compares the per-event figure, the note carries the
  // condition into the answer so the total is never understated.
  const notes = [];
  const peNote = perEventNoteSrv(r);
  if (peNote) notes.push(peNote);
  return { ok: reasons.length === 0, reasons, notes };
}
function matchCheckLine(r, budgetNum) {
  const fee = feeHkdOf(r);
  let s = '系統核對：報名狀態＝' + statusLabelForAi(r);
  s += fee !== null ? '；費用（港幣）＝約 HK$' + fee : '；費用（港幣）＝未有提供';
  const peNote = perEventNoteSrv(r);
  if (peNote) s += '；' + peNote + '（預算比較以每項費用計，報多項的總額按項數倍增，回答時必須講明）';
  if (budgetNum) s += '；相對訪客預算＝' + (fee === null ? '未能判斷' : (fee <= budgetNum ? '預算內' : '超出預算'));
  // Wave 18: the registration requirement travels with the check line
  // as a BINDING condition, so no surface can quote the race without it.
  if (associationGateSrv(r)) s += '；報名條件（必填）＝須持相關屬會／機構的註冊運動員編號方可報名，未註冊者不能報名';
  return s;
}

// --- beginner scope (2026-12-18 consolidation) ---------------------
// The one server-side beginner rule for the matching tools, extracted
// from handleMatch so the definition lives in exactly one place: a
// first-timer (no level/PB given) who has not explicitly picked
// another region is matched against home-region races only. The old
// behaviour backfilled the list with overseas races a beginner was
// never going to fly to (Buriram, Mesa, Desert Rats for a Hong Kong
// beginner) — two good local answers beat five padded ones. An
// explicit other region is respected (the caller filters to it first).
// Client-side counterpart: beginnerList() in shell.js, the single
// shared function behind /beginner and the home beginner band, which
// applies the same beginner definition to its candidate filter.
// Keep the two in step when the beginner definition changes.
function beginnerScopeSrv(cand, level, region) {
  if (!level && (!region || region === 'any' || region === 'hong_kong')) return cand.filter(r => r.region === 'hong_kong');
  return cand;
}

// --- 個人篩選：profile form -> eligibility + preference + budget matching ---
async function handleMatch(body) {
  // Age/gender are optional: the personal-profile flow collects only sport,
  // experience and budget, and must still get recommendations. When age or
  // gender is missing the model is told to say that age/sex-group eligibility
  // cannot be confirmed instead of assuming it.
  const ageRaw = Number(body.age);
  const hasAge = ageRaw >= 3 && ageRaw <= 100;
  if (body.age !== undefined && body.age !== null && body.age !== '' && !hasAge) return { error: isEn(body) ? 'Please enter your age' : '請填寫年齡' };
  const age = hasAge ? ageRaw : 0;
  const gender = String(body.gender || '').slice(0, 10).trim();
  const region = String(body.region || '').slice(0, 30).trim();
  const sport = String(body.sport || '').slice(0, 30).trim();
  const level = String(body.level || '').slice(0, 200).trim();
  const goal = String(body.goal || '').slice(0, 200).trim();
  const budget = String(body.budget || '').slice(0, 100).trim();
  const months = String(body.months || '').slice(0, 100).trim();
  const target = String(body.target || '').slice(0, 120).trim();
  if (!level && !goal) return { error: isEn(body) ? 'Please fill in at least your level / PB or your goal' : '請至少填寫你的水平／PB 或者目標' };

  let cand = PUBLIC_RACES.filter(r => r.startDate && r.startDate >= hkToday());
  if (sport && sport !== 'any' && SPORT_ZH[sport]) cand = cand.filter(r => sportMatches(r, sport));
  if (region && region !== 'any' && REGION_ZH[region]) cand = cand.filter(r => r.region === region);
  // Beginner home rule (wave 8, B2) — the shared beginnerScopeSrv
  // above is the single definition; do not re-inline it here.
  cand = beginnerScopeSrv(cand, level, region);
  const monthNums = monthNumsOf(months);
  if (monthNums.length) cand = cand.filter(r => monthNums.includes(Number(r.startDate.slice(5, 7))));
  const budgetNum = budgetNumOf(budget);
  const verdicts = new Map(cand.map(r => [r.sourceKey, matchVerdict(r, { budgetNum, age: hasAge ? age : 0, gender, level, profileText: level + ' ' + goal + ' ' + target, requireComplete: true })]));
  // Recommendable races first (stable sort keeps the phase/date order
  // inside each group), so a slice can never cut the very races the
  // page's own open list shows as enterable and in budget.
  cand = prioritiseCandidates(cand);
  // One composite order, stable over the phase/date order above:
  // recommendable first; then — when the visitor asked for Hong Kong,
  // or set no region at all — Hong Kong races first inside the
  // recommendable group (wave 4 home-region rule: an overseas race
  // must never headline a Hong Kong beginner's list; the model sees
  // this order, and the client renders the returned keys in it); then
  // races with a live package (18 Dec). The package key sits last on
  // purpose: it breaks ties inside a verdict + home-region class and
  // can never lift a race over a verdict, over the budget gates
  // inside the verdict, or over the beginner home-region filter
  // applied above — and it only ever compares two recommendable
  // races, so the not-recommended tail keeps its phase/date order.
  // A visitor who explicitly picked another region already had the
  // list filtered to it, so none of this overrides an explicit choice.
  const homeFirst = (!region || region === 'any' || region === 'hong_kong');
  cand.sort((a, b) => (verdicts.get(b.sourceKey).ok ? 1 : 0) - (verdicts.get(a.sourceKey).ok ? 1 : 0)
    || (homeFirst ? ((b.region === 'hong_kong' ? 1 : 0) - (a.region === 'hong_kong' ? 1 : 0)) : 0)
    || ((verdicts.get(a.sourceKey).ok && verdicts.get(b.sourceKey).ok) ? (hasLivePackageSrv(b) ? 1 : 0) - (hasLivePackageSrv(a) ? 1 : 0) : 0));
  // 12 candidates, not 18 (wave 4): the context is the bulk of the
  // prompt, and 18 full race lines made answers take 18–30s. Twelve
  // verdict-ordered candidates keep every recommendable race the old
  // slice surfaced (recommendable races sort first) while cutting the
  // prompt — and the reasoning time — by roughly a third.
  cand = cand.slice(0, 12);
  if (!cand.length) return { answer: isEn(body) ? 'No races on the site match your conditions among those still open. Try widening the region, sport or months.' : '按你填的條件，站內暫時沒有未截止的賽事符合。可以放寬地區、運動或者月份再試。', races: [] };

  const context = cand.map(r => raceLine(r, false) + '\n' + matchCheckLine(r, budgetNum) + '\n' + (verdicts.get(r.sourceKey).ok ? '系統核對・結論：可推介' : '系統核對・結論：未推介 — ' + verdicts.get(r.sourceKey).reasons.join('；'))).join('\n\n');
  const profile = '訪客資料：年齡 ' + (hasAge ? age + ' 歲' : '未填') + '；性別 ' + (gender ? (gender === 'male' ? '男' : gender === 'female' ? '女' : gender) : '未填')
    + '；水平／PB：' + (level || '未填') + '；目標：' + (goal || '未填')
    + '；預算（報名費上限）：' + (budget || '未填') + '；偏好月份：' + (months || '未填')
    + (target ? '；目標賽事：' + target : '') + '。';
  const answer = await deepseek([
    { role: 'system', content: sysRules(body) },
    { role: 'user', content: profile + '\n\n候選賽事資料：\n' + context + '\n\n請做「幫我選」：只推介這位訪客真正有資格參加、又配合他喜好與預算的賽事，最多 5 場。逐場說明：（1）為什麼適合他（配合哪項資料）；（2）資格如何符合 — 按資料中的組別年齡分組、性別組別、達標或者註冊要求逐項對照他的年齡與性別，資料沒有寫明資格要求就老實說「資料未有列明資格限制，報名前要去官方頁面確認」，不可以當他一定合資格；（3）大約多少錢 — 只可以用資料中的官方費用與他的預算比較，資料沒有費用就說明未有提供。如果訪客沒有填年齡或者性別，資格那部分要說明年齡／性別組別未有資料核對，提醒他報名前去官方頁面確認。如果候選中沒有一場可以確認合資格，老實說明原因，不要勉強推介。候選中如有報名已截止的賽事（例如渣打香港馬拉松），絕對不可以說成可以報名；如它配合訪客的目標，可以簡短提及它已截止、建議留意下屆，主要推介仍以未截止的賽事為準。語氣要友善，不要拿訪客與其他跑手或者排名比較；推介要按他現在的狀態來說，不要催谷。重要：每場候選都附有「系統核對」一行。凡系統核對標示為「接受報名中」或「抽籤進行中」、費用屬「預算內」、而賽事資料未有列明資格限制的賽事，必須列入推介，不可以「未能確認資格」為由拒絕 — 資格一項照上文說明資料未有列明、報名前去官方頁面確認即可。只有在候選中完全沒有這類賽事時，才可以說沒有可以推介的賽事，而且要逐場說明最接近的賽事各自因為哪個已核實原因（已截止／超出預算／組別不合）未被推介。每場候選另附「系統核對・結論」一行，由系統按資料判定：結論為「可推介」的賽事必須列入推介，不可以任何理由略過或者改稱未能確認；結論為「未推介」的，只可引用該行列出的原因說明，不可另加理由。最後重申：未推介賽事的原因只限其結論行所列，一個字都不可另加（包括費用理由）；費用是否超出預算，一律以「系統核對」行的港幣費用及預算判定為準，不可自行按費用原文的個別金額判斷。' + (isEn(body) ? '\n\nFINAL REMINDER: Write the ENTIRE answer in English.' : '') },
  // maxTokens is now a pure writing cap (thinking disabled): measured
  // match answers run ~1,600 chars (~1,100 tokens); 3,000 leaves ample
  // headroom for a full 5-race answer without letting a rambling tail
  // add latency. Was 9,000 when it also had to cover hidden reasoning.
  ], { temperature: 0.4, maxTokens: 3000, timeoutMs: 45000 });
  return { answer, races: cand.map(r => r.sourceKey) };
}

async function handleRecommend(body) {
  const pb = String(body.pb || '').slice(0, 60).trim();
  const goal = String(body.goal || '').slice(0, 200).trim();
  const budget = String(body.budget || '').slice(0, 60).trim();
  const months = String(body.months || '').slice(0, 60).trim();
  const sport = String(body.sport || '').slice(0, 30).trim();
  const region = String(body.region || '').slice(0, 30).trim();
  if (!goal && !pb && !months) return { error: isEn(body) ? 'Please fill in at least a goal, a result, or the months you want to race' : '請至少填寫目標、成績或想參加的月份' };
  let cand = PUBLIC_RACES.filter(r => r.startDate && r.startDate >= hkToday());
  if (sport && SPORT_ZH[sport]) cand = cand.filter(r => sportMatches(r, sport));
  if (region && REGION_ZH[region]) cand = cand.filter(r => r.region === region);
  const monthNums = monthNumsOf(months);
  if (monthNums.length) cand = cand.filter(r => monthNums.includes(Number(r.startDate.slice(5, 7))));
  cand = prioritiseCandidates(cand);
  // Same home-region rule as /api/match: no explicit region (or Hong
  // Kong) → local races first; an explicit other region was filtered
  // to above. Slice trimmed 18 → 12 for answer speed, as in match.
  if (!region || region === 'any' || region === 'hong_kong') {
    cand.sort((a, b) => (b.region === 'hong_kong' ? 1 : 0) - (a.region === 'hong_kong' ? 1 : 0));
  }
  cand = cand.slice(0, 12);
  if (!cand.length) return { answer: isEn(body) ? 'No races on the site match your conditions among those still open. Try widening the months or region.' : '按你填的條件，站內暫時沒有未截止的賽事符合。可以放寬月份或者地區再試。', races: [] };
  const context = cand.map(r => raceLine(r, false) + '\n' + matchCheckLine(r, budgetNumOf(budget))).join('\n\n');
  const profile = '訪客資料：現有成績（PB）：' + (pb || '未填') + '；目標：' + (goal || '未填') + '；預算：' + (budget || '未填') + '；偏好月份：' + (months || '未填') + '。';
  const answer = await deepseek([
    { role: 'system', content: sysRules(body) },
    { role: 'user', content: profile + '\n\n候選賽事資料：\n' + context + '\n\n請推介最適合這位訪客的 3 至 5 場賽事，逐場說明推介理由（如何配合他的成績、目標、預算與月份），以及報名要注意的截止日期。費用只可以引用資料中的數字來與預算比較，不可以自己作費用。候選中如有報名已截止的賽事，不可說成可以報名，只可簡短提及作下屆參考。' },
  // Writing cap only (thinking disabled), as in handleMatch: 2,500
  // tokens covers a full 3–5 race answer with headroom. Was 8,000
  // when it also had to cover hidden reasoning.
  ], { temperature: 0.5, maxTokens: 2500, timeoutMs: 45000 });
  return { answer, races: cand.map(r => r.sourceKey) };
}

async function handleAssistant(body) {
  const r = publicByKey.get(String(body.key || ''));
  if (!r) return { error: 'race not found' };
  const q = String(body.question || '').slice(0, 500).trim();
  const answer = await deepseek([
    { role: 'system', content: sysRules(body) },
    { role: 'user', content: '賽事資料：\n' + raceLine(r, true) + '\n\n站內現正接受報名／抽籤進行中的賽事（系統核對，費用為港幣約數）：\n' + openRacesDigest() + '\n\n' + (q
      ? '訪客關於這場賽事報名的問題：' + q + '\n請根據資料逐步解答；如果涉及外國報名平台或者程序，用中文解釋清楚每一步，資料沒有寫的部分要說明以官方頁面為準。如果訪客問的是其他賽事（例如有沒有其他開放中、某個預算以內的賽事），按上面「站內現正接受報名」名單回答：名單上有的賽事即是現正開放，不可說成沒有或者未開放；費用按名單上的港幣約數比較，不可另作數字。'
      : '請做這場賽事的報名助手：用中文逐步教訪客如何報名這場賽事（按資料中的報名步驟與方法），解釋清楚是抽籤還是先到先得、是否需要達標、如何付款、何時截止，以及海外參加者要注意什麼。資料沒有寫的不要作，說明以官方頁面為準。') },
  ], { temperature: 0.4, maxTokens: 3500 });
  return { answer };
}

async function handleCompare(body) {
  const a = publicByKey.get(String(body.a || ''));
  const b = publicByKey.get(String(body.b || ''));
  if (!a || !b) return { error: 'race not found' };
  if (a.sourceKey === b.sourceKey) return { error: isEn(body) ? 'Please pick two different races' : '請選兩場不同的賽事' };
  const answer = await deepseek([
    { role: 'system', content: sysRules(body) },
    { role: 'user', content: '賽事 A：\n' + raceLine(a, false) + '\n\n賽事 B：\n' + raceLine(b, false) + '\n\n請比較這兩場賽事：日期、地點、組別、報名方法（抽籤／先到先得）、費用、獎金、報名截止，逐項對比，最後給一句建議什麼人適合哪場。只可以用上面資料，沒有的欄位說明未有提供。' },
  ], { temperature: 0.4, maxTokens: 3500 });
  return { answer };
}

async function handleChecklist(body) {
  const r = publicByKey.get(String(body.key || ''));
  if (!r) return { error: 'race not found' };
  const answer = await deepseek([
    { role: 'system', content: sysRules(body) },
    { role: 'user', content: '賽事資料：\n' + raceLine(r, true) + '\n\n請為這場賽事生成一份賽前準備清單，分三部分：（1）報名階段 — 根據資料中的報名方法、截止日期與步驟列出要做的事；（2）行程與裝備 — 可以列通用建議（證件、裝備、交通、住宿），但要標明這部分是通用建議，不是這場賽事的官方安排；（3）比賽週 — 通用貼士。每項用一行短句，方便訪客逐項勾選。不可以虛構這場賽事沒有在資料出現的具體安排（例如領取號碼布地點、起步時間），資料沒有寫就提醒訪客去官方頁面查。' },
  ], { temperature: 0.4, maxTokens: 3500 });
  return { answer };
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > 2_000_000) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString() || '{}')); } catch { reject(new Error('bad json')); } });
    req.on('error', reject);
  });
}

// Standard entry form (entry.js): config-driven organiser entry forms
// with private organiser delivery pages; see 標準版報名表格-規格-v1.md.
const entryMod = require('./entry');
entryMod.init({ storeFile, storeDir: STORE_DIR, bump, sessionUser, isEn, adminToken: ADMIN_TOKEN, commentBlocked, stripUrls });

const server = http.createServer(async (req, res) => {
  // HEAD must mirror GET (same status and headers, no body). Page and
  // API routes only match on GET, so normalise the method here and
  // swallow the body at res.end instead of duplicating every route.
  if (req.method === 'HEAD') {
    req.method = 'GET';
    const origEnd = res.end.bind(res);
    res.end = function (chunk, enc, cb) {
      if (chunk && !res.hasHeader('Content-Length')) {
        try { res.setHeader('Content-Length', Buffer.byteLength(chunk)); } catch (e) {}
      }
      const callback = typeof enc === 'function' ? enc : cb;
      return origEnd(undefined, undefined, callback);
    };
  }
  const url = new URL(req.url, 'http://localhost');
  // /en and /en/<path> are the English entry points visitors guess:
  // redirect to the same page with ?lang=en (which also sets the
  // language cookie on the way through). '/entry/…' is not affected —
  // only the exact '/en' segment matches.
  if (url.pathname === '/en' || url.pathname.startsWith('/en/')) {
    const rest = url.pathname === '/en' ? '/' : url.pathname.slice(3);
    const sp = new URLSearchParams(url.search);
    sp.set('lang', 'en');
    res.writeHead(302, { Location: rest + '?' + sp.toString() });
    return res.end();
  }
  // Language: ?lang= wins, then the allez_lang cookie, default zh.
  // Wave 16 (Lau, 18 Dec 2026): public languages are zh + en ONLY.
  // zh-cn / ko / ja are parked -- their subs, data fields and converter
  // all stay in the codebase untouched for a later re-enable (see the
  // wave-16 log for the re-enable checklist). A ?lang= or cookie naming
  // a parked language falls back to zh; an explicit parked ?lang= also
  // repairs the stored cookie to zh so the client boot script cannot
  // bounce the visitor back onto the parked value.
  let reqLangVal = 'zh';
  const langParam = url.searchParams.get('lang');
  const LANGS_OK = ['en', 'zh'];
  const LANGS_PARKED = ['zh-cn', 'ko', 'ja'];
  if (LANGS_OK.includes(langParam)) reqLangVal = langParam;
  else {
    const ck = String(req.headers.cookie || '').match(/(?:^|;\s*)allez_lang=(en|zh)(?:;|$)/);
    if (ck) reqLangVal = ck[1];
  }
  const langCookie = LANGS_OK.includes(langParam)
    ? 'allez_lang=' + langParam + '; Path=/; Max-Age=31536000; SameSite=Lax'
    : (LANGS_PARKED.includes(langParam) ? 'allez_lang=zh; Path=/; Max-Age=31536000; SameSite=Lax' : null);
  // Branded error page for page routes: a bare JSON error (or worse, the
  // host's bare 502) leaves a visitor with no way back. API routes keep
  // JSON errors; pages always get the wordmark and a way home.
  const I18N_SRV = require('./i18n-subs.js');
  const EP_TXT = {
    zh: { r: '賽事', c: '日曆', h: '主頁', back: '返回主頁', m404: '這一頁不存在，或者賽事已經搬移。', m500: '我們這邊出了問題 — 請稍後再試。', shT: '賽事已下架', shB: '這場賽事已不在 ALLEZ 的收錄範圍。本站現時集中收錄跑步、田徑、越野跑與三項鐵人賽事。', shBtn: '瀏覽賽事目錄' },
    en: { r: 'Races', c: 'Calendar', h: 'Home', back: 'Back to home', m404: 'This page does not exist, or the race has been moved.', m500: 'Something went wrong on our side — please try again in a moment.', shT: 'Race no longer listed', shB: 'This race is no longer listed on ALLEZ. The catalogue now focuses on running, athletics, trail running and triathlon.', shBtn: 'Browse the race catalogue' },
    ko: { r: '대회', c: '캘린더', h: '홈', back: '홈으로 돌아가기', m404: '이 페이지가 없거나 대회가 이동했습니다.', m500: '저희 쪽에 문제가 생겼습니다 — 잠시 후 다시 시도해 주세요.', shT: '더 이상 수록되지 않은 대회', shB: '이 대회는 더 이상 ALLEZ에 수록되어 있지 않습니다. 현재 러닝, 육상, 트레일 러닝, 트라이애슬론 대회에 집중하고 있습니다.', shBtn: '대회 목록 보기' },
    ja: { r: '大会', c: 'カレンダー', h: 'ホーム', back: 'ホームに戻る', m404: 'このページは存在しないか、大会が移動しました。', m500: 'こちら側で問題が発生しました — しばらくしてからもう一度お試しください。', shT: '掲載終了の大会', shB: 'この大会は ALLEZ の収録対象外になりました。現在はランニング、陸上、トレイルランニング、トライアスロンの大会に集中しています。', shBtn: '大会一覧を見る' }
  };
  const epTxt = (lang) => lang === 'zh-cn' ? Object.fromEntries(Object.entries(EP_TXT.zh).map(([k, v]) => [k, I18N_SRV.convertT2S(v)])) : (EP_TXT[lang] || EP_TXT.zh);
  // Wave 7 (H32): error pages now use the full site shell — the old
  // hand-rolled mini-nav had three links and no footer, stranding the
  // visitor. Same chrome as every other page: site bar, tab bar, footer.
  const errorPage = (lang, code) => {
    const T = epTxt(lang);
    const msg = code === 404 ? T.m404 : T.m500;
    const body = '<section class="sec"><div style="max-width:640px;margin:0 auto;padding:32px 0 48px;text-align:center">'
      + '<div style="font-size:52px;font-weight:900" class="fd">' + code + '</div>'
      + '<p style="font-size:15px;color:var(--dim);margin-top:10px">' + msg + '</p>'
      + '<p style="margin-top:24px"><a href="/" class="btn btn-red" style="text-decoration:none">' + T.back + '</a></p>'
      + '</div></section>';
    return require('./shell').page({ title: 'ALLEZ — ' + code, page: 'error', active: '', lang: lang, body: body });
  };
  const shelvedPage = (lang) => {
    const T = epTxt(lang);
    const body = '<section class="sec"><div style="max-width:640px;margin:0 auto;padding:32px 0 48px;text-align:center">'
      + '<div style="font-size:26px;font-weight:900">' + T.shT + '</div>'
      + '<p style="font-size:15px;color:var(--dim);margin-top:12px">' + T.shB + '</p>'
      + '<p style="margin-top:24px"><a href="/races" class="btn btn-red" style="text-decoration:none">' + T.shBtn + '</a></p>'
      + '</div></section>';
    return require('./shell').page({ title: 'ALLEZ — ' + T.shT, page: 'error', active: '', lang: lang, body: body });
  };
  const send = (code, obj, type) => {
    const body = Buffer.isBuffer(obj) ? obj : (type && typeof obj === 'string') ? obj : JSON.stringify(obj);
    const headers = { 'Content-Type': type || 'application/json; charset=utf-8' };
    // HTML pages: a short freshness window + stale-while-revalidate so
    // repeat navigation (the common case — every page re-downloaded the
    // full document on every tap) is served from cache while the CDN /
    // browser revalidates in the background. Data changes ship via
    // redeploys, so 60 s of freshness cannot strand a correction.
    // Session-dependent pages stay uncacheable.
    if (String(headers['Content-Type']).indexOf('text/html') === 0) {
      const p = url.pathname;
      headers['Cache-Control'] = (p === '/account' || p === '/running-class' || p.indexOf('/entry/') === 0)
        ? 'private, no-cache'
        : 'public, max-age=60, stale-while-revalidate=600';
    }
    if (langCookie && String(headers['Content-Type']).indexOf('text/html') === 0) headers['Set-Cookie'] = langCookie;
    res.writeHead(code, headers);
    res.end(body);
  };
  // Cacheable JSON for the static datasets: ETag + a short public
  // max-age, 304 on revalidation. The data changes at most a few times
  // a day and always via a redeploy (which rebuilds the ETags), so a
  // 10-minute freshness window is safe — and repeat page views, which
  // all re-request these payloads, skip the download entirely.
  const sendCachedJson = (str, etag) => {
    const headers = { 'Content-Type': 'application/json; charset=utf-8', 'ETag': etag, 'Cache-Control': 'public, max-age=600, stale-while-revalidate=3600' };
    // If-None-Match uses the WEAK comparison function (RFC 9110): the
    // CDN in front of this server re-serves the ETag with a W/ prefix,
    // so strip it (and honour lists / *) before comparing.
    const inm = String(req.headers['if-none-match'] || '');
    const hit = inm.trim() === '*' || inm.split(',').some(t => t.trim().replace(/^W\//, '') === etag);
    if (hit) { res.writeHead(304, headers); return res.end(); }
    headers['Content-Length'] = Buffer.byteLength(str);
    res.writeHead(200, headers);
    return res.end(str);
  };
  try {
    if (url.pathname.startsWith('/api/') && url.pathname !== '/api/health' && url.pathname !== '/api/stats' && url.pathname !== '/api/track') bump('api', url.pathname);
    if (req.method === 'GET' && url.pathname === '/api/health') return send(200, { ok: true, keySet: !!API_KEY, model: MODEL, races: RACES.length, rankingsBoards: (RANKINGS.boards || []).length });
    if (req.method === 'GET' && url.pathname === '/api/stats') {
      const today = hkToday();
      return send(200, { ok: true, since: stats.startedAt, pageLoads: stats.pageLoads, endpoints: stats.endpoints, events: stats.events, outbound: stats.outbound || {}, aiReferrals: stats.aiReferrals || {}, byRaceEvent: stats.byRaceEvent || {}, reminderSignups: remindersStore.signups.length, today: Object.assign({ date: today }, stats.days[today] || { pageLoads: 0, endpoints: {}, events: {} }), days: stats.days });
    }
    if (req.method === 'POST' && url.pathname === '/api/track') {
      try {
        const b = await readBody(req);
        if (b && TRACK_EVENTS.includes(String(b.event))) {
          bump('event', String(b.event));
          // per-race outbound entry clicks: only for real race keys
          if (String(b.event) === 'outbound_entry' && b.race && byKey.has(String(b.race))) bump('outbound', String(b.race));
          // per-event counts for entry forms and list adds (§8.1):
          // b.race carries the entry-form key (or a real race key)
          if ((String(b.event) === 'submit_entry' || String(b.event) === 'list_add') && b.race) bump('byRaceEvent', String(b.event) + ':' + String(b.race).slice(0, 80));
        }
      } catch (e) { /* fire-and-forget beacon: ignore bad bodies */ }
      return send(200, { ok: true });
    }
    if (req.method === 'GET' && url.pathname === '/api/races') {
      // No recognised query parameter: the original full-catalogue
      // payload, byte-for-byte (agent layer v2, see raceQueryResponse).
      if (!RACE_QUERY_PARAMS.some(p => url.searchParams.has(p))) return sendCachedJson(racesJsonNow(), RACES_ETAG);
      const qr = raceQueryResponse(url.searchParams);
      if (qr.error) return send(400, qr.error);
      return sendCachedJson(qr.body, qr.etag);
    }
    if (req.method === 'GET' && url.pathname === '/api/races/slim') return sendCachedJson(RACES_SLIM_JSON, RACES_SLIM_ETAG);
    if (req.method === 'GET' && url.pathname.startsWith('/api/race/')) {
      const rp = RACE_JSON_BY_KEY.get(decodeURIComponent(url.pathname.slice('/api/race/'.length)));
      if (!rp) return send(404, { error: 'not found' });
      return sendCachedJson(rp.json, rp.etag);
    }
    if (req.method === 'GET' && url.pathname === '/api/rankings') return sendCachedJson(RANKINGS_JSON, RANKINGS_ETAG);
    if (req.method === 'GET' && url.pathname === '/api/comments') return send(200, handleCommentsGet(url, req));
    if (req.method === 'POST' && url.pathname === '/api/comments') return send(200, handleCommentsPost(await readBody(req), req));
    if (req.method === 'POST' && url.pathname === '/api/comments/useful') return send(200, handleCommentUseful(await readBody(req), req));
    if (req.method === 'POST' && url.pathname === '/api/comments/report') return send(200, handleCommentReport(await readBody(req), req));
    if (req.method === 'GET' && url.pathname === '/api/admin/reports') {
      const admR = handleAdminReports(url, req);
      if (admR === null) return send(403, { error: 'forbidden' });
      return send(200, admR);
    }
    if (req.method === 'GET' && url.pathname === '/api/admin/comments') {
      const adm = handleAdminCommentsList(url);
      if (adm === null) return send(403, { error: 'forbidden' });
      return send(200, adm);
    }
    if (req.method === 'POST' && url.pathname === '/api/admin/comments/hide') {
      const admH = handleAdminCommentHide(await readBody(req), url);
      if (admH === null) return send(403, { error: 'forbidden' });
      return send(200, admH);
    }
    if (req.method === 'POST' && url.pathname === '/api/reminders') return send(200, handleReminderPost(await readBody(req), req));
    if (req.method === 'POST' && url.pathname === '/api/ics/subscribe') return send(200, handleIcsSubscribe(await readBody(req)));
    if (req.method === 'GET' && url.pathname === '/api/ics/my-subscribe') return send(200, handleIcsMySubscribe(req));
    if (req.method === 'POST' && url.pathname === '/api/entry-pack') { const ep = await handleEntryPack(await readBody(req), req); return send(ep.status || 200, ep); }
    if (req.method === 'POST' && url.pathname === '/api/entry-lookup') {
      // Entrant-side status lookup by confirmation code. The token is
      // a 48-char secret, but throttle anyway so the endpoint cannot
      // be used to probe: 12 attempts per IP per 10 minutes.
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
      const nowTs = Date.now();
      const rec = lookupHits.get(ip) || [];
      const fresh = rec.filter(t => nowTs - t < 600000);
      if (fresh.length >= 12) return send(429, { error: reqLangVal === 'en' ? 'Too many lookups — please wait a few minutes.' : '查閱次數過多，請稍等幾分鐘再試。' });
      fresh.push(nowTs); lookupHits.set(ip, fresh);
      const r = entryMod.handleLookup(await readBody(req), reqLangVal === 'en');
      if (r.error) return send(200, { error: r.error });
      bump('event', 'entry_lookup');
      return send(200, r);
    }
    // --- member accounts (all optional; guests are never gated) ---
    if (req.method === 'POST' && url.pathname === '/api/auth/register') {
      const rr = handleRegister(await readBody(req), req);
      if (rr.setCookie) { res.setHeader('Set-Cookie', rr.setCookie); delete rr.setCookie; }
      return send(rr.status || 200, rr);
    }
    if (req.method === 'POST' && url.pathname === '/api/auth/login') {
      const rl = handleLogin(await readBody(req), req);
      if (rl.setCookie) { res.setHeader('Set-Cookie', rl.setCookie); delete rl.setCookie; }
      return send(rl.status || 200, rl);
    }
    if (req.method === 'POST' && url.pathname === '/api/auth/logout') {
      const ro = handleLogout(req);
      if (ro.setCookie) { res.setHeader('Set-Cookie', ro.setCookie); delete ro.setCookie; }
      return send(200, ro);
    }
    if (req.method === 'POST' && url.pathname === '/api/auth/forgot') {
      const rf = await handleForgot(await readBody(req), req);
      return send(rf.status || 200, rf);
    }
    if (req.method === 'POST' && url.pathname === '/api/auth/reset') {
      const rx = handleReset(await readBody(req), req);
      if (rx.setCookie) { res.setHeader('Set-Cookie', rx.setCookie); delete rx.setCookie; }
      return send(rx.status || 200, rx);
    }
    if (req.method === 'GET' && url.pathname === '/api/auth/me') return send(200, handleMe(req));
    if (req.method === 'POST' && url.pathname === '/api/auth/list') {
      const rs = handleListSave(await readBody(req), req);
      return send(rs.status || 200, rs);
    }
    if (req.method === 'POST' && url.pathname === '/api/auth/profile') {
      const rp = handleProfileSave(await readBody(req), req);
      return send(rp.status || 200, rp);
    }
    if (req.method === 'POST' && url.pathname === '/api/auth/name') {
      const rn = handleNameSave(await readBody(req), req);
      return send(rn.status || 200, rn);
    }
    if (req.method === 'GET' && url.pathname === '/api/auth/google') {
      const gs = handleGoogleStart(req, url);
      if (!gs) return send(404, { error: 'not found' });
      res.writeHead(302, { 'Location': gs.location, 'Set-Cookie': gs.cookie });
      return res.end();
    }
    if (req.method === 'GET' && url.pathname === '/api/auth/google/callback') {
      const gc = await handleGoogleCallback(req, url);
      if (!gc) return send(404, { error: 'not found' });
      const gh = { 'Location': gc.location };
      if (gc.cookies) gh['Set-Cookie'] = gc.cookies;
      if (gc.setCookie) gh['Set-Cookie'] = gc.setCookie;
      res.writeHead(302, gh);
      return res.end();
    }
    if (req.method === 'GET' && url.pathname === '/api/reminders/export') {
      const csv = handleRemindersExport(url);
      if (csv === null) return send(403, { error: 'forbidden' });
      return send(200, csv, 'text/csv; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/unsubscribe') {
      const tok = String(url.searchParams.get('t') || '');
      const ix = tok ? remindersStore.signups.findIndex(x => x && x.unsub && x.unsub === tok) : -1;
      const ush = require('./shell');
      const uen = reqLangVal === 'en';
      let uBody;
      if (ix >= 0) {
        const gone = remindersStore.signups[ix];
        remindersStore.signups.splice(ix, 1);
        saveReminders();
        uBody = '<section class="sec"><div class="sec-head"><h2>' + (uen ? 'Reminders stopped' : '已取消提醒') + '</h2><span class="line"></span></div>'
          + '<div class="panel"><p style="font-size:15px">' + (uen
            ? 'You will no longer receive reminders for ' + escHtml(gone.raceName || gone.raceKey) + '. Your other reminder signups, if any, are unchanged.'
            : '你已取消「' + escHtml(gone.raceName || gone.raceKey) + '」的提醒，不會再收到這場賽事的提醒電郵。你的其他提醒登記（如有）不受影響。') + '</p>'
          + '<p style="margin-top:14px"><a class="btn btn-red" href="/races" style="text-decoration:none">' + (uen ? 'Browse races' : '瀏覽賽事') + '</a></p></div></section>';
      } else {
        uBody = '<section class="sec"><div class="sec-head"><h2>' + (uen ? 'Link not recognised' : '連結無法識別') + '</h2><span class="line"></span></div>'
          + '<div class="panel"><p style="font-size:15px">' + (uen
            ? 'This unsubscribe link is not valid — the reminders may already have been stopped. If you keep receiving reminders, reply to any of them and we will sort it out.'
            : '這條取消連結無效 — 提醒可能已經取消。如你仍然收到提醒電郵，回覆任何一封告訴我們，我們會處理。') + '</p>'
          + '<p style="margin-top:14px"><a class="btn btn-red" href="/races" style="text-decoration:none">' + (uen ? 'Browse races' : '瀏覽賽事') + '</a></p></div></section>';
      }
      return send(200, ush.page({ title: uen ? 'ALLEZ — Unsubscribe' : 'ALLEZ — 取消提醒', page: 'static', active: '', lang: reqLangVal, body: uBody }), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/api/admin/members') {
      const admM = handleAdminMembers(url, req);
      if (admM === null) return send(403, { error: 'forbidden' });
      return send(200, admM);
    }
    if (req.method === 'GET' && url.pathname === '/admin/members') {
      return send(200, adminMembersPage(), 'text/html; charset=utf-8');
    }
    if (req.method === 'POST' && url.pathname === '/api/chat') return send(200, await handleChat(await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/api/match') return send(200, await handleMatch(await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/api/recommend') return send(200, await handleRecommend(await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/api/assistant') return send(200, await handleAssistant(await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/api/compare') return send(200, await handleCompare(await readBody(req)));
    if (req.method === 'POST' && url.pathname === '/api/checklist') return send(200, await handleChecklist(await readBody(req)));
    // PNG share cards (ogimages.js): social platforms do not render SVG
    // og:images. Per-race cards exist for the core 80 plus every race
    // still enterable at generation time; other races fall back to the
    // generic card. The SVG routes below stay for old links.
    if (req.method === 'GET' && (url.pathname === '/og.png' || url.pathname === '/og-en.png' || url.pathname === '/og/hakone.png')) {
      const b64 = url.pathname === '/og.png' ? OGIMAGES.generic : (url.pathname === '/og-en.png' ? OGIMAGES.genericEn : OGIMAGES.hakone);
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' });
      return res.end(Buffer.from(b64, 'base64'));
    }
    if (req.method === 'GET' && url.pathname.startsWith('/og/race/') && url.pathname.endsWith('.png')) {
      const ogKey = decodeURIComponent(url.pathname.slice('/og/race/'.length).replace(/\.png$/, ''));
      res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800' });
      return res.end(Buffer.from(OGIMAGES.races[ogKey] || OGIMAGES.generic, 'base64'));
    }
    if (req.method === 'GET' && url.pathname === '/og.svg') return send(200, ogSvg(null), 'image/svg+xml; charset=utf-8');
    if (req.method === 'GET' && url.pathname.startsWith('/og/race/')) {
      const r0 = publicByKey.get(decodeURIComponent(url.pathname.slice('/og/race/'.length).replace(/\.svg$/, '')));
      if (!r0) return send(404, { error: 'not found' });
      return send(200, ogSvg(r0), 'image/svg+xml; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname.startsWith('/race/')) {
      const raceKey = decodeURIComponent(url.pathname.slice('/race/'.length));
      const r1 = publicByKey.get(raceKey);
      if (!r1) {
        // Shelved-sport race (see VISIBLE_SPORTS): a branded notice with
        // a 404 — never a silent redirect home. The entry stays in
        // races.json untouched.
        if (byKey.has(raceKey)) return send(404, shelvedPage(reqLangVal), 'text/html; charset=utf-8');
        return send(404, errorPage(reqLangVal, 404), 'text/html; charset=utf-8');
      }
      bumpPage(req);
      return send(200, raceLanding(r1, reqLangVal), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/api/deadlines.ics') {
      const subToken = String(url.searchParams.get('sub') || '').trim();
      let subRec = null;
      if (subToken) {
        subRec = icsTokensStore.tokens[subToken] || null;
        if (!subRec) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Subscription not found'); }
      }
      const keysParam = subRec ? resolveSubKeys(subRec) : String(url.searchParams.get('keys') || '').split(',').map(s => s.trim()).filter(Boolean);
      const targets = keysParam.length ? keysParam.map(k => publicByKey.get(k)).filter(Boolean) : PUBLIC_RACES;
      const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      const dstr = d => d.replace(/-/g, '');
      const nextDay = d => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + 1); return x.toISOString().slice(0, 10); };
      const evs = [];
      const season = subRec ? true : String(url.searchParams.get('season') || '') === '1';
      // Hong Kong date, not the host's UTC date (wave 9): Render runs
      // on UTC, so a UTC "today" lagged the reader's date by a day in
      // the morning hours and past/future stage filtering skewed.
      const todayIso = hkTodayStr();
      const pushEv = (r, suffix, date, label, alarmText) => {
        const nm = r.nameZh || r.nameEn || '';
        const ev = ['BEGIN:VEVENT', 'UID:' + r.sourceKey + '-' + suffix + '@allez', 'DTSTAMP:' + stamp,
          'DTSTART;VALUE=DATE:' + dstr(date), 'DTEND;VALUE=DATE:' + dstr(nextDay(date)),
          'SUMMARY:' + icsEsc(nm + '（' + label + '）')];
        if (alarmText) {
          ev.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(nm + ' 7 日後' + alarmText), 'TRIGGER:-P7D', 'END:VALARM',
            'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(nm + ' 明日' + alarmText), 'TRIGGER:-P1D', 'END:VALARM');
        }
        ev.push('END:VEVENT');
        evs.push(ev.join('\r\n'));
      };
      targets.forEach(r => {
        if (season) {
          // Personal season calendar: every verified key date of the race,
          // past stages skipped. Default (non-season) output is unchanged.
          const openD = entryOpenDateSrv(r);
          if (openD && openD >= todayIso) pushEv(r, 'open', openD, entryWindowSrv(r) ? '下一輪開報' : '開報', '開報');
          if (r.ballotCloseDate && r.ballotCloseDate >= todayIso) pushEv(r, 'ballotclose', r.ballotCloseDate, '抽籤截止', '抽籤截止');
          if (r.ballotResultDate && r.ballotResultDate >= todayIso) pushEv(r, 'results', r.ballotResultDate, '公布結果', '公布結果');
          if (r.payDeadline && r.payDeadline >= todayIso) pushEv(r, 'payment', r.payDeadline, '繳費期限', '繳費期限');
          if (!entryWindowSrv(r) && r.entryDeadline && entryPhaseSrv(r) !== 'closed' && r.entryDeadline >= todayIso && r.entryDeadline !== r.ballotCloseDate) pushEv(r, 'deadline', r.entryDeadline, '報名截止', '截止');
          if (r.startDate && r.startDate >= todayIso) pushEv(r, 'raceday', r.startDate, '比賽日', null);
          return;
        }
        // Wave 13: the default calendar must follow the same computed
        // phase as every other surface — filtering on the stored
        // status alone kept a race whose timed deadline had passed
        // (HKAAA, 14:00) in subscribers' calendars all evening.
        if (!r.entryDeadline || entryPhaseSrv(r) === 'closed') return;
        evs.push(['BEGIN:VEVENT', 'UID:' + r.sourceKey + '-deadline@allez', 'DTSTAMP:' + stamp,
          'DTSTART;VALUE=DATE:' + dstr(r.entryDeadline), 'DTEND;VALUE=DATE:' + dstr(nextDay(r.entryDeadline)),
          'SUMMARY:' + icsEsc((r.nameZh || r.nameEn || '') + '（報名截止）'),
          'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc((r.nameZh || r.nameEn || '') + ' 7 日後截止'), 'TRIGGER:-P7D', 'END:VALARM',
          'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc((r.nameZh || r.nameEn || '') + ' 明日截止'), 'TRIGGER:-P1D', 'END:VALARM',
          'END:VEVENT'].join('\r\n'));
      });
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ALLEZ//deadlines//ZH', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + (season ? 'ALLEZ 我的賽季' : 'ALLEZ 報名截止')].concat(evs, ['END:VCALENDAR']).join('\r\n') + '\r\n';
      res.writeHead(200, subRec
        ? { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-cache' }
        : { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': 'attachment; filename="allez-deadlines.ics"' });
      res.end(ics);
      return;
    }
    if (req.method === 'GET' && url.pathname === '/openapi.json') return send(200, OPENAPI_SPEC);
    if (req.method === 'GET' && url.pathname === '/feeds/deadlines.json') {
      const fq = deadlinesFeedQuery(url.searchParams);
      if (fq.error) return send(400, fq.error);
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=600' });
      return res.end(JSON.stringify({ generatedAt: new Date().toISOString(), feed: 'allez-deadlines', count: fq.events.length, totalMatching: fq.totalMatching, filters: fq.filters, deadlines: fq.events.map(deadlineFeedPublic) }));
    }
    if (req.method === 'GET' && url.pathname === '/feeds/deadlines.ics') {
      const fq = deadlinesFeedQuery(url.searchParams);
      if (fq.error) return send(400, fq.error);
      res.writeHead(200, { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
      return res.end(deadlinesFeedIcs(fq));
    }
    if (req.method === 'GET' && url.pathname === '/llms.txt') return send(200, LLMS_TXT, 'text/plain; charset=utf-8');
    if (req.method === 'GET' && url.pathname === '/robots.txt') return send(200, 'User-agent: *\nAllow: /api/races\nAllow: /api/race/\nAllow: /api/stats\nAllow: /openapi.json\nAllow: /feeds/deadlines.json\nAllow: /feeds/deadlines.ics\nAllow: /llms.txt\nDisallow: /api/\nDisallow: /admin\nDisallow: /account\nDisallow: /my\nDisallow: /entry/\nAllow: /\nSitemap: ' + SITE_BASE + '/sitemap.xml\n\n# Agent-readability (updated 2026-12-22): public pages and the public\n# data endpoints are open to ALL agents and crawlers (Allow lines in the\n# * group above); private areas stay closed. Named AI/search agents\n# below are also listed explicitly.\nUser-agent: GPTBot\nUser-agent: ChatGPT-User\nUser-agent: OAI-SearchBot\nUser-agent: ClaudeBot\nUser-agent: Claude-User\nUser-agent: PerplexityBot\nUser-agent: Perplexity-User\nUser-agent: Google-Extended\nUser-agent: CCBot\nUser-agent: Applebot\nUser-agent: Applebot-Extended\nUser-agent: meta-externalagent\nUser-agent: Amazonbot\nUser-agent: Bytespider\nUser-agent: cohere-ai\nUser-agent: Diffbot\nUser-agent: FacebookBot\nUser-agent: Bingbot\nUser-agent: Googlebot\nUser-agent: DuckDuckBot\nUser-agent: YouBot\nUser-agent: MistralAI-User\nAllow: /api/races\nAllow: /api/race/\nAllow: /api/deadlines.ics\nAllow: /api/stats\nAllow: /openapi.json\nAllow: /feeds/deadlines.json\nAllow: /feeds/deadlines.ics\nAllow: /llms.txt\nDisallow: /api/\nDisallow: /admin\nDisallow: /account\nDisallow: /my\nDisallow: /entry/\nAllow: /\n', 'text/plain; charset=utf-8');
    if (req.method === 'GET' && url.pathname === '/sitemap.xml') return send(200, sitemapXml(), 'application/xml; charset=utf-8');
    if (req.method === 'GET' && url.pathname === '/schkm') {
      bumpPage(req);
      return send(200, require('./schkm').build(reqLangVal), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/hakone') {
      bumpPage(req);
      return send(200, require('./hakone').build(reqLangVal), 'text/html; charset=utf-8');
    }
    // Per-team runner-list fragments for /hakone (lazy-loaded on first
    // open of a team's details; the URL carries the language, so the
    // fragment is safe to cache per URL).
    if (req.method === 'GET' && url.pathname === '/api/hakone/team') {
      const frag = require('./hakone').teamFragment(url.searchParams.get('no'), reqLangVal);
      if (frag === null) return send(404, { error: 'team not found' });
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
      return res.end(frag);
    }
    if (req.method === 'GET' && url.pathname === '/og/hakone.svg') {
      return send(200, ogSvg({ nameZh: '第103回箱根駅伝', dateLabel: '2027 年 1 月 2–3 日', venue: '東京大手町 → 箱根蘆之湖', entryDeadline: null }), 'image/svg+xml; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/taipei') {
      bumpPage(req);
      return send(200, require('./taipei').build(reqLangVal), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/column') {
      bumpPage(req);
      return send(200, require('./column').indexFor(reqLangVal), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname.startsWith('/column/')) {
      const art = require('./column').article(decodeURIComponent(url.pathname.slice('/column/'.length)), reqLangVal);
      if (!art) return send(404, { error: 'not found' });
      bumpPage(req);
      return send(200, art, 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/openings') {
      // The openings board folded into the deadlines page (2026-12-17):
      // one page for every entry date — openings below the countdowns.
      res.writeHead(302, { 'Location': '/deadlines#sec-openings' });
      return res.end();
    }
    const PAGES = { '/races': 'races', '/beginner': 'beginner', '/match': 'match', '/deadlines': 'deadlines', '/rankings': 'rankings', '/my': 'my', '/calendar': 'calendar' };
    if (req.method === 'GET' && PAGES[url.pathname]) {
      bumpPage(req);
      return send(200, require('./pages').build(PAGES[url.pathname], reqLangVal), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/leagues') {
      // Ball-sports leagues are shelved (2026-12-16, Lau): the page is
      // offline for now; leagues.js and its data stay in the repo so the
      // section can return later. All league links were removed from
      // navigation, the tab bar and the home page in the same change.
      res.writeHead(302, { 'Location': '/' });
      return res.end();
    }
    if (req.method === 'GET' && url.pathname === '/packages') {
      bumpPage(req);
      return send(200, require('./packages').build(reqLangVal), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/account') {
      bumpPage(req);
      return send(200, require('./account').build(reqLangVal, url.searchParams.get('next')), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && (url.pathname === '/about' || url.pathname === '/privacy' || url.pathname === '/terms')) {
      bumpPage(req);
      return send(200, require('./static').build(url.pathname.slice(1), reqLangVal), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/running-class') {
      bumpPage(req);
      return send(200, require('./runningclass').build(reqLangVal, sessionUser(req)), 'text/html; charset=utf-8');
    }
    // Standard entry form (entry.js): public form page + confirmation
    // page, the submission endpoint (multipart: it takes a real file
    // upload), and the organiser's private delivery page.
    if (req.method === 'GET' && url.pathname.startsWith('/entry/')) {
      const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
      if (parts.length === 2) {
        const html = entryMod.formPage(reqLangVal, parts[1], sessionUser(req));
        if (!html) return send(404, 'Not found', 'text/plain; charset=utf-8');
        bumpPage(req);
        return send(200, html, 'text/html; charset=utf-8');
      }
      if (parts.length === 4 && parts[2] === 'confirmation') {
        const html = entryMod.confirmationPage(reqLangVal, parts[1], parts[3]);
        if (!html) return send(404, 'Not found', 'text/plain; charset=utf-8');
        return send(200, html, 'text/html; charset=utf-8');
      }
      return send(404, 'Not found', 'text/plain; charset=utf-8');
    }
    if (req.method === 'POST' && url.pathname.startsWith('/api/entry/')) {
      const key = decodeURIComponent(url.pathname.slice('/api/entry/'.length));
      try {
        const parsed = await entryMod.readMultipart(req, 4000000);
        const r = entryMod.handleSubmit(key, parsed, req);
        if (r.error) return send(r.status || 400, { error: r.error });
        return send(200, r);
      } catch (e) {
        return send(400, { error: isEn(req) ? 'That submission could not be read — please try again.' : '提交未能讀取，請再試。' });
      }
    }
    if (url.pathname.startsWith('/organiser/')) {
      const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
      const tok = parts[1] || '';
      if (req.method === 'GET' && parts.length === 2) {
        const html = entryMod.organiserPage(reqLangVal, tok);
        if (!html) return send(404, 'Not found', 'text/plain; charset=utf-8');
        return send(200, html, 'text/html; charset=utf-8');
      }
      if (req.method === 'GET' && parts.length === 3 && parts[2] === 'csv') {
        const csv = entryMod.organiserCsv(tok);
        if (!csv) return send(404, 'Not found', 'text/plain; charset=utf-8');
        res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="' + csv.filename + '"' });
        return res.end(csv.body);
      }
      if (req.method === 'GET' && parts.length === 4 && parts[2] === 'file') {
        const f = entryMod.organiserFile(tok, parts[3]);
        if (!f) return send(404, 'Not found', 'text/plain; charset=utf-8');
        res.writeHead(200, { 'Content-Type': f.mime, 'Content-Disposition': 'attachment; filename*=UTF-8\'\'' + encodeURIComponent(f.filename) });
        return res.end(f.data);
      }
      if (req.method === 'POST' && parts.length === 3 && (parts[2] === 'ack' || parts[2] === 'hold')) {
        const b = await readBody(req).catch(() => null);
        const r = parts[2] === 'ack' ? entryMod.organiserAck(tok, b) : entryMod.organiserHold(tok, b);
        if (!r) return send(404, { error: 'not found' });
        if (r.error) return send(400, { error: r.error });
        return send(200, r);
      }
      return send(404, 'Not found', 'text/plain; charset=utf-8');
    }
    // Entry-form admin: config CRUD + organiser link generate/revoke,
    // guarded by ADMIN_TOKEN like the other admin endpoints.
    if (url.pathname.startsWith('/api/admin/entry/')) {
      const b = await readBody(req).catch(() => null);
      const tok = (b && b.token) || url.searchParams.get('token');
      if (!ADMIN_TOKEN || tok !== ADMIN_TOKEN) return send(403, { error: 'forbidden' });
      const action = url.pathname.slice('/api/admin/entry/'.length);
      if (req.method === 'GET' && action === 'configs') return send(200, { ok: true, configs: entryMod.adminConfigs() });
      if (req.method === 'POST' && action === 'configs') { const r = entryMod.adminSaveConfig(b); return r.error ? send(400, r) : send(200, r); }
      if (req.method === 'POST' && action === 'token') { const r = entryMod.adminToken(b); return r.error ? send(400, r) : send(200, r); }
      if (req.method === 'POST' && action === 'revoke') { const r = entryMod.adminRevoke(b); return r.error ? send(400, r) : send(200, r); }
      if (req.method === 'POST' && action === 'delete') { const r = entryMod.adminDelete(b); return r.error ? send(400, r) : send(200, r); }
      return send(404, { error: 'not found' });
    }
    if (req.method === 'GET' && url.pathname === '/partners') {
      bumpPage(req);
      return send(200, require('./partners').build(reqLangVal), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname === '/trust') {
      bumpPage(req);
      return send(200, require('./trust').build(reqLangVal), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && url.pathname.startsWith('/img/')) {
      // Running-class photos: serve the on-disk file when one exists,
      // else the embedded copy in rcimages.js (the GitHub push path for
      // this package is text-only, so the binaries cannot travel as
      // files — see the header of rcimages.js).
      const imgKey = decodeURIComponent(url.pathname.slice('/img/'.length));
      const imgFile = path.join(PUBLIC_DIR, 'img', imgKey);
      if (imgFile.startsWith(PUBLIC_DIR) && fs.existsSync(imgFile) && fs.statSync(imgFile).isFile()) {
        return send(200, fs.readFileSync(imgFile), MIME[path.extname(imgFile)] || 'application/octet-stream');
      }
      const imgB64 = require('./rcimages')[imgKey];
      if (imgB64) return send(200, Buffer.from(imgB64, 'base64'), 'image/jpeg');
    }
    if (req.method === 'GET') {
      if (url.pathname === '/' || url.pathname === '/index.html') {
        bumpPage(req);
        return send(200, require('./pages').build('hub', reqLangVal), 'text/html; charset=utf-8');
      }
      const rel = url.pathname.replace(/^\/+/, '');
      const file = path.join(PUBLIC_DIR, rel);
      if (file.startsWith(PUBLIC_DIR) && fs.existsSync(file) && fs.statSync(file).isFile()) {
        return send(200, fs.readFileSync(file), MIME[path.extname(file)] || 'application/octet-stream');
      }
    }
    if (req.method === 'GET' && !url.pathname.startsWith('/api/')) return send(404, errorPage(reqLangVal, 404), 'text/html; charset=utf-8');
    return send(404, { error: 'not found' });
  } catch (e) {
    console.error('request error:', e && e.stack || e);
    if (req.method === 'GET' && !String(req.url || '').startsWith('/api/')) return send(500, errorPage(reqLangVal, 500), 'text/html; charset=utf-8');
    return send(500, { error: String(e.message || e) });
  }
});

// A stray async error must not take the whole site down with it: log it
// and keep serving. (Render shows a bare 502 while the process restarts,
// which reads to a visitor as a broken product.)
process.on('uncaughtException', (e) => { console.error('uncaughtException:', e && e.stack || e); });
process.on('unhandledRejection', (e) => { console.error('unhandledRejection:', e && e.stack || e); });

startMailScheduler();
server.listen(PORT, () => console.log('ALLEZ server on :' + PORT + ' (key ' + (API_KEY ? 'set' : 'NOT set') + ', races ' + RACES.length + ')'));
