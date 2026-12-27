// ALLEZ — 渣打香港馬拉松 2027 專頁 (SCHKM hub), served by server.js at
// /schkm. Approved proposal 提案一 (2026-12-14). The page assembles only
// existing components: the race's own card (rendered client-side by
// shell.js into #schkm-card, 後感 box included), the shared 差多少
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


// --- EN translations for the course section (R236, 2026-12-27): our own
// copy translated; no new facts. Keyed by the stored Chinese strings so a
// missing entry falls back visibly instead of silently staying Chinese.
const SEG_EN = {
  '市區起步：彌敦道 → 亞皆老街': ['City start: Nathan Road → Argyle Street', 'Flat city streets, crowded at the start — no need to surge; save your legs for the bridges and tunnels later.'],
  '上橋引道：連翔道 → 西九龍公路': ['Bridge approach: Lin Cheung Road → West Kowloon Highway', 'Leaving the city streets, the course climbs onto the expressway approach ramps.'],
  '西九龍公路：深水埗 → 美孚': ['West Kowloon Highway: Sham Shui Po → Mei Foo', 'An elevated stretch along the West Kowloon Highway towards the Tsing Sha Highway — still early-race distance; hold your rhythm.'],
  '昂船洲大橋及引道': ['Stonecutters Bridge and approach', 'The first big bridge of the course; the climb onto it is the main uphill of the first half — build the effort gradually rather than racing others.'],
  '青沙公路（青衣東）': ['Tsing Sha Highway (Tsing Yi East)', 'A short stretch of the Tsing Sha Highway on Tsing Yi East, just before the Nam Wan Tunnel.'],
  '南灣隧道': ['Nam Wan Tunnel', 'A short tunnel; after it, the course climbs onto the Tsing Yi West Viaduct.'],
  '青衣西高架・青馬大橋折返': ['Tsing Yi West Viaduct · Tsing Ma Bridge turnaround', 'Out of the tunnel, the course heads north along the Tsing Yi West Viaduct — the most noticeable climb of the first half. It turns around at the Tsing Yi North-West Interchange, with the Tsing Ma Bridge in view, but does not cross it.'],
  '青沙公路回程 → 青朗公路入口': ['Tsing Sha Highway (return) → Tsing Long Highway entrance', 'After the turnaround, the stretch leaving Tsing Yi towards the Ting Kau Bridge.'],
  '汀九橋來回・汀九折返': ['Ting Kau Bridge out-and-back · Ting Kau turnaround', 'Across the Ting Kau Bridge to the Ting Kau turnaround and back the same way — bridge deck in both directions, one of the higher stretches of the course; just hold your rhythm.'],
  '長青公路（青衣東南）': ['Cheung Ching Highway (Tsing Yi South-East)', 'Along the Cheung Ching Highway after the Ting Kau Bridge, just before the Cheung Tsing Tunnel.'],
  '長青隧道': ['Cheung Tsing Tunnel', 'Through the Cheung Tsing Tunnel; on exit the course joins the Tsing Kwai Highway back towards Mei Foo.'],
  '出隧道後：青葵公路 → 美孚': ['After the tunnel: Tsing Kwai Highway → Mei Foo', 'South along the Tsing Kwai Highway after the Cheung Tsing Tunnel, back towards Mei Foo and West Kowloon, ready to rejoin the return expressway.'],
  '西九龍公路回程': ['West Kowloon Highway (return)', 'Flat, straight expressway — settle your breathing and get ready for the Western Harbour Crossing.'],
  '西隧收費廣場／入口': ['Western Harbour Crossing toll plaza / entrance', 'The toll plaza and approach road before the Western Harbour Crossing; the descent starts inside the tunnel.'],
  '西區海底隧道': ['Western Harbour Crossing', 'The Western Harbour Crossing is the deepest stretch of the course; its lowest point is below sea level, published by the organiser at about −30 m.'],
  '西隧出口上斜': ['Climb out of the Western Harbour Crossing', 'The most famous tough stretch of the course: from the organiser-published lowest point inside the tunnel (about −30 m) you climb all the way back to street level, then up the Connaught Road West flyover after exiting. Save something for this — do not empty the tank inside the tunnel.'],
  '中環 → 灣仔海旁': ['Central → Wan Chai waterfront', 'Flat waterfront roads around Lung Wo Road and Convention Avenue, with the crowds starting to build.'],
  '最後 1.5 公里：駱克道 → 維園': ['Final 1.5 km: Lockhart Road → Victoria Park', 'Lockhart Road, Hennessy Road, Yee Wo Street and Sugar Street into Victoria Park — flat and straight, all the way to the finish.']
};
const SPAN_EN = {
  '昂船洲大橋': 'Stonecutters Bridge',
  '南灣隧道': 'Nam Wan Tunnel',
  '汀九橋（去程）': 'Ting Kau Bridge (outbound)',
  '汀九橋（回程）': 'Ting Kau Bridge (return)',
  '長青隧道': 'Cheung Tsing Tunnel',
  '西區海底隧道': 'Western Harbour Crossing'
};

