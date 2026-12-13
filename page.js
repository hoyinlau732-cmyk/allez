// ALLEZ frontend page, served by server.js at /
// Design mirrors the ALLEZ calendar's current design system:
// grey-green background, sport-coloured cards, sticky filter toolbar,
// numbered sections, personal-filter area.
module.exports = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ALLEZ — 全世界比賽，一站睇晒</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;800;900&family=Noto+Sans+TC:wght@400;500;700;900&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #f2f4f0; --surface: #ffffff; --surface-alt: #e9ece5;
    --text: #171a16; --dim: #545b52;
    --border: #d8dcd2; --border-strong: #b9beb0;
    --accent: #d92323; --accent-soft: #fbe9e9; --accent-bright: #ff6b64; --on-accent: #ffffff;
    --ink: #10130e; --on-ink: #f5f7f1;
    --radius: 12px;
    --shadow-card: 0 1px 2px rgba(16,19,14,.05), 0 8px 24px -16px rgba(16,19,14,.25);
    --shadow-pop: 0 2px 4px rgba(16,19,14,.06), 0 16px 40px -16px rgba(16,19,14,.35);
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg: #131511; --surface: #1f211d; --surface-alt: #2b2d27;
      --text: #f2f3ed; --dim: #a9aea1;
      --border: #3b3e36; --border-strong: #4a4d43;
      --accent: #ff5147; --accent-soft: #3d1d1b; --accent-bright: #ff6b64;
      --ink: #f2f3ed; --on-ink: #14160f;
    }
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { font-family: "Noto Sans TC", "PingFang HK", "Microsoft JhengHei", system-ui, sans-serif; color: var(--text); background: var(--bg); line-height: 1.6; }
  .fd { font-family: "Archivo", "Noto Sans TC", sans-serif; }
  .wrap { max-width: 72rem; margin: 0 auto; padding: 0 16px; }
  @media (min-width: 640px) { .wrap { padding: 0 24px; } }
  @media (min-width: 1024px) { .wrap { padding: 0 32px; } }

  /* ---------- Hero ---------- */
  .hero { background: var(--ink); color: var(--on-ink); position: relative; overflow: hidden; }
  .hero:before { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(-45deg, rgba(255,255,255,0.045) 0 2px, transparent 2px 26px); pointer-events: none; }
  @media (prefers-color-scheme: dark) { .hero:before { background: repeating-linear-gradient(-45deg, rgba(0,0,0,0.05) 0 2px, transparent 2px 26px); } }
  .hero:after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 4px; background: var(--accent); }
  .hero-in { position: relative; padding: 30px 0 26px; }
  .hero-top { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap; }
  .wordmark { font-size: 60px; line-height: 1; font-weight: 900; letter-spacing: 2px; }
  @media (min-width: 640px) { .wordmark { font-size: 72px; } }
  .wordmark .dot { color: var(--accent); }
  .subtitle { opacity: .7; font-size: 14px; margin-top: 10px; max-width: 520px; }
  .hero-stats { display: flex; gap: 34px; }
  .hero-stats .lab { font-size: 12px; opacity: .5; letter-spacing: 1px; }
  .hero-stats .num { font-size: 30px; font-weight: 900; line-height: 1.15; }
  .hero-cd { border-top: 1px solid rgba(127,127,127,.25); margin-top: 28px; padding-top: 22px; display: flex; gap: 26px; align-items: center; flex-wrap: wrap; }
  .hero-nav { border-top: 1px solid rgba(127,127,127,.25); margin-top: 22px; padding-top: 18px; display: flex; gap: 10px; flex-wrap: wrap; }
  .hero-nav a { color: var(--on-ink); text-decoration: none; font-size: 14px; font-weight: 700; padding: 8px 16px; border: 1px solid rgba(255,255,255,.35); border-radius: 999px; }
  .hero-nav a:active { background: rgba(255,255,255,.12); }
  .hero-nav a.hn-hot { background: var(--accent); border-color: var(--accent); color: #fff; }
  .hn-new { font-size: 11px; background: #fff; color: var(--accent); border-radius: 4px; padding: 1px 5px; margin-left: 4px; vertical-align: 2px; }
  /* ---------- hero doors ---------- */
  .doors { display: grid; grid-template-columns: 1fr; gap: 10px; margin-top: 26px; }
  @media (min-width: 768px) { .doors { grid-template-columns: 1fr 1fr 1fr; } }
  .door { display: block; text-decoration: none; color: var(--on-ink); border: 1px solid rgba(127,127,127,.45); border-radius: var(--radius); padding: 16px 18px; background: rgba(127,127,127,.10); }
  .door:active { background: rgba(127,127,127,.22); }
  .door .dt { font-size: 19px; font-weight: 900; }
  .door .ds { font-size: 13px; opacity: .72; margin-top: 3px; }
  .door .go { color: var(--accent-bright); font-weight: 800; font-size: 13px; margin-top: 8px; display: inline-block; }
  /* ---------- first race (beginner) ---------- */
  .first-panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-card); padding: 20px; }
  @media (min-width: 640px) { .first-panel { padding: 24px; } }
  .first-panel h3 { font-size: 17px; font-weight: 900; margin-bottom: 8px; }
  .first-panel p { font-size: 14.5px; }
  .first-steps { margin: 8px 0 0 20px; font-size: 14.5px; }
  .first-steps li { margin-bottom: 7px; }
  .first-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
  .first-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; border: 1px solid var(--border); border-radius: 10px; padding: 12px 14px; }
  .first-row .nm { font-weight: 800; font-size: 15px; }
  .first-row .meta { color: var(--dim); font-size: 12.5px; }
  .first-row .lk { margin-left: auto; }
  .sec { scroll-margin-top: 14px; }
  .eyebrow { color: var(--accent-bright); text-transform: uppercase; letter-spacing: 2px; font-size: 12px; font-weight: 800; display: flex; align-items: center; gap: 8px; }
  .eyebrow .rdot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); display: inline-block; }
  .cd-name { font-size: 24px; font-weight: 900; margin-top: 4px; }
  .cd-sub { opacity: .65; font-size: 13px; margin-top: 2px; }
  .cd-big { font-size: 72px; font-weight: 900; line-height: 1; }
  @media (min-width: 640px) { .cd-big { font-size: 96px; } }
  .cd-big small { font-size: 28px; font-weight: 800; }
  .btn { cursor: pointer; border: none; border-radius: 999px; font-family: inherit; font-weight: 700; display: inline-block; text-decoration: none; }
  .btn-red { background: var(--accent); color: var(--on-accent); padding: 11px 20px; font-size: 14.5px; }
  .btn-red:disabled { opacity: .55; cursor: wait; }
  .btn-ghostw { background: transparent; color: inherit; border: 1px solid rgba(127,127,127,.5); padding: 10px 18px; font-size: 14.5px; }
  .btn-ink { background: var(--ink); color: var(--on-ink); padding: 8px 16px; font-size: 13.5px; }
  .btn-line { background: var(--surface); color: var(--text); border: 1px solid var(--border-strong); padding: 8px 16px; font-size: 13.5px; }
  .btn-line:disabled { opacity: .55; cursor: wait; }
  .btn-pkg { background: var(--accent-soft); color: var(--accent); border: 1px solid var(--accent); padding: 8px 16px; font-size: 13.5px; }

  /* ---------- checked line ---------- */
  .checked { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 0 2px; color: var(--dim); font-size: 13px; }

  /* ---------- sticky filter toolbar ---------- */
  .toolbar { position: sticky; top: 0; z-index: 30; background: color-mix(in srgb, var(--bg) 95%, transparent); backdrop-filter: blur(8px); border-bottom: 1px solid var(--border); padding: 12px 0 14px; margin-top: 10px; }
  .tb-row1 { display: flex; align-items: center; gap: 10px; }
  .tb-title { font-weight: 900; font-size: 15px; display: flex; align-items: center; gap: 7px; }
  .tb-title .bar { width: 10px; height: 10px; border-radius: 3px; background: var(--accent); display: inline-block; }
  .tb-count { color: var(--dim); font-size: 13.5px; }
  .tb-clear { margin-left: auto; background: none; border: none; color: var(--accent); font-weight: 800; font-size: 13.5px; cursor: pointer; font-family: inherit; display: none; }
  #tb-toggle { display: none; align-items: center; gap: 6px; background: var(--surface); border: 1px solid var(--border-strong); color: var(--text); border-radius: 999px; padding: 6px 13px; font-size: 13px; font-weight: 800; cursor: pointer; font-family: inherit; }
  .tb-badge { display: none; background: var(--accent); color: var(--on-accent); border-radius: 999px; font-size: 11px; font-weight: 800; min-width: 18px; height: 18px; padding: 0 5px; align-items: center; justify-content: center; }
  @media (max-width: 760px) {
    #tb-toggle { display: inline-flex; margin-left: auto; }
    .tb-clear { margin-left: 6px; }
    #filter-body { display: none; }
    .toolbar.open #filter-body { display: block; }
  }
  .chips { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  .chip { min-height: 36px; padding: 6px 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--dim); font-size: 13.5px; font-weight: 700; cursor: pointer; font-family: inherit; display: inline-flex; align-items: center; gap: 7px; }
  .chip .cdot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
  .chip.on { background: var(--ink); color: var(--on-ink); border-color: var(--ink); }
  .toggles { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  .toggle { padding: 7px 15px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--dim); font-size: 13.5px; font-weight: 700; cursor: pointer; font-family: inherit; }
  .toggle.on { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
  .tb-selects { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  .tb-selects select { flex: 1 1 150px; }
  .tb-label { align-self: center; font-size: 12.5px; font-weight: 800; color: var(--dim); margin-right: 2px; }
  select, input, textarea { width: 100%; padding: 9px 12px; border: 1px solid var(--border); border-radius: 10px; font-size: 14px; font-family: inherit; background: var(--surface); color: var(--text); }
  textarea { min-height: 48px; resize: vertical; }

  /* ---------- rankings ---------- */
  .rk-tablewrap { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); box-shadow: var(--shadow-card); }
  table.rk { width: 100%; border-collapse: collapse; font-size: 14px; }
  table.rk th { text-align: left; font-size: 12px; letter-spacing: 1px; color: var(--dim); padding: 10px 14px; border-bottom: 1px solid var(--border); background: var(--surface-alt); white-space: nowrap; }
  table.rk td { padding: 8px 14px; border-bottom: 1px solid var(--border); vertical-align: top; }
  table.rk tr:last-child td { border-bottom: none; }
  table.rk td.rk-rank { font-weight: 900; width: 52px; }
  table.rk td.rk-res { font-weight: 800; white-space: nowrap; font-variant-numeric: tabular-nums; }
  table.rk td.rk-meta { color: var(--dim); font-size: 12.5px; }
  .rk-src { color: var(--dim); font-size: 12.5px; margin-top: 10px; }
  .rk-src a { color: var(--ink); font-weight: 700; }
  .rk-attr { border: 1px solid var(--accent); background: var(--accent-soft); border-radius: var(--radius); padding: 12px 16px; font-size: 13.5px; margin-bottom: 14px; }
  .rk-linkcard { display: block; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-card); padding: 18px 20px; text-decoration: none; color: var(--text); margin-bottom: 12px; }
  .rk-linkcard .t { font-weight: 900; font-size: 16px; }
  .rk-linkcard .go { color: var(--accent); font-weight: 800; font-size: 13px; margin-top: 6px; display: inline-block; }

  /* ---------- sections ---------- */
  .sec { margin-top: 40px; }
  .sec-head { display: flex; align-items: baseline; gap: 12px; margin-bottom: 6px; }
  .sec-no { color: var(--accent); font-weight: 900; font-size: 22px; }
  .sec-head h2 { font-size: 24px; font-weight: 900; }
  .sec-head .line { flex: 1; border-top: 1px solid var(--border); transform: translateY(-4px); }
  .sec-sub { color: var(--dim); font-size: 13.5px; margin-bottom: 16px; max-width: 720px; }

  /* ---------- race cards ---------- */
  .grid { display: grid; grid-template-columns: 1fr; gap: 14px; }
  @media (min-width: 1024px) { .grid { grid-template-columns: 1fr 1fr; } }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-card); padding: 20px; display: flex; gap: 16px; }
  @media (min-width: 640px) { .card { padding: 24px; } }
  @media (min-width: 1024px) { .card:hover { box-shadow: var(--shadow-pop); } }
  .datebox { flex: 0 0 56px; width: 56px; border-radius: 10px; text-align: center; padding: 10px 2px 8px; height: fit-content; }
  .datebox .d { font-size: 30px; font-weight: 900; line-height: 1; }
  .datebox .m { font-size: 12px; font-weight: 800; margin-top: 3px; }
  .datebox.tbc { font-size: 12px; font-weight: 800; line-height: 1.5; padding: 12px 4px; }
  .card-main { flex: 1; min-width: 0; }
  .card h3 { font-size: 18px; font-weight: 900; line-height: 1.35; }
  .card .en { color: var(--dim); font-size: 12.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .badges { display: flex; gap: 6px; flex-wrap: wrap; margin: 9px 0 4px; }
  .badge { font-size: 11.5px; font-weight: 800; padding: 2.5px 9px; border-radius: 999px; white-space: nowrap; }
  .badge-sport { color: #fff; }
  .badge-region { border: 1px solid var(--border-strong); color: var(--dim); }
  .badge-type { background: var(--surface-alt); color: var(--dim); }
  .b-open { background: #e2f4e5; color: #14702e; }
  .b-closed { background: var(--surface-alt); color: var(--dim); }
  .b-tbc { background: #fdf0d3; color: #8a5f00; }
  @media (prefers-color-scheme: dark) { .b-open { background: #17351d; color: #7ed492; } .b-tbc { background: #3d2f08; color: #f0c75e; } }
  .fields { margin-top: 6px; }
  .field { display: flex; gap: 10px; font-size: 13.5px; padding: 6px 0; border-top: 1px solid var(--border); }
  .field:first-child { border-top: none; }
  .field .k { flex: 0 0 48px; color: var(--dim); font-size: 12.5px; padding-top: 1px; }
  .field .v { flex: 1; min-width: 0; }
  .urgent { color: var(--accent); font-weight: 800; }
  .fromnow { color: var(--accent); font-weight: 700; }
  .cert { margin-top: 8px; font-size: 11px; line-height: 1.65; color: var(--dim); }
  .card-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; }
  .guide { display: none; background: var(--surface-alt); border-radius: 10px; padding: 13px 15px; font-size: 13.5px; margin-top: 12px; }
  .guide ol { margin-left: 18px; }
  .guide li { margin-bottom: 5px; }
  .askbox { display: none; margin-top: 12px; }
  .askbox .rowin { display: flex; gap: 8px; }
  .askbox input { flex: 1; }
  .askans { display: none; background: var(--surface-alt); border-radius: 10px; padding: 13px 15px; font-size: 13.5px; margin-top: 10px; }
  /* ---------- participant comments ---------- */
  .cmtbox { display: none; margin-top: 12px; }
  .cmt { border-top: 1px solid var(--border); padding: 10px 0; }
  .cmt:first-child { border-top: none; padding-top: 2px; }
  .cmt .meta { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 12.5px; color: var(--dim); }
  .cmt .nm { font-weight: 800; color: var(--text); font-size: 13.5px; }
  .cmt .tag { background: var(--accent-soft); color: var(--accent); font-weight: 800; font-size: 11px; padding: 1px 8px; border-radius: 999px; }
  .cmt .tx { font-size: 13.5px; margin-top: 3px; white-space: pre-wrap; word-break: break-word; }
  .cmt-empty { font-size: 13.5px; color: var(--dim); background: var(--surface-alt); border-radius: 10px; padding: 12px 14px; }
  .cmtform { margin-top: 12px; display: flex; flex-direction: column; gap: 8px; }
  .cmtform .rowin { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  .cmtform .rowin input { flex: 1 1 140px; width: auto; }
  .cmtform .rowin select { flex: 0 1 150px; width: auto; }
  .cmtform .hint { font-size: 12px; color: var(--dim); }
  .cmt-msg { font-size: 13px; color: var(--dim); }
  .cmt .stars { color: var(--accent); font-size: 12.5px; letter-spacing: 1px; }
  .cmt-avg { font-size: 13px; color: var(--dim); padding: 2px 0 8px; }
  .cmt-avg .stars { color: var(--accent); letter-spacing: 1px; }
  .starpick { display: flex; gap: 2px; align-items: center; }
  .starpick .lbl { font-size: 12.5px; color: var(--dim); margin-right: 4px; }
  .starpick button { background: none; border: none; font-size: 22px; line-height: 1; cursor: pointer; color: var(--border); padding: 2px; font-family: inherit; }
  .starpick button.on { color: var(--accent); }
  .more { text-align: center; margin-top: 22px; }

  /* ---------- list view toggle + compact view ---------- */
  .view-toggle { display: inline-flex; gap: 6px; }
  .vbtn { padding: 5px 13px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--dim); font-size: 12.5px; font-weight: 800; cursor: pointer; font-family: inherit; }
  .vbtn.on { background: var(--ink); color: var(--on-ink); border-color: var(--ink); }
  .grid.compact { gap: 8px; }
  .grid.compact .card { padding: 10px 12px; gap: 10px; }
  .grid.compact .datebox { flex-basis: 44px; width: 44px; padding: 7px 2px 6px; }
  .grid.compact .datebox .d { font-size: 22px; }
  .grid.compact .datebox .m { font-size: 11px; margin-top: 2px; }
  .grid.compact .card h3 { font-size: 15.5px; }
  .grid.compact .en { display: none; }
  .grid.compact .badges { margin: 5px 0 2px; }
  .grid.compact .fields { margin-top: 2px; }
  .grid.compact .field { padding: 3px 0; font-size: 13px; }
  .grid.compact .f-org, .grid.compact .f-events, .grid.compact .f-fee, .grid.compact .f-entry, .grid.compact .f-prize, .grid.compact .f-note { display: none; }
  .grid.compact .cert { display: none; }
  .grid.compact .card-actions { margin-top: 8px; }

  /* ---------- countdown section ---------- */
  .cd-list { display: flex; flex-direction: column; gap: 8px; }
  .cd-row { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-card); display: flex; align-items: stretch; overflow: hidden; }
  .cd-bar { flex: 0 0 5px; }
  .cd-row .inner { display: flex; align-items: center; gap: 14px; padding: 12px 16px; flex: 1; flex-wrap: wrap; }
  .cd-row .nm { font-weight: 800; font-size: 15px; }
  .cd-row .meta { color: var(--dim); font-size: 12.5px; }
  .cd-days { margin-left: auto; text-align: right; }
  .cd-days .n { font-size: 26px; font-weight: 900; line-height: 1; }
  .cd-days .u { font-size: 11.5px; color: var(--dim); }

  /* ---------- assistant area ---------- */
  .panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-card); padding: 20px; }
  @media (min-width: 640px) { .panel { padding: 24px; } }
  .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
  .tab { padding: 8px 16px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--dim); font-size: 14px; font-weight: 800; cursor: pointer; font-family: inherit; }
  .tab.on { background: var(--ink); color: var(--on-ink); border-color: var(--ink); }
  .fgrid { display: grid; grid-template-columns: 1fr; gap: 10px; }
  @media (min-width: 640px) { .fgrid { grid-template-columns: 1fr 1fr; } }
  .fitem label { display: block; font-size: 12.5px; font-weight: 800; color: var(--dim); margin-bottom: 4px; }
  .fitem .note { font-size: 12px; color: var(--dim); margin-top: 4px; }
  .answer { display: none; background: var(--surface-alt); border-radius: 10px; padding: 14px 16px; margin-top: 14px; font-size: 14px; }

  /* ---------- personal profile ---------- */
  .p-note { color: var(--dim); font-size: 12.5px; margin-top: 10px; }
  .p-summary { background: var(--surface-alt); border-radius: 10px; padding: 13px 15px; font-size: 13.5px; }
  .p-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
  .p-more-toggle { background: none; border: none; color: var(--accent); font-weight: 800; font-size: 13.5px; cursor: pointer; font-family: inherit; padding: 0; margin-top: 14px; }
  .exp-toggle { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }

  /* ---------- how to enter ---------- */
  .howgrid { display: grid; grid-template-columns: 1fr; gap: 12px; }
  @media (min-width: 768px) { .howgrid { grid-template-columns: 1fr 1fr; } }
  .howcard { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-card); padding: 18px 20px; }
  .howcard h3 { font-size: 16px; font-weight: 900; margin-bottom: 6px; }
  .howcard h3 .n { color: var(--accent); margin-right: 8px; }
  .howcard p { font-size: 13.5px; color: var(--dim); }

  footer { border-top: 1px solid var(--border); margin-top: 48px; padding: 32px 0 44px; }
  .foot { display: flex; gap: 28px; flex-wrap: wrap; justify-content: space-between; }
  .foot .wm { font-size: 24px; font-weight: 900; }
  .foot .src { color: var(--dim); font-size: 13px; max-width: 560px; }
  .foot .last { color: var(--dim); font-size: 12px; margin-top: 18px; }
  .empty { color: var(--dim); text-align: center; padding: 34px 0; font-size: 14px; }

  /* ---------- source line / fx / deep fields ---------- */
  .srcline { margin-top: 10px; font-size: 11.5px; color: var(--dim); border-top: 1px solid var(--border); padding-top: 8px; }
  .srcline a { color: var(--dim); font-weight: 700; }
  .fx { font-size: 12.5px; color: var(--accent); font-weight: 700; display: block; }
  .deepbox { margin-top: 10px; border: 1px dashed var(--border-strong); border-radius: 10px; padding: 4px 12px 8px; }
  .deepbox .dt2 { font-size: 12px; font-weight: 800; color: var(--dim); letter-spacing: 1px; margin-top: 6px; }
  .deepbox .dsrc { font-size: 11.5px; color: var(--dim); margin-top: 6px; }
  .deepbox .dsrc a { color: var(--dim); font-weight: 700; }
  .grid.compact .srcline, .grid.compact .deepbox { display: none; }

  /* ---------- my list (personal strip) ---------- */
  .mine-panel { background: var(--surface); border: 1px solid var(--border); border-left: 5px solid var(--accent); border-radius: var(--radius); box-shadow: var(--shadow-card); padding: 18px 20px; }
  .mine-gt { font-size: 13px; font-weight: 800; color: var(--dim); letter-spacing: 1px; margin-bottom: 4px; }
  .mine-item { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; padding: 10px 0; border-top: 1px solid var(--border); }
  .mine-info { flex: 1; min-width: 170px; }
  .mine-info .nm { font-weight: 800; font-size: 15px; }
  .mine-info .meta { color: var(--dim); font-size: 12.5px; }
  .mine-days { font-size: 30px; font-weight: 900; line-height: 1; text-align: right; margin-left: auto; }
  .mine-days small { font-size: 13px; font-weight: 800; }
  .tagselect { width: auto; flex: 0 1 175px; padding: 6px 10px; font-size: 13px; }
  .promptline { margin-top: 10px; font-size: 13.5px; background: var(--accent-soft); border-radius: 10px; padding: 10px 12px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }

  /* ---------- comments band / beginner quiz / calculator ---------- */
  .cmt .band { background: var(--surface-alt); color: var(--dim); font-weight: 800; font-size: 11px; padding: 1px 8px; border-radius: 999px; }
  .bq { margin-top: 14px; }
  .bq-q { font-size: 14.5px; font-weight: 800; }
  .bq .chips { margin-top: 6px; }
  .bq-note { font-size: 13.5px; color: var(--accent); font-weight: 700; margin-top: 12px; }
  .timerow { display: flex; gap: 6px; }
  .timerow input { flex: 1; min-width: 0; }
