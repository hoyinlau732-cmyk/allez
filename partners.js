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
<html lang="${({ zh: 'zh-Hant', 'zh-cn': 'zh-Hans', en: 'en', ko: 'ko', ja: 'ja' })[lang] || 'zh-Hant'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ALLEZ — 主辦方合作</title>
<meta name="description" content="與 ALLEZ 合作：賽事主辦單位與品牌如何透過 ALLEZ 接觸香港與海外跑手，包括賽事上架、報名表格與套票合作。">
<link rel="canonical" href="https://allez.hk/partners">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ALLEZ">
<meta property="og:title" content="ALLEZ — 主辦方合作">
<meta property="og:description" content="與 ALLEZ 合作：賽事主辦單位與品牌如何透過 ALLEZ 接觸香港與海外跑手，包括賽事上架、報名表格與套票合作。">
<meta property="og:image" content="https://allez.hk/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/png">
<meta property="og:url" content="https://allez.hk/partners">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="ALLEZ — 主辦方合作">
<meta name="twitter:description" content="與 ALLEZ 合作：賽事主辦單位與品牌如何透過 ALLEZ 接觸香港與海外跑手，包括賽事上架、報名表格與套票合作。">
<meta name="twitter:image" content="https://allez.hk/og.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;800;900&family=Noto+Sans+TC:wght@400;500;700;900&display=swap" rel="stylesheet">
${STYLE}
</head>
<body>
${SHELL.sitebar('', lang)}

