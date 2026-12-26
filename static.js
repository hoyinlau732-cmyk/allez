// ALLEZ static information pages — /about, /privacy, /terms. Short and
// plain, linked from the footer of every page and from /account. Contact
// is the brand mailbox (live since 17 Dec 2026) or Instagram.
const shell = require('./shell');

const P = 'font-size:14.5px;line-height:1.8';
const PM = 'font-size:14.5px;line-height:1.8;margin-top:12px';
const IG = '<a href="https://instagram.com/allez.sport" target="_blank" rel="noopener" style="color:var(--accent);font-weight:700">@allez.sport</a>';
const MAIL = '<a href="mailto:contact@allez.hk" style="color:var(--accent);font-weight:700">contact@allez.hk</a>';

function wrap(lang, title, heading, inner, path, desc) {
  const en = lang === 'en';
  const body = '<section class="sec"><div class="sec-head"><h2>' + heading + '</h2><span class="line"></span></div>'
    + '<div class="panel prose">' + inner + '</div></section>';
  return shell.page({
    title: 'ALLEZ — ' + title,
    page: 'static', active: '', lang: lang, body: body, path: path, desc: desc, ogDesc: desc
  });
}

function about(lang) {
  const en = lang === 'en';
  const inner = en
    ? '<p style="' + P + '">ALLEZ is a race calendar and entry-information platform: race dates, entry methods, ballots and deadlines in one place, for everyday runners racing in Hong Kong and overseas.</p>'
      + '<p style="' + PM + '">Coverage focuses on running, athletics, trail running and triathlon, across Hong Kong, Asia and the rest of the world, and also lists the HYROX Hong Kong fitness race. Information comes from organisers&rsquo; official announcements; races we have checked show their last-verified date, and the rest are marked as pending verification — see <a href="/trust" style="color:var(--accent);font-weight:700">how we check our data</a>.</p>'
      + '<p style="' + PM + '">ALLEZ is operated by the ALLEZ team. Contact us by email: ' + MAIL + ', or on Instagram: ' + IG + '.</p>'
    : '<p style="' + P + '">ALLEZ 是比賽日曆與報名資訊平台，集中各場賽事的日期、報名方法、抽籤與截止日期，供在香港與海外參賽的市民跑手查閱。</p>'
      + '<p style="' + PM + '">收錄範圍以跑步、田徑、越野跑與三項鐵人為主，涵蓋香港、亞洲與世界各地的賽事，另收錄 HYROX 香港站。資料來自主辦單位的官方公布；已核實的賽事會標明最後核實日期，其餘會標示為待核實 — 詳見<a href="/trust" style="color:var(--accent);font-weight:700">我們如何核實資料</a>。</p>'
      + '<p style="' + PM + '">ALLEZ 由 ALLEZ 團隊營運。聯絡我們：電郵 ' + MAIL + '，或 Instagram ' + IG + '。</p>';
  return wrap(lang, en ? 'About ALLEZ' : '關於 ALLEZ', en ? 'About ALLEZ' : '關於 ALLEZ', inner, '/about', en ? 'About ALLEZ: a race calendar and entry-information platform for runners, built from official organiser announcements.' : '關於 ALLEZ：一個為跑手而設的比賽日曆與報名資訊平台，資料來自各賽事主辦單位的官方公布。');
}