</style>
</head>
<body>

<header class="hero">
  <div class="wrap hero-in">
    <div class="hero-top">
      <div>
        <div class="wordmark fd">ALLEZ<span class="dot">.</span></div>
        <div class="subtitle">比賽日曆 — 跑步、田徑、游泳、單車、三鐵、HYROX、球類，仲有俾一家大細嘅休閒跑。賽程、報名教學、截止提醒，一站睇晒。</div>
      </div>
      <div class="hero-stats">
        <div><div class="lab">賽事</div><div class="num fd" id="st-races">–</div></div>
        <div><div class="lab">地區</div><div class="num fd" id="st-regions">–</div></div>
        <div><div class="lab">運動</div><div class="num fd" id="st-sports">–</div></div>
      </div>
    </div>
    <div class="hero-cd" id="hero-cd" style="display:none">
      <div style="flex:1;min-width:230px">
        <div class="eyebrow"><span class="rdot"></span>下一個報名截止</div>
        <div class="cd-name" id="cd-name"></div>
        <div class="cd-sub" id="cd-sub"></div>
        <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap">
          <a class="btn btn-red" id="cd-link" href="#" target="_blank" rel="noopener">去官方頁面睇詳情 ↗</a>
          <button class="btn btn-ghostw" id="cd-all">睇全部賽事</button>
        </div>
      </div>
      <div style="text-align:right">
        <div class="cd-big fd"><span id="cd-days">–</span><small> 日</small></div>
        <div class="cd-sub">就截止，快啲報名</div>
      </div>
    </div>
    <div class="doors">
      <a class="door" href="#sec-first" data-door="first"><div class="dt">第一次比賽？</div><div class="ds">未跑過都唔使驚 — 睇吓第一次參賽係點，同有邊啲比賽啱新手試。</div><span class="go">由呢度開始 →</span></a>
      <a class="door" href="#sec-races" data-door="regular"><div class="dt">跑開步，幫我揀場</div><div class="ds">今季香港精選已經排好，撳入去慢慢揀，或者用個人篩選幫你對。</div><span class="go">睇精選賽事 →</span></a>
      <a class="door" href="#sec-rankings" data-door="elite"><div class="dt">我追成績</div><div class="ds">香港同各地嘅排名榜集合晒喺一頁，撳入去睇邊個跑得最快。</div><span class="go">去排名榜 →</span></a>
    </div>
    <nav class="hero-nav">
      <a href="#sec-races">賽事日曆</a>
      <a href="#sec-countdown">截止倒數</a>
      <a href="#sec-ai">個人篩選</a>
      <a href="#sec-rankings" class="hn-hot">排名榜<span class="hn-new">新</span></a>
    </nav>
  </div>
</header>