<header class="hero">
  <div class="wrap hero-in">
    <div class="hero-top">
      <div>
        <div class="wordmark fd">ALLEZ<span class="dot">.</span></div>
        <div class="subtitle">主辦方合作方案</div>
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
    <div class="sec-head"><span class="sec-no fd">✦</span><h1>主辦方合作</h1><span class="line"></span></div>
    <p style="font-size:19px;font-weight:900;line-height:1.45">與 ALLEZ 合作 — 把比賽帶到合適的跑手面前。</p>
    <div class="panel" style="margin-top:14px">
      <p style="font-size:15px"><strong>ALLEZ 與兩類伙伴合作，同一個聯絡點：</strong>（一）賽事主辦方 — 把比賽帶到合適的跑手面前，本頁詳列；（二）品牌與服務伙伴 — 套票、訓練與相關合作（見下文的套票與訓練伙伴），查詢經同一聯絡點。</p>
    </div>
    <div class="howgrid">
      <div class="howcard"><h3>個人化推介</h3><p>跑手可按年齡、資格、PB 與預算建立個人檔案，系統按檔案推介合適賽事。</p></div>
      <div class="howcard"><h3>截止倒數與重點曝光</h3><p>比賽會出現在日曆、截止倒數與幫我選，不用逐個渠道宣傳。</p></div>
      <div class="howcard"><h3>參賽後感</h3><p>每場賽事頁都設有後感欄，跑手可於賽後留下感想；後感現正累積中，逐屆建立口碑。</p></div>
      <div class="howcard"><h3>合作查詢，一個聯絡點</h3><p>合作安排與宣傳配合，經一個聯絡點對接；參賽者的報名、付款與行程，仍由主辦方與持牌旅行社直接處理。</p></div>
    </div>
    <div class="panel" style="margin-top:14px">
      <p style="font-size:15px"><strong>我們今天實際提供的：</strong>經核實的賽事上架（連同最後核實日期）、報名截止倒數、按資格與 PB 的個人配對推介、標準版網上報名表格（試行中），以及賽事頁的參賽後感欄（後感現正累積中）。我們不承諾預留名額。</p>
      <p style="font-size:15px;margin-top:10px"><strong>海外賽事套票：</strong>參賽名額 ＋ 酒店與行程，由持牌旅行社 Holication Travel Service Limited（牌照 354708）提供及售賣；賽前訓練班由訓練合作伙伴 Sportiverse 提供。</p>
      <p style="font-size:13.5px;color:var(--dim);margin-top:10px">適合哪些主辦方：海外賽事想吸引香港跑手 ・ 本地賽事想填滿冷門組別 ・ 新賽事想要第一批口碑。</p>
      <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">
        <a class="btn btn-red" href="https://wa.me/85267960300" target="_blank" rel="noopener">WhatsApp 談合作 ↗</a>
        <a class="btn btn-line" href="https://instagram.com/allez.sport" target="_blank" rel="noopener">@allez.sport 私訊我們</a>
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
      <div class="src">資料來自各賽事主辦單位官方頁面；日期、費用與名額隨時可能改動，報名前以主辦單位最新公布為準。外幣費用的港幣數字是估算，實際收費以付款時為準。© 2026 ALLEZ。</div>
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
<script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "cef0c8241ef0468197ee1f7f4198f647"}'></script>
</body>
</html>`;
  if (en) { for (const p of PARTNERS_EN_SUBS) html = html.split(p[0]).join(p[1]); }
  else if (lang === 'zh-cn' || lang === 'ko' || lang === 'ja') html = SHELL.localize(html, lang);
  return html;
}
// English: page chrome AND the partnership body copy (wave 4) —
// editorial translations of the existing Chinese copy only; no new
// claims, no prices, no partnership terms.
const PARTNERS_EN_SUBS = [
  ['<title>ALLEZ — 主辦方合作</title>', '<title>ALLEZ — Organiser partnerships</title>'],
  ['content="ALLEZ — 全世界比賽日曆：賽事、報名截止、報名方法與參賽後感，一站盡覽。"', 'content="ALLEZ — a worldwide race calendar: races, entry deadlines, how to enter and runner reviews, all in one place."'],
  ['主辦方合作方案', 'Partnerships for race organisers'],
  ['← 返回首頁</a>', '← Back to home</a>'],
  ['<a href="/races">賽事日曆</a>', '<a href="/races">Race calendar</a>'],
  ['<a href="/rankings">達標計數機</a>', '<a href="/rankings">Standards Calculator</a>'],
  ['<h1>主辦方合作</h1>', '<h1>Organiser partnerships</h1>'],
  ['全世界比賽日曆。', 'A race calendar for the world.'],
  ['與 ALLEZ 合作 — 把比賽帶到合適的跑手面前。', 'Partner with ALLEZ — put your race in front of the right runners.'],
  ['ALLEZ 與兩類伙伴合作，同一個聯絡點：', 'ALLEZ works with two kinds of partners, through one contact point:'],
  ['（一）賽事主辦方 — 把比賽帶到合適的跑手面前，本頁詳列；（二）品牌與服務伙伴 — 套票、訓練與相關合作（見下文的套票與訓練伙伴），查詢經同一聯絡點。', '(1) Race organisers — putting races in front of the right runners, detailed on this page; (2) brands and service partners — packages, training and related cooperation (see the package and training partners below), with enquiries through the same contact point.'],
  ['個人化推介', 'Personalised recommendations'],
  ['跑手可按年齡、資格、PB 與預算建立個人檔案，系統按檔案推介合適賽事。', 'Runners can build a profile by age, eligibility, PB and budget; the site recommends suitable races from that profile.'],
  ['截止倒數與重點曝光', 'Deadline countdowns and featured placement'],
  ['比賽會出現在日曆、截止倒數與幫我選，不用逐個渠道宣傳。', 'Your race appears in the calendar, the deadline countdown and Race Finder picks — no need to promote channel by channel.'],
  ['參賽後感', 'Runner reviews'],
  ['每場賽事頁都設有後感欄，跑手可於賽後留下感想；後感現正累積中，逐屆建立口碑。', 'Every race page has a review section where runners can share their experience after the race; reviews are being collected now, building word of mouth edition by edition.'],
  ['合作查詢，一個聯絡點', 'One contact point for partnership enquiries'],
  ['合作安排與宣傳配合，經一個聯絡點對接；參賽者的報名、付款與行程，仍由主辦方與持牌旅行社直接處理。', 'Partnership arrangements and promotion run through a single contact point; entries, payments and travel remain handled directly by the organiser and the licensed travel agency.'],
  ['我們今天實際提供的：', 'What we actually provide today:'],
  ['經核實的賽事上架（連同最後核實日期）、報名截止倒數、按資格與 PB 的個人配對推介、標準版網上報名表格（試行中），以及賽事頁的參賽後感欄（後感現正累積中）。我們不承諾預留名額。', 'Verified race listings (with the last-checked date), entry-deadline countdowns, personalised recommendations matched on eligibility and PB, a standard online entry form (in trial), and a review section on every race page (reviews are being collected now). We do not promise reserved places.'],
  ['海外賽事套票：', 'Overseas race packages:'],
  ['參賽名額 ＋ 酒店與行程，由持牌旅行社 Holication Travel Service Limited（牌照 354708）提供及售賣；賽前訓練班由訓練合作伙伴 Sportiverse 提供。', 'Entry places plus hotels and itineraries, provided and sold by the licensed travel agency Holication Travel Service Limited (licence 354708); pre-race training classes are provided by our training partner Sportiverse.'],
  ['適合哪些主辦方：海外賽事想吸引香港跑手 ・ 本地賽事想填滿冷門組別 ・ 新賽事想要第一批口碑。', 'Who this suits: overseas races that want Hong Kong runners · local races filling less popular categories · new races building their first word of mouth.'],
  ['WhatsApp 談合作 ↗', 'Talk partnerships on WhatsApp ↗'],
  ['@allez.sport 私訊我們', 'Message us at @allez.sport'],
  ['資料來自各賽事主辦單位官方頁面；日期、費用與名額隨時可能改動，報名前以主辦單位最新公布為準。外幣費用的港幣數字是估算，實際收費以付款時為準。© 2026 ALLEZ。',
   'Race information comes from each event organiser\'s official pages; dates, fees and quotas can change — check the organiser\'s latest announcement before entering. Hong Kong dollar figures for foreign-currency fees are estimates; the amount charged at payment applies. © 2026 ALLEZ.']
];
module.exports = { build: buildPartners, html: buildPartners('zh') };
