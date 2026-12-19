// ALLEZ — 台北馬拉松 2026 精英形勢前瞻， served by server.js at /taipei.
// Content: the verified preview draft in
// ~/workspace/goals/allez/files/taipei-2026/ (preview-draft.md), with data
// in taipei-elites.json (copied from that folder's data/elites.json).
// Facts: race Sun 2026-12-20, World Athletics Gold Label; men's course
// record 2:09:18 (Paul Lonyangata, 2020); women's course record 2:24:17
// (Gadise Mulu, 2025 — NOT the outdated 2:25:55 still listed by some
// guides; 2:25:55 appears on this page only as the old record Mulu beat).
//
// DEC-18 SWAP MECHANISM: the organiser announces the invited international
// elite list at the pre-race press conference (expected ~2026-12-18).
// taipei-elites.json carries an `invited2026` field ({published, men,
// women}). While published=false, the 國際組形勢 section renders the 2025
// podium as the form benchmark. When the real list lands, update ONLY
// that field in taipei-elites.json (published=true + the men/women
// entries) and restart/redeploy — intlSection() below then renders the
// real field instead. No code change is needed for the swap.
//
// Copy rules for this page (Lau, 2026-12-14): public, fluent Cantonese
// only; no betting language （勝率 / 貼士 / 邊隊贏嘅預測） — form is
// presented as 成績同形勢參考； no photos or logos; no internal or
// editorial-process wording (the draft's 編輯備註 stays off the page).
const fs = require('fs');
const path = require('path');
const shell = require('./shell');

let DATA = null;
try { DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'taipei-elites.json'), 'utf8')); } catch (e) { DATA = null; }

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

const COUNTRY = { KEN: '肯亞', ETH: '衣索比亞', ISR: '以色列', BLR: '白俄羅斯', TPE: '台灣' };
const country = c => COUNTRY[c] || c || '';

// Short public display notes for 2025 benchmark athletes — facts only,
// taken from the verified source file (pbDetail there is internal prose
// with source attributions and is never rendered).
const BENCH_NOTES = {
  'Jonathan Samanayo Korir': '全馬首秀',
  'Maru Teferi': '世錦賽馬拉松銀牌得主',
  'Gadise Mulu': '現賽會紀錄'
};

const WD = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
function fmtDate(iso) {
  const p = String(iso).slice(0, 10).split('-');
  const wd = WD[new Date(iso + 'T12:00:00').getDay()];
  return Number(p[0]) + ' 年 ' + Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日（' + wd + '）';
}

function factRow(label, value) {
  return '<div style="display:flex;gap:10px;align-items:baseline;padding:9px 0;border-top:1px solid var(--border)">'
    + '<div style="min-width:96px;font-size:var(--fs-2);color:var(--dim)">' + esc(label) + '</div>'
    + '<div style="flex:1;font-size:var(--fs-3)">' + value + '</div></div>';
}

function benchRows(list) {
  return (list || []).map(a => {
    const note = BENCH_NOTES[a.name] ? ' <span class="dchip">' + esc(BENCH_NOTES[a.name]) + '</span>' : '';
    const pb = a.marathonPB ? '<div style="font-size:var(--fs-2);color:var(--dim);margin-top:2px">個人最佳 ' + esc(a.marathonPB) + '</div>' : '';
    return '<div style="display:flex;gap:10px;align-items:baseline;padding:11px 0;border-top:1px solid var(--border)">'
      + '<div style="min-width:26px;text-align:center;font-weight:800;font-size:var(--fs-4);color:var(--brand-text)">' + esc(a.place) + '</div>'
      + '<div style="flex:1;min-width:0"><div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><strong style="font-size:var(--fs-3)">' + esc(a.name) + '</strong>'
      + '<span style="font-size:var(--fs-1);color:var(--dim)">' + esc(country(a.country)) + '</span>' + note + '</div>' + pb + '</div>'
      + '<div style="text-align:right"><div style="font-weight:800;font-size:var(--fs-4)">' + esc(a.time2025) + '</div>'
      + '<div style="font-size:var(--fs-1);color:var(--dim)">上屆成績</div></div></div>';
  }).join('');
}

// Short public display notes for invited elites — facts only. The
// `note` field in taipei-elites.json is internal sourcing prose and is
// never rendered (same rule as BENCH_NOTES above).
const INVITED_NOTES = {
  'Bethwel Kibet Chumba': '上屆冠軍',
  'Winfridah Moraa Moseti': '世界田總白金級選手',
  'Gadise Mulu Demissie': '上屆冠軍・現賽會紀錄'
};

function invitedRows(list) {
  return (list || []).map(a => {
    const nm = a.nameZh
      ? '<strong style="font-size:var(--fs-3)">' + esc(a.nameZh) + '</strong><span style="font-size:var(--fs-1);color:var(--dim)">' + esc(a.name) + '</span>'
      : '<strong style="font-size:var(--fs-3)">' + esc(a.name) + '</strong>';
    const note = INVITED_NOTES[a.name] ? '<div style="font-size:var(--fs-2);color:var(--dim);margin-top:2px">' + esc(INVITED_NOTES[a.name]) + '</div>' : '';
    return '<div style="display:flex;gap:10px;align-items:baseline;padding:11px 0;border-top:1px solid var(--border)">'
      + '<div style="flex:1;min-width:0"><div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap">' + nm
      + '<span style="font-size:var(--fs-1);color:var(--dim)">' + esc(country(a.country)) + '</span></div>' + note + '</div>'
      + (a.marathonPB
        ? '<div style="text-align:right"><div style="font-weight:800;font-size:var(--fs-4)">' + esc(a.marathonPB) + '</div><div style="font-size:var(--fs-1);color:var(--dim)">個人最佳</div></div>'
        : '')
      + '</div>';
  }).join('');
}

