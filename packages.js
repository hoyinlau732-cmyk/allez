// ALLEZ packages — overseas race travel packages (entry + hotel) sold by
// the licensed travel agency Holication. The packages live in races.json
// as a travelPackage field on each race; the full block (with the booking
// link) renders on the race's own /race/<key> page via packageSection in
// server.js. This module is only the index of all package races.
// Wording rule: the entry claim is Holication's, not ALLEZ's — copy
// attributes the packages to Holication, and no price is ever shown
// (Holication's own pages disagree on prices; prices live there).
const shell = require('./shell');
const fs = require('fs');
const path = require('path');

let PKGS = [];
try {
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'races.json'), 'utf8'));
  PKGS = (d.races || []).filter(function (r) { return r.travelPackage && r.travelPackage.url; });
} catch (e) { PKGS = []; }

// City-level location labels (from the race names / verified package
// pages); the catalogue itself carries no venue for most of these.
const LOC = {
  'sydney-marathon-2027': ['悉尼，澳洲', 'Sydney, Australia'],
  'gold-coast-marathon-2027': ['黃金海岸，澳洲', 'Gold Coast, Australia'],
  'daegu-marathon-2027': ['大邱，韓國', 'Daegu, South Korea'],
  'nagoya-womens-marathon-2027': ['名古屋，日本', 'Nagoya, Japan'],
  'sapporo-marathon-2027': ['札幌，日本', 'Sapporo, Japan'],
  'tottori-marathon-2027': ['鳥取，日本', 'Tottori, Japan'],
  'gaomei-wetland-marathon-2027': ['台中，台灣', 'Taichung, Taiwan'],
  'gifu-seiryu-half-marathon-2027': ['岐阜，日本', 'Gifu, Japan'],
  'huangyaguan-great-wall-marathon-2027': ['天津黃崖關，中國', 'Huangyaguan, Tianjin, China'],
  'taipei-marathon-2026': ['台北，台灣', 'Taipei, Taiwan'],
  'kaohsiung-marathon-2027': ['高雄，台灣', 'Kaohsiung, Taiwan'],
  'sc-taipei-charity-marathon-2027': ['台北，台灣', 'Taipei, Taiwan'],
  'osaka-marathon-2027': ['大阪，日本', 'Osaka, Japan'],
  'shizuoka-marathon-2027': ['靜岡，日本', 'Shizuoka, Japan'],
  'seoul-marathon-2027': ['首爾，韓國', 'Seoul, South Korea'],
  'sendai-half-2027': ['仙台，日本', 'Sendai, Japan']
};
// Distances covered by each package (verified package pages).
const DIST = {
  'sydney-marathon-2027': ['全程馬拉松', 'Marathon'],
  'gold-coast-marathon-2027': ['全程馬拉松／半程馬拉松／10K', 'Marathon / half marathon / 10K'],
  'daegu-marathon-2027': ['全程馬拉松／10K／5K', 'Marathon / 10K / 5K'],
  'nagoya-womens-marathon-2027': ['全程馬拉松', 'Marathon'],
  'sapporo-marathon-2027': ['半程馬拉松／10K', 'Half marathon / 10K'],
  'tottori-marathon-2027': ['全程馬拉松', 'Marathon'],
  'gaomei-wetland-marathon-2027': ['全程馬拉松／半程馬拉松／10K', 'Marathon / half marathon / 10K'],
  'gifu-seiryu-half-marathon-2027': ['半程馬拉松', 'Half marathon'],
  'huangyaguan-great-wall-marathon-2027': ['全程馬拉松／半程馬拉松／8.5K', 'Marathon / half marathon / 8.5K'],
  'taipei-marathon-2026': ['全程馬拉松／半程馬拉松', 'Marathon / half marathon'],
  'kaohsiung-marathon-2027': ['全程馬拉松／半程馬拉松', 'Marathon / half marathon'],
  'sc-taipei-charity-marathon-2027': ['全程馬拉松／半程馬拉松／12K／3K', 'Marathon / half marathon / 12K / 3K'],
  'osaka-marathon-2027': ['全程馬拉松', 'Marathon'],
  'shizuoka-marathon-2027': ['全程馬拉松', 'Marathon'],
  'seoul-marathon-2027': ['全程馬拉松／10K', 'Marathon / 10K'],
  'sendai-half-2027': ['半程馬拉松', 'Half marathon']
};

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

