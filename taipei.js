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

function invitedRows(list) {
  return (list || []).map(a => {
    const nm = a.nameZh
      ? '<strong style="font-size:var(--fs-3)">' + esc(a.nameZh) + '</strong><span style="font-size:var(--fs-1);color:var(--dim)">' + esc(a.name) + '</span>'
      : '<strong style="font-size:var(--fs-3)">' + esc(a.name) + '</strong>';
    const note = a.note ? '<div style="font-size:var(--fs-2);color:var(--dim);margin-top:2px">' + esc(a.note) + '</div>' : '';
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
    <p class="sec-sub">大會已公佈今年嘅邀請精英名單。以下按個人最佳成績整理，俾大家對照各人嘅底子同近況。</p>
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
    <p class="sec-sub">金標賽事按世界田徑總會規例，會邀請標籤精英出賽；台北馬嘅完整邀請名單，按慣例由大會喺賽前記者會公佈。上屆嘅陣容深度，已經寫清楚呢場比賽嘅競爭水平 — 以下係上屆頒獎台成績，係今年形勢嘅對照基準。</p>
    <div class="panel">
      <h3 style="margin:4px 0 2px;font-size:var(--fs-3)">上屆男子組前列</h3>
      ${benchRows(b.men)}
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
    + '<a class="btn btn-red" href="/race/taipei-marathon-2026?cmt=1" style="text-decoration:none">寫低你嘅參賽後感</a>';
  return `
  <section class="sec" id="sec-taipei-postrace">
    <div class="sec-head"><h2>賽後</h2><span class="line"></span></div>
    <p class="sec-sub">比賽已經完結 — 成績、相片同證書去返官方度攞。</p>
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
  const blocks = ['expo', 'start', 'bagDrop', 'transport'].map(k => {
    const b = PRERACE[k];
    if (!b || !b.rows || !b.rows.length) return '';
    return '<h3 style="margin:16px 0 2px;font-size:var(--fs-3)">' + esc(b.title) + '</h3>'
      + b.rows.map(rw => factRow(rw[0], esc(rw[1]))).join('');
  }).join('');
  if (!blocks) return '';
  return `
  <section class="sec" id="sec-taipei-prerace">
    <div class="sec-head"><h2>賽前包</h2><span class="line"></span></div>
    <p class="sec-sub">領物資、起跑、寄袋、比賽日交通 — 出發前睇呢一版就夠。</p>
    <div class="panel">${blocks}
    </div>
    <p class="srcline">${esc(PRERACE.sourcesLine || '')}</p>
  </section>`;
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
      ${factRow('路線', '市民廣場起步 → 台北田徑場終點')}
      ${factRow('級別', '世界田徑總會金標籤（Gold Label）')}
      ${factRow('規模', '約 28,000 人（全馬 9,000 人），國際跑者逾 5,100 人')}
      ${factRow('冠軍獎金', '90,000 美元；破賽會紀錄 100,000 美元')}
      ${factRow('男子賽會紀錄', '<strong>' + esc(CR.men.time) + '</strong>（' + esc(CR.men.athlete) + '，' + esc(CR.men.year) + '）')}
      ${factRow('女子賽會紀錄', '<strong>' + esc(CR.women.time) + '</strong>（' + esc(CR.women.athlete) + '，' + esc(CR.women.year) + '）')}
    </div>
  </section>

  <section class="sec" id="sec-taipei-records">
    <div class="sec-head"><h2>紀錄門檻</h2><span class="line"></span></div>
    <p class="sec-sub">男子紀錄等咗六年，女子紀錄啱啱被改寫。</p>
    <div class="panel">
      <p style="font-size:var(--fs-3);margin:0 0 10px">今年台北馬嘅形勢，先睇兩條線。男子紀錄 ${esc(CR.men.time)} 由 ${esc(CR.men.year)} 年掛到而家。舊年肯亞嘅 Bethwel Kibet Chumba 跑出 2:09:31，只差 13 秒，男子頭三名全部喺 2:10:30 以內完賽 — 呢個係金標升級之後，台北馬最硬一屆男子陣容留落嚟嘅基準。</p>
      <p style="font-size:var(--fs-3);margin:0">女子紀錄就係全新嘅：舊年衣索比亞嘅 Gadise Mulu 以 ${esc(CR.women.time)} 將舊紀錄（2:25:55）推前咗 1 分 38 秒，同場亞軍 Tirfi Tsegaye 嘅 2:24:49 同樣快過舊紀錄。換句話講，今年女子組要挑戰嘅，係一條只掛咗一年、而且係由兩個人一齊壓出嚟嘅紀錄。</p>
    </div>
  </section>

  <section class="sec" id="sec-taipei-tw">
    <div class="sec-head"><h2>台灣組形勢</h2><span class="line"></span></div>
    <p class="sec-sub">周庭印帶住 2:20:03 返主場。</p>
    <div class="panel">
      ${tw}
      <p style="font-size:var(--fs-3);margin:12px 0 10px">周庭印係五屆台北馬國內男子冠軍，今年 9 月喺柏林跑出官方紀錄 2:20:03，將個人最佳推前咗 1 分 14 秒。值得留意嘅係，佢 6 月曾經受肌腱撕裂傷困擾，柏林嗰場係喺自評未返到最佳狀態之下跑出嚟嘅成績；相隔近三個月返到主場，佢嘅形勢係台灣男子組最完整嘅一條線。舊年國內第一由${esc(twChampM.nameZh || '')}以 ${esc(twChampM.time || '')} 攞到，呢個時間就係今年國內冠軍嘅時間基準。</p>
      <p style="font-size:var(--fs-3);margin:0 0 10px">謝千鶴係 2024 年台北馬國內女子冠軍，個人最佳 2:40:41 係 2019 年喺大阪造出嘅。佢係里約奧運馬拉松代表，經驗喺台灣女子組無人能及；不過近年佢嘅全馬成績未返到個人最佳水平，今年嘅狀態係台灣女子組最大嘅未知數。</p>
      <p style="font-size:var(--fs-3);margin:0">至於大會嘅國內紀錄獎金（男子 ${esc((nr.men || {}).time || '')}／女子 ${esc((nr.women || {}).time || '')}，獎金 33 萬台幣），同現役台灣選手嘅最佳成績仲有明顯距離 — 今年台灣組嘅戲肉，係國內冠軍之爭本身。</p>
    </div>
  </section>
${intlSection()}
  <section class="sec" id="sec-taipei-course">
    <div class="sec-head"><h2>賽道睇點</h2><span class="line"></span></div>
    <p class="sec-sub">25 公里之後先係真章。</p>
    <div class="panel">
      <p style="font-size:var(--fs-3);margin:0">台北馬前段穿過市中心，之後上環東高架，約 27 公里喺南港折返，再沿基隆河河濱返到台北田徑場。舊年女子冠軍 Mulu 賽後親口點名：約 25 公里一段嘅起伏最難跑。高架路段加折返，正正落喺全馬嘅體力臨界點上面，舊年男女子組嘅差距都係喺呢一段之後拉開 — 今年睇比賽，盯住 25 公里到折返點呢一段就夠。</p>
    </div>
    <p class="srcline">資料來源：世界田徑總會官方成績（2025）、2026 台北馬拉松競賽規程、中央社、聯合新聞網、麗台運動、Don1Don。國際組邀請名單以大會正式公布為準。</p>
  </section>
${preRaceSection()}
${postRaceSection()}
  <section class="sec" id="sec-taipei-more">
    <div class="sec-head"><h2>其他大賽</h2><span class="line"></span></div>
    <a class="rk-linkcard" href="/schkm">
      <span class="t">渣打香港馬拉松 2027 專頁</span><br>
      <span style="color:var(--dim);font-size:13.5px">2027 年 1 月 17 日比賽 — 挑戰組達標差幾多、參賽後感、下屆提醒。</span><br>
      <span class="go">入專頁 →</span>
    </a>
    <a class="rk-linkcard" href="/hakone">
      <span class="t">箱根駅伝 2027 形勢</span><br>
      <span style="color:var(--dim);font-size:13.5px">2027 年 1 月 2–3 日 — 21 隊戰力表、全名單成績。</span><br>
      <span class="go">睇形勢 →</span>
    </a>
  </section>`;
}

const html = shell.page({
  title: 'ALLEZ — 台北馬拉松 2026｜精英形勢前瞻',
  page: 'taipei',
  active: 'races',
  body: buildBody()
});
module.exports = html;
