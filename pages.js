// ALLEZ pages — one route, one intent (2026-12-13 restructure).
// Every page shares shell.js (CSS + client script + site bar + footer);
// each route below carries only the sections that serve its own job.
const shell = require('./shell');
const fs = require('fs');
const path = require('path');
// Region entries on the home page are built from the data itself: a
// region chip only appears if races actually carry that region code.
const REGION_ZH = { hong_kong: '香港', macau: '澳門', taiwan: '台灣', japan: '日本', korea: '南韓', singapore: '新加坡', thailand: '泰國', vietnam: '越南', malaysia: '馬來西亞', china: '中國內地', uk: '英國', usa: '美國', canada: '加拿大', australia: '澳洲', new_zealand: '紐西蘭', germany: '德國', france: '法國', italy: '意大利', spain: '西班牙', netherlands: '荷蘭', switzerland: '瑞士', uae: '阿聯酋', india: '印度', philippines: '菲律賓', indonesia: '印尼', kazakhstan: '哈薩克', mexico: '墨西哥', panama: '巴拿馬', brazil: '巴西', chile: '智利', argentina: '阿根廷', peru: '秘魯', ecuador: '厄瓜多爾', ireland: '愛爾蘭', portugal: '葡萄牙', denmark: '丹麥', sweden: '瑞典', norway: '挪威', finland: '芬蘭', iceland: '冰島', austria: '奧地利', czechia: '捷克', poland: '波蘭', latvia: '拉脫維亞', croatia: '克羅地亞', slovenia: '斯洛文尼亞', romania: '羅馬尼亞', greece: '希臘', turkey: '土耳其', andorra: '安道爾', south_africa: '南非', oman: '阿曼', qatar: '卡塔爾', other: '其他' };
// The public catalogue only lists these sports (see VISIBLE_SPORTS in
// server.js); hub chips and finder options are built from the same set so
// a destination/month with no public race never appears as an option.
const VIS_SPORTS = { running: 1, athletics: 1, triathlon: 1 };
let HUB_REGION_CHIPS = '';
try {
  const _data = JSON.parse(fs.readFileSync(path.join(__dirname, 'races.json'), 'utf8'));
  const _counts = {};
  _data.races.forEach(function (r) { if (r.region && VIS_SPORTS[r.sport]) _counts[r.region] = (_counts[r.region] || 0) + 1; });
  const _order = Object.keys(_counts).sort(function (a, b) {
    if (a === 'hong_kong') return -1; if (b === 'hong_kong') return 1;
    return _counts[b] - _counts[a];
  }).slice(0, 8);
  HUB_REGION_CHIPS = _order.map(function (code) {
    return '<a class="chip" href="/races?region=' + code + '">' + (REGION_ZH[code] || code) + '</a>';
  }).join('') + '<a class="chip" href="/races">全部地區 →</a>';
} catch (e) { HUB_REGION_CHIPS = ''; }
const REGION_EN = { hong_kong: 'Hong Kong', macau: 'Macau', taiwan: 'Taiwan', japan: 'Japan', korea: 'South Korea', singapore: 'Singapore', thailand: 'Thailand', vietnam: 'Vietnam', malaysia: 'Malaysia', china: 'Mainland China', uk: 'United Kingdom', usa: 'United States', canada: 'Canada', australia: 'Australia', new_zealand: 'New Zealand', germany: 'Germany', france: 'France', italy: 'Italy', spain: 'Spain', netherlands: 'Netherlands', switzerland: 'Switzerland', uae: 'UAE', india: 'India', philippines: 'Philippines', indonesia: 'Indonesia', kazakhstan: 'Kazakhstan', mexico: 'Mexico', panama: 'Panama', brazil: 'Brazil', chile: 'Chile', argentina: 'Argentina', peru: 'Peru', ecuador: 'Ecuador', ireland: 'Ireland', portugal: 'Portugal', denmark: 'Denmark', sweden: 'Sweden', norway: 'Norway', finland: 'Finland', iceland: 'Iceland', austria: 'Austria', czechia: 'Czechia', poland: 'Poland', latvia: 'Latvia', croatia: 'Croatia', slovenia: 'Slovenia', romania: 'Romania', greece: 'Greece', turkey: 'Turkey', andorra: 'Andorra', south_africa: 'South Africa', oman: 'Oman', qatar: 'Qatar', other: 'Other' };
let HUB_REGION_CHIPS_EN = '';
try {
  const _d2 = JSON.parse(fs.readFileSync(path.join(__dirname, 'races.json'), 'utf8'));
  const _c2 = {};
  _d2.races.forEach(function (r) { if (r.region && VIS_SPORTS[r.sport]) _c2[r.region] = (_c2[r.region] || 0) + 1; });
  const _o2 = Object.keys(_c2).sort(function (a, b) {
    if (a === 'hong_kong') return -1; if (b === 'hong_kong') return 1;
    return _c2[b] - _c2[a];
  }).slice(0, 8);
  HUB_REGION_CHIPS_EN = _o2.map(function (code) {
    return '<a class="chip" href="/races?region=' + code + '">' + (REGION_EN[code] || code) + '</a>';
  }).join('') + '<a class="chip" href="/races">All regions →</a>';
} catch (e) { HUB_REGION_CHIPS_EN = ''; }
// Home hero (2026-12-18 layout overhaul): compact by design — wordmark
// line, ONE line of value copy, the search box and three shortcut chips.
// The doors moved into the 幫我選 band (HUB_MATCH below); the old
// statsline and browse-all button were merged away (their destinations
// stay one tap away via the nav and each section's 全部 link).
const HERO = `<header class="hero">
  <div class="wrap hero-in">
    <div class="hero-top">
      <div>
        <div class="wordmark fd">ALLEZ<span class="dot">.</span></div>
        <div class="subtitle">跑步・田徑・越野・三鐵</div>
      </div>
    </div>
    <h1 class="hero-line">為在香港與海外參賽的市民跑手，整理各場賽事的報名、抽籤與截止日期。</h1>
    <form class="hero-search" action="/races" method="get" role="search" style="margin-top:16px;display:flex;gap:8px;max-width:640px">
      <input type="search" name="q" placeholder="搜尋賽事、城市、主辦" aria-label="搜尋賽事" style="flex:1;min-width:0">
      <button type="submit" class="btn btn-red">搜尋</button>
    </form>
    <div class="hero-chips" style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">
      <a class="chip" href="/races?region=hong_kong&amp;status=open" style="text-decoration:none">香港・仲報得</a>
      <a class="chip" href="/deadlines" style="text-decoration:none">即將截止</a>
      <a class="chip" href="/deadlines#sec-openings" style="text-decoration:none">即將開報</a>
    </div>
  </div>
</header>`;
const SEC_MINE = `  <section class="sec" id="sec-mine" style="display:none">
    <div class="sec-head"><h2>我的比賽</h2><span class="line"></span></div>
    <p class="sec-sub">已報名賽事自動倒數；完賽後回來留後感。</p>
    <div class="mine-panel" id="mine-body"></div>
  </section>`;
const SEC_FIRST = `  <section class="sec" id="sec-first">
    <div class="sec-head"><h2>第一次比賽</h2><span class="line"></span></div>
    <p class="sec-sub">沒有難懂的用字。</p>
    <div class="first-panel">
      <h3 style="margin-top:18px">第一次參賽是怎樣的？</h3>
      <ol class="first-steps">
        <li><strong>報名：</strong>去官方頁面填資料、付款，收好確認電郵。不懂報名？賽事卡的「報名」有逐步說明。</li>
        <li><strong>賽前幾天：</strong>主辦單位會通知你到何處領取號碼布（扣在衣服上的那一塊）。前一晚收拾好衣物鞋履，早點休息。</li>
        <li><strong>比賽早上：</strong>早點到，先寄袋、熱身，再去起點等開跑。</li>
        <li><strong>跑的時候：</strong>按自己的節奏，累了就走一會，沒有人會取笑你。沿途有水站。走到終點也有完賽牌。</li>
        <li><strong>完賽之後：</strong>領完賽牌，回來留下後感，幫下一個新手。</li>
      </ol>
      <h3 style="margin-top:18px">三條問題，選第一場</h3>
      <div class="bq" data-bq="walk">
        <div class="bq-q">你現在能走 30 分鐘嗎？</div>
        <div class="chips"><button type="button" class="chip" data-bqv="yes">可以</button><button type="button" class="chip" data-bqv="no">未能</button></div>
      </div>
      <div class="bq" data-bq="when">
        <div class="bq-q">你想何時試第一場？</div>
        <div class="chips"><button type="button" class="chip" data-bqv="soon">一個月內</button><button type="button" class="chip" data-bqv="later">兩三個月後</button><button type="button" class="chip" data-bqv="any">未定，先看看</button></div>
      </div>
      <div class="bq" data-bq="who">
        <div class="bq-q">你想獨自參加，還是與人同行？</div>
        <div class="chips"><button type="button" class="chip" data-bqv="solo">自己</button><button type="button" class="chip" data-bqv="friends">與朋友一起</button><button type="button" class="chip" data-bqv="family">與家人一起</button></div>
      </div>
      <p class="bq-note" id="bq-note"></p>
      <h3 style="margin-top:18px">適合新手試的比賽</h3>
      <div class="first-list" id="first-list"><p style="color:var(--dim);font-size:13.5px">載入中…</p></div>
    </div>
  </section>`;