function courseSection(lang) {
  const EN = lang === 'en';
  if (!COURSE || !COURSE.elevation || !Array.isArray(COURSE.elevation.profile)) return '';
  const E = COURSE.elevation;
  const prof = E.profile;
  const totalKm = COURSE.distanceKm || 42.195;
  const W = 720, H = 216, padL = 36, padR = 10, padT = 18, padB = 26;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  let lo = Math.min.apply(null, prof.map(p => p.ele)), hi = Math.max.apply(null, prof.map(p => p.ele));
  let yMin = Math.floor((lo - 4) / 10) * 10;
  const yMax = Math.ceil((hi + 4) / 10) * 10;
  // The terrain model cannot read the Western Harbour Crossing's road
  // deck; the organiser's published lowest point there is about -30 m.
  // The chart extends its axis to carry that official marker, so the
  // chart and the segment notes can never tell two different stories.
  const whcSpan = (COURSE.spans || []).find(sp => sp.type === 'tunnel' && sp.name.indexOf('西區海底隧道') >= 0);
  if (whcSpan) yMin = Math.min(yMin, -40);
  const X = km => padL + (km / totalKm) * plotW;
  const Y = ele => padT + ((yMax - ele) / (yMax - yMin)) * plotH;
  let svg = '';
  // bridge / tunnel spans (terrain data cannot read them — shaded, labelled)
  const shortName = n => EN ? (SPAN_EN[n] || n) : n.replace('西區海底隧道', '西隧');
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
  svg += '<text x="' + X(totalKm).toFixed(1) + '" y="' + (H - 8) + '" font-size="10" fill="var(--dim)" text-anchor="end">' + (EN ? '42.2 km' : '42.2 公里') + '</text>';
  // profile area + line
  const pts = prof.map(p => X(p.km).toFixed(1) + ',' + Y(p.ele).toFixed(1)).join(' ');
  svg += '<polygon points="' + X(0).toFixed(1) + ',' + Y(yMin).toFixed(1) + ' ' + pts + ' ' + X(totalKm).toFixed(1) + ',' + Y(yMin).toFixed(1) + '" fill="var(--brand-tint)"/>';
  svg += '<polyline points="' + pts + '" fill="none" stroke="var(--brand)" stroke-width="2" stroke-linejoin="round"/>';
  // highest point marker (terrain estimate)
  if (E.max) {
    svg += '<circle cx="' + X(E.max.km).toFixed(1) + '" cy="' + Y(E.max.eleM).toFixed(1) + '" r="3.2" fill="var(--brand)"/>';
    svg += '<text x="' + X(E.max.km).toFixed(1) + '" y="' + (Y(E.max.eleM) - 7).toFixed(1) + '" font-size="10.5" font-weight="700" fill="var(--brand-text)" text-anchor="middle">' + (EN ? 'Highest point ≈ ' : '最高點 ≈ ') + Math.round(E.max.eleM) + (EN ? ' m' : ' 米') + '</text>';
  }
  if (whcSpan) {
    const wx = (X(whcSpan.kmFrom) + X(whcSpan.kmTo)) / 2;
    svg += '<line x1="' + X(whcSpan.kmFrom).toFixed(1) + '" y1="' + Y(-30).toFixed(1) + '" x2="' + X(whcSpan.kmTo).toFixed(1) + '" y2="' + Y(-30).toFixed(1) + '" stroke="var(--warn-text)" stroke-width="1.2" stroke-dasharray="4 3"/>';
    svg += '<circle cx="' + wx.toFixed(1) + '" cy="' + Y(-30).toFixed(1) + '" r="3.2" fill="var(--warn-text)"/>';
    svg += '<text x="' + wx.toFixed(1) + '" y="' + (Y(-30) + 14).toFixed(1) + '" font-size="10.5" font-weight="700" fill="var(--warn-text)" text-anchor="middle">' + (EN ? 'Western Harbour Crossing road surface lowest point (organiser-published) ≈ −30 m' : '西隧路面最低點（大會公布）≈ −30 米') + '</text>';
  }
  const chart = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block" role="img" ' + (EN ? 'aria-label="SCHKM full marathon course elevation profile"' : 'aria-label="渣馬全馬賽道高低剖面圖"') + '>' + svg + '</svg>';

  const fmtSigned = v => (v > 0 ? '+' : '') + v;
  const segRows = (COURSE.segments || []).map(s => {
    const tr = EN ? SEG_EN[s.name] : null;
    const segName = tr ? tr[0] : s.name;
    const segNote = tr ? tr[1] : (s.note || '');
    const stats = (s.elevationChangeM == null)
      ? ''
      : '<div style="font-size:var(--fs-2);color:var(--dim);margin-top:2px">' + (EN
        ? 'Elevation change ' + fmtSigned(s.elevationChangeM) + ' m · Average gradient ' + fmtSigned(s.avgGradientPct) + '% · Steepest stretch about ' + s.maxGradientPct + '%'
        : '高低差 ' + fmtSigned(s.elevationChangeM) + ' 米 · 平均斜度 ' + fmtSigned(s.avgGradientPct) + '% · 最斜一段約 ' + s.maxGradientPct + '%') + '</div>';
    return '<div style="padding:10px 0;border-top:1px solid var(--border)">'
      + '<div style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap"><span class="dchip">' + (EN ? 'About ' : '約 ') + s.kmFrom + '–' + s.kmTo + (EN ? ' km' : ' 公里') + '</span><strong style="font-size:var(--fs-3)">' + esc(segName) + '</strong></div>'
      + stats
      + '<div style="font-size:var(--fs-2);margin-top:2px">' + esc(segNote) + '</div></div>';
  }).join('');

  return `
  <section class="sec" id="sec-schkm-course">
    <div class="sec-head"><h2>${EN ? 'Course analysis' : '賽道分析'}</h2><span class="line"></span></div>
    <p class="sec-sub">${EN ? 'The full marathon course in elevation profile and in sections — where it climbs, and where the bridges and tunnels are.' : '全馬賽道高低剖面與分段拆解 — 哪一段上坡、哪一段是橋與隧道。'}</p>
    <div class="panel">
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <span class="dchip">${EN ? 'Total ascent' : '總爬升'} ≈ ${E.totalAscentM} ${EN ? 'm' : '米'}</span>
        <span class="dchip">${EN ? 'Total descent' : '總下降'} ≈ ${E.totalDescentM} ${EN ? 'm' : '米'}</span>
        <span class="dchip">${EN ? 'Orange spans = bridges / tunnels' : '橙色段 = 橋／隧道'}</span>
      </div>
      ${chart}
      ${segRows}
      <p class="srcline">${EN ? 'Route: 2026 edition (official Transport Department notice); elevation: estimated from open terrain data — bridge and tunnel road surfaces cannot be measured from terrain data, so the Western Harbour Crossing lowest point is marked with the organiser-published figure of about −30 m.' : '路線：2026 年版（運輸署官方通告）；高低：開放地形數據估算，橋隧路面未能由地形數據量度 — 西隧最低點以大會公布約 −30 米標示。'}</p>
    </div>
  </section>`;
}
const COURSE_SECTION = courseSection('zh');
const COURSE_SECTION_EN = courseSection('en');

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function fmtYMD(iso) {
  if (!iso) return '';
  const p = String(iso).slice(0, 10).split('-');
  return p.length < 3 ? '' : Number(p[0]) + ' 年 ' + Number(p[1]) + ' 月 ' + Number(p[2]) + ' 日';
}
const WD = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
const raceDay = R.startDate ? fmtYMD(R.startDate) + '（' + WD[new Date(R.startDate + 'T12:00:00').getDay()] + '）' : '日期：官方未公布';
const introLine = [raceDay, R.venue || '', R.eventsNote || ''].filter(Boolean).join(' · ');
const dlLine = R.entryDeadline ? fmtYMD(R.entryDeadline) : '';

