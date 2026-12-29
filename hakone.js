// ALLEZ — 第103回箱根駅伝 數據頁, served by server.js at /hakone.
// Data: hakone-entries.json — the official team entry list published by
// 関東学生陸上競技連盟 on 2026-12-10 (21 teams × 16 runners), digested
// into our own format. Strength table = OUR calculation following the
// official convention: top-10 10000m PB average with at most ONE foreign
// student counted per team (Hakone permits only one foreign student per
// team to race), which is how the official list's printed averages are
// derived. Under that convention our values match the printed averages
// for every team except 日本体育 (printed 28:56.80 vs calculated
// 28:56.08 — unexplained, see verification-notes.md) and 中央， whose
// printed 28:01.10 is the pre-correction figure (corrected 2026-12-11
// to 28:01.99, equal to our calculation). See team-strength.md.
//
// Copy rules for this page (Lau, 2026-12-14): public, fluent Cantonese
// only; no betting language （勝率 / 貼士 / 預測邊隊贏） — the table is
// 成績數據， framed as reference; no photos or logos; no internal or
// data-pipeline wording.
const fs = require('fs');
const path = require('path');
const shell = require('./shell');

let DATA = null;
try { DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'hakone-entries.json'), 'utf8')); } catch (e) { DATA = null; }

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function toSec(t) {
  if (!t) return null;
  const p = String(t).split(':');
  if (p.length === 2) return (+p[0]) * 60 + (+p[1]);
  if (p.length === 3) return (+p[0]) * 3600 + (+p[1]) * 60 + (+p[2]);
  return null;
}
function fmtAvg(s) {
  const m = Math.floor(s / 60);
  const r = s - m * 60;
  return m + ':' + r.toFixed(2).padStart(5, '0');
}

// Traditional-Chinese renderings of the team names (Japanese shinjitai
// converted for Hong Kong readers); the original name is shown alongside.
const TC_NAME = {
  '青山学院大学': '青山學院大學',
  '國學院大學': '國學院大學',
  '順天堂大学': '順天堂大學',
  '早稲田大学': '早稻田大學',
  '中央大学': '中央大學',
  '駒澤大学': '駒澤大學',
  '城西大学': '城西大學',
  '創価大学': '創價大學',
  '帝京大学': '帝京大學',
  '日本大学': '日本大學',
  '東洋大学': '東洋大學',
  '中央学院大学': '中央學院大學',
  '東海大学': '東海大學',
  '専修大学': '專修大學',
  '東京農業大学': '東京農業大學',
  '山梨学院大学': '山梨學院大學',
  '大東文化大学': '大東文化大學',
  '神奈川大学': '神奈川大學',
  '日本体育大学': '日本體育大學',
  '法政大学': '法政大學',
  '関東学生連合チーム': '關東學生連合隊'
};
const tcName = t => TC_NAME[t] || t;

function qualLabel(team) {
  if (team.previous_edition_overall_place) return '種子隊 · 上屆第 ' + team.previous_edition_overall_place + ' 名';
  const m = String(team.qualification || '').match(/予選会(\d+)位/);
  if (m) return '預選會第 ' + m[1] + ' 名晉級';
  return '學生連合隊';
}

function teamStats(team) {
  const rs = (DATA.runners || []).filter(r => r.team_no === team.team_no);
  const with10 = rs.filter(r => r.pb_10000m).sort((a, b) => toSec(a.pb_10000m) - toSec(b.pb_10000m));
  // Official convention: at most ONE foreign student counts towards a
  // team's top 10 (only one foreign student per team may race).
  const top10 = [];
  let foreignCounted = 0;
  for (const r of with10) {
    if (top10.length >= 10) break;
    if (r.nationality && r.nationality !== 'JPN') {
      if (foreignCounted >= 1) continue;
      foreignCounted++;
    }
    top10.push(r);
  }
  const avg = top10.length ? top10.reduce((a, r) => a + toSec(r.pb_10000m), 0) / top10.length : null;
  const no10 = rs.filter(r => !r.pb_10000m)
    .sort((a, b) => (toSec(a.pb_5000m) || 1e9) - (toSec(b.pb_5000m) || 1e9));
  const starters = rs.filter(r => r.section).sort((a, b) => a.section - b.section);
  const reserves = rs.filter(r => r.reserve);
  const rest = with10.concat(no10).filter(r => !r.section && !r.reserve);
  const ordered = starters.length ? starters.concat(reserves, rest) : with10.concat(no10);
  return { team, runners: rs, ordered, with10, avg, fastest: with10[0] || null };
}

