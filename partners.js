// ALLEZ — 主辦方合作 standalone page, served by server.js at /partners.
// The section used to sit at the bottom of the homepage; it now lives on its
// own page so the consumer homepage stays purely for runners, and organisers
// get one clean link to share. The stylesheet is lifted from the homepage
// module so the design can never drift apart.
const pageHtml = require('./page');
const m = pageHtml.match(/<style>[\s\S]*?<\/style>/);
const STYLE = m ? m[0] : '';
const SHELL = require('./shell');

function buildPartners(lang) {
  const en = lang === 'en';
  let html = `<!DOCTYPE html>
<html lang="${en ? 'en' : 'zh-Hant'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ALLEZ — 主辦方合作</title>
<meta name="description" content="ALLEZ — 全世界比賽日曆：賽事、報名截止、報名方法同參賽後感，一站睇晒。">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ALLEZ">
<meta property="og:image" content="https://allez-kc43.onrender.com/og.svg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://allez-kc43.onrender.com/og.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;800;900&family=Noto+Sans+TC:wght@400;500;700;900&display=swap" rel="stylesheet">
${STYLE}
</head>
<body>
${SHELL.sitebar('', en ? 'en' : 'zh')}

<header class="hero">
  <div class="wrap hero-in">
    <div class="hero-top">
      <div>
        <div class="wordmark fd">ALLEZ<span class="dot">.</span></div>
        <div class="subtitle">賽事主辦方合作方案。</div>
      </div>
    </div>
    <nav class="hero-nav">
      <a href="/">← 返回首頁</a>
      <a href="/races">賽事日曆</a>
      <a href="/rankings">達標計數機</a>
    </nav>
  </div>
</header>

<div class="wrap">
  <section class="sec" id="sec-partners">
    <div class="sec-head"><span class="sec-no fd">✦</span><h2>主辦方合作</h2><span class="line"></span></div>
    <p style="font-size:19px;font-weight:900;line-height:1.45">同 ALLEZ 合作 — 把你的比賽，帶到啱嘅跑手面前。</p>
    <p class="sec-sub" style="margin-top:6px">我哋唔止列出你嘅比賽，仲會幫你將名額配對俾真係合資格、真係想跑嘅人。</p>
    <div class="howgrid">
      <div class="howcard"><h3>精準參賽者</h3><p>按年齡、資格、PB 同預算配對，唔亂推。</p></div>
      <div class="howcard"><h3>截止倒數與重點曝光</h3><p>你嘅比賽會喺日曆、截止倒數同個人篩選推介入面俾跑手見到，唔使自己逐個渠道宣傳。</p></div>
      <div class="howcard"><h3>真人參賽後感</h3><p>跑手賽後喺賽事頁留低後感，口碑逐屆累積。</p></div>
      <div class="howcard"><h3>一個窗口搞掂</h3><p>名額、查詢、出發前跟進，一個聯絡點處理晒，唔使逐個跑手回覆。</p></div>
    </div>
    <div class="panel" style="margin-top:14px">
      <p style="font-size:15px"><strong>合作核心 — 名額安排：</strong>我哋會同主辦方爭取同商議預留一批參賽名額，由我哋負責配對同出發前跟進；名額數目同一切安排以正式合作協議為準。</p>
      <p style="font-size:15px;margin-top:10px"><strong>一站式 Package：</strong>比賽名額 ＋ 賽前訓練班（專業教練團隊帶操）＋ 酒店與行程。資源嚟自我哋嘅合作伙伴 Sportiverse 運動旅遊平台，同持牌旅行社 Holication Travel Limited（牌照 354708），訂房同行程安排合規有保障。</p>
      <p style="font-size:13.5px;color:var(--dim);margin-top:10px">適合邊啲主辦方：海外賽事想吸香港跑手 ・ 本地賽事想填滿冷門組別 ・ 新賽事想要第一批口碑。</p>
      <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">
        <a class="btn btn-red" href="https://wa.me/85267960300" target="_blank" rel="noopener">WhatsApp 傾合作 ↗</a>
        <a class="btn btn-line" href="https://instagram.com/allez.sport" target="_blank" rel="noopener">@allez.sport 私訊我哋</a>
      </div>
    </div>
  </section>

  <footer>
    <div class="foot">
      <div>
        <div class="wm fd">ALLEZ<span style="color:var(--accent)">.</span></div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">全世界比賽日曆。</div>
        <div style="margin-top:14px;font-size:13.5px;color:var(--dim)"><a href="/" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">← 返回首頁</a></div>
      </div>
      <div class="src">本站資料由人手核對同整理，只供參考之用。排名同賽事資料引述自各官方及公開來源，版權屬原站所有，我哋只做整理同連結，並唔係官方來源。© 2026 ALLEZ。</div>
    </div>
  </footer>
</div>

<script>
try {
  var payload = JSON.stringify({ event: 'view_partners' });
  if (navigator.sendBeacon) { navigator.sendBeacon('/api/track', new Blob([payload], { type: 'text/plain;charset=UTF-8' })); }
  else { fetch('/api/track', { method: 'POST', body: payload, keepalive: true }).catch(function () {}); }
} catch (e) {}
</script>
</body>
</html>`;
  if (en) { for (const p of PARTNERS_EN_SUBS) html = html.split(p[0]).join(p[1]); }
  return html;
}
// Phase 1: page chrome in English; the partnership body copy stays
// Chinese for now (Phase 2).
const PARTNERS_EN_SUBS = [
  ['<title>ALLEZ — 主辦方合作</title>', '<title>ALLEZ — Organiser partnerships</title>'],
  ['content="ALLEZ — 全世界比賽日曆：賽事、報名截止、報名方法同參賽後感，一站睇晒。"', 'content="ALLEZ — a worldwide race calendar: races, entry deadlines, how to enter and runner reviews, all in one place."'],
  ['賽事主辦方合作方案。', 'Partnership options for race organisers.'],
  ['← 返回首頁</a>', '← Back to home</a>'],
  ['<a href="/races">賽事日曆</a>', '<a href="/races">Race calendar</a>'],
  ['<a href="/rankings">達標計數機</a>', '<a href="/rankings">Standards Calculator</a>'],
  ['<h2>主辦方合作</h2>', '<h2>Organiser partnerships</h2>'],
  ['全世界比賽日曆。', 'A race calendar for the world.'],
  ['本站資料由人手核對同整理，只供參考之用。排名同賽事資料引述自各官方及公開來源，版權屬原站所有，我哋只做整理同連結，並唔係官方來源。© 2026 ALLEZ。',
   'Data on this site is checked and compiled by hand, for reference only. Rankings and race data are quoted from official and public sources; copyright belongs to the original sites — we compile and link only, and are not an official source. © 2026 ALLEZ.']
];
module.exports = { build: buildPartners, html: buildPartners('zh') };