const BODY = `
  <section class="sec" style="margin-top:26px">
    <div class="sec-head"><h2>渣打香港馬拉松 2027</h2><span class="line"></span></div>
    <p class="sec-sub">${esc(introLine)}</p>
    <div class="rk-attr"><strong>非官方資訊頁：</strong>本頁由 ALLEZ 整理，與主辦單位（${esc(R.organiser || '大會')}）及贊助商無關，亦非官方認可。資料來自官方公布，日期、費用與資格以官方最新公布為準。</div>
  </section>

  <section class="sec" id="sec-schkm-card">
    <div class="sec-head"><h2>賽事一覽</h2><span class="line"></span></div>
    <p class="sec-sub">日期、費用、報名方法與逐步教學，都在這張卡內。</p>
    <div class="grid" id="schkm-card"><p style="color:var(--dim);font-size:13.5px">載入中…</p></div>
  </section>
<!--COURSE_SECTION-->
  <section class="sec" id="sec-schkm-calc">
    <div class="sec-head"><h2>挑戰組・差多少</h2><span class="line"></span></div>
    <p class="sec-sub">挑戰組按年齡組別設定達標時間，須在大會指定期間內、於認可賽事以淨時間（Net Time）做到才算。輸入你的 PB，選擇距離、組別與年齡組別，即知差多少。</p>
    ${shell.CALC_PANEL}
  </section>

  <section class="sec" id="sec-schkm-remind">
    <div class="sec-head"><h2>下屆提提你</h2><span class="line"></span></div>
    <p class="sec-sub">2027 屆公眾抽籤已於 ${esc(dlLine)} 截止。登記電郵提醒，我們會在下屆報名截止前約一星期及前一日發出提醒。</p>
    <div id="schkm-remind"></div>
  </section>

  <section class="sec" id="sec-schkm-reviews">
    <div class="sec-head"><h2>留言</h2><span class="line"></span></div>
    <p class="sec-sub">跑過渣馬的，留下一句兩句：最辛苦是哪一段、水站如何、明年會否再跑。未跑過的，先看別人怎麼說，再決定下屆是否報名。</p>
    <div class="panel">
      <div class="card-stars" data-starsfor="schkm-2027"></div>
      <div id="schkm-cmt-slot"></div>
    </div>
  </section>

  <section class="sec" id="sec-schkm-more">
    <div class="sec-head"><h2>其他大賽</h2><span class="line"></span></div>
    <a class="rk-linkcard" href="/hakone">
      <span class="t">箱根駅伝 2027 形勢</span><br>
      <span style="color:var(--dim);font-size:13.5px">2027 年 1 月 2–3 日 — 21 隊戰力表、全名單成績。</span><br>
      <span class="go">形勢 →</span>
    </a>
    <a class="rk-linkcard" href="/taipei">
      <span class="t">台北馬拉松 2026 形勢</span><br>
      <span style="color:var(--dim);font-size:13.5px">2026 年 12 月 20 日 — 精英陣容、賽會紀錄、賽道看點。</span><br>
      <span class="go">形勢 →</span>
    </a>
  </section>
`;

