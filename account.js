// ALLEZ member account page — register / log in / log out, the display
// name, and the member Profile section (Runnet-inspired but light: a
// running profile only — ALLEZ never collects entry-form data such as
// address, emergency contact or ID). Every profile field is optional.
// Accounts are OPTIONAL (v1): guests keep full access to everything; an
// account only syncs 我的清單 and the personal profile across the
// member's devices. The forms are static HTML here; the shared client
// script (shell.js) checks the session via /api/auth/me and shows the
// right panel. Password reset runs through the email chain: the login
// form carries a 「忘記密碼？」 link (email → generic confirmation), and
// a /account?reset=<token> landing shows the set-new-password form.
// The confirmation copy never reveals whether an email is registered.
const shell = require('./shell');

// "Sign in with Google" is dark-launched: the button renders ONLY when
// both OAuth env vars are set on the host (server.js holds the flow).
const GOOGLE_ON = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
const GOOGLE_G_SVG = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true" style="flex:none"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z"/></svg>';
function googleBtn(en, label, href) {
  if (!GOOGLE_ON) return '';
  return '<div style="margin-top:12px"><a class="btn" href="' + href + '" style="background:#fff;color:#1f1f1f;border:1px solid var(--border-strong);padding:11px 20px;font-size:14.5px;display:inline-flex;align-items:center;gap:10px">'
    + GOOGLE_G_SVG + label + '</a></div>'
    + '<div style="display:flex;align-items:center;gap:10px;margin:14px 0 2px"><span style="flex:1;border-top:1px solid var(--border)"></span><span style="font-size:12.5px;color:var(--dim)">' + (en ? 'or' : '或') + '</span><span style="flex:1;border-top:1px solid var(--border)"></span></div>';
}

function pbRow(en, k, label) {
  return '<div class="fitem"><label>' + label + (en ? ' PB (h/m/s)' : ' PB（時／分／秒）') + '</label><div class="timerow">'
    + '<input id="pf-pb-' + k + '-h" type="number" min="0" max="99" placeholder="' + (en ? 'h' : '時') + '">'
    + '<input id="pf-pb-' + k + '-m" type="number" min="0" max="59" placeholder="' + (en ? 'm' : '分') + '">'
    + '<input id="pf-pb-' + k + '-s" type="number" min="0" max="59" placeholder="' + (en ? 's' : '秒') + '"></div></div>';
}
function chip(id, v, label) {
  return '<button type="button" class="chip pf-chip" data-g="' + id + '" data-v="' + v + '">' + label + '</button>';
}