// Per-team runner-list fragments, served lazily by /api/hakone/team so
// the 336 rows stay out of the initial page (they were ~150 KB of HTML).
// ZH output is byte-identical to the previous inline rendering; EN rows
// use the entry list's own romanised names (name_english in the data).
function teamRowsHtml(s, lang) {
  const en = lang === 'en';
  return s.ordered.map(r => {
    const cap = r.captain ? ' <span class="dchip">' + (en ? 'Captain' : '主將') + '</span>' : '';
    const sec = r.section ? ' <span class="dchip">' + (en ? 'Leg ' + r.section : '第 ' + r.section + ' 區') + '</span>'
      : (r.reserve ? ' <span class="dchip">' + (en ? 'Reserve' : '補欠') + '</span>' : '');
    const uni = (r.university && r.university !== s.team.team)
      ? '<span style="font-size:var(--fs-1);color:var(--dim)">（' + esc(tcName(r.university)) + '）</span>' : '';
    const nm = en ? (r.name_english || r.name_kanji) : r.name_kanji;
    return '<div style="display:flex;gap:8px;align-items:baseline;padding:7px 0;border-top:1px solid var(--border)">'
      + '<div style="flex:1;min-width:0"><strong style="font-size:var(--fs-2)">' + esc(nm) + '</strong>' + cap + sec + uni
      + '<span style="font-size:var(--fs-1);color:var(--dim)"> · ' + (en ? 'Year ' + esc(r.grade) : esc(r.grade) + ' 年生') + '</span></div>'
      + '<div style="font-size:var(--fs-2);white-space:nowrap">10000m <strong>' + esc(r.pb_10000m || '—') + '</strong></div>'
      + '<div style="font-size:var(--fs-2);white-space:nowrap;color:var(--dim)">' + (en ? 'Half marathon ' : '半馬 ') + esc(r.pb_half_marathon || '—') + '</div>'
      + '</div>';
  }).join('');
}
function capLineHtml(s, lang) {
  const en = lang === 'en';
  const list = en
    ? 'Leg assignments as published on 29 December 2026: starters (legs 1–10) first, then the 6 reserves.'
    : '區間名單（2026 年 12 月 29 日公布）：正選第 1 至 10 區在前，其後為 6 名補欠。';
  return '<p style="font-size:var(--fs-2);color:var(--dim);margin:0 0 4px">'
    + (s.team.captain ? (en ? 'Captain: ' : '主將：') + esc(s.team.captain) + ' · ' : '') + list + '</p>';
}
function teamFragment(teamNo, lang) {
  if (!DATA || !Array.isArray(DATA.teams)) return null;
  const team = DATA.teams.find(t => t.team_no === Number(teamNo));
  if (!team) return null;
  const s = teamStats(team);
  return capLineHtml(s, lang === 'en' ? 'en' : 'zh') + teamRowsHtml(s, lang === 'en' ? 'en' : 'zh');
}

const WD = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
function fmtDate(iso) {
  const p = String(iso).slice(0, 10).split('-');
  const wd = WD[new Date(iso + 'T12:00:00').getDay()];
  return Number(p[0]) + ' 年 ' + Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日（' + wd + '）';
}