// 國際組形勢 — rendered from taipei-elites.json's invited2026 field.
// published=false → 2025 benchmark; published=true → the real invited field.
function intlSection() {
  const inv = (DATA && DATA.invited2026) || {};
  if (inv.published && ((inv.men || []).length || (inv.women || []).length)) {
    return `
  <section class="sec" id="sec-taipei-intl">
    <div class="sec-head"><h2>國際組形勢</h2><span class="line"></span></div>
    <p class="sec-sub">大會已公布今年的重點邀請精英。以下為官方新聞稿點名的國際精英跑手，按個人最佳成績整理；大會未有公布完整邀請名單。</p>
    <div class="panel">
      <h3 style="margin:4px 0 2px;font-size:var(--fs-3)">男子組</h3>
      ${invitedRows(inv.men)}
      <h3 style="margin:16px 0 2px;font-size:var(--fs-3)">女子組</h3>
      ${invitedRows(inv.women)}
    </div>
  </section>`;
  }
  const b = (DATA && DATA.benchmark2025) || {};
  return `
  <section class="sec" id="sec-taipei-intl">
    <div class="sec-head"><h2>國際組形勢</h2><span class="line"></span></div>
    <p class="sec-sub">大會尚未公布今年的邀請精英名單。以下列出上屆受邀精英跑手的實際名次與成績，作為今年形勢的對照基準。</p>
    <div class="panel">
      <h3 style="margin:4px 0 2px;font-size:var(--fs-3)">上屆男子組受邀精英</h3>
      ${benchRows(b.men)}
      <p class="srcline" style="margin-top:8px">名次為上屆實際名次；第 4、5 名並非受邀精英跑手，故未列入。</p>
      <h3 style="margin:16px 0 2px;font-size:var(--fs-3)">上屆女子組前三名</h3>
      ${benchRows(b.women)}
    </div>
  </section>`;
}

function twAthleteRow(a) {
  const sb = a.sb2026 ? '<div style="font-size:var(--fs-2);color:var(--dim);margin-top:2px">今季最佳 ' + esc(a.sb2026) + '</div>' : '';
  // pbNote is the public footnote from the data file (e.g. gun time vs chip
  // time for 周庭印） — rendered visibly under the athlete's stat row.
  const note = a.pbNote ? '<div style="font-size:var(--fs-2);color:var(--dim);padding:0 0 11px">註：' + esc(a.pbNote) + '</div>' : '';
  return '<div style="border-top:1px solid var(--border)"><div style="display:flex;gap:10px;align-items:baseline;padding:11px 0 ' + (a.pbNote ? '0' : '11px') + '">'
    + '<div style="flex:1;min-width:0"><div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><strong style="font-size:var(--fs-3)">' + esc(a.nameZh || a.name) + '</strong>'
    + '<span style="font-size:var(--fs-1);color:var(--dim)">' + esc(a.name) + '</span></div>' + sb + '</div>'
    + '<div style="text-align:right"><div style="font-weight:800;font-size:var(--fs-4)">' + esc(a.marathonPB) + '</div>'
    + '<div style="font-size:var(--fs-1);color:var(--dim)">個人最佳</div></div></div>' + note + '</div>';
}

// Post-race one-stop for this page, driven by the same data fields as the
// race detail pages: races.json's taipei-marathon-2026 entry carries
// resultsUrl / photosUrl / certUrl (null until the organiser publishes
// them — expected only after race day, 2026-12-20). The block renders
// only once the race date has passed AND at least one URL is in the data.
let TP_RACE = null;
try {
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, 'races.json'), 'utf8'));
  TP_RACE = (all.races || []).find(r => r.sourceKey === 'taipei-marathon-2026') || null;
} catch (e) { TP_RACE = null; }
function hkTodayStr() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
function postRaceSection() {
  const r = TP_RACE;
  if (!r) return '';
  const day = r.endDate || r.startDate;
  if (!day || day >= hkTodayStr()) return '';
  const links = [];
  if (r.resultsUrl) links.push(['官方成績', r.resultsUrl]);
  if (r.photosUrl) links.push(['賽事相片', r.photosUrl]);
  if (r.certUrl) links.push(['完賽證書', r.certUrl]);
  if (!links.length) return '';
  const btns = links.map(l => '<a class="btn btn-line" href="' + esc(l[1]) + '" target="_blank" rel="noopener" style="text-decoration:none">' + l[0] + ' ↗</a>').join('')
    + '<a class="btn btn-red" href="/race/taipei-marathon-2026?cmt=1" style="text-decoration:none">跑完？留一句就得</a>';
  return `
  <section class="sec" id="sec-taipei-postrace">
    <div class="sec-head"><h2>賽後</h2><span class="line"></span></div>
    <p class="sec-sub">比賽已經完結 — 成績、相片與證書請到官方領取。</p>
    <div class="panel"><div style="display:flex;gap:10px;flex-wrap:wrap">${btns}</div></div>
  </section>`;
}

