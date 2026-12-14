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
function fmtDate(iso) {
  if (!iso) return '';
  const p = String(iso).slice(0, 10).split('-');
  if (p.length < 3) return String(iso);
  const wd = WD[new Date(iso + 'T12:00:00').getDay()];
  return Number(p[0]) + ' 年 ' + Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日（' + wd + '）';
}

function guestLine(e) {
  const g = e.guest || {};
  const role = g.role ? '（' + esc(g.role) + '）' : '';
  return '嘉賓：' + esc(g.name || '') + role;
}

function entryCard(e) {
  if (e.status === 'published') {
    return '<a class="rk-linkcard" href="/column/' + encodeURIComponent(e.slug) + '">'
      + '<span class="t">' + esc(e.raceName) + ' 形勢點評</span><br>'
      + '<span style="color:var(--dim);font-size:13.5px">' + guestLine(e) + (e.publishedDate ? ' · ' + fmtDate(e.publishedDate) + ' 刊出' : '') + '</span>'
      + (e.pullQuote ? '<br><span style="font-size:14.5px">「' + esc(e.pullQuote) + '」</span>' : '')
      + '<br><span class="go">睇點評 →</span></a>';
  }
  return '<a class="rk-linkcard" href="' + esc(e.dataPage || '/column') + '">'
    + '<span class="t">' + esc(e.raceName) + ' 形勢點評</span><br>'
    + '<span style="color:var(--dim);font-size:13.5px">' + guestLine(e) + (e.raceDateLabel ? ' · ' + esc(e.raceDateLabel) : '') + '</span><br>'
    + '<span style="font-size:14.5px">點評製作中 — 先睇數據頁，點評賽前刊出。</span><br>'
    + '<span class="go">睇數據頁 →</span></a>';
}

function buildIndex(entries) {
  const cards = entries.length
    ? entries.map(entryCard).join('')
    : '<p style="color:var(--dim);font-size:14px">專欄準備中，第一篇即將刊出。</p>';
  const body = `
  <section class="sec" style="margin-top:26px">
    <div class="sec-head"><h2>專欄</h2><span class="line"></span></div>
    <p class="sec-sub">我哋請教練同跑手，睇住 ALLEZ 整理嘅賽事數據，寫低佢哋對國際大賽嘅睇法。</p>
    ${cards}
  </section>`;
  return shell.page({ title: 'ALLEZ — 專欄', page: 'column', active: 'column', body });
}

function buildArticle(e) {
  const g = e.guest || {};
  const bylineName = g.link
    ? '<a href="' + esc(g.link) + '" target="_blank" rel="noopener" style="color:var(--ink);font-weight:800">' + esc(g.name || '') + '</a>'
    : '<strong>' + esc(g.name || '') + '</strong>';
  const paras = (e.commentary || []).map(p => '<p style="font-size:var(--fs-3);margin:0 0 14px">' + esc(p) + '</p>').join('');
  const quote = e.pullQuote
    ? '<div class="panel" style="margin-bottom:16px"><p style="font-size:var(--fs-4);font-weight:800;margin:0">「' + esc(e.pullQuote) + '」</p></div>'
    : '';
  const dataBox = e.dataPage
    ? '<div class="panel" style="margin-top:6px"><p style="font-size:var(--fs-3);margin:0">呢篇點評建基於 ALLEZ 整理嘅賽事數據：<a href="' + esc(e.dataPage) + '" style="color:var(--brand-text);font-weight:800">' + esc(e.dataPageLabel || e.raceName + ' 數據頁') + ' →</a></p></div>'
    : '';
  const body = `
  <section class="sec" style="margin-top:26px">
    <p style="margin-bottom:10px"><a href="/column" style="color:var(--dim);font-size:13.5px;text-decoration:none">← 專欄</a></p>
    <div class="sec-head"><h2>${esc(e.raceName)} 形勢點評</h2><span class="line"></span></div>
    <p class="sec-sub">嘉賓：${bylineName}${g.role ? ' · ' + esc(g.role) : ''}${e.publishedDate ? ' · ' + fmtDate(e.publishedDate) + ' 刊出' : ''}</p>
    ${quote}
    <div class="panel" style="margin-bottom:16px">
      ${paras}
    </div>
    ${dataBox}
  </section>`;
  return shell.page({ title: 'ALLEZ — ' + (e.raceName || '') + ' 形勢點評', page: 'column', active: 'column', body });
}

function article(slug) {
  const e = DATA.entries.find(x => x.slug === slug && x.status === 'published');
  return e ? buildArticle(e) : null;
}

module.exports = { index: buildIndex(DATA.entries), article, buildIndex, buildArticle };
