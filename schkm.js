// ALLEZ — 渣打香港馬拉松 2027 專頁 (SCHKM hub), served by server.js at
// /schkm. Approved proposal 提案一 (2026-12-14). The page assembles only
// existing components: the race's own card (rendered client-side by
// shell.js into #schkm-card, 後感 box included), the shared 差幾多
// calculator panel (shell.CALC_PANEL, defaulted to the 挑戰組 standard),
// and the standard reminder capture. Facts come only from races.json.
//
// Copyright rules for this page (Lau, 2026-12-14): no official logo, key
// visual or sponsor graphics; the event name is used factually only; all
// copy is our own words; no organiser/photographer photos (the card's
// UGC-consent / CC slots stay as they are); 百傑 stays a link, never data.
const fs = require('fs');
const path = require('path');
const shell = require('./shell');

const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'races.json'), 'utf8'));
const R = (DATA.races || []).find(r => r.sourceKey === 'schkm-2027') || {};
const CHECKED = DATA.sourceLastCheckedAt ? String(DATA.sourceLastCheckedAt).slice(0, 10) : '';

// --- 賽道分析 (course analysis v1, 2026-12-14): route + elevation profile
// from course-schkm.json — a separate data file the weekly races.json
// refresh never touches. Route digitised by ALLEZ from the official route
// sequence (no official map/GPX copied); elevation is an SRTM terrain
// model (OpenTopoData), NOT road measurement — bridge decks and tunnels
// cannot be read from terrain data, so those segments publish no gradient
// figures and the chart shades them as 約數 spans. Guarded load: if the
// file is missing the section simply does not render.
let COURSE = null;
try { COURSE = JSON.parse(fs.readFileSync(path.join(__dirname, 'course-schkm.json'), 'utf8')); } catch (e) { COURSE = null; }

