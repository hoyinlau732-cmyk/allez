// ALLEZ × Sportiverse running-class page (/running-class) — the class
// facts come from Sportiverse's official page
// (https://sportiversehk.com/running-class/, verified 2026-12-15; the
// official page prevails on any conflict). The signup form posts
// DIRECTLY to Sportiverse's own Apps Script backend (same endpoint as
// their site) with source 'ALLEZ' — ALLEZ stores no copy of any
// submission; the source field on every submission tells Sportiverse
// the signup came from ALLEZ.
const shell = require('./shell');

const WA_LINK = 'https://wa.me/85267960300?text=' + encodeURIComponent('你好，我剛剛經 ALLEZ 提交了跑步訓練班2027新一期報名表。');
const TERMS_TRAVEL = 'https://drive.google.com/file/d/1Xgu2Q4tEKytzD4raU8iHYk_ssrYNodfl/view';
const TERMS_PRIVACY = 'https://drive.google.com/file/d/1sgliCg_7QHL8oDyjNLOgUCb8EJyJyGdT/view?usp=sharing';

function escAttr(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function factCell(label, value) {
  return '<div class="fitem"><label>' + label + '</label><div style="font-size:15.5px;font-weight:800">' + value + '</div></div>';
}
function txt(id, label, req, extra) {
  return '<div class="fitem"><label>' + label + (req ? ' *' : '') + '</label><input id="' + id + '" type="text"' + (extra || '') + '></div>';
}
function sel(id, label, opts) {
  // opts: [value, zhLabel, enLabel] — values are the backend's canonical
  // strings and never change with the display language.
  return '<div class="fitem"><label>' + label + ' *</label><select id="' + id + '"><option value="">—</option>'
    + opts.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select></div>';
}

function build(lang, user) {
  const en = lang === 'en';
  const L = function (zh, enT) { return en ? enT : zh; };
  const dates = ['1 月 30 日', '2 月 13 日', '2 月 20 日', '2 月 27 日', '3 月 6 日', '3 月 13 日', '3 月 20 日', '3 月 27 日', '4 月 3 日', '4 月 10 日', '4 月 17 日', '4 月 24 日'];
  const datesEn = ['30 Jan', '13 Feb', '20 Feb', '27 Feb', '6 Mar', '13 Mar', '20 Mar', '27 Mar', '3 Apr', '10 Apr', '17 Apr', '24 Apr'];
  const highlights = [
    ['歡迎新手', 'Welcome beginners', '第一次挑戰馬拉松，或想突破個人最佳，都適合。', 'Whether it is your first marathon or you are chasing a personal best.'],
    ['改善跑姿', 'Better running form', '減少受傷，提升效率。', 'Less injury risk, better efficiency.'],
    ['體能與核心', 'Fitness & core', '打好基礎體能與核心力量，支撐長課與比賽。', 'Build base fitness and core strength to support long runs and race day.'],
    ['個人化計劃', 'Personalised plan', '按個人能力與目標賽事制定個人化訓練計劃。', 'A training plan tailored to your ability and your target race.'],
    ['海外賽道策略', 'Overseas race strategy', '海外賽道策略與補給攻略，比賽日心中有數。', 'Course strategy and fuelling for overseas races, so race day holds no surprises.'],
    ['氣候時差適應', 'Climate & jet lag', '氣候與時差適應貼士，出發前做好準備。', 'Tips on adapting to climate and time zones before you travel.']
  ];
  const member = (user && user.email) ? user : null;
  const emailVal = member ? escAttr(member.email) : '';
  const lockedSection = '<section class="sec" id="rc-form"><div class="sec-head"><h2>' + L('登入後填寫 — 跑步訓練班 2027 新一期', 'Sign in to sign up — Running Class 2027') + '</h2><span class="line"></span></div>'
    + '<div class="panel"><p style="font-size:13.5px;color:var(--dim)">' + L('全期 12 堂 · HK$2,040 · 2027 年 1 月 30 日至 4 月 24 日（逢星期六 16:00–18:00）· 深水埗運動場。', '12 sessions · HK$2,040 · 30 Jan – 24 Apr 2027 (Saturdays 16:00–18:00) · Sham Shui Po Sports Ground.') + '</p>'
    + '<p style="font-size:15px;margin-top:12px"><strong>' + L('報名要先註冊成為 ALLEZ 會員（免費）。', 'Sign-up is for ALLEZ members — registration is free.') + '</strong></p>'
    + '<p style="font-size:14px;margin-top:6px">' + L('註冊後即可填表，報名會直接送到 Sportiverse。', 'Once registered and signed in, fill in the form here — your entry goes straight to Sportiverse.') + '</p>'
    + '<div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-red" href="/account?next=/running-class" style="text-decoration:none">' + L('註冊／登入', 'Register / Sign in') + '</a></div>'
    + '</div></section>';
  const formSection = member ? (''
    + '<section class="sec" id="rc-form"><div class="sec-head"><h2>' + L('報名表格 — 跑步訓練班 2027 新一期', 'Sign-up form — Running Class 2027') + '</h2><span class="line"></span></div>'
    + '<div class="panel"><p style="font-size:13.5px;color:var(--dim)">' + L('全期 12 堂 · HK$2,040 · 2027 年 1 月 30 日至 4 月 24 日（逢星期六 16:00–18:00）· 深水埗運動場。填好提交後，Sportiverse 會以 WhatsApp 聯絡確認名額及付款安排。', '12 sessions · HK$2,040 · 30 Jan – 24 Apr 2027 (Saturdays 16:00–18:00) · Sham Shui Po Sports Ground. After you submit, Sportiverse will confirm your place and payment by WhatsApp.') + '</p>'
    + '<div id="rc-fields">'
    + '<div class="fgrid" style="margin-top:12px">'
    + '<div class="fitem"><label>' + L('電郵', 'Email') + ' *</label><input id="rc-email" type="email" autocomplete="email" value="' + emailVal + '"></div>'
    + '<div class="fitem"><label>' + L('聯絡電話（WhatsApp）', 'Phone (WhatsApp)') + ' *</label><input id="rc-phone" type="tel" autocomplete="tel"></div>'
    + '<div class="fitem"><label>' + L('英文全名', 'Full name (English)') + ' *</label><input id="rc-english_name" type="text" autocomplete="name"></div>'
    + txt('rc-nickname', L('慣用稱呼', 'Preferred name'), false)
    + sel('rc-gender', L('性別', 'Gender'), [['男', '男', 'Male'], ['女', '女', 'Female'], ['其他', '其他', 'Other']].map(function (o) { return [o[0], en ? o[2] : o[1]]; }))
    + '<div class="fitem"><label>' + L('出生日期', 'Date of birth') + ' *</label><input id="rc-dob" type="date"></div>'
    + sel('rc-running_years', L('跑齡', 'Running years'), [['0–1 年', '0–1 年', '0–1 years'], ['2–3 年', '2–3 年', '2–3 years'], ['4 年或以上', '4 年或以上', '4 years or more']].map(function (o) { return [o[0], en ? o[2] : o[1]]; }))
    + sel('rc-first_time', L('是否首次參與 Sportiverse 跑班', 'First time joining a Sportiverse running class?'), [['是，首次參與', '是，首次參與', 'Yes, first time'], ['否，曾參與', '否，曾參與', 'No, I have joined before']].map(function (o) { return [o[0], en ? o[2] : o[1]]; }))
    + sel('rc-past_participation', L('是否曾參與 Sportiverse 旅行團或跑班', 'Have you joined a Sportiverse tour or running class before?'), [['曾參與Sportiverse旅行團', '曾參與 Sportiverse 旅行團', 'Yes — a Sportiverse tour'], ['曾參與Sportiverse跑班', '曾參與 Sportiverse 跑班', 'Yes — a Sportiverse running class'], ['不曾參與', '不曾參與', 'Never joined']].map(function (o) { return [o[0], en ? o[2] : o[1]]; }))
    + txt('rc-target_race', L('目標海外賽事及項目', 'Target overseas race & event'), true, ' placeholder="' + L('例如：東京馬拉松 全馬', 'e.g. Tokyo Marathon, marathon') + '"')
    + '</div>'
    + '<div class="fitem" style="margin-top:14px"><label>' + L('曾參與比賽（可多選）', 'Races you have done (choose all that apply)') + ' *</label><div style="display:flex;gap:8px;flex-wrap:wrap">'
    + [['10K', '10K'], ['半馬', en ? 'Half marathon' : '半馬'], ['全馬', en ? 'Marathon' : '全馬'], ['越野', en ? 'Trail' : '越野'], ['不曾參與', en ? 'None yet' : '不曾參與']].map(function (o) {
      return '<button type="button" class="chip rc-exp-chip" data-v="' + o[0] + '">' + o[1] + '</button>';
    }).join('')
    + '</div></div>'
    + '<div class="fgrid" style="margin-top:14px">'
    + txt('rc-pb_5k', '5km PB', false, ' placeholder="24:30"')
    + txt('rc-pb_10k', '10km PB', false, ' placeholder="49:59"')
    + txt('rc-pb_half', L('半馬 PB', 'Half marathon PB'), false, ' placeholder="1:49:59"')
    + txt('rc-pb_full', L('全馬 PB', 'Marathon PB'), false, ' placeholder="3:59:59"')
    + txt('rc-goal', L('預期目標', 'Your goal'), false)
    + txt('rc-injury', L('傷患（如有）', 'Injuries (if any)'), false)
    + txt('rc-promo_code', L('優惠碼', 'Promo code'), false)
    + '</div>'
    + '<div class="fitem" style="margin-top:14px"><label>' + L('其他查詢及期望', 'Other questions or expectations') + '</label><textarea id="rc-other" rows="3" style="width:100%"></textarea></div>'
    + '<div style="display:none" aria-hidden="true"><input type="text" id="rc-website" name="website" tabindex="-1" autocomplete="off"></div>'
    + '<p class="p-note" style="margin-top:14px">' + L('提交即表示同意我們以 WhatsApp 及電郵就本課程聯絡你。付款安排將於 WhatsApp 確認名額時提供。', 'By submitting you agree that we may contact you about this class by WhatsApp and email. Payment details are provided when your place is confirmed on WhatsApp.') + '</p>'
    + '<p style="font-size:13px;margin-top:8px"><a href="' + TERMS_TRAVEL + '" target="_blank" rel="noopener">' + L('旅遊細則及責任條款', 'Travel terms & liability') + '</a> · <a href="' + TERMS_PRIVACY + '" target="_blank" rel="noopener">' + L('個人資料收集條款', 'Personal data collection terms') + '</a></p>'
    + '<div style="margin-top:14px"><button type="button" class="btn btn-red" id="rc-submit">' + L('提交報名', 'Submit') + '</button></div>'
    + '<div class="answer" id="rc-out" style="display:none"></div>'
    + '</div>'
    + '<div id="rc-done" style="display:none"><p style="font-size:15px"><strong>' + L('已收到你的報名！', 'We have your sign-up!') + '</strong></p>'
    + '<p style="font-size:14px;margin-top:6px">' + L('Sportiverse 會以 WhatsApp 聯絡確認名額及付款安排。', 'Sportiverse will confirm your place and payment by WhatsApp.') + '</p>'
    + '<div style="margin-top:12px"><a class="btn btn-red" href="' + WA_LINK + '" target="_blank" rel="noopener" style="text-decoration:none">' + L('WhatsApp 6796 0300', 'WhatsApp 6796 0300') + '</a></div></div>'
    + '</div></section>'
  ) : lockedSection;
  const body = '<section class="sec" style="margin-top:26px"><div class="sec-head"><h2>' + L('Sportiverse 跑步訓練班 2027 新一期', 'Sportiverse Running Class — 2027 New Term') + '</h2><span class="line"></span></div>'
    + '<p class="sec-sub">' + L('為海外馬拉松備戰 — 前香港田徑代表隊教練尹焯熙指導，助教劉晧賢協助。12 堂系統訓練，打好基礎、改善跑姿。', 'Prepare for an overseas marathon — coached by former Hong Kong team coach Hei Sir Wan, assisted by Bryan Lau. Twelve structured sessions to build your base and improve your form.') + '</p>'
    + '<figure class="racephoto" style="margin:0 0 16px"><img src="/img/rc-hero.jpg" alt="' + L('跑步訓練班學員黃昏時在深水埗運動場跑道上合照', 'Running-class students in a group photo at dusk on the track at Sham Shui Po Sports Ground') + '" width="900" height="675" style="width:100%;height:auto"><figcaption>' + L('相片：Sportiverse', 'Photo: Sportiverse') + '</figcaption></figure>'
    + '<div class="panel"><div class="fgrid">'
    + factCell(L('日期', 'Dates'), L('2027 年 1 月 30 日至 4 月 24 日（全期 12 堂）', '30 Jan – 24 Apr 2027 (12 sessions)'))
    + factCell(L('時間', 'Time'), L('逢星期六 16:00–18:00', 'Saturdays 16:00–18:00'))
    + factCell(L('地點', 'Venue'), L('深水埗運動場', 'Sham Shui Po Sports Ground'))
    + factCell(L('學費', 'Fee'), L('HK$2,040（全期 12 堂）', 'HK$2,040 (all 12 sessions)'))
    + '</div><div style="margin-top:14px"><a class="btn btn-red" href="#rc-form" style="text-decoration:none">' + L('報名', 'Sign up') + '</a></div></div>'
    + '</section>'
    + '<section class="sec"><div class="sec-head"><h2>' + L('課程亮點', 'Highlights') + '</h2><span class="line"></span></div><div class="grid">'
    + highlights.map(function (h) {
      return '<div class="panel" style="margin:0"><div style="font-weight:900;font-size:15.5px">' + (en ? h[1] : h[0]) + '</div><div style="font-size:13.5px;margin-top:4px">' + (en ? h[3] : h[2]) + '</div></div>';
    }).join('')
    + '</div>'
    + '<figure class="racephoto" style="margin:14px auto 0;max-width:480px"><img src="/img/rc-session.jpg" alt="' + L('跑步訓練班學員在運動場跑道上熱身', 'Running-class students warming up on the track') + '" width="720" height="960" loading="lazy" style="width:100%;height:auto"><figcaption>' + L('相片：Sportiverse', 'Photo: Sportiverse') + '</figcaption></figure>'
    + '</section>'
    + '<section class="sec"><div class="sec-head"><h2>' + L('上課日期（全期 12 堂）', 'Session dates (12 sessions)') + '</h2><span class="line"></span></div>'
    + '<div class="panel"><div style="display:flex;gap:8px;flex-wrap:wrap">'
    + (en ? datesEn : dates).map(function (d) { return '<span class="chip" style="cursor:default">' + (en ? d + ' (Sat)' : d + '（六）') + '</span>'; }).join('')
    + '</div><p class="p-note">' + L('註：2 月 6 日（星期六）為農曆年初一假期，停課。', 'Note: Sat 6 Feb is the Lunar New Year holiday — no session.') + '</p></div></section>'
    + '<section class="sec"><div class="sec-head"><h2>' + L('教練團隊', 'Coaches') + '</h2><span class="line"></span></div><div class="grid">'
    + '<div class="panel" style="margin:0"><img src="/img/rc-coach-hei.jpg" alt="' + L('主教練尹焯熙比賽中', 'Head coach Hei Wan in a race') + '" width="900" height="600" loading="lazy" style="width:100%;aspect-ratio:4/3;object-fit:cover;object-position:center 36%;border-radius:8px;display:block;margin-bottom:10px"><div style="font-weight:900;font-size:16px">' + L('尹焯熙 Hei Sir（主教練）', 'Hei Sir Wan (Head coach)') + '</div>'
    + '<div style="font-size:13.5px;margin-top:6px">' + L('Forza 跑會總教練、前香港田徑代表隊、2018 年男子馬拉松香港排名第二。', 'Head coach of Forza Running Club, former Hong Kong athletics team member, Hong Kong men\'s marathon No. 2 in 2018.') + '</div>'
    + '<div style="font-size:13.5px;margin-top:4px">' + L('個人最佳：半馬 1:07:50 · 馬拉松 2:27:26', 'PBs: half marathon 1:07:50 · marathon 2:27:26') + '</div></div>'
    + '<div class="panel" style="margin:0"><img src="/img/rc-coach-bryan.jpg" alt="' + L('助教劉晧賢在肯亞公路跑步', 'Assistant coach Bryan Lau running on a road in Kenya') + '" width="420" height="560" loading="lazy" style="width:100%;aspect-ratio:4/3;object-fit:cover;object-position:center 25%;border-radius:8px;display:block;margin-bottom:10px"><div style="font-weight:900;font-size:16px">' + L('劉晧賢 Bryan Sir（助教）', 'Bryan Lau (Assistant coach)') + '</div>'
    + '<div style="font-size:13.5px;margin-top:6px">' + L('Sportiverse 形象大使｜跑步教練。', 'Sportiverse ambassador | running coach.') + '</div>'
    + '<div style="font-size:13.5px;margin-top:4px">' + L('新晉中長跑運動員，專項 800 米、1,500 米。', 'Middle-distance runner specialising in the 800m and 1,500m.') + '</div></div>'
    + '</div>'
    + '<div class="panel" style="margin-top:16px"><p style="font-size:15px"><strong>' + L('學員優惠', 'Student perks') + '</strong></p>'
    + '<div style="font-size:13.5px;margin-top:6px">' + L('參加者獲 Sportiverse 跑步背心一件。享海外跑步團及馬拉松套票優先報名及優惠價（馬拉松套票由合作伙伴安排）。', 'Each participant receives a Sportiverse running vest, plus priority booking and member prices for overseas running tours and marathon packages (marathon packages are arranged by partners).') + '</div></div>'
    + '</section>'
    + '<section class="sec"><div class="panel"><p style="font-size:14.5px">' + L('在本頁填表報名，Sportiverse 會直接收到你的報名。', 'Sign up on this page and Sportiverse will receive your application directly.') + '</p></div></section>'
    + formSection
    + '<section class="sec"><div class="sec-head"><h2>' + L('備註', 'Notes') + '</h2><span class="line"></span></div>'
    + '<div class="panel"><div style="font-size:13.5px">'
    + '<p>' + L('本課程非官方活動，與香港田徑總會及渣打香港馬拉松無關。', 'This class is not an official event and is not affiliated with the Hong Kong, China Association of Athletics Affiliates or the Standard Chartered Hong Kong Marathon.') + '</p>'
    + '<p style="margin-top:6px">' + L('提交報名表後，Sportiverse 會以 WhatsApp 聯絡確認名額及付款安排；付款以直接過數方式處理，戶口資料將於確認時提供。', 'After you submit, Sportiverse will confirm your place and payment by WhatsApp. Payment is by direct transfer; account details are provided at confirmation.') + '</p>'
    + '</div></div></section>';
  return shell.page({
    title: en ? 'ALLEZ — Sportiverse Running Class 2027' : 'ALLEZ — Sportiverse 跑步訓練班 2027 新一期',
    page: 'running-class', active: 'running-class', lang: lang, body: body, path: '/running-class',
    desc: en ? 'Sportiverse Running Class 2027 in Sham Shui Po: 12 Saturday sessions coached by Hei Sir Wan — sign up on ALLEZ.' : 'Sportiverse 跑步訓練班 2027 新一期：深水埗運動場，逢星期六上課，全期 12 堂，尹焯熙主教練 — 在 ALLEZ 報名。'
  });
}

exports.build = build;