const PKG_WD_ZH = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
const PKG_MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PKG_WD_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function fmtPkgDate(iso, en) {
  const p = String(iso).slice(0, 10).split('-');
  if (p.length < 3) return iso;
  const wd = new Date(iso + 'T12:00:00').getDay();
  return en
    ? Number(p[2]) + ' ' + PKG_MON_EN[Number(p[1]) - 1] + ' ' + p[0] + ' (' + PKG_WD_EN[wd] + ')'
    : p[0] + ' 年 ' + Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日（' + PKG_WD_ZH[wd] + '）';
}
function dateTxt(r, en) {
  if (!r.startDate) return en ? 'Date to be confirmed' : '日期待確認';
  let t = fmtPkgDate(r.startDate, en);
  if (r.endDate && r.endDate !== r.startDate) t += ' – ' + fmtPkgDate(r.endDate, en);
  return t;
}

function pad2(n) { return String(n).padStart(2, '0'); }
// Review bridge R9 (2026-12-20): a package can be listed while the
// race's own entry has not opened yet (Daegu: the next entry window
// is in the future). The card must say so, with the window, instead
// of presenting the race exactly like an open one.
function notOpenHtml(r, en) {
  const stages = Array.isArray(r.stages) ? r.stages : [];
  for (let i = 0; i < stages.length; i++) {
    const s = stages[i];
    if (s && s.kind === 'entry-window' && s.openInstant && s.closeInstant) {
      const o = new Date(s.openInstant), c = new Date(s.closeInstant);
      if (!isNaN(o) && !isNaN(c) && Date.now() < o.getTime()) {
        const off = (s.openInstant.match(/([+-]\d{2}):(\d{2})$/) || []);
        const offMin = off.length ? (Number(off[1]) * 60 + Math.sign(Number(off[1])) * Number(off[2])) : 0;
        const loc = new Date(o.getTime() + offMin * 60000);
        const locC = new Date(c.getTime() + offMin * 60000);
        const hk = new Date(o.getTime() + 8 * 3600000);
        const hkC = new Date(c.getTime() + 8 * 3600000);
        const lbl = en ? (s.labelEn || s.labelZh || '') : (s.labelZh || '');
        const tz = en ? (s.tzLabelEn || '') : (s.tzLabelZh || '');
        const win = (en ? 'Next window: ' : '下一輪：') + (lbl ? lbl + ' ' : '')
          + (en ? (loc.getUTCMonth() + 1) + '/' + loc.getUTCDate() : (loc.getUTCMonth() + 1) + '月' + loc.getUTCDate() + '日')
          + ' ' + pad2(loc.getUTCHours()) + ':' + pad2(loc.getUTCMinutes()) + '–' + pad2(locC.getUTCHours()) + ':' + pad2(locC.getUTCMinutes())
          + (tz ? ' ' + tz : '')
          + (en ? ' (Hong Kong ' : '（香港 ') + pad2(hk.getUTCHours()) + ':' + pad2(hk.getUTCMinutes()) + '–' + pad2(hkC.getUTCHours()) + ':' + pad2(hkC.getUTCMinutes()) + (en ? ')' : '）');
        return '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="badge b-tbc">' + (en ? 'Entry not yet open' : '尚未開報') + '</span><span style="font-size:13px;color:var(--dim)">' + esc(win) + '</span></div>';
      }
    }
  }
  if (r.entryOpenDate && r.entryStatus !== 'open') {
    const today = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
    if (r.entryOpenDate > today) {
      return '<div style="margin-top:8px"><span class="badge b-tbc">' + (en ? 'Entry not yet open' : '尚未開報') + '</span></div>';
    }
  }
  return '';
}