function privacy(lang) {
  const en = lang === 'en';
  const inner = en
    ? '<p style="' + P + '"><strong>Effective date: 16 December 2026. Last updated: 19 December 2026.</strong></p>'
      + '<p style="' + PM + '"><strong>Data controller.</strong> ALLEZ is the controller of the personal data collected on this site. For any question about how your data is collected or used, email us at ' + MAIL + '.</p>'
      + '<p style="' + PM + '"><strong>What we collect.</strong> (1) Your account email address. (2) The profile fields you choose to fill in — display name, results and preferences; every field is optional. (3) The email address and race you give when you register for a reminder. (4) Where an entry form on this site is used, the entry details you submit for the organiser.</p>'
      + '<p style="' + PM + '"><strong>Why.</strong> To log you in and sync your list and profile across your devices, to send the reminders you registered for, and to pass entry-form submissions to the relevant organiser. We do not use your data for anything else.</p>'
      + '<p style="' + PM + '"><strong>We never sell your personal data.</strong></p>'
      + '<p style="' + PM + '"><strong>How long we keep it.</strong> Account data is kept while your account exists and removed when the account is deleted. For entry forms on this site: submitted files are deleted within 7 days of being passed to the organiser, and submission records within 7 days of export, with a hard cap of 30 days. Reminder email addresses are deleted when you unsubscribe or after the race has taken place.</p>'
      + '<p style="' + PM + '"><strong>AI services.</strong> Features such as Race Finder send the details you enter to an AI service to generate recommendations. They are used for that purpose only.</p>'
      + '<p style="' + PM + '"><strong>Cookies and local storage.</strong> This site uses cookies to keep you logged in (session) and to remember your language choice; your list and preferences are also kept in your browser&rsquo;s local storage, so they are here when you come back.</p>'
      + '<p style="' + PM + '"><strong>Access and deletion.</strong> To see or delete your data, email us at ' + MAIL + ' or contact us on Instagram: ' + IG + ' — we will handle your request.</p>'
    : '<p style="' + P + '"><strong>生效日期：2026 年 12 月 16 日。最後更新：2026 年 12 月 19 日。</strong></p>'
      + '<p style="' + PM + '"><strong>資料控制者。</strong>ALLEZ 是本站所收集個人資料的控制者。如對資料的收集或使用有任何查詢，請電郵 ' + MAIL + '。</p>'
      + '<p style="' + PM + '"><strong>我們收集甚麼。</strong>（一）你的帳戶電郵地址；（二）你自願填寫的個人檔案欄位 — 顯示名、成績與偏好，全部欄位均可留空；（三）你登記提醒時所留的電郵地址與所選賽事；（四）如你經本站的報名表格報名，你提交給主辦單位的報名資料。</p>'
      + '<p style="' + PM + '"><strong>用途。</strong>讓你登入，並在你的裝置之間同步你的清單與個人檔案；寄送你登記的提醒；將報名資料交予相關主辦單位。除此之外，不會作其他用途。</p>'
      + '<p style="' + PM + '"><strong>我們不會出售你的個人資料。</strong></p>'
      + '<p style="' + PM + '"><strong>保存期限。</strong>帳戶資料在你的帳戶存在期間保存，帳戶刪除後會移除。經本站報名表格提交的資料：檔案在傳送予主辦單位後 7 日內刪除，提交紀錄在匯出後 7 日內刪除，最長保存 30 日。提醒登記的電郵地址，會在你取消登記或該場賽事完結後刪除。</p>'
      + '<p style="' + PM + '"><strong>人工智能服務。</strong>「幫我選」等功能會將你填寫的資料傳送至人工智能服務，以生成推介內容；只作此用途，不作其他用途。</p>'
      + '<p style="' + PM + '"><strong>Cookie 與本地儲存。</strong>本站使用 Cookie 記住你的登入狀態與語言選擇；你的清單與偏好亦會存在你瀏覽器的本地儲存空間，方便你下次回來繼續使用。</p>'
      + '<p style="' + PM + '"><strong>查詢與刪除。</strong>如欲查詢或刪除你的資料，請電郵 ' + MAIL + '，或透過 Instagram ' + IG + ' 聯絡我們，我們會處理。</p>';
  return wrap(lang, en ? 'Privacy' : '私隱政策', en ? 'Privacy' : '私隱政策', inner, '/privacy', en ? 'ALLEZ privacy policy: what data we collect, how we use it, and your choices.' : 'ALLEZ 私隱政策：我們收集哪些資料、如何使用，以及你的選擇。');
}

function terms(lang) {
  const en = lang === 'en';
  const inner = en
    ? '<p style="' + P + '"><strong>Effective date: 18 December 2026. Last updated: 19 December 2026.</strong></p>'
      + '<p style="' + PM + '">Race information on this site is for reference only. Dates, fees, quotas and entry arrangements are subject to each organiser&rsquo;s official announcements, which prevail in case of any difference.</p>'
      + '<p style="' + PM + '">Entry is completed on the organiser&rsquo;s official channels. ALLEZ is not the organiser of the races listed here (except where a page states otherwise), and entry fees are never collected by ALLEZ.</p>'
      + '<p style="' + PM + '">Travel packages are provided and sold by the licensed travel agency Holication — see <a href="/packages" style="color:var(--accent);font-weight:700">overseas race packages</a>. Training classes are provided by Sportiverse — see the <a href="/running-class" style="color:var(--accent);font-weight:700">running class</a> page.</p>'
      + '<p style="' + PM + '"><strong>Runner reviews.</strong> Reviews on race pages are shared by participants: you need to sign in with a member account, and posting opens after race day. Reviews are published immediately once posted. Do not post personal attacks, profanity, advertising, links or anyone else&rsquo;s personal data; posts that break these rules will be removed.</p>'
      + '<p style="' + PM + '">Contact: ' + MAIL + ' or Instagram ' + IG + '.</p>'
    : '<p style="' + P + '"><strong>生效日期：2026 年 12 月 18 日。最後更新：2026 年 12 月 19 日。</strong></p>'
      + '<p style="' + PM + '">本站的賽事資料只供參考。比賽日期、費用、名額與報名安排，一律以主辦單位的官方公布為準。</p>'
      + '<p style="' + PM + '">報名須於主辦單位的官方渠道完成。ALLEZ 不是本站所列賽事的主辦單位（個別頁面另有註明者除外），亦不會經手任何報名費。</p>'
      + '<p style="' + PM + '">賽事套票由持牌旅行社 Holication 提供及售賣 — 詳見<a href="/packages" style="color:var(--accent);font-weight:700">海外賽事套票</a>；訓練課程由 Sportiverse 提供 — 詳見<a href="/running-class" style="color:var(--accent);font-weight:700">跑步訓練班</a>。</p>'
      + '<p style="' + PM + '"><strong>參賽後感。</strong>賽事頁的參賽後感只供參賽者分享：須登入會員帳戶，並於比賽後方可張貼，提交後即時公開。請勿張貼人身攻擊、粗口、廣告、連結或他人的個人資料；違規留言會被移除。</p>'
      + '<p style="' + PM + '">聯絡：電郵 ' + MAIL + '，或 Instagram ' + IG + '。</p>';
  return wrap(lang, en ? 'Terms' : '使用條款', en ? 'Terms' : '使用條款', inner, '/terms', en ? 'ALLEZ terms of use: the conditions and responsibilities for using this site.' : 'ALLEZ 使用條款：使用本站服務的條件與責任。');
}

function build(which, lang) {
  if (which === 'about') return about(lang);
  if (which === 'privacy') return privacy(lang);
  return terms(lang);
}

exports.build = build;
