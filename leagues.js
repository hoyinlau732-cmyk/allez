// ALLEZ leagues — team-sport league entry information (basketball,
// football, handball). Same model as the race catalogue: entries live in
// races.json, detail pages are the shared /race/<key> pages (deadline
// chips, entry guide, reminder signup, comments all reuse that stack);
// this module is only the per-sport index.
const shell = require('./shell');
const fs = require('fs');
const path = require('path');

let LEAGUES = [];
try {
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'races.json'), 'utf8'));
  LEAGUES = (d.races || []).filter(function (r) { return ['basketball', 'football', 'handball'].indexOf(r.sport) >= 0; });
} catch (e) { LEAGUES = []; }

const SPORTS = [
  { k: 'basketball', zh: '籃球', en: 'Basketball' },
  { k: 'football', zh: '足球', en: 'Football' },
  { k: 'handball', zh: '手球', en: 'Handball' }
];

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function hkToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
function daysTo(d) {
  if (!d) return null;
  const t = new Date(d + 'T23:59:59+08:00');
  if (isNaN(t)) return null;
  return Math.ceil((t - new Date()) / 86400000);
}

function statusTxt(r, en) {
  if (r.entryStatus === 'open') return en ? 'Entries open' : '接受報名中';
  if (r.entryStatus === 'closed') return en ? 'Entries closed' : '已截止';
  return en ? 'Details to be confirmed' : '詳情待確認';
}
function deadlineTxt(r, en) {
  if (!r.entryDeadline) return en ? 'Entry deadline: to be confirmed' : '報名截止：待確認';
  const d = daysTo(r.entryDeadline);
  if (r.entryStatus === 'closed' || (d !== null && d < 0)) return (en ? 'Entries closed · ' : '已截止 · ') + r.entryDeadline;
  if (d !== null) return (en ? 'Entry deadline ' : '報名截止 ') + r.entryDeadline + (en ? ' (' + d + ' days left)' : '（仲有 ' + d + ' 日）');
  return (en ? 'Entry deadline ' : '報名截止 ') + r.entryDeadline;
}

function card(r, en) {
  const name = en ? (r.nameEn || r.nameZh || '') : (r.nameZh || r.nameEn || '');
  const fee = r.feeNote ? (en ? 'Fee: ' : '費用：') + esc(r.feeNote) : (en ? 'Fee: to be confirmed' : '費用：待確認');
  const meta = [r.dateLabel || '', r.venue || '', r.organiser || ''].filter(Boolean).map(esc).join(' · ');
  return '<div class="panel" style="margin:0">'
    + '<div style="font-weight:900;font-size:16.5px">' + esc(name) + '</div>'
    + (meta ? '<div style="color:var(--dim);font-size:13px;margin-top:3px">' + meta + '</div>' : '')
    + '<div style="font-size:13.5px;margin-top:8px">' + fee + '</div>'
    + '<div style="font-size:13.5px;margin-top:2px">' + esc(deadlineTxt(r, en)) + '</div>'
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center">'
    + '<span class="badge ' + (r.entryStatus === 'open' ? 'b-open' : (r.entryStatus === 'closed' ? 'b-closed' : 'b-tbc')) + '">' + statusTxt(r, en) + '</span>'
    + '<a class="btn btn-red" href="/race/' + encodeURIComponent(r.sourceKey) + '" style="text-decoration:none">' + (en ? 'Entry details →' : '報名詳情 →') + '</a>'
    + (r.sourceUrl ? '<a class="btn btn-line" href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" style="text-decoration:none">' + (en ? 'Official site ↗' : '官方網站 ↗') + '</a>' : '')
    + '</div></div>';
}

