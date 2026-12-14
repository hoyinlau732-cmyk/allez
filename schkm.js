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