// Lazy loader for the per-team runner lists: on first open of a team's
// <details>, fetch its rows from /api/hakone/team and inject them. A
// failed fetch is retried on the next open.
const HAKONE_LAZY_SCRIPT = `<script>
(function () {
  var lang = document.documentElement.lang === 'en' ? 'en' : 'zh';
  var loadingTxt = lang === 'en' ? 'Loading…' : '載入中…';
  var failTxt = lang === 'en' ? 'The list could not load — close and open again to retry.' : '名單無法載入，關閉後重新打開即會再試。';
  var ds = document.querySelectorAll('details[data-hakone-team]');
  for (var i = 0; i < ds.length; i++) (function (d) {
    var box = d.querySelector('.hk-team-body');
    if (!box) return;
    var done = false, busy = false;
    function load() {
      if (done || busy) return;
      busy = true;
      box.innerHTML = '<p style="font-size:var(--fs-2);color:var(--dim);margin:0">' + loadingTxt + '</p>';
      fetch('/api/hakone/team?no=' + encodeURIComponent(d.getAttribute('data-hakone-team')) + '&lang=' + lang)
        .then(function (r) { if (!r.ok) throw new Error('bad'); return r.text(); })
        .then(function (html) { box.innerHTML = html; done = true; busy = false; })
        .catch(function () { busy = false; box.innerHTML = '<p style="font-size:var(--fs-2);color:var(--dim);margin:0">' + failTxt + '</p>'; });
    }
    d.addEventListener('toggle', function () { if (d.open) load(); });
  })(ds[i]);
})();
</script>`;