const TOOLBAR = `  <div class="toolbar" id="toolbar">
    <div class="tb-row1">
      <span class="tb-title"><span class="bar"></span>篩選</span>
      <span class="tb-count" id="tb-count"></span>
      <label class="tb-sortwrap">排序：<select id="tb-sortsel" aria-label="排序"><option value="deadline">最快截止</option><option value="date">最早比賽</option><option value="fee">費用最低</option></select></label>
      <button id="tb-toggle" aria-expanded="false"><span id="tb-toggle-label">展開</span><span id="tb-chev">▾</span><span class="tb-badge" id="tb-badge"></span></button>
      <span class="view-toggle"><button class="vbtn on" id="mode-curated">精選</button><button class="vbtn" id="mode-all">全部賽事</button><button class="vbtn on" id="view-card">卡片</button><button class="vbtn" id="view-compact">緊湊</button></span>
      <button class="tb-clear" id="tb-clear">✕ 清除篩選</button>
    </div>
    <div id="filter-body">
    <div class="searchrow"><input id="f-search" type="search" placeholder="賽事名、地點、主辦" autocomplete="off"></div>
    <div class="chips" id="chips-quick">
      <span class="tb-label">熱門</span>
      <button class="chip" data-quick="trail">越野</button>
      <button class="chip" data-quick="relay">接力</button>
    </div>
    <div class="chips" id="chips"></div>
    <div class="chips" id="chips-dist">
      <span class="tb-label">距離</span>
      <button class="chip" data-dist="full">全馬</button>
      <button class="chip" data-dist="half">半馬</button>
      <button class="chip" data-dist="10k">10K</button>
      <button class="chip" data-dist="short">短途・歡樂跑</button>
      <button class="chip" data-dist="ultra">超馬・越野</button>
    </div>
    <div class="chips" id="chips-budget">
      <span class="tb-label">預算</span>
      <button class="chip on" data-budget="">不限</button>
      <button class="chip" data-budget="500">HK$500 內</button>
      <button class="chip" data-budget="1000">HK$1,000 內</button>
      <button class="chip" data-budget="2000">HK$2,000 內</button>
      <button class="chip" data-budget="5000">HK$5,000 內</button>
    </div>
    <div class="chips" id="chips-status">
      <span class="tb-label">報名</span>
      <button class="chip on" data-status="">全部</button>
      <button class="chip" data-status="open">報名中</button>
      <button class="chip" data-status="tbc">尚未開報・待核實</button>
      <button class="chip" data-status="closed">已截止</button>
      <button class="toggle on" id="tg-hideclosed">隱藏已完結賽事</button>
    </div>
    <div style="margin-top:10px"><button type="button" class="btn btn-line" id="more-filters-btn" aria-expanded="false">更多篩選 ▾</button></div>
    <div id="more-filters" style="display:none">
    <div class="toggles">
      <button class="toggle" id="tg-leisure">只看休閒跑</button>
    </div>
    <div class="tb-selects">
      <select id="f-region"><option value="">全部地區</option></select>
      <select id="f-type"><option value="">全部類型</option><option value="track">田徑場</option><option value="road">路跑</option><option value="trail">越野跑</option><option value="other">其他</option></select>
      <select id="f-month"><option value="">全部月份</option></select>
      <select id="f-method"><option value="">全部方式</option><option value="lottery">抽籤</option><option value="fcfs">先到先得</option></select>
    </div>
    </div>
    </div>
  </div>`;
const SEC_RACES = `  <section class="sec" id="sec-races">
    <div class="sec-head"><h2 id="races-title">今季精選</h2><span class="line"></span></div>
    <p class="sec-sub" id="races-sub">精選準則：資料齊全（費用、截止日期、地點、報名方法）而且仍可報名；香港賽事須獲認可，有套票的海外賽事亦入選。</p>
    <div class="grid" id="grid"></div>
    <div class="empty" id="grid-empty" style="display:none">沒有符合的賽事，試試放寬條件或清除篩選。</div>
    <div class="more"><button class="btn btn-line" id="more-btn" style="display:none;padding:11px 22px">顯示更多</button></div>
  </section>`;
const SEC_COUNTDOWN = `  <section class="sec" id="sec-countdown">
    <div class="sec-head"><h2>截止倒數</h2><span class="line"></span></div>
    <p class="sec-sub" id="cd-sub">本頁只看報名：開報、抽籤與報名截止，最緊急排前面；確實時間只在官方有公布時一併列出，官方只公布日期的，只列日期。時間以主辦單位公布的時區列出，括號內為香港時間；只公布日期的賽事不列時間。日期為主辦單位當地日期。</p>
    <p class="p-note" style="margin-top:6px">想查比賽日？請看<a href="/calendar" style="color:var(--accent);font-weight:700">賽事日曆</a>。</p>
    <div class="chips" id="cd-filters" style="margin-bottom:10px"><button type="button" class="chip" data-cdf="hk">只睇香港</button><button type="button" class="chip" data-cdf="road">只睇路跑</button></div>
    <div class="cd-list" id="cd-list"></div>
    <div style="margin-top:14px"><a class="btn btn-ink" href="/api/deadlines.ics" download="allez-deadlines.ics" style="text-decoration:none">訂閱截止日曆（全部賽事）</a><p class="p-note" style="margin-top:8px">下載 .ics 加入行事曆，每場截止前約一星期及前一日提醒；登記時如已不足一星期，會盡快補寄較早的一封。</p><p class="p-note" style="margin-top:8px">未開報數到開報日、抽籤中數到抽籤截止、接受報名數到報名截止。日期為主辦單位當地日期；時間只列官方公布了的，官方只公布日期的賽事不會估時間。</p></div>
  </section>`;
const SEC_OPENINGS = `  <section class="sec" id="sec-openings">
    <div class="sec-head"><h2>即將開報</h2><span class="line"></span></div>
    <p class="sec-sub">只列已核實開報日期的賽事，按開報日期排列；未公布開報日期的賽事不在此列，可到<a href="/races" style="color:var(--accent);font-weight:700">賽事頁</a>查看全部賽事。</p>
    <div class="cd-list" id="openings-list"><p style="color:var(--dim);font-size:13.5px">載入中…</p></div>
  </section>`;
const SEC_AI = `  <section class="sec" id="sec-ai">
    <div class="sec-head"><h2>幫我選</h2><span class="line"></span></div>
    <p class="sec-sub">按資格與預算，篩選你能參加的賽事。</p>
    <div class="panel" id="ai-default" style="margin-bottom:14px">
      <p style="font-size:14.5px"><strong>未填資料也可看</strong> — 接下來幾場香港賽事，按日子排列。</p>
      <div class="first-list" id="def-list"><p style="color:var(--dim);font-size:13.5px">載入中…</p></div>
    </div>
    <div class="panel" id="profile-panel" style="margin-bottom:14px">
      <div id="p-view" style="display:none">
        <div class="p-summary" id="p-summary"></div>
        <div class="p-actions">
          <button class="btn btn-red" id="p-rerun">重新選擇</button>
          <button class="btn btn-line" id="p-edit">修改資料</button>
          <button class="btn btn-line" id="p-clear">清除資料</button>
        </div>
        <p class="p-note">未登入時，資料只存在你的裝置；登入後會同步到你的帳戶，方便在其他裝置使用。我們不會出售你的資料。</p>
      </div>
      <div id="p-form-wrap">
        <p style="font-size:14.5px"><strong>建立你的個人檔案</strong> — 填幾項基本資料；已記錄，下次不用再填。</p>
        <p class="p-note" style="margin:6px 0 14px">不用開戶口、不用留電郵。未登入時，資料只存在你的裝置；登入後會同步到你的帳戶。我們不會出售你的資料。</p>
        <div class="fgrid">
          <div class="fitem"><label>想玩的運動</label><select id="p-sport"><option value="any">不限</option></select></div>
          <div class="fitem"><label>預算（報名費上限）</label><input id="p-budget" placeholder="例如：HK$500 以內"><div class="note">不填當不限；只推介預算內的賽事。</div></div>
        </div>
        <div class="fitem" style="margin-top:10px"><label>你的經驗</label>
          <div class="exp-toggle">
            <button type="button" class="chip on" id="p-exp-pb">我有 PB／成績</button>
            <button type="button" class="chip" id="p-exp-new">未跑過／不知道</button>
          </div>
          <input id="p-level" placeholder="例如：10K 55 分鐘／半馬 2 小時／游水初學">
          <select id="p-goalexp" style="display:none">
            <option value="想完成我第一場比賽">想完成我第一場比賽</option>
            <option value="平時有做其他運動，想試試參加比賽">平時有做其他運動，想試試參加比賽</option>
            <option value="完全新手，想由短途輕鬆開始">完全新手，想由短途輕鬆開始</option>
            <option value="不是為比賽，想保持運動習慣，順便玩玩">不是為比賽，想保持運動習慣，順便玩玩</option>
          </select>
          <div class="note">沒有 PB？選「未跑過／不知道」即可。</div>
        </div>
        <button type="button" class="p-more-toggle" id="p-more-toggle">多填幾項，推介更準（可跳過）▾</button>
        <div id="p-more" style="display:none">
          <div class="fgrid" style="margin-top:10px">
            <div class="fitem"><label>地區偏好（選填）</label><select id="p-region"><option value="any">不限</option></select></div>
            <div class="fitem"><label>年齡（選填）</label><input id="p-age" type="number" min="3" max="100" placeholder="例如：28"></div>
            <div class="fitem"><label>性別（選填）</label><select id="p-gender"><option value="">不便透露</option><option value="female">女</option><option value="male">男</option></select></div>
            <div class="fitem"><label>想參加的月份（選填）</label><input id="p-months" placeholder="例如：2027 年 1 至 3 月"></div>
            <div class="fitem"><label>目標賽事（選填）</label><input id="p-target" placeholder="例如：渣打馬拉松 2027"></div>
          </div>
          <div class="fitem" style="margin-top:10px"><label>需要教練／跑班？（選填）</label>
            <div class="chips" style="margin-top:4px"><button type="button" class="chip" id="p-coach-yes">需要</button><button type="button" class="chip" id="p-coach-no">不需要</button></div>
            <div id="p-coach-fields" style="display:none;margin-top:8px">
              <div class="fgrid">
                <div class="fitem"><label>哪一區方便？</label><input id="p-coach-area" placeholder="例如：港島東／沙田／觀塘"></div>
                <div class="fitem"><label>目標是什麼？</label><input id="p-coach-goal" placeholder="例如：完成第一個半馬／10K 入 50 分"></div>
              </div>
            </div>
            <div class="note">未登入時只存在你的裝置；登入後會同步到你的帳戶。</div>
          </div>
        </div>
        <div style="margin-top:14px"><button class="btn btn-red" id="p-btn">幫我選</button></div>
      </div>
      <div class="answer" id="p-answer"></div>
      <div id="p-share"></div>
    </div>
    <div class="panel">
      <div class="tabs">
        <button class="tab on" data-tab="chat">問賽事</button>
        <button class="tab" data-tab="compare">比較賽事</button>
        <button class="tab" data-tab="checklist">賽前清單</button>
      </div>

      <div id="tab-chat">
        <p style="color:var(--dim);font-size:13.5px;margin-bottom:10px">例如：「我想 3 月去日本跑半馬」</p>
        <textarea id="chat-q" placeholder="我想…"></textarea>
        <div style="margin-top:10px"><button class="btn btn-red" id="chat-btn">提問</button></div>
        <div class="answer" id="chat-answer"></div>
      </div>

      <div id="tab-compare" style="display:none">
        <div class="fgrid">
          <div class="fitem"><label>賽事 A</label><input id="cmp-q-a" type="text" placeholder="輸入名稱搜尋賽事" autocomplete="off"><div class="cmp-picks" id="cmp-picks-a"></div></div>
          <div class="fitem"><label>賽事 B</label><input id="cmp-q-b" type="text" placeholder="輸入名稱搜尋賽事" autocomplete="off"><div class="cmp-picks" id="cmp-picks-b"></div></div>
        </div>
        <div id="cmp-out" style="margin-top:12px"></div>
      </div>

      <div id="tab-checklist" style="display:none">
        <div class="fitem"><label>選一場賽事</label><select id="chk-sel"></select></div>
        <div style="margin-top:12px"><button class="btn btn-ink" id="chk-btn">建立賽前清單</button></div>
        <div class="answer" id="chk-answer"></div>
      </div>
    </div>
  </section>`;