function build(lang, nextRaw) {
  const en = lang === 'en';
  const nx = (typeof nextRaw === 'string' && nextRaw.charAt(0) === '/' && nextRaw.charAt(1) !== '/' && nextRaw.indexOf('\\') < 0 && nextRaw.length <= 200) ? nextRaw : '';
  const gHref = '/api/auth/google' + (nx ? '?next=' + encodeURIComponent(nx) : '');
  const thisYear = new Date().getFullYear();
  const profile = '<div class="panel" style="margin-top:16px">'
    + '<p style="font-size:15px"><strong>' + (en ? 'Profile' : '個人檔案') + '</strong></p>'
    + '<p id="pf-hint" style="font-size:13.5px;color:var(--dim);margin-top:4px"></p>'
    + '<p class="pf-sec">' + (en ? 'Basics' : '基本資料') + '</p>'
    + '<div class="fgrid" style="margin-top:6px">'
    + '<div class="fitem"><label>' + (en ? 'Display name' : '顯示名') + '</label><input id="acct-name" type="text" maxlength="30"></div>'
    + '<div class="fitem"><label>' + (en ? 'Gender' : '性別') + '</label><select id="pf-gender"><option value="">—</option><option value="male">' + (en ? 'Male' : '男') + '</option><option value="female">' + (en ? 'Female' : '女') + '</option></select></div>'
    + '<div class="fitem"><label>' + (en ? 'Birth year' : '出生年份') + '</label><input id="pf-birthyear" type="number" min="1900" max="' + thisYear + '" placeholder="' + (en ? 'e.g. 1995' : '例如 1995') + '"></div>'
    + '<div class="fitem"><label>' + (en ? 'Running years' : '跑齡') + '</label><select id="pf-runyears"><option value="">—</option><option value="lt1">' + (en ? 'Under 1 year' : '少於 1 年') + '</option><option value="y1-3">' + (en ? '1–3 years' : '1–3 年') + '</option><option value="y3-5">' + (en ? '3–5 years' : '3–5 年') + '</option><option value="y5p">' + (en ? '5+ years' : '5 年以上') + '</option></select></div>'
    + '</div>'
    + '<p class="pf-sec">' + (en ? 'PB times' : 'PB 成績') + '</p>'
    + '<div class="fgrid" style="margin-top:6px">'
    + pbRow(en, '5k', '5K') + pbRow(en, '10k', '10K') + pbRow(en, 'half', en ? 'Half marathon' : '半馬') + pbRow(en, 'marathon', en ? 'Marathon' : '全馬')
    + '</div>'
    + '<div class="answer" id="pf-from-calc" style="display:none"></div>'
    + '<p class="pf-sec">' + (en ? 'Preferences' : '偏好') + '</p>'
    + '<div class="fitem" style="margin-top:6px"><label>' + (en ? 'Distances you want to run' : '主要想跑的距離') + '</label><div style="display:flex;gap:8px;flex-wrap:wrap">'
    + chip('pf-dists', '5k', '5K') + chip('pf-dists', '10k', '10K') + chip('pf-dists', 'half', en ? 'Half marathon' : '半馬') + chip('pf-dists', 'full', en ? 'Marathon' : '全馬') + chip('pf-dists', 'trail', en ? 'Trail' : '越野')
    + '</div></div>'
    + '<div class="fitem" style="margin-top:14px"><label>' + (en ? 'Regions you are interested in' : '有興趣的地區') + '</label><div style="display:flex;gap:8px;flex-wrap:wrap">'
    + chip('pf-regions', 'hong_kong', en ? 'Hong Kong' : '香港') + chip('pf-regions', 'japan', en ? 'Japan' : '日本') + chip('pf-regions', 'taiwan', en ? 'Taiwan' : '台灣') + chip('pf-regions', 'other', en ? 'Other' : '其他')
    + '</div></div>'
    + '<div style="margin-top:16px"><label style="display:flex;gap:8px;align-items:center;font-size:14px;font-weight:700;cursor:pointer"><input type="checkbox" id="pf-emailrem" style="width:18px;height:18px">' + (en ? 'Email reminders' : '想收到電郵提醒') + '</label>'
    + '<p class="p-note">' + (en
      ? 'Email reminders before entries open and before deadlines.'
      : '在報名開放與截止前，以電郵提醒你。') + '</p></div>'
    + '<div style="margin-top:14px"><button type="button" class="btn btn-red" id="pf-save">' + (en ? 'Save profile' : '儲存個人檔案') + '</button></div>'
    + '<div class="answer" id="pf-msg" style="display:none"></div>'
    + '<div class="answer" id="pf-next" style="display:none"></div>'
    + '<div class="answer" id="acct-msg" style="display:none"></div>'
    + '</div>';
  const body = '<section class="sec"><div class="sec-head"><h2>' + (en ? 'Member account' : '會員帳戶') + '</h2><span class="line"></span></div>'
    + '<div id="acct-out">'
    + '<div class="panel">'
    + '<div style="display:flex;gap:8px">'
    + '<button type="button" class="chip on" id="acct-tab-li">' + (en ? 'Log in' : '登入') + '</button>'
    + '<button type="button" class="chip" id="acct-tab-rg">' + (en ? 'Register' : '註冊') + '</button>'
    + '</div>'
    + googleBtn(en, en ? 'Continue with Google' : '使用 Google 登入／註冊', gHref)
    + '<div id="acct-form-li">'
    + '<div class="fgrid" style="margin-top:10px">'
    + '<div class="fitem"><label>' + (en ? 'Email' : '電郵') + '</label><input id="li-email" type="email" autocomplete="email"></div>'
    + '<div class="fitem"><label>' + (en ? 'Password' : '密碼') + '</label><input id="li-pass" type="password" autocomplete="current-password"></div>'
    + '</div>'
    + '<div style="margin-top:12px"><button type="button" class="btn btn-red" id="li-btn">' + (en ? 'Log in' : '登入') + '</button></div>'
    + '<div class="answer" id="li-out" style="display:none"></div>'
    + '<p style="margin-top:12px"><a href="#" id="li-forgot" style="color:var(--accent);font-weight:700;font-size:14px">' + (en ? 'Forgot password?' : '忘記密碼？') + '</a></p>'
    + '<div id="acct-form-fp" style="display:none">'
    + '<div class="fgrid" style="margin-top:6px">'
    + '<div class="fitem"><label>' + (en ? 'Email' : '電郵') + '</label><input id="fp-email" type="email" autocomplete="email"></div>'
    + '</div>'
    + '<p class="p-note" style="margin-top:8px">' + (en
      ? 'Enter your account email and we will send a password-reset link if the email is registered.'
      : '輸入你的帳戶電郵；如電郵已登記，我們會寄出密碼重設連結。') + '</p>'
    + '<div style="margin-top:10px"><button type="button" class="btn btn-line" id="fp-btn">' + (en ? 'Send reset link' : '寄出重設連結') + '</button></div>'
    + '<div class="answer" id="fp-out" style="display:none"></div>'
    + '</div>'
    + '<div id="acct-form-rs" style="display:none">'
    + '<p style="font-size:15px"><strong>' + (en ? 'Set a new password' : '設定新密碼') + '</strong></p>'
    + '<div class="fgrid" style="margin-top:8px">'
    + '<div class="fitem"><label>' + (en ? 'New password (at least 8 characters)' : '新密碼（最少 8 個字）') + '</label><input id="rs-pass" type="password" autocomplete="new-password"></div>'
    + '</div>'
    + '<div style="margin-top:12px"><button type="button" class="btn btn-red" id="rs-btn">' + (en ? 'Set new password' : '設定新密碼') + '</button></div>'
    + '<div class="answer" id="rs-out" style="display:none"></div>'
    + '</div>'
    + '</div>'
    + '<div id="acct-form-rg" style="display:none">'
    + '<div class="fgrid" style="margin-top:10px">'
    + '<div class="fitem"><label>' + (en ? 'Email' : '電郵') + '</label><input id="rg-email" type="email" autocomplete="email"></div>'
    + '<div class="fitem"><label>' + (en ? 'Password (at least 8 characters)' : '密碼（最少 8 個字）') + '</label><input id="rg-pass" type="password" autocomplete="new-password"></div>'
    + '<div class="fitem"><label>' + (en ? 'Display name (optional)' : '顯示名（可選）') + '</label><input id="rg-name" type="text" maxlength="30" autocomplete="nickname"></div>'
    + '</div>'
    + '<p class="p-note" style="margin-top:10px">' + (en
      ? 'Your email is used only to log you in and to sync your list and profile across your devices.'
      : '你的電郵只會用於登入，以及在你的裝置之間同步你的清單與個人檔案。') + '</p>'
    + '<p class="p-note" style="margin-top:6px">' + (en
      ? 'Password: 8 to 200 characters.'
      : '密碼規則：最少 8 個字，最多 200 個字。') + '</p>'
    + '<label class="consent" style="margin-top:10px"><input type="checkbox" id="rg-terms" style="width:18px;height:18px;flex:none;margin-top:2px"><span>' + (en
      ? 'I have read and agree to the <a href="/terms" style="color:var(--accent);font-weight:700">Terms</a> and <a href="/privacy" style="color:var(--accent);font-weight:700">Privacy Policy</a>.'
      : '我已閱讀並同意<a href="/terms" style="color:var(--accent);font-weight:700">使用條款</a>與<a href="/privacy" style="color:var(--accent);font-weight:700">私隱政策</a>。') + '</span></label>'
    + '<div style="margin-top:12px"><button type="button" class="btn btn-red" id="rg-btn">' + (en ? 'Register' : '註冊') + '</button></div>'
    + '<div class="answer" id="rg-out" style="display:none"></div>'
    + '</div>'
    + '</div>'
    + '</div>'
    + '<div id="acct-in" style="display:none">'
    + '<div class="panel">'
    + '<p style="font-size:15px"><strong id="acct-who"></strong></p>'
    + '<p style="font-size:13.5px;color:var(--dim);margin-top:4px">' + (en
      ? 'Your list and profile sync across the devices you log in on.'
      : '你的清單與個人檔案，會在你登入的裝置之間同步。') + '</p>'
    + '<div style="margin-top:12px"><button type="button" class="btn btn-line" id="lo-btn">' + (en ? 'Log out' : '登出') + '</button></div>'
    + '<p style="margin-top:12px"><a href="/my" style="color:var(--accent);font-weight:700">' + (en ? 'Go to My List →' : '去我的清單 →') + '</a></p>'
    + '</div>'
    + profile
    + '</div>'
    + '<p style="margin-top:16px;font-size:13px;color:var(--dim)">' + (en
      ? 'How we handle your data: <a href="/privacy" style="color:var(--accent);font-weight:700">Privacy</a> · <a href="/terms" style="color:var(--accent);font-weight:700">Terms</a> · <a href="/about" style="color:var(--accent);font-weight:700">About ALLEZ</a>'
      : '我們如何處理你的資料：<a href="/privacy" style="color:var(--accent);font-weight:700">私隱政策</a>・<a href="/terms" style="color:var(--accent);font-weight:700">使用條款</a>・<a href="/about" style="color:var(--accent);font-weight:700">關於 ALLEZ</a>') + '</p>'
    + '</section>';
  return shell.page({
    title: en ? 'ALLEZ — Member account' : 'ALLEZ — 會員帳戶',
    page: 'account', active: '', lang: lang, body: body
  });
}

exports.build = build;
