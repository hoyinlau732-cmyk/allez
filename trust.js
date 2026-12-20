// ALLEZ — 我哋點核實資料 + 更正記錄 standalone page, served by server.js
// at /trust. Trust is a mechanism, not a slogan: this page states where the
// data comes from, how it is re-checked, and publicly logs corrections.
// The stylesheet is lifted from the homepage module so the design can never
// drift apart (same pattern as partners.js).
const pageHtml = require('./page');
const m = pageHtml.match(/<style>[\s\S]*?<\/style>/);
const STYLE = m ? m[0] : '';
const SHELL = require('./shell');

// INTERNAL correction record — not rendered publicly (Lau, 2026-12-18: the public
// /trust page no longer lists corrections; Beta stage). Kept in this file for the
// consistency checker and the correction-speed rule; new corrections are appended
// here as rows in the same push as the data fix.
const CORRECTIONS_ARCHIVE = `  <section class="sec" id="sec-corrections">
    <div class="sec-head"><span class="sec-no fd">✎</span><h2>更正記錄</h2><span class="line"></span></div>
    <p class="sec-sub">資料更正會記在這裡，新的排在前面。</p>
    <div class="cd-list">
            <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 長野馬拉松：成績證明門檻更正</div><div class="meta" style="white-space:normal">所需文件早前寫預計時間「3 小時 30 分以內（不含 3:30:00）」，按大會官方報名頁「記録証提出について」原文，3:30:00 屬「以內」（包括 3:30:00），已更正中英文文件清單；半精英組別改按官方「達 2:40:00 標準」措辭，成績證明須為 2023 年 10 月 1 日或之後全馬認證賽事的槍聲時間證明、上載限期 2026 年 11 月 6 日，兩項經官方概要及常見問題頁覆核一致。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — Kaçkar by UTMB：費用改以結構化列出</div><div class="meta" style="white-space:normal">費用早前只載於文字說明，現按大會官方報名頁核實的金額改以結構化費用表列出（100K €155–190、50K €115–145、20K €65–105、Ayder 4K €25–35，動態定價，另加 8% 服務費），文字說明同步保留。</div></div></div></div>
<div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 京都馬拉松：標題價改用海外費用</div><div class="meta" style="white-space:normal">標題價早前用了日本國內價，並非香港跑手實際支付的金額。已改用費用表內已核實的海外價 ¥35,000 為標題價；費用表其他組別金額不變。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 靜岡馬拉松：標題價改用海外費用</div><div class="meta" style="white-space:normal">標題價早前用了日本國內價，並非香港跑手實際支付的金額。已改用費用表內已核實的海外價 ¥23,000 為標題價；費用表其他組別金額不變。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 紐約半馬：標題價改用非會員費用</div><div class="meta" style="white-space:normal">標題價早前用了 NYRR 會員價，並非一般跑手實際支付的金額。已改用費用表內已核實的非會員價 US$169.20 為標題價；費用表其他組別金額不變。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 全站費用標籤：英文標籤補齊及碎片標籤清洗</div><div class="meta" style="white-space:normal">英文版費用表有多項費用欠缺英文標籤，下游摘要一律以「Tickets」充當費用名稱。已為全部結構化費用補齊中英文標籤（共 450 項），並按各場費用說明清洗十餘項自動擷取時切錯的標籤碎片；科隆馬拉松另刪去一項與第三級重複的接力費用（€205）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 多場賽事：截止及開報時間補上香港時間換算</div><div class="meta" style="white-space:normal">審查發現多場賽事的截止、抽籤及開報時間只列當地時間，未有香港時間。已按各賽事官方時區逐項換算補上，涉及 17 場賽事共 31 個時間欄位（包括台北、越南高原、高雄、羅馬、米蘭、無錫、華沙等）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 悉尼馬拉松：抽籤截止時刻及一般資格補上</div><div class="meta" style="white-space:normal">按大會官方報名頁，抽籤截止補上時刻：10 月 19 日 10:00（澳洲東部夏令時間；香港時間 07:00）；資格說明補上一般組別須於比賽日年滿 18 歲。慈善及旅遊途徑補註價格以官方公布為準；費用說明註明官方抽籤頁與常見問題金額有出入，以常見問題金額為準。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 黃金海岸馬拉松：半馬費用補上</div><div class="meta" style="white-space:normal">費用表早前只有全馬 AUD 275，漏了同屬抽籤項目的半馬。按官方報名資料補上半馬 AUD 200，費用說明及慈善途徑的總承擔寫法同步更新。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 阿姆斯特丹馬拉松：參賽資格及費用說明補上</div><div class="meta" style="white-space:normal">資格說明早前全缺。按主辦單位規則補上全馬及半馬參賽者須於比賽日年滿 18 歲（2027 年規則全文尚待公布，已在頁面標明）；費用說明補註官方未公布另收交易費，結帳金額以官方報名頁為準。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 名古屋女子馬拉松：行政費說明補上</div><div class="meta" style="white-space:normal">按大會官方報名頁，海外報名除報名費外另收行政費，費用說明已補註；行政費金額官方頁面未有列明，頁面寫明以 JTB 報名頁為準，不填數字。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 華倫西亞馬拉松：參賽年齡補上</div><div class="meta" style="white-space:normal">按大會 2027 年賽事規則，資格說明補上參賽者須於比賽日年滿 18 歲。規則另載的一日牌照費未直讀規則原文，先不刊登，待一手核實後再補。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 倫敦馬拉松：費用改以結構化列出及慈善途徑說明</div><div class="meta" style="white-space:normal">費用由散文改以結構化費用表列出（英國本地 £79.99／國際跑手 £275，按大會官方抽籤頁核實）；慈善途徑補註籌款最低金額由各慈善機構自訂，大會並無公布劃一金額——審查報告所指的劃一金額未能在官方頁面核實，沒有刊登。抽籤開報及截止時刻按三個獨立來源一致引述的主辦單位公布補上。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 柏林馬拉松：一般參賽資格補上</div><div class="meta" style="white-space:normal">按大會官方報名頁，資格說明補上一般參賽資格為 2009 年或之前出生。審查報告所指的慈善籌款下限未能在官方慈善頁核實，沒有刊登；抽籤截止時刻官方只公布日期，維持不列時刻。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 波士頓馬拉松：參賽年齡及英文費用說明補上</div><div class="meta" style="white-space:normal">按大會官方資格頁，資格說明補上參賽者於比賽日須年滿 18 歲；報名費 US$270 經大會官方公布核實，英文費用說明同步補上（取錄後才收費）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 芝加哥馬拉松：處理費說明補上</div><div class="meta" style="white-space:normal">按大會官方報名頁，所有報名費另加處理費，金額未有公布；費用說明已補註存在處理費並以官方報名系統顯示為準，不填金額。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 首爾馬拉松：參賽年齡補上</div><div class="meta" style="white-space:normal">資格說明補上全馬參賽者須年滿 18 歲（官方英文指引，經多個獨立來源一致引述）。審查報告所指的報名費金額及 12 月 18 日成績提交限期經核實不成立：12 月 18 日為退費限期，成績提交限期為 11 月 30 日，費用及日期頁面早前已正確列明。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 廈門、武里南、別府大分、香港一百、大阪：標籤與說明補正</div><div class="meta" style="white-space:normal">廈門馬拉松費用標籤補上「中國內地」跑手類別；武里南馬拉松報名說明補註大會未有公布正式截止日期（名額以額滿形式結束），英文版說明同步新增；別府大分馬拉松資格說明補明香港跑手只可報組別 4，英文版資格說明同步新增；香港一百按官方報名頁補上報名文件要求（英文全名及 ITRA ID）；大阪馬拉松資格改以「比賽日年滿 19 歲」連出生日期並列。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 越南高原越野賽 by UTMB：比賽日、費用及英文指南更正</div><div class="meta" style="white-space:normal">比賽日更正為 1 月 9 日（1 月 7 日為活動窗口首日）；補上結構化費用，金額按大會官方後期收費（已包稅費）；英文指南早前稱部分組別須具備 UTMB Index，與中文版矛盾，按官方公布更正為不論 UTMB Index 均可報名；截止時間補上香港時間換算。以上按大會官方報名頁核實。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 曼谷馬拉松：參賽年齡補上</div><div class="meta" style="white-space:normal">按大會官方賽事資訊頁，補上參賽年齡：全馬 18 歲或以上、半馬 16 歲或以上、10K 12 歲或以上、5K 不設年齡限制。費用未包增值稅一項，費用說明早前已正確列明，無需更改；截止鐘點官方未有公布，維持不列時間。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 宿霧馬拉松：費用標籤更正</div><div class="meta" style="white-space:normal">按大會官方首頁，費用標明為一般收費（Regular Rate），中英文費用說明同步更新。截止鐘點、參賽年齡及選手包領取安排未見於官方首頁及常見問題，未能核實，維持不填。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 富邦人壽高雄馬拉松 2027：組別、押金及早鳥期補上</div><div class="meta" style="white-space:normal">按大會官方規程頁，補上寵物嘉年華組 NT$600 及全馬、半馬晶片押金 NT$100（賽後退還）；費用說明補上早鳥期（9 月 21 日至 27 日）及各組折扣；一般報名截止時間補上 23:59（台灣時間）；官方連結更正為完整規程頁。休閒組於 1 月 9 日舉行一項，賽事資料早前已正確列明。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 渣打臺北公益馬拉松：選手包郵寄安排及費用說明更正</div><div class="meta" style="white-space:normal">指南早前稱選手包不設郵寄，與官方安排矛盾。按大會官方常見問題，選手包可於報名時選擇郵寄（只限台灣及離島地址，海外跑手可寄往台灣地址），或於 2027 年 1 月 7 至 8 日親身領取，指南已更正；費用說明補上晶片押金 TWD 100、早鳥折扣及渣打信用卡或扣賬卡持卡人折扣。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 廈門馬拉松：一般參賽資格及指南補上</div><div class="meta" style="white-space:normal">資格說明早前只列成績直通名額。按官方報名須知（經兩個獨立來源引述核實），補上一般資格：2007 年 1 月 1 日前出生、符合中國田徑協會馬拉松參賽經驗要求、65 歲或以上跑手須提交本人及家屬簽署的聲明；指南改按本屆實際抽籤及候補時間表撰寫，移除通用模板中未經核實的慈善及旅行套餐說法。官方網站本輪未能直接讀取內文，一般資格將於巡邏時補作一手核實。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 多哈馬拉松：報名截止機制、接力費用及年齡補上</div><div class="meta" style="white-space:normal">按大會官方常見問題，報名於名額售罄或比賽前一星期截止（以較早者為準），2027 年屆別各組別已於 2026 年 12 月初售罄；報名費不設退款；同一訂單 4 人或以上可享 25% 折扣。接力費用更正為每隊 QAR 850（每隊 3 至 4 人）；補上半馬、10K 及 5K 參賽年齡。全馬最低年齡官方不同頁面說法不一，標明待確認，不作定論。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 杜拜馬拉松：參賽年齡及報名說明補上</div><div class="meta" style="white-space:normal">按大會官方費用頁，補上參賽年齡：全馬 18 歲或以上、10K 15 歲或以上、4K 歡樂跑不設年齡限制。報名說明補上官方未有公布截止日期及選手包領取限期；截止日期官方未有公布，維持不填。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 胡志明市馬拉松：後期收費表及參賽年齡補上</div><div class="meta" style="white-space:normal">按大會官方各組別頁面及官方收費表，補齊後期收費（全馬、半馬、10K，居民及非居民，已包增值稅）並改以結構化費用列出；補上年齡下限（以 2027 年 1 月 17 日計）：全馬 18 歲、半馬 16 歲、10K 12 歲。全馬已截止並設候補名單一項，報名說明早前已正確列明。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 孟買馬拉松：海外資格、慈善途徑及香港時間更正</div><div class="meta" style="white-space:normal">指南早前稱海外跑手一般可直接報名，與官方資格不符。按大會官方確認準則頁，海外跑手同樣須提交達標成績證書，成績賽事須為經 AIMS 或 WA 認可量度員認證的賽道、採用 RFID 計時並以淨時間計算；補上年齡下限及經大會官方慈善夥伴的慈善籌款名額途徑（慈善名額截止日期大會不同頁面說法不一，標明待確認）；截止補上香港時間換算。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 渣打香港馬拉松 2027：一般參賽資格補上</div><div class="meta" style="white-space:normal">按大會官方賽事資訊頁，資格說明補上一般參賽資格（馬拉松）：參賽者須於 2027 年年滿 20 歲或以上，並須於 2025 年 1 月 1 日至 2026 年 8 月 31 日期間完成渣打香港馬拉松或任何本地或海外 10 公里或以上賽事至少一次。指南移除大會未有公布的候補及慈善名額說法。截止時間及費用經核實無誤。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 香港一百：抽籤日期更正及慈善名額撤下</div><div class="meta" style="white-space:normal">按大會官方報名頁，抽籤期更正為 2026 年 7 月 30 日至 8 月 4 日，結果於 8 月 17 日公布；8 月 23 日為中籤者完成正式報名的限期，已改列為繳費階段而非報名截止；補上毋須抽籤的類別（歷屆冠軍、2026 年義工、連續參加全部 16 屆的跑手及贊助商提名者）。慈善名額 HK$5,180 已撤下（未能在官方頁面核實），待官方來源出現後再補上。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 武里南馬拉松：額滿說明及營運費更正</div><div class="meta" style="white-space:normal">按官方報名平台的公布，各組別已於 2026 年 7 月 27 日前額滿，大會未有公布正式截止日期，報名說明已註明；費用說明更正為另加 6% 營運費（結帳時收取）；補上不設達標時間及抽籤的資格說明。參賽年齡只有單一二手來源，未能核實，維持不填。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 別府大分每日馬拉松：標題截止及指南更正</div><div class="meta" style="white-space:normal">按大會官方公布，標題截止更正為組別 2 至 4 的 9 月 10 日（香港跑手適用組別 4）；組別 1 截止為 12 月 7 日，標籤已註明。指南早前稱須先參加資格賽，與實際制度不符，已按 RUNNET 報名及必須提交公認記錄證的制度改寫，文件清單同步更正。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — Tarawera 超級越野賽 by UTMB：結構化費用、轉讓限期及資格補上</div><div class="meta" style="white-space:normal">按大會官方報名頁，費用改以結構化格式列出（紐西蘭元，已包 GST）；補上名額轉讓限期及最低年齡（TMiler、T102、T50 為 18 歲）；指南更正 UTMB Index 只影響優先報名時段，TMiler 資格為完賽證明。一般報名截止日期官方未有公布，維持不填。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 名古屋女子馬拉松 2027：海外常規階段日期、時間表標籤及一般資格補上</div><div class="meta" style="white-space:normal">按大會官方報名頁及概要，費用說明補上海外常規階段日期（8 月 25 日至 12 月 25 日）；時間表補上渠道標籤（海外組別開報、一般組別抽籤開報、海外組別截止）；資格說明補上一般組別資格（比賽日年滿 19 歲的女性跑手，海外組別先到先得，賽事限時 7 小時）。慈善組別按官方概要只限日本國內居住者，不列作海外途徑；海外費用並無慈善一項。截止香港時間 22:59 早前已正確列明。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 大阪馬拉松 2027：附加費、截止時間及一般資格補上</div><div class="meta" style="white-space:normal">按大會官方報名頁，結構化費用補上附加費：行政費海外 11%，及每名跑手慈善捐款至少 2 份（海外每份 US$5）；費用說明同步更新（日本國內 ¥16,000／海外 US$145）。截止時間補上 17:00（日本時間）；資格說明補上一般組別資格（2008 年 4 月 1 日或之前出生）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 首爾馬拉松 2027：成績提交及退費限期補上</div><div class="meta" style="white-space:normal">按官方英文指引（經多個獨立來源引述核實），資格說明補上成績提交限期的確實時間及海外跑手退費限期（2026 年 12 月 18 日，已屆滿）。報名費 US$150 及成績提交限期 11 月 30 日經核實無誤。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 臺北馬拉松 2026：衣物保管袋及標題截止說明補上</div><div class="meta" style="white-space:normal">按大會官方規程頁，補上可選購的衣物保管袋 NT$299（防潑款，於領物時或賽事當天購買）；報名說明註明標題截止日期為金標限定組的截止，一般組別抽籤已於 7 月 15 日截止；資格說明補上參賽年齡下限。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 柏林馬拉松：慈善途徑說明補上及顯示修復</div><div class="meta" style="white-space:normal">按大會官方慈善報名頁，慈善途徑註明籌款最低金額由各慈善機構自訂，主辦單位並無公布劃一金額（外界流傳的劃一數字未能在官方頁面核實，不予刊出）。另外修復顯示問題：一般報名已截止而慈善或旅行社途徑仍開放的賽事，狀態徽章現會一併標示其他途徑仍開放，避免與報名途徑一欄矛盾。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 倫敦馬拉松：繳費限期時區補上</div><div class="meta" style="white-space:normal">按大會官方抽籤頁，中籤者確認及繳費限期補上時區（英國夏令時間，並附香港時間換算）。抽籤截止日期及比賽週末日期經官方核實無誤。同一顯示修復（其他途徑仍開放標示）亦適用於本賽事。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 紐約市馬拉松：國際旅行社及慈善途徑補上</div><div class="meta" style="white-space:normal">按大會官方 2027 年頁面，抽籤期及公布日期經核實與現行資料一致；補上官方國際旅行社途徑及慈善途徑，兩者名單均待官方公布，狀態列為待公布。報名費、報名時間及參賽年齡官方未有公布，未能核實，維持現行標示。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 芝加哥馬拉松：慈善途徑費用及資格補上</div><div class="meta" style="white-space:normal">按大會官方報名頁，慈善途徑補上費用（非美國居民報名費及最低籌款額，各慈善機構可訂更高要求）；資格說明補上參賽者須於比賽日年滿 16 歲並能於限時內完成全馬。旅行社途徑價格由各營辦商自訂，官方未有公布，維持不列。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 悉尼馬拉松 2027：抽籤截止時間補上</div><div class="meta" style="white-space:normal">按大會官方報名頁，抽籤截止補上 10:00（澳洲東部時間），並附香港時間換算。另發現官方報名頁列出的中籤扣款金額與本站費用說明有出入，已記錄待查，核實前不作更改。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 阿姆斯特丹馬拉松：報名狀態更正</div><div class="meta" style="white-space:normal">按大會官方報名頁現況（2026 年 12 月 20 日實查：全馬仍有組別可供報名），狀態由待核實更正為接受報名，報名方式更正為先到先得；截止日期按主辦單位公布更正為 2027 年 10 月 19 日。參賽年齡及交易費官方未有公布，未能核實，維持不填。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 大邱馬拉松：退費限期及渠道說明補上</div><div class="meta" style="white-space:normal">按大會官方報名頁，補上退費申請限期（2026 年 12 月 10 日，已屆滿）；報名說明註明官網報名與套票為不同渠道，套票名額不受官網輪次時間限制。報名狀態及第三輪時段經核實無誤。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 黃金海岸馬拉松 2027：參賽資格及保證名額途徑補上</div><div class="meta" style="white-space:normal">按大會官方常見問題及抽籤頁，資格說明補上全馬參賽者須年滿 18 歲，並列出保證名額途徑的組成（慈善籌款額、Good for Age 及 GCM Legends 申請期、E2 會員途徑）；官方未有公布保證名額的劃一總價，不作合計估算。抽籤截止的香港時間換算經核實無誤。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 東京馬拉松 2027：一般資格及費用說明補上</div><div class="meta" style="white-space:normal">按大會官方參加指引，資格說明補上一般組別資格（比賽日年滿 19 歲，並須有能力於 6 小時 30 分鐘內完成全馬）；費用說明註明金額已包手續費及稅項。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 華倫西亞馬拉松：中籤繳費時段補上</div><div class="meta" style="white-space:normal">按大會官方報名資訊頁，報名說明補上中籤者繳費時段的確實時間（西班牙半島時間，並附香港時間換算），並補上繳費階段；抽籤截止階段補上時間。資料核實日期統一更新，消除不同欄位日期不一致。參賽年齡官方報名頁未有列明，未能核實，維持不填。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 截止倒數頁及英文費用標示：顯示修復（審查橋第 3 轉）</div><div class="meta" style="white-space:normal">截止倒數頁頂部補上時間口徑說明：時間以主辦單位公布的時區列出，括號內為香港時間，只公布日期的賽事不列時間；未存香港時間的條目現會按其時區自動換算顯示。達標制賽事的時間表標題更正為達標時間表，不再誤標為抽籤時間表。英文頁面的結構化費用項目現帶組別名稱，不再只顯示金額。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 熊本城馬拉松：官方連結更正及所需文件補上</div><div class="meta" style="white-space:normal">官方連結早前指向未能開啟的網址，現按大會官方網站更正。同時按大會官方報名頁及常見問題，補上所需文件：領取號碼布前須預先登記面部照片及身分證明文件（大會以人臉識別核對身分，登記方法於抽籤後通知中籤跑手；接受的文件種類官方未有列明）；與伴跑者參賽者須於受付提交伴走登録用紙並出示障礙者手帳等證明。賽前包的領取規則亦已同步補上人臉識別登記安排。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 長野馬拉松：所需文件補上</div><div class="meta" style="white-space:normal">按大會官方募集要項，補上所需文件：預計完賽時間 3 小時 30 分以內的跑手須提交 2023 年 10 月 1 日或之後認證賽事的成績證明並於 2026 年 11 月 6 日或之前上載；半精英組別（2 小時 40 分以內）同樣須提交成績證明。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 季前田徑測試賽、公民田徑錦標賽第一站：報名狀態更正</div><div class="meta" style="white-space:normal">季前田徑測試賽暨接力嘉年華的報名已於 2026 年 12 月 18 日下午 2 時截止，狀態更正為已截止。公民田徑錦標賽 2027 第一站原定 12 月 19 日截止，大會其後於賽事專頁公布尚餘少量名額、即將截止，新截止日期未有公布；本站已撤下舊截止日期，報名方法說明同步更新，狀態維持接受報名。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 皇后鎮、Canyons 及奧斯汀馬拉松：截止時間時區標籤補齊</div><div class="meta" style="white-space:normal">三場賽事的截止時間早前欠缺完整時區標示。皇后鎮馬拉松按大會官方報名資訊頁，開報（11 月 24 日上午 11 時）及截止（11 月 12 日晚上 7 時）均為紐西蘭時間，現已補上時區標籤。Canyons Endurance Runs 按 UTMB 官方報名頁，網上報名於 2027 年 4 月 18 日晚上 11 時 59 分（太平洋時間）截止，現已補上時區及香港時間（4 月 19 日下午 2 時 59 分）。奧斯汀馬拉松的截止時間早前只標示「當地時間」，現按官方公布更正為美國中部時間下午 3 時，並補上香港時間（2 月 14 日上午 5 時）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 20 日 — 名古屋女子馬拉松：海外費用階段及精英途徑補齊</div><div class="meta" style="white-space:normal">結構化費用早前把海外報名合併為單一 ¥25,000，漏列早鳥階段，精英組別亦未有列入費用及報名階段。按大會官方報名頁及官方概要，海外報名分早鳥 ¥24,000（8 月 11 日至 24 日）及常規 ¥25,000（8 月 25 日至 12 月 25 日）兩階段，精英組別 ¥19,000 於 12 月 1 日中午 12 時至 2027 年 2 月 1 日接受報名（日本時間），現已分開列明並補上精英途徑的開始及截止階段；慈善、挑戰等其餘組別按官方概要只限日本國內居住者，不列作海外途徑。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 渣打香港馬拉松 2027：項目補齊、結構化費用及報名階段補上</div><div class="meta" style="white-space:normal">賽事項目早前漏列 10 公里輪椅賽（大會四項主賽事之一），現已補上。同時按大會官方條款及細則與官方賽事日程，補齊結構化費用（全馬、半馬、10 公里及 10 公里輪椅賽，本地／非本地共八項）及完整報名階段（達標跑手優先報名 9 月 4 日至 7 日、公眾抽籤 9 月 11 日至 20 日、兩輪抽籤結果 9 月 25 日及 10 月 7 日下午 2 時、第二輪截止付款 10 月 10 日晚上 11 時 59 分，均為香港時間），費用說明同步更新。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 名古屋女子馬拉松：費用標示更正</div><div class="meta" style="white-space:normal">一般（抽籤）報名已於 9 月 24 日截止，費用欄以抽籤價 ¥19,000 行首，容易誤讀為仍可按此價報名。按主辦單位官方報名頁，海外報名 ¥25,000 先到先得至 12 月 25 日；費用欄現改以海外價行首，抽籤價註明已截止，標題費用改為 ¥25,000。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 高美濕地馬拉松：關門時間及結構化費用補上</div><div class="meta" style="white-space:normal">按主辦單位官方簡章，賽前包補上各組關門時間（42K 6 小時 30 分、21K 4 小時 30 分、10K 2 小時 30 分、5K 1 小時 30 分）；費用改以結構化格式逐組列明（42K NT$1,200、21K NT$1,050、10K NT$900、5K NT$750），港幣估算逐組標明，並補上英文費用說明及英文賽前包。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Val d'Aran by UTMB、Trail Verbier St-Bernard by UTMB：報名狀態及時間更正</div><div class="meta" style="white-space:normal">Val d'Aran 早前列為全面接受報名。按大會官方報名頁現況，TDL、PDA、EXP 及 SKY 已額滿，VDA、CDH、SKY Promesas 及 VHL 10K 仍接受報名，狀態更正為部分組別接受報名；並補上抽籤及直接報名的確實時間（均為中歐時間上午 11 時）與各組別的 UTMB Index 要求。Trail Verbier St-Bernard 的 Verbier Marathon 及 Verbier Marathon X-Treme 已額滿，其餘組別仍接受報名，狀態更正為部分組別接受報名；並補上優先及一般報名的開始時間（10 月 6 日及 8 日上午 10 時，中歐夏令時間）及慈善號碼布安排。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — IRONMAN 70.3 Jönköping：報名狀態更正；IRONMAN 70.3 Swansea：報名說明更正</div><div class="meta" style="white-space:normal">IRONMAN 70.3 Jönköping 早前列為待確認。按 IRONMAN 官方賽事列表及官方公布，2027 年一般報名已經售罄，狀態更正為已截止。IRONMAN 70.3 Swansea 的報名說明早前提及接力組別安排，惟 2027 年接力安排未能在官方頁面核實，有關說法現已撤下，只保留一般名額已售罄的官方狀態。</div></div></div></div>
            <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 三藩市馬拉松：報名費級別更正</div><div class="meta" style="white-space:normal">三藩市馬拉松採分級收費，現行級別已經上移。按官方報名頁，全馬現行級別更正為 US$422（連處理費 US$465.45），第一半馬、第二半馬及週日 5K 的現行級別亦已同步更正，各組別連處理費金額一併列明。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — KAT 100 by UTMB：報名費補上</div><div class="meta" style="white-space:normal">KAT 100 by UTMB 早前寫官方未公布報名費。按大會官方報名頁，現已補上各組別費用（已包處理費及增值稅）：100 Miles €431.42、75K 組別 €279.55、52K 組別 €196.22、24K 組別 €145.15、8K 組別 €77.95，並補上 100 Miles 及 75K 組別的 UTMB Index 要求。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — UTMB Mont-Blanc：報名狀態及賽程補上</div><div class="meta" style="white-space:normal">UTMB Mont-Blanc 早前列為待確認。按大會官方公布，慈善號碼布已於 2026 年 12 月 17 日起接受報名、PTL 隊伍申請亦已開放，狀態更正為部分途徑接受報名；並補上抽籤結果公布時間（2027 年 2 月 2 日上午 11 時，中歐時間）、TDS 及 YCC 本地居民優先報名（1 月 18 日起）、PTL 申請時段（12 月 17 至 22 日）及慈善號碼布的組別分配（UTMB 200／CCC 65／OCC 35）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 一批賽事：費用及報名時間補上</div><div class="meta" style="white-space:normal">Eiger Ultra Trail by UTMB 補上各組別官方費用（E101 CHF 379 起，E250 按隊伍人數及級別列明）及直接報名時間（10 月 13 日及 15 日下午 2 時，中歐夏令時間），狀態按各組別現況更正為部分組別接受報名；Monte Rosa Walserwaeg 補上優先報名時段的開始時間（上午 11 時，中歐夏令時間）。IRONMAN 70.3 Desaru Coast 及 Quito Trail by UTMB 的官方費用已按結構化格式列明（金額經官方報名頁核實無誤）；雷克雅未克馬拉松按大會官方價目表補上超級優惠級別 ISK 15,930 及各級別的適用日期。PIUT 的費用表標籤已整理，各組別現行及下一級別金額分開列明（金額無變）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Mozart 100、Kaga Spa Trail、白朗峰馬拉松：報名費補上</div><div class="meta" style="white-space:normal">三場賽事早前寫官方未公布報名費。按各自主辦單位官方公布：Mozart 100 現行級別 €414.62（下一級別 €428.06，已包增值稅及手續費）；Kaga Spa Trail 100K ¥47,000、50K ¥34,000、20K ¥19,000（已包稅項及手續費），並補上報名時段（2026 年 10 月 22 日一般報名開始，2027 年 3 月 31 日截止）；白朗峰馬拉松 90K €145、42K €85、23K €52 等各組費用，另須繳付強制碳補償費用，其抽籤組別已截止、10K 等組別改以先到先得開放，狀態更正為部分組別接受報名。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Trail 100 Andorra、Zugspitz Ultratrail：費用級別及狀態更正</div><div class="meta" style="white-space:normal">Trail 100 Andorra 早前列出的 21K 及 80K 金額屬下一價格級別，現按官方現行級別更正為 21K €126.97、80K €265.47；105K 早前寫只剩特別名額，官方現正公開報名（€315.10）；50K 慈善名額金額未能核實，現已撤下，狀態更正為部分組別接受報名。Zugspitz Ultratrail 的官方賽期為 6 月 17 至 19 日，結束日由 6 月 20 日更正為 6 月 19 日；七個距離中六個已售罄，只餘 ZUT100，狀態更正為部分組別接受報名。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — IRONMAN 70.3 Eagleman：現行價格級別更正</div><div class="meta" style="white-space:normal">Eagleman 個人組早前列出的 US$508.76 為首階段價格。按 IRONMAN 官方報名頁現行價格，個人組全包價已升至 US$597.24（已包處理費），現已更正並列明兩個級別。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — IRONMAN 70.3 達沃、IRONMAN 70.3 Mont-Tremblant、Saint-Jacques by UTMB：場地及費用補上</div><div class="meta" style="white-space:normal">三場賽事早前未有列出場地。按各自主辦單位官方公布：達沃場地為 Bago Aplaya Esplanade（Davao City Coastal Road）；Mont-Tremblant 場地為 Mont-Tremblant, QC, Canada；Saint-Jacques 終點為 Le Puy-en-Velay，並補上其官方分級收費（另加 8% 行政費）。達沃及 Mont-Tremblant 並已按官方賽程補上領取選手包及比賽日安排。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 斯德哥爾摩馬拉松：報名費級別更正</div><div class="meta" style="white-space:normal">斯德哥爾摩馬拉松早前列出的分級費用有誤。按大會官方網站 2027 年價格表，現更正為 SEK 1,295／1,495／1,795／1,995；早前列出的名額轉讓改名費 SEK 300 未能在官方頁面核實，現已撤下（官方改名安排經 bytastartplats.se 於 2027 年 2 月 1 日起辦理，費用官方未有公布）；報名方式補上為先到先得，首個報名期於 2026 年 5 月 25 日開始。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 仙台國際半程馬拉松：狀態及場地更正</div><div class="meta" style="white-space:normal">仙台國際半程馬拉松早前寫日本國內組別全部額滿。按大會官方報名時段，國內一般組 II 的報名期至 12 月 23 日，故鄉納稅（仙台市外）名額及 JTB 海外名額則已額滿，海外報名仍開放，狀態現更正為部分組別接受報名；場地按大會要項補上為弘進ゴム Athlete Park Sendai（仙台市陸上競技場）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 新加坡國際三項鐵人賽：開報日期及費用補上</div><div class="meta" style="white-space:normal">新加坡國際三項鐵人賽早前列為接受報名。按主辦單位官方收費頁，各組別均於 2026 年 12 月 27 日才開始接受報名，現已補上開報日期，狀態改為尚未開始；收費表早前漏列兒童組及 Fun Kids Tri-Out 組別，現已按官方收費表補上。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 一批賽事：報名狀態、開報日期及場地更正</div><div class="meta" style="white-space:normal">IRONMAN 70.3 澳洲 Penrith 站一般報名已經售罄，狀態更正為已截止；IRONMAN 70.3 峴港補上報名方式為先到先得，2027 年報名現正開放；Mountain Ultra Trail by UTMB 的 MUT Marathon 組別已額滿、其餘距離仍接受報名，狀態更正為部分組別接受報名，並補上各組起步時間及組別距離；愛丁堡馬拉松標準名額已售罄，慈善名額及 Good for Age 達標途徑仍可報名，狀態更正為部分組別接受報名，並補上 2026 年 4 月 20 日開報及達標途徑說明；Alsace Grand Est by UTMB 補上開報日期（2026 年 8 月 6 日）及場地 Obernai；IRONMAN 70.3 Mallorca 補上場地 Alcúdia。以上均按各自主辦單位官方公布核實。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 一批賽事：報名費補上及更正</div><div class="meta" style="white-space:normal">Flying Pig 馬拉松早前寫官方未公布費用，按官方報名平台 Race Roster 現行價格，現已補上各組別費用（全馬實體 US41.08 起，已包費用）；IRONMAN 70.3 Gulf Coast 早前的價格級別已被取代，按官方報名頁現列價格更正（個人組 US75.64，已包處理費）；IRONMAN 70.3 北加州早前寫官方未公布費用，按官方報名頁現已補上（個人組 US75.77，已包處理費）；哥本哈根馬拉松中籤後費用早前未有列明，現按官方公布補上為 DKK 995（另加行政費及可選保險）；IRONMAN 蘭薩羅特早前寫官方未公布費用，按官方報名頁現已補上（全包 €860.86）；Rothrock by UTMB 及 Ultra-Trail Australia by UTMB 的官方費用已補上結構化列明；Mountain Ultra Trail by UTMB 早前寫官方未公布費用，官方報名頁其實已刊出南非蘭特分級收費，現已補上；赫爾辛基馬拉松費用（€82 至 2027 年 1 月 12 日，其後 €89）已補上結構化列明；開普敦馬拉松費用已按官方報名平台補上結構化列明；卡加利馬拉松補上場地、起步時間及官方列明的 Fair Entry 與青少年收費，成人分級收費官方未有刊出，維持於報名平台顯示。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 匹茲堡馬拉松：起步時間更正</div><div class="meta" style="white-space:normal">匹茲堡馬拉松早前列出的起步時間 06:45 實為手搖單車組別的起步時間。按主辦單位官方賽事頁，馬拉松起步為 07:00（美東時間），現已更正；費用說明亦已改為列明於官方報名平台 Race Roster 顯示。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 臺北馬拉松：備註改寫為正式書面語</div><div class="meta" style="white-space:normal">臺北馬拉松賽事頁的備註早前以口語寫成並帶有編輯角度的說明，現已改寫為正式書面語，只保留賽事本身的資料（每年 12 月舉行、台灣最大型路跑賽事之一、2027 年屆別尚待大會公布）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 渥太華馬拉松：官方連結更正</div><div class="meta" style="white-space:normal">渥太華馬拉松早前列出的主辦單位頁面連結已經失效（主辦單位 Run Ottawa 已改版網站）。現已更換為主辦單位現行的賽事週末資訊頁，賽事日期及安排以該頁公布為準。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — SKY HUNTER 奇岩連峰越野挑戰賽：官方連結撤下</div><div class="meta" style="white-space:normal">SKY HUNTER 奇岩連峰越野挑戰賽早前列出的主辦單位產品頁已被下架；2027 年正式報名頁連結未能在主辦單位（中華民國越野跑協會）網站核實，現先撤下連結，待官方頁面確認後再補上。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 溫哥華馬拉松：費用貨幣更正及新增抽籤途徑</div><div class="meta" style="white-space:normal">溫哥華馬拉松結構化費用早前誤標為澳元，現按主辦單位官方價格更正為加元（開賣價 CA$155、最終級別 CA$210）；一般名額已額滿，主辦單位現另設全馬抽籤釋出 200 個額外名額，2027 年 1 月 10 日 23:59（太平洋時間）截止，中籤者 1 月 12 日或之前獲通知，賽事頁已補上此途徑，狀態改為部分組別可報名。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Amazean Jungle Thailand by UTMB：報名費、場地及組別補上</div><div class="meta" style="white-space:normal">Amazean Jungle 早前寫官方未公布報名費。按官方報名平台 RunningConnect 的分級收費，現已補上各組別三級價格（泰銖，另加 8% 行政費）；起終點按官方頁面補上為 Betong Mongkollit Tunnel 起步、Betong Clock Tower 終點，各組別實際距離亦已按官方公布列明。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Puerto Vallarta Mexico by UTMB：開報及截止日期補上</div><div class="meta" style="white-space:normal">Puerto Vallarta 早前未有列出開報及截止日期。按 UTMB 官方報名條款，報名於 2026 年 7 月 6 日 09:00（中部時間）開始（UTMB Index 跑手優先至 7 月 8 日），2027 年 2 月 26 日 23:59 截止，現已補上。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 萬金石馬拉松：10K 費用、起步時間及領取選手包補上</div><div class="meta" style="white-space:normal">萬金石馬拉松早前只列全馬費用。按大會官方競賽規程，現已補上 10K 挑戰跑費用 NT$800（另加晶片押金 NT$100）、各組起步時間（全馬 06:00、10K 06:20，台灣時間）、抽籤時段時間，以及於新莊體育館領取選手包的日期與安排。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 一批賽事：起步時間、報名方式及場地補上</div><div class="meta" style="white-space:normal">靜岡馬拉松補上起步 08:20（日本時間）及開報時間 20:00；巴塞隆拿馬拉松補上起步 08:30（輪椅組 08:25）；長野馬拉松補上起步 08:30（日本時間）；大阪馬拉松報名方式更正為混合制並補上慈善跑手途徑；Jujuy by UTMB 組別名稱按官方更正為 WAYRA 35K；IRONMAN 70.3 巴拿馬補上場地及售罄分級收費說明；5150 Subic Bay 補上場地；首爾馬拉松補上海外報名開始時間 10:00（韓國時間）；大邱馬拉松註明第三輪海外跑手資格官方未有公布。以上均按各自主辦單位官方公布核實。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 渣打臺北公益馬拉松：報名費、起步時間及截止時間補上</div><div class="meta" style="white-space:normal">渣打臺北公益馬拉松早前寫官方未公布報名費。按主辦單位官方組別頁面，一般報名費用為全馬 TWD 1,500、半馬 TWD 1,300、12K TWD 850、3K TWD 650，現已補上；並補上各組起步時間（05:00／05:20／06:15／09:30，台灣時間）及報名截止時間（2026 年 10 月 30 日 16:00）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 別府大分每日馬拉松：報名方法及截止標籤更正</div><div class="meta" style="white-space:normal">別府大分每日馬拉松的報名方法已按大會官方公布改寫，逐組列明截止日期及時間：組別 1 至 2026 年 12 月 7 日 17:00、組別 2–4 至 2026 年 9 月 10 日 17:00（日本時間），並補上 11 月 4–10 日的二次募集；12 月 7 日的截止標籤更正為組別 1。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 邁阿密馬拉松：報名方法更正</div><div class="meta" style="white-space:normal">邁阿密馬拉松的報名方法已更正，列明一般報名先到先得並已售罄，其後候補名單以抽籤方式選人，獲選者會收到限時邀請連結。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Tarawera 超級越野賽：TMiler 費用補上</div><div class="meta" style="white-space:normal">Tarawera 超級越野賽的 TMiler 費用已按主辦單位官方現行價格補上為 NZ$1,100，並列明 UTMB Index 跑手優先報名及 TMiler 資格要求。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — IRONMAN 70.3 馬斯喀特：起步時間撤下</div><div class="meta" style="white-space:normal">IRONMAN 70.3 馬斯喀特早前列出的起步時間屬 2026 年資料，2027 年官方未有公布，現已撤下，待官方公布後再補上。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 迪士尼馬拉松：半馬費用更正及起步時間補上</div><div class="meta" style="white-space:normal">迪士尼馬拉松的半馬費用已按官方分級更正為 US$249（至 9 月 14 日）及 US$259（9 月 15 日起），並補上 04:30 起步時間（美東時間）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 奧斯汀馬拉松：官方連結更換及場地補上</div><div class="meta" style="white-space:normal">奧斯汀馬拉松早前的官方連結已失效，現已更換為主辦單位官方公布頁面，並補上起點場地（Downtown Austin，2nd & Congress Ave）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 北九州馬拉松：起步時間及截止補上</div><div class="meta" style="white-space:normal">北九州馬拉松已按官方公布補上 09:00 起步時間；先到先得組別（包括海外組）截止為 2026 年 11 月 6 日 20:00（日本時間），一般抽籤已於 2026 年 9 月 24 日截止。</div></div></div></div>
            <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 一批賽事：起步時間及場地補上</div><div class="meta" style="white-space:normal">IRONMAN 70.3 艾哈邁達巴德、Challenge Wānaka、京都馬拉松、西維爾馬拉松、熊本城馬拉松及拿坡里半程馬拉松已按各自主辦單位官方公布覆核，補上早前缺漏的起步時間及場地資料；熊本城馬拉松並補上連手續費的總額說明。</div></div></div></div>
                              <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 高雄馬拉松：官方連結更正</div><div class="meta" style="white-space:normal">高雄馬拉松早前列出的官方連結指向主辦單位的適應體育競賽規則頁面，並非一般組別的活動簡章。現已更正為官方活動簡章頁面；比賽日期、費用及報名時段經官方簡章核實無誤。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 胡志明市馬拉松：報名狀態更正</div><div class="meta" style="white-space:normal">胡志明市馬拉松早前列為全部組別截止。按主辦單位官方組別頁面，全馬組別已截止並設候補名單，半馬及 10K 頁面未有公布截止，現已更正為部分組別截止；場地欄早前寫的凌晨 3 時起步並不對應任何組別（各組起步為 02:30、03:30、04:15），現已刪除。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Arc of Attrition by UTMB：日文版報名說明更正</div><div class="meta" style="white-space:normal">Arc of Attrition 的日文版報名說明早前把額滿組別寫反。按主辦單位官方頁面，100M、100K 及 50K 已額滿，只餘 20K 接受報名，日文說明現已更正；中文及英文版本一直正確，無需更改。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 新加坡 T100 三鐵：報名費補上</div><div class="meta" style="white-space:normal">新加坡 T100 早前寫官方未公布費用。按主辦單位官方參賽頁及官方報名平台現行價格，2027 年各組別費用已經刊出，現已按官方價格補上各組別收費及價格調整日期；並補上青少年水陸兩項組別。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Grand Raid du Ventoux by UTMB：報名費、場地及組別補上</div><div class="meta" style="white-space:normal">Grand Raid du Ventoux 早前寫官方未公布費用。按主辦單位公布的分級收費，現已補上各組別費用（另加行政費）；起終點按官方公布更正為 Malaucène，組別距離及爬升亦已按官方頁面補上，並補上法國參賽健康要求（PPS 或法國田總牌照）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Challenge 系列臺東站：狀態更正及終點補上</div><div class="meta" style="white-space:normal">Challenge 系列臺東站早前狀態列為待確認。按 Challenge Family 官方賽事曆，此站現已接受報名，狀態現已更正；終點按官方資料補上為臺東縣立體育場。費用官方仍未公布，維持不刊出。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 大北跑半程馬拉松：撤下未經官方公布的第二輪抽籤日期</div><div class="meta" style="white-space:normal">大北跑早前列出 2027 年 1 月第二輪抽籤的確實日期及時間，該等日期只見於個別二手來源，主辦單位官方公布至今只確認 1 月會舉行第二輪抽籤，未有公布確實日期。現已撤下有關日期及時間，改為標明官方尚未公布。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 黃金海岸馬拉松：報名方式及結果公布時段更正</div><div class="meta" style="white-space:normal">黃金海岸馬拉松早前只標示為抽籤制。此賽事同時設有先到先得的其他組別公開報名及達標、慈善與會員保證名額途徑，報名方式現已更正為混合制；中籤通知按官方公布為 2027 年 1 月 19 至 28 日分批發出，頁面說明已同步更正。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 莫干山 by UTMB：報名方式更正</div><div class="meta" style="white-space:normal">莫干山 by UTMB 早前只標示為抽籤制。按主辦單位官方報名頁，國際跑手經 MyUTMB 直接報名付款，抽籤安排只適用於中國內地跑手的國內報名平台，報名方式現已更正為混合制並分開列明兩條途徑。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 芝加哥馬拉松：報名方式、時間及起步補上</div><div class="meta" style="white-space:normal">芝加哥馬拉松設有時間達標、Legacy 等保證名額途徑與非保證抽籤並行，報名方式現已更正為混合制；並按官方公布補上申請時段的開始及截止時間（美國中部時間）及比賽日起步時間與分浪安排。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 波圖馬拉松：報名費更正、場地及報名資料補上</div><div class="meta" style="white-space:normal">波圖馬拉松早前列出的其後價格級別及博覽會價格，未能在主辦單位 2027 年官方資料核實，現已撤下，只保留官方報名平台現行刊出的聖誕優惠及 VIP 價格，並標明其後收費官方未公布；起終點、開報日期及領取選手包安排已按官方規章補上。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Canyons Endurance Runs by UTMB：賽事結束日更正</div><div class="meta" style="white-space:normal">Canyons Endurance Runs 的各項賽事於 2027 年 4 月 23 及 24 日舉行，早前列出的結束日包括 4 月 25 日，現已更正為 4 月 24 日。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 波士頓、納什維爾、馬德里、大蘇爾、柏林、法蘭克福、佛羅倫斯、富士山及華倫西亞賽事：時間、場地與賽前安排補上</div><div class="meta" style="white-space:normal">波士頓馬拉松補上報名時段時間（美東時間）；納什維爾補上各組起步時間；馬德里補上一般報名開始日期；大蘇爾補上起步時間的時區（太平洋夏令時間）；柏林補上分浪起步時間、前一日 5 公里賽事及領取選手包安排；法蘭克福補上開報日期及報名方式分類；佛羅倫斯補上報名方式分類及海外跑手競賽組文件要求；富士山越野賽補上領取選手包及裝備檢查安排；IRONMAN 70.3 華倫西亞按官方賽道資料補上游泳起點及終點。以上均按各自主辦單位官方公布補上。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — IRONMAN 德州：報名費港元約價更正</div><div class="meta" style="white-space:normal">Memorial Hermann IRONMAN 賽事的官方最後列出的個人組報名費為 US$1,163.66（已包處理費）。本站早前誤讀 IRONMAN 德州此金額的小數點寫法，賽事頁顯示的港元約價為 9 元，現已更正為約 9,110 元。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — IRONMAN 紐西蘭：起步時間更正</div><div class="meta" style="white-space:normal">IRONMAN 紐西蘭早前列出起步時間為職業男 07:45、職業女 07:50、分齡組 08:00。按主辦單位 2026 年 12 月 16 日更新的官方賽程頁，起步時間已改為職業男 08:10、職業女 08:15、Para 組 08:16、分齡組 08:25，現已更正。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 洛杉磯馬拉松：慈善名額狀態及起步時間</div><div class="meta" style="white-space:normal">洛杉磯馬拉松早前寫一般名額售罄後仍可經慈善夥伴或 Team TMF 名額參加。按主辦單位官方報名頁，全馬的慈善／Team TMF 名額亦已售罄，只餘 Team TMF 候補名單，現已更正；並補上起步時間 07:00（太平洋時間）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 名古屋女子馬拉松：獎金更正及時間補上</div><div class="meta" style="white-space:normal">名古屋女子馬拉松早前寫官方未有公布獎金金額。按大會官方概要，總排名第一名獎金為日圓一千五百萬元，現已更正；並補上國內抽籤時段（9 月 17 日 20:00 至 9 月 24 日 23:59，日本時間）及海外報名開始時間（8 月 11 日 10:00，日本時間）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Chianti Ultra Trail by UTMB：候補安排、開報及截止更正</div><div class="meta" style="white-space:normal">Chianti Ultra Trail 早前寫額滿組別設候補安排。按主辦單位條款，此賽事不設候補名單，額滿後不會重開，現已更正；並補上一般報名開始日期 2026 年 6 月 5 日及報名截止 2027 年 2 月 27 日。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — IRONMAN 70.3 吉朗：售罄狀態確認</div><div class="meta" style="white-space:normal">IRONMAN 70.3 吉朗的賽事狀態早前已列為已截止，但說明仍寫官網未顯示售票狀態。按 IRONMAN 官方賽事列表，此站已確定售罄（Registration Sold Out），說明現已更正。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — MetaSprint 三項鐵人賽：費用及截止補上</div><div class="meta" style="white-space:normal">MetaSprint 三項鐵人賽早前寫官方未公布費用。按主辦單位官方收費表，2027 年各組別費用已經刊出（新加坡元，未包 9% GST，一般階段至 2027 年 1 月 25 日，其後為最終階段），現已按官方收費表補上；並補上報名截止 2027 年 3 月 9 日。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Istria 100 by UTMB：官方連結、報名方式及起步時間更正</div><div class="meta" style="white-space:normal">Istria 100 by UTMB 早前連結至另一場 UTMB 賽事的頁面，現已更正為官方報名頁；報名方式按官方常見問題補上為先到先得；並補上全部組別起步時間（168K 4 月 2 日 17:00、110K 4 月 3 日 07:00、69K 09:00、42K 12:00、21K 4 月 4 日 10:00）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Tenerife Bluetrail by UTMB：狀態更正及起步時間補上</div><div class="meta" style="white-space:normal">Tenerife Bluetrail 早前顯示全面接受報名。按主辦單位官方頁面（2026 年 11 月底），110K、82K、68K、47K、24K 及 47K 接力組別已額滿，只餘垂直夜跑挑戰仍接受報名，狀態現已更正；並補上 47K 及接力組起步（4 月 10 日 08:30）及垂直夜跑起步（4 月 8 日 20:30）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — Desert Rats by UTMB：費用、截止及起步時間補上</div><div class="meta" style="white-space:normal">Desert Rats 早前寫官方未公布費用。按主辦單位官方報名頁，費用已經刊出：100K US$340、50K US$220、21K US$165、10K US$69.63（另加處理費），現已補上；並補上網上報名截止 2027 年 4 月 4 日 23:59（太平洋時間）及各組起步時間。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 19 日 — 東京、羅馬、無錫、清奈及廣島賽事：時間與場地資料補上</div><div class="meta" style="white-space:normal">東京馬拉松補上起步時間 09:10（日本時間，輪椅組 09:05）；羅馬馬拉松補上起步時間 08:30；無錫馬拉松補上抽籤開始時間 12 月 8 日 10:00（中國時間）；IRONMAN 70.3 清奈按官方賽程補上場地（MGM Beach Resort／Kovalam Beach）及領取選手包與寄存單車安排；廣島超級越野賽補上報名開始時間 12:00（日本時間）及 25K 起步時間（4 月 11 日 08:00）。以上均按各自主辦單位官方公布補上。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 胡志明市馬拉松：起步時間及狀態更正</div><div class="meta" style="white-space:normal">胡志明市馬拉松全馬起步時間早前列為凌晨 3 時，按主辦單位官方賽事頁現公布，全馬改為凌晨 2 時 30 分起步（限時 6 小時至 08:30），現已更正；全馬報名已經截止並設候補名單，賽事狀態亦已更正。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 武里南馬拉松：狀態更正</div><div class="meta" style="white-space:normal">武里南馬拉松早前顯示接受報名，按官方報名平台，各組別（包括外國跑手組別及慈善名額）已經額滿，狀態更正為已截止，並補上歡樂跑起步時間（21:45）及外國跑手費用（THB 500）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — MetaSprint 水陸兩項賽：狀態、費用及報名期更正</div><div class="meta" style="white-space:normal">MetaSprint 水陸兩項賽早前顯示為待確認，並寫官方未公布費用。按主辦單位官方收費表，2027 年費用已經刊出（新加坡元，未包 9% GST）：XL S$185／最終階段 S$199、短途組 S$121／S$137、短途接力組 S$175／S$192、Discovery S$88／S$98、青少年 S$78／S$88、兒童 S$65／S$70、Fun Kids S$36／S$45，現已補上；賽事現正接受報名，報名期為 2026 年 10 月 14 日至 2027 年 1 月 12 日，狀態已更正。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — MetaSprint 兩項鐵人賽：費用更正</div><div class="meta" style="white-space:normal">MetaSprint 兩項鐵人賽早前寫官方未公布費用，官方收費表其實已經刊出，現已按官方分級收費補上（新加坡元，未包 9% GST）：XL S$190／最終階段 S$215、短途組 S$126／S$140、短途接力組 S$185／S$205、Discovery S$97／S$108、青少年 S$84／S$92、兒童 S$65／S$70、Fun Kids S$36／S$45。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — Mesa 馬拉松：報名費補上</div><div class="meta" style="white-space:normal">Mesa 馬拉松早前因未能核實而撤下費用；現經覆核主辦單位官方報名頁，費用已經刊出，現已補上：全馬 US$189、半馬 US$169、10K US$69（現行價格至 2027 年 1 月 5 日）。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — IRONMAN 70.3 艾哈邁達巴德：英文版費用及開報日期更正</div><div class="meta" style="white-space:normal">IRONMAN 70.3 艾哈邁達巴德的英文版費用早前仍是較早級別金額，現按官方報名頁的現行級別更正（個人組 INR 46,200／41,580、接力隊長 INR 59,950／53,955，已包 18% GST 及處理費），並補上開報日期 2026 年 10 月 14 日。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — Challenge Wānaka：組別距離、費用及截止更正</div><div class="meta" style="white-space:normal">Challenge Wānaka 的組別距離早前按舊賽制列為游泳 2K／單車 90K／跑步 21K，按官方 2027 年「100」賽制更正為 2K／80K／18K；費用早前寫官方未公布，現按官方收費表補上（個人組 NZ$470／520／575、隊際 NZ$605／660／715、Aquabike NZ$299／335／365，另加 Triathlon NZ 一日會籍 NZ$29），並補上報名截止 2027 年 2 月 7 日；早前列出的 07:05 起步時間未能在官方頁面核實，現已撤下。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 大邱馬拉松：報名方式、起步時間及領取選手包更正</div><div class="meta" style="white-space:normal">大邱馬拉松早前未有標明報名方式分類，現按大會公布補上為先到先得（第三輪 12 月 22 日 10:00–18:00 韓國時間申請、12 月 23–24 日繳費），並補上起步時間 08:00。本站原有的通用指南寫賽前到博覽會領取號碼布，大邱馬拉松實際以速遞寄送號碼布及紀念品（約賽前一星期送達），不設博覽會領取，指南已更正。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 悉尼馬拉松：報名費更正</div><div class="meta" style="white-space:normal">悉尼馬拉松 2027 年報名費早前列為澳洲／紐西蘭 AUD 280、國際 AUD 330。按主辦單位官方常見問題頁，中籤跑手於 2026 年 11 月 3 日實際被收取的費用為澳洲／紐西蘭 AUD 285、國際 AUD 340，另加強制碳費，現已更正。主辦單位官方抽籤頁至今仍顯示舊金額，兩頁不符，已按實際收費的官方說明為準。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 首爾馬拉松：撤下錯誤的報名截止日期</div><div class="meta" style="white-space:normal">首爾馬拉松早前列出的報名截止日期 2026 年 11 月 30 日，實為全馬參賽成績的提交限期，並非報名截止日；大會官方海外報名頁並無公布固定報名截止日（先到先得）。現已撤下該截止日期，成績提交限期保留在資格說明內。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 巴黎馬拉松：撤下未公布的起終點</div><div class="meta" style="white-space:normal">巴黎馬拉松早前列出起點香榭麗舍大道、終點 Foch 大道。按主辦單位官方常見問題頁，2027 年賽道及起終點尚未公布（所列為往屆安排），現已撤下，待大會公布後再補上。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 長野馬拉松：海外報名期更正、補上起終點</div><div class="meta" style="white-space:normal">長野馬拉松早前寫報名期至 2026 年 11 月 1 日，該日期只是日本國內（RUNNET）報名期；海外跑手經 JTB AMARYS 的報名期至 11 月 29 日，現已分開列明。賽事起終點早前未有列出，現按官方資料補上：起點長野運動公園、終點長野奧林匹克體育場。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 靜岡馬拉松：報名費補上國內價格</div><div class="meta" style="white-space:normal">靜岡馬拉松早前只列出全馬費用 ¥23,000，該金額為海外跑手價格；日本國內跑手為 ¥16,000，現已按官方規程分開列明。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 渣打臺北公益馬拉松：開報日期更正</div><div class="meta" style="white-space:normal">渣打臺北公益馬拉松早前列出 2026 年 9 月 2 日開報；按大會官方常見問題頁，早鳥報名於 8 月 26 日下午 4 時開始，9 月 2 日為一般報名期開始，開報日期現更正為 2026 年 8 月 26 日。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 京都馬拉松：國內報名費分級更正</div><div class="meta" style="white-space:normal">京都馬拉松早前寫日本國內報名費 ¥18,500 起；按大會官方資料，國內費用分兩級：京都市跑手 ¥18,500、其他國內跑手 ¥19,500，海外 ¥35,000，現已分開列明。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 高雄馬拉松：早鳥優惠金額更正</div><div class="meta" style="white-space:normal">高雄馬拉松早前寫早鳥優惠為每組減 NT$200；按官方收費表，休閒組早鳥價為 NT$400（減 NT$100），只有全馬及半馬減 NT$200，現已更正。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 神戶馬拉松日期、新加坡馬拉松時段、富士山及檀香山賽後連結</div><div class="meta" style="white-space:normal">神戶馬拉松 2027 年日期早前未有列出，現按神戶市（主辦單位之一）官方公布定為 2027 年 11 月 21 日。新加坡國際馬拉松主辦單位已公布 2027 年賽事於 12 月第一個周末舉行，確實日期仍未公布，賽事頁說明已更新。富士山馬拉松（12 月 13 日完賽）已補上官方成績及網上成績證書連結（RUNNET）與官方相片連結（ALLSPO）；檀香山馬拉松已補上官方相片頁連結。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner"><div><div class="nm">2026 年 12 月 18 日 — 仙台國際半程馬拉松：狀態定為接受報名（海外報名開放）</div><div class="meta" style="white-space:normal">仙台國際半程馬拉松的日本國內組別已全部額滿，海外報名（RUN Japan）仍然開放。本站同日較早時曾將狀態列為「部分組別接受報名」；經覆核，海外報名正是本站讀者的報名途徑，狀態定為「接受報名」，並註明「海外報名開放（國內額滿）」，賽事頁的報名途徑分開列明國內（已額滿）與海外（開放）兩條途徑。</div></div></div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 仙台國際半程馬拉松：海外報名渠道及狀態更正</div>
        <div class="meta" style="white-space:normal">仙台國際半程馬拉松的費用說明早前列出 JTB Sports Station 海外平台交易費 11%，仿如仍可經該渠道報名。按大會官方網站 2026 年 12 月 8 日的公布，JTB Sports Station 的海外名額已額滿並關閉，海外報名現只經官方海外平台 RUN Japan（交易費 14%），費用說明已更正。日本國內各組別已全部額滿，賽事狀態改為「部分組別接受報名」並註明「海外報名開放（國內額滿）」，賽事頁的「報名途徑」亦已按此分開列明。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 臺北馬拉松：補上半程馬拉松抽籤時段及費用，截止標籤更正</div>
        <div class="meta" style="white-space:normal">臺北馬拉松早前只列出全程馬拉松的抽籤時段。按大會官方規程，半程馬拉松另設抽籤：登記 2026 年 7 月 27 日 16:00 至 8 月 10 日 17:00，8 月 12 日 10:00 公布結果，現已在賽事頁的「報名途徑」補上，並標明全馬抽籤時段（7 月 3 日至 7 月 15 日）。費用早前漏列半馬報名費，現按規程補上 NT$1,600。另外，賽事頁頁首及列表顯示的截止日期早前只標示為一般截止，該日期實為金標限定組的報名截止，現已改為顯示「金標限定組報名截止」，與規程及頁內時間軸一致。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 阿姆斯特丹馬拉松：開報時間按組別分段顯示</div>
        <div class="meta" style="white-space:normal">阿姆斯特丹馬拉松 2027 年一般報名於 12 月 19 日按組別分段開始：半程馬拉松上午 10 時、全程馬拉松中午 12 時、7.5 公里及其他組別下午 2 時（均為中歐時間）。本站早前只列出全程馬拉松的中午 12 時，半程馬拉松參加者或會遲到兩小時，現已按組別逐段列明開報時間，並補上 Le Champion 會員預售（至 12 月 18 日晚上 11 時 59 分，中歐時間）的報名途徑。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 海軍陸戰隊馬拉松、Laguna Phuket 三鐵及札幌馬拉松：覆核更正</div>
        <div class="meta" style="white-space:normal">海軍陸戰隊馬拉松早前寫公眾報名於 2027 年 4 月 3 日開始，按主辦單位官方網站現頁，公眾報名為 2027 年 4 月 5 日上午 10 時（美東時間），現已更正，並補上主辦單位 2027 年報名計劃的費用（早鳥 US$250／標準 US$265／軍人 US$245）；組別早前列有 50K 及 10K，官方 2027 年賽事名單未有此兩項，現已更正；官方連結改為主辦單位現行官方網站的賽事頁。Laguna Phuket 三鐵的官方連結由接力組分頁改為官方首頁，並按官方公布更正為現已接受報名。札幌馬拉松方面，官方網站至今仍只有 2026 年第 51 屆資料，2027 年日期未有官方公布；本站早前列出的 2027 年 10 月 3 日只見於旅行套票平台，未達官方核實標準，現已撤下，改為標明官方未公布。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 斯德哥爾摩、拿坡里及都靈馬拉松：費用、主辦單位及連結更正</div>
        <div class="meta" style="white-space:normal">斯德哥爾摩馬拉松早前列出的分級費用（SEK 1,295／1,495／1,795／1,995）有誤，按大會官方網站的 2027 年價格級別，更正為 SEK 1,195／1,295／1,395／1,495；主辦單位更正為 Hässelby SK 及 Spårvägens FK（Marathongruppen 為報名系統營運方）；早前列出的售罄日期未能在官方頁面核實，已撤下，名額售罄則經官方報名頁確認。拿坡里馬拉松（Neapolis Marathon）的主辦單位更正為 SSD Neapolis Marathon，早前寫官方未公布費用有誤，官方規章已刊出分級收費 €70／€80／€90／€100／€110 及網上報名截止日期 2027 年 10 月 3 日，現已補上；其狀態早前顯示為接受報名，但官方未有公布開報日期，改回待確認。都靈馬拉松的主辦單位更正為 Team Marathon S.S.D.，賽事英文名稱更正為 FIAT Torino City Marathon，費用補上官方公布的 2027 年 super early bird €45。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — Kullamannen 及 Bariloche（UTMB 系列）：官方連結、狀態及費用更正</div>
        <div class="meta" style="white-space:normal">Kullamannen by UTMB 及 Patagonia Bariloche by UTMB 早前均連結至另一場賽事（Zugspitz）的頁面，現已更正為各場官方網站。Kullamannen 早前寫官方未公布費用有誤，官方報名頁已刊出：100 英里、100K 及 50K 已額滿，只餘 20K（現階段 SEK 1,327.11），狀態更正為接受報名。Bariloche 的官方費用表（各組總額 US$160–488，另加平台費）已按官方公布補上，狀態更正為接受報名。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — IRONMAN 70.3 希臘、IRONMAN 馬來西亞及 70.3 墨爾本：官方連結及報名狀態更正</div>
        <div class="meta" style="white-space:normal">IRONMAN 70.3 希臘（Costa Navarino）、IRONMAN 馬來西亞及 IRONMAN 70.3 墨爾本早前只連結至 IRONMAN Pro Series 賽程頁或推廣頁，現已更正為各站官方賽事頁；三站早前顯示為待確認，經官方頁面核實均已接受報名，現已更正。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 加州國際馬拉松、T50 香港盃、高美濕地馬拉松、岐阜清流半馬及鳥取馬拉松：資料更正</div>
        <div class="meta" style="white-space:normal">加州國際馬拉松（CIM）的報名費早前列為 US$245，按主辦單位官方報名頁更正為 US$243（另加手續費）；其原有報名連結已失效，改為主辦單位官方報名頁。T50 香港盃的連結改為正式列出香港站賽期的 T100 官方公布。高美濕地馬拉松的組別早前漏列 5K，岐阜清流半程馬拉松漏列 3K，現已按官方資料補上。鳥取馬拉松的國內報名已額滿截止，狀態更正為已截止（海外報名期亦已於 2026 年 12 月 11 日結束）。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 全站賽事頁：新增「報名途徑」</div>
        <div class="meta" style="white-space:normal">每場賽事頁新增「報名途徑」欄目，列出該賽事的全部官方報名途徑（公開抽籤、達標直入、先到先得、慈善名額、官方套票、候補名單等），每條途徑標明報名時段、官方有公布的費用及即時狀態；抽籤截止後，仍開放的途徑會自動排在前面。欄目內容只取材自各賽事已核實的報名資料，沒有新增未經核實的途徑、時段或費用。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 渣打香港馬拉松：補上達標跑手優先報名</div>
        <div class="meta" style="white-space:normal">渣打香港馬拉松早前只列出公眾抽籤。按大會官方網站，合資格跑手可經「達標跑手優先報名」報名挑戰組：達標成績須於 2025 年 1 月 1 日至 2026 年 8 月 31 日期間在認可賽事以淨時間做出，名額經大會核實成績證明後才會被確認。我們已在賽事頁補上此途徑及資格說明。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 別府大分每日馬拉松：截止標籤更正</div>
        <div class="meta" style="white-space:normal">別府大分每日馬拉松 2027 年 12 月 7 日的截止日期早前標示為「海外報名截止」。按大會安排及本站已核實的報名方法，該日期是組別 1–3 的登記截止，我們已更正標籤。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 渣打香港馬拉松：補上常用搜尋名稱</div>
        <div class="meta" style="white-space:normal">渣打香港馬拉松的紀錄已補上跑手常用的搜尋名稱「SCHKM」與「渣打香港馬拉松」（SCHKM 是賽事官方英文名稱 Standard Chartered Hong Kong Marathon 的簡稱），在站內搜尋輸入簡稱也可找到這場賽事。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 法蘭克福、里約熱內盧、Chattanooga 及 Kaçkar：紀錄與頁面同步更正</div>
        <div class="meta" style="white-space:normal">IRONMAN 法蘭克福及 70.3 里約熱內盧的一般報名早前已經售罄，賽事頁的狀態欄位卻未有同步，我們已更正為已截止。Chattanooga by UTMB 的英文版費用仍是較早階段的價格（100K US$444.03、50K US$298.62），現已按官方報名頁更正為 100K US$460.68、50K US$309.72、20K US$160.96，並補上網上報名截止時間（2027 年 5 月 30 日 23:59，太平洋時間）。Kaçkar by UTMB 已補上報名截止時間（2027 年 8 月 30 日 23:59，土耳其時間）。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 一批賽事：英文版費用補齊</div>
        <div class="meta" style="white-space:normal">70.3 夏威夷的英文版費用早前仍顯示官方未公布，現已補上個人組 US$624.65。70.3 Eagleman 的英文版費用同樣未有同步，現已補上個人組 US$508.76。70.3 Oceanside 的英文版費用已補上一般組 US$620 及處理費 US$67.11（合共 US$687.11）。70.3 普孔的英文版費用已補上一般組 US$539、接力組 US$715。Jujuy by UTMB 的英文版費用已補上各組別費用（US$100–368）。另外十四場賽事的英文版費用較中文版簡略或有出入（迪士尼世界馬拉松、奧斯汀馬拉松、雙洋馬拉松、祖母馬拉松、臺北國道馬拉松、Tarawera 超級越野賽、拿坡里半馬、墾丁越野賽、70.3 下龍灣、5150 蘇碧灣、Trail 100 Andorra、Zugspitz Ultratrail、Stubai Ultra Trail 及 Quito by UTMB），現已全部按已核實的中文版對齊。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 臺北馬拉松：截止日期標示更正</div>
        <div class="meta" style="white-space:normal">臺北馬拉松 2026 的賽事頁早前將 8 月 20 日標示為「海外報名截止」。按大會官方規章，賽事並無海外報名渠道，該日期是金標全馬限定組的報名截止（8 月 20 日 17:00），我們已更正標示，並補上截止時間。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 仙台半馬：海外報名平台費用說明補齊</div>
        <div class="meta" style="white-space:normal">仙台國際半馬 2027 的報名費 8,000 日圓維持不變（官方海外報名平台 RUN Japan 及大會費用表均有列明）；早前只寫海外平台另加交易費但未有列明比率，現已按官方公布補齊：RUN Japan 加 14%、JTB Sports Station 加 11%。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 華倫西亞馬拉松：費用註腳補上預授權說明</div>
        <div class="meta" style="white-space:normal">華倫西亞馬拉松 2027 的費用註腳早前只列中籤後繳費 €180（候補名額 €200），未有提及登記抽籤時須以銀行卡預授權 €5。按大會官方報名條款，該 €5 只是預授權凍結、不作實際扣款並會自動解除，我們已在費用註腳補齊。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 維也納馬拉松：賽事卡列明仍可報名的組別</div>
        <div class="meta" style="white-space:normal">維也納馬拉松 2027 的賽事卡早前只顯示「部分組別接受報名」，未有列明哪些組別。按主辦單位官方公布，全馬、半馬及接力已售罄（免費候補名單開放至 2027 年 3 月 7 日），10K 及 5K 仍接受報名；賽事卡現已直接列明，賽事頁的組別說明維持不變。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 一批 UTMB 賽事：官方連結、狀態及費用更正（第四批）</div>
        <div class="meta" style="white-space:normal">Julian Alps、Snowbasin、Skyline Scotland、Grindstone、Paraty Brazil、Kodiak 及 Baie du Mont-Saint-Michel 七場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面，現已全部更正為各場官方網站，並按官方公布更新：Julian Alps、Snowbasin、Skyline Scotland、Grindstone、Paraty 及 Kodiak 早前顯示為待確認，實際已接受報名；Baie du Mont-Saint-Michel 首屆賽事開報首日已經售罄，現已更正為已截止（只餘 2027 年初推出的慈善號碼布）；Julian Alps、Snowbasin 及 Grindstone 早前寫官方未公布費用，官方現已刊出費用表，我們已補上。Skyline Scotland、Paraty 及 Kodiak 的費用未能在官方公開頁面核實，維持不刊出。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 一批 IRONMAN 賽事：官方連結及報名狀態更正（第四批）</div>
        <div class="meta" style="white-space:normal">IRONMAN 威爾斯、70.3 Emilia Romagna、IRONMAN 巴塞隆拿、70.3 Santa Cruz、70.3 Cascais、70.3 Dhofar、70.3 Florianópolis 及 70.3 Port Macquarie 八站，早前只連結至 IRONMAN Pro Series 賽程頁或推廣頁，現已更正為各站官方賽事頁，並按官方公布更新：威爾斯、Emilia Romagna、Cascais 及 Florianópolis 一般報名已售罄（早前顯示為待確認），現已更正為已截止；巴塞隆拿早前顯示為已截止，經官方頁面核實，原因為一般報名售罄；Florianópolis 已補上官方費用（個人組 US$715，連處理費）；Dhofar 官方頁面顯示即將開放報名，維持待確認。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 里斯本、雙城、科隆、都柏林及底特律馬拉松：資料更正</div>
        <div class="meta" style="white-space:normal">里斯本馬拉松早前連結至 AIMS 分頁而非主辦單位網站，現已更正；其狀態早前顯示為接受報名，但官方 2027 年規章及資訊頁未有公布開報安排，原列的 €74／€99／€134 屬 2026 年數字，現已撤下，狀態改為待確認。雙城馬拉松早前列出的 US$162 屬 2026 年價格，2027 年費用官方未有公布，現已撤下。科隆馬拉松的主辦單位已更正為 Kölner Verein für AusdauerSport e.V.，接力費用更正為分級 €160／€180／€205（現行 €205）；早前列出的開報及截止日期未能在官方頁面核實，已撤下。都柏林馬拉松的主辦單位已更正為 Dublin Marathon Group，抽籤日期（2026 年 11 月 12 日至 17 日，11 月 25 日公布結果）已按官方公布補上。底特律馬拉松的主辦單位已更正為 Motiv Sports；早前指報名經 Enmotive 平台的說法未能按 2027 年官方資料核實，已撤下。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 維也納、Chianti、Alsace、Lavaredo、Arc of Attrition 及 Saint-Jacques：部分組別仍可報名，狀態更正</div>
        <div class="meta" style="white-space:normal">維也納馬拉松、Chianti Ultra Trail、Alsace Grand Est 及 Lavaredo Ultra Trail 早前一律顯示為「已截止」，但按主辦單位官方公布，四場均仍有部分組別接受一般報名：維也納全馬、半馬及接力已售罄，10K 及 5K 仍接受報名；Chianti 的 20K、46K、73K 及 123K 名額已滿，10K 葡萄酒跑仍接受報名；Alsace 五個長距離組別已額滿，只餘青少年組 Trail des Ecuyers 10.5K 仍接受報名；Lavaredo 長距離組別抽籤已結束，只餘 10K 仍接受報名，其報名方法亦已按此更正。另有兩場情況相反：Arc of Attrition 及 Saint-Jacques 早前顯示為「接受報名」，但主要組別已額滿——Arc 的 100M、100K 及 50K 已額滿，只餘 20K 仍接受報名，其報名方法早前誤列 100M 仍可報名，現一併更正；Saint-Jacques 的 100M、100K、50K 及 20K 已額滿，只餘 12K 仍接受報名。我們已新增「部分組別接受報名」狀態，六場現以此顯示，並列入「報名中」篩選；主要組別已截止或額滿的事實，賽事頁的報名方法一欄有列明。只餘候補、慈善或登記碼名額的賽事，維持顯示「已截止」。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 一批 UTMB 賽事：官方連結、狀態及費用更正（第三批）</div>
        <div class="meta" style="white-space:normal">Quito Trail、KAT 100、Gauja、Borealys、Malaysia Ultra-Trail、Wildstrubel 及 Kaçkar 七場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面，現已全部更正為各場官方網站，並按官方公布更新：KAT 100 及 Gauja 早前顯示為待確認，實際已接受報名；Borealys 及 Kaçkar 早前寫官方未公布費用，官方現已刊出費用表，我們已補上（Kaçkar 並補上報名截止：2027 年 8 月 30 日 23:59，土耳其時間）。UTMB 白朗峰總決賽方面：早前只分類為抽籤制，實際 TDS 及 YCC 屬先到先得、PTL 屬申請制，現已更正為混合制，並補上抽籤日期（2027 年 1 月 19 日至 28 日，2 月 2 日公布結果）及參賽資格要求。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 一批 IRONMAN 賽事：官方連結、報名狀態及費用更正（第三批）</div>
        <div class="meta" style="white-space:normal">Lake Placid、70.3 迪沙魯海岸、70.3 Maine、70.3 拉普拉普、70.3 里約熱內盧、70.3 Vichy、70.3 世界錦標賽、70.3 Duisburg、70.3 Zell am See、70.3 威斯康星、IRONMAN 法國尼斯、南北海道、70.3 Weymouth 及 70.3 陽光海岸十四站，早前只連結至 IRONMAN Pro Series 賽程頁或推廣頁，現已更正為各站官方賽事頁，並按官方公布更新：Lake Placid、Maine、Duisburg、Zell am See 及 Weymouth 一般報名已售罄（早前顯示為待確認或未有標明）；迪沙魯海岸、拉普拉普及陽光海岸早前顯示為待確認，實際已接受報名；里約熱內盧一般報名已售罄；70.3 世界錦標賽屬達標名額制（須於官方資格賽取得名額），早前未有說明，現已補上；Lake Placid 及迪沙魯海岸已補上官方費用。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — Challenge Almere-Amsterdam 及雷克雅未克馬拉松：資料更正</div>
        <div class="meta" style="white-space:normal">Challenge Almere-Amsterdam 早前顯示為待確認，按主辦單位官方公布，現已接受報名，我們已更正狀態；其 2027 年 7 月 1 日的日期只適用於錦標賽組別的兩步報名程序，並非一般報名截止，賽事頁已按此說明。雷克雅未克馬拉松的主辦單位已按官方資料更正為雷克雅未克體育協會；其費用分級未能在官方價目表直接讀取核實，現有數字維持標示並留待覆核。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 一批 UTMB 賽事：官方連結、狀態及報名方式更正（第二批）</div>
        <div class="meta" style="white-space:normal">Lavaredo、Torrencial、Whistler、Stubai、Restonica、Val d'Aran、Verbier、PIUT、Eiger、Monte Rosa、Speedgoat 及 Bucovina 十二場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面，現已全部更正為各場官方網站，並按官方公布更新：Lavaredo 長距離組別採抽籤（早前誤寫先到先得），費用亦已按官方價目更正，只餘 10K 接受報名；Eiger 旗艦組別採抽籤（早前只寫先到先得），現已更正為混合制並補上抽籤日期及官方費用；白朗峰馬拉松改為混合制（居民及交通組別先到先得、其餘抽籤），部分組別仍可報名；Speedgoat 及 Whistler 已補上官方費用表；Torrencial 及 Whistler 早前顯示為待確認，實際已接受報名。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 一批 IRONMAN 賽事：官方連結及報名狀態更正（第二批）</div>
        <div class="meta" style="white-space:normal">70.3 Mont-Tremblant、IRONMAN 法蘭克福、70.3 Jönköping、70.3 Swansea 及 70.3 Oregon 五站，早前只連結至 IRONMAN Pro Series 賽程頁，現已更正為各站官方賽事頁，並按官方公布更新：Mont-Tremblant、法蘭克福、Swansea 及 Oregon 一般報名已售罄（早前顯示為待確認或未有標明）；Jönköping 早前標示為歐洲錦標賽，官方 2027 年資料未有確認此銜頭，已撤下相關標示。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — Grandma's 馬拉松、Challenge Roth 及三藩市馬拉松：狀態及費用更正</div>
        <div class="meta" style="white-space:normal">Grandma's 馬拉松早前顯示為接受報名，按主辦單位官方公布，一般報名已經售罄，我們已更正狀態並補上官方分級費用。Challenge Roth 早前只按抽籤制說明，實際為混合制（先到先得名額 2026 年 7 月 13 日開售即售罄，其後設 Late Entry Draw），報名指南已按此更正。三藩市馬拉松全馬費用早前列出的 US$402 為較早階段價格，官方現列 US$420，我們已更新。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 一批 UTMB 賽事：官方連結、狀態及報名方式更正</div>
        <div class="meta" style="white-space:normal">Mountain Ultra Trail、Mozart 100、Trail 100 Andorra、多巴湖、加賀溫泉越野及 Saint-Jacques 六場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面，現已全部更正為各場官方網站，並按官方公布更新狀態：Mountain Ultra Trail 的 Marathon 組別已額滿、Mozart 100 的 44K 及 28K 已額滿、Andorra 的 50K 一般名額已售罄（並補上官方費用表）、Saint-Jacques 只餘 12K 名額。Zugspitz 本身方面：2027 年賽事改行抽籤制（申請期 2026 年 10 月 5 日至 12 日、10 月 14 日公布結果），早前只寫先到先得，現已更正為混合制並補上抽籤日期。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 一批 IRONMAN 賽事：官方連結、狀態及費用更正</div>
        <div class="meta" style="white-space:normal">70.3 Bolton、IRONMAN 凱恩斯、70.3 達沃、70.3 高城及 70.3 Eagleman 五站，早前只連結至 IRONMAN Pro Series 賽程頁，現已更正為各站官方賽事頁，並按官方公布更新：凱恩斯及達沃早前顯示為待確認，實際已接受報名；高城早前顯示為待確認，實際一般報名已售罄；夏威夷 70.3 早前寫官方未公布費用，官方報名頁現列明個人組 US$624.65（已包處理費），並已由待確認更正為接受報名；Eagleman 已補上官方費用 US$508.76。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — Chattanooga by UTMB：費用更新</div>
        <div class="meta" style="white-space:normal">Chattanooga by UTMB 早前列出的費用（100K US$444.03、50K US$298.62）是較早階段的價格。官方報名頁現列明連手續費總價為 100K US$460.68、50K US$309.72、20K US$160.96，我們已更新，並補上網上報名截止（2027 年 5 月 30 日 23:59，PT）及各組起步時間。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 愛丁堡、渥太華、卡加利、同志馬拉松及新加坡國際三鐵：資料更正</div>
        <div class="meta" style="white-space:normal">愛丁堡馬拉松早前只分類為先到先得，實際另設慈善名額及達標途徑，現已更正為混合制；其舊費用「£84.50 起」未能在官方頁面核實，已撤下。渥太華馬拉松的英文名稱已按大會現名更正為 Tamarack Ottawa International Marathon。卡加利馬拉松的主辦單位已更正為 Run Calgary，並補上開報日期（2026 年 9 月 21 日）。同志馬拉松早前只概述為三階段報名，現已按官方公布更正為混合制（分階段先到先得、公眾抽籤及達標要求並行）並補上抽籤日期；其總獎金數字未能核實，已撤下。新加坡國際三項鐵人賽已補上官方截止日期及時間（2027 年 4 月 18 日 23:59，新加坡時間）。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 布拉格馬拉松：報名狀態更正</div>
        <div class="meta" style="white-space:normal">布拉格馬拉松 2027 早前顯示為接受報名。按主辦單位 RunCzech 官方賽事頁，一般報名已經售罄，現時只接受以登記碼報名，餘下名額將經慈善夥伴提供。我們已更正狀態；分級費用（€70／€95／€120，另按訂單總額收服務費）經官方頁面核實無誤，予以保留。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 維也納馬拉松：售罄範圍及費用更正</div>
        <div class="meta" style="white-space:normal">維也納馬拉松 2027 早前顯示為全場截止，並將 2026 年 9 月 20 日列作報名截止。按主辦單位公布，售罄的是全馬、半馬及接力，9 月 20 日是全馬售罄日期而非預設截止日，10K 及 5K 仍接受報名，免費候補名單開放至 2027 年 3 月 7 日。我們已更正說明；半馬、接力、10K 及 5K 的費用未能在官方費用表直接核實，已先行撤下，只保留經核實的全馬費用 €155。此賽事的費用表仍待官方平台可讀取時覆核。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 一批 UTMB 賽事：官方連結、狀態及費用更正</div>
        <div class="meta" style="white-space:normal">Amazean Jungle、Oh Meu Deus、Ultra-Trail Australia、Alsace Grand Est、Eryri 及 Rothrock 六場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面。我們已全部更正為各場官方網站，並按官方公布更新：Ultra-Trail Australia 全部距離一般報名已額滿（早前只寫兩個距離額滿），並補上官方費用；Alsace 五個主要組別已額滿，只餘青少年組；Rothrock 已按官方報名頁補上費用（早前誤寫官方未公布）；Amazean 及 Oh Meu Deus 已補上開報日期及時間。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 一批 IRONMAN 賽事：官方連結及報名狀態更正</div>
        <div class="meta" style="white-space:normal">70.3 Mallorca、70.3 Gulf Coast、70.3 峴港、蘭薩羅特、70.3 Chattanooga 及 70.3 Aix-en-Provence 六站，早前只連結至 IRONMAN Pro Series 賽程頁或費用頁。我們已更正為各站官方賽事頁，並按官方公布更新：Mallorca、Gulf Coast、蘭薩羅特、Chattanooga 及 Aix-en-Provence 一般報名已售罄；Gulf Coast 已補上開報時間及官方費用。峴港站早前列出的短途賽費用屬另一場賽事（SUNRISE SPRINT），已刪除，70.3 費用改為標明官方未公布。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 仙台半馬、哥本哈根、開普敦及香港田徑錦標賽：報名資料更正</div>
        <div class="meta" style="white-space:normal">仙台國際半程馬拉松早前顯示為全面接受報名，並寫官方未公布費用。按大會官方公布，日本國內一般組等名額已額滿，只餘海外報名（至 2026 年 12 月 23 日），官方海外平台列明費用為 8,000 日圓，我們已更正。哥本哈根馬拉松的報名費及申請人數未能在主辦單位官方頁面直接核實，已先行撤下，改為標明抽籤免費及已核實的抽籤日期。開普敦馬拉松早前只分類為抽籤制，實際另設先到先得的會籍、旅行社及慈善名額，我們已更正為混合制並補上抽籤結果日期（2026 年 6 月 26 日）。香港田徑錦標賽 2027 早前列出的 5 月 6 至 9 日賽期，田總年曆原文互相矛盾、章程亦未公布，我們已撤下日期，改為標明官方未公布。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 渣打香港馬拉松 2027：官方連結更正</div>
        <div class="meta" style="white-space:normal">本站賽事頁與電郵詳情包所附的「官方頁面」連結，早前指向大會網站的主席獻辭頁，並非賽事資料頁。我們已對照大會官方網站核實，更正為「賽事詳情」頁（www.hkmarathon.com/zh-hant/race-information）；該頁載有比賽日期、名額、報名費與報名日期等官方資料，本站此賽事的相關欄位亦已按該頁重新核對。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 華倫西亞馬拉松：抽籤截止時間更正（補記）</div>
        <div class="meta" style="white-space:normal">華倫西亞馬拉松的抽籤截止時間，早前標示為 12 月 21 日 17:00（西班牙本土時間）。我們於 12 月 17 日對照主辦單位官方抽籤頁面三度核實，正確時間為 12 月 21 日 10:59（西班牙本土時間；香港時間 17:59），賽事頁已於當日更正並顯示正確時間，惟當時未有同步記入本頁，現補記於此。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — Run With Love 明愛之友慈善跑：費用標示統一</div>
        <div class="meta" style="white-space:normal">此賽事的官方費用為個人組每人 HK$380（早鳥優惠 HK$350）。我們的賽事列表及詳情一直按官方原文顯示 HK$380，但配對與新手頁面的簡短標示誤以早鳥價作「HK$350 起」，兩個數字並存造成混淆。我們已修正簡短標示的計算方式，各頁面一律以正價 HK$380 標示，早鳥優惠只在詳細費用說明中按官方原文保留。主辦單位官方頁面現時仍列出早鳥優惠，未有公布完結日期；如官方公布完結，我們會即時更新。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 莫干山 by UTMB：截止日期統一</div>
        <div class="meta" style="white-space:normal">莫干山 by UTMB 的賽事頁早前同時列出兩個截止日期：抽籤截止 2026 年 12 月 20 日，以及另一個 2027 年 3 月 15 日。3 月 15 日是抽籤後的補錄時段完結日，並非另一個報名截止；我們已移除該欄位，賽事頁只顯示抽籤截止一個日期，補錄安排保留在報名方法說明內。報名指南中「先到先得」的舊寫法亦已按抽籤制更正。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 18 日 — 臺北馬拉松 2026：報名方式分類更正</div>
        <div class="meta" style="white-space:normal">臺北馬拉松 2026 早前只分類為抽籤制，賽事卡因而把 2026 年 8 月 20 日（所有報名途徑的最後截止）標示為「抽籤截止」，但抽籤登記其實已於 7 月 15 日截止。此賽事實際設三條途徑：一般跑手抽籤、達標跑手優先報名、金標限定組先到先得。我們已更正分類為混合制，8 月 20 日改以「報名截止」標示，抽籤日期維持不變。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 一批 UTMB 及 IRONMAN 賽事：官方連結及報名狀態更正</div>
        <div class="meta" style="white-space:normal">Tenerife Bluetrail、Desert Rats、Canyons 及 Grand Raid du Ventoux 四場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面；IRONMAN 德州、70.3 德州、70.3 華倫西亞、70.3 Venice-Jesolo、澎湖及 70.3 利馬六站則只連結至 IRONMAN Pro Series 賽程頁。我們已全部更正為各場的官方賽事頁，並按官方公布更新狀態：Ventoux、德州、華倫西亞及 Venice-Jesolo 名額已售罄；70.3 德州、Tenerife、Desert Rats 及 70.3 利馬現正接受報名（70.3 利馬個人組 US$500.50，已包處理費）。澎湖站早前寫成「一般報名已售罄」，官方並無此公布，我們已更正為接受報名。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 莫干山 by UTMB：報名方式更正</div>
        <div class="meta" style="white-space:normal">莫干山 by UTMB 早前寫成先到先得。按主辦單位官方報名平台，2027 年屆別採抽籤制：2026 年 11 月 12 日至 12 月 20 日預報名並繳費，抽籤結果 12 月 30 日 10:00 公布，其後設補錄至 2027 年 3 月 15 日。我們已更正報名方式並補上各個日期。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — Canyons Endurance Runs：比賽日期更正</div>
        <div class="meta" style="white-space:normal">Canyons Endurance Runs by UTMB 早前將比賽日期寫成 2027 年 4 月 22 日，並將 25K 列於 4 月 24 日。按官方報名頁，4 月 22 日只是賽事週末的開始，當日並無賽事；100M 及 25K 於 4 月 23 日舉行，100K 及 50K 於 4 月 24 日舉行。我們已更正日期，並補上網上報名截止時間（4 月 18 日 23:59 太平洋時間）。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — Mt.FUJI100：報名費更正</div>
        <div class="meta" style="white-space:normal">Mt.FUJI100 早前寫成中籤者須另加 10% 手續費。按大會官方報名頁，各組別費用均已包稅，並無此項收費，我們已刪除，並補上官方公布的捐贈名額費用（FUJI100mi JPY 105,000／KAI70k JPY 81,000／ASUMI40k JPY 60,000）。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 漢堡馬拉松：報名費撤下</div>
        <div class="meta" style="white-space:normal">漢堡馬拉松 2027 早前列出分級收費「最後一級 €135」，但此金額未能在主辦單位官方網站核實，我們已先行撤下，改為標明官方未有公布金額；賽事日期、售罄狀態及領取選手包安排則已按官方頁面核實補上。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 大蘇爾馬拉松及新加坡公開田徑錦標賽：報名方式更正</div>
        <div class="meta" style="white-space:normal">大蘇爾馬拉松早前只寫成抽籤制，並附有未能核實的保證名額價格。按大會官方公布，全馬以抽籤為主（2026 年 8 月 19 日至 9 月 2 日，結果 9 月 8 日公布），另設先到先得的保證名額途徑，我們已更正為混合制、補上抽籤日期，並移除未核實的價格。新加坡公開田徑錦標賽早前誤用一般公開報名的說明；按新加坡田徑總會官方公布，此賽事不接受個人報名，只可由屬會／機構代表遞交並須達到參賽標準，我們已更正。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — TriHK 2027 賽季：日期說明更正</div>
        <div class="meta" style="white-space:normal">「三項鐵人總會 2027 賽季」早前以 2027 年 3 月 1 日為日期，容易誤解為單一賽事。按鐵人會官方賽事列表，2027 年各站逐站公布及報名，並無 3 月 1 日的單一賽事（當日是其中一站顯示的報名日期）。我們已更正說明：此條目為整個賽季的總覽，各站日期以官方列表為準。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 莫干山 by UTMB：官方連結及名稱更正</div>
        <div class="meta" style="white-space:normal">莫干山 by UTMB（浙江德清）早前連結至另一場賽事（Zugspitz）的頁面，英文名稱亦誤加了重音符號，容易與西班牙加那利群島的 Mogán 混淆。我們已更正為賽事官方網站（mogan.utmb.world），名稱改用官方寫法「Mogan by UTMB」，並補上比賽地點（浙江德清 · 莫干山）。賽事地區一直正確列為中國。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — IRONMAN 70.3 蘇碧灣：比賽日期更正</div>
        <div class="meta" style="white-space:normal">IRONMAN 70.3 蘇碧灣早前列出 2027 年 4 月 4 日為比賽日期。按 IRONMAN 官方賽事頁，2027 年屆別的日期尚未公布（上一屆為 2026 年 6 月 7 日），我們已撤下該日期，改為待官方公布；同日的 5150 蘇碧灣三鐵則已核實為 2027 年 4 月 4 日舉行，現正接受報名。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — IRONMAN Oceanside、Vilamoura、吉朗及佬沃站：官方連結、狀態及費用更正</div>
        <div class="meta" style="white-space:normal">這四站早前只連結至 IRONMAN Pro Series 賽程頁，狀態亦未更新。我們已更正為各站官方賽事頁：Oceanside 及 Vilamoura 一般名額已售罄（Oceanside 一般組費用為 US$620，另加處理費 US$67.11）；吉朗站一般名額已售罄；佬沃站為首屆賽事，2026 年 8 月 25 日起接受報名，現正報名中。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — Chianti 及 Jujuy 越野賽：官方連結、狀態及費用更正</div>
        <div class="meta" style="white-space:normal">這兩場 UTMB 系列賽事早前均連結至另一場賽事（Zugspitz）的頁面。我們已更正為各自的官方網站：Chianti 的長距離組別名額已滿；Jujuy 全部六個組別名額已滿，並已按官方報名頁補上各組別費用（US$100–368，分期繳付）。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — STREETATHON 鄰舍跑：英文版費用更正</div>
        <div class="meta" style="white-space:normal">STREETATHON「鄰舍跑」2027 的英文版費用早前只寫海外跑手價 HK$390，本地跑手價 HK$350 未有列出，容易誤解。按賽事官方費用，5 公里及 10 公里、個人與二人組均為本地 HK$350／海外 HK$390，我們已更正英文版，兩個價格並列標明。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 阿姆斯特丹馬拉松：開報時間補上分段時間</div>
        <div class="meta" style="white-space:normal">阿姆斯特丹馬拉松 2027 早前只寫一般報名於 2026 年 12 月 19 日 12:00 開始。按大會官方報名頁，當日分三段開報：半馬 10:00、全馬 12:00、7.5 公里及兒童組 14:00（中歐時間；全馬開報即香港時間 19:00），我們已更正並補上各組時間。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 梅薩馬拉松：英文版費用殘留更正</div>
        <div class="meta" style="white-space:normal">梅薩馬拉松 2027 的報名費早前已按官方未有公布而撤下，但英文版仍殘留舊的費用數字。我們已移除，英文版與中文版一致：官方未有公布。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — IRONMAN 70.3 艾哈邁達巴德：報名費更正</div>
        <div class="meta" style="white-space:normal">IRONMAN 70.3 艾哈邁達巴德 2027 早前列出的報名費，經核實是另一場賽事（清奈站）的金額。按 IRONMAN 官方報名頁，艾哈邁達巴德站個人組為 INR 46,200／41,580、接力隊長 INR 59,950／53,955（已包 18% GST 及處理費），我們已更正。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — Tarawera、Puerto Vallarta 及墾丁越野賽：官方連結更正</div>
        <div class="meta" style="white-space:normal">這三場 UTMB 系列賽事早前均連結至另一場賽事（Zugspitz）的頁面。我們已更正為各自的官方網站，並按官方公布補上報名安排：Tarawera 一般報名於 2026 年 4 月 16 日開始；Puerto Vallarta 現正接受報名；墾丁越野賽截止報名為 2026 年 12 月 31 日，長距離組別設 UTMB Index 要求。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 拿坡里半程馬拉松：官方連結、費用及狀態更正</div>
        <div class="meta" style="white-space:normal">拿坡里半程馬拉松 2027 早前只連結至意大利田徑總會的一篇文章，並顯示為接受報名。按主辦單位 Napoli Running 官方公布，一般名額已售罄（尚有少量慈善名額），我們已更正官方連結及報名狀態，並補上分級費用及領取號碼布安排。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 里斯本半程馬拉松：報名狀態更正</div>
        <div class="meta" style="white-space:normal">里斯本半程馬拉松 2027 早前顯示為接受報名。按 AIMS 引述主辦單位的公布，此賽事改以抽籤分配名額，抽籤已於 2026 年 5 月 19 日截止、中籤名單於 6 月公布，我們已更正為已截止，並補上抽籤日期；現可經大會官方合作旅行社或慈善機構名額參加。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — Mesa 馬拉松：報名費撤下</div>
        <div class="meta" style="white-space:normal">Mesa 馬拉松 2027 早前列出全馬報名費 US$189，但此金額未能在主辦單位官方網站核實，我們已先行撤下，改為標明官方未有公布金額，待官方頁面確認後再補上。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — IRONMAN 艾哈邁達巴德、巴拿馬、清奈及紐西蘭站：官方連結更正</div>
        <div class="meta" style="white-space:normal">這四場賽事早前只連結至 IRONMAN Pro Series 賽程頁。我們已更正為各自的官方賽事頁，並按官方公布更新狀態：巴拿馬站一般名額已售罄；艾哈邁達巴德、清奈及紐西蘭站現正接受報名。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — STREETATHON 鄰舍跑：報名費更正</div>
        <div class="meta" style="white-space:normal">STREETATHON 鄰舍跑 2027 早前只列出海外跑手的費用。按主辦單位官方公布，本地跑手每人 HK$350、海外跑手每人 HK$390，我們已補上本地費用，並補上截止報名日期（2027 年 1 月 14 日）。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 廣州馬拉松：報名截止日期更正</div>
        <div class="meta" style="white-space:normal">廣州馬拉松 2026 早前將報名截止日期寫成 9 月 28 日。按大會官方公布，9 月 28 日是首輪中籤者的繳費限期，抽籤申請於 9 月 11 日截止，我們已更正為 2026 年 9 月 11 日，並補上申請人的成績要求。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 聯合國兒童基金會慈善跑：認證標示更正</div>
        <div class="meta" style="white-space:normal">「HERO RUN — 超能跑」早前標示為非田總認可賽事。按聯合國兒童基金香港委員會官方公布，專業賽事獲 AIMS 認證，並獲中國香港田徑總會支持，我們已更正有關標示，並補上各組別最低捐款額及報名截止時間。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 侯斯頓馬拉松：開報日期更正</div>
        <div class="meta" style="white-space:normal">侯斯頓馬拉松 2027 早前寫成 2026 年 1 月 11 日開賣。按主辦單位官方公布，一般報名於 2026 年 6 月 3 日開始（此前設較早的價格級別），我們已更正報名方法說明。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — Arc of Attrition by UTMB：官方連結及賽事資料更正</div>
        <div class="meta" style="white-space:normal">Arc of Attrition by UTMB 早前連結至另一場 UTMB 賽事的頁面。我們已更正為本賽事官方網站，並按官方公布補上四個距離組別、報名安排及領取號碼布安排。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 香港一百：抽籤申請日期撤下</div>
        <div class="meta" style="white-space:normal">香港一百 2027 早前列出抽籤申請的開始及截止日期，但該兩日未能在主辦單位現行官方頁面核實，我們已先行撤下；經官方核實的抽籤結果公布日（2026 年 8 月 17 日）及完成報名限期（8 月 23 日）維持不變。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 宿霧馬拉松：主辦單位更正</div>
        <div class="meta" style="white-space:normal">宿霧馬拉松 2027 早前將主辦單位寫成 Cebu Executive Runners Club。按賽事官方網站，2027 年賽事由 DJT Events 主辦，並與 Cebu City Sports Commission 合作，我們已更正。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — IRONMAN 70.3 普孔及馬斯喀特：官方連結、費用及狀態更正</div>
        <div class="meta" style="white-space:normal">這兩場賽事早前只連結至 IRONMAN Pro Series 賽程頁。我們已更正為各自的官方賽事頁：普孔站補上正式報名費（一般組 US$539、接力組 US$715）及場地，報名狀態更正為接受報名；馬斯喀特站補上其正式名稱（中東錦標賽）及場地。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 孟買馬拉松及加爾各答 25K：報名門檻補上</div>
        <div class="meta" style="white-space:normal">這兩場賽事早前只標示為先到先得，未有提及成績證書要求。按主辦單位官方公布，孟買馬拉松全馬及加爾各答 25K 組別均須以合資格的實體賽事成績證書確認報名，我們已將報名方式更正並補上門檻詳情。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — Great North Run：第二輪抽籤日期與提醒更正</div>
        <div class="meta" style="white-space:normal">Great North Run 2027 第二輪抽籤的日期與費用早前只寫在報名方法文字內，提醒登記因此未能按本屆抽籤的關鍵日期運作。我們按主辦單位官方資料核實：第二輪抽籤於 2027 年 1 月 4 日 08:00 至 1 月 10 日 12:00（英國時間）舉行，結果於 1 月 13 日或之前以電郵公布，費用 £70（中籤才收費）。相關日期已正式記錄，提醒登記會按本屆抽籤的開報與截止日期發出；同類問題亦已在 Zegama-Aizkorri 一併修正。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 倫敦、芝加哥、柏林、波士頓馬拉松：補上仍開放的官方途徑</div>
        <div class="meta" style="white-space:normal">這四場馬拉松的一般報名（抽籤／達標）已經截止，賽事卡早前只顯示「已截止」，沒有提及仍可參加的官方途徑。按各主辦單位官方公布：四場均仍可經官方慈善名額參加，倫敦、芝加哥與柏林另可經官方旅行社取得名額。我們已在賽事卡補上有關說明；一般報名的「已截止」標示維持不變。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 大邱馬拉松：報名狀態更正</div>
        <div class="meta" style="white-space:normal">大邱馬拉松 2027 第一、二輪報名已結束，第三輪（最後一輪）於 2026 年 12 月 22 日 10:00–18:00（韓國時間，即香港 09:00–17:00）才接受申請，12 月 23–24 日繳費。早前本站在第三輪開始前已顯示「接受報名」，並列入「報名中」篩選，容易誤導。我們已更正為「尚未開報」並標明下一輪時間；窗口開始時會自動顯示接受報名，結束後顯示已截止。全站亦已加上同一檢查：分輪報名的賽事在輪次之間的空檔不會顯示為接受報名。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 17 日 — 26 場賽事：報名方式分類更正</div>
        <div class="meta" style="white-space:normal">26 場賽事的一般報名均經抽籤分配名額（包括東京、廈門、倫敦、柏林、紐約等城市馬拉松），早前未有按此標示，部分更被列入其他報名方式。我們已按各賽事官方公布，將這 26 場的報名方式更正為「抽籤」，站內的抽籤篩選與賽事卡標示已同步更新。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 別府大分每日馬拉松：抽籤結果公布日期更正</div>
        <div class="meta" style="white-space:normal">別府大分每日馬拉松 2027 早前將組別 4 抽籤結果公布日期寫成 10 月 16 日。按大會官方網站，大會於 10 月 19 日通知抽籤結果，我們已更正為 2026 年 10 月 19 日。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 高雄馬拉松：報名開始日期更正</div>
        <div class="meta" style="white-space:normal">富邦人壽高雄馬拉松 2027 早前將報名開始日期寫成 9 月 28 日。按大會官方章程，報名分兩階段，第一階段（早鳥價）於 9 月 21 日開始，9 月 28 日是第二階段（一般價）的開始日期，我們已更正為 2026 年 9 月 21 日。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 明愛之友慈善跑：主辦單位更正</div>
        <div class="meta" style="white-space:normal">「Run With Love — 明愛之友慈善跑 2027」早前將主辦單位寫成張振興伉儷書院田徑會。按賽事官網，主辦單位是明愛之友，張振興伉儷書院田徑會是協辦單位，我們已更正，並按官網補上組別、費用與場地資料，報名狀態亦已按官方公布更新為接受報名（截止日期 2026 年 12 月 31 日）。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 大邱馬拉松：報名狀態更正</div>
        <div class="meta" style="white-space:normal">大邱馬拉松 2027 早前顯示為「待核實」。按大會官網，第一、二輪報名已結束，第三輪（最後一輪）於 2026 年 12 月 22 日接受申請，我們已按官方公布更新報名狀態與費用。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 巴塞隆拿馬拉松：售罄說明補上</div>
        <div class="meta" style="white-space:normal">巴塞隆拿馬拉松 2027 早前只顯示「已截止」，但同時列出 2027 年 3 月的截止日期，容易誤解。按主辦單位公布，全數 37,000 個名額已於 2026 年 11 月初售罄，我們已移除該日期並補上售罄與官方轉讓安排的說明。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 跑步訓練班：學費與堂數更新</div>
        <div class="meta" style="white-space:normal">Sportiverse 跑步訓練班的學費與堂數已更新：學費 HK$2,040、全期 12 堂（此前為 HK$1,680、8 堂）。本站已按 Sportiverse 官方課程頁面核對，並同步列出最新安排。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 賽事卡費用換算補全</div>
        <div class="meta" style="white-space:normal">TTRA Sky Hunter 奇岩連峰越野挑戰賽的費用列出四個組別價格（30K NT$3,100／13K NT$2,300／6K NT$1,400／3K NT$650），早前賽事卡的港幣估算只顯示其中三項，3K 組別未有顯示換算。我們已修正，全站賽事卡的換算會逐項對應費用。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — SKY HUNTER 奇岩連峰越野挑戰賽：早鳥註腳移除</div>
        <div class="meta" style="white-space:normal">這場賽事的費用註腳早前寫有「早鳥價較平，至 2026 年 12 月 15 日」。按大會官方費用表，早鳥優惠（九折）已於 12 月 15 日結束；本站列出的費用一直是一般價（30K NT$3,100／13K NT$2,300／6K NT$1,400／3K NT$650），我們已移除過期的早鳥註腳。全站亦已加上檢查：註明結束日期的限時價格，過期後不會再顯示。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 距離標籤顯示修正</div>
        <div class="meta" style="white-space:normal">渣打香港馬拉松的賽事卡早前未有顯示 10 公里標籤，Garmin Run 2026 的距離標籤亦未有顯示（應為半馬、10 公里與短途）。兩場的組別與費用資料一直正確，是標籤的顯示問題；我們已修正，並逐場核對了全站賽事的距離標籤與費用表。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 台北馬拉松形勢頁：標題更正</div>
        <div class="meta" style="white-space:normal">形勢頁早前將上屆受邀精英跑手的成績稱為「頒獎台成績」，但男子組名單包括實際名次第 6 名的跑手（第 4、5 名並非受邀精英），標題容易誤導。我們已改稱「上屆受邀精英成績」，並註明名次為上屆實際名次。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 合作旅行社名稱統一</div>
        <div class="meta" style="white-space:normal">本站兩個頁面早前將套票旅行社的英文名稱寫成兩個版本。按旅行社官方網站，其名稱為 Holication Travel Service Limited（牌照編號 354708），我們已統一。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 阿姆斯特丹馬拉松：報名狀態更正</div>
        <div class="meta" style="white-space:normal">阿姆斯特丹馬拉松 2027 早前顯示為「接受報名」。按大會官方公布，一般報名於 2026 年 12 月 19 日才開始（主辦機構會員可提前優先報名），我們已更正為「尚未開報」，並標明開報日期。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 華倫西亞馬拉松：新增賽事</div>
        <div class="meta" style="white-space:normal">華倫西亞馬拉松早前未有收錄。2027 年賽事的抽籤已於 2026 年 12 月 15 日開始，12 月 21 日截止，我們已即時補上賽事及抽籤日期。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 首爾馬拉松：報名狀態更正</div>
        <div class="meta" style="white-space:normal">首爾馬拉松 2027 早前顯示為「待公佈」。按官方公布，本地名額已售罄，全馬成績提交期限亦已於 2026 年 11 月 30 日屆滿，我們已更正為「已截止」。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 黃金海岸馬拉松：抽籤資料更正</div>
        <div class="meta" style="white-space:normal">黃金海岸馬拉松 2027 改以抽籤分配全馬、半馬及 63.3 公里名額，抽籤期為 2026 年 12 月 8 日至 2027 年 1 月 8 日。我們早前未有標明抽籤安排，現已補上抽籤日期與結果公布日期。</div></div>
      </div></div>
      <div class="cd-row"><div class="cd-bar" style="background:var(--accent)"></div><div class="inner">
        <div><div class="nm">2026 年 12 月 16 日 — 報名狀態標示更新</div>
        <div class="meta" style="white-space:normal">全站的報名狀態標示已更新：抽籤進行中的賽事標明「抽籤中」，截止日期會註明是抽籤截止還是報名截止；早前籠統的「待公佈」已分拆為「官方未公布」（大會尚未公布）與「待核實」（我們尚未核實），重點賽事亦加上最後核實日期。</div></div>
      </div></div>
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
        <div class="meta" style="white-space:normal">這場賽事早前寫成「臺南國際馬拉松」，日期 2027 年 1 月 17 日，主辦單位寫成臺南市政府。經核實，賽事正名是「臺灣國際馬拉松（in 臺南）」，主辦是臺灣國際馬拉松交流協會，而 2027 年屆別日期官方尚未公布，我們已將日期標明為官方未公布，並更正名稱及主辦單位。</div></div>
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
        <div class="meta" style="white-space:normal">我們原本將民間整理者馮顯峰的「香港長跑百傑」名單全文刊登在本站。經與原作者溝通之後，我們已將整份名單移除，改為只提供連結去原作者的網站 hktop100.run；名單與成績以原站為準。多謝原作者提醒，亦多謝他多年來義務整理這份名單。</div></div>
      </div></div>
    </div>
  </section>`;