// Design build (proposal item 11, Lau 2026-12-21): every package
// card carries the race's own entry status plus its next key date
// (Hong Kong time where the organiser's time is stored), so a
// runner can judge urgency on this page. Status comes from the
// stored record's dates first (a stored "open" whose deadline has
// passed reads closed), never from the package's availability —
// and no price is ever added here.
function pkgStatusHtml(r, en, notOpen) {
  const today = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
  let status;
  if (r.startDate && r.startDate < today) status = en ? 'Race finished' : '已完賽';
  else if (notOpen) status = en ? 'Entry not yet open' : '尚未開報';
  else if (r.entryStatus === 'open' && r.entryDeadline && r.entryDeadline < today) status = en ? 'Entries closed' : '報名已截止';
  else if (r.entryStatus === 'open') status = en ? 'Entries open' : '接受報名中';
  else if (r.entryStatus === 'partial') status = en ? 'Some categories open' : '部分組別接受報名';
  else if (r.entryStatus === 'closed') status = en ? 'Entries closed' : '報名已截止';
  else status = r.tbcKind === 'unannounced' ? (en ? 'Not yet announced' : '官方未公布') : (en ? 'To be confirmed' : '待核實');
  let next = '';
  if (!notOpen && !(r.startDate && r.startDate < today)) {
    const cands = [];
    const push = function (date, zh, enLbl, timeHkt) { if (date && date >= today) cands.push({ date: date, zh: zh, en: enLbl, timeHkt: timeHkt }); };
    push(r.ballotOpenDate, '抽籤開始', 'Ballot opens');
    push(r.entryOpenDate, '開報', 'Entries open');
    push(r.ballotCloseDate, '抽籤截止', 'Ballot closes', r.ballotCloseTimeHkt);
    push(r.entryDeadline, '截止', 'Entries close', r.deadlineTimeHkt);
    push(r.ballotResultDate, '抽籤結果', 'Ballot results');
    cands.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    if (cands.length) {
      const c = cands[0];
      next = ' · ' + (en ? c.en : c.zh) + ' ' + fmtPkgDate(c.date, en)
        + (c.timeHkt ? (en ? ' (Hong Kong ' + c.timeHkt + ')' : '（香港時間 ' + c.timeHkt + '）') : '');
    }
  }
  return '<div style="font-size:13.5px;margin-top:8px"><span style="font-weight:700">' + (en ? 'Entry status: ' : '報名狀態：') + '</span>' + esc(status + next)
    + ' <a href="/race/' + encodeURIComponent(r.sourceKey) + '" style="color:var(--accent);font-weight:700">' + (en ? 'Details →' : '詳情 →') + '</a></div>';
}

// Review bridge R296 (2027-01-01): the card's booking button must
// agree with the card's own entry-status line (pkgStatusHtml above).
// A race that has finished, or whose entries have closed on the
// stored record, keeps its card for reference but renders the
// Holication button disabled — the race page's package section
// follows the same rule via entryPhaseSrv (server.js).
function pkgEntriesClosed(r) {
  const today = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
  if (r.startDate && r.startDate < today) return true;
  if (r.entryStatus === 'closed' || r.entryStatus === 'soldout') return true;
  if (r.entryStatus === 'open' && r.entryDeadline && r.entryDeadline < today) return true;
  return false;
}

function card(r, en) {
  const tp = r.travelPackage;
  const name = en ? (r.nameEn || r.nameZh || '') : (r.nameZh || r.nameEn || '');
  const loc = LOC[r.sourceKey] ? LOC[r.sourceKey][en ? 1 : 0] : '';
  const dist = DIST[r.sourceKey] ? DIST[r.sourceKey][en ? 1 : 0] : '';
  const contents = en ? (tp.contentsEn || '') : (tp.contentsZh || '');
  const meta = [dateTxt(r, en), loc].filter(Boolean).map(esc).join(' · ');
  return '<div class="panel" id="pkg-' + esc(r.sourceKey) + '" style="margin:0;scroll-margin-top:90px">'
    + '<div style="font-weight:900;font-size:16.5px">' + esc(name) + '</div>'
    + (meta ? '<div style="color:var(--dim);font-size:13px;margin-top:3px">' + meta + '</div>' : '')
    + notOpenHtml(r, en)
    + pkgStatusHtml(r, en, !!notOpenHtml(r, en))
    + (dist ? '<div style="font-size:13.5px;margin-top:8px">' + (en ? 'Distances: ' : '距離：') + esc(dist) + '</div>' : '')
    + (contents ? '<div style="font-size:13.5px;margin-top:2px">' + (en ? 'Package: ' : '套票：') + esc(contents) + '</div>' : '')
    + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center">'
    + (tp.soldOut ? '<span class="badge b-closed">' + (en ? 'Sold out' : '售罄') + '</span>' : '')
    + '<a class="btn btn-red" href="/race/' + encodeURIComponent(r.sourceKey) + '" style="text-decoration:none">' + (en ? 'Race & package details →' : '賽事同套票詳情 →') + '</a>'
    + (tp.soldOut
      ? '<span class="btn btn-line" aria-disabled="true" style="opacity:.5;pointer-events:none">' + (en ? 'Sold out — Holication' : '已售罄 — Holication') + '</span>'
      : pkgEntriesClosed(r)
      ? '<span class="btn btn-line" aria-disabled="true" style="opacity:.5;pointer-events:none">' + (en ? 'Entries closed — Holication' : '報名已截止 — Holication') + '</span>'
      : '<a class="btn btn-line" href="' + esc(tp.url) + '" target="_blank" rel="noopener" style="text-decoration:none">' + (en ? 'Entry package — Holication ↗' : '報名套票 — Holication ↗') + '</a>')
    + '</div></div>';
}