const SEC_HOW = `  <section class="sec" id="sec-how">
    <div class="sec-head"><h2>如何報名？</h2><span class="line"></span></div>
    <p class="sec-sub">最常見的幾種報名方式。</p>
    <div class="howgrid">
      <div class="howcard"><h3><span class="n fd">A</span>官網先到先得</h3><p>最常見。去主辦單位官網開帳戶、選組別、填資料、信用卡付款。熱門賽事開賣數分鐘即告額滿，請於開賣前先開設帳戶並登入。</p></div>
      <div class="howcard"><h3><span class="n fd">B</span>抽籤制</h3><p>大城市馬拉松多數要抽籤：在申請期內遞交申請，中籤後才在限期內付款確認。未中籤可留意官方候補、慈善名額或認可旅行社套餐。</p></div>
      <div class="howcard"><h3><span class="n fd">C</span>達標／資格制</h3><p>部分賽事要達標時間、總會註冊或會員資格才能報名。報名前核對清楚自己的年齡組別與達標要求，資料不齊會被取消資格。</p></div>
      <div class="howcard"><h3><span class="n fd">D</span>總會／屬會賽事</h3><p>田徑、三鐵等總會賽事，很多要經屬會或學校報名，個人未必能直接報名。請先查看賽事卡的報名方法，或向你所屬屬會查詢。</p></div>
      <div class="howcard"><h3><span class="n fd">E</span>康文署活動</h3><p>地區分齡比賽與康文署活動多數經康文署網站或分區辦事處報名，費用低、門檻低，適合新手。</p></div>
      <div class="howcard"><h3><span class="n fd">F</span>海外賽事</h3><p>日本賽事常用 RUNNET 等平台，部分有國際跑手專用頁面；歐美賽事多數官網直報。付款後保存確認電郵，領號碼布通常要出示護照。</p></div>
    </div>
  </section>`;
