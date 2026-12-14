// ALLEZ pages — one route, one intent (2026-12-13 restructure).
// Every page shares shell.js (CSS + client script + site bar + footer);
// each route below carries only the sections that serve its own job.
const shell = require('./shell');
const fs = require('fs');
const path = require('path');
// Region entries on the home page are built from the data itself: a
// region chip only appears if races actually carry that region code.
const REGION_ZH = { hong_kong: '香港', macau: '澳門', taiwan: '台灣', japan: '日本', korea: '南韓', singapore: '新加坡', thailand: '泰國', vietnam: '越南', malaysia: '馬來西亞', china: '中國內地', uk: '英國', usa: '美國', canada: '加拿大', australia: '澳洲', new_zealand: '紐西蘭', germany: '德國', france: '法國', italy: '意大利', spain: '西班牙', netherlands: '荷蘭', switzerland: '瑞士', uae: '阿聯酋', other: '其他' };
let HUB_REGION_CHIPS = '';
try {
  const _data = JSON.parse(fs.readFileSync(path.join(__dirname, 'races.json'), 'utf8'));
  const _counts = {};
  _data.races.forEach(function (r) { if (r.region) _counts[r.region] = (_counts[r.region] || 0) + 1; });
  const _order = Object.keys(_counts).sort(function (a, b) {
    if (a === 'hong_kong') return -1; if (b === 'hong_kong') return 1;
    return _counts[b] - _counts[a];
  }).slice(0, 10);
  HUB_REGION_CHIPS = _order.map(function (code) {
    return '<a class="chip" href="/races?region=' + code + '">' + (REGION_ZH[code] || code) + '</a>';
  }).join('');
} catch (e) { HUB_REGION_CHIPS = ''; }
const HERO = `<header class="hero">
  <div class="wrap hero-in">
    <div class="hero-top">
      <div>
        <div class="wordmark fd">ALLEZ<span class="dot">.</span></div>
        <div class="subtitle">跑步・田徑・游泳・單車・三鐵・HYROX・球類・休閒跑</div>
      </div>
      <div class="hero-stats">
        <div><div class="lab">賽事</div><div class="num fd" id="st-races">–</div></div>
        <div><div class="lab">地區</div><div class="num fd" id="st-regions">–</div></div>
        <div><div class="lab">運動</div><div class="num fd" id="st-sports">–</div></div>
      </div>
    </div>
    <div class="doors">
      <a class="door" href="/beginner" data-door="first"><div class="dt">第一次比賽？</div><div class="ds">未跑過都唔使驚，慢慢嚟。</div><span class="go">由呢度開始 →</span></a>
      <a class="door" href="/races" data-door="regular"><div class="dt">跑開步，幫我揀場</div><div class="ds">精選排好，撳入去揀。</div><span class="go">睇精選賽事 →</span></a>
      <a class="door" href="/rankings" data-door="elite"><div class="dt">我追成績</div><div class="ds">各場達標線，撳入去計。</div><span class="go">去達標計數機 →</span></a>
    </div>
    <nav class="hero-nav">
      <a href="/races">賽事日曆</a>
      <a href="/deadlines">截止倒數</a>
      <a href="/match">個人篩選</a>
      <a href="/rankings" class="hn-hot">達標計數機<span class="hn-new">新</span></a>
    </nav>
  </div>
</header>`;
const SEC_MINE = `  <section class="sec" id="sec-mine" style="display:none;margin-top:26px">
    <div class="sec-head"><h2>我嘅比賽</h2><span class="line"></span></div>
    <p class="sec-sub">已報名嘅幫你倒數；完賽返嚟留後感。</p>
    <div class="mine-panel" id="mine-body"></div>
  </section>`;