function build(lang) {
  const en = lang === 'en';
  const list = PKGS.slice().sort(function (a, b) {
    const aso = a.travelPackage && a.travelPackage.soldOut ? 1 : 0;
    const bso = b.travelPackage && b.travelPackage.soldOut ? 1 : 0;
    if (aso !== bso) return aso - bso;
    const ad = a.startDate || '9999', bd = b.startDate || '9999';
    if (ad !== bd) return ad < bd ? -1 : 1;
    return String(a.sourceKey).localeCompare(String(b.sourceKey));
  });
  const body = '<section class="sec" style="margin-top:26px"><div class="sec-head"><h2>' + (en ? 'Overseas race packages' : '海外賽事套票') + '</h2><span class="line"></span></div>'
    + '<p class="sec-sub">' + (en
      ? 'These races have a package (race entry + hotel) from Holication, a licensed travel agency — details and the booking link are on each race page.'
      : '以下賽事有持牌旅行社 Holication 的套票（參賽名額＋酒店），詳情與訂購連結在賽事頁。') + '</p>'
    // R108 (Lau 2026-12-20, Doom's version): the seller disclaimer stays
    // word-for-word but renders as a quiet note, not the accent rk-attr
    // callout box, so the package cards lead the page.
    + '<p class="p-note" style="margin:0 0 4px">' + (en
      ? '<strong>About these packages:</strong> The packages are provided and sold by Holication Travel Service Limited, a licensed travel agency (licence no. 354708). ALLEZ only compiles this information — we are not the seller and not Holication\'s agent. Prices, availability and terms are as published by Holication.'
      : '<strong>關於套票：</strong>套票由持牌旅行社 Holication Travel Service Limited（牌照編號 354708）提供及售賣，ALLEZ 只是整理資訊，不是賣家，亦不是 Holication 的代理。價錢、供應與條款，一律以 Holication 公布為準。') + '</p>'
    + '<p class="p-note" style="margin:0 0 14px">' + (en
      ? 'Sportiverse is a cooperation partner of ALLEZ; the race training classes linked from this site are provided by Sportiverse.'
      : 'Sportiverse 為 ALLEZ 的合作夥伴；本站所連結的比賽訓練課程由 Sportiverse 提供。') + '</p>'
    + (function () {
      // Available packages lead; sold-out ones sit collapsed behind a
      // toggle so the page is not a wall of sold-out cards.
      const avail = list.filter(function (r) { return !(r.travelPackage && r.travelPackage.soldOut); });
      const sold = list.filter(function (r) { return r.travelPackage && r.travelPackage.soldOut; });
      let h = '';
      if (avail.length) h += '<div class="grid">' + avail.map(function (r) { return card(r, en); }).join('') + '</div>';
      else if (!sold.length) h += '<p style="color:var(--dim);font-size:13.5px">' + (en ? 'No packages yet.' : '暫時未有套票。') + '</p>';
      if (sold.length) {
        h += '<details style="margin-top:18px"><summary style="cursor:pointer;font-weight:700;font-size:15px;padding:10px 0">' + (en ? 'Sold out (' + sold.length + ')' : '已售罄（' + sold.length + ' 個）') + '</summary>'
          + '<div class="grid" style="margin-top:10px">' + sold.map(function (r) { return card(r, en); }).join('') + '</div></details>';
      }
      return h;
    })()
    + '</section>';
  return shell.page({
    title: en ? 'ALLEZ — Overseas race packages' : 'ALLEZ — 海外賽事套票',
    page: 'packages', active: 'packages', lang: lang, body: body,
    path: '/packages',
    desc: en ? 'Overseas race packages: entry packages and travel arrangements for popular overseas marathons, alongside the entry routes.' : '海外賽事套票：熱門海外馬拉松的參賽套票與行程安排，連同報名途徑一併查看。',
    ogDesc: en ? 'Overseas race packages: entry packages and travel arrangements for popular overseas marathons, alongside the entry routes.' : '海外賽事套票：熱門海外馬拉松的參賽套票與行程安排，連同報名途徑一併查看。'
  });
}

exports.build = build;