function courseSection() {
  if (!COURSE || !COURSE.elevation || !Array.isArray(COURSE.elevation.profile)) return '';
  const E = COURSE.elevation;
  const prof = E.profile;
  const totalKm = COURSE.distanceKm || 42.195;
  const W = 720, H = 216, padL = 36, padR = 10, padT = 18, padB = 26;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  let lo = Math.min.apply(null, prof.map(p => p.ele)), hi = Math.max.apply(null, prof.map(p => p.ele));
  const yMin = Math.floor((lo - 4) / 10) * 10, yMax = Math.ceil((hi + 4) / 10) * 10;
  const X = km => padL + (km / totalKm) * plotW;
  const Y = ele => padT + ((yMax - ele) / (yMax - yMin)) * plotH;
  let svg = '';
  // bridge / tunnel spans (terrain data cannot read them — shaded, labelled)
  const shortName = n => n.replace('（去程）', '').replace('（回程）', '').replace('西區海底隧道', '西隧');
  (COURSE.spans || []).forEach(s => {
    svg += '<rect x="' + X(s.kmFrom).toFixed(1) + '" y="' + padT + '" width="' + Math.max(2, X(s.kmTo) - X(s.kmFrom)).toFixed(1) + '" height="' + plotH + '" fill="var(--warn)" opacity="0.13"/>';
    svg += '<text x="' + ((X(s.kmFrom) + X(s.kmTo)) / 2).toFixed(1) + '" y="' + (padT - 5) + '" font-size="10" fill="var(--warn-text)" text-anchor="middle">' + esc(shortName(s.name)) + '</text>';
  });
  // y gridlines
  for (let e = yMin; e <= yMax; e += 20) {
    svg += '<line x1="' + padL + '" y1="' + Y(e).toFixed(1) + '" x2="' + (W - padR) + '" y2="' + Y(e).toFixed(1) + '" stroke="var(--border)" stroke-width="' + (e === 0 ? 1.4 : 0.7) + '"/>';
    svg += '<text x="' + (padL - 5) + '" y="' + (Y(e) + 3).toFixed(1) + '" font-size="10" fill="var(--dim)" text-anchor="end">' + e + '</text>';
  }
  // x gridlines / km labels
  for (let k = 0; k <= 40; k += 5) {
    svg += '<line x1="' + X(k).toFixed(1) + '" y1="' + padT + '" x2="' + X(k).toFixed(1) + '" y2="' + (padT + plotH) + '" stroke="var(--border)" stroke-width="0.5" opacity="0.6"/>';
    svg += '<text x="' + X(k).toFixed(1) + '" y="' + (H - 8) + '" font-size="10" fill="var(--dim)" text-anchor="middle">' + k + '</text>';
  }
  svg += '<text x="' + X(totalKm).toFixed(1) + '" y="' + (H - 8) + '" font-size="10" fill="var(--dim)" text-anchor="end">42.2 公里</text>';
  // profile area + line
  const pts = prof.map(p => X(p.km).toFixed(1) + ',' + Y(p.ele).toFixed(1)).join(' ');
  svg += '<polygon points="' + X(0).toFixed(1) + ',' + Y(yMin).toFixed(1) + ' ' + pts + ' ' + X(totalKm).toFixed(1) + ',' + Y(yMin).toFixed(1) + '" fill="var(--brand-tint)"/>';
  svg += '<polyline points="' + pts + '" fill="none" stroke="var(--brand)" stroke-width="2" stroke-linejoin="round"/>';
  // highest point marker (terrain estimate)
  if (E.max) {
    svg += '<circle cx="' + X(E.max.km).toFixed(1) + '" cy="' + Y(E.max.eleM).toFixed(1) + '" r="3.2" fill="var(--brand)"/>';
    svg += '<text x="' + X(E.max.km).toFixed(1) + '" y="' + (Y(E.max.eleM) - 7).toFixed(1) + '" font-size="10.5" font-weight="700" fill="var(--brand-text)" text-anchor="middle">地形最高 ≈ ' + Math.round(E.max.eleM) + ' 米</text>';
  }
  const chart = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block" role="img" aria-label="渣馬全馬賽道高低剖面圖（地形模型估算）">' + svg + '</svg>';

  const noStatsLine = s => s.kind === 'bridge'
    ? '橋面高度唔喺地形數據入面 — 呢段唔出高度／斜度數字'
    : s.kind === 'tunnel'
      ? '隧道喺地底／海底，地形數據讀到嘅係上面嘅地形 — 呢段唔出高度／斜度數字'
      : '呢段嘅上斜主要喺隧道入面發生，地形數據讀唔到 — 唔出斜度數字';
  const fmtSigned = v => (v > 0 ? '+' : '') + v;
  const segRows = (COURSE.segments || []).map(s => {
    const stats = (s.elevationChangeM == null)
      ? '<div style="font-size:var(--fs-2);color:var(--warn-text);font-weight:700;margin-top:2px">' + esc(noStatsLine(s)) + '</div>'
      : '<div style="font-size:var(--fs-2);color:var(--dim);margin-top:2px">高低差 ' + fmtSigned(s.elevationChangeM) + ' 米 · 平均斜度 ' + fmtSigned(s.avgGradientPct) + '% · 最斜一段約 ' + s.maxGradientPct + '%' + (s.approx ? '（地形估算）' : '') + '</div>';
    return '<div style="padding:10px 0;border-top:1px solid var(--border)">'
      + '<div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><span class="dchip">約 ' + s.kmFrom + '–' + s.kmTo + ' 公里</span><strong style="font-size:var(--fs-3)">' + esc(s.name) + '</strong>'
      + (s.approx ? '<span class="badge" style="background:var(--surface-alt);color:var(--warn-text)">約數</span>' : '') + '</div>'
      + stats
      + '<div style="font-size:var(--fs-2);margin-top:2px">' + esc(s.note || '') + '</div></div>';
  }).join('');

  return `
  <section class="sec" id="sec-schkm-course">
    <div class="sec-head"><h2>賽道分析</h2><span class="line"></span></div>
    <p class="sec-sub">全馬賽道高低剖面同分段拆解 — 邊段上斜、邊段係橋同隧道，賽前心裡有數。高度嚟自 SRTM 地形模型估算，唔係路面實測；橋面同隧道高度讀唔到，相關路段已標明「約數」而且唔出斜度數字（點解，睇每段說明）。</p>
    <div class="panel">
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <span class="dchip">總爬升 ≈ ${E.totalAscentM} 米（地形估算）</span>
        <span class="dchip">總下降 ≈ ${E.totalDescentM} 米（地形估算）</span>
        <span class="dchip">橙色段 = 橋／隧道（約數）</span>
      </div>
      ${chart}
      ${segRows}
      <p class="srcline">路線：${esc(COURSE.routeNote || '')}<br>高度來源：${esc(E.source || '')}（取樣日期 ${esc(E.sampledAt || '')}）。${esc(E.resolutionNote || '')}${esc(E.processingNote || '')}<br>${esc(COURSE.digitisingNote || '')}</p>
    </div>
  </section>`;
}
const COURSE_SECTION = courseSection();

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function fmtYMD(iso) {
  if (!iso) return '';
  const p = String(iso).slice(0, 10).split('-');
  return p.length < 3 ? '' : Number(p[0]) + ' 年 ' + Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日';
}
const WD = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
const raceDay = R.startDate ? fmtYMD(R.startDate) + '（' + WD[new Date(R.startDate + 'T12:00:00').getDay()] + '）' : '日期待公佈';
const introLine = [raceDay, R.venue || '', R.eventsNote || ''].filter(Boolean).join(' · ');
const dlLine = R.entryDeadline ? fmtYMD(R.entryDeadline) : '';