<div class="wrap">
  <div class="checked" id="checked-line"></div>

  <section class="sec" id="sec-mine" style="display:none;margin-top:26px">
    <div class="sec-head"><h2>我嘅比賽</h2><span class="line"></span></div>
    <p class="sec-sub">你撳過「我想報／我報咗」嘅賽事會記喺呢部裝置，唔使開戶口。報咗名嘅，我哋幫你倒數；完咗賽，返嚟留返句後感。</p>
    <div class="mine-panel" id="mine-body"></div>
  </section>

  <section class="sec" id="sec-first" style="margin-top:26px">
    <div class="sec-head"><h2>第一次比賽</h2><span class="line"></span></div>
    <p class="sec-sub">未參加過比賽？呢一區係俾你嘅 — 冇難明嘅用字，冇壓力，一步一步嚟。</p>
    <div class="first-panel">
      <h3>先講一個真人真事</h3>
      <p>整呢個網站嘅 Lau，細個嗰陣係個肥仔，跑兩步就喘氣。後嚟佢一步一步跑落去，先發現最難嗰步唔係跑，係開始。而家佢係一個跑步教練，佢成日記住一句：千里之行，始於足下。你而家睇緊呢一頁，就係你嘅第一步。</p>
      <h3 style="margin-top:18px">第一次參賽會點？</h3>
      <ol class="first-steps">
        <li><strong>報名：</strong>去官方頁面填資料、俾錢，收好確認電郵就得。唔識報唔緊要 — 每張賽事卡都有「教我點報名」，一步一步教你。</li>
        <li><strong>賽前幾日：</strong>主辦單位會通知你去邊度攞號碼布（比賽日扣喺衫上面、寫住你號碼嗰塊布）。前一晚執好衫、褲、鞋同號碼布，早啲瞓。</li>
        <li><strong>比賽朝早：</strong>早少少到會場，先去寄袋處放低隨身物品，熱吓身，再去起點等開跑。</li>
        <li><strong>跑嗰陣：</strong>跟自己節奏，攰就慢落嚟行吓都得，冇人會笑你。沿途有水站，唔使自己孭水。行到返終點，一樣有完賽牌。</li>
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
      <p style="font-size:13.5px;color:var(--dim)" id="first-intro">全部係喺香港舉行、距離比較短、仲未截止報名嘅賽事，日子近嗰啲排先。寫住「待公佈」嗰啲即係報名未開始，留意住官方消息就得。</p>
      <div class="first-list" id="first-list"><p style="color:var(--dim);font-size:13.5px">載入緊…</p></div>
    </div>
  </section>

  <div class="toolbar" id="toolbar">
    <div class="tb-row1">
      <span class="tb-title"><span class="bar"></span>篩選</span>
      <span class="tb-count" id="tb-count"></span>
      <button id="tb-toggle" aria-expanded="false"><span id="tb-toggle-label">展開</span><span id="tb-chev">▾</span><span class="tb-badge" id="tb-badge"></span></button>
      <button class="tb-clear" id="tb-clear">✕ 清除篩選</button>
    </div>
    <div id="filter-body">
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
  </div>

  <section class="sec" id="sec-races">
    <div class="sec-head"><span class="sec-no fd">01</span><h2 id="races-title">今季香港精選</h2><span class="line"></span><span class="view-toggle"><button class="vbtn on" id="mode-curated">精選</button><button class="vbtn" id="mode-all">全部賽事</button><button class="vbtn on" id="view-card">卡片</button><button class="vbtn" id="view-compact">緊湊</button></span></div>
    <p class="sec-sub" id="races-sub">未來三個月、仲可以報名嘅香港賽事，日子近嗰啲排先。想睇其他地區，或者用篩選慢慢揀，撳上面「全部賽事」。</p>
    <div class="grid" id="grid"></div>
    <div class="empty" id="grid-empty" style="display:none">冇符合篩選嘅賽事，試吓放寬條件或者清除篩選。</div>
    <div class="more"><button class="btn btn-line" id="more-btn" style="display:none;padding:11px 22px">顯示更多</button></div>
  </section>

  <section class="sec" id="sec-countdown">
    <div class="sec-head"><span class="sec-no fd">02</span><h2>截止倒數</h2><span class="line"></span></div>
    <p class="sec-sub">就快截止報名嘅賽事，排先係最趕嗰啲。日子一過就冇得補，睇啱就快啲去官方頁面報名。</p>
    <div class="cd-list" id="cd-list"></div>
  </section>

  <section class="sec" id="sec-ai">
    <div class="sec-head"><span class="sec-no fd">03</span><h2>個人篩選</h2><span class="line"></span></div>
    <p class="sec-sub">填低你嘅資料，我哋會對照每場賽事嘅年齡組別同資格要求，幫你篩出真係參加到、又啱你預算嘅比賽。資料全部嚟自官方公布，核實過先放上嚟，唔會老作。</p>
    <div class="panel" id="ai-default" style="margin-bottom:14px">
      <p style="font-size:14.5px"><strong>未填資料之前，唔使等</strong> — 嚟緊呢幾場香港賽事日子最近、仲報到名，先睇吓有冇啱心水；想再準啲，先至填下面嘅個人檔案慢慢對。</p>
      <div class="first-list" id="def-list"><p style="color:var(--dim);font-size:13.5px">載入緊…</p></div>
    </div>
    <div class="panel" id="profile-panel" style="margin-bottom:14px">
      <div id="p-view" style="display:none">
        <div class="p-summary" id="p-summary"></div>
        <div class="p-actions">
          <button class="btn btn-red" id="p-rerun">用我嘅資料再揀過</button>
          <button class="btn btn-line" id="p-edit">修改資料</button>
          <button class="btn btn-line" id="p-clear">清除我嘅資料</button>
        </div>
        <p class="p-note">你嘅資料只會用嚟幫你揀啱你嘅比賽，只會存喺你部裝置度，唔會賣俾任何人。</p>
      </div>
      <div id="p-form-wrap">
        <p style="font-size:14.5px"><strong>建立你嘅個人檔案</strong> — 填三樣嘢，我哋即刻幫你揀啱你而家狀態嘅比賽；記低咗之後，下次入嚟唔使再入過。</p>
        <p class="p-note" style="margin:6px 0 14px">唔使開戶口、唔使留電郵。你嘅資料只會用嚟幫你揀啱你嘅比賽，只會存喺你部裝置度，唔會賣俾任何人。</p>
        <div class="fgrid">
          <div class="fitem"><label>想玩嘅運動</label><select id="p-sport"><option value="any">不限</option></select></div>
          <div class="fitem"><label>預算（報名費上限）</label><input id="p-budget" placeholder="例如：HK$500 以內"><div class="note">唔填就當不限；我哋唔會推介超出你預算嘅賽事，費用未公布嘅會講明。</div></div>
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
          <div class="note">冇 PB 唔緊要 — 揀「未跑過／唔知」，我哋會就返你嘅目標幫你揀，唔使同人比較。</div>
        </div>
        <button type="button" class="p-more-toggle" id="p-more-toggle">想要更準嘅推介？加多幾樣（唔使填晒，隨時跳過）▾</button>
        <div id="p-more" style="display:none">
          <div class="fgrid" style="margin-top:10px">
            <div class="fitem"><label>地區偏好（選填）</label><select id="p-region"><option value="any">不限</option></select></div>
            <div class="fitem"><label>目標賽事（選填）</label><input id="p-target" placeholder="例如：渣打馬拉松 2027"></div>
            <div class="fitem"><label>鞋碼（選填）</label><input id="p-shoe" placeholder="例如：US 9／UK 8／27cm"></div>
            <div class="fitem"><label>飲食／恢復習慣（選填）</label><input id="p-diet" placeholder="例如：食齋／賽後鍾意拉筋按摩"></div>
          </div>
        </div>
        <div style="margin-top:14px"><button class="btn btn-red" id="p-btn">幫我揀啱我嘅比賽</button></div>
      </div>
      <div class="answer" id="p-answer"></div>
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
          <div class="fitem"><label>預算（報名費上限）</label><input id="m-budget" placeholder="例如：HK$500 以內"><div class="note">我哋只會推介報名費喺你預算之內嘅賽事；費用未公布嘅會講明，唔會估數。</div></div>
          <div class="fitem"><label>想參加嘅月份</label><input id="m-months" placeholder="例如：2027 年 1 至 3 月"></div>
        </div>
        <div style="margin-top:14px"><button class="btn btn-red" id="m-btn">幫我篩選</button></div>
        <p class="p-note">你喺呢度填過嘅資料會自動記喺呢部裝置，下次入嚟會自動填返，唔使再打過；唔想留低，可以去上面「個人檔案」一撳清除。</p>
        <div class="answer" id="m-answer"></div>
      </div>

      <div id="tab-chat" style="display:none">
        <p style="color:var(--dim);font-size:13.5px;margin-bottom:10px">用你平時講嘢嘅方式問就得，我哋只會根據本站核實咗嘅賽事資料答你。例如：「我想 3 月去日本跑半馬」「有咩越野賽仲報到名？」</p>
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
  </section>

  <section class="sec" id="sec-how">
    <div class="sec-head"><span class="sec-no fd">04</span><h2>點樣報名？</h2><span class="line"></span></div>
    <p class="sec-sub">唔同賽事報名渠道唔同，下面係最常見嗰幾種。每一場賽事卡片都有「教我點報名」，會逐步教你嗰一場嘅做法。</p>
    <div class="howgrid">
      <div class="howcard"><h3><span class="n fd">A</span>官網先到先得</h3><p>最常見。去主辦單位官網開帳戶、揀組別、填資料、信用卡付款。熱門賽事開賣幾分鐘就滿，記得開賣前開定帳戶兼登入定。</p></div>
      <div class="howcard"><h3><span class="n fd">B</span>抽籤制</h3><p>大城市馬拉松多數要抽籤：喺申請期內遞交申請，中籤後先喺限期內付款確認。抽唔中可以留意官方候補、慈善名額或者認可旅行社套餐。</p></div>
      <div class="howcard"><h3><span class="n fd">C</span>達標／資格制</h3><p>部分賽事要達標時間、總會註冊或者會員資格先報到。報名前對清楚自己嘅年齡組別同達標要求，資料唔齊會被取消資格。</p></div>
      <div class="howcard"><h3><span class="n fd">D</span>總會／屬會賽事</h3><p>田徑、游泳、單車、三鐵等總會賽事，好多要經屬會或者學校報名，個人未必直接報到。睇清楚賽事卡嘅報名方法，或者問返你所屬屬會。</p></div>
      <div class="howcard"><h3><span class="n fd">E</span>康文署活動</h3><p>地區分齡比賽同康文署活動多數經康文署網站或分區辦事處報名，費用低、門檻低，適合第一次參加比賽嘅朋友。</p></div>
      <div class="howcard"><h3><span class="n fd">F</span>海外賽事</h3><p>日本賽事常用 RUNNET 等平台，部分有國際跑手專用頁面；歐美賽事多數官網直報。付款後保存確認電郵，領號碼布通常要出示護照。</p></div>
    </div>
  </section>

  <section class="sec" id="sec-rankings">
    <div class="sec-head"><span class="sec-no fd">05</span><h2>排名榜</h2><span class="line"></span></div>
    <p class="sec-sub">想知邊個跑得最快、官方排名點排 — 我哋幫你集合官方同原作者嘅排名連結，每個榜都列明來源；名單同成績以來源網站為準，撳入去就睇到原文。</p>
    <p class="sec-sub" style="margin-top:6px">排名同賽事資料引述自各官方及公開來源，版權屬原站所有，我哋只做整理同連結，並唔係官方來源；賽事資料會持續更新，最新消息以主辦方官方公佈為準。</p>
    <div class="panel" id="calc-panel" style="margin-bottom:16px">
      <p style="font-size:15px"><strong>差幾多先入到榜？</strong> — 入你嘅 PB，揀個目標，即刻計俾你睇仲差幾多。</p>
      <div class="fgrid" style="margin-top:12px">
        <div class="fitem"><label>距離</label><select id="calc-dist"><option value="marathon">全馬</option><option value="half">半馬</option><option value="10k">10K</option></select></div>
        <div class="fitem"><label>組別</label><select id="calc-sex"><option value="male">男子</option><option value="female">女子</option></select></div>
        <div class="fitem"><label>目標</label><select id="calc-target"><option value="top100">香港長跑百傑入榜門檻</option><option value="schkm">渣打馬拉松 2027 挑戰組達標</option><option value="custom">自訂目標時間</option></select></div>
        <div class="fitem" id="calc-age-wrap" style="display:none"><label>年齡組別（比賽日歲數）</label><select id="calc-age"><option value="0">34 歲或以下</option><option value="1">35–39 歲</option><option value="2">40–44 歲</option><option value="3">45–49 歲</option><option value="4">50–54 歲</option><option value="5">55–59 歲</option><option value="6">60–64 歲</option><option value="7">65–69 歲</option><option value="8">70 歲或以上</option></select></div>
      </div>
      <div class="fgrid" style="margin-top:10px">
        <div class="fitem"><label>你嘅 PB（時／分／秒）</label><div class="timerow"><input id="calc-pb-h" type="number" min="0" max="99" placeholder="時"><input id="calc-pb-m" type="number" min="0" max="59" placeholder="分"><input id="calc-pb-s" type="number" min="0" max="59" placeholder="秒"></div></div>
        <div class="fitem" id="calc-custom-wrap" style="display:none"><label>自訂目標（時／分／秒）</label><div class="timerow"><input id="calc-t-h" type="number" min="0" max="99" placeholder="時"><input id="calc-t-m" type="number" min="0" max="59" placeholder="分"><input id="calc-t-s" type="number" min="0" max="59" placeholder="秒"></div></div>
      </div>
      <div style="margin-top:12px"><button type="button" class="btn btn-red" id="calc-btn">計吓差幾多</button></div>
      <div class="answer" id="calc-out" style="display:none"></div>
      <p class="p-note">百傑門檻係民間整理「香港長跑百傑」嘅入榜門檻（來源：hktop100.run）。渣馬挑戰組達標時間嚟自《渣打香港馬拉松 2027 條款及細則》：要喺 2025 年 1 月 1 日至 2026 年 8 月 31 日期間，喺大會／世界田聯／AIMS 認可賽事以個人完成時間（Net Time）做到；半馬挑戰組另有比賽時限換算安排，一切以官方條款為準。</p>
    </div>
    <div class="chips" id="rk-sports" style="margin-top:0"></div>
    <div id="rk-body" style="margin-top:14px"><p style="color:var(--dim);font-size:13.5px">排名榜載入緊…</p></div>
  </section>

  <footer>
    <div class="foot">
      <div>
        <div class="wm fd">ALLEZ<span style="color:var(--accent)">.</span></div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">全世界比賽，一站睇晒。</div>
        <div style="margin-top:14px;font-size:13.5px;color:var(--dim)">主辦方・品牌合作：<a href="/partners" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">睇合作方案 →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)">資料點樣核實、錯咗點處理：<a href="/trust" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">我哋點核實資料・更正記錄 →</a></div>
      </div>
      <div class="src">資料來源：各賽事主辦單位官方頁面，每星期自動重新核對一次。未公布嘅資料會如實標明；球類聯賽多數係球隊制，冇個人報名。日期、費用同名額隨時可能改動 — 報名前以主辦單位最新公布為準。外幣費用嘅港幣數字係按 2026 年 12 月 13 日匯率估算（來源：exchangerate-api.com），實際收費以付款時為準。本站資料由人手核對同整理，只供參考之用。排名同賽事資料引述自各官方及公開來源，版權屬原站所有，我哋只做整理同連結，並唔係官方來源。© 2026 ALLEZ。</div>
    </div>
    <div class="last" id="foot-last"></div>
  </footer>
</div>

<script>
var NL = String.fromCharCode(10);
var REGION_ZH = { hong_kong: '香港', japan: '日本', taiwan: '台灣', korea: '韓國', china: '中國', thailand: '泰國', singapore: '新加坡', malaysia: '馬來西亞', vietnam: '越南', philippines: '菲律賓', india: '印度', indonesia: '印尼', kazakhstan: '哈薩克', usa: '美國', canada: '加拿大', mexico: '墨西哥', panama: '巴拿馬', brazil: '巴西', chile: '智利', argentina: '阿根廷', peru: '秘魯', ecuador: '厄瓜多爾', uk: '英國', ireland: '愛爾蘭', france: '法國', germany: '德國', spain: '西班牙', portugal: '葡萄牙', italy: '意大利', netherlands: '荷蘭', denmark: '丹麥', sweden: '瑞典', norway: '挪威', finland: '芬蘭', iceland: '冰島', switzerland: '瑞士', austria: '奧地利', czechia: '捷克', poland: '波蘭', latvia: '拉脫維亞', croatia: '克羅地亞', slovenia: '斯洛文尼亞', romania: '羅馬尼亞', greece: '希臘', turkey: '土耳其', andorra: '安道爾', australia: '澳洲', new_zealand: '紐西蘭', south_africa: '南非', oman: '阿曼', qatar: '卡塔爾', uae: '阿聯酋' };
var SPORT_ZH = { running: '跑步', athletics: '田徑', hyrox: 'HYROX', triathlon: '三鐵', cycling: '單車', swimming: '游泳', basketball: '籃球', football: '足球', volleyball: '排球', other: '其他' };
var SPORT_ORDER = ['running', 'athletics', 'hyrox', 'triathlon', 'cycling', 'swimming', 'basketball', 'football', 'volleyball', 'other'];
var SPORT_COLORS = { running: '#d92323', athletics: '#c2610a', hyrox: '#7c3aed', triathlon: '#0f766e', cycling: '#2563eb', swimming: '#0284c7', basketball: '#b45309', football: '#15803d', volleyball: '#db2777', other: '#64748b' };
var TYPE_ZH = { road: '路跑', trail: '越野跑', track: '田徑場', other: '其他' };
var WD = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
var RACES = [], shown = 0, PAGE = 30;
var RACE_BY_KEY = {};
var CHECKED_DATE = ''; // dataset-wide last-check date (YYYY年M月D日）, used on cards