const EN_FACTS = `
  <div class="panel" style="margin-top:14px">
    <p style="margin:0 0 6px"><strong>Date:</strong> Sunday, 17 January 2027</p>
    <p style="margin:0 0 6px"><strong>Events:</strong> Marathon · Half marathon · 10K</p>
    <p style="margin:0 0 6px"><strong>Entry:</strong> Public ballot closed — the deadline was 20 September 2026</p>
    <p style="margin:0"><strong>On this page:</strong> Challenge Group gap calculator, course analysis and runner reviews (reviews in Chinese)</p>
  </div>`;
const SCHKM_EN_SUBS = [
  ['西九龍公路：深水埗 → 美孚', 'West Kowloon Highway: Sham Shui Po → Mei Foo'],
  ['沿西九龍公路向青沙公路方向推進的高架路段，仍屬前段熱身距離，按節奏跑即可。', 'An elevated stretch along the West Kowloon Highway towards the Tsing Sha Highway — still early-race distance; hold your rhythm.'],
  ['青沙公路（青衣東）', 'Tsing Sha Highway (Tsing Yi East)'],
  ['青衣東的一小段青沙公路，隨即進入南灣隧道。', 'A short stretch of the Tsing Sha Highway on Tsing Yi East, just before the Nam Wan Tunnel.'],
  ['青沙公路回程 → 青朗公路入口', 'Tsing Sha Highway (return) → Tsing Long Highway entrance'],
  ['折返後離開青衣、前往汀九橋之前的一段。', 'After the turnaround, the stretch leaving Tsing Yi towards the Ting Kau Bridge.'],
  ['長青公路（青衣東南）', 'Cheung Ching Highway (Tsing Yi South-East)'],
  ['離開汀九橋後沿長青公路跑，隨即進入長青隧道。', 'Along the Cheung Ching Highway after the Ting Kau Bridge, just before the Cheung Tsing Tunnel.'],
  ['西隧收費廣場／入口', 'Western Harbour Crossing toll plaza / entrance'],
  ['進入西區海底隧道之前的收費廣場與引道，入隧道後開始落斜。', 'The toll plaza and approach road before the Western Harbour Crossing; the descent starts inside the tunnel.'],
  ['<h2>渣打香港馬拉松 2027</h2>', '<h2>Standard Chartered Hong Kong Marathon 2027</h2>'],
  ['<strong>非官方資訊頁：</strong>', '<strong>Unofficial information page:</strong>'],
  ['本頁由 ALLEZ 整理，與主辦單位（', 'compiled by ALLEZ, not affiliated with or endorsed by the organiser ('],
  ['）及贊助商無關，亦非官方認可。資料來自官方公布，日期、費用與資格以官方最新公布為準。',
   ') or the sponsors. Information comes from official announcements; for dates, fees and eligibility, the organiser\'s latest announcement prevails.'],
  ['<h2>賽事一覽</h2>', '<h2>Race overview</h2>'],
  ['日期、費用、報名方法與逐步教學，都在這張卡內。', 'Date, fees, entry method and the step-by-step guide are all in this card.'],
  ['<h2>挑戰組・差多少</h2>', '<h2>Challenge Group — the gap</h2>'],
  ['挑戰組按年齡組別設定達標時間，須在大會指定期間內、於認可賽事以淨時間（Net Time）做到才算。輸入你的 PB，選擇距離、組別與年齡組別，即知差多少。',
   'Challenge Group qualifying times are set by age group and must be run as a net time at a recognised event within the organiser\'s qualifying window. Enter your PB and pick your distance, group and age group to see your gap.'],
  ['<h2>留言</h2>', '<h2>Comments</h2>'],
  ['跑過渣馬的，留下一句兩句：最辛苦是哪一段、水站如何、明年會否再跑。未跑過的，先看別人怎麼說，再決定下屆是否報名。',
   'A line or two from runners who have run SCHKM: the toughest stretch, the water stations, whether they would run it again. Not run it yet? Read these first.</p><p class="sec-sub">Comments are written by local runners in Chinese.'],
  ['<h2>下屆提提你</h2>', '<h2>Next edition reminders</h2>'],
  ['<h2>其他大賽</h2>', '<h2>More big races</h2>'],
  ['箱根駅伝 2027 形勢', 'Hakone Ekiden 2027 — form guide'],
  ['2027 年 1 月 2–3 日 — 21 隊戰力表、全名單成績。', '2–3 January 2027 — team strength table and full entry lists with PBs.'],
  ['形勢 →', 'Form guide →'],
  ['台北馬拉松 2026 形勢', 'Taipei Marathon 2026 — form guide'],
  ['2026 年 12 月 20 日 — 精英陣容、賽會紀錄、賽道看點。', '20 December 2026 — elite field, course records, course guide.'],
  ['載入中…', 'Loading…']
];
const _schkmCache = {};
function buildSchkm(lang) {
  lang = (lang === 'en' || lang === 'zh-cn' || lang === 'ko' || lang === 'ja') ? lang : 'zh';
  if (_schkmCache[lang]) return _schkmCache[lang];
  let body = BODY;
  let title = 'ALLEZ — 渣打香港馬拉松 2027 專頁';
  body = body.split('<!--COURSE_SECTION-->').join(lang === 'en' ? COURSE_SECTION_EN : COURSE_SECTION);
  if (lang === 'en') {
    title = 'ALLEZ — Standard Chartered Hong Kong Marathon 2027';
    if (R.organiserEn) body = body.split('（' + esc(R.organiser) + '）').join('（' + esc(R.organiserEn) + '）');
    body = body.split(shell.CALC_PANEL).join(shell.calcPanel('en'));
    body = body.split('<p class="sec-sub">' + introLine + '</p>').join('<p class="sec-sub">Sunday, 17 January 2027 · Nathan Road, Tsim Sha Tsui start · Victoria Park finish</p>');
    body = body.split('2027 屆公眾抽籤已於 ' + dlLine + ' 截止。登記電郵提醒，我們會在下屆報名截止前約一星期及前一日發出提醒。').join('The 2027 public ballot has closed. Register for email reminders and we will remind you 7 days and 1 day before the next edition\'s entry deadline.');
    for (const p of SCHKM_EN_SUBS) body = body.split(p[0]).join(p[1]);
    const anchor = '  </section>\n\n  <section class="sec" id="sec-schkm-card">';
    body = body.split(anchor).join('  </section>\n' + EN_FACTS + '\n  <section class="sec" id="sec-schkm-card">');
  }
  let html = shell.page({
    title: title,
    page: 'schkm',
    active: 'races',
    lang: lang,
    body: body,
    path: '/schkm',
    desc: lang === 'en' ? 'Standard Chartered Hong Kong Marathon 2027, 17 January 2027: ballot, fees, course and race-day information in one page.' : '渣打香港馬拉松 2027：2027 年 1 月 17 日舉行，抽籤、費用、賽道與參賽須知，一頁睇齊。',
    ogDesc: lang === 'en' ? 'Standard Chartered Hong Kong Marathon 2027, 17 January 2027: ballot, fees, course and race-day information in one page.' : '渣打香港馬拉松 2027：2027 年 1 月 17 日舉行，抽籤、費用、賽道與參賽須知，一頁睇齊。'
  });
  // per-race share preview (generated text card, no official imagery)
  html = html.split('https://allez.hk/og.png').join('https://allez.hk/og/race/schkm-2027.png');
  html = html.split('https://allez.hk/og-en.png').join('https://allez.hk/og/race/schkm-2027.png');
  _schkmCache[lang] = html;
  return html;
}
module.exports = { build: buildSchkm, html: buildSchkm('zh') };