function secRankings(lang) {
  return `  <section class="sec" id="sec-rankings">
    <div class="sec-head"><h2>達標計數機</h2><span class="line"></span></div>
    <p class="sec-sub">輸入你的成績，計算與各場達標線差多少。</p>
    <div class="chips rk-index" style="margin-top:0;margin-bottom:14px"><button type="button" class="chip rk-tab on" data-rktab="pred">${lang === 'en' ? '1 · Predictor' : '1 · 成績預測'}</button><button type="button" class="chip rk-tab" data-rktab="hyrox">2 · HYROX</button><button type="button" class="chip rk-tab" data-rktab="calc">${lang === 'en' ? '3 · Gap check (Top 100 · SCHKM)' : '3 · 差多少（百傑・渣馬）'}</button><button type="button" class="chip rk-tab" data-rktab="qual">${lang === 'en' ? '4 · Overseas qualifying gap' : '4 · 海外大賽達標差距'}</button><button type="button" class="chip rk-tab" data-rktab="boards">${lang === 'en' ? '5 · Leaderboards' : '5 · 榜單'}</button></div>
    ` + '<div class="rkpane" data-rkpane="pred">' + shell.predPanel(lang) + '</div>'
    + '<div class="rkpane" data-rkpane="hyrox" style="display:none">' + shell.hyroxPanel(lang) + '</div>'
    + '<div class="rkpane" data-rkpane="calc" style="display:none">' + shell.calcPanel(lang) + '</div>'
    + '<div class="rkpane" data-rkpane="qual" style="display:none">' + shell.qualPanel(lang) + '</div>'
    + '<div class="rkpane" data-rkpane="boards" style="display:none">' + `
    <div class="chips" id="rk-sports" style="margin-top:0"></div>
    <div id="rk-body" style="margin-top:14px"><p style="color:var(--dim);font-size:13.5px">載入中…</p></div></div>
  </section>`;
}
const SEC_RANKINGS = secRankings('zh');
const HUB_SCHKM = `  <section class="sec">
    <div class="sec-head"><h2>焦點專頁</h2><span class="line"></span></div>
    <a class="rk-linkcard" href="/schkm" style="border-color:var(--accent)">
      <span class="t">渣打香港馬拉松 2027 專頁</span><br>
      <span style="color:var(--dim);font-size:13.5px">2027 年 1 月 17 日比賽 — 挑戰組達標差多少、參賽後感、下屆提醒。</span><br>
      <span class="go">入專頁 →</span>
    </a>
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
    <a class="rk-linkcard" href="/packages">
      <span class="t">海外賽事套票</span><br>
      <span style="color:var(--dim);font-size:13.5px">參賽名額＋酒店 — 悉尼、大邱、名古屋等海外賽事。</span><br>
      <span class="go">套票 →</span>
    </a>
    <a class="rk-linkcard" href="/running-class">
      <span class="t">Sportiverse 跑步訓練班</span> <span class="badge b-tbc" style="vertical-align:2px">合作</span><br>
      <span style="color:var(--dim);font-size:13.5px">2027 新一期 — 為海外馬拉松做好準備，全期 12 堂，由 Sportiverse 提供。</span><br>
      <span class="go">課程與報名 →</span>
    </a>
  </section>
`;
const HUB_PACKAGES = `  <section class="sec" id="sec-hub-packages">
    <a class="rk-linkcard" href="/packages" style="background:var(--brand-tint);border-color:var(--accent);margin-bottom:0">
      <span class="t">海外賽事套票</span><br>
      <span style="color:var(--dim);font-size:13.5px">參賽名額＋酒店 — 由持牌旅行社 Holication 提供，悉尼、黃金海岸、大邱、名古屋等賽事。</span><br>
      <span class="go">套票 →</span>
    </a>
  </section>
`;
const HUB_RACES = `  <section class="sec" id="sec-hub-races">
    <div class="sec-head"><h2>精選賽事</h2><span class="line"></span><a class="btn btn-line" href="/races" style="text-decoration:none">全部 →</a></div>
    <div class="grid" id="hub-grid"><p style="color:var(--dim);font-size:13.5px">載入中…</p></div>
  </section>
`;
// 幫我選 band (2026-12-18): ONE full-width band carrying the match CTA,
// the 問賽事 entry and the three audience doors (moved out of the hero;
// data-door attributes and door_* counters unchanged).
const HUB_MATCH = `  <section class="sec" id="sec-hub-match">
    <div class="hub-band">
      <div class="hub-band-head">
        <div>
          <h2>幫我選</h2>
          <p class="hub-band-sub">按資格與預算，篩選你能參加的賽事。</p>
        </div>
        <div class="hub-band-cta">
          <a class="btn btn-red" href="/match" style="text-decoration:none">幫我選 →</a>
          <a class="btn btn-ghostw" href="/match" style="text-decoration:none">問賽事</a>
        </div>
      </div>
      <div class="doors">
        <a class="door" href="/beginner" data-door="first"><div class="dt">第一次比賽？</div><div class="ds">新手指南，一步一步來。</div><span class="go">由這裡開始 →</span></a>
        <a class="door" href="/races" data-door="regular"><div class="dt">已在跑步</div><div class="ds">精選賽事，點按即選。</div><span class="go">精選賽事 →</span></a>
        <a class="door" href="/races?dist=full" data-door="overseas"><div class="dt">想跑海外馬</div><div class="ds">熱門海外賽事的抽籤、開報與截止日期。</div><span class="go">海外賽事 →</span></a>
      </div>
    </div>
  </section>
`;
// 新手入門 band (2026-12-18): one row into /beginner plus up to three
// beginner race mini-cards from the same verified filter /beginner uses
// (renderHubBeginner in shell.js; deduped against the modules above).
const HUB_FIRST = `  <section class="sec" id="sec-hub-first">
    <div class="sec-head"><h2>新手入門</h2><span class="line"></span><a class="btn btn-line" href="/beginner" style="text-decoration:none">新手指南 →</a></div>
    <div class="first-list" id="hub-first-list"><p style="color:var(--dim);font-size:13.5px">載入中…</p></div>
  </section>
`;
// 旅程與工具 (2026-12-18): two tiles only — packages and the standards
// calculators. The old 焦點專頁 link cards survive as one quiet link
// line under the tiles (packages is a tile here; the running class is
// also in the nav's More sheet).
const HUB_TOOLS = `  <section class="sec" id="sec-hub-tools">
    <div class="sec-head"><h2>旅程與工具</h2><span class="line"></span></div>
    <div class="hub-two">
      <a class="rk-linkcard" href="/packages" style="margin-bottom:0">
        <span class="t">海外賽事套票</span><br>
        <span style="color:var(--dim);font-size:13.5px">參賽名額＋酒店 — 由持牌旅行社 Holication 提供，悉尼、黃金海岸、大邱、名古屋等賽事。</span><br>
        <span class="go">套票 →</span>
      </a>
      <a class="rk-linkcard" href="/rankings" style="margin-bottom:0">
        <span class="t">達標計數機</span><br>
        <span style="color:var(--dim);font-size:13.5px">輸入你的成績，計算與各場達標線差多少。</span><br>
        <span class="go">計數機 →</span>
      </a>
    </div>
    <p class="hub-sublinks">焦點專頁：<a href="/schkm">渣打香港馬拉松 2027 專頁</a>・<a href="/hakone">箱根駅伝 2027 形勢</a>・<a href="/taipei">台北馬拉松 2026 形勢</a>・<a href="/running-class">Sportiverse 跑步訓練班</a></p>
  </section>
`;
const HUB_CD = `  <section class="sec" id="sec-hub-cd">
    <div class="sec-head"><h2>即將截止</h2><span class="line"></span><a class="btn btn-line" href="/deadlines" style="text-decoration:none">全部 →</a></div>
    <div class="cd-list hub-cd" id="hub-cd-list"></div>
  </section>
`;
const HUB_KEY = `  <section class="sec" id="sec-hub-key">
    <div class="sec-head"><h2>重點海外賽事</h2><span class="line"></span><a class="btn btn-line" href="/races?mode=all" style="text-decoration:none">全部 →</a></div>
    <p class="sec-sub">香港跑手最常參加的海外馬拉松 — 抽籤、開報與截止日期一覽；已核實的賽事會在卡上標示核實日期。</p>
    <div class="cd-list" id="hub-key-list"><p style="color:var(--dim);font-size:13.5px">載入中…</p></div>
  </section>
`;
// 有套票的賽事 (wave 20, Lau 18 Dec): the full live-package shelf as
// its own home section, between the overseas module and the closing
// strip. Filled client-side by renderHubPkg in shell.js from the same
// hasPkg signal the badges use — sold-out packages never appear.
const HUB_PKG = `  <section class="sec" id="sec-hub-pkg">
    <div class="sec-head"><h2>套票賽事</h2><span class="line"></span><a class="btn btn-line" href="/packages" style="text-decoration:none">全部套票 →</a></div>
    <p class="sec-sub">參賽名額＋酒店套票，由持牌旅行社 Holication 提供；供應與條款以套票頁為準。</p>
    <div class="grid" id="hub-pkg-grid"><p style="color:var(--dim);font-size:13.5px">載入中…</p></div>
  </section>
`;
// Finder option lists are built from the data itself: months and
// destinations that overseas races actually run in.
let FIND_MONTHS = '', FIND_REGIONS = '', FIND_MONTHS_EN = '', FIND_REGIONS_EN = '';
try {
  const _fd = JSON.parse(fs.readFileSync(path.join(__dirname, 'races.json'), 'utf8'));
  const _fm = {}, _fr = {};
  _fd.races.forEach(function (r) {
    if (!VIS_SPORTS[r.sport]) return;
    if (r.region) _fr[r.region] = (_fr[r.region] || 0) + 1;
    if (!r.startDate || r.region === 'hong_kong') return;
    _fm[r.startDate.slice(0, 7)] = 1;
  });
  const _fmk = Object.keys(_fm).filter(function (m) { return m >= '2026-12'; }).sort().slice(0, 14);
  FIND_MONTHS = _fmk.map(function (m) { const p = m.split('-'); return '<option value="' + m + '">' + p[0] + ' 年 ' + Number(p[1]) + ' 月</option>'; }).join('');
  FIND_MONTHS_EN = _fmk.map(function (m) { const p = m.split('-'); const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return '<option value="' + m + '">' + MON[Number(p[1]) - 1] + ' ' + p[0] + '</option>'; }).join('');
  const _frk = Object.keys(_fr).sort(function (a, b) { return _fr[b] - _fr[a]; });
  FIND_REGIONS = _frk.map(function (c) { return '<option value="' + c + '">' + (REGION_ZH[c] || c) + '</option>'; }).join('');
  FIND_REGIONS_EN = _frk.map(function (c) { return '<option value="' + c + '">' + (REGION_EN[c] || c) + '</option>'; }).join('');
} catch (e) { FIND_MONTHS = ''; FIND_REGIONS = ''; FIND_MONTHS_EN = ''; FIND_REGIONS_EN = ''; }
function hubFind(lang) {
  const en = lang === 'en';
  return `  <section class="sec" id="sec-hub-find">
    <div class="sec-head"><h2>海外賽事</h2><span class="line"></span></div>
    <p class="sec-sub">按月份、目的地與距離篩選。</p>
    <div class="panel" style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">
      <div class="fitem" style="flex:1 1 140px;margin:0"><label>月份</label><select id="finder-month"><option value="">不限月份</option>${en ? FIND_MONTHS_EN : FIND_MONTHS}</select></div>
      <div class="fitem" style="flex:1 1 140px;margin:0"><label>目的地</label><select id="finder-region"><option value="">不限目的地</option>${en ? FIND_REGIONS_EN : FIND_REGIONS}</select></div>
      <div class="fitem" style="flex:1 1 140px;margin:0"><label>距離</label><select id="finder-dist"><option value="">不限距離</option><option value="full">全馬</option><option value="half">半馬</option><option value="10k">10K</option><option value="short">短途・歡樂跑</option><option value="ultra">超馬・越野</option></select></div>
      <button class="btn btn-red" id="finder-go" type="button">搜尋</button>
    </div>
  </section>
`;
}
const HUB_FIND = hubFind('zh');
const HUB_TOP100 = `  <section class="sec" id="sec-hub-top100">
    <p class="p-note">香港長跑百傑榜由馮顯峰義務整理，本站只提供連結：<a href="https://hktop100.run" target="_blank" rel="noopener" style="color:var(--accent);font-weight:700">hktop100.run ↗</a></p>
  </section>
`;
const HUB_TILES = `  <section class="sec" id="sec-hub-tiles">
    <div class="sec-head"><h2>按類型</h2><span class="line"></span><a class="btn btn-line" href="/races" style="text-decoration:none">全部 →</a></div>
    <div class="tiles">
      <a class="tile" href="/races?dist=full"><span class="tt">全馬</span><span class="ts">42.195K</span></a>
      <a class="tile" href="/races?dist=half"><span class="tt">半馬</span><span class="ts">21.0975K</span></a>
      <a class="tile" href="/races?dist=10k"><span class="tt">10K</span><span class="ts">短途入門</span></a>
      <a class="tile" href="/races?type=trail"><span class="tt">越野</span><span class="ts">山賽・超馬</span></a>
      <a class="tile" href="/races?q=接力"><span class="tt">接力</span><span class="ts">隊際賽事</span></a>
      <a class="tile" href="/beginner"><span class="tt">新手</span><span class="ts">第一次比賽</span></a>
    </div>
  </section>
`;
const HUB_LEAGUES = `  <section class="sec" id="sec-hub-leagues">
    <div class="sec-head"><h2>球類聯賽</h2><span class="line"></span><a class="btn btn-line" href="/leagues" style="text-decoration:none">全部 →</a></div>
    <p class="sec-sub">籃球、足球、手球聯賽的報名截止、費用與報名方法。</p>
    <div class="tiles">
      <a class="tile" href="/leagues?sport=basketball"><span class="tt">籃球</span><span class="ts">聯賽報名</span></a>
      <a class="tile" href="/leagues?sport=football"><span class="tt">足球</span><span class="ts">11 人・五人</span></a>
      <a class="tile" href="/leagues?sport=handball"><span class="tt">手球</span><span class="ts">聯賽・公開賽</span></a>
    </div>
  </section>
`;
function hubRegions(lang) {
  return `  <section class="sec" id="sec-hub-regions">
    <div class="sec-head"><h2>按地區</h2><span class="line"></span><a class="btn btn-line" href="/races" style="text-decoration:none">全部 →</a></div>
    <div class="chips" style="margin-top:2px">${lang === 'en' ? HUB_REGION_CHIPS_EN : HUB_REGION_CHIPS}</div>
  </section>
`;
}
const HUB_REGIONS = hubRegions('zh');
const CAL_SEC = `  <section class="sec" id="sec-calendar">
    <div class="sec-head"><h2>賽事日曆</h2><span class="line"></span></div>
    <p class="sec-sub">比賽日與關鍵日期同在一曆：邊日比賽、邊日截止、開報、公布結果與繳費，一目了然。日期為主辦單位當地日期；有確實時間的，賽事頁列出主辦時區時間及香港時間。</p>
    <p class="p-note" style="margin-top:6px">想查開報、抽籤與報名截止日期？請看<a href="/deadlines" style="color:var(--accent);font-weight:700">截止倒數</a>。</p>
    <div class="chips" id="cal-sports" style="margin-top:2px"></div>
    <p style="font-size:13.5px;color:var(--dim);margin-top:10px" id="cal-invite"></p>
    <div class="cal-head"><h3 id="cal-title"></h3><div class="cal-nav"><button type="button" class="btn btn-line" id="cal-prev">‹ 上月</button><button type="button" class="btn btn-line" id="cal-next">下月 ›</button></div></div>
    <div class="cal-legendrow"><span class="cal-mk"><i class="cal-dot dl"></i>截止</span><span class="cal-mk"><i class="cal-dot op"></i>開報</span><span class="cal-mk"><i class="cal-dot rs"></i>公布結果</span><span class="cal-mk"><i class="cal-dot py"></i>繳費</span><span class="cal-mk"><i class="cal-dot rc"></i>比賽日</span><span class="cal-sep"></span><span class="cal-mk">實心＝已報名</span><span class="cal-mk">框＝想報</span><span class="cal-mk">黃框＝適合你</span></div>
    <div class="cal-grid" id="cal-grid"></div>
    <div id="cal-day" style="margin-top:16px"></div>
  </section>
`;

const SEC_PBGAP = `  <section class="sec" id="sec-pbgap">
    <div class="sec-head"><h2>你差多少</h2><span class="line"></span></div>
    <p class="sec-sub">用你記錄的 PB，對照百傑門檻與渣馬挑戰組達標線。</p>
    <div class="mine-panel" id="pbgap-body"></div>
  </section>`;

const SEC_MY_ACCOUNT = `  <section class="sec" id="sec-my-account">
    <div class="sec-head"><h2>帳戶</h2><span class="line"></span></div>
    <p class="sec-sub">登入、個人檔案與跨裝置同步，統一在帳戶頁管理。</p>
    <div><a class="btn btn-line" href="/account" style="text-decoration:none">前往帳戶頁 →</a></div>
  </section>`;