function buildTrust(lang) {
  const en = lang === 'en';
  let html = `<!DOCTYPE html>
<html lang="${({ zh: 'zh-Hant', 'zh-cn': 'zh-Hans', en: 'en', ko: 'ko', ja: 'ja' })[lang] || 'zh-Hant'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ALLEZ — 我們如何核實資料</title>
<meta name="description" content="ALLEZ 的資料從哪裡來、如何覆核：每項賽事資料對照主辦單位官方公布核實，並標明最後核實日期；出錯時如何更正，這一頁說清楚。">
<link rel="canonical" href="https://allez.hk/trust">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ALLEZ">
<meta property="og:title" content="ALLEZ — 我們如何核實資料">
<meta property="og:description" content="ALLEZ 的資料從哪裡來、如何覆核：每項賽事資料對照主辦單位官方公布核實，並標明最後核實日期；出錯時如何更正，這一頁說清楚。">
<meta property="og:image" content="https://allez.hk/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/png">
<meta property="og:url" content="https://allez.hk/trust">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="ALLEZ — 我們如何核實資料">
<meta name="twitter:description" content="ALLEZ 的資料從哪裡來、如何覆核：每項賽事資料對照主辦單位官方公布核實，並標明最後核實日期；出錯時如何更正，這一頁說清楚。">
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
        <div class="subtitle">這一頁說明我們的資料從哪裡來、如何覆核，以及出錯時會如何處理。</div>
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
    <div class="sec-head"><span class="sec-no fd">✦</span><h1>我們如何核實資料</h1><span class="line"></span></div>
    <div class="howgrid">
      <div class="howcard"><h3>只用官方來源</h3><p>本站顯示的日期、地點、費用、截止日期與報名方法，均取材自主辦單位的官方頁面。已經核實的欄位，賽事卡會標明最後核實日期；尚未核實的標明「待核實」，官方未公布的標明「官方未公布」——未核實的資料，不會當作已核實般展示。賽事卡展開詳情後，底部會列出資料來源；已附官方網站連結的賽事，可自行點入核對。</p></div>
      <div class="howcard"><h3>每日檢查、逐場標示</h3><p>我們每日檢查賽事目錄，逐場按主辦單位的官方頁面重新核對。每場賽事頁都標明該場自己的最後核實日期；尚未核實的欄位會標明「待核實」，不會當作已核實般展示。主辦方改了日期或費用，我們核實後會同步更正。</p></div>
      <div class="howcard"><h3>未公布就寫未公布</h3><p>大會尚未公布的欄位，我們標明「官方未公布」；資料尚未核實的，標明「待核實」 — 不會估、不會作。外幣費用會一併列出港幣估算，並標明是估算，不是官方數字。</p></div>
      <div class="howcard"><h3>排名只做連結</h3><p>名單與成績屬原作者及官方機構，本站只作整理及連結，點入即回原站。</p></div>
    </div>
    <div class="panel" style="margin-top:14px">
      <p style="font-size:15px"><strong>發現資料有錯？</strong>電郵至 <a href="mailto:contact@allez.hk" style="color:var(--ink);font-weight:700">contact@allez.hk</a>，或 DM 我們 IG <a href="https://instagram.com/allez.sport" target="_blank" rel="noopener" style="color:var(--ink);font-weight:700">@allez.sport</a>，說明是哪場賽事、哪個欄位。核實後即改。</p>
    </div>
  </section>

  <section class="sec" id="sec-corrections">
    <div class="sec-head"><span class="sec-no fd">✎</span><h2>資料更正</h2><span class="line"></span></div>
    <p class="sec-sub">本站仍在 Beta 階段，資料持續覆核中。發現錯誤並經核實後，我們會即時更正，並記錄在案。</p>
  </section>

  <footer>
    <div class="foot">
      <div>
        <div class="wm fd">ALLEZ<span style="color:var(--accent)">.</span></div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">全世界比賽日曆。</div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">Beta 版 — 賽事資料持續核實更新中</div>
        <div style="margin-top:14px;font-size:13.5px;color:var(--dim)"><a href="/" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">← 返回首頁</a></div>
      </div>
      <div class="src">資料來自各賽事主辦單位官方頁面；日期、費用與名額隨時可能改動，報名前以主辦單位最新公布為準。外幣費用的港幣數字是估算，實際收費以付款時為準。© 2026 ALLEZ。</div>
    </div>
  </footer>
</div>

<script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "cef0c8241ef0468197ee1f7f4198f647"}'></script>
</body>
</html>`;
  if (en) { for (const p of TRUST_EN_SUBS) html = html.split(p[0]).join(p[1]); }
  else if (lang === 'zh-cn' || lang === 'ko' || lang === 'ja') html = SHELL.localize(html, lang);
  return html;
}
const TRUST_EN_SUBS = [
  ['2026 年 12 月 18 日 — 仙台國際半程馬拉松：海外報名渠道及狀態更正', '18 December 2026 — Sendai International Half Marathon: overseas entry channel and status corrected'],
  ['仙台國際半程馬拉松的費用說明早前列出 JTB Sports Station 海外平台交易費 11%，仿如仍可經該渠道報名。按大會官方網站 2026 年 12 月 8 日的公布，JTB Sports Station 的海外名額已額滿並關閉，海外報名現只經官方海外平台 RUN Japan（交易費 14%），費用說明已更正。日本國內各組別已全部額滿，賽事狀態改為「部分組別接受報名」並註明「海外報名開放（國內額滿）」，賽事頁的「報名途徑」亦已按此分開列明。',
   'The Sendai International Half Marathon fee note previously listed the JTB Sports Station overseas platform transaction fee of 11% as if entry were still possible through that channel. As the organiser announced on its official site on 8 December 2026, the JTB Sports Station overseas quota has filled and closed; overseas entry is now only via RUN Japan, the official overseas platform (14% transaction fee), and the fee note has been corrected. All domestic categories are full, so the status now reads as some categories open, marked "Overseas entry open (domestic entry full)", and the entry routes on the race page are listed separately on the same basis.'],
  ['2026 年 12 月 18 日 — 臺北馬拉松：補上半程馬拉松抽籤時段及費用，截止標籤更正', '18 December 2026 — Taipei Marathon: half marathon ballot window and fee added, deadline label corrected'],
  ['臺北馬拉松早前只列出全程馬拉松的抽籤時段。按大會官方規程，半程馬拉松另設抽籤：登記 2026 年 7 月 27 日 16:00 至 8 月 10 日 17:00，8 月 12 日 10:00 公布結果，現已在賽事頁的「報名途徑」補上，並標明全馬抽籤時段（7 月 3 日至 7 月 15 日）。費用早前漏列半馬報名費，現按規程補上 NT$1,600。另外，賽事頁頁首及列表顯示的截止日期早前只標示為一般截止，該日期實為金標限定組的報名截止，現已改為顯示「金標限定組報名截止」，與規程及頁內時間軸一致。',
   'The Taipei Marathon previously showed only the marathon ballot window. Under the official regulations, the half marathon has its own ballot — registration from 27 July 2026, 16:00 to 10 August, 17:00, with results announced on 12 August at 10:00 — which has now been added to the entry routes on the race page, with the marathon ballot window (3 to 15 July) labelled as such. The half marathon entry fee of NT$1,600, previously omitted, has been added from the regulations. The deadline shown at the top of the race page and in lists was previously labelled as a general deadline; that date is in fact the Gold Label limited group entry close, and it is now labelled "Gold Label limited group entry closes", matching the regulations and the timeline on the page.'],
  ['2026 年 12 月 18 日 — 海軍陸戰隊馬拉松、Laguna Phuket 三鐵及札幌馬拉松：覆核更正', '18 December 2026 — Marine Corps Marathon, Laguna Phuket Triathlon and Sapporo Marathon: verification corrections'],
  ['海軍陸戰隊馬拉松早前寫公眾報名於 2027 年 4 月 3 日開始，按主辦單位官方網站現頁，公眾報名為 2027 年 4 月 5 日上午 10 時（美東時間），現已更正，並補上主辦單位 2027 年報名計劃的費用（早鳥 US$250／標準 US$265／軍人 US$245）；組別早前列有 50K 及 10K，官方 2027 年賽事名單未有此兩項，現已更正；官方連結改為主辦單位現行官方網站的賽事頁。Laguna Phuket 三鐵的官方連結由接力組分頁改為官方首頁，並按官方公布更正為現已接受報名。札幌馬拉松方面，官方網站至今仍只有 2026 年第 51 屆資料，2027 年日期未有官方公布；本站早前列出的 2027 年 10 月 3 日只見於旅行套票平台，未達官方核實標準，現已撤下，改為標明官方未公布。',
   "The Marine Corps Marathon previously showed general registration opening on 3 April 2027; the organiser's official site now states general registration opens on 5 April 2027 at 10:00 Eastern Time, and this has been corrected, with the fees from the organiser's 2027 registration plan added (early bird US$250 / standard US$265 / military US$245). The distances previously listed included the 50K and 10K, which do not appear in the official 2027 event list, and have been corrected; the official link now points to the race page on the organiser's current official site. The Laguna Phuket Triathlon's official link has been changed from the relay sub-page to the official homepage, and its status corrected to entries open, per the official announcement. For the Sapporo Marathon, the official site still carries only the 51st edition (2026) and no 2027 date has been officially announced; the 3 October 2027 date previously shown appeared only on a travel package platform and did not meet the official verification standard, so it has been withdrawn and the race is now marked as not yet announced by the organiser."],
  ['2026 年 12 月 18 日 — 斯德哥爾摩、拿坡里及都靈馬拉松：費用、主辦單位及連結更正', '18 December 2026 — Stockholm, Neapolis and Torino marathons: fees, organisers and links corrected'],
  ['斯德哥爾摩馬拉松早前列出的分級費用（SEK 1,295／1,495／1,795／1,995）有誤，按大會官方網站的 2027 年價格級別，更正為 SEK 1,195／1,295／1,395／1,495；主辦單位更正為 Hässelby SK 及 Spårvägens FK（Marathongruppen 為報名系統營運方）；早前列出的售罄日期未能在官方頁面核實，已撤下，名額售罄則經官方報名頁確認。拿坡里馬拉松（Neapolis Marathon）的主辦單位更正為 SSD Neapolis Marathon，早前寫官方未公布費用有誤，官方規章已刊出分級收費 €70／€80／€90／€100／€110 及網上報名截止日期 2027 年 10 月 3 日，現已補上；其狀態早前顯示為接受報名，但官方未有公布開報日期，改回待確認。都靈馬拉松的主辦單位更正為 Team Marathon S.S.D.，賽事英文名稱更正為 FIAT Torino City Marathon，費用補上官方公布的 2027 年 super early bird €45。',
   "The Stockholm Marathon's tiered fees previously listed (SEK 1,295 / 1,495 / 1,795 / 1,995) were wrong; the official site's 2027 price steps are SEK 1,195 / 1,295 / 1,395 / 1,495 and have been corrected. The organiser is corrected to Hässelby SK and Spårvägens FK (Marathongruppen operates the registration system). The sell-out date previously shown could not be verified on official pages and has been removed; the sold-out status itself is confirmed on the official registration page. The Neapolis Marathon's organiser is corrected to SSD Neapolis Marathon; it was previously marked as having no published fee, but the official race rules publish tiered fees of €70 / €80 / €90 / €100 / €110 and an online entry deadline of 3 October 2027, now added; its status was shown as open, but the organiser has published no entry-opening date, so it is returned to to be confirmed. The Torino Marathon's organiser is corrected to Team Marathon S.S.D., its English name to FIAT Torino City Marathon, and its fee now shows the officially published 2027 super early bird of €45."],
  ['2026 年 12 月 18 日 — Kullamannen 及 Bariloche（UTMB 系列）：官方連結、狀態及費用更正', '18 December 2026 — Kullamannen and Bariloche (UTMB series): official links, status and fees corrected'],
  ['Kullamannen by UTMB 及 Patagonia Bariloche by UTMB 早前均連結至另一場賽事（Zugspitz）的頁面，現已更正為各場官方網站。Kullamannen 早前寫官方未公布費用有誤，官方報名頁已刊出：100 英里、100K 及 50K 已額滿，只餘 20K（現階段 SEK 1,327.11），狀態更正為接受報名。Bariloche 的官方費用表（各組總額 US$160–488，另加平台費）已按官方公布補上，狀態更正為接受報名。',
   "Kullamannen by UTMB and Patagonia Bariloche by UTMB previously linked to another race's pages (Zugspitz); each now links to its own official site. Kullamannen was marked as having no published fee, but its official registration page publishes one: the 100 Miles, 100K and 50K are sold out and only the 20K remains (currently SEK 1,327.11), so its status is corrected to open. Bariloche's official fee table (totals of US$160–488 per distance, plus the platform fee) has been added from the official announcement, and its status is corrected to open."],
  ['2026 年 12 月 18 日 — IRONMAN 70.3 希臘、IRONMAN 馬來西亞及 70.3 墨爾本：官方連結及報名狀態更正', '18 December 2026 — IRONMAN 70.3 Greece, IRONMAN Malaysia and 70.3 Melbourne: official links and entry status corrected'],
  ['IRONMAN 70.3 希臘（Costa Navarino）、IRONMAN 馬來西亞及 IRONMAN 70.3 墨爾本早前只連結至 IRONMAN Pro Series 賽程頁或推廣頁，現已更正為各站官方賽事頁；三站早前顯示為待確認，經官方頁面核實均已接受報名，現已更正。',
   'IRONMAN 70.3 Costa Navarino (Greece), IRONMAN Malaysia and IRONMAN 70.3 Melbourne previously linked only to the IRONMAN Pro Series schedule or a promotions page; each now links to its own official race page. All three were shown as to be confirmed; their official pages confirm entries are open, and their status has been corrected.'],
  ['2026 年 12 月 18 日 — 加州國際馬拉松、T50 香港盃、高美濕地馬拉松、岐阜清流半馬及鳥取馬拉松：資料更正', '18 December 2026 — California International Marathon, T50 Hong Kong Cup, Gaomei Wetland Marathon, Gifu Seiryu Half Marathon and Tottori Marathon: details corrected'],
  ['加州國際馬拉松（CIM）的報名費早前列為 US$245，按主辦單位官方報名頁更正為 US$243（另加手續費）；其原有報名連結已失效，改為主辦單位官方報名頁。T50 香港盃的連結改為正式列出香港站賽期的 T100 官方公布。高美濕地馬拉松的組別早前漏列 5K，岐阜清流半程馬拉松漏列 3K，現已按官方資料補上。鳥取馬拉松的國內報名已額滿截止，狀態更正為已截止（海外報名期亦已於 2026 年 12 月 11 日結束）。',
   "The California International Marathon (CIM) entry fee was listed as US$245; the organiser's official registration page states US$243 (plus fees), and it has been corrected. Its previous entry link was dead and now points to the organiser's official registration page. The T50 Hong Kong Cup's link now points to the official T100 announcement that lists the Hong Kong race dates. The Gaomei Wetland Marathon's categories previously omitted the 5K, and the Gifu Seiryu Half Marathon's omitted the 3K; both have been added from official information. The Tottori Marathon's domestic entry filled and closed early, so its status is corrected to closed (the overseas entry window also ended on 11 December 2026)."],
  ["2026 年 12 月 18 日 — 渣打香港馬拉松：補上常用搜尋名稱", "18 December 2026 — Standard Chartered Hong Kong Marathon: common search names added"],
  ['2026 年 12 月 18 日 — 全站賽事頁：新增「報名途徑」', '18 December 2026 — All race pages: new "Entry routes" section'],
  ['每場賽事頁新增「報名途徑」欄目，列出該賽事的全部官方報名途徑（公開抽籤、達標直入、先到先得、慈善名額、官方套票、候補名單等），每條途徑標明報名時段、官方有公布的費用及即時狀態；抽籤截止後，仍開放的途徑會自動排在前面。欄目內容只取材自各賽事已核實的報名資料，沒有新增未經核實的途徑、時段或費用。',
   'Every race page now has an "Entry routes" section listing all of the race\'s official entry routes (public ballot, qualifying entry, first-come entry, charity places, official packages, waiting lists and more), each with its entry window, the fee where the organiser publishes one, and a live status; once a ballot closes, the routes that remain open move to the top automatically. The section is built only from each race\'s already-verified entry information — no unverified route, window or fee has been added.'],
  ['2026 年 12 月 18 日 — 渣打香港馬拉松：補上達標跑手優先報名', '18 December 2026 — Standard Chartered Hong Kong Marathon: priority entry for qualifying runners added'],
  ['渣打香港馬拉松早前只列出公眾抽籤。按大會官方網站，合資格跑手可經「達標跑手優先報名」報名挑戰組：達標成績須於 2025 年 1 月 1 日至 2026 年 8 月 31 日期間在認可賽事以淨時間做出，名額經大會核實成績證明後才會被確認。我們已在賽事頁補上此途徑及資格說明。',
   'The Standard Chartered Hong Kong Marathon previously listed only the public ballot. Under the organiser\'s official website, qualifying runners can enter the Challenge Group through priority entry for qualifying runners: the qualifying time must be run (net time) at a recognised race between 1 January 2025 and 31 August 2026, and the place is confirmed only after the organiser verifies the result proof. This route and the eligibility note have been added to the race page.'],
  ['2026 年 12 月 18 日 — 別府大分每日馬拉松：截止標籤更正', '18 December 2026 — Beppu-Oita Mainichi Marathon: deadline label corrected'],
  ['別府大分每日馬拉松 2027 年 12 月 7 日的截止日期早前標示為「海外報名截止」。按大會安排及本站已核實的報名方法，該日期是組別 1–3 的登記截止，我們已更正標籤。',
   'The Beppu-Oita Mainichi Marathon deadline of 7 December 2027 was previously labelled "overseas entry deadline". Under the organiser\'s arrangements and this site\'s verified entry method, that date is the registration deadline for Categories 1–3; the label has been corrected.'],
  ["渣打香港馬拉松的紀錄已補上跑手常用的搜尋名稱「SCHKM」與「渣打香港馬拉松」（SCHKM 是賽事官方英文名稱 Standard Chartered Hong Kong Marathon 的簡稱），在站內搜尋輸入簡稱也可找到這場賽事。", "The Standard Chartered Hong Kong Marathon record now carries the search names runners commonly use — “SCHKM” and “渣打香港馬拉松” (SCHKM is the short form of the race's official English name) — so the race can be found by its abbreviation in the site search."],
  ["2026 年 12 月 18 日 — 法蘭克福、里約熱內盧、Chattanooga 及 Kaçkar：紀錄與頁面同步更正", "18 December 2026 — Frankfurt, Rio de Janeiro, Chattanooga and Kaçkar: records brought back in sync"],
  ["IRONMAN 法蘭克福及 70.3 里約熱內盧的一般報名早前已經售罄，賽事頁的狀態欄位卻未有同步，我們已更正為已截止。Chattanooga by UTMB 的英文版費用仍是較早階段的價格（100K US$444.03、50K US$298.62），現已按官方報名頁更正為 100K US$460.68、50K US$309.72、20K US$160.96，並補上網上報名截止時間（2027 年 5 月 30 日 23:59，太平洋時間）。Kaçkar by UTMB 已補上報名截止時間（2027 年 8 月 30 日 23:59，土耳其時間）。", "General entry for IRONMAN Frankfurt and IRONMAN 70.3 Rio de Janeiro had already sold out, but the status field on their race pages had not been updated; both now show as closed. The English fee note for Chattanooga by UTMB still carried earlier-stage prices (100K US$444.03, 50K US$298.62); it now matches the official registration page — 100K US$460.68, 50K US$309.72, 20K US$160.96 — and the online entry closing time (30 May 2027, 23:59 Pacific Time) has been added. Kaçkar by UTMB gains its entry closing time (30 August 2027, 23:59 Turkey time)."],
  ["2026 年 12 月 18 日 — 一批賽事：英文版費用補齊", "18 December 2026 — A batch of races: English fee notes completed"],
  ["70.3 夏威夷的英文版費用早前仍顯示官方未公布，現已補上個人組 US$624.65。70.3 Eagleman 的英文版費用同樣未有同步，現已補上個人組 US$508.76。70.3 Oceanside 的英文版費用已補上一般組 US$620 及處理費 US$67.11（合共 US$687.11）。70.3 普孔的英文版費用已補上一般組 US$539、接力組 US$715。Jujuy by UTMB 的英文版費用已補上各組別費用（US$100–368）。另外十四場賽事的英文版費用較中文版簡略或有出入（迪士尼世界馬拉松、奧斯汀馬拉松、雙洋馬拉松、祖母馬拉松、臺北國道馬拉松、Tarawera 超級越野賽、拿坡里半馬、墾丁越野賽、70.3 下龍灣、5150 蘇碧灣、Trail 100 Andorra、Zugspitz Ultratrail、Stubai Ultra Trail 及 Quito by UTMB），現已全部按已核實的中文版對齊。", "The English fee notes of five races still showed the fee as unpublished after the Chinese text had been updated from official sources. IRONMAN 70.3 Hawaii now shows the individual entry fee of US$624.65. IRONMAN 70.3 Eagleman now shows US$508.76. IRONMAN 70.3 Oceanside now shows the general entry of US$620 plus the US$67.11 handling fee (US$687.11 in total). IRONMAN 70.3 Pucon now shows general entry US$539 and relay entry US$715. Jujuy by UTMB now shows its category fees (US$100–368). The English fee notes of fourteen further races were abbreviated or differed from the Chinese text (Disney World Marathon, Austin Marathon, Two Oceans Marathon, Grandma’s Marathon, Taipei Expressway Marathon, Tarawera Ultra-Trail, Napoli Half Marathon, Kenting Xtrail, IRONMAN 70.3 Ha Long Bay, 5150 Subic Bay, Trail 100 Andorra, Zugspitz Ultratrail, Stubai Ultra Trail and Quito by UTMB); all have been aligned with the verified Chinese text."],
  ["2026 年 12 月 18 日 — 臺北馬拉松：截止日期標示更正", "18 December 2026 — Taipei Marathon: deadline label corrected"],
  ["臺北馬拉松 2026 的賽事頁早前將 8 月 20 日標示為「海外報名截止」。按大會官方規章，賽事並無海外報名渠道，該日期是金標全馬限定組的報名截止（8 月 20 日 17:00），我們已更正標示，並補上截止時間。", "The Taipei Marathon 2026 race page previously labelled 20 August as \"Overseas entry closes\". Under the official regulations the race has no overseas entry route; that date is the entry deadline of the Gold Label limited marathon group (20 August, 17:00). The label has been corrected and the closing time added."],
  ["2026 年 12 月 18 日 — 仙台半馬：海外報名平台費用說明補齊", "18 December 2026 — Sendai Half Marathon: overseas platform fees specified"],
  ["仙台國際半馬 2027 的報名費 8,000 日圓維持不變（官方海外報名平台 RUN Japan 及大會費用表均有列明）；早前只寫海外平台另加交易費但未有列明比率，現已按官方公布補齊：RUN Japan 加 14%、JTB Sports Station 加 11%。", "The Sendai International Half Marathon 2027 entry fee stays at JPY 8,000 (listed both on RUN Japan, the official overseas entry platform, and in the race fee table). The fee note previously said only that the overseas platforms add a transaction fee; it now states the official rates: 14% on RUN Japan and 11% on JTB Sports Station."],
  ["2026 年 12 月 18 日 — 華倫西亞馬拉松：費用註腳補上預授權說明", "18 December 2026 — Valencia Marathon: pre-authorisation added to the fee note"],
  ["華倫西亞馬拉松 2027 的費用註腳早前只列中籤後繳費 €180（候補名額 €200），未有提及登記抽籤時須以銀行卡預授權 €5。按大會官方報名條款，該 €5 只是預授權凍結、不作實際扣款並會自動解除，我們已在費用註腳補齊。", "The Valencia Marathon 2027 fee note previously listed only the €180 payable after a successful ballot (waitlist places €200) and did not mention the €5 card pre-authorisation required when registering for the ballot. Under the official entry terms the €5 is a hold only — it is not charged and is released automatically; the fee note now says so."],
  ["2026 年 12 月 18 日 — 維也納馬拉松：賽事卡列明仍可報名的組別", "18 December 2026 — Vienna City Marathon: entry card now names the open distances"],
  ["維也納馬拉松 2027 的賽事卡早前只顯示「部分組別接受報名」，未有列明哪些組別。按主辦單位官方公布，全馬、半馬及接力已售罄（免費候補名單開放至 2027 年 3 月 7 日），10K 及 5K 仍接受報名；賽事卡現已直接列明，賽事頁的組別說明維持不變。", "The Vienna City Marathon 2027 entry card previously showed only \"Some distances open\" without saying which. Under official announcements by the organiser, the marathon, half marathon and relay are sold out (free waiting list open until 7 March 2027) while the 10K and 5K still take entries; the card now states this directly, and the detail page breakdown is unchanged."],
  ["2026 年 12 月 18 日 — 一批 UTMB 賽事：官方連結、狀態及費用更正（第四批）", "18 December 2026 — A fourth batch of UTMB races: official links, status and fees corrected"],
  ["Julian Alps、Snowbasin、Skyline Scotland、Grindstone、Paraty Brazil、Kodiak 及 Baie du Mont-Saint-Michel 七場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面，現已全部更正為各場官方網站，並按官方公布更新：Julian Alps、Snowbasin、Skyline Scotland、Grindstone、Paraty 及 Kodiak 早前顯示為待確認，實際已接受報名；Baie du Mont-Saint-Michel 首屆賽事開報首日已經售罄，現已更正為已截止（只餘 2027 年初推出的慈善號碼布）；Julian Alps、Snowbasin 及 Grindstone 早前寫官方未公布費用，官方現已刊出費用表，我們已補上。Skyline Scotland、Paraty 及 Kodiak 的費用未能在官方公開頁面核實，維持不刊出。", "Seven UTMB World Series races — Julian Alps, Snowbasin, Skyline Scotland, Grindstone, Paraty Brazil, Kodiak and Baie du Mont-Saint-Michel — previously linked to another race's pages (Zugspitz). Each now links to its own official site, with updates from official announcements: Julian Alps, Snowbasin, Skyline Scotland, Grindstone, Paraty and Kodiak were shown as to be confirmed but are in fact open for entries; Baie du Mont-Saint-Michel's first edition sold out on its first day of registration and is now shown as closed (only charity bibs, due in early 2027, remain); and official fee tables have been added for Julian Alps, Snowbasin and Grindstone, which were previously marked as having no published fee. Fees for Skyline Scotland, Paraty and Kodiak could not be verified on official public pages and remain unpublished."],
  ["2026 年 12 月 18 日 — 一批 IRONMAN 賽事：官方連結及報名狀態更正（第四批）", "18 December 2026 — A fourth batch of IRONMAN races: official links and entry status corrected"],
  ["IRONMAN 威爾斯、70.3 Emilia Romagna、IRONMAN 巴塞隆拿、70.3 Santa Cruz、70.3 Cascais、70.3 Dhofar、70.3 Florianópolis 及 70.3 Port Macquarie 八站，早前只連結至 IRONMAN Pro Series 賽程頁或推廣頁，現已更正為各站官方賽事頁，並按官方公布更新：威爾斯、Emilia Romagna、Cascais 及 Florianópolis 一般報名已售罄（早前顯示為待確認），現已更正為已截止；巴塞隆拿早前顯示為已截止，經官方頁面核實，原因為一般報名售罄；Florianópolis 已補上官方費用（個人組 US$715，連處理費）；Dhofar 官方頁面顯示即將開放報名，維持待確認。", "Eight IRONMAN races — IRONMAN Wales, 70.3 Emilia Romagna, IRONMAN Barcelona, 70.3 Santa Cruz, 70.3 Cascais, 70.3 Dhofar, 70.3 Florianópolis and 70.3 Port Macquarie — previously linked only to the IRONMAN Pro Series schedule or a promotions page. Each now links to its own official race page, with updates from official announcements: general registration is sold out in Wales, Emilia Romagna, Cascais and Florianópolis (previously shown as to be confirmed) and they are now shown as closed; Barcelona was already shown as closed, and its official page confirms the reason is a general-registration sell-out; Florianópolis gains its official fee (individual entry US$715, including processing fees); and Dhofar's official page shows registration opening soon, so it remains to be confirmed."],
  ["2026 年 12 月 18 日 — 里斯本、雙城、科隆、都柏林及底特律馬拉松：資料更正", "18 December 2026 — Lisbon, Twin Cities, Cologne, Dublin and Detroit marathons: information corrected"],
  ["里斯本馬拉松早前連結至 AIMS 分頁而非主辦單位網站，現已更正；其狀態早前顯示為接受報名，但官方 2027 年規章及資訊頁未有公布開報安排，原列的 €74／€99／€134 屬 2026 年數字，現已撤下，狀態改為待確認。雙城馬拉松早前列出的 US$162 屬 2026 年價格，2027 年費用官方未有公布，現已撤下。科隆馬拉松的主辦單位已更正為 Kölner Verein für AusdauerSport e.V.，接力費用更正為分級 €160／€180／€205（現行 €205）；早前列出的開報及截止日期未能在官方頁面核實，已撤下。都柏林馬拉松的主辦單位已更正為 Dublin Marathon Group，抽籤日期（2026 年 11 月 12 日至 17 日，11 月 25 日公布結果）已按官方公布補上。底特律馬拉松的主辦單位已更正為 Motiv Sports；早前指報名經 Enmotive 平台的說法未能按 2027 年官方資料核實，已撤下。", "The Lisbon Marathon previously linked to an AIMS listing page rather than the organiser's site; that is corrected. It was shown as open for entries, but the official 2027 rules and information pages publish no entry opening, and the €74/€99/€134 figures previously listed are 2026 prices — they have been withdrawn and the status is now to be confirmed. The Twin Cities Marathon's US$162 figure was 2026 pricing; no 2027 fee is officially published, so it has been withdrawn. The Cologne Marathon's organiser has been corrected to Kölner Verein für AusdauerSport e.V. and its relay fee to the tiered €160/€180/€205 (current tier €205); the opening and closing dates previously listed could not be verified on official pages and have been withdrawn. The Dublin Marathon's organiser has been corrected to Dublin Marathon Group, and its ballot dates (12–17 November 2026, results 25 November) have been added from the official announcement. The Detroit Marathon's organiser has been corrected to Motiv Sports, and the earlier statement that entry runs through the Enmotive platform could not be verified against official 2027 information and has been withdrawn."],
  ["2026 年 12 月 18 日 — 維也納、Chianti、Alsace、Lavaredo、Arc of Attrition 及 Saint-Jacques：部分組別仍可報名，狀態更正", "18 December 2026 — Vienna, Chianti, Alsace, Lavaredo, Arc of Attrition and Saint-Jacques: some distances still open, status corrected"],
  ["維也納馬拉松、Chianti Ultra Trail、Alsace Grand Est 及 Lavaredo Ultra Trail 早前一律顯示為「已截止」，但按主辦單位官方公布，四場均仍有部分組別接受一般報名：維也納全馬、半馬及接力已售罄，10K 及 5K 仍接受報名；Chianti 的 20K、46K、73K 及 123K 名額已滿，10K 葡萄酒跑仍接受報名；Alsace 五個長距離組別已額滿，只餘青少年組 Trail des Ecuyers 10.5K 仍接受報名；Lavaredo 長距離組別抽籤已結束，只餘 10K 仍接受報名，其報名方法亦已按此更正。另有兩場情況相反：Arc of Attrition 及 Saint-Jacques 早前顯示為「接受報名」，但主要組別已額滿——Arc 的 100M、100K 及 50K 已額滿，只餘 20K 仍接受報名，其報名方法早前誤列 100M 仍可報名，現一併更正；Saint-Jacques 的 100M、100K、50K 及 20K 已額滿，只餘 12K 仍接受報名。我們已新增「部分組別接受報名」狀態，六場現以此顯示，並列入「報名中」篩選；主要組別已截止或額滿的事實，賽事頁的報名方法一欄有列明。只餘候補、慈善或登記碼名額的賽事，維持顯示「已截止」。", "The Vienna City Marathon, Chianti Ultra Trail, Alsace Grand Est and Lavaredo Ultra Trail were all shown as \"Closed\", but under the organisers' official announcements each still has some distances open for general entry: Vienna's marathon, half marathon and relay are sold out, while the 10K and 5K are still open; Chianti's 20K, 46K, 73K and 123K are full, while the 10K wine run is still open; Alsace's five longer races are full, with only the youth Trail des Ecuyers 10.5K still open; Lavaredo's long-distance ballot has closed, with only the 10K still open, and its entry method has been corrected to say so. Two further races had the opposite problem: Arc of Attrition and Saint-Jacques were shown as open for entries, but their headline distances are full — Arc's 100M, 100K and 50K are full with only the 20K still open, and its entry method, which wrongly said the 100M was still open, has been corrected; Saint-Jacques' 100M, 100K, 50K and 20K are full with only the 12K still open. We have added a \"Some distances open\" status: the six races now show it and appear under the open-entries filter, with the closed or full headline distances stated in each race's entry method. Races with only waiting-list, charity or entry-code places remaining still show as \"Closed\"."],
  ['2026 年 12 月 18 日 — 一批 UTMB 賽事：官方連結、狀態及費用更正（第三批）', '18 December 2026 — A third batch of UTMB races: official links, status and fees corrected'],
  ['Quito Trail、KAT 100、Gauja、Borealys、Malaysia Ultra-Trail、Wildstrubel 及 Kaçkar 七場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面，現已全部更正為各場官方網站，並按官方公布更新：KAT 100 及 Gauja 早前顯示為待確認，實際已接受報名；Borealys 及 Kaçkar 早前寫官方未公布費用，官方現已刊出費用表，我們已補上（Kaçkar 並補上報名截止：2027 年 8 月 30 日 23:59，土耳其時間）。UTMB 白朗峰總決賽方面：早前只分類為抽籤制，實際 TDS 及 YCC 屬先到先得、PTL 屬申請制，現已更正為混合制，並補上抽籤日期（2027 年 1 月 19 日至 28 日，2 月 2 日公布結果）及參賽資格要求。', 'Seven UTMB World Series races — Quito Trail, KAT 100, Gauja, Borealys, Malaysia Ultra-Trail, Wildstrubel and Kaçkar — previously linked to another race\'s pages (Zugspitz). Each now links to its own official site, with updates from official announcements: KAT 100 and Gauja were shown as to be confirmed but are in fact open for entries; Borealys and Kaçkar were marked as having no published fee, but official fee tables are now published and have been added (Kaçkar also gains its entry deadline: 30 August 2027, 23:59 Turkish time). For the UTMB Mont-Blanc finals, entry was previously classified as ballot-only; the TDS and YCC are in fact first come, first served and the PTL is by application, so it is now shown as mixed entry, with the ballot dates (19–28 January 2027, results 2 February) and qualifying requirements added.'],
  ['2026 年 12 月 18 日 — 一批 IRONMAN 賽事：官方連結、報名狀態及費用更正（第三批）', '18 December 2026 — A third batch of IRONMAN races: official links, entry status and fees corrected'],
  ['Lake Placid、70.3 迪沙魯海岸、70.3 Maine、70.3 拉普拉普、70.3 里約熱內盧、70.3 Vichy、70.3 世界錦標賽、70.3 Duisburg、70.3 Zell am See、70.3 威斯康星、IRONMAN 法國尼斯、南北海道、70.3 Weymouth 及 70.3 陽光海岸十四站，早前只連結至 IRONMAN Pro Series 賽程頁或推廣頁，現已更正為各站官方賽事頁，並按官方公布更新：Lake Placid、Maine、Duisburg、Zell am See 及 Weymouth 一般報名已售罄（早前顯示為待確認或未有標明）；迪沙魯海岸、拉普拉普及陽光海岸早前顯示為待確認，實際已接受報名；里約熱內盧一般報名已售罄；70.3 世界錦標賽屬達標名額制（須於官方資格賽取得名額），早前未有說明，現已補上；Lake Placid 及迪沙魯海岸已補上官方費用。', 'Fourteen IRONMAN races — Lake Placid, 70.3 Desaru Coast, 70.3 Maine, 70.3 Lapu-Lapu, 70.3 Rio de Janeiro, 70.3 Vichy, the 70.3 World Championship, 70.3 Duisburg, 70.3 Zell am See, 70.3 Wisconsin, IRONMAN France (Nice), South Hokkaido, 70.3 Weymouth and 70.3 Sunshine Coast — previously linked only to the IRONMAN Pro Series schedule or a promotions page. Each now links to its own official race page, with updates from official announcements: general registration is sold out at Lake Placid, Maine, Duisburg, Zell am See and Weymouth (previously shown as to be confirmed or unmarked); Desaru Coast, Lapu-Lapu and Sunshine Coast were shown as to be confirmed but are in fact open; general registration in Rio de Janeiro is sold out; the 70.3 World Championship is a qualification-slot event (slots are earned at official qualifiers), which was not previously explained and has now been added; and official fees have been added for Lake Placid and Desaru Coast.'],
  ['2026 年 12 月 18 日 — Challenge Almere-Amsterdam 及雷克雅未克馬拉松：資料更正', '18 December 2026 — Challenge Almere-Amsterdam and the Reykjavik Marathon: information corrected'],
  ['Challenge Almere-Amsterdam 早前顯示為待確認，按主辦單位官方公布，現已接受報名，我們已更正狀態；其 2027 年 7 月 1 日的日期只適用於錦標賽組別的兩步報名程序，並非一般報名截止，賽事頁已按此說明。雷克雅未克馬拉松的主辦單位已按官方資料更正為雷克雅未克體育協會；其費用分級未能在官方價目表直接讀取核實，現有數字維持標示並留待覆核。', 'Challenge Almere-Amsterdam was previously shown as to be confirmed; the organiser\'s official pages show entries are open, and the status has been corrected. Its 1 July 2027 date applies only to the championship two-step entry procedure, not to general entry, and the race page now says so. The Reykjavik Marathon\'s organiser has been corrected to the Reykjavik Sports Association from official information; its fee tiers could not be read directly on the official price list for verification, so the existing figures remain marked for re-checking.'],
  ['2026 年 12 月 18 日 — 一批 UTMB 賽事：官方連結、狀態及報名方式更正（第二批）', '18 December 2026 — A second batch of UTMB races: official links, status and entry systems corrected'],
  ['Lavaredo、Torrencial、Whistler、Stubai、Restonica、Val d\'Aran、Verbier、PIUT、Eiger、Monte Rosa、Speedgoat 及 Bucovina 十二場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面，現已全部更正為各場官方網站，並按官方公布更新：Lavaredo 長距離組別採抽籤（早前誤寫先到先得），費用亦已按官方價目更正，只餘 10K 接受報名；Eiger 旗艦組別採抽籤（早前只寫先到先得），現已更正為混合制並補上抽籤日期及官方費用；白朗峰馬拉松改為混合制（居民及交通組別先到先得、其餘抽籤），部分組別仍可報名；Speedgoat 及 Whistler 已補上官方費用表；Torrencial 及 Whistler 早前顯示為待確認，實際已接受報名。', 'Twelve UTMB World Series races — Lavaredo, Torrencial, Whistler, Stubai, Restonica, Val d\'Aran, Verbier, PIUT, Eiger, Monte Rosa, Speedgoat and Bucovina — previously linked to another race\'s pages (Zugspitz). Each now links to its own official site, with updates from official announcements: Lavaredo\'s long distances are by ballot (previously shown as first come, first served), its fees have been corrected to the official table, and only the 10K remains open; Eiger\'s flagship distances are by lottery (previously shown as first come, first served only) and are now shown as mixed entry with the ballot dates and official fees added; the Mont-Blanc Marathon is now shown as mixed entry (resident and transport places first come, first served, the rest by ballot), with some distances still open; official fee tables have been added for Speedgoat and Whistler; and Torrencial and Whistler were shown as to be confirmed but are in fact open for entries.'],
  ['2026 年 12 月 18 日 — 一批 IRONMAN 賽事：官方連結及報名狀態更正（第二批）', '18 December 2026 — A second batch of IRONMAN races: official links and entry status corrected'],
  ['70.3 Mont-Tremblant、IRONMAN 法蘭克福、70.3 Jönköping、70.3 Swansea 及 70.3 Oregon 五站，早前只連結至 IRONMAN Pro Series 賽程頁，現已更正為各站官方賽事頁，並按官方公布更新：Mont-Tremblant、法蘭克福、Swansea 及 Oregon 一般報名已售罄（早前顯示為待確認或未有標明）；Jönköping 早前標示為歐洲錦標賽，官方 2027 年資料未有確認此銜頭，已撤下相關標示。', 'Five IRONMAN races — 70.3 Mont-Tremblant, IRONMAN Frankfurt, 70.3 Jönköping, 70.3 Swansea and 70.3 Oregon — previously linked only to the IRONMAN Pro Series schedule page. Each now links to its own official race page, with updates from official announcements: general registration for Mont-Tremblant, Frankfurt, Swansea and Oregon is sold out (previously shown as to be confirmed or unmarked); and Jönköping was labelled a European Championship, a title the official 2027 material does not confirm, so the label has been removed.'],
  ['2026 年 12 月 18 日 — Grandma\'s 馬拉松、Challenge Roth 及三藩市馬拉松：狀態及費用更正', '18 December 2026 — Grandma\'s Marathon, Challenge Roth and the San Francisco Marathon: status and fees corrected'],
  ['Grandma\'s 馬拉松早前顯示為接受報名，按主辦單位官方公布，一般報名已經售罄，我們已更正狀態並補上官方分級費用。Challenge Roth 早前只按抽籤制說明，實際為混合制（先到先得名額 2026 年 7 月 13 日開售即售罄，其後設 Late Entry Draw），報名指南已按此更正。三藩市馬拉松全馬費用早前列出的 US$402 為較早階段價格，官方現列 US$420，我們已更新。', 'Grandma\'s Marathon was previously shown as open for entries; the organiser\'s official pages state that general registration has sold out, so the status has been corrected and the official tiered fees added. Challenge Roth was previously described in ballot terms only; it is in fact mixed entry (first come, first served places sold out on the day entries opened, 13 July 2026, followed by a Late Entry Draw), and the entry guide has been corrected accordingly. The San Francisco Marathon fee previously listed, US$402, was an earlier-tier price; the official site now lists US$420, and this has been updated.'],
  ['2026 年 12 月 18 日 — 一批 UTMB 賽事：官方連結、狀態及報名方式更正', '18 December 2026 — A batch of UTMB races: official links, status and entry systems corrected'],
  ['Mountain Ultra Trail、Mozart 100、Trail 100 Andorra、多巴湖、加賀溫泉越野及 Saint-Jacques 六場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面，現已全部更正為各場官方網站，並按官方公布更新狀態：Mountain Ultra Trail 的 Marathon 組別已額滿、Mozart 100 的 44K 及 28K 已額滿、Andorra 的 50K 一般名額已售罄（並補上官方費用表）、Saint-Jacques 只餘 12K 名額。Zugspitz 本身方面：2027 年賽事改行抽籤制（申請期 2026 年 10 月 5 日至 12 日、10 月 14 日公布結果），早前只寫先到先得，現已更正為混合制並補上抽籤日期。', 'Six UTMB World Series races — Mountain Ultra Trail, Mozart 100, Trail 100 Andorra, Lake Toba, Kaga Spa Trail and Saint-Jacques — previously linked to another race\'s pages (Zugspitz). Each now links to its own official site, with status updates from official announcements: the Mountain Ultra Trail marathon distance is full, Mozart 100\'s 44K and 28K are full, Andorra\'s 50K general entries are sold out (with the official fee table added), and Saint-Jacques has only the 12K left. For Zugspitz itself, the 2027 race has moved to a ballot (applications 5–12 October 2026, results 14 October); it was previously described as first come, first served only, and is now shown as mixed entry with the ballot dates added.'],
  ['2026 年 12 月 18 日 — 一批 IRONMAN 賽事：官方連結、狀態及費用更正', '18 December 2026 — A batch of IRONMAN races: official links, status and fees corrected'],
  ['70.3 Bolton、IRONMAN 凱恩斯、70.3 達沃、70.3 高城及 70.3 Eagleman 五站，早前只連結至 IRONMAN Pro Series 賽程頁，現已更正為各站官方賽事頁，並按官方公布更新：凱恩斯及達沃早前顯示為待確認，實際已接受報名；高城早前顯示為待確認，實際一般報名已售罄；夏威夷 70.3 早前寫官方未公布費用，官方報名頁現列明個人組 US$624.65（已包處理費），並已由待確認更正為接受報名；Eagleman 已補上官方費用 US$508.76。', 'Five IRONMAN races — 70.3 Bolton, IRONMAN Cairns, 70.3 Davao, 70.3 Goseong and 70.3 Eagleman — previously linked only to the IRONMAN Pro Series schedule page. Each now links to its own official race page, with updates from official announcements: Cairns and Davao were shown as to be confirmed but are in fact open for entries; Goseong was shown as to be confirmed but general registration is in fact sold out; 70.3 Hawaii was marked as having no published fee, but the official registration page now lists individual entry at US$624.65 including processing fees, and its status has been corrected from to be confirmed to open; and the official Eagleman fee of US$508.76 has been added.'],
  ['2026 年 12 月 18 日 — Chattanooga by UTMB：費用更新', '18 December 2026 — Chattanooga by UTMB: fees updated'],
  ['Chattanooga by UTMB 早前列出的費用（100K US$444.03、50K US$298.62）是較早階段的價格。官方報名頁現列明連手續費總價為 100K US$460.68、50K US$309.72、20K US$160.96，我們已更新，並補上網上報名截止（2027 年 5 月 30 日 23:59，PT）及各組起步時間。', 'The Chattanooga by UTMB fees previously listed (100K US$444.03, 50K US$298.62) were prices from an earlier tier. The official registration page now lists all-in prices including processing fees of US$460.68 (100K), US$309.72 (50K) and US$160.96 (20K); these have been updated, and the online entry closing time (30 May 2027, 23:59 PT) and each distance\'s start time have been added.'],
  ['2026 年 12 月 18 日 — 愛丁堡、渥太華、卡加利、同志馬拉松及新加坡國際三鐵：資料更正', '18 December 2026 — Edinburgh, Ottawa, Calgary, Comrades and the Singapore International Triathlon: information corrected'],
  ['愛丁堡馬拉松早前只分類為先到先得，實際另設慈善名額及達標途徑，現已更正為混合制；其舊費用「£84.50 起」未能在官方頁面核實，已撤下。渥太華馬拉松的英文名稱已按大會現名更正為 Tamarack Ottawa International Marathon。卡加利馬拉松的主辦單位已更正為 Run Calgary，並補上開報日期（2026 年 9 月 21 日）。同志馬拉松早前只概述為三階段報名，現已按官方公布更正為混合制（分階段先到先得、公眾抽籤及達標要求並行）並補上抽籤日期；其總獎金數字未能核實，已撤下。新加坡國際三項鐵人賽已補上官方截止日期及時間（2027 年 4 月 18 日 23:59，新加坡時間）。', 'The Edinburgh Marathon was previously classified as first come, first served only; it also offers charity places and qualifying routes, and is now shown as mixed entry. Its old fee (\'from £84.50\') could not be verified on the official pages and has been withdrawn. The Ottawa Marathon\'s English name has been corrected to the organiser\'s current name, Tamarack Ottawa International Marathon. The Calgary Marathon\'s organiser has been corrected to Run Calgary, and its entry opening date (21 September 2026) added. The Comrades Marathon was previously summarised as three entry windows; it is now shown, per the organiser, as mixed entry (staged first-come windows, a public ballot and a qualifying requirement running together), with the ballot dates added, and its total prize figure, which could not be verified, has been withdrawn. The Singapore International Triathlon has gained its official closing date and time (18 April 2027, 23:59 Singapore time).'],
  ['2026 年 12 月 18 日 — 布拉格馬拉松：報名狀態更正', '18 December 2026 — Prague Marathon: entry status corrected'],
  ['布拉格馬拉松 2027 早前顯示為接受報名。按主辦單位 RunCzech 官方賽事頁，一般報名已經售罄，現時只接受以登記碼報名，餘下名額將經慈善夥伴提供。我們已更正狀態；分級費用（€70／€95／€120，另按訂單總額收服務費）經官方頁面核實無誤，予以保留。', 'The Vodafone Prague Marathon 2027 was previously shown as open for entries. The organiser RunCzech\'s official race page states that general entries are sold out, registration is now by code only, and remaining places will be offered through charity partners. The status has been corrected; the tiered fees (€70 / €95 / €120, plus a service fee by order total) were verified on the official page and are unchanged.'],
  ['2026 年 12 月 18 日 — 維也納馬拉松：售罄範圍及費用更正', '18 December 2026 — Vienna City Marathon: sell-out scope and fees corrected'],
  ['維也納馬拉松 2027 早前顯示為全場截止，並將 2026 年 9 月 20 日列作報名截止。按主辦單位公布，售罄的是全馬、半馬及接力，9 月 20 日是全馬售罄日期而非預設截止日，10K 及 5K 仍接受報名，免費候補名單開放至 2027 年 3 月 7 日。我們已更正說明；半馬、接力、10K 及 5K 的費用未能在官方費用表直接核實，已先行撤下，只保留經核實的全馬費用 €155。此賽事的費用表仍待官方平台可讀取時覆核。', 'The Vienna City Marathon 2027 was previously shown as closed in full, with 20 September 2026 listed as the entry deadline. The organiser\'s announcements show the marathon, half marathon and relay sold out — 20 September was the marathon sell-out date, not a pre-set deadline — while the 10K and 5K remain open, with a free waiting list until 7 March 2027. The wording has been corrected; the half marathon, relay, 10K and 5K fees could not be read directly on the official fee table and have been withdrawn for now, leaving only the verified marathon fee of €155. This race\'s fee table remains queued for re-checking once the official platform can be read.'],
  ['2026 年 12 月 18 日 — 一批 UTMB 賽事：官方連結、狀態及費用更正', '18 December 2026 — A batch of UTMB races: official links, status and fees corrected'],
  ['Amazean Jungle、Oh Meu Deus、Ultra-Trail Australia、Alsace Grand Est、Eryri 及 Rothrock 六場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面。我們已全部更正為各場官方網站，並按官方公布更新：Ultra-Trail Australia 全部距離一般報名已額滿（早前只寫兩個距離額滿），並補上官方費用；Alsace 五個主要組別已額滿，只餘青少年組；Rothrock 已按官方報名頁補上費用（早前誤寫官方未公布）；Amazean 及 Oh Meu Deus 已補上開報日期及時間。', 'Six UTMB World Series races — Amazean Jungle, Oh Meu Deus, Ultra-Trail Australia, Alsace Grand Est, Eryri and Rothrock — previously linked to another race\'s pages (Zugspitz). Each now links to its own official site, with updates from official announcements: general entries at Ultra-Trail Australia are sold out for all distances (previously only two distances were shown as full), with official fees added; five main Alsace races are full, leaving only the youth race; Rothrock fees have been added from the official register page (previously wrongly shown as unpublished); and entry opening dates and times have been added for Amazean and Oh Meu Deus.'],
  ['2026 年 12 月 18 日 — 一批 IRONMAN 賽事：官方連結及報名狀態更正', '18 December 2026 — A batch of IRONMAN races: official links and entry status corrected'],
  ['70.3 Mallorca、70.3 Gulf Coast、70.3 峴港、蘭薩羅特、70.3 Chattanooga 及 70.3 Aix-en-Provence 六站，早前只連結至 IRONMAN Pro Series 賽程頁或費用頁。我們已更正為各站官方賽事頁，並按官方公布更新：Mallorca、Gulf Coast、蘭薩羅特、Chattanooga 及 Aix-en-Provence 一般報名已售罄；Gulf Coast 已補上開報時間及官方費用。峴港站早前列出的短途賽費用屬另一場賽事（SUNRISE SPRINT），已刪除，70.3 費用改為標明官方未公布。', 'Six IRONMAN races — 70.3 Mallorca, 70.3 Gulf Coast, 70.3 Da Nang, Lanzarote, 70.3 Chattanooga and 70.3 Aix-en-Provence — previously linked only to the IRONMAN Pro Series schedule or a deadlines document. Each now links to its own official race page, with updates from official announcements: general registration is sold out at Mallorca, Gulf Coast, Lanzarote, Chattanooga and Aix-en-Provence, and the Gulf Coast opening time and official fees have been added. The Da Nang listing previously carried prices for a different race at the same festival (SUNRISE SPRINT); they have been removed, and the 70.3 fee is now marked as not published by the organiser.'],
  ['2026 年 12 月 18 日 — 仙台半馬、哥本哈根、開普敦及香港田徑錦標賽：報名資料更正', '18 December 2026 — Sendai, Copenhagen, Cape Town and the Hong Kong Championships: entry information corrected'],
  ['仙台國際半程馬拉松早前顯示為全面接受報名，並寫官方未公布費用。按大會官方公布，日本國內一般組等名額已額滿，只餘海外報名（至 2026 年 12 月 23 日），官方海外平台列明費用為 8,000 日圓，我們已更正。哥本哈根馬拉松的報名費及申請人數未能在主辦單位官方頁面直接核實，已先行撤下，改為標明抽籤免費及已核實的抽籤日期。開普敦馬拉松早前只分類為抽籤制，實際另設先到先得的會籍、旅行社及慈善名額，我們已更正為混合制並補上抽籤結果日期（2026 年 6 月 26 日）。香港田徑錦標賽 2027 早前列出的 5 月 6 至 9 日賽期，田總年曆原文互相矛盾、章程亦未公布，我們已撤下日期，改為標明官方未公布。', 'The Sendai International Half Marathon was previously shown as fully open, with its fee marked unpublished. The organiser\'s official announcements show the domestic general categories are full, leaving only overseas entry (until 23 December 2026), and the official overseas platform lists the fee as JPY 8,000; corrected. The Copenhagen Marathon entry fee and applicant numbers could not be read directly on the organiser\'s official pages and have been withdrawn for now, replaced with the verified facts that the ballot is free and its verified dates. The Cape Town Marathon was previously classified as ballot-only; it also offers first-come club, tour operator and charity entries, so it is now shown as mixed entry, with the ballot result date (26 June 2026) added. The Hong Kong Athletics Championships 2027 previously showed dates of 6–9 May; the HKAAA calendar line is internally inconsistent and no regulations have been published, so the dates have been withdrawn and the race is marked as not yet announced.'],
  ['2026 年 12 月 18 日 — 渣打香港馬拉松 2027：官方連結更正', '18 December 2026 — Standard Chartered Hong Kong Marathon 2027: official link corrected'],
  ['本站賽事頁與電郵詳情包所附的「官方頁面」連結，早前指向大會網站的主席獻辭頁，並非賽事資料頁。我們已對照大會官方網站核實，更正為「賽事詳情」頁（www.hkmarathon.com/zh-hant/race-information）；該頁載有比賽日期、名額、報名費與報名日期等官方資料，本站此賽事的相關欄位亦已按該頁重新核對。', 'The "official page" link on this race\'s page and in its email entry pack previously pointed to the chairman\'s message page on the organiser\'s website, not to a race information page. We checked the organiser\'s official site and corrected the link to the Race Details page (www.hkmarathon.com/zh-hant/race-information), which carries the official race date, quotas, entry fees and entry dates; the fields we show for this race have been re-checked against that page.'],
  ['2026 年 12 月 18 日 — 華倫西亞馬拉松：抽籤截止時間更正（補記）', '18 December 2026 — Valencia Marathon: ballot closing time corrected (logged late)'],
  ['華倫西亞馬拉松的抽籤截止時間，早前標示為 12 月 21 日 17:00（西班牙本土時間）。我們於 12 月 17 日對照主辦單位官方抽籤頁面三度核實，正確時間為 12 月 21 日 10:59（西班牙本土時間；香港時間 17:59），賽事頁已於當日更正並顯示正確時間，惟當時未有同步記入本頁，現補記於此。', 'The Valencia Marathon ballot closing time was previously shown as 21 December, 17:00 (peninsular Spanish time). On 17 December we checked the organiser\'s official ballot page three times: the correct closing time is 21 December, 10:59 peninsular Spanish time (17:59 Hong Kong time). The race page was corrected that day and has shown the right time since, but the correction was not logged on this page at the time — it is recorded now.'],
  ['2026 年 12 月 18 日 — Run With Love 明愛之友慈善跑：費用標示統一', '18 December 2026 — Run With Love (Friends of Caritas Charity Run): fee display unified'],
  ['此賽事的官方費用為個人組每人 HK$380（早鳥優惠 HK$350）。我們的賽事列表及詳情一直按官方原文顯示 HK$380，但配對與新手頁面的簡短標示誤以早鳥價作「HK$350 起」，兩個數字並存造成混淆。我們已修正簡短標示的計算方式，各頁面一律以正價 HK$380 標示，早鳥優惠只在詳細費用說明中按官方原文保留。主辦單位官方頁面現時仍列出早鳥優惠，未有公布完結日期；如官方公布完結，我們會即時更新。', 'The official entry fee for this race is HK$380 per person for individual entries (early bird HK$350). Our race list and detail pages always showed HK$380, as the official text states, but the short fee labels in the match tool and beginner pages wrongly used the early-bird figure (\'from HK$350\'), so two different prices appeared side by side. The short-label calculation has been fixed: every page now shows the regular HK$380, and the early-bird price remains only in the full fee note, worded as the organiser publishes it. The organiser\'s official page still lists the early-bird price with no end date announced; if an end date is published, we will update immediately.'],
  ['2026 年 12 月 18 日 — 莫干山 by UTMB：截止日期統一', '18 December 2026 — Mogan by UTMB: one single closing date'],
  ['莫干山 by UTMB 的賽事頁早前同時列出兩個截止日期：抽籤截止 2026 年 12 月 20 日，以及另一個 2027 年 3 月 15 日。3 月 15 日是抽籤後的補錄時段完結日，並非另一個報名截止；我們已移除該欄位，賽事頁只顯示抽籤截止一個日期，補錄安排保留在報名方法說明內。報名指南中「先到先得」的舊寫法亦已按抽籤制更正。', 'The Mogan by UTMB race page previously showed two closing dates side by side: the ballot close on 20 December 2026 and another date, 15 March 2027. The March date is the end of the post-ballot supplementary entry window, not a second entry deadline; the field has been removed, so the page shows the single ballot closing date, with the supplementary window still described in the entry method. A leftover “first come, first served” line in the entry guide has also been corrected to the ballot system.'],
  ['2026 年 12 月 18 日 — 臺北馬拉松 2026：報名方式分類更正', '18 December 2026 — Taipei Marathon 2026: entry method reclassified'],
  ['臺北馬拉松 2026 早前只分類為抽籤制，賽事卡因而把 2026 年 8 月 20 日（所有報名途徑的最後截止）標示為「抽籤截止」，但抽籤登記其實已於 7 月 15 日截止。此賽事實際設三條途徑：一般跑手抽籤、達標跑手優先報名、金標限定組先到先得。我們已更正分類為混合制，8 月 20 日改以「報名截止」標示，抽籤日期維持不變。', 'Taipei Marathon 2026 was previously classified as ballot-only, so its card labelled 20 August 2026 — the final closing date across all entry routes — as the “ballot deadline”, when ballot registration had in fact closed on 15 July. The race actually offers three routes: a ballot for general runners, priority entry for qualifying runners, and a first-come Gold Label group. It is now classified as mixed entry, 20 August is labelled as the entry deadline, and the ballot dates are unchanged.'],
  ['2026 年 12 月 17 日 — 一批 UTMB 及 IRONMAN 賽事：官方連結及報名狀態更正', '17 December 2026 — A batch of UTMB and IRONMAN races: official links and entry status corrected'],
  ['Tenerife Bluetrail、Desert Rats、Canyons 及 Grand Raid du Ventoux 四場 UTMB 系列賽事，早前均連結至另一場賽事（Zugspitz）的頁面；IRONMAN 德州、70.3 德州、70.3 華倫西亞、70.3 Venice-Jesolo、澎湖及 70.3 利馬六站則只連結至 IRONMAN Pro Series 賽程頁。我們已全部更正為各場的官方賽事頁，並按官方公布更新狀態：Ventoux、德州、華倫西亞及 Venice-Jesolo 名額已售罄；70.3 德州、Tenerife、Desert Rats 及 70.3 利馬現正接受報名（70.3 利馬個人組 US$500.50，已包處理費）。澎湖站早前寫成「一般報名已售罄」，官方並無此公布，我們已更正為接受報名。', 'Four UTMB World Series races — Tenerife Bluetrail, Desert Rats, Canyons and Grand Raid du Ventoux — previously linked to another race\'s pages (Zugspitz), while six IRONMAN races (Texas, 70.3 Texas, 70.3 Valencia, 70.3 Venice-Jesolo, Penghu and 70.3 Peru) linked only to the IRONMAN Pro Series schedule. All now link to their own official race pages, with status updated from official announcements: Ventoux, Texas, Valencia and Venice-Jesolo are sold out; 70.3 Texas, Tenerife, Desert Rats and 70.3 Peru are open (70.3 Peru individual entry US$500.50 including processing fees). Penghu was previously described as sold out; no official announcement says so, and it is now shown as open for entry.'],
  ['2026 年 12 月 17 日 — 莫干山 by UTMB：報名方式更正', '17 December 2026 — Mogan by UTMB: entry method corrected'],
  ['莫干山 by UTMB 早前寫成先到先得。按主辦單位官方報名平台，2027 年屆別採抽籤制：2026 年 11 月 12 日至 12 月 20 日預報名並繳費，抽籤結果 12 月 30 日 10:00 公布，其後設補錄至 2027 年 3 月 15 日。我們已更正報名方式並補上各個日期。', 'Mogan by UTMB was previously described as first come, first served. The organiser\'s official entry platform shows the 2027 edition is a ballot: pre-registration with payment from 12 November to 20 December 2026, results published at 10:00 on 30 December, followed by a supplementary entry window to 15 March 2027. The entry method and dates have been corrected.'],
  ['2026 年 12 月 17 日 — Canyons Endurance Runs：比賽日期更正', '17 December 2026 — Canyons Endurance Runs: race dates corrected'],
  ['Canyons Endurance Runs by UTMB 早前將比賽日期寫成 2027 年 4 月 22 日，並將 25K 列於 4 月 24 日。按官方報名頁，4 月 22 日只是賽事週末的開始，當日並無賽事；100M 及 25K 於 4 月 23 日舉行，100K 及 50K 於 4 月 24 日舉行。我們已更正日期，並補上網上報名截止時間（4 月 18 日 23:59 太平洋時間）。', 'The Canyons Endurance Runs by UTMB previously showed a race date of 22 April 2027 and placed the 25K on 24 April. The official registration page shows 22 April is only the start of the event weekend, with no racing that day: the 100M and 25K run on 23 April and the 100K and 50K on 24 April. The dates have been corrected, and the online entry closing time (18 April, 23:59 Pacific Time) added.'],
  ['2026 年 12 月 17 日 — Mt.FUJI100：報名費更正', '17 December 2026 — Mt.FUJI100: entry fee corrected'],
  ['Mt.FUJI100 早前寫成中籤者須另加 10% 手續費。按大會官方報名頁，各組別費用均已包稅，並無此項收費，我們已刪除，並補上官方公布的捐贈名額費用（FUJI100mi JPY 105,000／KAI70k JPY 81,000／ASUMI40k JPY 60,000）。', 'Mt.FUJI100 previously stated that successful ballot entrants pay an additional 10% handling fee. The organiser\'s official entry page shows all fees are tax-included with no such charge; it has been removed, and the officially published donation entry fees have been added (FUJI100mi JPY 105,000 / KAI70k JPY 81,000 / ASUMI40k JPY 60,000).'],
  ['2026 年 12 月 17 日 — 漢堡馬拉松：報名費撤下', '17 December 2026 — Hamburg Marathon: entry fee withdrawn'],
  ['漢堡馬拉松 2027 早前列出分級收費「最後一級 €135」，但此金額未能在主辦單位官方網站核實，我們已先行撤下，改為標明官方未有公布金額；賽事日期、售罄狀態及領取選手包安排則已按官方頁面核實補上。', 'The Hamburg Marathon 2027 previously listed tiered pricing with a final tier of €135, but that figure could not be verified on the organiser\'s official website. It has been withdrawn and marked as not published by the organiser; the race date, sold-out status and race pack collection arrangements have been verified against the official pages and completed.'],
  ['2026 年 12 月 17 日 — 大蘇爾馬拉松及新加坡公開田徑錦標賽：報名方式更正', '17 December 2026 — Big Sur Marathon and Singapore Open: entry methods corrected'],
  ['大蘇爾馬拉松早前只寫成抽籤制，並附有未能核實的保證名額價格。按大會官方公布，全馬以抽籤為主（2026 年 8 月 19 日至 9 月 2 日，結果 9 月 8 日公布），另設先到先得的保證名額途徑，我們已更正為混合制、補上抽籤日期，並移除未核實的價格。新加坡公開田徑錦標賽早前誤用一般公開報名的說明；按新加坡田徑總會官方公布，此賽事不接受個人報名，只可由屬會／機構代表遞交並須達到參賽標準，我們已更正。', 'The Big Sur Marathon was previously described as ballot-only, with guaranteed-entry prices that could not be verified. The organiser\'s official pages show the marathon is led by a random drawing (19 August to 2 September 2026, results 8 September) alongside first-come-first-served guaranteed-entry paths; it is now shown as mixed entry with the drawing dates added and the unverified prices removed. The Singapore Open Track & Field Championships previously carried generic open-entry wording; Singapore Athletics states there are no individual entries — entries come only from club/institution representatives and are subject to entry standards. Corrected.'],
  ['2026 年 12 月 17 日 — TriHK 2027 賽季：日期說明更正', '17 December 2026 — TriHK 2027 Season: date explanation corrected'],
  ['「三項鐵人總會 2027 賽季」早前以 2027 年 3 月 1 日為日期，容易誤解為單一賽事。按鐵人會官方賽事列表，2027 年各站逐站公布及報名，並無 3 月 1 日的單一賽事（當日是其中一站顯示的報名日期）。我們已更正說明：此條目為整個賽季的總覽，各站日期以官方列表為準。', 'The TriHK 2027 Season entry previously carried the date 1 March 2027, which read as a single race. The TriHK official event list shows the 2027 stops are published and entered stop by stop, and there is no single race on 1 March (that date is a registration date shown for one stop). The entry now makes clear it is a season overview, with each stop\'s date as listed officially.'],
  ['2026 年 12 月 17 日 — 莫干山 by UTMB：官方連結及名稱更正', '17 December 2026 — Mogan by UTMB: official link and name corrected'],
  ['莫干山 by UTMB（浙江德清）早前連結至另一場賽事（Zugspitz）的頁面，英文名稱亦誤加了重音符號，容易與西班牙加那利群島的 Mogán 混淆。我們已更正為賽事官方網站（mogan.utmb.world），名稱改用官方寫法「Mogan by UTMB」，並補上比賽地點（浙江德清 · 莫干山）。賽事地區一直正確列為中國。', 'Mogan by UTMB (Deqing, Zhejiang) previously linked to another race (Zugspitz), and its English name carried a wrong accent that invited confusion with Mogán in Gran Canaria, Spain. It now links to the official race site (mogan.utmb.world), the name uses the official spelling “Mogan by UTMB”, and the venue (Moganshan, Deqing, Zhejiang) has been added. The region was, and remains, correctly listed as China.'],
  ['2026 年 12 月 17 日 — IRONMAN 70.3 蘇碧灣：比賽日期更正', '17 December 2026 — IRONMAN 70.3 Subic Bay: race date corrected'],
  ['IRONMAN 70.3 蘇碧灣早前列出 2027 年 4 月 4 日為比賽日期。按 IRONMAN 官方賽事頁，2027 年屆別的日期尚未公布（上一屆為 2026 年 6 月 7 日），我們已撤下該日期，改為待官方公布；同日的 5150 蘇碧灣三鐵則已核實為 2027 年 4 月 4 日舉行，現正接受報名。', 'IRONMAN 70.3 Subic Bay previously listed 4 April 2027 as its race date. The official IRONMAN race page shows the 2027 edition date as not yet announced (the last edition was 7 June 2026), so we have withdrawn that date pending the official announcement. The 5150 Subic Bay triathlon on the same weekend is confirmed for 4 April 2027 and is open for entry.'],
  ['2026 年 12 月 17 日 — IRONMAN Oceanside、Vilamoura、吉朗及佬沃站：官方連結、狀態及費用更正', '17 December 2026 — IRONMAN Oceanside, Vilamoura, Geelong and Laoag: official links, status and fees corrected'],
  ['這四站早前只連結至 IRONMAN Pro Series 賽程頁，狀態亦未更新。我們已更正為各站官方賽事頁：Oceanside 及 Vilamoura 一般名額已售罄（Oceanside 一般組費用為 US$620，另加處理費 US$67.11）；吉朗站一般名額已售罄；佬沃站為首屆賽事，2026 年 8 月 25 日起接受報名，現正報名中。', 'These four races previously linked only to the IRONMAN Pro Series schedule page, and their entry status was out of date. Each now links to its own official race page: general entry is sold out at Oceanside and Vilamoura (Oceanside general entry was US$620 plus a US$67.11 processing fee) and at Geelong; Laoag is a first edition, open for entry since 25 August 2026.'],
  ['2026 年 12 月 17 日 — Chianti 及 Jujuy 越野賽：官方連結、狀態及費用更正', '17 December 2026 — Chianti and Jujuy trail races: official links, status and fees corrected'],
  ['這兩場 UTMB 系列賽事早前均連結至另一場賽事（Zugspitz）的頁面。我們已更正為各自的官方網站：Chianti 的長距離組別名額已滿；Jujuy 全部六個組別名額已滿，並已按官方報名頁補上各組別費用（US$100–368，分期繳付）。', 'These two UTMB World Series races previously linked to another race (Zugspitz). Each now links to its own official site: Chianti’s longer distances are full, and all six Jujuy distances are full, with the official entry fees now listed (US$100–368, payable in instalments).'],
  ['2026 年 12 月 17 日 — STREETATHON 鄰舍跑：英文版費用更正', '17 December 2026 — STREETATHON Neighbourhood Run: English fee corrected'],
  ['STREETATHON「鄰舍跑」2027 的英文版費用早前只寫海外跑手價 HK$390，本地跑手價 HK$350 未有列出，容易誤解。按賽事官方費用，5 公里及 10 公里、個人與二人組均為本地 HK$350／海外 HK$390，我們已更正英文版，兩個價格並列標明。', 'The English fee note for the STREETATHON Neighbourhood Run 2027 previously showed only the overseas price, HK$390, and omitted the local price. The official fees for the 5 km and 10 km, individual and two-person entries alike, are HK$350 for local runners and HK$390 for overseas runners; the English note now shows both, labelled.'],
  ['2026 年 12 月 17 日 — 阿姆斯特丹馬拉松：開報時間補上分段時間', '17 December 2026 — Amsterdam Marathon: phased opening times added'],
  ['阿姆斯特丹馬拉松 2027 早前只寫一般報名於 2026 年 12 月 19 日 12:00 開始。按大會官方報名頁，當日分三段開報：半馬 10:00、全馬 12:00、7.5 公里及兒童組 14:00（中歐時間；全馬開報即香港時間 19:00），我們已更正並補上各組時間。', 'The Amsterdam Marathon 2027 previously stated only that general entry opens at 12:00 on 19 December 2026. The official registration page phases the opening that day: half marathon 10:00, marathon 12:00, 7.5 km and kids runs 14:00 (CET; the marathon opening is 19:00 Hong Kong time). The entry note now shows each phase.'],
  ['2026 年 12 月 17 日 — 梅薩馬拉松：英文版費用殘留更正', '17 December 2026 — Mesa Marathon: withdrawn fee removed from the English note'],
  ['梅薩馬拉松 2027 的報名費早前已按官方未有公布而撤下，但英文版仍殘留舊的費用數字。我們已移除，英文版與中文版一致：官方未有公布。', 'The Mesa Marathon 2027 entry fee was withdrawn earlier because the organiser has not published it, but the old figure remained in the English note. It has been removed; both language versions now state that the fee has not been published.'],
  ['<title>ALLEZ — 我們如何核實資料</title>', '<title>ALLEZ — How we verify our data</title>'],
  ['content="ALLEZ — 全世界比賽日曆：賽事、報名截止、報名方法與參賽後感，一站盡覽。"', 'content="ALLEZ — a worldwide race calendar: races, entry deadlines, how to enter and runner reviews, all in one place."'],
  ['這一頁說明我們的資料從哪裡來、如何覆核，以及出錯時會如何處理。', 'This page explains where our data comes from, how it is re-checked, and what happens when something is wrong.'],
  ['← 返回首頁</a>', '← Back to home</a>'],
  ['<a href="/races">賽事日曆</a>', '<a href="/races">Race calendar</a>'],
  ['<a href="/rankings">達標計數機</a>', '<a href="/rankings">Standards Calculator</a>'],
  ['<h1>我們如何核實資料</h1>', '<h1>How we verify our data</h1>'],
  ['<h3>只用官方來源</h3><p>本站顯示的日期、地點、費用、截止日期與報名方法，均取材自主辦單位的官方頁面。已經核實的欄位，賽事卡會標明最後核實日期；尚未核實的標明「待核實」，官方未公布的標明「官方未公布」——未核實的資料，不會當作已核實般展示。賽事卡展開詳情後，底部會列出資料來源；已附官方網站連結的賽事，可自行點入核對。</p>',
   '<h3>Official sources only</h3><p>Every date, venue, fee, entry deadline and entry method shown on this site is taken from the organiser\'s official pages. A field we have verified carries its last-verified date on the race card; a field not yet verified is marked "Verification pending", and one the organiser has not announced is marked "Not yet announced" — unverified information is never presented as if it were verified. Open a race card\'s details and the data source is listed at the bottom; where an official-site link is attached, you can tap through and check it yourself.</p>'],
  ['<h3>每日檢查、逐場標示</h3><p>我們每日檢查賽事目錄，逐場按主辦單位的官方頁面重新核對。每場賽事頁都標明該場自己的最後核實日期；尚未核實的欄位會標明「待核實」，不會當作已核實般展示。主辦方改了日期或費用，我們核實後會同步更正。</p>',
   '<h3>Checked daily, dated race by race</h3><p>We scan the catalogue every day and re-check races one by one against the organisers\' official pages. Every race page carries that race\'s own last-verified date; fields not yet verified are marked "Verification pending" and are never presented as verified. When an organiser changes a date or a fee, we verify the change and update the listing.</p>'],
  ['<h3>未公布就寫未公布</h3><p>大會尚未公布的欄位，我們標明「官方未公布」；資料尚未核實的，標明「待核實」 — 不會估、不會作。外幣費用會一併列出港幣估算，並標明是估算，不是官方數字。</p>',
   '<h3>Not announced means marked as such</h3><p>Fields the organiser has not announced are marked "Not yet announced", and fields still being verified are marked "Verification pending" — never guessed, never invented. For foreign-currency fees we show a Hong Kong dollar estimate; an estimate is labelled as one, never dressed up as an official figure.</p>'],
  ['<h3>排名只做連結</h3><p>名單與成績屬原作者及官方機構，本站只作整理及連結，點入即回原站。</p>',
   '<h3>Rankings are links, not copies</h3><p>Lists and results belong to their original authors and official bodies; we only organise and link — tap through to read the original.</p>'],
  ['<strong>發現資料有錯？</strong>電郵至 ', '<strong>Found an error?</strong> Email us at '],
  ['，或 DM 我們 IG ', ', or DM us on IG '],
  ['，說明是哪場賽事、哪個欄位。核實後即改。', ' and tell us which race and which field. Once verified we fix it right away.'],
  ['<h2>資料更正</h2>', '<h2>Corrections</h2>'],
  ['本站仍在 Beta 階段，資料持續覆核中。發現錯誤並經核實後，我們會即時更正，並記錄在案。', 'This site is still in beta and its data is under continuous review. When an error is found and verified, we correct it right away and keep a record of the change.'],
  ['2026 年 12 月 14 日 — ', '14 December 2026 — '],
  ['2026 年 12 月 13 日 — ', '13 December 2026 — '],
  ['高雄馬拉松：比賽日期更正', 'Kaohsiung Marathon: race date corrected'],
  ['富邦人壽高雄馬拉松 2027 早前將比賽日期寫成 1 月 9 日。按大會官方章程，1 月 9 日只有休閒組，全程及半程馬拉松於 1 月 10 日舉行，我們已更正。',
   'The Fubon Kaohsiung Marathon 2027 was listed with a race date of 9 January. Under the official regulations, 9 January is the fun run only; the full and half marathons are held on 10 January. Corrected.'],
  ['黃金海岸馬拉松：比賽日期更正', 'Gold Coast Marathon: race date corrected'],
  ['黃金海岸馬拉松 2027 早前將比賽日期寫成 7 月 3 日。按大會官方公布，7 月 3 日舉行半程馬拉松及較短組別，全程馬拉松於 7 月 4 日舉行，我們已更正。',
   'The Gold Coast Marathon 2027 was listed with a race date of 3 July. Under the official announcement, 3 July hosts the half marathon and shorter events; the full marathon is held on 4 July. Corrected.'],
  ['雙洋馬拉松：比賽日期更正', 'Two Oceans Marathon: race date corrected'],
  ['雙洋馬拉松早前將比賽日期寫成 4 月 3 日。按大會官方公布，4 月 3 日是半程馬拉松，56K 超級馬拉松於 4 月 4 日舉行，我們已更正。',
   'The Two Oceans Marathon was listed with a race date of 3 April. Under the official announcement, 3 April is the half marathon; the 56K ultra marathon is held on 4 April. Corrected.'],
  ['臺灣國際馬拉松（臺南）：日期、名稱及主辦單位更正', 'Taiwan International Marathon (Tainan): date, name and organiser corrected'],
  ['這場賽事早前寫成「臺南國際馬拉松」，日期 2027 年 1 月 17 日，主辦單位寫成臺南市政府。經核實，賽事正名是「臺灣國際馬拉松（in 臺南）」，主辦是臺灣國際馬拉松交流協會，而 2027 年屆別日期官方尚未公布，我們已將日期標明為官方未公布，並更正名稱及主辦單位。',
   'This race was listed as the "Tainan International Marathon", dated 17 January 2027, organised by the Tainan City Government. On verification, the correct name is the Taiwan International Marathon (in Tainan), the organiser is the Taiwan International Marathon Exchange Association, and no 2027 date has been officially announced. The date is now marked as not yet announced, and the name and organiser are corrected.'],
  ['台北馬拉松：Korir 國籍更正', "Taipei Marathon: Korir's nationality corrected"],
  ['台北馬拉松 2026 形勢頁早前將上屆男子亞軍 Jonathan Samanayo Korir 的國籍寫成衣索比亞。按世界田徑總會官方成績，他的國籍是肯亞，我們已更正。',
   "The Taipei Marathon 2026 form page listed last year's men's runner-up Jonathan Samanayo Korir as Ethiopian. Under World Athletics official records, he is Kenyan. Corrected."],
  ['台北馬拉松：周庭印個人最佳更正', "Taipei Marathon: Chou Ting-yin's personal best corrected"],
  ['台北馬拉松 2026 形勢頁早前列出周庭印的個人最佳為 2:19:56，該數字是他在 2026 年柏林馬拉松的晶片時間；按世界田徑總會官方紀錄，正確成績是 2:20:03，我們已更正，相關內文亦已同步修訂。',
   "The Taipei Marathon 2026 form page listed Chou Ting-yin's personal best as 2:19:56 — that figure was his chip time at the 2026 Berlin Marathon. Under World Athletics official records, the correct time is the gun time, 2:20:03. Corrected, and the article text updated to match."],
  ['渣馬賽道分析：西隧最低點更正', 'SCHKM course analysis: Western Harbour Crossing lowest point corrected'],
  ['渣馬賽道分析早前將西區海底隧道的最低點寫成約 −29 米。按大會公布，正確數字是約 −30 米，我們已更正。',
   "The SCHKM course analysis gave the lowest point of the Western Harbour Crossing as about −29 metres. Under the organiser's published figure, the correct depth is about −30 metres. Corrected."],
  ['香港長跑百傑排名改為連結原站', 'Hong Kong Top 100 rankings changed to a link to the original site'],
  ['我們原本將民間整理者馮顯峰的「香港長跑百傑」名單全文刊登在本站。經與原作者溝通之後，我們已將整份名單移除，改為只提供連結去原作者的網站 hktop100.run；名單與成績以原站為準。多謝原作者提醒，亦多謝他多年來義務整理這份名單。',
   'We originally published the full "Hong Kong Long-Distance Top 100" list, compiled by 馮顯峰, on this site. After speaking with the author, we have removed the full list and now link only to the author\'s site, hktop100.run; the list and results there prevail. Thanks to the author for the reminder, and for maintaining the list voluntarily over the years.'],
  ['2026 年 12 月 17 日 — IRONMAN 70.3 艾哈邁達巴德：報名費更正', '17 December 2026 — IRONMAN 70.3 Amdavad: entry fee corrected'],
  ['IRONMAN 70.3 艾哈邁達巴德 2027 早前列出的報名費，經核實是另一場賽事（清奈站）的金額。按 IRONMAN 官方報名頁，艾哈邁達巴德站個人組為 INR 46,200／41,580、接力隊長 INR 59,950／53,955（已包 18% GST 及處理費），我們已更正。',
   'The entry fees previously listed for IRONMAN 70.3 Amdavad 2027 were, on verification, the fees of another race (Chennai). Under the official IRONMAN registration page, Amdavad individual entry is INR 46,200 / 41,580 and the relay team captain INR 59,950 / 53,955 (including 18% GST and processing fees). Corrected.'],
  ['2026 年 12 月 17 日 — Tarawera、Puerto Vallarta 及墾丁越野賽：官方連結更正', '17 December 2026 — Tarawera, Puerto Vallarta and Kenting trail races: official links corrected'],
  ['這三場 UTMB 系列賽事早前均連結至另一場賽事（Zugspitz）的頁面。我們已更正為各自的官方網站，並按官方公布補上報名安排：Tarawera 一般報名於 2026 年 4 月 16 日開始；Puerto Vallarta 現正接受報名；墾丁越野賽截止報名為 2026 年 12 月 31 日，長距離組別設 UTMB Index 要求。',
   'These three UTMB World Series races previously all linked to another race\'s page (Zugspitz). They now link to their own official websites, with entry arrangements added from official publications: Tarawera general entry opened on 16 April 2026; Puerto Vallarta is open for entries; the Kenting race closes entries on 31 December 2026 and its long distances require a UTMB Index.'],
  ['2026 年 12 月 17 日 — 拿坡里半程馬拉松：官方連結、費用及狀態更正', '17 December 2026 — Napoli City Half Marathon: official link, fees and status corrected'],
  ['拿坡里半程馬拉松 2027 早前只連結至意大利田徑總會的一篇文章，並顯示為接受報名。按主辦單位 Napoli Running 官方公布，一般名額已售罄（尚有少量慈善名額），我們已更正官方連結及報名狀態，並補上分級費用及領取號碼布安排。',
   'The Napoli City Half Marathon 2027 previously linked only to an Italian federation article and was shown as open for entries. Under the organiser Napoli Running\'s official publications, general entries have sold out (a small number of charity entries remain). The official link and entry status have been corrected, and tiered fees and bib collection arrangements added.'],
  ['2026 年 12 月 17 日 — 里斯本半程馬拉松：報名狀態更正', '17 December 2026 — Lisbon Half Marathon: entry status corrected'],
  ['里斯本半程馬拉松 2027 早前顯示為接受報名。按 AIMS 引述主辦單位的公布，此賽事改以抽籤分配名額，抽籤已於 2026 年 5 月 19 日截止、中籤名單於 6 月公布，我們已更正為已截止，並補上抽籤日期；現可經大會官方合作旅行社或慈善機構名額參加。',
   'The Lisbon Half Marathon 2027 was previously shown as open for entries. Under AIMS reporting of the organiser\'s publications, places are allocated by ballot: the ballot closed on 19 May 2026 and the selected runners were announced in June. The status has been corrected to closed and the ballot dates added; places remain available through the organiser\'s official tour operators and charities.'],
  ['2026 年 12 月 17 日 — Mesa 馬拉松：報名費撤下', '17 December 2026 — Mesa Marathon: entry fee withdrawn'],
  ['Mesa 馬拉松 2027 早前列出全馬報名費 US$189，但此金額未能在主辦單位官方網站核實，我們已先行撤下，改為標明官方未有公布金額，待官方頁面確認後再補上。',
   'The Mesa Marathon 2027 previously listed a marathon entry fee of US$189, but that figure could not be verified on the organiser\'s official website. It has been withdrawn and replaced with a note that no official fee has been published; it will be restored once confirmed on an official page.'],
  ['2026 年 12 月 17 日 — IRONMAN 艾哈邁達巴德、巴拿馬、清奈及紐西蘭站：官方連結更正', '17 December 2026 — IRONMAN Amdavad, Panama, Chennai and New Zealand: official links corrected'],
  ['這四場賽事早前只連結至 IRONMAN Pro Series 賽程頁。我們已更正為各自的官方賽事頁，並按官方公布更新狀態：巴拿馬站一般名額已售罄；艾哈邁達巴德、清奈及紐西蘭站現正接受報名。',
   'These four races previously linked only to the IRONMAN Pro Series schedule page. They now link to their own official race pages, with statuses updated from official publications: Panama general entry has sold out; Amdavad, Chennai and New Zealand are open for entries.'],
  ['2026 年 12 月 17 日 — STREETATHON 鄰舍跑：報名費更正', '17 December 2026 — STREETATHON Neighbourhood Run: entry fee corrected'],
  ['STREETATHON 鄰舍跑 2027 早前只列出海外跑手的費用。按主辦單位官方公布，本地跑手每人 HK$350、海外跑手每人 HK$390，我們已補上本地費用，並補上截止報名日期（2027 年 1 月 14 日）。',
   'The STREETATHON Neighbourhood Run 2027 previously listed only the overseas runners\' fee. Under the organiser\'s official publications, local runners pay HK$350 and overseas runners HK$390 per person. The local fee has been added, together with the entry closing date (14 January 2027).'],
  ['2026 年 12 月 17 日 — 廣州馬拉松：報名截止日期更正', '17 December 2026 — Guangzhou Marathon: entry closing date corrected'],
  ['廣州馬拉松 2026 早前將報名截止日期寫成 9 月 28 日。按大會官方公布，9 月 28 日是首輪中籤者的繳費限期，抽籤申請於 9 月 11 日截止，我們已更正為 2026 年 9 月 11 日，並補上申請人的成績要求。',
   'The Guangzhou Marathon 2026 entry closing date was previously given as 28 September. Under the organiser\'s official publications, 28 September was the payment deadline for first-draw winners, while ballot applications closed on 11 September. Corrected to 11 September 2026, and the applicant performance requirement has been added.'],
  ['2026 年 12 月 17 日 — 聯合國兒童基金會慈善跑：認證標示更正', '17 December 2026 — UNICEF Charity Run: certification label corrected'],
  ['「HERO RUN — 超能跑」早前標示為非田總認可賽事。按聯合國兒童基金香港委員會官方公布，專業賽事獲 AIMS 認證，並獲中國香港田徑總會支持，我們已更正有關標示，並補上各組別最低捐款額及報名截止時間。',
   'The HERO RUN was previously labelled as not an HKAAA-recognised race. Under UNICEF Hong Kong\'s official publications, the professional races are AIMS-certified and supported by the Hong Kong, China Association of Athletics Affiliates. The label has been corrected, and the minimum donation per category and the entry closing time have been added.'],
  ['2026 年 12 月 17 日 — 侯斯頓馬拉松：開報日期更正', '17 December 2026 — Houston Marathon: opening date corrected'],
  ['侯斯頓馬拉松 2027 早前寫成 2026 年 1 月 11 日開賣。按主辦單位官方公布，一般報名於 2026 年 6 月 3 日開始（此前設較早的價格級別），我們已更正報名方法說明。',
   'The Houston Marathon 2027 was previously described as opening for entries on 11 January 2026. Under the organiser\'s official publications, general registration opened on 3 June 2026, with earlier pricing tiers before that. The entry-method note has been corrected.'],
  ['2026 年 12 月 17 日 — Arc of Attrition by UTMB：官方連結及賽事資料更正', '17 December 2026 — Arc of Attrition by UTMB: official link and race details corrected'],
  ['Arc of Attrition by UTMB 早前連結至另一場 UTMB 賽事的頁面。我們已更正為本賽事官方網站，並按官方公布補上四個距離組別、報名安排及領取號碼布安排。',
   'The Arc of Attrition by UTMB previously linked to another UTMB race\'s page. It now links to this race\'s official website, and the four distance categories, entry arrangements and bib-collection arrangements have been added from the official publications.'],
  ['2026 年 12 月 17 日 — 香港一百：抽籤申請日期撤下', '17 December 2026 — Hong Kong 100: ballot application dates withdrawn'],
  ['香港一百 2027 早前列出抽籤申請的開始及截止日期，但該兩日未能在主辦單位現行官方頁面核實，我們已先行撤下；經官方核實的抽籤結果公布日（2026 年 8 月 17 日）及完成報名限期（8 月 23 日）維持不變。',
   'The Hong Kong 100 2027 previously listed ballot application opening and closing dates that could not be verified on the organiser\'s current official pages, so they have been withdrawn. The officially verified ballot result date (17 August 2026) and registration completion deadline (23 August) are unchanged.'],
  ['2026 年 12 月 17 日 — 宿霧馬拉松：主辦單位更正', '17 December 2026 — Cebu Marathon: organiser corrected'],
  ['宿霧馬拉松 2027 早前將主辦單位寫成 Cebu Executive Runners Club。按賽事官方網站，2027 年賽事由 DJT Events 主辦，並與 Cebu City Sports Commission 合作，我們已更正。',
   'The Cebu Marathon 2027 organiser was previously given as the Cebu Executive Runners Club. Under the race\'s official website, the 2027 edition is organised by DJT Events in collaboration with the Cebu City Sports Commission. Corrected.'],
  ['2026 年 12 月 17 日 — IRONMAN 70.3 普孔及馬斯喀特：官方連結、費用及狀態更正', '17 December 2026 — IRONMAN 70.3 Pucón and Muscat: official links, fees and status corrected'],
  ['這兩場賽事早前只連結至 IRONMAN Pro Series 賽程頁。我們已更正為各自的官方賽事頁：普孔站補上正式報名費（一般組 US$539、接力組 US$715）及場地，報名狀態更正為接受報名；馬斯喀特站補上其正式名稱（中東錦標賽）及場地。',
   'Both races previously linked only to the IRONMAN Pro Series schedule page. They now link to their own official race pages: Pucón has gained its official entry fees (general entry US$539, relay US$715) and venue, with entry status corrected to open; Muscat has gained its full title (Middle East Championship) and venue.'],
  ['2026 年 12 月 17 日 — 孟買馬拉松及加爾各答 25K：報名門檻補上', '17 December 2026 — Mumbai Marathon and Kolkata 25K: entry requirements added'],
  ['這兩場賽事早前只標示為先到先得，未有提及成績證書要求。按主辦單位官方公布，孟買馬拉松全馬及加爾各答 25K 組別均須以合資格的實體賽事成績證書確認報名，我們已將報名方式更正並補上門檻詳情。',
   'Both races were previously labelled first-come-first-served only, with no mention of their timing-certificate requirements. Under the organisers\' official publications, entry to the Mumbai Marathon and the Kolkata 25K category must be confirmed against a qualifying timing certificate from an in-person race. The entry types have been corrected and the thresholds added.'],
  ['2026 年 12 月 17 日 — Great North Run：第二輪抽籤日期與提醒更正', '17 December 2026 — Great North Run: second-ballot dates and reminders corrected'],
  ['Great North Run 2027 第二輪抽籤的日期與費用早前只寫在報名方法文字內，提醒登記因此未能按本屆抽籤的關鍵日期運作。我們按主辦單位官方資料核實：第二輪抽籤於 2027 年 1 月 4 日 08:00 至 1 月 10 日 12:00（英國時間）舉行，結果於 1 月 13 日或之前以電郵公布，費用 £70（中籤才收費）。相關日期已正式記錄，提醒登記會按本屆抽籤的開報與截止日期發出；同類問題亦已在 Zegama-Aizkorri 一併修正。',
   'The dates and fee for the Great North Run 2027 second ballot previously appeared only inside the entry-method text, so reminder signups could not run against this edition\'s ballot dates. Verified against the organiser\'s official publications: the second ballot runs from 08:00 on 4 January 2027 to 12:00 noon on 10 January 2027 (UK time), results are emailed by 13 January, and the entry price is £70 (charged only if selected). The dates are now recorded properly, so reminders follow this edition\'s ballot opening and closing dates; the same issue has been fixed for Zegama-Aizkorri.'],
  ['2026 年 12 月 17 日 — 倫敦、芝加哥、柏林、波士頓馬拉松：補上仍開放的官方途徑', '17 December 2026 — London, Chicago, Berlin and Boston Marathons: still-open official routes added'],
  ['這四場馬拉松的一般報名（抽籤／達標）已經截止，賽事卡早前只顯示「已截止」，沒有提及仍可參加的官方途徑。按各主辦單位官方公布：四場均仍可經官方慈善名額參加，倫敦、芝加哥與柏林另可經官方旅行社取得名額。我們已在賽事卡補上有關說明；一般報名的「已截止」標示維持不變。',
   'General entry (ballot / qualifying) for these four marathons has closed, and their race cards previously showed only "Entry closed" with no mention of the official routes that remain open. Under each organiser\'s official publications, all four still offer official charity places, and London, Chicago and Berlin also offer places through official tour operators. The notes have been added to the race cards; the general-entry "Entry closed" label is unchanged.'],
  ['2026 年 12 月 17 日 — 大邱馬拉松：報名狀態更正', '17 December 2026 — Daegu Marathon: entry status corrected'],
  ['大邱馬拉松 2027 第一、二輪報名已結束，第三輪（最後一輪）於 2026 年 12 月 22 日 10:00–18:00（韓國時間，即香港 09:00–17:00）才接受申請，12 月 23–24 日繳費。早前本站在第三輪開始前已顯示「接受報名」，並列入「報名中」篩選，容易誤導。我們已更正為「尚未開報」並標明下一輪時間；窗口開始時會自動顯示接受報名，結束後顯示已截止。全站亦已加上同一檢查：分輪報名的賽事在輪次之間的空檔不會顯示為接受報名。',
   'Entry rounds one and two for the Daegu Marathon 2027 have closed. The third (final) round takes applications only on 22 December 2026, 10:00–18:00 Korea time (09:00–17:00 Hong Kong time), with payment on 23–24 December. Before that round opened, this site already showed the race as open for entries and included it in the entries-open filter, which was misleading. It now shows as not yet open, with the next round\'s time stated; it will show as open when the window starts and closed when it ends. The same check now applies site-wide: a race that enters in rounds is never shown as open in the gap between rounds.'],
  ['2026 年 12 月 16 日 — 明愛之友慈善跑：主辦單位更正', '16 December 2026 — Run With Love Charity Run: organiser corrected'],
  ['「Run With Love — 明愛之友慈善跑 2027」早前將主辦單位寫成張振興伉儷書院田徑會。按賽事官網，主辦單位是明愛之友，張振興伉儷書院田徑會是協辦單位，我們已更正，並按官網補上組別、費用與場地資料，報名狀態亦已按官方公布更新為接受報名（截止日期 2026 年 12 月 31 日）。',
   'The Run With Love — Friends of Caritas Charity Run 2027 listed its organiser as the Chong Gene Hang College Athletics Club. Under the official event site, the organiser is Friends of Caritas and the college athletics club is a co-organiser. Corrected; the categories, fees and venue have been filled in from the official site, and the entry status updated to open (deadline 31 December 2026).'],
  ['2026 年 12 月 16 日 — 大邱馬拉松：報名狀態更正', '16 December 2026 — Daegu Marathon: entry status corrected'],
  ['大邱馬拉松 2027 早前顯示為「待核實」。按大會官網，第一、二輪報名已結束，第三輪（最後一輪）於 2026 年 12 月 22 日接受申請，我們已按官方公布更新報名狀態與費用。',
   'The Daegu Marathon 2027 was shown as "Verification pending". Under the official site, entry rounds one and two have closed and the third (final) round takes applications on 22 December 2026. The entry status and fees have been updated to match.'],
  ['2026 年 12 月 16 日 — 巴塞隆拿馬拉松：售罄說明補上', '16 December 2026 — Barcelona Marathon: sell-out note added'],
  ['巴塞隆拿馬拉松 2027 早前只顯示「已截止」，但同時列出 2027 年 3 月的截止日期，容易誤解。按主辦單位公布，全數 37,000 個名額已於 2026 年 11 月初售罄，我們已移除該日期並補上售罄與官方轉讓安排的說明。',
   'The Barcelona Marathon 2027 showed only "Closed" alongside a March 2027 deadline, which was easy to misread. Under the organiser\'s announcement, all 37,000 entries sold out in early November 2026. The date has been removed and a note on the sell-out and the official transfer arrangement added.'],
  ['2026 年 12 月 16 日 — 阿姆斯特丹馬拉松：報名狀態更正', '16 December 2026 — Amsterdam Marathon: entry status corrected'],
  ['阿姆斯特丹馬拉松 2027 早前顯示為「接受報名」。按大會官方公布，一般報名於 2026 年 12 月 19 日才開始（主辦機構會員可提前優先報名），我們已更正為「尚未開報」，並標明開報日期。',
   'The Amsterdam Marathon 2027 was shown as "entries open". Under the organiser\'s announcement, general entry opens on 19 December 2026 (members of the organising club could enter earlier). Corrected to "not yet open", with the opening date shown.'],
  ['2026 年 12 月 16 日 — 華倫西亞馬拉松：新增賽事', '16 December 2026 — Valencia Marathon: race added'],
  ['華倫西亞馬拉松早前未有收錄。2027 年賽事的抽籤已於 2026 年 12 月 15 日開始，12 月 21 日截止，我們已即時補上賽事及抽籤日期。',
   'The Valencia Marathon was missing from the site. The ballot for the 2027 race opened on 15 December 2026 and closes on 21 December; the race and its ballot dates have been added.'],
  ['2026 年 12 月 16 日 — 首爾馬拉松：報名狀態更正', '16 December 2026 — Seoul Marathon: entry status corrected'],
  ['首爾馬拉松 2027 早前顯示為「待公佈」。按官方公布，本地名額已售罄，全馬成績提交期限亦已於 2026 年 11 月 30 日屆滿，我們已更正為「已截止」。',
   'The Seoul Marathon 2027 was shown as "to be announced". Under the official announcement, domestic places had sold out and the marathon record-submission deadline passed on 30 November 2026. Corrected to "closed".'],
  ['2026 年 12 月 16 日 — 黃金海岸馬拉松：抽籤資料更正', '16 December 2026 — Gold Coast Marathon: ballot details corrected'],
  ['黃金海岸馬拉松 2027 改以抽籤分配全馬、半馬及 63.3 公里名額，抽籤期為 2026 年 12 月 8 日至 2027 年 1 月 8 日。我們早前未有標明抽籤安排，現已補上抽籤日期與結果公布日期。',
   'The Gold Coast Marathon 2027 allocates marathon, half marathon and 63.3 km places by ballot, open from 8 December 2026 to 8 January 2027. The ballot arrangement was not marked before; the ballot dates and results date have been added.'],
  ['2026 年 12 月 16 日 — 報名狀態標示更新', '16 December 2026 — Entry status labels updated'],
  ['全站的報名狀態標示已更新：抽籤進行中的賽事標明「抽籤中」，截止日期會註明是抽籤截止還是報名截止；早前籠統的「待公佈」已分拆為「官方未公布」（大會尚未公布）與「待核實」（我們尚未核實），重點賽事亦加上最後核實日期。',
   'Entry status labels across the site have been updated: races with a live ballot are marked "ballot open", and deadlines now say whether they are ballot or entry deadlines. The old catch-all "to be announced" has been split into "not yet announced" (the organiser has not announced it) and "to be confirmed" (we have not verified it yet), and key races now show a last-verified date.'],
  ['Beta 版 — 賽事資料持續核實更新中', 'Beta — race data is being verified and updated continuously'],
  ['全世界比賽日曆。', 'A race calendar for the world.'],
  ['資料來自各賽事主辦單位官方頁面；日期、費用與名額隨時可能改動，報名前以主辦單位最新公布為準。外幣費用的港幣數字是估算，實際收費以付款時為準。© 2026 ALLEZ。',
   'Race information comes from each event organiser\'s official pages; dates, fees and quotas can change — check the organiser\'s latest announcement before entering. Hong Kong dollar figures for foreign-currency fees are estimates; the amount charged at payment applies. © 2026 ALLEZ.'],
  ['2026 年 12 月 16 日 — SKY HUNTER 奇岩連峰越野挑戰賽：早鳥註腳移除', '16 December 2026 — SKY HUNTER Qiyan Ridge Trail Challenge: early-bird note removed'],
  ['這場賽事的費用註腳早前寫有「早鳥價較平，至 2026 年 12 月 15 日」。按大會官方費用表，早鳥優惠（九折）已於 12 月 15 日結束；本站列出的費用一直是一般價（30K NT$3,100／13K NT$2,300／6K NT$1,400／3K NT$650），我們已移除過期的早鳥註腳。全站亦已加上檢查：註明結束日期的限時價格，過期後不會再顯示。',
   'The fee note for this race mentioned an early-bird discount ending 15 December 2026. Under the organiser\'s official fee table, the early bird (10% off) has ended; the fees we list have always been the regular prices (30K NT$3,100 / 13K NT$2,300 / 6K NT$1,400 / 3K NT$650), and the expired note has been removed. A site-wide check has also been added: a time-limited price with a stated end date is no longer shown after that date.'],
  ['2026 年 12 月 16 日 — 距離標籤顯示修正', '16 December 2026 — Distance tags display fixed'],
  ['渣打香港馬拉松的賽事卡早前未有顯示 10 公里標籤，Garmin Run 2026 的距離標籤亦未有顯示（應為半馬、10 公里與短途）。兩場的組別與費用資料一直正確，是標籤的顯示問題；我們已修正，並逐場核對了全站賽事的距離標籤與費用表。',
   'The Standard Chartered Hong Kong Marathon card was not showing its 10K distance tag, and Garmin Run 2026 showed no distance tags (they should be half marathon, 10K and short distances). The events and fee data were always correct — this was a tag display fault. It is fixed, and every race\'s distance tags have been checked against its fee table.'],
  ['2026 年 12 月 16 日 — 台北馬拉松形勢頁：標題更正', '16 December 2026 — Taipei Marathon form page: heading corrected'],
  ['形勢頁早前將上屆受邀精英跑手的成績稱為「頒獎台成績」，但男子組名單包括實際名次第 6 名的跑手（第 4、5 名並非受邀精英），標題容易誤導。我們已改稱「上屆受邀精英成績」，並註明名次為上屆實際名次。',
   'The form page called last year\'s invited-elite results "podium results", but the men\'s list includes the runner who actually finished 6th (4th and 5th were not invited elites), which was misleading. It is now headed "last year\'s invited elites", with a note that the places are the actual finishing places.'],
  ['2026 年 12 月 16 日 — 合作旅行社名稱統一', '16 December 2026 — Partner travel agency name unified'],
  ['本站兩個頁面早前將套票旅行社的英文名稱寫成兩個版本。按旅行社官方網站，其名稱為 Holication Travel Service Limited（牌照編號 354708），我們已統一。',
   'Two pages on this site wrote the package travel agency\'s English name in two different ways. Under the agency\'s official website, its name is Holication Travel Service Limited (licence no. 354708); it has been unified.'],

  ['2026 年 12 月 16 日 — ', '16 December 2026 — '],
  ['跑步訓練班：學費與堂數更新', 'Running class: fee and number of sessions updated'],
  ['Sportiverse 跑步訓練班的學費與堂數已更新：學費 HK$2,040、全期 12 堂（此前為 HK$1,680、8 堂）。本站已按 Sportiverse 官方課程頁面核對，並同步列出最新安排。',
   'The Sportiverse running class fee and number of sessions have been updated: HK$2,040 for 12 sessions (previously HK$1,680 for 8 sessions). We have checked against Sportiverse\'s official course page and updated our listing to match.'],
  ['賽事卡費用換算補全', 'Race card currency conversions completed'],
  ['TTRA Sky Hunter 奇岩連峰越野挑戰賽的費用列出四個組別價格（30K NT$3,100／13K NT$2,300／6K NT$1,400／3K NT$650），早前賽事卡的港幣估算只顯示其中三項，3K 組別未有顯示換算。我們已修正，全站賽事卡的換算會逐項對應費用。',
   'The TTRA Sky Hunter race lists four category prices (30K NT$3,100 / 13K NT$2,300 / 6K NT$1,400 / 3K NT$650), but the race card\'s Hong Kong dollar estimate previously showed only three of them — the 3K category had no conversion. Fixed: conversions on every race card now match its prices item by item.'],
  ['2026 年 12 月 17 日 — 26 場賽事：報名方式分類更正', '17 December 2026 — 26 races: entry method classification corrected'],
  ['26 場賽事的一般報名均經抽籤分配名額（包括東京、廈門、倫敦、柏林、紐約等城市馬拉松），早前未有按此標示，部分更被列入其他報名方式。我們已按各賽事官方公布，將這 26 場的報名方式更正為「抽籤」，站內的抽籤篩選與賽事卡標示已同步更新。',
   'The general entries of 26 races are all allocated by ballot (including the Tokyo, Xiamen, London, Berlin and New York city marathons), but this was not previously shown — some were listed under other entry methods. We have corrected the entry method of these 26 races to "ballot" against each organiser\'s official announcement, and the site\'s ballot filter and race-card badges have been updated to match.'],
  ['2026 年 12 月 16 日 — 別府大分每日馬拉松：抽籤結果公布日期更正', '16 December 2026 — Beppu-Oita Mainichi Marathon: ballot results date corrected'],
  ['別府大分每日馬拉松 2027 早前將組別 4 抽籤結果公布日期寫成 10 月 16 日。按大會官方網站，大會於 10 月 19 日通知抽籤結果，我們已更正為 2026 年 10 月 19 日。',
   'The Beppu-Oita Mainichi Marathon 2027 listed the Category 4 ballot results date as 16 October. Under the official event website, the organiser notified the ballot results on 19 October; corrected to 19 October 2026.'],
  ['2026 年 12 月 16 日 — 高雄馬拉松：報名開始日期更正', '16 December 2026 — Kaohsiung Marathon: entry opening date corrected'],
  ['富邦人壽高雄馬拉松 2027 早前將報名開始日期寫成 9 月 28 日。按大會官方章程，報名分兩階段，第一階段（早鳥價）於 9 月 21 日開始，9 月 28 日是第二階段（一般價）的開始日期，我們已更正為 2026 年 9 月 21 日。',
   'The Fubon Life Kaohsiung Marathon 2027 listed the entry opening date as 28 September. Under the official regulations, entry ran in two stages: stage 1 (early bird) opened on 21 September, and 28 September was the start of stage 2 (general price). Corrected to 21 September 2026.'],
];
module.exports = { build: buildTrust, html: buildTrust('zh') };