// Pre-race pack （賽前包）: expo/pickup, start, bag drop, race-day transport —
// rendered from taipei-prerace.json (wave 2, verified against the
// organiser's official regulations, the CTRRA pickup page and the Taipei
// City Government traffic announcement, 2026-12-14). Only verified items
// are in the data file; anything unverified is omitted silently. The block
// shows only up to race day; afterwards the post-race block takes over.
let PRERACE = null;
try { PRERACE = JSON.parse(fs.readFileSync(path.join(__dirname, 'taipei-prerace.json'), 'utf8')); } catch (e) { PRERACE = null; }
function preRaceSection() {
  if (!PRERACE || !TP_RACE) return '';
  const day = TP_RACE.startDate;
  if (!day || day < hkTodayStr()) return '';
  const blocks = ['expo', 'start', 'cutoffs', 'bagDrop', 'transport'].map(k => {
    const b = PRERACE[k];
    if (!b || !b.rows || !b.rows.length) return '';
    return '<h3 style="margin:16px 0 2px;font-size:var(--fs-3)">' + esc(b.title) + '</h3>'
      + b.rows.map(rw => factRow(rw[0], esc(rw[1]))).join('');
  }).join('');
  if (!blocks) return '';
  return `
  <section class="sec" id="sec-taipei-prerace">
    <div class="sec-head"><h2>賽前包</h2><span class="line"></span></div>
    <p class="sec-sub">領物資、起跑、寄袋與比賽日交通，出發前先看。</p>
    <div class="panel">${blocks}
    </div>
    <p class="srcline">${esc(PRERACE.sourcesLine || '')}</p>
  </section>`;
}