const SEC_FIRST = `  <section class="sec" id="sec-first" style="margin-top:26px">
    <div class="sec-head"><h2>第一次比賽</h2><span class="line"></span></div>
    <p class="sec-sub">冇難明嘅用字，一步一步嚟。</p>
    <div class="first-panel">
      <h3 style="margin-top:18px">第一次參賽會點？</h3>
      <ol class="first-steps">
        <li><strong>報名：</strong>去官方頁面填資料、俾錢，收好確認電郵。唔識報？賽事卡有「教我點報名」。</li>
        <li><strong>賽前幾日：</strong>主辦會通知你去邊度攞號碼布（扣喺衫上面嗰塊）。前一晚執好衫褲鞋，早啲瞓。</li>
        <li><strong>比賽朝早：</strong>早啲到，先寄袋、熱身，再去起點等開跑。</li>
        <li><strong>跑嗰陣：</strong>跟自己節奏，攰就行吓，冇人會笑你。沿途有水站。行到終點都有完賽牌。</li>
        <li><strong>完賽之後：</strong>攞完賽牌，返嚟呢度留低你嘅後感，幫吓下一個第一次嘅人。</li>
      </ol>
      <h3 style="margin-top:18px">三條問題，幫你揀第一場</h3>
      <div class="bq" data-bq="walk">
        <div class="bq-q">你而家行唔行到 30 分鐘？</div>
        <div class="chips"><button type="button" class="chip" data-bqv="yes">行到</button><button type="button" class="chip" data-bqv="no">未行到</button></div>
      </div>
      <div class="bq" data-bq="when">
        <div class="bq-q">你想幾時試第一場？</div>
        <div class="chips"><button type="button" class="chip" data-bqv="soon">一個月內</button><button type="button" class="chip" data-bqv="later">兩三個月後</button><button type="button" class="chip" data-bqv="any">未定，睇吓先</button></div>
      </div>
      <div class="bq" data-bq="who">
        <div class="bq-q">你想自己去，定同人一齊？</div>
        <div class="chips"><button type="button" class="chip" data-bqv="solo">自己</button><button type="button" class="chip" data-bqv="friends">同朋友</button><button type="button" class="chip" data-bqv="family">一家大細</button></div>
      </div>
      <p class="bq-note" id="bq-note"></p>
      <h3 style="margin-top:18px">啱新手試嘅比賽</h3>
      <p style="font-size:13.5px;color:var(--dim)" id="first-intro">短途、冇達標要求、未截止 — 日子近嗰啲排先。</p>
      <div class="first-list" id="first-list"><p style="color:var(--dim);font-size:13.5px">載入緊…</p></div>
    </div>
  </section>`;
const TOOLBAR = `  <div class="toolbar" id="toolbar">
    <div class="tb-row1">
      <span class="tb-title"><span class="bar"></span>篩選</span>
      <span class="tb-count" id="tb-count"></span>
      <button id="tb-toggle" aria-expanded="false"><span id="tb-toggle-label">展開</span><span id="tb-chev">▾</span><span class="tb-badge" id="tb-badge"></span></button>
      <button class="tb-clear" id="tb-clear">✕ 清除篩選</button>
    </div>
    <div id="filter-body">
    <div class="searchrow"><input id="f-search" type="search" placeholder="搜尋賽事名、地點、主辦 — 打錯少少都搵到" autocomplete="off"></div>
    <div class="chips" id="chips-quick">
      <span class="tb-label">熱門</span>
      <button class="chip" data-quick="half">半馬</button>
      <button class="chip" data-quick="full">全馬</button>
      <button class="chip" data-quick="10k">10K</button>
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
    <div class="chips" id="chips-status">
      <span class="tb-label">報名</span>
      <button class="chip on" data-status="">全部</button>
      <button class="chip" data-status="open">報名中</button>
      <button class="chip" data-status="tbc">即將開始・待公佈</button>
      <button class="chip" data-status="closed">已截止</button>
      <button class="toggle on" id="tg-hideclosed">隱藏已截止</button>
    </div>
    <div class="toggles">
      <button class="toggle" id="tg-leisure">只睇休閒跑</button>
    </div>
    <div class="tb-selects">
      <select id="f-region"><option value="">全部地區</option></select>
      <select id="f-type"><option value="">全部類型</option><option value="track">田徑場</option><option value="road">路跑</option><option value="trail">越野跑</option><option value="other">其他</option></select>
      <select id="f-month"><option value="">全部月份</option></select>
      <select id="f-method"><option value="">全部方式</option><option value="lottery">抽籤</option><option value="fcfs">先到先得</option></select>
    </div>
    </div>
  </div>`;
