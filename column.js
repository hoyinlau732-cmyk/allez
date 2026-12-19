// ALLEZ — 嘉賓點評專欄, served by server.js at /column and /column/<slug>.
// Entries live in column.json: ALLEZ supplies the race data, an invited
// coach or runner adds their reading of it. Publishing a piece is a
// data-only change — fill in commentary / pullQuote / publishedDate in
// column.json and set status to "published"; no code changes needed.
// Copy rules (Lau, 2026-12-14): short, factual Cantonese; no betting or
// prediction language; never draft words attributed to a guest — the
// commentary fields stay empty until the guest's own text arrives.
const fs = require('fs');
const path = require('path');
const shell = require('./shell');

let DATA = { entries: [] };
try {
  const parsed = JSON.parse(fs.readFileSync(path.join(__dirname, 'column.json'), 'utf8'));
  if (parsed && Array.isArray(parsed.entries)) DATA = parsed;
} catch (e) { /* no data file yet: render the empty state */ }

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

const WD = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
const WD_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function fmtDate(iso, lang) {
  if (!iso) return '';
  const p = String(iso).slice(0, 10).split('-');
  if (p.length < 3) return String(iso);
  if (lang === 'en') {
    const wd = WD_EN[new Date(iso + 'T12:00:00').getDay()];
    return Number(p[2]) + ' ' + MON_EN[Number(p[1]) - 1] + ' ' + Number(p[0]) + ' (' + wd + ')';
  }
  const wd = WD[new Date(iso + 'T12:00:00').getDay()];
  return Number(p[0]) + ' 年 ' + Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日（' + wd + '）';
}

function guestLine(e, lang) {
  const g = e.guest || {};
  if (lang === 'en') {
    const role = g.roleEn ? ' (' + esc(g.roleEn) + ')' : '';
    return 'Guest: ' + esc(g.nameEn || g.name || '') + role;
  }
  const role = g.role ? '（' + esc(g.role) + '）' : '';
  return '嘉賓：' + esc(g.name || '') + role;
}
function raceNameOf(e, lang) { return (lang === 'en' && e.raceNameEn) ? e.raceNameEn : (e.raceName || ''); }

function entryCard(e, lang) {
  const en = lang === 'en';
  if (e.status === 'published') {
    return '<a class="rk-linkcard" href="/column/' + encodeURIComponent(e.slug) + '">'
      + '<span class="t">' + esc(raceNameOf(e, lang)) + (en ? ' — form commentary' : ' 形勢點評') + '</span><br>'
      + '<span style="color:var(--dim);font-size:13.5px">' + guestLine(e, lang) + (e.publishedDate ? ' · ' + fmtDate(e.publishedDate, lang) + (en ? ' published' : ' 刊出') : '') + '</span>'
      + (e.pullQuote ? '<br><span style="font-size:14.5px">「' + esc(e.pullQuote) + '」</span>' : '')
      + '<br><span class="go">' + (en ? 'Commentary →' : '點評 →') + '</span></a>';
  }
  return '<a class="rk-linkcard" href="' + esc(e.dataPage || '/column') + '">'
    + '<span class="t">' + esc(raceNameOf(e, lang)) + (en ? ' — form commentary' : ' 形勢點評') + '</span><br>'
    + '<span style="color:var(--dim);font-size:13.5px">' + guestLine(e, lang) + (e.raceDateLabel ? ' · ' + esc(en && e.raceDateLabelEn ? e.raceDateLabelEn : e.raceDateLabel) : '') + '</span><br>'
    + '<span style="font-size:14.5px">' + (en ? 'Commentary in production — see the data page first; the commentary is published before race day.' : '點評製作中 — 先看數據頁，點評賽前刊出。') + '</span><br>'
    + '<span class="go">' + (en ? 'Data page →' : '數據頁 →') + '</span></a>';
}