const BODY = `
  <section class="sec" style="margin-top:26px">
    <div class="sec-head"><h2>渣打香港馬拉松 2027</h2><span class="line"></span></div>
    <p class="sec-sub">${esc(introLine)}</p>
    <div class="rk-attr"><strong>非官方資訊頁：</strong>呢一頁係 ALLEZ 自行整理嘅資訊頁，同主辦單位（${esc(R.organiser || '大會')}）、賽事贊助商同任何官方機構都冇關係，亦唔代表得到佢哋認可。賽事名稱只用嚟講明係邊一場比賽；資料嚟自官方公布，我哋用自己嘅文字重新整理 — 日期、費用同資格要求，一律以官方最新公布為準。</div>
  </section>

  <section class="sec" id="sec-schkm-card">
    <div class="sec-head"><h2>賽事一覽</h2><span class="line"></span></div>
    <p class="sec-sub">日期、費用、報名方法同逐步教學，都喺呢張卡入面 — 撳「詳情」同「教我點報名」睇晒。</p>
    <div class="grid" id="schkm-card"><p style="color:var(--dim);font-size:13.5px">載入緊…</p></div>
  </section>
${COURSE_SECTION}
  <section class="sec" id="sec-schkm-calc">
    <div class="sec-head"><h2>挑戰組・差幾多</h2><span class="line"></span></div>
    <p class="sec-sub">挑戰組按年齡組別設定達標時間，要喺大會指定期間內、喺認可賽事以淨時間（Net Time）做到先算。入返你嘅 PB，揀返距離、組別同年齡組別，即刻知差幾多 — 計數機已經幫你揀定「渣馬挑戰組達標」。</p>
    ${shell.CALC_PANEL}
  </section>

  <section class="sec" id="sec-schkm-reviews">
    <div class="sec-head"><h2>參賽後感</h2><span class="line"></span></div>
    <p class="sec-sub">跑過渣馬嘅人點睇呢場比賽 — 賽道、水站、寄袋、交通，逐項有分。未跑過嘅，睇人哋點講先決定下屆報唔報。</p>
    <div class="panel">
      <div class="card-stars" data-starsfor="schkm-2027"></div>
      <div id="schkm-cmt-slot"></div>
    </div>
  </section>

  <section class="sec" id="sec-schkm-remind">
    <div class="sec-head"><h2>下屆提提你</h2><span class="line"></span></div>
    <p class="sec-sub">2027 屆公眾抽籤已經喺 ${esc(dlLine)} 截止。留低 email，下屆渣馬有報名消息，我哋提你，唔使自己日日查。</p>
    <div id="schkm-remind"></div>
  </section>
`;

let html = shell.page({
  title: 'ALLEZ — 渣打香港馬拉松 2027 專頁',
  page: 'schkm',
  active: 'races',
  body: BODY
});
// per-race share preview (generated text card, no official imagery)
html = html.split('https://allez-kc43.onrender.com/og.svg').join('https://allez-kc43.onrender.com/og/race/schkm-2027.svg');
module.exports = html;