const SEC_RACES = `  <section class="sec" id="sec-races">
    <div class="sec-head"><h2 id="races-title">今季香港精選</h2><span class="line"></span><span class="view-toggle"><button class="vbtn on" id="mode-curated">精選</button><button class="vbtn" id="mode-all">全部賽事</button><button class="vbtn on" id="view-card">卡片</button><button class="vbtn" id="view-compact">緊湊</button></span></div>
    <p class="sec-sub" id="races-sub">編輯精選：認可、報名中、日子近。</p>
    <div class="grid" id="grid"></div>
    <div class="empty" id="grid-empty" style="display:none">冇符合篩選嘅賽事，試吓放寬條件或者清除篩選。</div>
    <div class="more"><button class="btn btn-line" id="more-btn" style="display:none;padding:11px 22px">顯示更多</button></div>
  </section>`;
const SEC_COUNTDOWN = `  <section class="sec" id="sec-countdown">
    <div class="sec-head"><h2>截止倒數</h2><span class="line"></span></div>
    <p class="sec-sub">最趕嗰啲排先。</p>
    <div class="cd-list" id="cd-list"></div>
    <div style="margin-top:14px"><a class="btn btn-ink" href="/api/deadlines.ics" download="allez-deadlines.ics" style="text-decoration:none">訂閱截止日曆（全部賽事）</a><p class="p-note" style="margin-top:8px">下載 .ics 入你嘅行事曆，每場截止前 7 日同前 1 日都會提醒你。</p></div>
  </section>`;
