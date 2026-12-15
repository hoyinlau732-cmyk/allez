// ALLEZ member account page — register / log in / log out, the display
// name, and the member Profile section (Runnet-inspired but light: a
// running profile only — ALLEZ never collects entry-form data such as
// address, emergency contact or ID). Every profile field is optional.
// Accounts are OPTIONAL (v1): guests keep full access to everything; an
// account only syncs 我的清單 and the personal profile across the
// member's devices. The forms are static HTML here; the shared client
// script (shell.js) checks the session via /api/auth/me and shows the
// right panel. No password reset exists in v1 (email sending is not
// live yet) and nothing on this page promises one.
const shell = require('./shell');

function pbRow(en, k, label) {
  return '<div class="fitem"><label>' + label + (en ? ' PB (h/m/s)' : ' PB（時／分／秒）') + '</label><div class="timerow">'
    + '<input id="pf-pb-' + k + '-h" type="number" min="0" max="99" placeholder="' + (en ? 'h' : '時') + '">'
    + '<input id="pf-pb-' + k + '-m" type="number" min="0" max="59" placeholder="' + (en ? 'm' : '分') + '">'
    + '<input id="pf-pb-' + k + '-s" type="number" min="0" max="59" placeholder="' + (en ? 's' : '秒') + '"></div></div>';
}
function chip(id, v, label) {
  return '<button type="button" class="chip pf-chip" data-g="' + id + '" data-v="' + v + '">' + label + '</button>';
}