/* ---------- my list (browser-only storage, no sign-up) ---------- */
var LIST_KEY = 'allez-list';
function loadList() { try { var o = JSON.parse(localStorage.getItem(LIST_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; } }
function saveList(o) { try { localStorage.setItem(LIST_KEY, JSON.stringify(o)); } catch (e) {} }
function listState(key) { var o = loadList(); return o[key] || null; }
function setListState(key, st, tag) {
  var o = loadList();
  if (!st) { delete o[key]; }
  else { o[key] = { st: st, tag: tag !== undefined ? tag : ((o[key] && o[key].tag) || ''), ts: Date.now() }; }
  saveList(o);
}

/* ---------- FX estimates (rates checked 2026-12-13, exchangerate-api.com) ---------- */
var FX = { USD: 7.83, EUR: 8.45, GBP: 10.12, AUD: 5.11, NZD: 4.22, CAD: 5.45, CHF: 9.08, JPY: 0.0485, KRW: 0.00591, TWD: 0.237, SGD: 6.04, THB: 0.231, CNY: 1.17, MYR: 1.88, PHP: 0.122, VND: 0.0003, IDR: 0.000425 };
function fxLine(r) {
  if (!r.feeNote || r.region === 'hong_kong') return '';
  var f = String(r.feeNote), found = [];
  function grab(re, code) {
    var mm; re.lastIndex = 0;
    while ((mm = re.exec(f)) && found.length < 8) {
      var raw = mm[1];
      if (/^[0-9]{1,3}([.][0-9]{3})+$/.test(raw)) raw = raw.split('.').join('');
      else if (raw.indexOf(',') >= 0 && raw.indexOf('.') >= 0) raw = raw.split('.').join('').split(',').join('.');
      var amt = parseFloat(raw.split(',').join(''));
      if (amt > 0 && FX[code]) found.push({ code: code, amt: amt });
    }
  }
  grab(/US[$][ ]?([0-9,]+(?:[.][0-9]+)?)/g, 'USD'); grab(/(?:^|[^A-Za-z])USD[ ]?([0-9,]+)/g, 'USD');
  grab(/\u20ac[ ]?([0-9,]+(?:[.,][0-9]+)?)/g, 'EUR'); grab(/(?:^|[^A-Za-z])EUR[ ]?([0-9,]+)/g, 'EUR');
  grab(/NT[$][ ]?([0-9,]+)/g, 'TWD'); grab(/(?:^|[^A-Za-z])TWD[ ]?([0-9,]+)/g, 'TWD');
  grab(/JP\u00a5[ ]?([0-9,]+)/g, 'JPY'); grab(/(?:^|[^A-Za-z])JPY[ ]?([0-9,]+)/g, 'JPY');
  if (r.region === 'japan') grab(/(?:^|[^A-Za-z0-9])\u00a5[ ]?([0-9,]+)/g, 'JPY');
  grab(/(?:^|[^A-Za-z])KRW[ ]?([0-9,]+)/g, 'KRW');
  grab(/\u00a3[ ]?([0-9,]+)/g, 'GBP'); grab(/(?:^|[^A-Za-z])GBP[ ]?([0-9,]+)/g, 'GBP');
  grab(/A[$][ ]?([0-9,]+)/g, 'AUD'); grab(/(?:^|[^A-Za-z])AUD[ ]?([0-9,]+)/g, 'AUD');
  grab(/NZ[$][ ]?([0-9,]+)/g, 'NZD');
  grab(/(?:^|[^A-Za-z])S[$][ ]?([0-9,]+)/g, 'SGD'); grab(/(?:^|[^A-Za-z])SGD[ ]?([0-9,]+)/g, 'SGD');
  grab(/(?:^|[^A-Za-z])RM[ ]?([0-9,]+)/g, 'MYR'); grab(/(?:^|[^A-Za-z])THB[ ]?([0-9,]+)/g, 'THB'); grab(/\u0e3f[ ]?([0-9,]+)/g, 'THB');
  grab(/(?:^|[^A-Za-z])CNY[ ]?([0-9,]+)/g, 'CNY'); grab(/(?:^|[^A-Za-z])RMB[ ]?([0-9,]+)/g, 'CNY');
  grab(/(?:^|[^A-Za-z])VND[ ]?([0-9,]+)/g, 'VND'); grab(/(?:^|[^A-Za-z])PHP[ ]?([0-9,]+)/g, 'PHP'); grab(/(?:^|[^A-Za-z])IDR[ ]?([0-9,]+)/g, 'IDR');
  grab(/(?:^|[^A-Za-z])CAD[ ]?([0-9,]+)/g, 'CAD'); grab(/(?:^|[^A-Za-z])CHF[ ]?([0-9,]+)/g, 'CHF');
  if (r.region === 'taiwan') grab(/([0-9,]+)[ ]?\u5143/g, 'TWD');
  if (r.region === 'china') grab(/([0-9,]+)[ ]?\u5143/g, 'CNY');
  if (!found.length) return '';
  var seen = {}, parts = [];
  found.forEach(function (x) {
    var hkd = x.amt * FX[x.code];
    var v = hkd >= 1000 ? Math.round(hkd / 10) * 10 : Math.round(hkd);
    var k2 = x.code + ':' + v;
    if (seen[k2]) return; seen[k2] = 1;
    parts.push('HK$' + v.toLocaleString('en-US'));
  });
  if (!parts.length) return '';
  return '<span class="fx">\u6e2f\u5e63\u7d04 ' + parts.slice(0, 3).join(' / ') + '\uff08\u4f30\u7b97\uff09</span>';
}

/* ---------- 「差幾多」calculator data ---------- */
// 百傑 thresholds (seconds), source-stated on hktop100.run
var TOP100 = { marathon: { male: 9540, female: 11700 }, half: { male: 4440, female: 5400 }, '10k': { male: 2010, female: 2400 } };
// 渣打馬拉松 2027 挑戰組 qualifying times (seconds) by age band 0..8,
// from the official 《渣打香港馬拉松 2027 條款及細則》 (hkmarathon.com)
var SCHKM_STD = {
  marathon: { male: [11220, 11370, 11850, 12390, 12990, 13620, 14340, 15150, 16110], female: [13020, 13380, 13770, 14310, 15090, 16110, 17280, 18660, 20280] },
  half: { male: [5400, 5550, 5790, 6030, 6300, 6600, 6930, 7290, 7770], female: [6120, 6330, 6540, 6900, 7320, 7800, 8370, 9000, 9750] },
  '10k': { male: [2460, 2520, 2610, 2730, 2850, 2970, 3120, 3270, 3480], female: [2790, 2880, 2970, 3120, 3300, 3510, 3750, 4020, 4320] }
};
var CALC_KM = { marathon: 42.195, half: 21.0975, '10k': 10 };
function fmtTime(sec) {
  sec = Math.round(Math.abs(sec));
  var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  if (h > 0) return h + ':' + ('0' + m).slice(-2) + ':' + ('0' + s).slice(-2);
  return m + ':' + ('0' + s).slice(-2);
}
function fmtPace(secPerKm) {
  var m = Math.floor(secPerKm / 60), s = Math.round(secPerKm % 60);
  if (s === 60) { m += 1; s = 0; }
  return m + ':' + ('0' + s).slice(-2) + ' /公里';
}
var F = { sport: '', leisure: false, region: '', type: '', month: '', dist: {}, status: '', hideClosed: true, method: '' };
// Default list mode: 'curated' shows 今季香港精選 (Hong Kong, next 90 days,
// entry not closed). Any active filter, or the 全部賽事 toggle, switches to
// the full catalogue — no capability is removed, only the default changes.
var MODE = 'curated';
function isCurated(r) {
  if (r.region !== 'hong_kong' || !r.startDate || r.entryStatus === 'closed') return false;
  var dd = daysToDate(r.startDate);
  return dd !== null && dd >= 0 && dd <= 90;
}

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function fmtAnswer(t) { return esc(t).split(NL).join('<br>'); }
function hexA(hex, a) {
  var n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}
function daysTo(d) { if (!d) return null; var t = new Date(d + 'T23:59:59'); if (isNaN(t)) return null; return Math.ceil((t - new Date()) / 86400000); }
function daysToDate(d) { if (!d) return null; var t = new Date(d + 'T12:00:00'); if (isNaN(t)) return null; var now = new Date(); now.setHours(12, 0, 0, 0); return Math.round((t - now) / 86400000); }
function fmtMD(dstr) { if (!dstr) return ''; var p = dstr.split('-'); return Number(p[1]) + '月' + Number(p[2]) + '日'; }
function fmtMDW(dstr) { var t = new Date(dstr + 'T12:00:00'); return fmtMD(dstr) + WD[t.getDay()]; }
function isLeisure(r) { return !!(r.certNote && r.certNote.indexOf('休閒') >= 0); }
function distBuckets(r) {
  if (r.sport !== 'running') return [];
  var t = ((r.eventsNote || '') + ' ' + (r.nameZh || '') + ' ' + (r.nameEn || ''));
  // A distance named in a cancellation note (e.g. （2027 年取消 10K）) is not on offer.
  t = t.replace(/[（(][^）)]*取消[^）)]*[）)]/g, '');
  // Relay legs (e.g. 2×21.1K 雙人接力) are not a standalone race at that distance.
  t = t.replace(/\d+\s?[×x]\s?\d+(?:\.\d+)?\s?(?:[Kk]|公里|km)/g, '');
  var b = [];
  // 全馬/半馬/10K are road-race distances; trail races sit in the 超馬・越野 bucket instead.
  if (r.raceType !== 'trail') {
    var half = /半程馬拉松|半馬|半程|ハーフ|(^|[^0-9])21(\.1)?\s?[Kk]|(^|[^0-9])21\s?公里|half\s*marathon/i.test(t);
    if (half) b.push('half');
    // The word "Marathon" alone does not make a full when the race itself is an ultra (e.g. Comrades).
    var fullWord = /\bmarathon\b/i.test(t) && !/half/i.test(t) && t.indexOf('半') < 0 && !/series|系列/i.test(t) && !/超馬|超級馬拉松|\bultra\b/i.test(t);
    if (/全程馬拉松|全馬|フル|(^|[^0-9])42(\.195)?\s?[Kk]|(^|[^0-9])42\s?公里|42\.195/.test(t) || fullWord) b.push('full');
    // "10K" must be a standalone token, not glued to a brand/event name (e.g. BM10K).
    if (/(^|[^0-9A-Za-z])10\s?[Kk](?![0-9])|(^|[^0-9A-Za-z])10\s?公里|(^|[^0-9A-Za-z])10\s?km(?![0-9a-z])/i.test(t)) b.push('10k');
  }
  if (/(^|[^0-9])[1-5]\s?[Kk](?![0-9])|(^|[^0-9])[1-5]\s?公里|(^|[^0-9])[1-5]\s?km(?![0-9])|歡樂跑|歡樂早餐跑|親子|fun\s?run/i.test(t)) b.push('short');
  // A passing 越野跑 mention does not make a road race an ultra/trail event; road races need an ultra signal.
  if (r.raceType === 'trail' || /超馬|超級馬拉松|ultra|trail|(^|[^0-9])(100|50|70)\s?([Kk]|公里|km)/i.test(t)) b.push('ultra');
  return b;
}
function entryMethodKind(r) {
  var m = String(r.entryMethod || '').replace(/冇抽籤|無抽籤|不設抽籤|沒有抽籤|没抽籤/g, '');
  if (/抽籤|抽選|lottery/i.test(m)) return 'lottery';
  // fcfs only on explicit first-come wording; bare channel mentions (網上報名/購票/開賣) do not count.
  if (/先到先得|先着順|先着|額滿即止|first[\s-]?come/i.test(m)) return 'fcfs';
  return 'other';
}
function raceStatus(r) { return (r.entryStatus === 'open' || r.entryStatus === 'closed') ? r.entryStatus : 'tbc'; }
function statusBadge(r) {
  if (r.entryStatus === 'open') return '<span class="badge b-open">接受報名</span>';
  if (r.entryStatus === 'closed') return '<span class="badge b-closed">已截止</span>';
  return '<span class="badge b-tbc">待公佈</span>';
}
var FIELD_CLS = { '日期': 'f-date', '地點': 'f-venue', '主辦': 'f-org', '組別': 'f-events', '費用': 'f-fee', '報名': 'f-entry', '獎金': 'f-prize', '備註': 'f-note', '截止': 'f-deadline' };
function field(k, v, raw) { if (!v) return ''; return '<div class="field ' + (FIELD_CLS[k] || '') + '"><span class="k">' + k + '</span><span class="v">' + (raw ? v : esc(v)) + '</span></div>'; }