const SEC_AI = `  <section class="sec" id="sec-ai">
    <div class="sec-head"><h2>個人篩選</h2><span class="line"></span></div>
    <p class="sec-sub">對照資格同預算，幫你篩真係參加到嘅場。</p>
    <div class="panel" id="ai-default" style="margin-bottom:14px">
      <p style="font-size:14.5px"><strong>未填資料都睇得</strong> — 嚟緊幾場香港賽事，日子最近、仲報到名。</p>
      <div class="first-list" id="def-list"><p style="color:var(--dim);font-size:13.5px">載入緊…</p></div>
    </div>
    <div class="panel" id="profile-panel" style="margin-bottom:14px">
      <div id="p-view" style="display:none">
        <div class="p-summary" id="p-summary"></div>
        <div class="p-actions">
          <button class="btn btn-red" id="p-rerun">再揀過</button>
          <button class="btn btn-line" id="p-edit">修改資料</button>
          <button class="btn btn-line" id="p-clear">清除資料</button>
        </div>
        <p class="p-note">資料只存喺你部裝置，唔會賣俾任何人。</p>
      </div>
      <div id="p-form-wrap">
        <p style="font-size:14.5px"><strong>建立你嘅個人檔案</strong> — 填幾項基本資料，即刻幫你揀；記低咗，下次唔使再填。</p>
        <p class="p-note" style="margin:6px 0 14px">唔使開戶口、唔使留電郵。資料只存喺你部裝置，唔會賣俾任何人。</p>
        <div class="fgrid">
          <div class="fitem"><label>想玩嘅運動</label><select id="p-sport"><option value="any">不限</option></select></div>
          <div class="fitem"><label>預算（報名費上限）</label><input id="p-budget" placeholder="例如：HK$500 以內"><div class="note">唔填當不限；只推介預算內嘅場。</div></div>
        </div>
        <div class="fitem" style="margin-top:10px"><label>你嘅經驗</label>
          <div class="exp-toggle">
            <button type="button" class="chip on" id="p-exp-pb">我有 PB／成績</button>
            <button type="button" class="chip" id="p-exp-new">未跑過／唔知</button>
          </div>
          <input id="p-level" placeholder="例如：10K 55 分鐘／半馬 2 小時／游水初學">
          <select id="p-goalexp" style="display:none">
            <option value="想完成我第一場比賽">想完成我第一場比賽</option>
            <option value="平時有做開其他運動，想試吓參加比賽">平時有做開其他運動，想試吓參加比賽</option>
            <option value="完全新手，想由短途輕鬆開始">完全新手，想由短途輕鬆開始</option>
            <option value="唔係為比賽，想 keep 住運動習慣，順便玩吓">唔係為比賽，想 keep 住運動習慣，順便玩吓</option>
          </select>
          <div class="note">冇 PB？揀「未跑過／唔知」就得。</div>
        </div>
        <button type="button" class="p-more-toggle" id="p-more-toggle">加多幾樣，推介更準（可跳過）▾</button>
        <div id="p-more" style="display:none">
          <div class="fgrid" style="margin-top:10px">
            <div class="fitem"><label>地區偏好（選填）</label><select id="p-region"><option value="any">不限</option></select></div>
            <div class="fitem"><label>目標賽事（選填）</label><input id="p-target" placeholder="例如：渣打馬拉松 2027"></div>
            <div class="fitem"><label>鞋碼（選填）</label><input id="p-shoe" placeholder="例如：US 9／UK 8／27cm"></div>
            <div class="fitem"><label>飲食／恢復習慣（選填）</label><input id="p-diet" placeholder="例如：食齋／賽後鍾意拉筋按摩"></div>
          </div>
          <div class="fitem" style="margin-top:10px"><label>想唔想我哋幫你搵教練／跑班？（選填）</label>
            <div class="chips" style="margin-top:4px"><button type="button" class="chip" id="p-coach-yes">想</button><button type="button" class="chip" id="p-coach-no">唔使</button></div>
            <div id="p-coach-fields" style="display:none;margin-top:8px">
              <div class="fgrid">
                <div class="fitem"><label>邊區方便？</label><input id="p-coach-area" placeholder="例如：港島東／沙田／觀塘"></div>
                <div class="fitem"><label>目標係咩？</label><input id="p-coach-goal" placeholder="例如：完成第一個半馬／10K 入 50 分"></div>
              </div>
            </div>
            <div class="note">資料只存喺你部裝置；我哋只會記低「有人想搵教練」呢個不記名數字，用嚟睇需求。</div>
          </div>
        </div>
        <div style="margin-top:14px"><button class="btn btn-red" id="p-btn">即刻幫我揀</button></div>
      </div>
      <div class="answer" id="p-answer"></div>
      <div id="p-share"></div>
    </div>
    <div class="panel">
      <div class="tabs">
        <button class="tab on" data-tab="match">個人篩選</button>
        <button class="tab" data-tab="chat">問賽事</button>
        <button class="tab" data-tab="compare">比較賽事</button>
        <button class="tab" data-tab="checklist">賽前清單</button>
      </div>

      <div id="tab-match">
        <div class="fgrid">
          <div class="fitem"><label>年齡</label><input id="m-age" type="number" min="3" max="100" placeholder="例如：28"></div>
          <div class="fitem"><label>性別</label><select id="m-gender"><option value="male">男</option><option value="female">女</option></select></div>
          <div class="fitem"><label>想玩嘅運動</label><select id="m-sport"><option value="any">不限</option></select></div>
          <div class="fitem"><label>地區</label><select id="m-region"><option value="any">不限</option></select></div>
          <div class="fitem"><label>PB／水平</label><input id="m-level" placeholder="例如：10K 55 分鐘／游水初學"></div>
          <div class="fitem"><label>目標</label><input id="m-goal" placeholder="例如：第一次跑全馬，想 sub 4"></div>
          <div class="fitem"><label>預算（報名費上限）</label><input id="m-budget" placeholder="例如：HK$500 以內"><div class="note">只推介預算內嘅場；冇公布費用會講明。</div></div>
          <div class="fitem"><label>想參加嘅月份</label><input id="m-months" placeholder="例如：2027 年 1 至 3 月"></div>
        </div>
        <div style="margin-top:14px"><button class="btn btn-red" id="m-btn">幫我篩選</button></div>
        <p class="p-note">資料會記喺呢部裝置，下次自動填返；唔想留，喺上面個人檔案清除。</p>
        <div class="answer" id="m-answer"></div>
      </div>

      <div id="tab-chat" style="display:none">
        <p style="color:var(--dim);font-size:13.5px;margin-bottom:10px">點問都得 — 我哋只用本站核實過嘅資料答。例如：「我想 3 月去日本跑半馬」</p>
        <textarea id="chat-q" placeholder="我想…"></textarea>
        <div style="margin-top:10px"><button class="btn btn-red" id="chat-btn">問吓我哋</button></div>
        <div class="answer" id="chat-answer"></div>
      </div>

      <div id="tab-compare" style="display:none">
        <div class="fgrid">
          <div class="fitem"><label>賽事 A</label><select id="cmp-a"></select></div>
          <div class="fitem"><label>賽事 B</label><select id="cmp-b"></select></div>
        </div>
        <div style="margin-top:12px"><button class="btn btn-ink" id="cmp-btn">比較呢兩場</button></div>
        <div class="answer" id="cmp-answer"></div>
      </div>

      <div id="tab-checklist" style="display:none">
        <div class="fitem"><label>揀一場賽事</label><select id="chk-sel"></select></div>
        <div style="margin-top:12px"><button class="btn btn-ink" id="chk-btn">整賽前清單</button></div>
        <div class="answer" id="chk-answer"></div>
      </div>
    </div>
  </section>`;