function buildIndex(entries, lang) {
  const en = lang === 'en';
  const cards = entries.length
    ? entries.map(e => entryCard(e, lang)).join('')
    : '<p style="color:var(--dim);font-size:14px">' + (en ? 'No articles published yet.' : '目前未有已刊出的文章。') + '</p>';
  const body = `
  <section class="sec" style="margin-top:26px">
    <div class="sec-head"><h2>${en ? 'Column' : '專欄'}</h2><span class="line"></span></div>
    <p class="sec-sub">${en ? 'Coaches and runners write their take on the big international races, from the race data ALLEZ compiles.' : '教練與跑手按 ALLEZ 整理的賽事數據，寫下對國際大賽的看法。'}</p>
    ${en ? '<p class="p-note" style="margin-bottom:12px">Guest commentary is written in Chinese.</p>' : ''}
    ${cards}
  </section>`;
  return shell.page({ title: en ? 'ALLEZ — Column' : 'ALLEZ — 專欄', page: 'column', active: 'column', lang: lang, body, path: '/column', desc: en ? 'ALLEZ Column: guest form commentary and race analysis.' : 'ALLEZ 專欄：嘉賓撰寫的賽事形勢點評與分析。', ogDesc: en ? 'ALLEZ Column: guest form commentary and race analysis.' : 'ALLEZ 專欄：嘉賓撰寫的賽事形勢點評與分析。' });
}

function buildArticle(e, lang) {
  const en = lang === 'en';
  const g = e.guest || {};
  const bylineName = g.link
    ? '<a href="' + esc(g.link) + '" target="_blank" rel="noopener" style="color:var(--ink);font-weight:800">' + esc(g.name || '') + '</a>'
    : '<strong>' + esc(g.name || '') + '</strong>';
  const paras = (e.commentary || []).map(p => '<p style="font-size:var(--fs-3);margin:0 0 14px">' + esc(p) + '</p>').join('');
  const quote = e.pullQuote
    ? '<div class="panel" style="margin-bottom:16px"><p style="font-size:var(--fs-4);font-weight:800;margin:0">「' + esc(e.pullQuote) + '」</p></div>'
    : '';
  const dataBox = e.dataPage
    ? '<div class="panel" style="margin-top:6px"><p style="font-size:var(--fs-3);margin:0">' + (en
      ? 'This commentary is based on race data compiled by ALLEZ: <a href="' + esc(e.dataPage) + '" style="color:var(--brand-text);font-weight:800">' + esc(e.dataPageLabelEn || raceNameOf(e, lang) + ' data page') + ' →</a>'
      : '這篇點評建基於 ALLEZ 整理的賽事數據：<a href="' + esc(e.dataPage) + '" style="color:var(--brand-text);font-weight:800">' + esc(e.dataPageLabel || raceNameOf(e, lang) + ' 數據頁') + ' →</a>') + '</p></div>'
    : '';
  const body = `
  <section class="sec" style="margin-top:26px">
    <p style="margin-bottom:10px"><a href="/column" style="color:var(--dim);font-size:13.5px;text-decoration:none">← ${en ? 'Column' : '專欄'}</a></p>
    <div class="sec-head"><h2>${esc(raceNameOf(e, lang))} ${en ? '— form commentary' : '形勢點評'}</h2><span class="line"></span></div>
    <p class="sec-sub">${en ? 'Guest: ' : '嘉賓：'}${bylineName}${g.role ? ' · ' + esc(g.role) : ''}${e.publishedDate ? ' · ' + fmtDate(e.publishedDate, lang) + (en ? ' published' : ' 刊出') : ''}</p>
    ${en ? '<p class="p-note" style="margin-bottom:12px">Guest commentary is written in Chinese.</p>' : ''}
    ${quote}
    <div class="panel" style="margin-bottom:16px">
      ${paras}
    </div>
    ${dataBox}
  </section>`;
  return shell.page({ title: 'ALLEZ — ' + (raceNameOf(e, en ? 'en' : 'zh') || '') + (en ? ' — form commentary' : ' 形勢點評'), page: 'column', active: 'column', lang: lang, body, path: '/column/' + e.slug });
}

function article(slug, lang) {
  const e = DATA.entries.find(x => x.slug === slug && x.status === 'published');
  return e ? buildArticle(e, lang) : null;
}

module.exports = { index: buildIndex(DATA.entries), article, buildIndex, buildArticle, indexFor: (lang) => buildIndex(DATA.entries, lang) };