function buildBody() {
  if (!DATA || !Array.isArray(DATA.teams)) return '';
  const stats = DATA.teams.map(teamStats).sort((a, b) => (a.avg || 1e9) - (b.avg || 1e9));

  // --- strength table rows ---
  const strengthRows = stats.map((s, i) => {
    const f = s.fastest;
    return '<div style="display:flex;gap:10px;align-items:baseline;padding:11px 0;border-top:1px solid var(--border)">'
      + '<div style="min-width:26px;text-align:center;font-weight:800;font-size:var(--fs-4);color:var(--brand-text)">' + (i + 1) + '</div>'
      + '<div style="flex:1;min-width:0">'
      + '<div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><strong style="font-size:var(--fs-3)">' + esc(tcName(s.team.team)) + '</strong>'
      + '<span style="font-size:var(--fs-1);color:var(--dim)">' + esc(s.team.team) + '</span>'
      + '<span class="dchip">' + esc(qualLabel(s.team)) + '</span></div>'
      + (f ? '<div style="font-size:var(--fs-2);color:var(--dim);margin-top:2px">最快跑手：<span class="hk-n-zh">' + esc(f.name_kanji) + '</span><span class="hk-n-en">' + esc(f.name_english || f.name_kanji) + '</span>（' + esc(f.pb_10000m) + '）</div>' : '')
      + '</div>'
      + '<div style="text-align:right"><div style="font-weight:800;font-size:var(--fs-4)">' + fmtAvg(s.avg) + '</div>'
      + '<div style="font-size:var(--fs-1);color:var(--dim)">上位 10 人平均</div></div>'
      + '</div>';
  }).join('');

  // --- per-team runner lists: lazy shells. The rows themselves are
  // fetched per team from /api/hakone/team on first open (see the script
  // at the end of the body), keeping ~150 KB out of the initial page. ---
  const teamBlocks = stats.map((s, i) => {
    // Wave 7: the fold summary used to repeat the strength table's row
    // (average + qualification label) verbatim — the table directly
    // above carries both, so the summary is just the team name.
    return '<details data-hakone-team="' + s.team.team_no + '" style="border:1px solid var(--border);border-radius:10px;padding:10px 14px;margin-bottom:10px;background:var(--surface)">'
      + '<summary style="cursor:pointer;font-size:var(--fs-3)"><strong>' + (i + 1) + '. ' + esc(tcName(s.team.team)) + '</strong></summary>'
      + '<div class="hk-team-body" style="margin-top:8px"><p style="font-size:var(--fs-2);color:var(--dim);margin:0">載入中…</p></div></details>';
  }).join('');

  const d1 = DATA.race_dates && DATA.race_dates[0] ? fmtDate(DATA.race_dates[0]) : '2027 年 1 月 2 日';
  const d2 = DATA.race_dates && DATA.race_dates[1] ? fmtDate(DATA.race_dates[1]) : '2027 年 1 月 3 日';

  return `
  <style>.hk-n-en{display:none}html[lang="en"] .hk-n-zh{display:none}html[lang="en"] .hk-n-en{display:inline}</style>
  <section class="sec" style="margin-top:26px">
    <div class="sec-head"><h2>第 103 回箱根駅伝</h2><span class="line"></span></div>
    <p class="sec-sub">${d1} 往路 · ${d2} 復路</p>
    <div class="panel">
      <p style="font-size:var(--fs-3);margin:0">箱根駅伝是日本最具代表性的大學長跑接力賽，每年新年舉行。21 支大學隊伍由東京大手町出發，跑入箱根蘆之湖再折返，全程約 217 公里，分成 10 個區間，每隊派 10 名跑手，一人跑一區，將一條稱為「襷」的布帶傳下去。第一天跑往路（前 5 區），第二天跑復路（後 5 區），兩天總時間最快的那隊勝出。</p>
    </div>
  </section>

  <section class="sec" id="sec-hakone-strength">
    <div class="sec-head"><h2>戰力表</h2><span class="line"></span></div>
    <p class="sec-sub">戰力如何計算：每隊 10000 米 PB 最快的 10 人平均；按大會規例，每隊只計一名外籍跑手。未有 10000 米紀錄的跑手不計入平均 — 個別隊伍的平均數因此可能偏低（見下方早稻田的說明）。</p>
    <div class="panel">
      <p style="font-size:var(--fs-2);color:var(--dim);margin:0 0 10px">先留意一隊：早稻田大學排在第 21 位 — 隊中有 3 名一年生尚未有 10000 米紀錄（包括 5000 米跑出 13 分 20 秒 35 的増子陽太），這張表計算不到他們，平均數因而偏低，未完全反映全隊實力。</p>
      ${strengthRows}
    </div>
  </section>

  <section class="sec" id="sec-hakone-teams">
    <div class="sec-head"><h2>各隊名單</h2><span class="line"></span></div>
    <p class="sec-sub">21 隊、每隊 16 名報名跑手，連學年、10000 米與半馬個人最佳成績。點開一隊即可看到全隊名單。區間名單已於 12 月 29 日公布：每隊 10 名正選（第 1 至 10 區）及 6 名補欠，比賽日可按大會規則更換正選。</p>
    <noscript><p class="srcline">各隊名單需要啟用 JavaScript 才能載入。</p></noscript>
    ${teamBlocks}
    <p class="srcline">名單來源：関東学生陸上競技連盟官方公布（2026-12-10）。</p>
  </section>

  <section class="sec" id="sec-hakone-comments">
    <div class="sec-head"><h2>留言</h2><span class="line"></span></div>
    <p class="sec-sub">新年看箱根，你支持哪一隊？哪一區最難忘，留一句，與其他跑手交流。</p>
    <div class="panel">
      <div id="hakone-cmt-slot"></div>
    </div>
  </section>

  <section class="sec" id="sec-hakone-more">
    <div class="sec-head"><h2>其他大賽</h2><span class="line"></span></div>
    <a class="rk-linkcard" href="/schkm">
      <span class="t">渣打香港馬拉松 2027 專頁</span><br>
      <span style="color:var(--dim);font-size:13.5px">2027 年 1 月 17 日比賽 — 挑戰組達標差多少、參賽後感、下屆提醒。</span><br>
      <span class="go">入專頁 →</span>
    </a>
    <a class="rk-linkcard" href="/taipei">
      <span class="t">台北馬拉松 2026 形勢</span><br>
      <span style="color:var(--dim);font-size:13.5px">2026 年 12 月 20 日 — 精英陣容、賽會紀錄、賽道看點。</span><br>
      <span class="go">形勢 →</span>
    </a>
  </section>

  <section class="sec" id="sec-hakone-note">
    <div class="rk-attr"><strong>非官方資訊頁：</strong>這一頁是 ALLEZ 自行整理的資訊頁，與主辦單位（関東学生陸上競技連盟）、賽事贊助商與任何官方機構都沒有關係，亦不代表得到他們認可。賽事名稱只用來說明是哪一場比賽；資料來自官方公布，我們以自己的文字重新整理，一律以官方最新公布為準。</div>
  </section>` + HAKONE_LAZY_SCRIPT;
}

const EN_SUMMARY = `
  <section class="sec" style="margin-top:26px">
    <div class="sec-head"><h2>Hakone Ekiden 2027 — the 103rd running</h2><span class="line"></span></div>
    <p class="sec-sub">2–3 January 2027 · 21 university teams · 10 legs, about 217 km between Tokyo and Hakone</p>
    <div class="panel">
      <p style="font-size:var(--fs-3);margin:0">Day 1 runs from Otemachi, Tokyo to Lake Ashi, Hakone (legs 1–5); day 2 returns (legs 6–10), and the fastest total time over the two days wins. Below: the team strength table — the average of each team's ten fastest 10,000m PBs, counting at most one foreign student per team, the official convention — and the full 16-runner entry list of every team, with PBs and the leg assignments published on 29 December (10 starters and 6 reserves per team).</p>
    </div>
  </section>`;