function countdownChip() {
  if (!DATA || !DATA.race || !DATA.race.date) return '';
  const days = Math.round((new Date(DATA.race.date + 'T12:00:00') - new Date(hkTodayStr() + 'T12:00:00')) / 86400000);
  if (days > 0) return '<div style="margin-top:10px"><span class="dchip">距離比賽尚有 ' + days + ' 日</span></div>';
  if (days === 0) return '<div style="margin-top:10px"><span class="dchip">今日比賽</span></div>';
  return '';
}
function buildBody() {
  if (!DATA || !DATA.race) return '';
  const R = DATA.race, CR = DATA.courseRecords || {};
  const dateLine = fmtDate(R.date) + ' ' + esc(R.startTime) + ' 起跑';
  const tw = (DATA.confirmed2026 || []).map(twAthleteRow).join('');
  const twChampM = ((DATA.benchmark2025 || {}).taiwanChampions2025 || {}).men || {};
  const nr = (CR.taiwanNationalRecords) || {};

  return `
  <section class="sec" style="margin-top:26px">
    <div class="sec-head"><h2>台北馬拉松 2026</h2><span class="line"></span></div>
    <p class="sec-sub">${dateLine} · 市民廣場起步，台北田徑場終點 · 世界田徑總會金標籤賽事</p>
    <div class="panel">
      ${factRow('日期', esc(dateLine))}
      ${(TP_RACE && TP_RACE.entryStatus === 'closed') ? factRow('報名狀態', '已截止' + (TP_RACE.entryDeadline ? ' · 截止日期：' + esc(TP_RACE.entryDeadline) : '')) : ''}
      ${factRow('路線', '市民廣場起步 → 台北田徑場終點')}
      ${factRow('級別', '世界田徑總會金標籤（Gold Label）')}
      ${factRow('規模', '約 28,000 人（全馬 9,000 人），國際跑者 5,309 人（58 個國家及地區）')}
      ${factRow('冠軍獎金', '90,000 美元；破賽會紀錄 100,000 美元')}
      ${factRow('男子賽會紀錄', '<strong>' + esc(CR.men.time) + '</strong>（' + esc(CR.men.athlete) + '，' + esc(CR.men.year) + '）')}
      ${factRow('女子賽會紀錄', '<strong>' + esc(CR.women.time) + '</strong>（' + esc(CR.women.athlete) + '，' + esc(CR.women.year) + '）')}
      ${countdownChip()}
    </div>
  </section>
${preRaceSection()}
  <section class="sec" id="sec-taipei-records">
    <div class="sec-head"><h2>紀錄門檻</h2><span class="line"></span></div>
    <p class="sec-sub">男子紀錄等了六年，女子紀錄剛被改寫。</p>
    <div class="panel">
      <p style="font-size:var(--fs-3);margin:0 0 10px">今年台北馬的形勢，先看兩條線。男子紀錄 ${esc(CR.men.time)} 由 ${esc(CR.men.year)} 年維持至今。去年肯亞的 Bethwel Kibet Chumba 跑出 2:09:31，只差 13 秒，男子頭三名全部在 2:10:30 以內完賽 — 這是金標升級之後，台北馬最強一屆男子陣容留下的基準。</p>
      <p style="font-size:var(--fs-3);margin:0">女子紀錄則是全新的：去年衣索比亞的 Gadise Mulu 以 ${esc(CR.women.time)} 將舊紀錄（2:25:55）推前了 1 分 38 秒，同場亞軍 Tirfi Tsegaye 的 2:24:49 同樣快過舊紀錄。換句話說，今年女子組要挑戰的，是一條只維持了一年、而且是由兩個人一起壓出來的紀錄。</p>
    </div>
  </section>

  <section class="sec" id="sec-taipei-tw">
    <div class="sec-head"><h2>台灣組形勢</h2><span class="line"></span></div>
    <p class="sec-sub">周庭印帶著 2:20:03 回到主場。</p>
    <div class="panel">
      ${tw}
      <p style="font-size:var(--fs-3);margin:12px 0 10px">周庭印是五屆台北馬國內男子冠軍，今年 9 月在柏林跑出官方紀錄 2:20:03，將個人最佳推前了 1 分 14 秒。值得留意的是，他 6 月曾受肌腱撕裂傷困擾，柏林那場是在自評未回到最佳狀態之下跑出的成績；相隔近三個月回到主場，他的形勢是台灣男子組最完整的一條線。去年國內第一由${esc(twChampM.nameZh || '')}以 ${esc(twChampM.time || '')} 取得，這個時間就是今年國內冠軍的時間基準。</p>
      <p style="font-size:var(--fs-3);margin:0 0 10px">謝千鶴是 2024 年台北馬國內女子冠軍，個人最佳 2:40:41 是 2019 年在大阪造出的。她是里約奧運馬拉松代表，經驗在台灣女子組無人能及；不過近年她的全馬成績未回到個人最佳水平，今年的狀態是台灣女子組最大的未知數。</p>
      <p style="font-size:var(--fs-3);margin:0">至於大會的國內紀錄獎金（男子 ${esc((nr.men || {}).time || '')}／女子 ${esc((nr.women || {}).time || '')}，獎金 33 萬台幣），與現役台灣選手的最佳成績還有明顯距離 — 今年台灣組的焦點，是國內冠軍之爭本身。</p>
    </div>
  </section>
${intlSection()}
  <section class="sec" id="sec-taipei-course">

    <div class="sec-head"><h2>賽道看點</h2><span class="line"></span></div>
    <p class="sec-sub">25 公里之後才是真正的考驗。</p>
    <div class="panel">
      <p style="font-size:var(--fs-3);margin:0">台北馬前段穿過市中心，之後上環東高架，約 27 公里在南港折返，再沿基隆河河濱回到台北田徑場。去年女子冠軍 Mulu 賽後親口點名：約 25 公里一段的起伏最難跑。高架路段加折返，正正落在全馬的體力臨界點上，去年男女子組的差距都是在這一段之後拉開 — 今年看比賽，留意 25 公里到折返點這一段就夠。</p>
    </div>
    <p class="srcline">資料來源：<a href="https://worldathletics.org" target="_blank" rel="noopener">世界田徑總會</a>官方成績（2025）、<a href="https://www.taipeicitymarathon.com" target="_blank" rel="noopener">台北馬拉松官方網站</a>與 2026 台北馬拉松競賽規程、中央社、聯合新聞網、麗台運動、Don1Don。國際組邀請名單以大會正式公布為準。</p>
  </section>
${postRaceSection()}
  <section class="sec" id="sec-taipei-more">
    <div class="sec-head"><h2>其他大賽</h2><span class="line"></span></div>
    <a class="rk-linkcard" href="/schkm">
      <span class="t">渣打香港馬拉松 2027 專頁</span><br>
      <span style="color:var(--dim);font-size:13.5px">2027 年 1 月 17 日比賽 — 挑戰組達標差多少、參賽後感、下屆提醒。</span><br>
      <span class="go">入專頁 →</span>
    </a>
    <a class="rk-linkcard" href="/hakone">
      <span class="t">箱根駅伝 2027 形勢</span><br>
      <span style="color:var(--dim);font-size:13.5px">2027 年 1 月 2–3 日 — 21 隊戰力表、全名單成績。</span><br>
      <span class="go">形勢 →</span>
    </a>
  </section>`;
}

function enRow(label, value) {
  return '<div style="display:flex;gap:10px;align-items:baseline;padding:9px 0;border-top:1px solid var(--border)">'
    + '<div style="min-width:96px;font-size:var(--fs-2);color:var(--dim)">' + label + '</div>'
    + '<div style="flex:1;font-size:var(--fs-3)">' + value + '</div></div>';
}
const EN_SUMMARY = `
  <section class="sec" style="margin-top:26px">
    <div class="sec-head"><h2>Taipei Marathon 2026</h2><span class="line"></span></div>
    <p class="sec-sub">Sunday, 20 December 2026 · World Athletics Gold Label · Taipei City Hall Plaza start, Taipei Stadium finish</p>
    <div class="panel">
      ${enRow('Date', 'Sunday, 20 December 2026 — marathon assembles 06:00, starts 06:30 (limit 5:30); half marathon assembles 06:30, starts 07:00 (limit 3:00)')}
      ${(TP_RACE && TP_RACE.entryStatus === 'closed') ? enRow('Entry status', 'Closed' + (TP_RACE.entryDeadline ? ' · Entry deadline: ' + esc(TP_RACE.entryDeadline) : '')) : ''}
      ${enRow('Field', 'About 28,000 runners (9,000 marathon); 5,309 international runners from 58 countries and regions')}
      ${enRow('Prize money', 'Winner US$90,000; course-record prize US$100,000')}
      ${enRow('Course records', 'Men <strong>2:09:18</strong> (Paul Lonyangata, 2020) · Women <strong>2:24:17</strong> (Gadise Mulu, 2025)')}
      ${enRow('Bib collection', 'Taipei Expo Park (EXPO Dome, 1 Yumen Street) — Dec 17–18, 13:00–20:00; Dec 19, 11:00–18:00. Bring your receipt number and photo ID; proxy pickup is allowed. No race-day pickup — unclaimed packs mean no start.')}
      ${enRow('Bag drop', 'Marathon 04:30–06:00, Songgao Road → collect 08:30–12:30 at Taipei Stadium. Half marathon 05:00–06:30, Songzhi Road / Songshou Road → collect 08:30–10:30 near Taipei Arena MRT exit 2.')}
      ${enRow('Getting there', 'MRT first train 05:00 on race day (about every 20 minutes before 06:00): Taipei City Hall or Sun Yat-sen Memorial Hall (Bannan line), or Taipei 101 / World Trade Center (Tamsui-Xinyi line). Start and finish are in different places.')}
    </div>
  </section>`;