function card(r) {
  var col = SPORT_COLORS[r.sport] || SPORT_COLORS.other;
  var db = '';
  if (r.startDate) {
    var p = r.startDate.split('-');
    db = '<div class="datebox" style="background:' + hexA(col, 0.13) + ';color:' + col + '"><div class="d fd">' + Number(p[2]) + '</div><div class="m">' + Number(p[1]) + ' 月</div></div>';
  } else {
    db = '<div class="datebox tbc" style="background:' + hexA(col, 0.13) + ';color:' + col + '">賽期<br>待公佈</div>';
  }
  var dateTxt = r.dateLabel || (r.startDate ? r.startDate + (r.endDate && r.endDate !== r.startDate ? ' 至 ' + r.endDate : '') : '日期待公佈');
  var dd = daysToDate(r.startDate);
  if (r.startDate && dd !== null && dd > 0) dateTxt += ' <span class="fromnow">· ' + dd + ' 日後</span>';
  else if (r.startDate && dd === 0) dateTxt += ' <span class="fromnow">· 今日</span>';
  var badges = '<span class="badge badge-sport" style="background:' + col + '">' + esc(SPORT_ZH[r.sport] || r.sport || '') + '</span>'
    + '<span class="badge badge-region">' + esc(REGION_ZH[r.region] || r.region || '') + '</span>';
  if ((r.sport === 'running' || r.sport === 'athletics') && r.raceType && r.raceType !== 'other') badges += '<span class="badge badge-type">' + esc(TYPE_ZH[r.raceType] || r.raceType) + '</span>';
  badges += statusBadge(r);
  var dlHtml = '';
  if (r.entryDeadline) {
    var dleft = daysTo(r.entryDeadline);
    var cls = (dleft !== null && dleft >= 0 && dleft <= 14 && r.entryStatus !== 'closed') ? ' class="urgent"' : '';
    dlHtml = '<span' + cls + '>' + esc(r.entryDeadline) + (dleft !== null && dleft >= 0 && r.entryStatus !== 'closed' ? '（仲有 ' + dleft + ' 日）' : '') + '</span>';
  }
  var guide = '';
  if (r.guideSteps && r.guideSteps.length) guide = '<ol>' + r.guideSteps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';
  else guide = '<p>呢場暫時未有逐步教學，請去官方頁面睇報名詳情。</p>';
  if (r.sourceUrl) guide += '<p style="margin-top:8px"><a href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + esc(r.sourceKey) + '">官方頁面 ↗</a></p>';
  var key = esc(r.sourceKey);
  var lst = listState(r.sourceKey);
  var wantOn = !!(lst && lst.st === 'want'), entOn = !!(lst && lst.st === 'entered');
  if (entOn) { badges += '<span class="badge" style="background:var(--accent);color:#fff">你報咗</span>'; if (dd !== null && dd > 0) dateTxt += ' <span class="fromnow">· 你報咗，仲有 ' + dd + ' 日</span>'; }
  else if (wantOn) badges += '<span class="badge b-tbc">我想報</span>';
  var fx = fxLine(r);
  var deep = '';
  if (r.deep) {
    deep = '<div class="deepbox"><div class="dt2">深度資料（試行）</div><div class="fields">'
      + field('認證', r.deep.cert || '待公佈')
      + field('達標', r.deep.qualify || '待公佈')
      + (r.raceType !== 'track' && r.sport !== 'hyrox' ? field('爬升', r.deep.elevation || '待公佈') + field('氣溫', r.deep.weather || '待公佈') : '')
      + '</div>'
      + (r.deep.sources && r.deep.sources.length ? '<div class="dsrc">來源：' + r.deep.sources.map(function (u, i) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">官方頁面 ' + (i + 1) + '</a>'; }).join(' · ') + '</div>' : '')
      + '</div>';
  }
  var srcLine = '<div class="srcline">' + (r.sourceUrl ? '來源：<a href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + esc(r.sourceKey) + '">官方頁面 ↗</a>' : '來源：主辦單位公布') + (CHECKED_DATE ? ' · 最後核對：' + esc(CHECKED_DATE) + '（全站核對日期）' : '') + '</div>';
  var prompt = '';
  if (entOn && dd !== null && dd < 0) prompt = '<div class="promptline"><span>呢場已經完咗 — 你跑成點？</span><button class="btn btn-ink" data-cmttoggle="' + key + '">留低後感</button></div>';
  return '<div class="card" id="card-' + key + '">' + db + '<div class="card-main">'
    + '<h3>' + esc(r.nameZh || r.nameEn || '') + '</h3>'
    + (r.nameEn && r.nameZh ? '<div class="en">' + esc(r.nameEn) + '</div>' : '')
    + '<div class="badges">' + badges + '</div>'
    + '<div class="fields">'
    + field('日期', dateTxt, true)
    + field('地點', r.venue)
    + field('主辦', r.organiser)
    + field('組別', r.eventsNote)
    + (r.feeNote ? field('費用', esc(r.feeNote) + fx, true) : '')
    + field('報名', r.entryMethod)
    + field('獎金', r.prizeNote)
    + field('備註', r.note)
    + (dlHtml ? field('截止', dlHtml, true) : '')
    + '</div>'
    + (r.certNote ? '<div class="cert">' + esc(r.certNote) + '</div>' : '')
    + deep
    + srcLine
    + '<div class="guide" id="g-' + key + '">' + guide + '</div>'
    + '<div class="askbox" id="ask-' + key + '"><div class="rowin"><input id="askq-' + key + '" placeholder="問吓呢場比賽（例如：外國人報唔報到？）"><button class="btn btn-red" data-ask="' + key + '">問吓</button></div><div class="askans" id="askans-' + key + '"></div></div>'
    + '<div class="cmtbox" id="cmt-' + key + '"><div id="cmtlist-' + key + '"><div class="cmt-empty">載入緊…</div></div>'
    + '<div class="cmtform"><div class="rowin"><input id="cmtname-' + key + '" maxlength="30" placeholder="你嘅名（唔填就顯示「跑手」）"><select id="cmttag-' + key + '"><option value="">標籤（可選）</option><option>完賽</option><option>PB</option><option>第一次參賽</option><option>志願者</option></select></div>'
    + '<div class="rowin"><select id="cmtband-' + key + '"><option value="">你嘅完成時間（可選，俾其他人參考）</option><option>全馬 3 小時內</option><option>全馬 3–4 小時</option><option>全馬 4–5 小時</option><option>全馬 5 小時以上</option><option>半馬 2 小時內</option><option>半馬 2 小時以上</option><option>10K 1 小時內</option><option>10K 1 小時以上</option><option>其他距離／項目</option><option>唔方便講</option></select></div>'
    + '<div class="starpick" id="cmtstars-' + key + '" data-val="0"><span class="lbl">整體評分（必填）</span>' + starBtns(key) + '</div>'
    + '<textarea id="cmttext-' + key + '" maxlength="300" placeholder="跑過呢場？寫低你嘅後感，幫吓之後參賽嘅人…"></textarea>'
    + '<div class="rowin"><button class="btn btn-red" data-cmtpost="' + key + '">留低後感</button><span class="cmt-msg" id="cmtmsg-' + key + '"></span></div>'
    + '<div class="hint">寫後感小標準：講返路線、補給、氣氛同值唔值得再跑；唔好人身攻擊、粗口或者貼連結。後感會即時公開，唔使開戶口；請唔好貼個人資料。</div></div></div>'
    + '<div class="card-actions">'
    + '<button class="btn btn-ink" data-guide="' + key + '">教我點報名</button>'
    + '<button class="btn btn-line" data-asktoggle="' + key + '">問吓我哋</button>'
    + '<button class="btn btn-line" data-cmttoggle="' + key + '">參賽後感</button>'
    + '<button class="btn ' + (wantOn ? 'btn-red' : 'btn-line') + '" data-want="' + key + '">' + (wantOn ? '✓ 我想報' : '我想報') + '</button>'
    + '<button class="btn ' + (entOn ? 'btn-red' : 'btn-line') + '" data-entered="' + key + '">' + (entOn ? '✓ 我報咗' : '我報咗') + '</button>'
    + '<button class="btn btn-line" data-share="' + key + '">分享</button>'
    + (r.region && r.region !== 'hong_kong' ? '<a class="btn btn-pkg" href="https://sportiversehk.com" target="_blank" rel="noopener" data-pkg="' + key + '">參賽 Package：名額＋酒店＋訓練 ↗</a>' : '')
    + (r.sourceUrl ? '<a class="btn btn-line" href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + key + '">官方詳情 ↗</a>' : '')
    + '</div>'
    + prompt
    + '</div></div>';
}

function filtered() {
  var list = RACES.filter(function (r) {
    if (F.sport && r.sport !== F.sport) return false;
    if (F.leisure && !isLeisure(r)) return false;
    if (F.region && r.region !== F.region) return false;
    if (F.type && r.raceType !== F.type) return false;
    if (F.month && (!r.startDate || r.startDate.slice(0, 7) !== F.month)) return false;
    if (F.status) { if (raceStatus(r) !== F.status) return false; }
    else if (F.hideClosed && r.entryStatus === 'closed') return false;
    if (F.method && r._method !== F.method) return false;
    var dsel = Object.keys(F.dist).filter(function (k) { return F.dist[k]; });
    if (dsel.length && !r._dist.some(function (bk) { return F.dist[bk]; })) return false;
    return true;
  });
  if (MODE === 'curated' && !filtersActive()) return list.filter(isCurated);
  return list;
}
function filtersActive() {
  var dsel = Object.keys(F.dist).some(function (k) { return F.dist[k]; });
  return !!(F.sport || F.leisure || F.region || F.type || F.month || F.status || F.method || dsel || !F.hideClosed);
}
function activeGroupCount() {
  var n = 0;
  if (F.sport) n++;
  if (Object.keys(F.dist).some(function (k) { return F.dist[k]; })) n++;
  if (F.status || !F.hideClosed) n++;
  if (F.region) n++;
  if (F.type) n++;
  if (F.month) n++;
  if (F.method) n++;
  if (F.leisure) n++;
  return n;
}
function updateBadge() {
  var badge = document.getElementById('tb-badge');
  if (!badge) return;
  var n = activeGroupCount();
  var open = document.getElementById('toolbar').classList.contains('open');
  badge.textContent = n;
  badge.style.display = (n && !open) ? 'inline-flex' : 'none';
}
function setView(mode) {
  document.getElementById('grid').classList.toggle('compact', mode === 'compact');
  document.getElementById('view-card').classList.toggle('on', mode !== 'compact');
  document.getElementById('view-compact').classList.toggle('on', mode === 'compact');
  try { localStorage.setItem('allez-view', mode); } catch (e) {}
}
function render(reset) {
  var list = filtered();
  if (reset) shown = 0;
  shown = Math.min(list.length, shown + PAGE);
  document.getElementById('grid').innerHTML = list.slice(0, shown).map(card).join('');
  document.getElementById('grid-empty').style.display = list.length ? 'none' : 'block';
  document.getElementById('tb-count').textContent = '顯示 ' + list.length + ' / ' + RACES.length + ' 場';
  document.getElementById('tb-clear').style.display = filtersActive() ? 'block' : 'none';
  updateBadge();
  document.getElementById('more-btn').style.display = shown < list.length ? '' : 'none';
  bindCardButtons();
}
function scrollToList() { document.getElementById('toolbar').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function setModeUI(m) {
  MODE = m;
  document.getElementById('mode-curated').classList.toggle('on', m === 'curated');
  document.getElementById('mode-all').classList.toggle('on', m === 'all');
  document.getElementById('races-title').textContent = m === 'curated' ? '今季香港精選' : '賽事';
  document.getElementById('races-sub').textContent = m === 'curated'
    ? '未來三個月、仲可以報名嘅香港賽事，日子近嗰啲排先。想睇其他地區，或者用篩選慢慢揀，撳上面「全部賽事」。'
    : '賽事資料會持續更新，最新消息以主辦方官方公佈為準。';
}
function applyFilter(scroll) { track('use_filters'); if (MODE === 'curated' && filtersActive()) setModeUI('all'); render(true); if (scroll) scrollToList(); }

function fmtCmtDate(ts) { var d = new Date(ts); if (isNaN(d)) return ''; return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
function starsStr(n) { var s = ''; for (var i = 1; i <= 5; i++) s += i <= n ? '★' : '☆'; return s; }
function starBtns(key) { var s = ''; for (var i = 1; i <= 5; i++) s += '<button type="button" data-star="' + i + '" data-starkey="' + key + '" aria-label="' + i + ' 星">★</button>'; return s; }
function cmtHtml(c) {
  return '<div class="cmt"><div class="meta"><span class="nm">' + esc(c.name) + '</span>'
    + (c.tag ? '<span class="tag">' + esc(c.tag) + '</span>' : '')
    + (c.band ? '<span class="band">' + esc(c.band) + '</span>' : '')
    + (c.rating ? '<span class="stars">' + starsStr(c.rating) + '</span>' : '')
    + '<span>' + fmtCmtDate(c.ts) + '</span></div><div class="tx">' + esc(c.text) + '</div></div>';
}
function loadComments(key) {
  var list = document.getElementById('cmtlist-' + key);
  if (!list) return;
  fetch('/api/comments?raceId=' + encodeURIComponent(key)).then(function (r) { return r.json(); }).then(function (d) {
    if (!d.comments || !d.comments.length) { list.innerHTML = '<div class="cmt-empty">仲未有人留後感 — 跑過呢場？做第一個。</div>'; return; }
    var avgHtml = (d.ratingCount && d.ratingAvg) ? '<div class="cmt-avg">跑手評分 <span class="stars">' + starsStr(Math.round(d.ratingAvg)) + '</span> ' + Number(d.ratingAvg).toFixed(1) + ' / 5（' + d.ratingCount + ' 個評分）</div>' : '';
    list.innerHTML = avgHtml + d.comments.map(cmtHtml).join('');
  }).catch(function () { list.innerHTML = '<div class="cmt-empty">後感暫時載入唔到，請遲啲再試。</div>'; });
}

function bindCardButtons() {
  var gs = document.querySelectorAll('[data-guide]');
  for (var i = 0; i < gs.length; i++) gs[i].onclick = function () {
    var el = document.getElementById('g-' + this.getAttribute('data-guide'));
    el.style.display = el.style.display === 'block' ? 'none' : 'block';
  };
  var ts = document.querySelectorAll('[data-asktoggle]');
  for (var j = 0; j < ts.length; j++) ts[j].onclick = function () {
    var el = document.getElementById('ask-' + this.getAttribute('data-asktoggle'));
    el.style.display = el.style.display === 'block' ? 'none' : 'block';
  };
  var as = document.querySelectorAll('[data-ask]');
  for (var k = 0; k < as.length; k++) as[k].onclick = function () {
    var key = this.getAttribute('data-ask');
    var q = document.getElementById('askq-' + key).value.trim();
    var ans = document.getElementById('askans-' + key);
    ans.style.display = 'block'; ans.textContent = '幫你搵緊，等一陣…';
    this.disabled = true; var btn = this;
    post('/api/assistant', { key: key, question: q }).then(function (d) {
      ans.innerHTML = d.answer ? fmtAnswer(d.answer) : '出咗啲問題：' + esc(d.error || '未知錯誤');
      btn.disabled = false;
    }).catch(function () { ans.textContent = '連線出咗問題，請再試。'; btn.disabled = false; });
  };
  var cs = document.querySelectorAll('[data-cmttoggle]');
  for (var m = 0; m < cs.length; m++) cs[m].onclick = function () {
    var key = this.getAttribute('data-cmttoggle');
    var el = document.getElementById('cmt-' + key);
    var show = el.style.display !== 'block';
    el.style.display = show ? 'block' : 'none';
    if (show && !el.getAttribute('data-loaded')) { el.setAttribute('data-loaded', '1'); loadComments(key); }
  };
  var pk = document.querySelectorAll('[data-pkg]');
  for (var q2 = 0; q2 < pk.length; q2++) pk[q2].addEventListener('click', function () { track('click_package'); });
  var wb = document.querySelectorAll('[data-want]');
  for (var w2 = 0; w2 < wb.length; w2++) wb[w2].onclick = function () {
    var k3 = this.getAttribute('data-want');
    var cur = listState(k3);
    if (cur && cur.st === 'want') setListState(k3, null);
    else { setListState(k3, 'want'); track('list_add', k3); }
    renderMine(); render(false);
  };
  var eb = document.querySelectorAll('[data-entered]');
  for (var e2 = 0; e2 < eb.length; e2++) eb[e2].onclick = function () {
    var k4 = this.getAttribute('data-entered');
    var cur2 = listState(k4);
    if (cur2 && cur2.st === 'entered') setListState(k4, null);
    else { setListState(k4, 'entered'); track('entered_mark', k4); }
    renderMine(); render(false);
  };
  var shb = document.querySelectorAll('[data-share]');
  for (var h2 = 0; h2 < shb.length; h2++) shb[h2].onclick = function () { shareRace(this.getAttribute('data-share')); };
  var sb = document.querySelectorAll('[data-star]');
  for (var s2 = 0; s2 < sb.length; s2++) sb[s2].onclick = function () {
    var k2 = this.getAttribute('data-starkey');
    var v2 = parseInt(this.getAttribute('data-star'), 10);
    var box = document.getElementById('cmtstars-' + k2);
    if (!box) return;
    box.setAttribute('data-val', String(v2));
    var btns = box.querySelectorAll('[data-star]');
    for (var b2 = 0; b2 < btns.length; b2++) btns[b2].className = parseInt(btns[b2].getAttribute('data-star'), 10) <= v2 ? 'on' : '';
  };
  var ps = document.querySelectorAll('[data-cmtpost]');
  for (var n = 0; n < ps.length; n++) ps[n].onclick = function () {
    var key = this.getAttribute('data-cmtpost');
    var name = document.getElementById('cmtname-' + key).value;
    var tag = document.getElementById('cmttag-' + key).value;
    var bandEl = document.getElementById('cmtband-' + key);
    var band = bandEl ? bandEl.value : '';
    var text = document.getElementById('cmttext-' + key).value;
    var starBox = document.getElementById('cmtstars-' + key);
    var rating = starBox ? parseInt(starBox.getAttribute('data-val') || '0', 10) : 0;
    var msg = document.getElementById('cmtmsg-' + key);
    var btn = this;
    if (!rating) { msg.textContent = '俾個 1–5 星評分先啦。'; return; }
    if (!text.trim()) { msg.textContent = '寫低一句後感先啦。'; return; }
    btn.disabled = true; msg.textContent = '刊登緊…';
    post('/api/comments', { raceId: key, name: name, tag: tag, band: band, text: text, rating: rating }).then(function (d) {
      btn.disabled = false;
      if (d.error) { msg.textContent = d.error; return; }
      msg.textContent = '多謝你嘅後感！';
      document.getElementById('cmttext-' + key).value = '';
      if (bandEl) bandEl.value = '';
      if (starBox) { starBox.setAttribute('data-val', '0'); var sbtns = starBox.querySelectorAll('[data-star]'); for (var r2 = 0; r2 < sbtns.length; r2++) sbtns[r2].className = ''; }
      track('post_comment');
      loadComments(key);
    }).catch(function () { btn.disabled = false; msg.textContent = '連線出咗問題，請再試。'; });
  };
}

/* ---------- share (Web Share API, WhatsApp fallback) ---------- */
function shareRace(key) {
  var r = RACE_BY_KEY[key];
  if (!r) return;
  track('share_click', key);
  var when = r.startDate ? fmtMDW(r.startDate) : '日期待公佈';
  var hook = r.entryStatus === 'open' ? '仲報得切' : (r.entryStatus === 'closed' ? '報名已經截止，睇定下屆' : '報名詳情留意官方公布');
  var text = '我睇中咗呢場比賽：' + (r.nameZh || r.nameEn || '') + '（' + when + (r.venue ? ' · ' + r.venue : '') + '）— ' + hook + '。一齊去？詳情喺 ALLEZ：';
  var url = location.origin + '/';
  if (navigator.share) { navigator.share({ title: 'ALLEZ', text: text, url: url }).catch(function () {}); }
  else { window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank'); }
}

/* ---------- my list: personal strip ---------- */
function icsEscape(s) { var BS = String.fromCharCode(92); return String(s == null ? '' : s).split(BS).join(BS + BS).split(';').join(BS + ';').split(',').join(BS + ',').split(NL).join(BS + 'n'); }
function buildIcs() {
  var list = loadList();
  var stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ALLEZ//racelist//ZH', 'CALSCALE:GREGORIAN'];
  Object.keys(list).forEach(function (k) {
    if (list[k].st !== 'entered') return;
    var r = RACE_BY_KEY[k];
    if (!r || !r.startDate) return;
    var dt = new Date(r.endDate || r.startDate + 'T12:00:00');
    dt.setDate(dt.getDate() + 1);
    var dend = dt.toISOString().slice(0, 10).replace(/-/g, '');
    lines.push('BEGIN:VEVENT', 'UID:' + k + '@allez', 'DTSTAMP:' + stamp,
      'DTSTART;VALUE=DATE:' + r.startDate.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + dend,
      'SUMMARY:' + icsEscape((r.nameZh || r.nameEn || '') + '（比賽日）'),
      'LOCATION:' + icsEscape(r.venue || ''), 'END:VEVENT');
    if (r.entryDeadline) {
      lines.push('BEGIN:VEVENT', 'UID:' + k + '-deadline@allez', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + r.entryDeadline.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + (function () { var x = new Date(r.entryDeadline + 'T12:00:00'); x.setDate(x.getDate() + 1); return x.toISOString().slice(0, 10).replace(/-/g, ''); })(),
        'SUMMARY:' + icsEscape((r.nameZh || r.nameEn || '') + '（報名截止）'), 'END:VEVENT');
    }
  });
  lines.push('END:VCALENDAR');
  return lines.join(String.fromCharCode(13) + NL);
}
function renderMine() {
  var sec = document.getElementById('sec-mine');
  var body = document.getElementById('mine-body');
  if (!sec || !body) return;
  var list = loadList();
  var keys = Object.keys(list).filter(function (k) { return RACE_BY_KEY[k]; });
  var prof = loadProfile();
  var hasProf = !!(prof && (prof.sport || prof.level || prof.goal || prof.budget || prof.target));
  if (!keys.length && !hasProf) { sec.style.display = 'none'; return; }
  sec.style.display = '';
  var entered = [], want = [];
  keys.forEach(function (k) { (list[k].st === 'entered' ? entered : want).push(RACE_BY_KEY[k]); });
  var byD = function (a, b) { return String(a.startDate || '9999').localeCompare(String(b.startDate || '9999')); };
  entered.sort(byD); want.sort(byD);
  var h = '';
  if (entered.length) {
    h += '<div class="mine-gt">已報名 — 你嘅倒數</div>' + entered.map(function (r) {
      var dd = daysToDate(r.startDate);
      var big = dd === null ? '待公佈' : (dd > 0 ? dd + '<small> 日後</small>' : (dd === 0 ? '今日' : '已完賽'));
      var tag = list[r.sourceKey].tag || '';
      var row = '<div class="mine-item"><div class="mine-info"><div class="nm">' + esc(r.nameZh || r.nameEn || '') + '</div><div class="meta">' + (r.startDate ? fmtMDW(r.startDate) : '日期待公佈') + (r.venue ? ' · ' + esc(r.venue) : '') + '</div></div>'
        + '<select class="tagselect" data-tagfor="' + esc(r.sourceKey) + '"><option value="">未分級</option><option value="A"' + (tag === 'A' ? ' selected' : '') + '>A 賽事（主目標）</option><option value="B"' + (tag === 'B' ? ' selected' : '') + '>B 賽事</option><option value="C"' + (tag === 'C' ? ' selected' : '') + '>C 賽事</option></select>'
        + '<div class="mine-days fd">' + big + '</div>';
      if (dd !== null && dd < 0) row += '<button class="btn btn-ink" data-gocmt="' + esc(r.sourceKey) + '">留後感</button>';
      return row + '</div>';
    }).join('');
    h += '<div style="margin-top:12px"><button class="btn btn-ink" id="mine-ical">匯出已報名賽事去行事曆（.ics）</button></div>';
  }
  if (want.length) {
    h += '<div class="mine-gt" style="margin-top:16px">我想報</div>' + want.map(function (r) {
      return '<div class="mine-item"><div class="mine-info"><div class="nm">' + esc(r.nameZh || r.nameEn || '') + '</div><div class="meta">' + (r.startDate ? fmtMDW(r.startDate) : '日期待公佈') + '</div></div>'
        + '<button class="btn btn-line" data-toentered="' + esc(r.sourceKey) + '">轉做已報名</button>'
        + '<button class="btn btn-line" data-unlist="' + esc(r.sourceKey) + '">移除</button></div>';
    }).join('');
  }
  if (hasProf && !entered.length && !want.length) {
    h += '<p style="font-size:14px">你嘅個人檔案已經記低咗。<a href="#sec-ai" style="color:var(--accent);font-weight:700">去個人篩選再揀過 →</a></p>';
  }
  body.innerHTML = h;
  var ic = document.getElementById('mine-ical');
  if (ic) ic.onclick = function () {
    track('ical_export');
    var blob = new Blob([buildIcs()], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'allez-races.ics';
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
  var tsel = body.querySelectorAll('[data-tagfor]');
  for (var ti = 0; ti < tsel.length; ti++) tsel[ti].onchange = function () { var k = this.getAttribute('data-tagfor'); setListState(k, 'entered', this.value); };
  var te = body.querySelectorAll('[data-toentered]');
  for (var tj = 0; tj < te.length; tj++) te[tj].onclick = function () { var k = this.getAttribute('data-toentered'); setListState(k, 'entered'); track('entered_mark', k); renderMine(); render(false); };
  var un = body.querySelectorAll('[data-unlist]');
  for (var uk = 0; uk < un.length; uk++) un[uk].onclick = function () { setListState(this.getAttribute('data-unlist'), null); renderMine(); render(false); };
  var gc = body.querySelectorAll('[data-gocmt]');
  for (var gi = 0; gi < gc.length; gi++) gc[gi].onclick = function () { gotoComment(this.getAttribute('data-gocmt')); };
}
function gotoComment(key) {
  F = { sport: '', leisure: false, region: '', type: '', month: '', dist: {}, status: '', hideClosed: false, method: '' };
  var tg = document.getElementById('tg-hideclosed'); if (tg) tg.classList.remove('on');
  render(true);
  shown = 100000; render(false);
  var cardEl = document.getElementById('card-' + key);
  if (!cardEl) return;
  cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  var box = document.getElementById('cmt-' + key);
  if (box) {
    box.style.display = 'block';
    if (!box.getAttribute('data-loaded')) { box.setAttribute('data-loaded', '1'); loadComments(key); }
  }
}

/* ---------- zero-input default preview for 個人篩選 ---------- */
function renderDefaultPreview() {
  var wrap = document.getElementById('ai-default');
  var el = document.getElementById('def-list');
  if (!wrap || !el) return;
  var list = RACES.filter(function (r) {
    return r.region === 'hong_kong' && r.entryStatus === 'open' && r.startDate && daysToDate(r.startDate) >= 0;
  }).slice(0, 5);
  if (!list.length) { wrap.style.display = 'none'; return; }
  el.innerHTML = list.map(function (r) {
    return '<div class="first-row"><div><div class="nm">' + esc(r.nameZh || r.nameEn || '') + '</div><div class="meta">' + fmtMDW(r.startDate) + (r.venue ? ' · ' + esc(r.venue) : '') + '</div></div>'
      + statusBadge(r)
      + (r.sourceUrl ? '<a class="btn btn-line lk" href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + esc(r.sourceKey) + '">官方詳情 ↗</a>' : '')
      + '</div>';
  }).join('');
}

/* ---------- 「差幾多」calculator ---------- */
function calcRun() {
  var dist = document.getElementById('calc-dist').value;
  var sex = document.getElementById('calc-sex').value;
  var target = document.getElementById('calc-target').value;
  var out = document.getElementById('calc-out');
  function rd(p) { var v = parseInt(document.getElementById(p).value || '0', 10); return isNaN(v) ? 0 : v; }
  var pb = rd('calc-pb-h') * 3600 + rd('calc-pb-m') * 60 + rd('calc-pb-s');
  var goal, goalName;
  if (target === 'top100') { goal = TOP100[dist][sex]; goalName = '香港長跑百傑入榜門檻'; }
  else if (target === 'schkm') { goal = SCHKM_STD[dist][sex][parseInt(document.getElementById('calc-age').value || '0', 10)]; goalName = '渣打馬拉松 2027 挑戰組達標時間'; }
  else { goal = rd('calc-t-h') * 3600 + rd('calc-t-m') * 60 + rd('calc-t-s'); goalName = '你嘅自訂目標'; }
  out.style.display = 'block';
  if (!pb || !goal) { out.textContent = '入返你嘅 PB 時間（同目標時間）先計到。'; return; }
  var km = CALC_KM[dist];
  var distName = dist === 'marathon' ? '全馬' : (dist === 'half' ? '半馬' : '10K');
  var head = goalName + '（' + distName + '・' + (sex === 'male' ? '男子' : '女子') + '）：' + fmtTime(goal) + '，即係平均 ' + fmtPace(goal / km) + '。';
  if (pb <= goal) out.innerHTML = '<strong>' + esc(head) + '</strong><br>你嘅 PB ' + fmtTime(pb) + ' 已經快過門檻 ' + fmtTime(goal - pb) + ' — 達標喇，恭喜！下一步：睇吓有邊場認可賽事啱你再刷快啲。';
  else out.innerHTML = '<strong>' + esc(head) + '</strong><br>你嘅 PB ' + fmtTime(pb) + '，仲差 ' + fmtTime(pb - goal) + '，即係每公里要快約 ' + Math.round((pb - goal) / km) + ' 秒。唔使一次過追晒 — 逐季收窄，千里之行，始於足下。';
}

// Beginner list for the 第一次比賽 section: Hong Kong running races with a
// short-distance option (歡樂跑／短途／10K buckets from the race data itself),
// entry not closed, soonest first. Status is shown with the usual badge so
// 待公佈 (entry not yet open) is never dressed up as open.
var BQ = { walk: '', when: '', who: '' };
function renderFirst() {
  var el = document.getElementById('first-list');
  if (!el) return;
  var answered = BQ.walk || BQ.when || BQ.who;
  var list = RACES.filter(function (r) {
    if (r.region !== 'hong_kong' || r.entryStatus === 'closed' || !r.startDate) return false;
    var dd = daysToDate(r.startDate);
    if (dd === null || dd < 0) return false;
    if (BQ.walk === 'no' && r._dist.indexOf('short') < 0) return false;
    if (BQ.walk === 'yes' && !(r._dist.indexOf('short') >= 0 || r._dist.indexOf('10k') >= 0)) return false;
    if (!BQ.walk && !(r._dist.indexOf('short') >= 0 || r._dist.indexOf('10k') >= 0)) return false;
    if (BQ.when === 'soon' && dd > 35) return false;
    if (BQ.when === 'later' && dd > 100) return false;
    return true;
  });
  if (BQ.who === 'friends' || BQ.who === 'family') {
    list = list.slice().sort(function (a, b) {
      var la = isLeisure(a) ? 0 : 1, lb = isLeisure(b) ? 0 : 1;
      if (la !== lb) return la - lb;
      return String(a.startDate).localeCompare(String(b.startDate));
    });
  }
  list = list.slice(0, 6);
  var note = document.getElementById('bq-note');
  if (note) note.textContent = answered ? '按你嘅答案，呢幾場最啱你而家試：' : '';
  if (!list.length) { el.innerHTML = '<p style="color:var(--dim);font-size:13.5px">' + (answered ? '按你嘅答案，暫時未有完全啱嘅比賽 — 試吓改一改答案，或者去下面嘅賽事日曆慢慢揀。' : '暫時未有啱新手試嘅香港比賽，遲啲返嚟睇吓，或者去下面嘅賽事日曆慢慢揀。') + '</p>'; return; }
  el.innerHTML = list.map(function (r) {
    var meta = fmtMDW(r.startDate) + (r.venue ? ' · ' + esc(r.venue) : '');
    return '<div class="first-row"><div><div class="nm">' + esc(r.nameZh || r.nameEn || '') + '</div><div class="meta">' + meta + '</div></div>'
      + statusBadge(r)
      + (r.sourceUrl ? '<a class="btn btn-line lk" href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + esc(r.sourceKey) + '">官方詳情 ↗</a>' : '')
      + '</div>';
  }).join('');
}
function renderCountdown() {
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var ups = RACES.filter(function (r) { return r.entryDeadline && r.entryStatus !== 'closed' && daysTo(r.entryDeadline) !== null && daysTo(r.entryDeadline) >= 0; })
    .sort(function (a, b) { return String(a.entryDeadline).localeCompare(String(b.entryDeadline)); }).slice(0, 10);
  var el = document.getElementById('cd-list');
  if (!ups.length) { el.innerHTML = '<div class="empty">暫時冇已公布截止日期嘅賽事。</div>'; return; }
  el.innerHTML = ups.map(function (r) {
    var col = SPORT_COLORS[r.sport] || SPORT_COLORS.other;
    var d = daysTo(r.entryDeadline);
    return '<div class="cd-row"><div class="cd-bar" style="background:' + col + '"></div><div class="inner">'
      + '<div><div class="nm">' + esc(r.nameZh || r.nameEn || '') + '</div><div class="meta">' + esc(REGION_ZH[r.region] || '') + ' · ' + esc(SPORT_ZH[r.sport] || '') + ' · 截止 ' + esc(r.entryDeadline) + ' · 比賽日 ' + esc(r.startDate || '待公佈') + '</div></div>'
      + '<div class="cd-days"><div class="n fd" style="color:' + (d <= 14 ? 'var(--accent)' : 'inherit') + '">' + d + '</div><div class="u">日後截止</div></div>'
      + '</div></div>';
  }).join('');
  // hero countdown = soonest deadline
  var first = ups[0];
  if (first) {
    document.getElementById('hero-cd').style.display = 'flex';
    document.getElementById('cd-name').textContent = first.nameZh || first.nameEn || '';
    document.getElementById('cd-days').textContent = daysTo(first.entryDeadline);
    document.getElementById('cd-sub').textContent = fmtMDW(first.entryDeadline) + ' 截止 · 比賽日 ' + (first.startDate ? fmtMDW(first.startDate) : '待公佈');
    var link = document.getElementById('cd-link');
    if (first.sourceUrl) { link.href = first.sourceUrl; link.setAttribute('data-outbound', first.sourceKey); } else link.style.display = 'none';
  }
}

function post(path, body) {
  return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); });
}
// fire-and-forget usage beacon: any failure is invisible to the visitor
function track(name, race) {
  try {
    var obj = { event: name };
    if (race) obj.race = race;
    var payload = JSON.stringify(obj);
    if (navigator.sendBeacon) { navigator.sendBeacon('/api/track', new Blob([payload], { type: 'text/plain;charset=UTF-8' })); }
    else { fetch('/api/track', { method: 'POST', body: payload, keepalive: true }).catch(function () {}); }
  } catch (e) {}
}

/* ---------- personal profile (browser-only storage) ----------
   The profile lives ONLY in this browser's localStorage. No account, no
   email; nothing personal is stored server-side — the fields are only sent
   per-query to /api/match, same as the plain match form always did. */
var PROFILE_KEY = 'allez-profile';
var profileStarted = false;
var P_EXP = 'pb';
function loadProfile() {
  try { var p = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null'); return (p && typeof p === 'object') ? p : null; } catch (e) { return null; }
}
function saveProfile(p) { try { localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (e) {} }
function wipeProfile() { try { localStorage.removeItem(PROFILE_KEY); } catch (e) {} }
function markProfileStarted() { if (!profileStarted) { profileStarted = true; track('profile_started'); } }
function profileSummary(p) {
  var bits = [];
  bits.push(p.sport && p.sport !== 'any' ? (SPORT_ZH[p.sport] || p.sport) : '運動不限');
  if (p.expMode === 'new') bits.push(p.goal || '未跑過');
  else if (p.level) bits.push('PB／水平：' + p.level);
  if (p.budget) bits.push('預算：' + p.budget);
  if (p.region && p.region !== 'any') bits.push('地區：' + (REGION_ZH[p.region] || p.region));
  if (p.target) bits.push('目標：' + p.target);
  return '我哋記低咗你嘅資料：' + bits.join(' · ');
}
function profilePayload(p) {
  return {
    age: p.age || '',
    gender: p.gender || '',
    sport: p.sport || 'any',
    region: p.region || 'any',
    level: p.expMode === 'new' ? '' : (p.level || ''),
    goal: p.goal || '',
    budget: p.budget || '',
    months: p.months || '',
    shoeSize: p.shoe || '',
    diet: p.diet || '',
    target: p.target || ''
  };
}
function runProfileMatch(p) {
  var el = document.getElementById('p-answer');
  el.style.display = 'block'; el.textContent = '幫你對照緊啱你而家狀態嘅比賽，等一陣…';
  post('/api/match', profilePayload(p)).then(function (d) { showAnswer(el, d); })
    .catch(function () { el.textContent = '連線出咗問題，請再試。'; });
}
function setExpMode(mode) {
  P_EXP = mode;
  document.getElementById('p-exp-pb').classList.toggle('on', mode === 'pb');
  document.getElementById('p-exp-new').classList.toggle('on', mode === 'new');
  document.getElementById('p-level').style.display = mode === 'pb' ? '' : 'none';
  document.getElementById('p-goalexp').style.display = mode === 'new' ? '' : 'none';
}
function fillProfileForm(p) {
  document.getElementById('p-sport').value = p.sport || 'any';
  document.getElementById('p-budget').value = p.budget || '';
  setExpMode(p.expMode === 'new' ? 'new' : 'pb');
  document.getElementById('p-level').value = p.level || '';
  var ge = document.getElementById('p-goalexp');
  if (p.goal) { for (var i = 0; i < ge.options.length; i++) if (ge.options[i].value === p.goal) ge.selectedIndex = i; }
  document.getElementById('p-region').value = p.region || 'any';
  document.getElementById('p-target').value = p.target || '';
  document.getElementById('p-shoe').value = p.shoe || '';
  document.getElementById('p-diet').value = p.diet || '';
}
function prefillMatchForm(p) {
  if (p.age) document.getElementById('m-age').value = p.age;
  if (p.gender) document.getElementById('m-gender').value = p.gender;
  if (p.sport) document.getElementById('m-sport').value = p.sport;
  if (p.region) document.getElementById('m-region').value = p.region;
  if (p.level) document.getElementById('m-level').value = p.level;
  if (p.goal) document.getElementById('m-goal').value = p.goal;
  if (p.budget) document.getElementById('m-budget').value = p.budget;
  if (p.months) document.getElementById('m-months').value = p.months;
}
function refreshProfileUI() {
  var p = loadProfile();
  var has = !!(p && (p.sport || p.level || p.goal || p.budget));
  document.getElementById('p-view').style.display = has ? 'block' : 'none';
  document.getElementById('p-form-wrap').style.display = has ? 'none' : 'block';
  if (has) document.getElementById('p-summary').textContent = profileSummary(p);
}
function showAnswer(el, data) {
  el.style.display = 'block';
  el.innerHTML = data && data.answer ? fmtAnswer(data.answer) : '出咗啲問題：' + esc((data && data.error) || '未知錯誤');
}
function wireAiButton(btnId, ansId, build) {
  document.getElementById(btnId).addEventListener('click', function () {
    var el = document.getElementById(ansId);
    var payload = build();
    if (payload === null) return;
    el.style.display = 'block'; el.textContent = '幫你搵緊，等一陣…';
    this.disabled = true; var btn = this;
    post(payload.path, payload.body).then(function (d) { showAnswer(el, d); btn.disabled = false; })
      .catch(function () { el.textContent = '連線出咗問題，請再試。'; btn.disabled = false; });
  });
}

function fmtChecked(iso) {
  if (!iso) return '';
  var t = new Date(iso);
  if (isNaN(t)) return '';
  var h = t.getHours(); var ap = h < 12 ? '上午' : '下午'; var h12 = h % 12; if (h12 === 0) h12 = 12;
  var mm = ('0' + t.getMinutes()).slice(-2);
  return t.getFullYear() + '年' + (t.getMonth() + 1) + '月' + t.getDate() + '日 ' + ap + h12 + ':' + mm;
}

function init(data) {
  RACES = (data.races || []).slice().sort(function (a, b) { return String(a.startDate || '9999').localeCompare(String(b.startDate || '9999')); });
  RACES.forEach(function (r) { r._dist = distBuckets(r); r._method = entryMethodKind(r); RACE_BY_KEY[r.sourceKey] = r; });
  var regs = {}, sps = {};
  RACES.forEach(function (r) { regs[r.region] = 1; sps[r.sport] = 1; });
  document.getElementById('st-races').textContent = RACES.length;
  document.getElementById('st-regions').textContent = Object.keys(regs).length;
  document.getElementById('st-sports').textContent = Object.keys(sps).length;
  var checkedTxt = fmtChecked(data.sourceLastCheckedAt);
  if (data.sourceLastCheckedAt) {
    var cd = new Date(data.sourceLastCheckedAt);
    if (!isNaN(cd)) CHECKED_DATE = cd.getFullYear() + '年' + (cd.getMonth() + 1) + '月' + cd.getDate() + '日';
  }
  if (checkedTxt) {
    document.getElementById('checked-line').innerHTML = '<span>資料最後核對：' + esc(checkedTxt) + ' · 每星期一自動重新核對</span>';
    document.getElementById('foot-last').textContent = '最後核對：' + checkedTxt + ' · 每星期一自動重新核對';
  }
  // sport chips
  var chipsHtml = '<button class="chip on" data-sport="">全部運動</button>';
  SPORT_ORDER.forEach(function (s) {
    if (!sps[s]) return;
    chipsHtml += '<button class="chip" data-sport="' + s + '"><span class="cdot" style="background:' + SPORT_COLORS[s] + '"></span>' + esc(SPORT_ZH[s]) + '</button>';
  });
  document.getElementById('chips').innerHTML = chipsHtml;
  var chips = document.querySelectorAll('#chips .chip');
  for (var i = 0; i < chips.length; i++) chips[i].onclick = function () {
    for (var j = 0; j < chips.length; j++) chips[j].classList.remove('on');
    this.classList.add('on');
    F.sport = this.getAttribute('data-sport');
    applyFilter(true);
  };
  // leisure toggle
  document.getElementById('tg-leisure').addEventListener('click', function () {
    F.leisure = !F.leisure;
    this.classList.toggle('on', F.leisure);
    applyFilter(true);
  });
  // distance chips (multi-select)
  var dchips = document.querySelectorAll('#chips-dist .chip');
  for (var di = 0; di < dchips.length; di++) dchips[di].onclick = function () {
    var k = this.getAttribute('data-dist');
    F.dist[k] = !F.dist[k];
    this.classList.toggle('on', !!F.dist[k]);
    applyFilter(true);
  };
  // entry-status chips (single-select)
  var schips = document.querySelectorAll('#chips-status .chip');
  for (var si = 0; si < schips.length; si++) schips[si].onclick = function () {
    for (var sj = 0; sj < schips.length; sj++) schips[sj].classList.remove('on');
    this.classList.add('on');
    F.status = this.getAttribute('data-status');
    // keep the toggle honest: viewing 已截止 means they are not hidden
    if (F.status === 'closed') {
      F.hideClosed = false;
      document.getElementById('tg-hideclosed').classList.remove('on');
    }
    applyFilter(true);
  };
  // hide-closed toggle (default on)
  document.getElementById('tg-hideclosed').addEventListener('click', function () {
    F.hideClosed = !F.hideClosed;
    this.classList.toggle('on', F.hideClosed);
    // turning hiding back on while viewing 已截止 returns to 全部狀態
    if (F.hideClosed && F.status === 'closed') {
      F.status = '';
      for (var sj = 0; sj < schips.length; sj++) schips[sj].classList.toggle('on', schips[sj].getAttribute('data-status') === '');
    }
    applyFilter(true);
  });
  // selects
  function fillSelect(id, map, keys, anyLabel) {
    var sel = document.getElementById(id);
    keys.forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = map[k] || k; sel.appendChild(o); });
  }
  var regKeys = Object.keys(regs).sort(function (a, b) { return (REGION_ZH[a] || a).localeCompare(REGION_ZH[b] || b); });
  fillSelect('f-region', REGION_ZH, regKeys);
  fillSelect('m-region', REGION_ZH, regKeys);
  fillSelect('p-region', REGION_ZH, regKeys);
  var sportKeys = SPORT_ORDER.filter(function (s) { return sps[s]; });
  fillSelect('m-sport', SPORT_ZH, sportKeys);
  fillSelect('p-sport', SPORT_ZH, sportKeys);
  // month select: distinct year-months from data
  var months = {};
  RACES.forEach(function (r) { if (r.startDate) months[r.startDate.slice(0, 7)] = 1; });
  var msel = document.getElementById('f-month');
  Object.keys(months).sort().forEach(function (ym) {
    var p = ym.split('-'); var o = document.createElement('option');
    o.value = ym; o.textContent = p[0] + '年' + Number(p[1]) + '月'; msel.appendChild(o);
  });
  document.getElementById('f-region').addEventListener('change', function () { F.region = this.value; applyFilter(true); });
  document.getElementById('f-type').addEventListener('change', function () { F.type = this.value; applyFilter(true); });
  document.getElementById('f-month').addEventListener('change', function () { F.month = this.value; applyFilter(true); });
  document.getElementById('f-method').addEventListener('change', function () { F.method = this.value; applyFilter(true); });
  // mobile filter collapse toggle (button only rendered at <=760px)
  document.getElementById('tb-toggle').addEventListener('click', function () {
    var tb = document.getElementById('toolbar');
    var open = tb.classList.toggle('open');
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.getElementById('tb-toggle-label').textContent = open ? '收起' : '展開';
    document.getElementById('tb-chev').textContent = open ? '▴' : '▾';
    updateBadge();
  });
  // list view toggle (card / compact), persisted across visits
  var savedView = 'card';
  try { savedView = localStorage.getItem('allez-view') || 'card'; } catch (e) {}
  setView(savedView === 'compact' ? 'compact' : 'card');
  document.getElementById('view-card').addEventListener('click', function () { track('view_compact_toggle'); setView('card'); });
  document.getElementById('view-compact').addEventListener('click', function () { track('view_compact_toggle'); setView('compact'); });
  document.getElementById('tb-clear').addEventListener('click', function () {
    F = { sport: '', leisure: false, region: '', type: '', month: '', dist: {}, status: '', hideClosed: true, method: '' };
    setModeUI('curated');
    document.getElementById('f-region').value = '';
    document.getElementById('f-type').value = '';
    document.getElementById('f-month').value = '';
    document.getElementById('f-method').value = '';
    document.getElementById('tg-leisure').classList.remove('on');
    document.getElementById('tg-hideclosed').classList.add('on');
    var dcs = document.querySelectorAll('#chips-dist .chip');
    for (var dci = 0; dci < dcs.length; dci++) dcs[dci].classList.remove('on');
    var scs = document.querySelectorAll('#chips-status .chip');
    for (var sci = 0; sci < scs.length; sci++) scs[sci].classList.toggle('on', scs[sci].getAttribute('data-status') === '');
    var cs = document.querySelectorAll('#chips .chip');
    for (var i = 0; i < cs.length; i++) cs[i].classList.toggle('on', cs[i].getAttribute('data-sport') === '');
    applyFilter(true);
  });
  document.getElementById('more-btn').addEventListener('click', function () { render(false); });
  document.getElementById('cd-all').addEventListener('click', function () { document.getElementById('sec-races').scrollIntoView({ behavior: 'smooth' }); });
  // curated / full-catalogue mode toggle
  document.getElementById('mode-curated').addEventListener('click', function () { setModeUI('curated'); render(true); });
  document.getElementById('mode-all').addEventListener('click', function () { setModeUI('all'); render(true); });
  // hero doors: count which door visitors take (aggregate counts only)
  var doorEls = document.querySelectorAll('[data-door]');
  for (var dr = 0; dr < doorEls.length; dr++) doorEls[dr].addEventListener('click', function () { track('door_' + this.getAttribute('data-door')); });
  renderFirst();
  renderMine();
  renderDefaultPreview();
  // beginner 3-question flow
  var bqs = document.querySelectorAll('.bq');
  for (var bq = 0; bq < bqs.length; bq++) (function (box) {
    var grp = box.getAttribute('data-bq');
    var chs = box.querySelectorAll('[data-bqv]');
    for (var ci = 0; ci < chs.length; ci++) chs[ci].onclick = function () {
      for (var cj = 0; cj < chs.length; cj++) chs[cj].classList.remove('on');
      this.classList.add('on');
      BQ[grp] = this.getAttribute('data-bqv');
      renderFirst();
    };
  })(bqs[bq]);
  // calculator wiring
  document.getElementById('calc-btn').addEventListener('click', calcRun);
  document.getElementById('calc-target').addEventListener('change', function () {
    document.getElementById('calc-age-wrap').style.display = this.value === 'schkm' ? '' : 'none';
    document.getElementById('calc-custom-wrap').style.display = this.value === 'custom' ? '' : 'none';
  });
  // outbound official-entry clicks, tracked per race (delegated: covers all renders)
  document.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== document) {
      if (t.getAttribute && t.getAttribute('data-outbound')) { track('outbound_entry', t.getAttribute('data-outbound')); break; }
      t = t.parentNode;
    }
  });
  // compare + checklist selects
  var opts = RACES.map(function (r) { return '<option value="' + esc(r.sourceKey) + '">' + esc((r.startDate || '待定') + ' · ' + (r.nameZh || r.nameEn || '')) + '</option>'; }).join('');
  document.getElementById('cmp-a').innerHTML = opts;
  document.getElementById('cmp-b').innerHTML = opts;
  document.getElementById('chk-sel').innerHTML = opts;
  if (RACES.length > 1) document.getElementById('cmp-b').selectedIndex = 1;
  // assistant tabs
  var tabs = document.querySelectorAll('.tab');
  for (var t = 0; t < tabs.length; t++) tabs[t].onclick = function () {
    for (var u = 0; u < tabs.length; u++) tabs[u].classList.remove('on');
    this.classList.add('on');
    var name = this.getAttribute('data-tab');
    ['match', 'chat', 'compare', 'checklist'].forEach(function (n) {
      document.getElementById('tab-' + n).style.display = n === name ? 'block' : 'none';
    });
  };
  wireAiButton('m-btn', 'm-answer', function () {
    var age = Number(document.getElementById('m-age').value);
    if (!age) { alert('請填寫年齡'); return null; }
    track('use_match');
    var body = {
      age: age,
      gender: document.getElementById('m-gender').value,
      sport: document.getElementById('m-sport').value,
      region: document.getElementById('m-region').value,
      level: document.getElementById('m-level').value,
      goal: document.getElementById('m-goal').value,
      budget: document.getElementById('m-budget').value,
      months: document.getElementById('m-months').value
    };
    // remember what they typed (this browser only) so the personal profile
    // and this form pre-fill next visit
    var mp = loadProfile() || {};
    mp.age = body.age; mp.gender = body.gender; mp.sport = body.sport; mp.region = body.region;
    mp.level = body.level; mp.goal = body.goal; mp.budget = body.budget; mp.months = body.months;
    if (body.level) mp.expMode = 'pb';
    saveProfile(mp);
    refreshProfileUI();
    return { path: '/api/match', body: body };
  });
  wireAiButton('chat-btn', 'chat-answer', function () {
    var q = document.getElementById('chat-q').value.trim();
    if (!q) { alert('請先打你嘅問題'); return null; }
    return { path: '/api/chat', body: { question: q } };
  });
  wireAiButton('cmp-btn', 'cmp-answer', function () {
    return { path: '/api/compare', body: { a: document.getElementById('cmp-a').value, b: document.getElementById('cmp-b').value } };
  });
  wireAiButton('chk-btn', 'chk-answer', function () {
    return { path: '/api/checklist', body: { key: document.getElementById('chk-sel').value } };
  });
  // personal profile wiring
  document.getElementById('p-exp-pb').addEventListener('click', function () { markProfileStarted(); setExpMode('pb'); });
  document.getElementById('p-exp-new').addEventListener('click', function () { markProfileStarted(); setExpMode('new'); });
  ['p-sport', 'p-budget', 'p-level', 'p-goalexp', 'p-region', 'p-target', 'p-shoe', 'p-diet'].forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('focus', markProfileStarted);
    el.addEventListener('input', markProfileStarted);
    el.addEventListener('change', markProfileStarted);
  });
  document.getElementById('p-more-toggle').addEventListener('click', function () {
    markProfileStarted();
    var m = document.getElementById('p-more');
    var open = m.style.display !== 'block';
    m.style.display = open ? 'block' : 'none';
    this.textContent = open ? '收起額外資料 ▴' : '想要更準嘅推介？加多幾樣（唔使填晒，隨時跳過）▾';
  });
  document.getElementById('p-btn').addEventListener('click', function () {
    var level = document.getElementById('p-level').value.trim();
    if (P_EXP === 'pb' && !level) { alert('請填你嘅 PB／水平，或者揀「未跑過／唔知」'); return; }
    var prev = loadProfile() || {};
    var p = {
      sport: document.getElementById('p-sport').value,
      expMode: P_EXP,
      level: P_EXP === 'pb' ? level : '',
      goal: P_EXP === 'new' ? document.getElementById('p-goalexp').value : (prev.goal || ''),
      budget: document.getElementById('p-budget').value.trim(),
      region: document.getElementById('p-region').value,
      target: document.getElementById('p-target').value.trim(),
      shoe: document.getElementById('p-shoe').value.trim(),
      diet: document.getElementById('p-diet').value.trim(),
      age: prev.age || '', gender: prev.gender || '', months: prev.months || ''
    };
    saveProfile(p);
    track('profile_completed');
    refreshProfileUI();
    prefillMatchForm(p);
    runProfileMatch(p);
  });
  document.getElementById('p-rerun').addEventListener('click', function () {
    var p = loadProfile();
    if (p) runProfileMatch(p);
  });
  document.getElementById('p-edit').addEventListener('click', function () {
    var p = loadProfile();
    if (p) fillProfileForm(p);
    document.getElementById('p-view').style.display = 'none';
    document.getElementById('p-form-wrap').style.display = 'block';
  });
  document.getElementById('p-clear').addEventListener('click', function () {
    wipeProfile();
    document.getElementById('p-sport').value = 'any';
    document.getElementById('p-budget').value = '';
    document.getElementById('p-level').value = '';
    document.getElementById('p-goalexp').selectedIndex = 0;
    document.getElementById('p-region').value = 'any';
    document.getElementById('p-target').value = '';
    document.getElementById('p-shoe').value = '';
    document.getElementById('p-diet').value = '';
    setExpMode('pb');
    var ans = document.getElementById('p-answer');
    ans.style.display = 'none'; ans.innerHTML = '';
    refreshProfileUI();
    alert('已經清除晒你存喺呢部裝置嘅資料。');
  });
  var existingProfile = loadProfile();
  if (existingProfile) { fillProfileForm(existingProfile); prefillMatchForm(existingProfile); }
  refreshProfileUI();
  renderCountdown();
  render(true);
}

fetch('/api/races').then(function (r) { return r.json(); }).then(init).catch(function () {
  document.getElementById('tb-count').textContent = '賽事資料載入失敗，請重新整理頁面。';
});

/* ---------- rankings (section 05) ---------- */
var RK = null, RK_SPORT = '', RK_BOARD = '', RK_EVENT = '', RK_SEX = 'male';
function rkRenderSports() {
  var sports = (RK && RK.sports) || [];
  var el = document.getElementById('rk-sports');
  el.innerHTML = sports.map(function (s) { return '<button class="chip' + (s === RK_SPORT ? ' on' : '') + '" data-rksport="' + esc(s) + '">' + esc(s) + '</button>'; }).join('');
  var bs = el.querySelectorAll('.chip');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { RK_SPORT = this.getAttribute('data-rksport'); RK_BOARD = ''; rkRenderRankings(); };
}
function rkRenderRankings() {
  rkRenderSports();
  var body = document.getElementById('rk-body');
  var boards = (RK && RK.boards ? RK.boards : []).filter(function (b) { return b.sport === RK_SPORT; });
  if (!boards.length) { body.innerHTML = '<p style="color:var(--dim);font-size:13.5px">呢個運動暫時未有排名榜。</p>'; return; }
  var found = false;
  boards.forEach(function (b) { if (b.id === RK_BOARD) found = true; });
  if (!found) RK_BOARD = boards[0].id;
  var board = null;
  boards.forEach(function (b) { if (b.id === RK_BOARD) board = b; });
  var html = '';
  if (boards.length > 1) {
    html += '<div class="chips" style="margin-top:0">' + boards.map(function (b) { return '<button class="chip' + (b.id === RK_BOARD ? ' on' : '') + '" data-rkboard="' + esc(b.id) + '">' + esc(b.region) + ' · ' + esc(b.title) + '</button>'; }).join('') + '</div>';
  }
  html += '<div style="margin-top:14px">';
  if (board.attribution) html += '<div class="rk-attr">' + esc(board.attribution) + '</div>';
  if (board.linkOnly) {
    var links = (board.links && board.links.length) ? board.links : [{ label: board.sourceName, url: board.sourceUrl }];
    html += links.map(function (l) { return '<a class="rk-linkcard" href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="t">' + esc(l.label) + '</span><br><span class="go">去官方來源睇 →</span></a>'; }).join('');
  } else {
    var evs = board.events || [];
    var evNames = [];
    evs.forEach(function (e) { if (evNames.indexOf(e.event) < 0) evNames.push(e.event); });
    if (!RK_EVENT || evNames.indexOf(RK_EVENT) < 0) RK_EVENT = evNames[0];
    var cur = null;
    evs.forEach(function (e) { if (e.event === RK_EVENT && e.sex === RK_SEX) cur = e; });
    if (!cur && evs.length) { cur = evs[0]; RK_EVENT = cur.event; RK_SEX = cur.sex; }
    html += '<div class="tb-selects" style="margin-top:0"><span class="tb-label">項目</span><select id="rk-event" style="flex:1 1 140px">' + evNames.map(function (n) { return '<option value="' + esc(n) + '"' + (n === RK_EVENT ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select>'
      + '<span class="tb-label">組別</span><select id="rk-sex" style="flex:1 1 100px"><option value="male"' + (RK_SEX === 'male' ? ' selected' : '') + '>男子</option><option value="female"' + (RK_SEX === 'female' ? ' selected' : '') + '>女子</option></select></div>';
    if (cur) {
      html += '<div class="rk-tablewrap" style="margin-top:12px"><table class="rk"><thead><tr><th>名次</th><th>運動員</th><th>成績</th><th>日期 · 賽事 · 地點</th></tr></thead><tbody>'
        + cur.rows.map(function (r) { return '<tr><td class="rk-rank fd">' + r.rank + '</td><td>' + esc(r.name) + '</td><td class="rk-res fd">' + esc(r.result) + '</td><td class="rk-meta">' + esc(r.meta || '') + '</td></tr>'; }).join('')
        + '</tbody></table></div>';
    }
  }
  if (board.note) html += '<p class="rk-src">' + esc(board.note) + '</p>';
  html += '<p class="rk-src">來源：<a href="' + esc(board.sourceUrl) + '" target="_blank" rel="noopener">' + esc(board.sourceName) + '</a> · ' + esc(board.updatedLabel || '') + '</p>';
  html += '</div>';
  body.innerHTML = html;
  var bb = body.querySelectorAll('[data-rkboard]');
  for (var i = 0; i < bb.length; i++) bb[i].onclick = function () { RK_BOARD = this.getAttribute('data-rkboard'); RK_EVENT = ''; rkRenderRankings(); };
  var es = document.getElementById('rk-event');
  if (es) es.addEventListener('change', function () { RK_EVENT = this.value; rkRenderRankings(); });
  var ss = document.getElementById('rk-sex');
  if (ss) ss.addEventListener('change', function () { RK_SEX = this.value; rkRenderRankings(); });
}
fetch('/api/rankings').then(function (r) { return r.json(); }).then(function (d) {
  RK = d;
  RK_SPORT = (d.sports && d.sports[0]) || '';
  rkRenderRankings();
}).catch(function () {
  document.getElementById('rk-body').innerHTML = '<p style="color:var(--dim);font-size:13.5px">排名榜暫時載入唔到，請遲啲再試。</p>';
});
// count a rankings view once per page load, when the section scrolls into view
try {
  var rkSec = document.getElementById('sec-rankings');
  if (rkSec && 'IntersectionObserver' in window) {
    var rkObs = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) if (entries[i].isIntersecting) { track('view_rankings'); rkObs.disconnect(); }
    }, { threshold: 0.15 });
    rkObs.observe(rkSec);
  }
} catch (e) {}
</script>
</body>
</html>`;

