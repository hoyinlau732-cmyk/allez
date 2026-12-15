// ALLEZ member account page — register / log in / log out, plus the
// display-name field. Accounts are OPTIONAL (v1): guests keep full access
// to everything; an account only syncs 我的清單 and the personal profile
// across the member's devices. The forms are static HTML here; the shared
// client script (shell.js) checks the session via /api/auth/me and shows
// the right panel. No password reset exists in v1 (email sending is not
// live yet) and nothing on this page promises one.
const shell = require('./shell');

function build(lang) {
  const en = lang === 'en';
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
      : '你嘅電郵只會用嚟登入，同埋喺你嘅裝置之間同步你嘅清單同個人檔案。') + '</p>'
    + '<div style="margin-top:12px"><button type="button" class="btn btn-red" id="rg-btn">' + (en ? 'Register' : '登記') + '</button></div>'
    + '<div class="answer" id="rg-out" style="display:none"></div>'
    + '</div>'
    + '</div>'
    + '<div id="acct-in" style="display:none">'
    + '<div class="panel">'
    + '<p style="font-size:15px"><strong id="acct-who"></strong></p>'
    + '<p style="font-size:13.5px;color:var(--dim);margin-top:4px">' + (en
      ? 'Your list and profile sync across the devices you log in on.'
      : '你嘅清單同個人檔案，會喺你登入嘅裝置之間同步。') + '</p>'
    + '<div class="fgrid" style="margin-top:10px">'
    + '<div class="fitem"><label>' + (en ? 'Display name' : '顯示名') + '</label><input id="acct-name" type="text" maxlength="30"></div>'
    + '</div>'
    + '<div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn btn-line" id="acct-name-btn">' + (en ? 'Save display name' : '儲存顯示名') + '</button><button type="button" class="btn btn-line" id="lo-btn">' + (en ? 'Log out' : '登出') + '</button></div>'
    + '<div class="answer" id="acct-msg" style="display:none"></div>'
    + '<p style="margin-top:12px"><a href="/my" style="color:var(--accent);font-weight:700">' + (en ? 'Go to My List →' : '去我的清單 →') + '</a></p>'
    + '</div>'
    + '</div>'
    + '</section>';
  return shell.page({
    title: en ? 'ALLEZ — Member account' : 'ALLEZ — 會員帳戶',
    page: 'account', active: '', lang: en ? 'en' : 'zh', body: body
  });
}

exports.build = build;