const TAIPEI_EN_SUBS = [
  ['<h2>台北馬拉松 2026</h2>', '<h2>Taipei Marathon 2026</h2>'],
  ['>日期</div>', '>Date</div>'],
  ['>路線</div>', '>Route</div>'],
  ['市民廣場起步 → 台北田徑場終點', 'Taipei City Hall Plaza → Taipei Stadium'],
  ['>級別</div>', '>Label</div>'],
  ['世界田徑總會金標籤（Gold Label）', 'World Athletics Gold Label'],
  ['>規模</div>', '>Field size</div>'],
  ['約 28,000 人（全馬 9,000 人），國際跑者 5,309 人（58 個國家及地區）', 'About 28,000 runners (9,000 marathon); 5,309 international runners from 58 countries and regions'],
  ['>冠軍獎金</div>', ">Winner's prize</div>"],
  ['90,000 美元；破賽會紀錄 100,000 美元', 'US$90,000; course-record prize US$100,000'],
  ['>男子賽會紀錄</div>', ">Men's course record</div>"],
  ['>女子賽會紀錄</div>', ">Women's course record</div>"],
  ['<h2>紀錄門檻</h2>', '<h2>The records in play</h2>'],
  ['<h2>台灣組形勢</h2>', '<h2>Taiwanese field</h2>'],
  ['<h2>國際組形勢</h2>', '<h2>International field</h2>'],
  ['<h3 style="margin:4px 0 2px;font-size:var(--fs-3)">男子組</h3>', '<h3 style="margin:4px 0 2px;font-size:var(--fs-3)">Men</h3>'],
  ['<h3 style="margin:16px 0 2px;font-size:var(--fs-3)">女子組</h3>', '<h3 style="margin:16px 0 2px;font-size:var(--fs-3)">Women</h3>'],
  ['<h3 style="margin:4px 0 2px;font-size:var(--fs-3)">上屆男子組受邀精英</h3>', '<h3 style="margin:4px 0 2px;font-size:var(--fs-3)">Last year\'s invited elite men</h3>'],
  ['大會尚未公布今年的邀請精英名單。以下列出上屆受邀精英跑手的實際名次與成績，作為今年形勢的對照基準。', 'The organiser has not yet announced this year\'s invited elite field. Below are last year\'s invited elites with their actual finishing places and times — the form benchmark for this year.'],
  ['名次為上屆實際名次；第 4、5 名並非受邀精英跑手，故未列入。', 'Places are the actual finishing places last year; 4th and 5th were not invited elites and are not listed.'],
  ['距離比賽尚有 ', 'Race day in '],
  [' 日</span>', ' days</span>'],
  ['今日比賽', 'Race day today'],
  ['<h3 style="margin:16px 0 2px;font-size:var(--fs-3)">上屆女子組前三名</h3>', '<h3 style="margin:16px 0 2px;font-size:var(--fs-3)">Last year\'s women\'s top three</h3>'],
  ['個人最佳 ', 'PB '],
  ['>個人最佳</div>', '>Personal best</div>'],
  ['今季最佳 ', 'Season\'s best '],
  ['註：官方紀錄以槍聲時間計：2:20:03；他的晶片時間是 2:19:56。', 'Note: the official record is the gun time, 2:20:03; his chip time was 2:19:56.'],
  ['<h2>賽道看點</h2>', '<h2>Course guide</h2>'],
  ['資料來源：<a href="https://worldathletics.org" target="_blank" rel="noopener">世界田徑總會</a>官方成績（2025）、<a href="https://www.taipeicitymarathon.com" target="_blank" rel="noopener">台北馬拉松官方網站</a>與 2026 台北馬拉松競賽規程、中央社、聯合新聞網、麗台運動、Don1Don。國際組邀請名單以大會正式公布為準。',
   'Sources: <a href="https://worldathletics.org" target="_blank" rel="noopener">World Athletics</a> official results (2025), the <a href="https://www.taipeicitymarathon.com" target="_blank" rel="noopener">official Taipei Marathon site</a> and the 2026 Taipei Marathon race regulations, CNA, UDN, LTSports and Don1Don. The invited international field is subject to the organiser\'s official announcement.'],
  ['報名狀態', 'Entry status'],
  ['已截止 · 截止日期：', 'Closed · Entry deadline: '],
  ['<h2>賽前包</h2>', '<h2>Pre-race pack</h2>'],
  ['領物資、起跑、寄袋與比賽日交通，出發前先看。', 'Bib collection, start, bag drop and race-day transport — everything you need before you set off.'],
  ['<h2>賽後</h2>', '<h2>After the race</h2>'],
  ['比賽已經完結 — 成績、相片與證書請到官方領取。', 'The race is over — results, photos and certificates are on the official pages.'],
  ['官方成績', 'Official results'],
  ['賽事相片', 'Race photos'],
  ['完賽證書', 'Finisher certificate'],
  ['跑完？留一句就得', 'Ran it? Leave a line'],
  ['<h2>其他大賽</h2>', '<h2>More big races</h2>'],
  ['渣打香港馬拉松 2027 專頁', 'Standard Chartered Hong Kong Marathon 2027'],
  ['2027 年 1 月 17 日比賽 — 挑戰組達標差多少、參賽後感、下屆提醒。', 'Race day 17 January 2027 — Challenge Group gap calculator, runner reviews, next-edition reminders.'],
  ['入專頁 →', 'Open the page →'],
  ['箱根駅伝 2027 形勢', 'Hakone Ekiden 2027 — form guide'],
  ['2027 年 1 月 2–3 日 — 21 隊戰力表、全名單成績。', '2–3 January 2027 — team strength table and full entry lists with PBs.'],
  ['形勢 →', 'Form guide →']
];
// --- English body: a single, fully English page built from the same
// data (the old approach — an English summary prepended to the Chinese
// body with string substitutions — produced two pages glued together).
const COUNTRY_EN = { KEN: 'Kenya', ETH: 'Ethiopia', ISR: 'Israel', BLR: 'Belarus', TPE: 'Taiwan' };
const countryEn = c => COUNTRY_EN[c] || c || '';
const BENCH_NOTES_EN = {
  'Jonathan Samanayo Korir': 'Marathon debut',
  'Maru Teferi': 'World Championships marathon silver medallist',
  'Gadise Mulu': 'Current course record holder'
};
function benchRowsEn(list) {
  return (list || []).map(a => {
    const note = BENCH_NOTES_EN[a.name] ? ' <span class="dchip">' + esc(BENCH_NOTES_EN[a.name]) + '</span>' : '';
    const pb = a.marathonPB ? '<div style="font-size:var(--fs-2);color:var(--dim);margin-top:2px">PB ' + esc(a.marathonPB) + '</div>' : '';
    return '<div style="display:flex;gap:10px;align-items:baseline;padding:11px 0;border-top:1px solid var(--border)">'
      + '<div style="min-width:26px;text-align:center;font-weight:800;font-size:var(--fs-4);color:var(--brand-text)">' + esc(a.place) + '</div>'
      + '<div style="flex:1;min-width:0"><div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><strong style="font-size:var(--fs-3)">' + esc(a.name) + '</strong>'
      + '<span style="font-size:var(--fs-1);color:var(--dim)">' + esc(countryEn(a.country)) + '</span>' + note + '</div>' + pb + '</div>'
      + '<div style="text-align:right"><div style="font-weight:800;font-size:var(--fs-4)">' + esc(a.time2025) + '</div>'
      + '<div style="font-size:var(--fs-1);color:var(--dim)">Last year</div></div></div>';
  }).join('');
}
const INVITED_NOTES_EN = {
  'Bethwel Kibet Chumba': 'Defending champion',
  'Winfridah Moraa Moseti': 'World Athletics Platinum Label athlete',
  'Gadise Mulu Demissie': 'Defending champion · course record holder'
};
function invitedRowsEn(list) {
  return (list || []).map(a => {
    const note = INVITED_NOTES_EN[a.name] ? '<div style="font-size:var(--fs-2);color:var(--dim);margin-top:2px">' + esc(INVITED_NOTES_EN[a.name]) + '</div>' : '';
    return '<div style="display:flex;gap:10px;align-items:baseline;padding:11px 0;border-top:1px solid var(--border)">'
      + '<div style="flex:1;min-width:0"><div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><strong style="font-size:var(--fs-3)">' + esc(a.name) + '</strong>'
      + '<span style="font-size:var(--fs-1);color:var(--dim)">' + esc(countryEn(a.country)) + '</span></div>' + note + '</div>'
      + (a.marathonPB
        ? '<div style="text-align:right"><div style="font-weight:800;font-size:var(--fs-4)">' + esc(a.marathonPB) + '</div><div style="font-size:var(--fs-1);color:var(--dim)">PB</div></div>'
        : '')
      + '</div>';
  }).join('');
}
function twAthleteRowEn(a) {
  const sb = a.sb2026 ? '<div style="font-size:var(--fs-2);color:var(--dim);margin-top:2px">Season\'s best ' + esc(a.sb2026) + '</div>' : '';
  const note = a.pbNote ? '<div style="font-size:var(--fs-2);color:var(--dim);padding:0 0 11px">Note: the official record is the gun time, 2:20:03; his chip time was 2:19:56.</div>' : '';
  return '<div style="border-top:1px solid var(--border)"><div style="display:flex;gap:10px;align-items:baseline;padding:11px 0 ' + (a.pbNote ? '0' : '11px') + '">'
    + '<div style="flex:1;min-width:0"><div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><strong style="font-size:var(--fs-3)">' + esc(a.name) + '</strong>'
    + '<span style="font-size:var(--fs-1);color:var(--dim)">' + esc(a.nameZh || '') + '</span></div>' + sb + '</div>'
    + '<div style="text-align:right"><div style="font-weight:800;font-size:var(--fs-4)">' + esc(a.marathonPB) + '</div>'
    + '<div style="font-size:var(--fs-1);color:var(--dim)">Personal best</div></div></div>' + note + '</div>';
}
function intlSectionEn() {
  const inv = (DATA && DATA.invited2026) || {};
  if (inv.published && ((inv.men || []).length || (inv.women || []).length)) {
    return `
  <section class="sec" id="sec-taipei-intl">
    <div class="sec-head"><h2>International field</h2><span class="line"></span></div>
    <p class="sec-sub">The organiser has announced this year's headline invited elites. Below are the international elites named in the official release, ordered by personal best; a complete invited roster has not been published.</p>
    <div class="panel">
      <h3 style="margin:4px 0 2px;font-size:var(--fs-3)">Men</h3>
      ${invitedRowsEn(inv.men)}
      <h3 style="margin:16px 0 2px;font-size:var(--fs-3)">Women</h3>
      ${invitedRowsEn(inv.women)}
    </div>
  </section>`;
  }
  const b = (DATA && DATA.benchmark2025) || {};
  return `
  <section class="sec" id="sec-taipei-intl">
    <div class="sec-head"><h2>International field</h2><span class="line"></span></div>
    <p class="sec-sub">The organiser has not yet announced this year's invited elite field. Below are last year's invited elites with their actual finishing places and times — the form benchmark for this year.</p>
    <div class="panel">
      <h3 style="margin:4px 0 2px;font-size:var(--fs-3)">Last year's invited elite men</h3>
      ${benchRowsEn(b.men)}
      <p class="srcline" style="margin-top:8px">Places are the actual finishing places last year; 4th and 5th were not invited elites and are not listed.</p>
      <h3 style="margin:16px 0 2px;font-size:var(--fs-3)">Last year's women's top three</h3>
      ${benchRowsEn(b.women)}
    </div>
  </section>`;
}
function postRaceSectionEn() {
  const r = TP_RACE;
  if (!r) return '';
  const day = r.endDate || r.startDate;
  if (!day || day >= hkTodayStr()) return '';
  const links = [];
  if (r.resultsUrl) links.push(['Official results', r.resultsUrl]);
  if (r.photosUrl) links.push(['Race photos', r.photosUrl]);
  if (r.certUrl) links.push(['Finisher certificate', r.certUrl]);
  if (!links.length) return '';
  const btns = links.map(l => '<a class="btn btn-line" href="' + esc(l[1]) + '" target="_blank" rel="noopener" style="text-decoration:none">' + l[0] + ' ↗</a>').join('')
    + '<a class="btn btn-red" href="/race/taipei-marathon-2026?cmt=1" style="text-decoration:none">Ran it? Leave a line</a>';
  return `
  <section class="sec" id="sec-taipei-postrace">
    <div class="sec-head"><h2>After the race</h2><span class="line"></span></div>
    <p class="sec-sub">The race is over — results, photos and certificates are on the official pages.</p>
    <div class="panel"><div style="display:flex;gap:10px;flex-wrap:wrap">${btns}</div></div>
  </section>`;
}
function countdownChipEn() {
  if (!DATA || !DATA.race || !DATA.race.date) return '';
  const days = Math.round((new Date(DATA.race.date + 'T12:00:00') - new Date(hkTodayStr() + 'T12:00:00')) / 86400000);
  if (days > 0) return '<div style="margin-top:10px"><span class="dchip">Race day in ' + days + (days === 1 ? ' day' : ' days') + '</span></div>';
  if (days === 0) return '<div style="margin-top:10px"><span class="dchip">Race day today</span></div>';
  return '';
}
function buildBodyEn() {
  if (!DATA || !DATA.race) return '';
  const CR = DATA.courseRecords || {};
  const tw = (DATA.confirmed2026 || []).map(twAthleteRowEn).join('');
  const twChampM = ((DATA.benchmark2025 || {}).taiwanChampions2025 || {}).men || {};
  const nr = (CR.taiwanNationalRecords) || {};
  return EN_SUMMARY.replace('</div>\n  </section>', countdownChipEn() + '</div>\n  </section>') + `
  <section class="sec" id="sec-taipei-records">
    <div class="sec-head"><h2>The records in play</h2><span class="line"></span></div>
    <p class="sec-sub">The men's record has stood for six years; the women's record has just been rewritten.</p>
    <div class="panel">
      <p style="font-size:var(--fs-3);margin:0 0 10px">Two lines frame this year's Taipei Marathon. The men's record of ${esc(CR.men.time)} has stood since ${esc(CR.men.year)}. Last year Kenya's Bethwel Kibet Chumba ran 2:09:31 — just 13 seconds away — and all three men's podium finishers came home inside 2:10:30: the benchmark left by the strongest men's field Taipei has fielded since its Gold Label upgrade.</p>
      <p style="font-size:var(--fs-3);margin:0">The women's record is brand new: last year Ethiopia's Gadise Mulu ran ${esc(CR.women.time)}, taking 1 minute 38 seconds off the old record (2:25:55), and runner-up Tirfi Tsegaye's 2:24:49 also beat the old mark. The women's record to chase this year has stood for only a year — and was pressed out by two runners together.</p>
    </div>
  </section>

  <section class="sec" id="sec-taipei-tw">
    <div class="sec-head"><h2>Taiwanese field</h2><span class="line"></span></div>
    <p class="sec-sub">Chou Ting-yin returns home carrying a 2:20:03.</p>
    <div class="panel">
      ${tw}
      <p style="font-size:var(--fs-3);margin:12px 0 10px">Chou Ting-yin is a five-time Taipei Marathon domestic men's champion. In Berlin this September he ran an official 2:20:03, improving his personal best by 1 minute 14 seconds. Notably, a tendon tear troubled him in June, and Berlin was run, by his own assessment, below his best condition; back on home ground almost three months later, his is the most complete form line in the Taiwanese men's field. Last year's domestic title went to ${esc(twChampM.name || '')} in ${esc(twChampM.time || '')} — that time is this year's domestic-title benchmark.</p>
      <p style="font-size:var(--fs-3);margin:0 0 10px">Hsieh Chien-ho was the 2024 Taipei Marathon domestic women's champion; her personal best of 2:40:41 dates from Osaka in 2019. A Rio Olympic marathon representative, her experience is unmatched in the Taiwanese women's field — but her recent marathon results have not returned to personal-best level, and her current form is the biggest unknown in the field.</p>
      <p style="font-size:var(--fs-3);margin:0">The organiser's national-record bonus (men ${esc((nr.men || {}).time || '')} / women ${esc((nr.women || {}).time || '')}, NT$330,000) remains well beyond the best marks of current Taiwanese runners — this year, the Taiwanese story is the domestic title fight itself.</p>
    </div>
  </section>
${intlSectionEn()}
  <section class="sec" id="sec-taipei-course">
    <div class="sec-head"><h2>Course guide</h2><span class="line"></span></div>
    <p class="sec-sub">The real test starts after 25 kilometres.</p>
    <div class="panel">
      <p style="font-size:var(--fs-3);margin:0">The Taipei course crosses the city centre early, then climbs onto the Huandong elevated road, turns at Nangang at around 27 kilometres, and follows the Keelung River riverside back to Taipei Stadium. Last year's women's champion Mulu named it herself after the race: the undulating stretch at around 25 kilometres is the hardest to run. The elevated section and the turnaround land exactly on the marathon's physical tipping point, and last year both the men's and women's races broke open after that stretch — watch from 25 kilometres to the turnaround and you have the race.</p>
    </div>
    <p class="srcline">Sources: <a href="https://worldathletics.org" target="_blank" rel="noopener">World Athletics</a> official results (2025), the <a href="https://www.taipeicitymarathon.com" target="_blank" rel="noopener">official Taipei Marathon site</a> and the 2026 Taipei Marathon race regulations, CNA, UDN, LTSports and Don1Don. The invited international field is subject to the organiser's official announcement.</p>
  </section>
${postRaceSectionEn()}
  <section class="sec" id="sec-taipei-more">
    <div class="sec-head"><h2>More big races</h2><span class="line"></span></div>
    <a class="rk-linkcard" href="/schkm">
      <span class="t">Standard Chartered Hong Kong Marathon 2027</span><br>
      <span style="color:var(--dim);font-size:13.5px">Race day 17 January 2027 — Challenge Group gap calculator, runner reviews, next-edition reminders.</span><br>
      <span class="go">Open the page →</span>
    </a>
    <a class="rk-linkcard" href="/hakone">
      <span class="t">Hakone Ekiden 2027 — form guide</span><br>
      <span style="color:var(--dim);font-size:13.5px">2–3 January 2027 — team strength table and full entry lists with PBs.</span><br>
      <span class="go">See the form guide →</span>
    </a>
  </section>`;
}