function sortEntries(list) {
  return list.slice().sort(function (a, b) {
    const ao = a.entryStatus === 'open' ? 0 : (a.entryStatus === 'closed' ? 2 : 1);
    const bo = b.entryStatus === 'open' ? 0 : (b.entryStatus === 'closed' ? 2 : 1);
    if (ao !== bo) return ao - bo;
    const ad = a.entryDeadline || '9999', bd = b.entryDeadline || '9999';
    if (ad !== bd) return ad < bd ? -1 : 1;
    return String(a.nameZh || '').localeCompare(String(b.nameZh || ''));
  });
}

function build(lang, sport) {
  const en = lang === 'en';
  const active = SPORTS.filter(function (s) { return !sport || s.k === sport; });
  const chips = '<div class="chips" style="margin-top:2px">'
    + '<a class="chip' + (!sport ? ' on' : '') + '" href="/leagues" style="text-decoration:none">' + (en ? 'All leagues' : '全部聯賽') + '</a>'
    + SPORTS.map(function (s) { return '<a class="chip' + (sport === s.k ? ' on' : '') + '" href="/leagues?sport=' + s.k + '" style="text-decoration:none">' + (en ? s.en : s.zh) + '</a>'; }).join('')
    + '</div>';
  let body = '<section class="sec" style="margin-top:26px"><div class="sec-head"><h2>' + (en ? 'Team-sport leagues' : '球類聯賽') + '</h2><span class="line"></span></div>'
    + '<p class="sec-sub">' + (en
      ? 'Entry information for Hong Kong basketball, football and handball leagues — deadlines, fees and how to enter. Anything not yet verified is marked as to be confirmed.'
      : '香港籃球、足球、手球聯賽嘅報名資訊：截止日期、費用、點樣報名。未核實到嘅欄位會標明待確認。') + '</p>'
    + '<div class="rk-attr">' + (en
      ? '<strong>Unofficial information page:</strong> This page is compiled by ALLEZ and is not affiliated with the leagues\' organisers, the event sponsors or any official body, and is not endorsed by them. The league names are used only to identify the leagues; information comes from official announcements, rewritten in our own words — for dates, fees and eligibility, the organiser\'s latest announcement prevails.'
      : '<strong>非官方資訊頁：</strong>呢一頁係 ALLEZ 自行整理嘅資訊頁，同各聯賽嘅主辦單位、賽事贊助商同任何官方機構都冇關係，亦唔代表得到佢哋認可。聯賽名稱只用嚟講明係邊一項聯賽；資料嚟自官方公布，我哋用自己嘅文字重新整理 — 日期、費用同資格要求，一律以官方最新公布為準。') + '</div>'
    + chips
    + '<p style="font-size:13.5px;color:var(--dim);margin-top:10px">' + (en
      ? 'League entry deadlines also appear on the <a href="/calendar" style="color:var(--accent);font-weight:700">calendar</a> — pick the sport to see them.'
      : '聯賽報名截止日期亦會顯示喺<a href="/calendar" style="color:var(--accent);font-weight:700">日曆</a>，揀返運動就見到。') + '</p></section>';
  active.forEach(function (s) {
    const list = sortEntries(LEAGUES.filter(function (r) { return r.sport === s.k; }));
    body += '<section class="sec"><div class="sec-head"><h2>' + (en ? s.en + ' leagues' : s.zh + '聯賽') + '</h2><span class="line"></span></div>'
      + (list.length
        ? '<div class="grid">' + list.map(function (r) { return card(r, en); }).join('') + '</div>'
        : '<p style="color:var(--dim);font-size:13.5px">' + (en ? 'No verified leagues yet.' : '暫時未有已核實嘅聯賽。') + '</p>')
      + '</section>';
  });
  const titleSport = sport ? (SPORTS.filter(function (s) { return s.k === sport; })[0] || null) : null;
  const title = en
    ? 'ALLEZ — ' + (titleSport ? titleSport.en + ' leagues' : 'Team-sport leagues')
    : 'ALLEZ — ' + (titleSport ? titleSport.zh + '聯賽' : '球類聯賽');
  return shell.page({ title: title, page: 'leagues', active: 'leagues', lang: en ? 'en' : 'zh', body: body });
}

exports.build = build;