// ---------- Phase 1 English: display-string substitutions over the
// Chinese section HTML. Option VALUES in the profile form stay Chinese
// (they are stored and sent as data); only visible labels change.
const PAGES_EN_SUBS = [
  // deadlines page now carries the openings section (wave 2)
  ["<h2>即將開報</h2>", "<h2>Opening soon</h2>"],
  ["只列已核實開報日期的賽事，按開報日期排列；未公布開報日期的賽事不在此列，可到<a href=\"/races\" style=\"color:var(--accent);font-weight:700\">賽事頁</a>查看全部賽事。",
   "Only races with a verified opening date, in opening-date order; races whose opening date is not yet announced are not listed here — see all races on the <a href=\"/races\" style=\"color:var(--accent);font-weight:700\">races page</a>."],
  [">即將開報的賽事 →</a>", ">Opening soon →</a>"],
  ["<label>賽事 A</label>", "<label>Race A</label>"],
  ["<label>賽事 B</label>", "<label>Race B</label>"],
  ["輸入名稱搜尋賽事", "Type a race name to search"],
  // hero
  ["跑步・田徑・越野・三鐵", "Running · Athletics · Trail · Triathlon"],
  ["為在香港與海外參賽的市民跑手，整理各場賽事的報名、抽籤與截止日期。", "Entry, ballot and deadline information for everyday runners racing in Hong Kong and overseas."],
  ["瀏覽全部賽事 →", "Browse all races →"],
  ["搜尋賽事、城市、主辦", "Search races, cities, organisers"],
  ["aria-label=\"搜尋賽事\"", "aria-label=\"Search races\""],
  [">搜尋</button>", ">Search</button>"],
  ["香港・仲報得", "Hong Kong · still open"],
  ["即將截止", "Closing soon"],
  ["即將開報", "Opening soon"],
  ["只睇香港", "Hong Kong only"],
  ["只睇路跑", "Road races only"],
  ["香港・台灣・日本及海外賽事", "Races in Hong Kong, Taiwan, Japan and beyond"],
  ["報名、抽籤與截止日期 — 逐項核實", "Entry, ballot and deadline details — checked item by item"],
  ["排序：<select id=\"tb-sortsel\" aria-label=\"排序\">", "Sort: <select id=\"tb-sortsel\" aria-label=\"Sort\">"],
  ["<option value=\"deadline\">最快截止</option>", "<option value=\"deadline\">Earliest deadline</option>"],
  ["<option value=\"date\">最早比賽</option>", "<option value=\"date\">Earliest race day</option>"],
  ["<option value=\"fee\">費用最低</option>", "<option value=\"fee\">Lowest fee</option>"],
  [">更多篩選 ▾</button>", ">More filters ▾</button>"],
  ["<div class=\"lab\">賽事</div>", "<div class=\"lab\">Races</div>"],
  ["<div class=\"lab\">地區</div>", "<div class=\"lab\">Regions</div>"],
  ["<div class=\"lab\">運動</div>", "<div class=\"lab\">Sports</div>"],
  ["<div class=\"dt\">第一次比賽？</div>", "<div class=\"dt\">First race?</div>"],
  ["新手指南，一步一步來。", "New to racing? Start with the beginner guide."],
  ["由這裡開始 →", "Start here →"],
  ["<div class=\"dt\">已在跑步</div>", "<div class=\"dt\">Already running</div>"],
  ["精選賽事，點按即選。", "Curated races — tap to pick."],
  ["精選賽事 →", "Featured races →"],
  ["<div class=\"dt\">想跑海外馬</div>", "<div class=\"dt\">Race overseas</div>"],
  ["熱門海外賽事的抽籤、開報與截止日期。", "Ballots, opening dates and deadlines for top overseas races."],
  ["海外賽事 →", "Overseas races →"],
  ["<h2>重點海外賽事</h2>", "<h2>Key overseas races</h2>"],
  ["香港跑手最常參加的海外馬拉松 — 抽籤、開報與截止日期一覽；已核實的賽事會在卡上標示核實日期。", "The overseas marathons Hong Kong runners enter most — ballot, opening and deadline dates at a glance; verified races show their last-verified date on the card."],
  ["<h2>海外賽事</h2>", "<h2>Overseas races</h2>"],
  ["按月份、目的地與距離篩選。", "Filter by month, destination and distance."],
  ["<label>月份</label>", "<label>Month</label>"],
  ["<label>目的地</label>", "<label>Destination</label>"],
  ["<label>距離</label>", "<label>Distance</label>"],
  ["不限月份", "Any month"],
  ["不限目的地", "Any destination"],
  ["不限距離", "Any distance"],
  ["<option value=\"full\">全馬</option>", "<option value=\"full\">Marathon</option>"],
  ["<option value=\"half\">半馬</option>", "<option value=\"half\">Half marathon</option>"],
  ["<option value=\"short\">短途・歡樂跑</option>", "<option value=\"short\">Short · fun run</option>"],
  ["<option value=\"ultra\">超馬・越野</option>", "<option value=\"ultra\">Ultra · trail</option>"],
  [">搜尋</button>", ">Search</button>"],
  ["香港長跑百傑榜由馮顯峰義務整理，本站只提供連結：", "Hong Kong's all-time Top 100 rankings are compiled voluntarily by Fung Hin-fung; this site only links to them: "],
  ["各場達標線，點按即可計算。", "Qualifying standards — work out your gap."],
  ["去達標計數機 →", "Open the standards calculator →"],
  [">賽事日曆</a>", ">Race calendar</a>"],
  [">截止倒數</a>", ">Deadline countdown</a>"],
  [">幫我選</a>", ">Race Finder</a>"],
  ["<a href=\"/rankings\">達標計數機</a>", "<a href=\"/rankings\">Standards Calculator</a>"],
  // my races strip
  ["<h2>我的比賽</h2>", "<h2>My races</h2>"],
  ["已報名賽事自動倒數；完賽後回來留後感。", "Automatic countdowns for races you entered; come back after race day to leave a review."],
  // first race / beginner
  ["<h2>第一次比賽</h2>", "<h2>Your first race</h2>"],
  ["沒有難懂的用字。", "In plain language."],
  [">第一次參賽是怎樣的？</h3>", ">What happens at your first race?</h3>"],
  ["<li><strong>報名：</strong>去官方頁面填資料、付款，收好確認電郵。不懂報名？賽事卡的「報名」有逐步說明。</li>",
   "<li><strong>Enter:</strong> fill in your details and pay on the official page, and keep the confirmation email. Not sure how? The \"Enter\" button on every race card shows the steps.</li>"],
  ["<li><strong>賽前幾天：</strong>主辦單位會通知你到何處領取號碼布（扣在衣服上的那一塊）。前一晚收拾好衣物鞋履，早點休息。</li>",
   "<li><strong>A few days before:</strong> the organiser will tell you where to collect your bib (the number you pin to your top). Pack your kit the night before and sleep early.</li>"],
  ["<li><strong>比賽早上：</strong>早點到，先寄袋、熱身，再去起點等開跑。</li>",
   "<li><strong>Race morning:</strong> arrive early — drop your bag, warm up, then head to the start.</li>"],
  ["<li><strong>跑的時候：</strong>按自己的節奏，累了就走一會，沒有人會取笑你。沿途有水站。走到終點也有完賽牌。</li>",
   "<li><strong>During the race:</strong> run your own pace — walk when you need to, nobody will mind. There are water stations on course, and walking to the finish still earns a finisher medal.</li>"],
  ["<li><strong>完賽之後：</strong>領完賽牌，回來留下後感，幫下一個新手。</li>",
   "<li><strong>After the finish:</strong> collect your medal, then come back and leave a review for the next beginner.</li>"],
  [">三條問題，選第一場</h3>", ">Three questions — pick your first race</h3>"],
  ["你現在能走 30 分鐘嗎？", "Can you walk for 30 minutes right now?"],
  [">可以</button>", ">Yes</button>"],
  [">未能</button>", ">Not yet</button>"],
  ["你想何時試第一場？", "When do you want to try your first race?"],
  [">一個月內</button>", ">Within a month</button>"],
  [">兩三個月後</button>", ">In two or three months</button>"],
  [">未定，先看看</button>", ">Not sure yet</button>"],
  ["你想獨自參加，還是與人同行？", "On your own, or with company?"],
  [">自己</button>", ">On my own</button>"],
  [">與朋友一起</button>", ">With friends</button>"],
  [">與家人一起</button>", ">With family</button>"],
  [">適合新手試的比賽</h3>", ">Races suited to first-timers</h3>"],
  // toolbar
  ["<span class=\"bar\"></span>篩選</span>", "<span class=\"bar\"></span>Filters</span>"],
  ["<span id=\"tb-toggle-label\">展開</span>", "<span id=\"tb-toggle-label\">Expand</span>"],
  ["✕ 清除篩選", "✕ Clear filters"],
  ["<span class=\"tb-label\">排序</span>", "<span class=\"tb-label\">Sort</span>"],
  [">最快截止</button>", ">Earliest deadline</button>"],
  ["placeholder=\"賽事名、地點、主辦\"", "placeholder=\"Race name, venue, organiser\""],
  ["<span class=\"tb-label\">熱門</span>", "<span class=\"tb-label\">Popular</span>"],
  [">半馬</button>", ">Half marathon</button>"],
  [">全馬</button>", ">Marathon</button>"],
  [">越野</button>", ">Trail</button>"],
  [">接力</button>", ">Relay</button>"],
  ["<span class=\"tb-label\">距離</span>", "<span class=\"tb-label\">Distance</span>"],
  [">短途・歡樂跑</button>", ">Short · Fun run</button>"],
  [">超馬・越野</button>", ">Ultra · Trail</button>"],
  ["<span class=\"tb-label\">預算</span>", "<span class=\"tb-label\">Budget</span>"],
  [">不限</button>", ">Any</button>"],
  [">HK$500 內</button>", ">Within HK$500</button>"],
  [">HK$1,000 內</button>", ">Within HK$1,000</button>"],
  [">HK$2,000 內</button>", ">Within HK$2,000</button>"],
  [">HK$5,000 內</button>", ">Within HK$5,000</button>"],
  ["<span class=\"tb-label\">報名</span>", "<span class=\"tb-label\">Entry status</span>"],
  [">全部</button>", ">All</button>"],
  [">報名中</button>", ">Entries open</button>"],
  [">尚未開報・待核實</button>", ">Not yet open · Unverified</button>"],
  [">已截止</button>", ">Closed</button>"],
  [">隱藏已完結賽事</button>", ">Hide finished races</button>"],
  [">只看休閒跑</button>", ">Leisure runs only</button>"],
  ["<option value=\"\">全部地區</option>", "<option value=\"\">All regions</option>"],
  ["<option value=\"\">全部類型</option>", "<option value=\"\">All types</option>"],
  ["<option value=\"road\">路跑</option>", "<option value=\"road\">Road</option>"],
  ["<option value=\"trail\">越野跑</option>", "<option value=\"trail\">Trail</option>"],
  ["<option value=\"other\">其他</option>", "<option value=\"other\">Other</option>"],
  ["<option value=\"\">全部月份</option>", "<option value=\"\">All months</option>"],
  ["<option value=\"\">全部方式</option>", "<option value=\"\">All entry types</option>"],
  ["<option value=\"lottery\">抽籤</option>", "<option value=\"lottery\">Ballot</option>"],
  ["<option value=\"fcfs\">先到先得</option>", "<option value=\"fcfs\">First come, first served</option>"],
  // races section
  ["<h2 id=\"races-title\">今季精選</h2>", "<h2 id=\"races-title\">This season's picks</h2>"],
  ["精選準則：資料齊全（費用、截止日期、地點、報名方法）而且仍可報名；香港賽事須獲認可，有套票的海外賽事亦入選。", "How picks are chosen: complete details (fee, deadline, venue, entry method) with entries still open; Hong Kong races must also carry recognised backing, and overseas races with a travel package are included."],
  [">精選</button>", ">Featured</button>"],
  [">全部賽事</button>", ">All races</button>"],
  [">卡片</button>", ">Cards</button>"],
  [">緊湊</button>", ">Compact</button>"],
  ["沒有符合的賽事，試試放寬條件或清除篩選。", "No races match — loosen the filters or clear them."],
  [">顯示更多</button>", ">Show more</button>"],
  // countdown section
  ["<h2>截止倒數</h2>", "<h2>Deadline countdown</h2>"],
  ["<h2>開報週表</h2>", "<h2>Entry openings</h2>"],
  ["即將開報的賽事，按開報日期排列。只列已核實開報日期的賽事；未公布開報日期的賽事不在此列，可到", "Races opening soon, sorted by opening date. Only races with a verified opening date are listed; races without an announced opening date are not shown — see "],
  [">賽事頁</a>查看全部賽事，或看", ">the race list</a> for every race, or the "],
  ["想查比賽日？請看", "Looking for race days? See the "],
  ["想查開報、抽籤與報名截止日期？請看", "Looking for opening, ballot and entry-deadline dates? See the "],
  ["</a>。", "</a>."],
  ["本頁只看報名：開報、抽籤與報名截止，最緊急排前面；確實時間只在官方有公布時一併列出，官方只公布日期的，只列日期。時間以主辦單位公布的時區列出，括號內為香港時間；只公布日期的賽事不列時間。日期為主辦單位當地日期。", "Entry only: opening, ballot and entry-deadline dates, most urgent first. An exact time is shown only where the organiser publishes one; where only a date is published, only the date is shown. Times are shown in the organiser's published time zone, with Hong Kong time in brackets; races with a published date only show no time. Dates are the organiser's local dates."],
  ["未開報數到開報日、抽籤中數到抽籤截止、接受報名數到報名截止。日期為主辦單位當地日期；時間只列官方公布了的，官方只公布日期的賽事不會估時間。", "Unopened races count to their opening day, ballots to the ballot close, open races to their entry deadline. Dates are the organiser's local date; a time is shown only where the organiser has published one — no time is estimated where only a date is published."],
  ["訂閱截止日曆（全部賽事）</a>", "Subscribe to the deadline calendar (all races)</a>"],
  ["下載 .ics 加入行事曆，每場截止前約一星期及前一日提醒；登記時如已不足一星期，會盡快補寄較早的一封。", "Add the .ics file to your calendar — every deadline gets a reminder about a week before and 1 day before; sign up inside the last week and the earlier reminder follows as soon as possible."],
  // race finder (SEC_AI)
  ["<h2>幫我選</h2>", "<h2>Race Finder</h2>"],
  ["按資格與預算，篩選你能參加的賽事。", "Filtered by eligibility and budget — races you can enter."],
  ["<strong>未填資料也可看</strong> — 接下來幾場香港賽事，按日子排列。", "<strong>No details needed</strong> — the next Hong Kong races, soonest first."],
  [">重新選擇</button>", ">Pick again</button>"],
  [">修改資料</button>", ">Edit details</button>"],
  [">清除資料</button>", ">Clear data</button>"],
  ["未登入時，資料只存在你的裝置；登入後會同步到你的帳戶，方便在其他裝置使用。我們不會出售你的資料。", "Signed out, your details stay on this device only; once you log in they sync to your account for use on other devices. We never sell your data."],
  ["<strong>建立你的個人檔案</strong> — 填幾項基本資料；已記錄，下次不用再填。", "<strong>Build your profile</strong> — a few basics; saved here, so next time there is nothing to fill in."],
  ["不用開戶口、不用留電郵。未登入時，資料只存在你的裝置；登入後會同步到你的帳戶。我們不會出售你的資料。", "No account, no email needed. Signed out, your details stay on this device only; once you log in they sync to your account. We never sell your data."],
  ["<label>想玩的運動</label>", "<label>Sport</label>"],
  ["<option value=\"any\">不限</option>", "<option value=\"any\">Any</option>"],
  ["<label>預算（報名費上限）</label>", "<label>Budget (entry fee cap)</label>"],
  ["placeholder=\"例如：HK$500 以內\"", "placeholder=\"e.g. up to HK$500\""],
  ["<div class=\"note\">不填當不限；只推介預算內的賽事。</div>", "<div class=\"note\">Leave blank for no cap; we only suggest races within budget.</div>"],
  ["<label>你的經驗</label>", "<label>Your experience</label>"],
  [">我有 PB／成績</button>", ">I have a PB / results</button>"],
  [">未跑過／不知道</button>", ">Never raced / not sure</button>"],
  ["placeholder=\"例如：10K 55 分鐘／半馬 2 小時／游水初學\"", "placeholder=\"e.g. 10K in 55 min / half marathon 2 hrs / beginner swimmer\""],
  ["<option value=\"想完成我第一場比賽\">想完成我第一場比賽</option>", "<option value=\"想完成我第一場比賽\">Finish my first race</option>"],
  ["<option value=\"平時有做其他運動，想試試參加比賽\">平時有做其他運動，想試試參加比賽</option>", "<option value=\"平時有做其他運動，想試試參加比賽\">I do other sports and want to try racing</option>"],
  ["<option value=\"完全新手，想由短途輕鬆開始\">完全新手，想由短途輕鬆開始</option>", "<option value=\"完全新手，想由短途輕鬆開始\">Complete beginner — start short and easy</option>"],
  ["<option value=\"不是為比賽，想保持運動習慣，順便玩玩\">不是為比賽，想保持運動習慣，順便玩玩</option>", "<option value=\"不是為比賽，想保持運動習慣，順便玩玩\">Not racing-focused — keep active and have fun</option>"],
  ["<div class=\"note\">沒有 PB？選「未跑過／不知道」即可。</div>", "<div class=\"note\">No PB? Choose \"Never raced / not sure\".</div>"],
  ["多填幾項，推介更準（可跳過）▾", "Add more for better matches (optional) ▾"],
  ["<label>地區偏好（選填）</label>", "<label>Region preference (optional)</label>"],
  ["<label>目標賽事（選填）</label>", "<label>Target race (optional)</label>"],
  ["placeholder=\"例如：渣打馬拉松 2027\"", "placeholder=\"e.g. Standard Chartered Hong Kong Marathon 2027\""],
  ["<label>鞋碼（選填）</label>", "<label>Shoe size (optional)</label>"],
  ["placeholder=\"例如：US 9／UK 8／27cm\"", "placeholder=\"e.g. US 9 / UK 8 / 27cm\""],
  ["<label>飲食／恢復習慣（選填）</label>", "<label>Diet / recovery habits (optional)</label>"],
  ["placeholder=\"例如：食齋／賽後鍾意拉筋按摩\"", "placeholder=\"e.g. vegetarian / stretching and massage after races\""],
  ["<label>需要教練／跑班？（選填）</label>", "<label>Need a coach / running class? (optional)</label>"],
  [">需要</button>", ">Yes</button>"],
  [">不需要</button>", ">No thanks</button>"],
  ["<label>哪一區方便？</label>", "<label>Which area suits you?</label>"],
  ["placeholder=\"例如：港島東／沙田／觀塘\"", "placeholder=\"e.g. Hong Kong Island East / Sha Tin / Kwun Tong\""],
  ["<label>目標是什麼？</label>", "<label>What is your goal?</label>"],
  ["placeholder=\"例如：完成第一個半馬／10K 入 50 分\"", "placeholder=\"e.g. finish my first half marathon / 10K under 50 min\""],
  ["未登入時只存在你的裝置；登入後會同步到你的帳戶。", "Signed out, stored only on this device; once you log in, synced to your account."],
  [">幫我選</button>", ">Pick for me</button>"],
  [">個人篩選</button>", ">Race Finder</button>"],
  [">幫我選</a>", ">Race Finder</a>"],
  [">問賽事</button>", ">Ask about races</button>"],
  [">比較賽事</button>", ">Compare races</button>"],
  [">賽前清單</button>", ">Pre-race checklist</button>"],
  ["<label>年齡</label>", "<label>Age</label>"],
  ["placeholder=\"例如：28\"", "placeholder=\"e.g. 28\""],
  ["<label>性別</label>", "<label>Gender</label>"],
  ["<option value=\"male\">男</option>", "<option value=\"male\">Men</option>"],
  ["<option value=\"female\">女</option>", "<option value=\"female\">Women</option>"],
  ["<label>地區</label>", "<label>Region</label>"],
  ["<label>PB／水平</label>", "<label>PB / level</label>"],
  ["placeholder=\"例如：10K 55 分鐘／游水初學\"", "placeholder=\"e.g. 10K in 55 min / beginner swimmer\""],
  ["<label>目標</label>", "<label>Goal</label>"],
  ["placeholder=\"例如：第一次跑全馬，想 sub 4\"", "placeholder=\"e.g. first marathon, aiming for sub-4\""],
  ["<div class=\"note\">只推介預算內的賽事。</div>", "<div class=\"note\">Only races within budget.</div>"],
  ["<label>想參加的月份</label>", "<label>Months you want to race</label>"],
  ["placeholder=\"例如：2027 年 1 至 3 月\"", "placeholder=\"e.g. Jan to Mar 2027\""],
  [">幫我篩選</button>", ">Filter for me</button>"],
  ["資料只記在這部裝置；不想保留，可在上面個人檔案清除。", "Details are kept only on this device; clear them any time in the profile above."],
  ["例如：「我想 3 月去日本跑半馬」", "For example: \"I want to run a half marathon in Japan in March\""],
  ["placeholder=\"我想…\"", "placeholder=\"I want to…\""],
  [">提問</button>", ">Ask</button>"],
  ["<label>賽事 A</label>", "<label>Race A</label>"],
  ["<label>賽事 B</label>", "<label>Race B</label>"],
  [">比較這兩場</button>", ">Compare these two</button>"],
  ["<label>選一場賽事</label>", "<label>Pick a race</label>"],
  [">建立賽前清單</button>", ">Build my checklist</button>"],
  // how to enter (beginner page)
  ["<h2>如何報名？</h2>", "<h2>How does entry work?</h2>"],
  ["最常見的幾種報名方式。", "The most common entry methods."],
  ["官網先到先得</h3>", "First come, first served (official site)</h3>"],
  ["<p>最常見。去主辦單位官網開帳戶、選組別、填資料、信用卡付款。熱門賽事開賣數分鐘即告額滿，請於開賣前先開設帳戶並登入。</p>",
   "<p>The most common route. Create an account on the organiser's site, pick your category, fill in your details and pay by card. Popular races can sell out in minutes — register and sign in before entries open.</p>"],
  ["抽籤制</h3>", "Ballot</h3>"],
  ["<p>大城市馬拉松多數要抽籤：在申請期內遞交申請，中籤後才在限期內付款確認。未中籤可留意官方候補、慈善名額或認可旅行社套餐。</p>",
   "<p>Big-city marathons usually run a ballot: apply during the entry window, and pay within the deadline if you are drawn. Missed out? Watch for official waitlists, charity places or authorised travel packages.</p>"],
  ["達標／資格制</h3>", "Qualifying standards</h3>"],
  ["<p>部分賽事要達標時間、總會註冊或會員資格才能報名。報名前核對清楚自己的年齡組別與達標要求，資料不齊會被取消資格。</p>",
   "<p>Some races require a qualifying time, federation registration or club membership. Check your age-group standard before entering — incomplete proof means disqualification.</p>"],
  ["總會／屬會賽事</h3>", "Federation / club races</h3>"],
  ["<p>田徑、三鐵等總會賽事，很多要經屬會或學校報名，個人未必能直接報名。請先查看賽事卡的報名方法，或向你所屬屬會查詢。</p>",
   "<p>Track and triathlon federation races often require entry through a club or school — individuals may not be able to enter directly. Check the entry method on the race card, or ask your club.</p>"],
  ["康文署活動</h3>", "LCSD events</h3>"],
  ["<p>地區分齡比賽與康文署活動多數經康文署網站或分區辦事處報名，費用低、門檻低，適合新手。</p>",
   "<p>District age-group competitions and LCSD activities are usually entered via the LCSD website or district offices — low fees, low barriers, good for a first race.</p>"],
  ["海外賽事</h3>", "Overseas races</h3>"],
  ["<p>日本賽事常用 RUNNET 等平台，部分有國際跑手專用頁面；歐美賽事多數官網直報。付款後保存確認電郵，領號碼布通常要出示護照。</p>",
   "<p>Japanese races often use platforms like RUNNET, some with dedicated pages for international runners; US and European races are usually entered on the official site. Keep the confirmation email — collecting your bib usually requires your passport.</p>"],
  // rankings head
  ["<h2>達標計數機</h2>", "<h2>Standards Calculator</h2>"],
  ["輸入你的成績，計算與各場達標線差多少。", "Enter your result to see the gap to each standard."],
  // hub sections
  ["<h2>焦點專頁</h2>", "<h2>Featured pages</h2>"],
  ["渣打香港馬拉松 2027 專頁", "Standard Chartered Hong Kong Marathon 2027"],
  ["2027 年 1 月 17 日比賽 — 挑戰組達標差多少、參賽後感、下屆提醒。", "Race day 17 January 2027 — Challenge Group gap calculator, runner reviews, next-edition reminders."],
  ["入專頁 →", "Open the page →"],
  ["箱根駅伝 2027 形勢", "Hakone Ekiden 2027 — form guide"],
  ["2027 年 1 月 2–3 日 — 21 隊戰力表、全名單成績。", "2–3 January 2027 — team strength table and full entry lists with PBs."],
  ["形勢 →", "Form guide →"],
  ["台北馬拉松 2026 形勢", "Taipei Marathon 2026 — form guide"],
  ["2026 年 12 月 20 日 — 精英陣容、賽會紀錄、賽道看點。", "20 December 2026 — elite field, course records, course guide."],
  ["<span class=\"t\">海外賽事套票</span>", "<span class=\"t\">Overseas race packages</span>"],
  ["參賽名額＋酒店 — 由持牌旅行社 Holication 提供，悉尼、黃金海岸、大邱、名古屋等賽事。", "Race entry + hotel — provided by Holication, a licensed travel agency. Sydney, Gold Coast, Daegu, Nagoya and more."],
  ["參賽名額＋酒店 — 悉尼、大邱、名古屋等海外賽事。", "Race entry + hotel — Sydney, Daegu, Nagoya and more."],
  // wave 20: this full-anchor pair must precede the 套票 → substring
  // pair below, or the anchor renders as 全部Packages.
  [">全部套票 →</a>", ">All packages →</a>"],
  ["套票 →", "Packages →"],
  ["<span class=\"t\">Sportiverse 跑步訓練班</span>", "<span class=\"t\">Sportiverse running class</span>"],
  ["style=\"vertical-align:2px\">合作</span>", "style=\"vertical-align:2px\">Partner</span>"],
  ["2027 新一期 — 為海外馬拉松做好準備，全期 12 堂，由 Sportiverse 提供。", "New 2027 term — get ready for an overseas marathon over 12 sessions, provided by Sportiverse."],
  ["課程與報名 →", "Class & sign up →"],
  ["<h2>今季精選</h2>", "<h2>This season's picks</h2>"],
  // home overhaul blocks (2026-12-18)
  ["<h2>精選賽事</h2>", "<h2>Featured races</h2>"],
  ["<h2>套票賽事</h2>", "<h2>Races with travel packages</h2>"],
  ["參賽名額＋酒店套票，由持牌旅行社 Holication 提供；供應與條款以套票頁為準。", "Entry + hotel packages from licensed travel agency Holication; availability and terms as shown on the packages page."],
  ["<h2>新手入門</h2>", "<h2>New to racing</h2>"],
  [">新手指南 →</a>", ">Beginner guide →</a>"],
  ["<h2>旅程與工具</h2>", "<h2>Travel & tools</h2>"],
  [">幫我選 →</a>", ">Race Finder →</a>"],
  [">問賽事</a>", ">Ask about races</a>"],
  ["<span class=\"t\">達標計數機</span>", "<span class=\"t\">Standards Calculator</span>"],
  ["計數機 →", "Calculator →"],
  ["焦點專頁：<a href=\"/schkm\">", "Featured pages: <a href=\"/schkm\">"],
  ["<a href=\"/running-class\">Sportiverse 跑步訓練班</a>", "<a href=\"/running-class\">Sportiverse running class</a>"],
  ["・<a href=\"/column\">專欄</a>", "・<a href=\"/column\">Column</a>"],
  [">全部 →</a>", ">All →</a>"],
  ["<h2>即將截止</h2>", "<h2>Closing soon</h2>"],
  ["<h2>按類型</h2>", "<h2>By type</h2>"],
  ["<span class=\"tt\">全馬</span>", "<span class=\"tt\">Marathon</span>"],
  ["<span class=\"tt\">半馬</span>", "<span class=\"tt\">Half marathon</span>"],
  ["<span class=\"ts\">短途入門</span>", "<span class=\"ts\">Short-distance starter</span>"],
  ["<span class=\"tt\">越野</span><span class=\"ts\">山賽・超馬</span>", "<span class=\"tt\">Trail</span><span class=\"ts\">Trail races · Ultras</span>"],
  ["<span class=\"tt\">接力</span><span class=\"ts\">隊際賽事</span>", "<span class=\"tt\">Relay</span><span class=\"ts\">Team events</span>"],
  ["<span class=\"tt\">新手</span><span class=\"ts\">第一次比賽</span>", "<span class=\"tt\">Beginners</span><span class=\"ts\">Your first race</span>"],
  ["<h2>按地區</h2>", "<h2>By region</h2>"],
  // leagues hub section
  ["<h2>球類聯賽</h2>", "<h2>Team-sport leagues</h2>"],
  ["籃球、足球、手球聯賽的報名截止、費用與報名方法。", "Entry deadlines, fees and how to enter for basketball, football and handball leagues."],
  ["<span class=\"tt\">籃球</span><span class=\"ts\">聯賽報名</span>", "<span class=\"tt\">Basketball</span><span class=\"ts\">League entries</span>"],
  ["<span class=\"tt\">足球</span><span class=\"ts\">11 人・五人</span>", "<span class=\"tt\">Football</span><span class=\"ts\">11-a-side · Futsal</span>"],
  ["<span class=\"tt\">手球</span><span class=\"ts\">聯賽・公開賽</span>", "<span class=\"tt\">Handball</span><span class=\"ts\">Leagues · Opens</span>"],
  // calendar
  ["<h2>賽事日曆</h2>", "<h2>Race calendar</h2>"],
  ["比賽日與關鍵日期同在一曆：邊日比賽、邊日截止、開報、公布結果與繳費，一目了然。日期為主辦單位當地日期；有確實時間的，賽事頁列出主辦時區時間及香港時間。", "Race days and key dates on one calendar: race day, deadlines, openings, results and payment dates at a glance. Dates are the organiser's local dates; where an exact time is published, the race page shows it in the organiser's time zone and in Hong Kong time."],
  [">‹ 上月</button>", ">‹ Prev</button>"],
  [">下月 ›</button>", ">Next ›</button>"],
  ["<span class=\"cal-mk\">實心＝已報名</span>", "<span class=\"cal-mk\">Filled = entered</span>"],
  ["<span class=\"cal-mk\">框＝想報</span>", "<span class=\"cal-mk\">Outline = want to enter</span>"],
  ["<span class=\"cal-mk\">黃框＝適合你</span>", "<span class=\"cal-mk\">Yellow outline = suits you</span>"],
  ["<span class=\"cal-mk\"><i class=\"cal-dot dl\"></i>截止</span><span class=\"cal-mk\"><i class=\"cal-dot op\"></i>開報</span><span class=\"cal-mk\"><i class=\"cal-dot rs\"></i>公布結果</span><span class=\"cal-mk\"><i class=\"cal-dot py\"></i>繳費</span><span class=\"cal-mk\"><i class=\"cal-dot rc\"></i>比賽日</span>", "<span class=\"cal-mk\"><i class=\"cal-dot dl\"></i>Deadline</span><span class=\"cal-mk\"><i class=\"cal-dot op\"></i>Entries open</span><span class=\"cal-mk\"><i class=\"cal-dot rs\"></i>Results announced</span><span class=\"cal-mk\"><i class=\"cal-dot py\"></i>Payment due</span><span class=\"cal-mk\"><i class=\"cal-dot rc\"></i>Race day</span>"],
  // match CTA + PB gap
  ["你的賽事日曆 →", "Your race calendar →"],
  ["<h2>你差多少</h2>", "<h2>Your gap</h2>"],
  ["用你記錄的 PB，對照百傑門檻與渣馬挑戰組達標線。", "Your saved PB against the Top 100 thresholds and the SCHKM Challenge Group standards."],
  ["<h2>帳戶</h2>", "<h2>Account</h2>"],
  ["登入、個人檔案與跨裝置同步，統一在帳戶頁管理。", "Sign-in, your profile and cross-device sync are all managed on the account page."],
  [">前往帳戶頁 →</a>", ">Go to the account page →</a>"],
  // repairs / functional links
  ["不用開戶口、不用留電郵。", "No account, no email needed. "],
  ["href=\"/races?q=接力\"", "href=\"/races?q=relay\""],
  // shared
  ["載入中…", "Loading…"],
  ["<label>年齡（選填）</label>", "<label>Age (optional)</label>"],
  ["<label>性別（選填）</label>", "<label>Gender (optional)</label>"],
  ["<option value=\"\">不便透露</option>", "<option value=\"\">Prefer not to say</option>"],
  ["<label>想參加的月份（選填）</label>", "<label>Months you want to race (optional)</label>"],

];
const PAGES_EN_REGEX = [
  [/<option value="track">[^<]*<\/option>/, '<option value="track">Track</option>']
];
function T(s, lang) {
  if (lang !== 'en' || !s) return s;
  let out = s;
  for (const p of PAGES_EN_SUBS) out = out.split(p[0]).join(p[1]);
  for (const r of PAGES_EN_REGEX) out = out.replace(r[0], r[1]);
  return out;
}