const _taipeiCache = {};
function buildTaipei(lang) {
  lang = (lang === 'en' || lang === 'zh-cn' || lang === 'ko' || lang === 'ja') ? lang : 'zh';
  const cacheKey = lang + ':' + hkTodayStr();
  if (_taipeiCache[cacheKey]) return _taipeiCache[cacheKey];
  let body = buildBody();
  let title = 'ALLEZ — 台北馬拉松 2026｜精英形勢前瞻';
  if (lang === 'en') {
    title = 'ALLEZ — Taipei Marathon 2026 | Elite form preview';
    body = buildBodyEn();
  }
  const html = shell.page({
    title: title,
    page: 'taipei',
    active: 'races',
    lang: lang,
    body: body,
    path: '/taipei',
    desc: lang === 'en' ? 'Taipei Marathon 2026 elite form preview: elite field, course records and course highlights.' : '台北馬拉松 2026 精英形勢前瞻：精英陣容、賽會紀錄與賽道看點。',
    ogDesc: lang === 'en' ? 'Taipei Marathon 2026 elite form preview: elite field, course records and course highlights.' : '台北馬拉松 2026 精英形勢前瞻：精英陣容、賽會紀錄與賽道看點。'
  });
  _taipeiCache[cacheKey] = html;
  return html;
}
module.exports = { build: buildTaipei, html: buildTaipei('zh') };