const SEC_HOW = `  <section class="sec" id="sec-how">
    <div class="sec-head"><h2>點樣報名？</h2><span class="line"></span></div>
    <p class="sec-sub">最常見嗰幾種報名方式。</p>
    <div class="howgrid">
      <div class="howcard"><h3><span class="n fd">A</span>官網先到先得</h3><p>最常見。去主辦單位官網開帳戶、揀組別、填資料、信用卡付款。熱門賽事開賣幾分鐘就滿，記得開賣前開定帳戶兼登入定。</p></div>
      <div class="howcard"><h3><span class="n fd">B</span>抽籤制</h3><p>大城市馬拉松多數要抽籤：喺申請期內遞交申請，中籤後先喺限期內付款確認。抽唔中可以留意官方候補、慈善名額或者認可旅行社套餐。</p></div>
      <div class="howcard"><h3><span class="n fd">C</span>達標／資格制</h3><p>部分賽事要達標時間、總會註冊或者會員資格先報到。報名前對清楚自己嘅年齡組別同達標要求，資料唔齊會被取消資格。</p></div>
      <div class="howcard"><h3><span class="n fd">D</span>總會／屬會賽事</h3><p>田徑、游泳、單車、三鐵等總會賽事，好多要經屬會或者學校報名，個人未必直接報到。睇清楚賽事卡嘅報名方法，或者問返你所屬屬會。</p></div>
      <div class="howcard"><h3><span class="n fd">E</span>康文署活動</h3><p>地區分齡比賽同康文署活動多數經康文署網站或分區辦事處報名，費用低、門檻低，適合第一次參加比賽嘅朋友。</p></div>
      <div class="howcard"><h3><span class="n fd">F</span>海外賽事</h3><p>日本賽事常用 RUNNET 等平台，部分有國際跑手專用頁面；歐美賽事多數官網直報。付款後保存確認電郵，領號碼布通常要出示護照。</p></div>
    </div>
  </section>`;
const SEC_RANKINGS = `  <section class="sec" id="sec-rankings">
    <div class="sec-head"><h2>達標計數機</h2><span class="line"></span></div>
    <p class="sec-sub">入返你嘅成績，計同各場達標線差幾多；榜單連結喺下面。</p>
    ${shell.CALC_PANEL}
    <div class="chips" id="rk-sports" style="margin-top:0"></div>
    <div id="rk-body" style="margin-top:14px"><p style="color:var(--dim);font-size:13.5px">載入緊…</p></div>
  </section>`;