function build(lang) {
  const en = lang === 'en';
  const thisYear = new Date().getFullYear();
  const profile = '<div class="panel" style="margin-top:16px">'
    + '<p style="font-size:15px"><strong>' + (en ? 'Profile' : '個人檔案') + '</strong></p>'
    + '<p id="pf-hint" style="font-size:13.5px;color:var(--dim);margin-top:4px"></p>'
    + '<div class="fgrid" style="margin-top:10px">'
    + '<div class="fitem"><label>' + (en ? 'Display name' : '顯示名') + '</label><input id="acct-name" type="text" maxlength="30"></div>'
    + '<div class="fitem"><label>' + (en ? 'Gender' : '性別') + '</label><select id="pf-gender"><option value="">—</option><option value="male">' + (en ? 'Male' : '男') + '</option><option value="female">' + (en ? 'Female' : '女') + '</option></select></div>'
    + '<div class="fitem"><label>' + (en ? 'Birth year' : '出生年份') + '</label><input id="pf-birthyear" type="number" min="1900" max="' + thisYear + '" placeholder="' + (en ? 'e.g. 1995' : '例如 1995') + '"></div>'
    + '<div class="fitem"><label>' + (en ? 'Running years' : '跑齡') + '</label><select id="pf-runyears"><option value="">—</option><option value="lt1">' + (en ? 'Under 1 year' : '少於 1 年') + '</option><option value="y1-3">' + (en ? '1–3 years' : '1–3 年') + '</option><option value="y3-5">' + (en ? '3–5 years' : '3–5 年') + '</option><option value="y5p">' + (en ? '5+ years' : '5 年以上') + '</option></select></div>'
    + '</div>'
    + '<div style="margin-top:10px"><button type="button" class="btn btn-line" id="acct-name-btn">' + (en ? 'Save display name' : '儲存顯示名') + '</button></div>'
    + '<div class="fgrid" style="margin-top:14px">'
    + pbRow(en, '5k', '5K') + pbRow(en, '10k', '10K') + pbRow(en, 'half', en ? 'Half marathon' : '半馬') + pbRow(en, 'marathon', en ? 'Marathon' : '全馬')
    + '</div>'
    + '<div class="fitem" style="margin-top:14px"><label>' + (en ? 'Distances you want to run' : '主要想跑的距離') + '</label><div style="display:flex;gap:8px;flex-wrap:wrap">'
    + chip('pf-dists', '5k', '5K') + chip('pf-dists', '10k', '10K') + chip('pf-dists', 'half', en ? 'Half marathon' : '半馬') + chip('pf-dists', 'full', en ? 'Marathon' : '全馬') + chip('pf-dists', 'trail', en ? 'Trail' : '越野')
    + '</div></div>'
    + '<div class="fitem" style="margin-top:14px"><label>' + (en ? 'Regions you are interested in' : '有興趣的地區') + '</label><div style="display:flex;gap:8px;flex-wrap:wrap">'
    + chip('pf-regions', 'hong_kong', en ? 'Hong Kong' : '香港') + chip('pf-regions', 'japan', en ? 'Japan' : '日本') + chip('pf-regions', 'taiwan', en ? 'Taiwan' : '台灣') + chip('pf-regions', 'other', en ? 'Other' : '其他')
    + '</div></div>'
    + '<div style="margin-top:16px"><label style="display:flex;gap:8px;align-items:center;font-size:14px;font-weight:700;cursor:pointer"><input type="checkbox" id="pf-emailrem" style="width:18px;height:18px">' + (en ? 'Email reminders' : '想收到電郵提醒') + '</label>'
    + '<p class="p-note">' + (en
      ? 'Entry-opening and deadline reminders by email — coming soon; this takes effect once it launches.'
      : '報名開放與截止的電郵提醒 — 功能準備中，開通之後才生效。') + '</p></div>'
    + '<div style="margin-top:14px"><button type="button" class="btn btn-red" id="pf-save">' + (en ? 'Save profile' : '儲存個人檔案') + '</button></div>'
    + '<div class="answer" id="pf-msg" style="display:none"></div>'
    + '<div class="answer" id="acct-msg" style="display:none"></div>'
    + '</div>';
  const body = '<section class="sec" style="margin-top:26px"><div class="sec-head"><h2>' + (en ? 'Member account' : '會員帳戶') + '</h2><span class="line"></span></div>'
    + '<div id="acct-out">'
    + '<div class="panel">'
    + '<p style="font-size:15px"><strong>' + (en ? 'Log in' : '登入') + '</strong></p>'
    + '<div class="fgrid" style="margin-top:10px">'
    + '<div class="fitem"><label>' + (en ? 'Email' : '電郵') + '</label><input id="li-email" type="email" autocomplete="email"></div>'
    + '<div class="fitem"><label>' + (en ? 'Password' : '密碼') + '</label><input id="li-pass" type="password" autocomplete="current-password"></div>'
    + '</div>'
    + '<div style="margin-top:12px"><button type="button" class="btn btn-red" id="li-btn">' + (en ? 'Log in' : '登入') + '</button></div>'
    + '<div class="answer" id="li-out" style="display:none"></div>'
    + '</div>'
    + '<div class="panel" style="margin-top:16px">'
    + '<p style="font-size:15px"><strong>' + (en ? 'No account yet? Register' : '未有帳戶？登記') + '</strong></p>'
    + '<div class="fgrid" style="margin-top:10px">'
    + '<div class="fitem"><label>' + (en ? 'Email' : '電郵') + '</label><input id="rg-email" type="email" autocomplete="email"></div>'
    + '<div class="fitem"><label>' + (en ? 'Password (at least 8 characters)' : '密碼（最少 8 個字）') + '</label><input id="rg-pass" type="password" autocomplete="new-password"></div>'
    + '<div class="fitem"><label>' + (en ? 'Display name (optional)' : '顯示名（可選）') + '</label><input id="rg-name" type="text" maxlength="30" autocomplete="nickname"></div>'
    + '</div>'
    + '<p class="p-note" style="margin-top:10px">' + (en
      ? 'Your email is used only to log you in and to sync your list and profile across your devices.'
      : '你的電郵只會用於登入，以及在你的裝置之間同步你的清單與個人檔案。') + '</p>'
    + '<div style="margin-top:12px"><button type="button" class="btn btn-red" id="rg-btn">' + (en ? 'Register' : '登記') + '</button></div>'
    + '<div class="answer" id="rg-out" style="display:none"></div>'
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
    + '</section>';
  return shell.page({
    title: en ? 'ALLEZ — Member account' : 'ALLEZ — 會員帳戶',
    page: 'account', active: '', lang: en ? 'en' : 'zh', body: body
  });
}

exports.build = build;