const TITLES = {
  hub: ['ALLEZ — 全世界比賽日曆', 'ALLEZ — Race calendar for the world'],
  races: ['ALLEZ — 賽事', 'ALLEZ — Races'],
  beginner: ['ALLEZ — 第一次比賽', 'ALLEZ — Your first race'],
  match: ['ALLEZ — 幫我選', 'ALLEZ — Race Finder'],
  deadlines: ['ALLEZ — 截止倒數', 'ALLEZ — Deadline countdown'],
  openings: ['ALLEZ — 開報週表', 'ALLEZ — Entry openings'],
  rankings: ['ALLEZ — 達標計數機', 'ALLEZ — Standards Calculator'],
  my: ['ALLEZ — 我的清單', 'ALLEZ — My List'],
  calendar: ['ALLEZ — 賽事日曆', 'ALLEZ — Race calendar']
};

// Per-page canonical path + unique meta descriptions (exposure build,
// 2026-12-20): list pages previously shared the generic site description
// and carried no canonical at all. Reader-facing copy only; [zh, en].
const PAGE_META = {
  hub: { path: '/', desc: ['全世界比賽，一站盡覽：賽事日期、報名截止、抽籤與報名方法，連參賽後感。', 'Races worldwide in one place: race dates, entry deadlines, ballots, how to enter and runner reviews.'] },
  races: { path: '/races', desc: ['瀏覽全球路跑、越野跑與鐵人三項賽事：比賽日期、報名狀態、費用與截止時間，可按地區、距離與報名方式篩選。', 'Browse road, trail and triathlon races worldwide: dates, entry status, fees and deadlines, filterable by region, distance and entry method.'] },
  beginner: { path: '/beginner', desc: ['第一次比賽如何選擇：按距離與經驗推介適合新手的賽事，附報名方法與參賽準備。', 'Your first race: beginner-friendly races by distance and experience, with entry methods and preparation basics.'] },
  match: { path: '/match', desc: ['按地區、距離、月份與預算，即時配對仍然接受報名的賽事。', 'Instant race matches by region, distance, month and budget, from races still open for entry.'] },
  deadlines: { path: '/deadlines', desc: ['賽事截止倒數：報名、抽籤與付款期限按日倒數，並列當地時間與香港時間。', 'Race deadline countdown: entry, ballot and payment deadlines counted down by day, with local and Hong Kong times side by side.'] },
  rankings: { path: '/rankings', desc: ['達標計算：以你的成績對照各項賽事的達標標準，並預測不同距離的完賽時間。', 'Standards calculator: compare your times with qualifying standards and predicted finish times across distances.'] },
  calendar: { path: '/calendar', desc: ['賽事日曆：以月曆查看全球比賽日與報名截止日期，一眼掌握全年賽期。', 'Race calendar: race days and entry deadlines across the year in one monthly view.'] }
};
const _cache = {};
// Agent-readability layer (2026-12-19): WebSite + Organization JSON-LD
// on the home page. Only facts the site itself states (name, canonical
// base, the served brand image) — no invented fields.
const HUB_JSONLD = JSON.stringify([
  { '@context': 'https://schema.org', '@type': 'WebSite', name: 'ALLEZ', url: 'https://allez.hk/', inLanguage: ['zh-Hant', 'en'] },
  { '@context': 'https://schema.org', '@type': 'Organization', name: 'ALLEZ', url: 'https://allez.hk/', logo: 'https://allez.hk/og.png' }
]).replace(/</g, '\\u003c');
function build(name, lang) {
  lang = (lang === 'en' || lang === 'zh-cn' || lang === 'ko' || lang === 'ja') ? lang : 'zh';
  const ck = name + ':' + lang;
  if (_cache[ck]) return _cache[ck];
  let out;
  // Home = 9 blocks (2026-12-18 overhaul): hero / personal strip /
  // key overseas / closing soon / 幫我選 band / featured grid /
  // beginner band / travel & tools / footer (+百傑 line above it).
  // Removed from home: SEC_MINE full panel (merged into the strip;
  // the panel itself lives on /my), the overseas finder form (hero
  // search + /races filters cover it), the 焦點專頁 card stack (its
  // links survive in the tools block), 按類型 tiles and 按地區 chips
  // (both duplicate the /races filters).
  if (name === 'hub') out = shell.page({ title: TITLES.hub[lang === 'en' ? 1 : 0], page: 'hub', path: PAGE_META.hub.path, desc: PAGE_META.hub.desc[lang === 'en' ? 1 : 0], ogDesc: PAGE_META.hub.desc[lang === 'en' ? 1 : 0], active: 'home', lang: lang, jsonLd: HUB_JSONLD, hero: T(HERO, lang), body: T('<div id="mystrip" style="display:none"></div>' + HUB_KEY + HUB_PKG + HUB_CD + HUB_MATCH + HUB_RACES + HUB_FIRST + HUB_TOOLS + HUB_TOP100, lang) });
  else if (name === 'races') out = shell.page({ title: TITLES.races[lang === 'en' ? 1 : 0], page: 'races', path: PAGE_META.races.path, desc: PAGE_META.races.desc[lang === 'en' ? 1 : 0], ogDesc: PAGE_META.races.desc[lang === 'en' ? 1 : 0], active: 'races', lang: lang, body: T(TOOLBAR + SEC_RACES, lang) });
  else if (name === 'beginner') out = shell.page({ title: TITLES.beginner[lang === 'en' ? 1 : 0], page: 'beginner', path: PAGE_META.beginner.path, desc: PAGE_META.beginner.desc[lang === 'en' ? 1 : 0], ogDesc: PAGE_META.beginner.desc[lang === 'en' ? 1 : 0], active: 'beginner', lang: lang, body: T(SEC_FIRST + '\n' + SEC_HOW, lang) });
  else if (name === 'match') out = shell.page({ title: TITLES.match[lang === 'en' ? 1 : 0], page: 'match', path: PAGE_META.match.path, desc: PAGE_META.match.desc[lang === 'en' ? 1 : 0], ogDesc: PAGE_META.match.desc[lang === 'en' ? 1 : 0], active: 'match', lang: lang, body: T(SEC_AI, lang) });
  else if (name === 'deadlines') out = shell.page({ title: TITLES.deadlines[lang === 'en' ? 1 : 0], page: 'deadlines', path: PAGE_META.deadlines.path, desc: PAGE_META.deadlines.desc[lang === 'en' ? 1 : 0], ogDesc: PAGE_META.deadlines.desc[lang === 'en' ? 1 : 0], active: 'deadlines', lang: lang, body: T(SEC_COUNTDOWN + SEC_OPENINGS, lang) });
  else if (name === 'rankings') out = shell.page({ title: TITLES.rankings[lang === 'en' ? 1 : 0], page: 'rankings', path: PAGE_META.rankings.path, desc: PAGE_META.rankings.desc[lang === 'en' ? 1 : 0], ogDesc: PAGE_META.rankings.desc[lang === 'en' ? 1 : 0], active: 'rankings', lang: lang, body: T(secRankings(lang), lang) });
  else if (name === 'my') out = shell.page({ title: TITLES.my[lang === 'en' ? 1 : 0], page: 'my', active: 'my', lang: lang, body: T(SEC_MINE + SEC_PBGAP + SEC_MY_ACCOUNT, lang) });
  else if (name === 'calendar') out = shell.page({ title: TITLES.calendar[lang === 'en' ? 1 : 0], page: 'calendar', path: PAGE_META.calendar.path, desc: PAGE_META.calendar.desc[lang === 'en' ? 1 : 0], ogDesc: PAGE_META.calendar.desc[lang === 'en' ? 1 : 0], active: 'calendar', lang: lang, body: T(CAL_SEC, lang) });
  else if (name === 'openings') out = shell.page({ title: TITLES.openings[lang === 'en' ? 1 : 0], page: 'openings', active: 'openings', lang: lang, body: T(SEC_OPENINGS, lang) });
  else return '';
  _cache[ck] = out;
  return out;
}
exports.build = build;
exports.hub = build('hub', 'zh');
exports.races = build('races', 'zh');
exports.beginner = build('beginner', 'zh');
exports.match = build('match', 'zh');
exports.deadlines = build('deadlines', 'zh');
exports.rankings = build('rankings', 'zh');
exports.my = build('my', 'zh');
exports.calendar = build('calendar', 'zh');
exports.openings = build('openings', 'zh');
exports.__subs = PAGES_EN_SUBS;