const HUB_SCHKM = `  <section class="sec">
    <div class="sec-head"><h2>焦點專頁</h2><span class="line"></span></div>
    <a class="rk-linkcard" href="/schkm" style="border-color:var(--accent)">
      <span class="t">渣打香港馬拉松 2027 專頁</span><br>
      <span style="color:var(--dim);font-size:13.5px">2027 年 1 月 17 日比賽 — 挑戰組達標差幾多、參賽後感、下屆提醒。</span><br>
      <span class="go">入專頁 →</span>
    </a>
    <a class="rk-linkcard" href="/hakone">
      <span class="t">箱根駅伝 2027 形勢</span><br>
      <span style="color:var(--dim);font-size:13.5px">2027 年 1 月 2–3 日 — 21 隊戰力表、全名單成績。</span><br>
      <span class="go">睇形勢 →</span>
    </a>
    <a class="rk-linkcard" href="/taipei">
      <span class="t">台北馬拉松 2026 形勢</span><br>
      <span style="color:var(--dim);font-size:13.5px">2026 年 12 月 20 日 — 精英陣容、賽會紀錄、賽道睇點。</span><br>
      <span class="go">睇形勢 →</span>
    </a>
  </section>
`;
const HUB_RACES = `  <section class="sec" id="sec-hub-races">
    <div class="sec-head"><h2>今季香港精選</h2><span class="line"></span><a class="btn btn-line" href="/races" style="text-decoration:none">睇全部 →</a></div>
    <div class="grid" id="hub-grid"><p style="color:var(--dim);font-size:13.5px">載入緊…</p></div>
  </section>
`;
const HUB_CD = `  <section class="sec" id="sec-hub-cd" style="margin-top:26px">
    <div class="sec-head"><h2>即將截止</h2><span class="line"></span><a class="btn btn-line" href="/deadlines" style="text-decoration:none">睇全部 →</a></div>
    <div class="cd-list" id="hub-cd-list"></div>
  </section>
`;
const HUB_TILES = `  <section class="sec" id="sec-hub-tiles">
    <div class="sec-head"><h2>按類型搵</h2><span class="line"></span><a class="btn btn-line" href="/races" style="text-decoration:none">睇全部 →</a></div>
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
const HUB_REGIONS = `  <section class="sec" id="sec-hub-regions">
    <div class="sec-head"><h2>按地區搵</h2><span class="line"></span><a class="btn btn-line" href="/races" style="text-decoration:none">睇全部 →</a></div>
    <div class="chips" style="margin-top:2px">${HUB_REGION_CHIPS}</div>
  </section>
`;
const CAL_SEC = `  <section class="sec" id="sec-calendar" style="margin-top:26px">
    <div class="sec-head"><h2>賽事日曆</h2><span class="line"></span></div>
    <div class="chips" id="cal-sports" style="margin-top:2px"></div>
    <p style="font-size:13.5px;color:var(--dim);margin-top:10px" id="cal-invite"></p>
    <div class="cal-head"><h3 id="cal-title"></h3><div class="cal-nav"><button type="button" class="btn btn-line" id="cal-prev">‹ 上月</button><button type="button" class="btn btn-line" id="cal-next">下月 ›</button></div></div>
    <p style="font-size:12.5px;color:var(--dim);margin-top:8px">實心＝已報名 · 框＝想報 · 黃框＝啱你 · <span style="color:var(--warn-text);font-weight:900">!</span>＝嗰日截止</p>
    <div class="cal-grid" id="cal-grid"></div>
    <div id="cal-day" style="margin-top:16px"></div>
  </section>
`;
const MATCH_CTA = '<div style="margin-top:14px"><a class="btn btn-ink" href="/calendar" style="text-decoration:none">睇你嘅賽事日曆 →</a></div>';

exports.hub = shell.page({ title: 'ALLEZ — 全世界比賽日曆', page: 'hub', active: '', hero: HERO, body: SEC_MINE + HUB_CD + HUB_RACES + HUB_SCHKM + HUB_TILES + HUB_REGIONS });
exports.races = shell.page({ title: 'ALLEZ — 賽事', page: 'races', active: 'races', body: TOOLBAR + SEC_RACES });
exports.beginner = shell.page({ title: 'ALLEZ — 第一次比賽', page: 'beginner', active: 'beginner', body: SEC_FIRST + '\n' + SEC_HOW });
exports.match = shell.page({ title: 'ALLEZ — 幫我揀', page: 'match', active: 'match', body: SEC_AI + MATCH_CTA });
exports.deadlines = shell.page({ title: 'ALLEZ — 截止倒數', page: 'deadlines', active: 'deadlines', body: SEC_COUNTDOWN });
exports.rankings = shell.page({ title: 'ALLEZ — 達標計數機', page: 'rankings', active: 'rankings', body: SEC_RANKINGS });
const SEC_PBGAP = `  <section class="sec" id="sec-pbgap" style="margin-top:26px">
    <div class="sec-head"><h2>你差幾多</h2><span class="line"></span></div>
    <p class="sec-sub">用你記低嘅 PB，自動對照百傑門檻同渣馬挑戰組達標線，唔使逐場㩒計數機。</p>
    <div class="mine-panel" id="pbgap-body"></div>
  </section>`;
exports.my = shell.page({ title: 'ALLEZ — 我的清單', page: 'my', active: 'my', body: SEC_MINE + SEC_PBGAP });
exports.calendar = shell.page({ title: 'ALLEZ — 賽事日曆', page: 'calendar', active: 'calendar', body: CAL_SEC });
