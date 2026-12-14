// ALLEZ — 我哋點核實資料 + 更正記錄 standalone page, served by server.js
// at /trust. Trust is a mechanism, not a slogan: this page states where the
// data comes from, how it is re-checked, and publicly logs corrections.
// The stylesheet is lifted from the homepage module so the design can never
// drift apart (same pattern as partners.js).
const pageHtml = require('./page');
const m = pageHtml.match(/<style>[\s\S]*?<\/style>/);
const STYLE = m ? m[0] : '';
const SHELL = require('./shell');

module.exports = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ALLEZ — 我哋點核實資料</title>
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
${SHELL.sitebar('')}

<header class="hero">
  <div class="wrap hero-in">
    <div class="hero-top">
      <div>
        <div class="wordmark fd">ALLEZ<span class="dot">.</span></div>
        <div class="subtitle">呢一頁講清楚我哋啲資料邊度嚟、點樣覆核，同埋錯咗會點處理。</div>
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
  <section class="sec" id="sec-trust">
    <div class="sec-head"><span class="sec-no fd">✦</span><h2>我哋點核實資料</h2><span class="line"></span></div>
    <div class="howgrid">
      <div class="howcard"><h3>只用官方來源</h3><p>每場賽事嘅日期、地點、費用、截止日期同報名方法，都係嚟自主辦單位嘅官方頁面。每張賽事卡底部都有來源連結，你可以自己撳入去對。</p></div>
      <div class="howcard"><h3>每星期重新核對</h3><p>成個賽事庫每星期一自動重新核對一次，再加人手抽查。主辦方改咗日期或者費用，我哋即刻跟住改。</p></div>
      <div class="howcard"><h3>未公布就寫未公布</h3><p>官方未公布嘅欄位，我哋會如實標明「待公佈」，唔會估、唔會作。費用係外幣嘅，我哋會列埋港幣估算同匯率日期，估算還估算，唔會扮官方數字。</p></div>
      <div class="howcard"><h3>排名只做連結</h3><p>各榜單嘅名單同成績屬於原作者同官方機構。我哋只做整理同連結，撳入去就去返原站睇原文，唔會將人哋嘅名單搬過嚟當自己嘅。</p></div>
    </div>
    <div class="panel" style="margin-top:14px">
      <p style="font-size:15px"><strong>發現資料有錯？</strong>DM 我哋 IG <a href="https://instagram.com/allez.sport" target="_blank" rel="noopener" style="color:var(--ink);font-weight:700">@allez.sport</a>，講明邊場賽事、邊個欄位。核實後即改，並記入下面嘅更正記錄。</p>
    </div>
  </section>

  <section class="sec" id="sec-corrections">
    <div class="sec-head"><span class="sec-no fd">✎</span><h2>更正記錄</h2><span class="line"></span></div>
    <p class="sec-sub">我哋改過嘅資料，全部記喺呢度，新嗰啲排先。</p>
    <div class="cd-list">
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 14 日 — 高雄馬拉松：比賽日期更正</div>
        <div class="meta" style="white-space:normal">富邦人壽高雄馬拉松 2027 早前將比賽日期寫成 1 月 9 日。按大會官方章程，1 月 9 日只有休閒組，全程及半程馬拉松於 1 月 10 日舉行，我們已更正。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 14 日 — 黃金海岸馬拉松：比賽日期更正</div>
        <div class="meta" style="white-space:normal">黃金海岸馬拉松 2027 早前將比賽日期寫成 7 月 3 日。按大會官方公布，7 月 3 日舉行半程馬拉松及較短組別，全程馬拉松於 7 月 4 日舉行，我們已更正。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 14 日 — 雙洋馬拉松：比賽日期更正</div>
        <div class="meta" style="white-space:normal">雙洋馬拉松早前將比賽日期寫成 4 月 3 日。按大會官方公布，4 月 3 日是半程馬拉松，56K 超級馬拉松於 4 月 4 日舉行，我們已更正。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 14 日 — 臺灣國際馬拉松（臺南）：日期、名稱及主辦單位更正</div>
        <div class="meta" style="white-space:normal">呢場賽事早前寫成「臺南國際馬拉松」，日期 2027 年 1 月 17 日，主辦單位寫成臺南市政府。經核實，賽事正名是「臺灣國際馬拉松（in 臺南）」，主辦是臺灣國際馬拉松交流協會，而 2027 年屆別日期官方尚未公布，我們已將日期改為待公佈，並更正名稱及主辦單位。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 14 日 — 台北馬拉松：Korir 國籍更正</div>
        <div class="meta" style="white-space:normal">台北馬拉松 2026 形勢頁早前將上屆男子亞軍 Jonathan Samanayo Korir 的國籍寫成衣索比亞。按世界田徑總會官方成績，他的國籍是肯亞，我們已更正。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 14 日 — 台北馬拉松：周庭印個人最佳更正</div>
        <div class="meta" style="white-space:normal">台北馬拉松 2026 形勢頁早前列出周庭印的個人最佳為 2:19:56，該數字是他在 2026 年柏林馬拉松的晶片時間；按世界田徑總會官方紀錄，正確成績是 2:20:03，我們已更正，相關內文亦已同步修訂。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 14 日 — 渣馬賽道分析：西隧最低點更正</div>
        <div class="meta" style="white-space:normal">渣馬賽道分析早前將西區海底隧道的最低點寫成約 −29 米。按大會公布，正確數字是約 −30 米，我們已更正。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 13 日 — 香港長跑百傑排名改為連結原站</div>
        <div class="meta" style="white-space:normal">我哋原本將民間整理者馮顯峰嘅「香港長跑百傑」名單全文刊登喺本站。經同原作者溝通之後，我哋已經成份名單移除，改為只提供連結去原作者嘅網站 hktop100.run；名單同成績以原站為準。多謝原作者提醒，亦多謝佢多年嚟義務整理呢份名單。</div></div>
      </div></div>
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

</body>
</html>`;