const HAKONE_EN_SUBS = [
  ['<h2>第 103 回箱根駅伝</h2>', '<h2>The 103rd Hakone Ekiden</h2>'],
  ['<h2>戰力表</h2>', '<h2>Team strength</h2>'],
  ['戰力如何計算：每隊 10000 米 PB 最快的 10 人平均；按大會規例，每隊只計一名外籍跑手。未有 10000 米紀錄的跑手不計入平均 — 個別隊伍的平均數因此可能偏低（見下方早稻田的說明）。',
   'How the table is built: the average of each team\'s ten fastest 10,000m PBs; under the race rules, only one foreign student\'s time counts per team. Runners without a 10,000m mark are not counted in the average — some teams\' averages therefore run low (see the Waseda note below).'],
  ['最快跑手：', 'Fastest runner: '],
  ['上位 10 人平均', 'Top-10 average'],
  [' <span class="dchip">主將</span>', ' <span class="dchip">Captain</span>'],
  ['主將：', 'Captain: '],
  ['區間名單（2026 年 12 月 29 日公布）：正選第 1 至 10 區在前，其後為 6 名補欠。', 'Leg assignments as published on 29 December 2026: starters (legs 1–10) first, then the 6 reserves.'],
  ['<h2>各隊名單</h2>', '<h2>Team entry lists</h2>'],
  ['21 隊、每隊 16 名報名跑手，連學年、10000 米與半馬個人最佳成績。點開一隊即可看到全隊名單。區間名單已於 12 月 29 日公布：每隊 10 名正選（第 1 至 10 區）及 6 名補欠，比賽日可按大會規則更換正選。',
   '21 teams, 16 entered runners each, with year of study and 10,000m / half-marathon PBs. Open a team to see its full list. Leg assignments were published on 29 December: 10 starters (legs 1–10) and 6 reserves per team; starters may still be changed on race day under the official rules.'],
  ['名單來源：関東学生陸上競技連盟官方公布（2026-12-10）；區間名單同由該連盟於 2026-12-29 公布。', 'Entry lists: official announcement by the Kanto Inter-University Athletic Union (10 December 2026); leg assignments published by the same federation on 29 December 2026.'],
  ['<h2>其他大賽</h2>', '<h2>More big races</h2>'],
  ['渣打香港馬拉松 2027 專頁', 'Standard Chartered Hong Kong Marathon 2027'],
  ['2027 年 1 月 17 日比賽 — 挑戰組達標差多少、參賽後感、下屆提醒。', 'Race day 17 January 2027 — Challenge Group gap calculator, runner reviews, next-edition reminders.'],
  ['入專頁 →', 'Open the page →'],
  ['台北馬拉松 2026 形勢', 'Taipei Marathon 2026 — form guide'],
  ['2026 年 12 月 20 日 — 精英陣容、賽會紀錄、賽道看點。', '20 December 2026 — elite field, course records, course guide.'],
  ['形勢 →', 'Form guide →'],
  ['半馬 ', 'Half marathon '],
  ['箱根駅伝是日本最具代表性的大學長跑接力賽，每年新年舉行。21 支大學隊伍由東京大手町出發，跑入箱根蘆之湖再折返，全程約 217 公里，分成 10 個區間，每隊派 10 名跑手，一人跑一區，將一條稱為「襷」的布帶傳下去。第一天跑往路（前 5 區），第二天跑復路（後 5 區），兩天總時間最快的那隊勝出。',
   'The Hakone Ekiden is Japan\'s best-known university long-distance relay, held every New Year. Twenty-one university teams run from Otemachi, Tokyo, to Lake Ashi in Hakone and back — about 217 km in 10 legs, one runner per leg, passing a sash called a tasuki. Day 1 covers the outbound legs (1–5) and day 2 the return legs (6–10); the fastest combined time over the two days wins.'],
  ['先留意一隊：早稻田大學排在第 21 位 — 隊中有 3 名一年生尚未有 10000 米紀錄（包括 5000 米跑出 13 分 20 秒 35 的増子陽太），這張表計算不到他們，平均數因而偏低，未完全反映全隊實力。',
   'Read this first: Waseda University sits 21st — three of its first-years do not yet have a 10,000m mark (including MASHIKO Yota, who has run 13:20.35 for 5,000m), so this table cannot count them, and the average understates the team\'s real strength.'],
  ['<strong>非官方資訊頁：</strong>', '<strong>Unofficial information page:</strong>'],
  ['這一頁是 ALLEZ 自行整理的資訊頁，與主辦單位（', 'This page is compiled by ALLEZ and is not affiliated with the organiser ('],
  ['）、賽事贊助商與任何官方機構都沒有關係，亦不代表得到他們認可。賽事名稱只用來說明是哪一場比賽；資料來自官方公布，我們以自己的文字重新整理，一律以官方最新公布為準。',
   '), the event sponsors or any official body, and is not endorsed by them. The event name is used only to identify the race; information comes from official announcements, rewritten in our own words — the organiser\'s latest announcement prevails.'],
  ['<h2>留言</h2>', '<h2>Comments</h2>'],
  ['新年看箱根，你支持哪一隊？哪一區最難忘，留一句，與其他跑手交流。', 'Watching Hakone this New Year? Which team are you backing, and which leg stays with you? Leave a line and talk it over with other runners.'],
  ['各隊名單需要啟用 JavaScript 才能載入。', 'Team lists load with JavaScript enabled.'],
  ['>載入中…</p>', '>Loading…</p>']
];
const _hakoneCache = {};
function buildHakone(lang) {
  lang = (lang === 'en' || lang === 'zh-cn' || lang === 'ko' || lang === 'ja') ? lang : 'zh';
  if (_hakoneCache[lang]) return _hakoneCache[lang];
  let body = buildBody();
  let title = 'ALLEZ — 第103回箱根駅伝｜戰力表・全名單';
  if (lang === 'en') {
    title = 'ALLEZ — Hakone Ekiden 2027 | Strength table & full entry lists';
    for (const p of HAKONE_EN_SUBS) body = body.split(p[0]).join(p[1]);
    body = body.replace(/種子隊 · 上屆第 (\d+) 名/g, 'Seeded · $1 last year');
    body = body.replace(/預選會第 (\d+) 名晉級/g, 'Qualified $1 at the qualifier');
    // Protect the union team's own name before translating the
    // qualification label, which is a substring of that name.
    body = body.split('關東學生連合隊').join('@@UNION@@');
    body = body.split('學生連合隊').join('Student union team');
    body = body.split('@@UNION@@').join('關東學生連合隊');
    body = body.replace(/ · (\d) 年生/g, ' · Year $1');
    body = body.replace(/(<p class="sec-sub">)[^<]*(<\/p>)/, '$12 January 2027 — outbound · 3 January 2027 — return$2');
    body = EN_SUMMARY + body;
  }
  const html = shell.page({
    title: title,
    page: 'hakone',
    active: 'races',
    lang: lang,
    path: '/hakone',
    desc: lang === 'en'
      ? 'The 103rd Hakone Ekiden, 2–3 January 2027: team strength table, full 16-runner entry lists with 10,000m PBs, and guest commentary. Data from the official Kanto Inter-University Athletic Union announcement.'
      : '第103回箱根駅伝（2027 年 1 月 2–3 日）：21 隊戰力表、每隊 16 人全名單與 10000 米 PB，附嘉賓點評。資料來自関東学連官方公布。',
    ogDesc: lang === 'en'
      ? 'The 103rd Hakone Ekiden, 2–3 January 2027: team strength table, full 16-runner entry lists with 10,000m PBs, and guest commentary. Data from the official Kanto Inter-University Athletic Union announcement.'
      : '第103回箱根駅伝（2027 年 1 月 2–3 日）：21 隊戰力表、每隊 16 人全名單與 10000 米 PB，附嘉賓點評。資料來自関東学連官方公布。',
    ogImage: 'https://allez.hk/og/hakone.png',
    body: body
  });
  _hakoneCache[lang] = html;
  return html;
}
module.exports = { build: buildHakone, html: buildHakone('zh'), teamFragment: teamFragment };
