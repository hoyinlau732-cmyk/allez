// ALLEZ shared shell: stylesheet, client script, page chrome (site bar +
// footer) and the page composer used by every route. Split out of the old
// single-file page.js in the 2026-12-13 multi-page restructure. partners.js
// and trust.js lift the <style> block from page.js, which re-exports the hub
// page built from this shell, so the design cannot drift apart.
const CSS = `  /* ---------- design tokens (Refactoring UI system, 2026-12-14) ----------
     One spacing scale, one type scale, a brand-red scale, a warm-grey
     neutral scale, and semantic colours kept separate from the brand.
     Legacy names (--bg/--surface/--accent/…) alias the tokens so every
     component — including partners/trust, which lift this stylesheet —
     stays on the system. Text pairs verified WCAG AA (>= 4.5:1). */
  :root {
    /* spacing scale */
    --sp-1: 4px; --sp-2: 8px; --sp-3: 12px; --sp-4: 16px; --sp-5: 20px; --sp-6: 24px; --sp-8: 32px; --sp-10: 40px;
    /* type scale */
    --fs-1: 12px; --fs-2: 13.5px; --fs-3: 15px; --fs-4: 18px; --fs-5: 24px; --fs-6: 30px;
    /* brand red scale (identity: base #d92323) */
    --brand: #d92323; --brand-hover: #b01e1e; --brand-text: #b01e1e; --brand-tint: #fbe9e9; --brand-bright: #ff6b64; --on-brand: #ffffff;
    /* warm-grey neutral scale (#f2f4f0 / #10130e lineage; no pure black/white) */
    --n-100: #f2f4f0; --n-50: #fcfcfa; --n-200: #e9ece5; --n-300: #d8dcd2; --n-400: #b9beb0; --n-600: #454b44; --n-900: #171a16; --n-950: #10130e; --on-ink: #f5f7f1;
    /* semantic colours — separate from brand */
    --warn: #e8590c; --warn-strong: #c2410c; --warn-text: #c2410c; /* deep-orange warning family; #e8590c is accents/bars only (white text on it fails AA), chips use the darker shade, text uses --warn-text */
    --amber: #e8a13a; --amber-text: #231600;
    --ok: #15803d; --ok-bg: #e2f4e5; --ok-text: #14702e;
    /* legacy aliases */
    --bg: var(--n-100); --surface: var(--n-50); --surface-alt: var(--n-200);
    --text: var(--n-900); --dim: var(--n-600);
    --border: var(--n-300); --border-strong: var(--n-400);
    --accent: var(--brand); --accent-soft: var(--brand-tint); --accent-bright: var(--brand-bright); --on-accent: var(--on-brand);
    --ink: var(--n-950);
    --radius: 12px;
    --shadow-card: 0 1px 2px rgba(16,19,14,.05), 0 8px 24px -16px rgba(16,19,14,.25);
    --shadow-pop: 0 2px 4px rgba(16,19,14,.06), 0 16px 40px -16px rgba(16,19,14,.35);
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --brand: #ff5147; --brand-hover: #ff6b64; --brand-text: #ff8a80; --brand-tint: #3d1d1b; --brand-bright: #ff6b64;
      --warn: #f0762a; --warn-strong: #c2410c; --warn-text: #f0762a;
      --ok-bg: #17351d; --ok-text: #7ed492;
      --bg: #131511; --surface: #1f211d; --surface-alt: #2b2d27;
      --text: #f2f3ed; --dim: #bcc0b4;
      --border: #3b3e36; --border-strong: #4a4d43;
      --accent: var(--brand); --accent-soft: var(--brand-tint); --accent-bright: var(--brand-bright);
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
  .hero-statsline { display: flex; gap: 18px; flex-wrap: wrap; margin-top: 10px; font-size: 13px; opacity: .8; }
  .hero-statsline b { font-size: 15px; font-weight: 900; }
  .hero-stats .lab { font-size: 12px; opacity: .5; letter-spacing: 1px; }
  .hero-stats .num { font-size: 30px; font-weight: 900; line-height: 1.15; }
  .hero-cd { border-top: 1px solid rgba(127,127,127,.25); margin-top: 28px; padding-top: 22px; display: flex; gap: 26px; align-items: center; flex-wrap: wrap; }
  .hero-nav { border-top: 1px solid rgba(127,127,127,.25); margin-top: 22px; padding-top: 18px; display: flex; gap: 10px; flex-wrap: wrap; }
  .hero-nav a { color: var(--on-ink); text-decoration: none; font-size: 14px; font-weight: 700; padding: 8px 16px; border: 1px solid rgba(255,255,255,.35); border-radius: 999px; }
  .hero-nav a:active { background: rgba(255,255,255,.12); }
  .hero-nav a.hn-hot { background: var(--accent); border-color: var(--accent); color: #fff; }
  .hn-new { font-size: 11px; background: #fff; color: var(--accent); border-radius: 4px; padding: 1px 5px; margin-left: 4px; vertical-align: 2px; }
  /* ---------- hero doors ---------- */
  .doors { display: flex; gap: 10px; margin-top: 20px; overflow-x: auto; padding-bottom: 6px; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; }
  .door { flex: 0 0 76%; scroll-snap-align: start; }
  @media (min-width: 768px) { .doors { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); overflow: visible; padding-bottom: 0; } .door { flex: none; } }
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
  .first-row .meta { color: var(--dim); font-size: 13px; }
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
  .btn-red { background: var(--brand); color: var(--on-brand); padding: 11px 20px; font-size: 14.5px; }
  .btn-red:hover { background: var(--brand-hover); }
  .btn-red:disabled { opacity: .55; cursor: wait; }
  .btn-ghostw { background: transparent; color: inherit; border: 1px solid rgba(127,127,127,.5); padding: 10px 18px; font-size: 14.5px; }
  .btn-ink { background: var(--ink); color: var(--on-ink); padding: 8px 16px; font-size: 13.5px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; }
  .btn-line { background: var(--surface); color: var(--text); border: 1px solid var(--border-strong); padding: 8px 16px; font-size: 13.5px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; }
  .btn-line:disabled { opacity: .55; cursor: wait; }
  .btn-ok { background: var(--ok); color: #fff; padding: 8px 16px; font-size: 13.5px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; }
  .btn-ok:hover { filter: brightness(1.08); }
  .btn-pkg { background: var(--accent-soft); color: var(--accent); border: 1px solid var(--accent); padding: 8px 16px; font-size: 13.5px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; }

  /* ---------- checked line ---------- */
  .checked { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 14px 0 2px; color: var(--dim); font-size: 13px; }

  /* ---------- sticky filter toolbar ---------- */
  .toolbar { position: sticky; top: 0; z-index: 30; background: color-mix(in srgb, var(--bg) 95%, transparent); backdrop-filter: blur(8px); border-bottom: 1px solid var(--border); padding: 12px 0 14px; margin-top: 10px; }
  .tb-row1 { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .tb-sortsum { background: none; border: none; color: var(--dim); font-size: 13px; font-weight: 700; cursor: pointer; font-family: inherit; padding: 6px 2px; min-height: 44px; display: inline-flex; align-items: center; }
  .tb-sortsum span { color: var(--text); font-weight: 800; }
  .tb-title { font-weight: 900; font-size: 15px; display: flex; align-items: center; gap: 7px; }
  .tb-title .bar { width: 10px; height: 10px; border-radius: 3px; background: var(--accent); display: inline-block; }
  .tb-count { color: var(--dim); font-size: 13.5px; }
  .tb-clear { margin-left: 6px; background: none; border: none; color: var(--brand-text); font-weight: 800; font-size: 13.5px; cursor: pointer; font-family: inherit; display: none; }
  #tb-toggle { display: inline-flex; margin-left: auto; align-items: center; gap: 6px; background: var(--surface); border: 1px solid var(--border-strong); color: var(--text); border-radius: 999px; padding: 6px 13px; min-height: 44px; font-size: 13px; font-weight: 800; cursor: pointer; font-family: inherit; }
  .tb-badge { display: none; background: var(--accent); color: var(--on-accent); border-radius: 999px; font-size: 11px; font-weight: 800; min-width: 18px; height: 18px; padding: 0 5px; align-items: center; justify-content: center; }
  #filter-body { display: none; }
  .toolbar.open #filter-body { display: block; max-height: 46vh; overflow-y: auto; }
  .toolbar:not(.open) { padding: 8px 0 10px; }
  .chips { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  .chip { min-height: 44px; padding: 6px 14px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--dim); font-size: 13.5px; font-weight: 700; cursor: pointer; font-family: inherit; display: inline-flex; align-items: center; gap: 7px; }
  .chip .cdot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
  .chip.on { background: var(--ink); color: var(--on-ink); border-color: var(--ink); }
  .fitem.hx-hot label { color: var(--accent); }
  .fitem.hx-hot input { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-soft); }
  .toggles { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  .toggle { min-height: 44px; display: inline-flex; align-items: center; padding: 7px 15px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--dim); font-size: 13.5px; font-weight: 700; cursor: pointer; font-family: inherit; }
  .toggle.on { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
  .tb-selects { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  .tb-selects select { flex: 1 1 150px; }
  .tb-label { align-self: center; font-size: 12.5px; font-weight: 800; color: var(--dim); margin-right: 2px; }
  select, input, textarea { width: 100%; padding: 9px 12px; border: 1px solid var(--border); border-radius: 10px; font-size: 16px; font-family: inherit; background: var(--surface); color: var(--text); }
  /* hero search: the global width:100% would squeeze the placeholder out
     of the flex row — the input takes the free space, the button its own */
  .hero-search input[type="search"] { flex: 1 1 0; min-width: 0; width: auto; }
  .hero-search .btn { flex: none; }
  .tb-sortwrap { display: inline-flex; align-items: center; gap: 6px; color: var(--dim); font-size: 13px; font-weight: 700; min-height: 44px; }
  .tb-sortwrap select { width: auto; min-height: 44px; padding: 6px 8px; font-size: 13.5px; font-weight: 700; }
  textarea { min-height: 48px; resize: vertical; }

  /* ---------- rankings ---------- */
  .rk-tablewrap { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); box-shadow: var(--shadow-card); }
  table.rk { width: 100%; border-collapse: collapse; font-size: 14px; }
  table.rk th { text-align: left; font-size: 12px; letter-spacing: 1px; color: var(--dim); padding: 10px 14px; border-bottom: 1px solid var(--border); background: var(--surface-alt); white-space: nowrap; }
  table.rk td { padding: 8px 14px; border-bottom: 1px solid var(--border); vertical-align: top; }
  table.rk tr:last-child td { border-bottom: none; }
  table.rk td.rk-rank { font-weight: 900; width: 52px; }
  table.rk td.rk-res { font-weight: 800; white-space: nowrap; font-variant-numeric: tabular-nums; }
  table.rk td.rk-meta { color: var(--dim); font-size: 13px; }
  .rk-src { color: var(--dim); font-size: 13px; margin-top: 10px; }
  .rk-src a { color: var(--ink); font-weight: 700; }
  .rk-attr { border: 1px solid var(--accent); background: var(--accent-soft); border-radius: var(--radius); padding: 12px 16px; font-size: 13.5px; margin-bottom: 14px; }
  .rk-linkcard { display: block; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-card); padding: 18px 20px; text-decoration: none; color: var(--text); margin-bottom: 12px; }
  .rk-linkcard .t { font-weight: 900; font-size: 16px; }
  .rk-linkcard .go { color: var(--brand-text); font-weight: 800; font-size: 13px; margin-top: 6px; display: inline-block; }

  /* ---------- sections ---------- */
  .sec { margin-top: var(--sp-8); }
  .sec-head { display: flex; align-items: baseline; gap: var(--sp-3); margin-bottom: 6px; }
  .sec-no { color: var(--accent); font-weight: 900; font-size: 22px; }
  .sec-head h2 { font-size: var(--fs-5); font-weight: 900; }
  .sec-head h1 { font-size: var(--fs-5); font-weight: 900; }
  .sec-head .line { flex: 1; border-top: 1px solid var(--border); transform: translateY(-4px); }
  .sec-sub { color: var(--dim); font-size: var(--fs-2); margin-bottom: var(--sp-4); max-width: 720px; }

  /* ---------- home layout system (2026-12-18 overhaul) ----------
     Home only: the hub is nine blocks on the shared spacing scale
     (.sec margin + .sec-head everywhere). These rules give the three
     new home blocks their shape and keep the closing-soon strip a
     horizontal scroller on phones so nothing stacks into a wall. */
  .hero-line { font-size: 15.5px; line-height: 1.65; margin-top: 18px; max-width: 640px; font-weight: 400; }
  .hub-band { background: var(--ink); color: var(--on-ink); border-radius: var(--radius); padding: var(--sp-5); position: relative; overflow: hidden; }
  @media (min-width: 640px) { .hub-band { padding: var(--sp-6); } }
  .hub-band:before { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(-45deg, rgba(255,255,255,0.045) 0 2px, transparent 2px 26px); pointer-events: none; }
  .hub-band-head { position: relative; display: flex; gap: var(--sp-4); align-items: flex-start; justify-content: space-between; flex-wrap: wrap; }
  .hub-band h2 { font-size: var(--fs-5); font-weight: 900; }
  .hub-band-sub { opacity: .75; font-size: var(--fs-2); margin-top: 2px; }
  .hub-band-cta { display: flex; gap: var(--sp-2); flex-wrap: wrap; }
  .hub-band .doors { position: relative; margin-top: var(--sp-4); }
  .hub-cd { scrollbar-width: thin; }
  @media (max-width: 767px) {
    .hub-cd { display: flex; gap: 10px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 6px; -webkit-overflow-scrolling: touch; }
    .hub-cd > * { flex: 0 0 86%; scroll-snap-align: start; min-width: 0; }
  }
  @media (min-width: 768px) { .hub-cd { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; } .hub-cd > * { min-width: 0; } }
  .hub-two { display: grid; gap: 10px; }
  @media (min-width: 768px) { .hub-two { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .hub-sublinks { margin-top: var(--sp-3); font-size: var(--fs-2); color: var(--dim); }
  .hub-sublinks a { color: var(--ink); font-weight: 700; text-decoration: none; border-bottom: 2px solid var(--accent); }
  .mystrip-in .ms-x { margin-left: 2px; background: none; border: none; color: var(--dim); font-size: 13px; line-height: 1; cursor: pointer; padding: 4px 6px; font-family: inherit; }

  /* ---------- race cards ---------- */
  .grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
  @media (min-width: 1024px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .grid > * { min-width: 0; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-card); padding: var(--sp-5); display: flex; gap: var(--sp-4); }
  @media (min-width: 640px) { .card { padding: var(--sp-6); } }
  @media (min-width: 1024px) { .card:hover { box-shadow: var(--shadow-pop); } }
  .datebox { flex: 0 0 56px; width: 56px; border-radius: 10px; text-align: center; padding: 10px 2px 8px; height: fit-content; }
  .datebox .d { font-size: 30px; font-weight: 900; line-height: 1; }
  .datebox .m { font-size: 12px; font-weight: 800; margin-top: 3px; }
  .datebox.tbc { font-size: 12px; font-weight: 800; line-height: 1.5; padding: 12px 4px; }
  .card-main { flex: 1; min-width: 0; }
  .card h3 { font-size: var(--fs-4); font-weight: 900; line-height: 1.35; }
  .card .en { color: var(--dim); font-size: var(--fs-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  /* badges / chips share one baseline style: --fs-1, same padding + pill */
  .badges { display: flex; gap: 6px; flex-wrap: wrap; margin: 9px 0 4px; align-items: center; }
  .badge { font-size: var(--fs-1); font-weight: 800; padding: 2px 9px; border-radius: 999px; white-space: nowrap; line-height: 1.5; }
  .badge-sport { color: #fff; }
  .badge-region { border: 1px solid var(--border-strong); color: var(--dim); }
  .badge-type { background: var(--surface-alt); color: var(--dim); }
  .b-open { background: var(--ok-bg); color: var(--ok-text); }
  .b-ok { background: var(--ok-bg); color: var(--ok-text); }
  .b-closed { background: var(--surface-alt); color: var(--dim); }
  .b-tbc { background: #fdf0d3; color: #8a5f00; }
  @media (prefers-color-scheme: dark) { .b-tbc { background: #3d2f08; color: #f0c75e; } }
  .b-restr { background: var(--surface); color: var(--dim); border: 1px solid var(--border-strong); }
  .b-pkg { background: var(--accent-soft); color: var(--brand-text); border: 1px solid var(--accent); text-decoration: none; }
  .fields { margin-top: 6px; }
  .field { display: flex; gap: 10px; font-size: var(--fs-2); padding: 6px 0; border-top: 1px solid var(--border); }
  .field:first-child { border-top: none; }
  .field .k { flex: 0 0 48px; color: var(--dim); font-size: var(--fs-1); padding-top: 1px; }
  .field .v { flex: 1; min-width: 0; }
  .urgent { color: var(--warn-text); font-weight: 800; }
  .fromnow { color: var(--dim); font-weight: 700; }
  .cert { margin-top: 8px; font-size: var(--fs-1); line-height: 1.65; color: var(--dim); }
  .card-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; }
  .guide { display: none; background: var(--surface-alt); border-radius: 10px; padding: 13px 15px; font-size: 13.5px; margin-top: 12px; }
  .guide .guide-gen { font-size: 12px; font-weight: 700; letter-spacing: .05em; color: var(--dim); margin-bottom: 6px; }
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
  .cmt .meta { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 13px; color: var(--dim); }
  .cmt .nm { font-weight: 800; color: var(--text); font-size: 13.5px; }
  .cmt .tag { background: var(--accent-soft); color: var(--accent); font-weight: 800; font-size: 11px; padding: 1px 8px; border-radius: 999px; }
  .cmt .tx { font-size: 13.5px; margin-top: 3px; white-space: pre-wrap; word-break: break-word; }
  .cmt-empty { font-size: 13.5px; color: var(--dim); background: var(--surface-alt); border-radius: 10px; padding: 12px 14px; }
  .cmtgate { font-size: 13.5px; color: var(--dim); background: var(--surface-alt); border-radius: 10px; padding: 12px 14px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-bottom: 12px; }
  .cmtform { margin-top: 12px; display: flex; flex-direction: column; gap: 8px; }
  .cmtform .rowin { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  .cmtform .rowin input { flex: 1 1 140px; width: auto; }
  .cmtform .rowin select { flex: 0 1 150px; width: auto; }
  .cmtform .hint { font-size: 12px; color: var(--dim); }
  .cmt-msg { font-size: 13px; color: var(--dim); }
  .cmt .stars { color: var(--accent); font-size: 12.5px; letter-spacing: 1px; }
  .cmt-avg { font-size: 13px; color: var(--dim); padding: 2px 0 8px; }
  .cmt-avg .stars { color: var(--accent); letter-spacing: 1px; }
  /* ---------- two-layer comments: one-line box first, ratings behind a tap ---------- */
  .cmt-title { font-weight: 900; font-size: 15px; margin-bottom: 8px; }
  .cmt-lead { font-weight: 800; font-size: 14.5px; margin-bottom: 8px; }
  .cmtchips { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
  .cmtchip { min-height: 44px; display: inline-flex; align-items: center; border: 1px solid var(--border-strong); background: var(--surface); color: var(--text); border-radius: 999px; padding: 4px 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; }
  .cmtchip:active { background: var(--accent-soft); }
  .cmtmore { display: none; flex-direction: column; gap: 8px; border-top: 1px dashed var(--border); padding-top: 10px; }
  .cmtmore.open { display: flex; }
  /* ---------- YouTube-style layer: replies + sort ---------- */
  .cmtsort { display: flex; gap: 6px; margin: 2px 0 4px; }
  .cmtsort button { min-height: 44px; display: inline-flex; align-items: center; border: 1px solid var(--border-strong); background: var(--surface); color: var(--dim); border-radius: 999px; padding: 3px 12px; font-size: 12.5px; font-weight: 700; cursor: pointer; }
  .cmtsort button.on { background: var(--accent-soft); color: var(--accent); border-color: var(--accent); }
  .replybtn { background: none; border: none; color: var(--accent); font-weight: 800; font-size: 12.5px; cursor: pointer; padding: 0; }
  .cmt-replies { margin: 4px 0 2px 14px; padding-left: 12px; border-left: 2px solid var(--border); }
  .cmt-replies .cmt { padding: 8px 0; }
  .cmt-replies .cmt .tx { font-size: 13px; }
  .cmtreplybox { display: none; margin: 8px 0 4px 14px; flex-direction: column; gap: 6px; }
  .cmtreplybox.open { display: flex; }
  .cmtreplybox textarea { min-height: 54px; }
  .cmtreplybox .rowin { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  .cmtreplybox .rowin input { flex: 1 1 140px; width: auto; }
  .usefulbtn { border: 1px solid var(--border-strong); background: var(--surface); color: var(--dim); border-radius: 999px; padding: 1px 10px; font-size: 12px; font-weight: 800; cursor: pointer; }
  .reportbtn { border: 1px solid var(--border); background: none; color: var(--dim); border-radius: 999px; padding: 1px 10px; font-size: 12px; font-weight: 700; cursor: pointer; }
  .reportbtn[disabled] { opacity: .65; cursor: default; }
  /* Selected filter state must read without colour (wave 14): the
     pressed chip is heavier, underlined and ringed, and carries
     aria-pressed for screen readers — colour is only the third cue. */
  .chip.on, .toggle.on { font-weight: 900; text-decoration: underline; text-underline-offset: 3px; box-shadow: inset 0 0 0 1.5px currentColor; }
  .guide-upd { font-size: 13px; color: var(--dim); margin-top: 8px; }
  .emlabel { display: block; font-size: 13px; font-weight: 700; color: var(--text); margin-bottom: 4px; }
  .sharebar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin: 14px 0 4px; }
  .sharebar .sb-lbl { font-size: 13.5px; font-weight: 800; margin-right: 2px; }
  .relblock { margin-top: 22px; }
  .relblock .rel-title { font-size: 16px; font-weight: 900; margin-bottom: 10px; }
  .relblock .rel-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; padding: 9px 0; border-top: 1px solid var(--border); }
  .relblock .rel-row a { color: var(--ink); font-weight: 700; text-decoration: none; }
  .relblock .rel-meta { color: var(--dim); font-size: 13px; }
  .usefulbtn.on { background: var(--accent-soft); color: var(--accent); border-color: var(--accent); }
  .usefulbtn:disabled { opacity: .65; cursor: default; }
  .starpick { display: flex; gap: 2px; align-items: center; }
  .starpick .lbl { font-size: 12.5px; color: var(--dim); margin-right: 4px; }
  .starpick button { background: none; border: none; font-size: 22px; line-height: 1; cursor: pointer; color: var(--border); padding: 2px; min-width: 44px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; font-family: inherit; }
  .starpick button.on { color: var(--accent); }
  .more { text-align: center; margin-top: 22px; }

  /* ---------- list view toggle + compact view ---------- */
  .view-toggle { display: inline-flex; gap: 6px; }
  .vbtn { min-height: 44px; display: inline-flex; align-items: center; padding: 5px 13px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--dim); font-size: 12.5px; font-weight: 800; cursor: pointer; font-family: inherit; }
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

  /* ---------- slim list cards (RUNNET-style discipline, 2026-12-14) ----------
     List contexts render .card.slim: date box, name, status + deadline
     chips, at most 2 key facts, 2 primary actions — nothing else. Heavy
     content lives on /race/<key>. Uniform heights come from the grid
     stretch + a clamped 2-line title + actions pinned to the bottom. */
  .card.slim { height: 100%; }
  .slim .card-main { display: flex; flex-direction: column; }
  .slim h3 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 2.7em; }
  .slim h3 a { color: inherit; text-decoration: none; }
  .slim h3 a:hover { color: var(--brand-text); }
  .slim .badges { margin: var(--sp-2) 0 0; }
  .s-facts { margin-top: var(--sp-2); display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .s-fact { font-size: var(--fs-2); color: var(--dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .s-fact.s-fee { white-space: normal; overflow: visible; text-overflow: clip; overflow-wrap: anywhere; }
  .slim .card-actions { margin-top: auto; padding-top: var(--sp-3); }
  .grid.compact .slim h3 { min-height: 0; -webkit-line-clamp: 1; }
  .grid.compact .slim .s-fee { display: none; }
  .grid.compact .slim .card-actions { padding-top: var(--sp-2); }

  /* ---------- home type tiles + region entries ---------- */
  .tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--sp-2); }
  @media (min-width: 768px) { .tiles { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
  .tile { display: block; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-card); padding: var(--sp-4) var(--sp-2); text-align: center; text-decoration: none; color: var(--text); }
  .tile .tt { font-size: var(--fs-3); font-weight: 900; display: block; }
  .tile .ts { font-size: var(--fs-1); color: var(--dim); display: block; margin-top: 2px; }
  .tile:active { background: var(--surface-alt); }
  a.chip { text-decoration: none; }

  /* ---------- countdown section ---------- */
  .cd-list { display: flex; flex-direction: column; gap: 8px; }
  .cd-row { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-card); display: flex; align-items: stretch; overflow: hidden; }
  .cd-bar { flex: 0 0 5px; }
  .cd-row .inner { display: flex; align-items: center; gap: 14px; padding: 12px 16px; flex: 1; flex-wrap: wrap; }
  .cd-row .nm { font-weight: 800; font-size: 15px; }
  .cd-row .meta { color: var(--dim); font-size: 13px; }
  .cd-days { margin-left: auto; text-align: right; }
  .cd-days .n { font-size: 26px; font-weight: 900; line-height: 1; }
  .cd-days .u { font-size: 11.5px; color: var(--dim); }

  /* ---------- assistant area ---------- */
  .panel { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); box-shadow: var(--shadow-card); padding: 20px; }
  .panel.prose { max-width: 42em; }
  .panel[id], #rk-body { scroll-margin-top: 70px; }
  .rk-index a.chip { text-decoration: none; }
  .pf-sec { font-weight: 900; font-size: 13.5px; margin: 18px 0 2px; }
  @media (min-width: 640px) { .panel { padding: 24px; } }
  .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
  .tab { padding: 8px 16px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--dim); font-size: 14px; font-weight: 800; cursor: pointer; font-family: inherit; }
  .tab.on { background: var(--ink); color: var(--on-ink); border-color: var(--ink); }
  .fgrid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
  @media (min-width: 640px) { .fgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .fitem label { display: block; font-size: 12.5px; font-weight: 800; color: var(--dim); margin-bottom: 4px; }
  .fitem .note { font-size: 12px; color: var(--dim); margin-top: 4px; }
  .answer { display: none; background: var(--surface-alt); border-radius: 10px; padding: 14px 16px; margin-top: 14px; font-size: 14px; }

  /* ---------- personal profile ---------- */
  .p-note { color: var(--dim); font-size: 12.5px; margin-top: 10px; }
  .p-summary { background: var(--surface-alt); border-radius: 10px; padding: 13px 15px; font-size: 13.5px; }
  .p-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
  .p-more-toggle { background: none; border: none; color: var(--brand-text); font-weight: 800; font-size: 13.5px; cursor: pointer; font-family: inherit; padding: 0; margin-top: 14px; }
  .exp-toggle { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }

  /* ---------- how to enter ---------- */
  .howgrid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
  @media (min-width: 768px) { .howgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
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
  .srcline { margin-top: 10px; font-size: 13px; color: var(--dim); border-top: 1px solid var(--border); padding-top: 8px; }
  .srcline a { color: var(--dim); font-weight: 700; }
  /* deadline chips: semantic warning family only — brand red never appears here */
  .dlchip { display: inline-block; font-size: var(--fs-1); font-weight: 700; border-radius: 999px; padding: 2px 9px; line-height: 1.5; border: 1px solid var(--border-strong); color: var(--dim); vertical-align: 1px; }
  .dlchip.dl-warn { background: var(--warn-strong); border-color: var(--warn-strong); color: #fff; }
  .dlchip.dl-amber { background: var(--amber); border-color: var(--amber); color: var(--amber-text); }
  .dlchip.dl-grey { background: var(--surface-alt); border-color: var(--border); color: var(--dim); }
  .dlchip.dl-tbc { background: #fdf0d3; border-color: #fdf0d3; color: #8a5f00; }
  @media (prefers-color-scheme: dark) { .dlchip.dl-tbc { background: #3d2f08; border-color: #3d2f08; color: #f0c75e; } }
  /* Design build (2026-12-21, proposal items 1/4/6): the decision
     summary at the top of every race detail page — four cells answer
     enterable / deadline / fee / qualifying at a glance, followed by
     the ONE canonical trust stamp for the page. */
  .dsum { border: 1px solid var(--border-strong); border-radius: var(--radius); background: var(--surface); padding: 14px 16px; margin-bottom: 14px; }
  .dsum-head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
  .dsum-title { font-weight: 900; font-size: 15px; }
  .dsum-tag { font-size: 11.5px; font-weight: 800; background: var(--accent); color: var(--on-accent, #fff); border-radius: 999px; padding: 2px 9px; }
  .dsum-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  @media (max-width: 760px) { .dsum-grid { grid-template-columns: 1fr 1fr; } }
  .dsum-cell { background: var(--surface-alt); border-radius: 10px; padding: 9px 11px; min-width: 0; }
  .dsum-k { font-size: 11.5px; font-weight: 800; color: var(--dim); letter-spacing: .04em; margin-bottom: 4px; }
  .dsum-v { font-size: 14.5px; font-weight: 800; line-height: 1.45; }
  .dsum-s { font-size: 12.5px; color: var(--dim); font-weight: 700; margin-top: 2px; }
  .dsum-qual { font-weight: 700; font-size: 13.5px; }
  .dsum-stamp { margin-top: 11px; font-size: 12.5px; color: var(--dim); border-top: 1px solid var(--border); padding-top: 9px; }
  .dsum-stamp a { color: var(--accent); font-weight: 700; }
  .dsum-band { margin-top: 10px; background: #fdf0d3; color: #8a5f00; border-radius: 10px; padding: 9px 11px; font-size: 13px; line-height: 1.55; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
  @media (prefers-color-scheme: dark) { .dsum-band { background: #3d2f08; color: #f0c75e; } }
  .dsum-band .btn { flex: 0 0 auto; }
  /* Design build (proposal item 7): the home featured shelf reads as
     an editorial strip, not a second copy of the card grids above. */
  .grid.hub-ed { display: flex; overflow-x: auto; gap: 14px; scroll-snap-type: x mandatory; padding-bottom: 10px; }
  .grid.hub-ed > .card { flex: 0 0 330px; scroll-snap-align: start; margin: 0; }
  @media (max-width: 760px) { .grid.hub-ed > .card { flex-basis: 85vw; } }
  /* Design build (proposal item 9): per-race reason lines under a
     /match answer — the match engine's own judgements, stated. */
  .match-whys { margin-top: 12px; border-top: 1px solid var(--border); padding-top: 10px; }
  .match-whys-t { font-weight: 800; font-size: 13.5px; margin-bottom: 6px; }
  .match-why { display: flex; gap: 8px; flex-wrap: wrap; align-items: baseline; font-size: 13.5px; padding: 3px 0; }
  .match-why a { font-weight: 700; color: var(--accent); }
  .match-why span { color: var(--dim); }
  .subpick { display: flex; gap: 2px; align-items: center; margin-top: 4px; }
  .subpick .lbl { font-size: 12.5px; color: var(--dim); margin-right: 4px; min-width: 34px; }
  .subpick button { background: none; border: none; font-size: 19px; line-height: 1; cursor: pointer; color: var(--border); padding: 2px; font-family: inherit; }
  .subpick button.on { color: var(--accent); }
  .cmt-subs { font-size: 12.5px; color: var(--dim); margin-top: 3px; }
  .cmt-photo { max-width: 100%; border-radius: 8px; margin-top: 8px; display: block; }
  .photostrip { display: flex; gap: 8px; overflow-x: auto; padding: 6px 0; }
  .photostrip img { height: 110px; border-radius: 8px; flex: 0 0 auto; }
  .racephoto { margin-top: 10px; }
  .racephoto img { max-width: 100%; border-radius: 8px; display: block; }
  .racephoto figcaption { font-size: 11.5px; color: var(--dim); margin-top: 4px; }
  .consent { display: flex; gap: 8px; align-items: flex-start; font-size: 12.5px; color: var(--dim); margin-top: 8px; cursor: pointer; }
  .consent input { margin-top: 3px; }
  .photobtn { display: inline-block; cursor: pointer; }
  .aggbox { background: var(--surface-alt); border-radius: 8px; padding: 8px 12px; font-size: 13px; margin-bottom: 10px; }
  .searchrow { margin-bottom: 10px; }
  .searchrow input { width: 100%; padding: 11px 14px; border: 1px solid var(--border-strong); border-radius: 999px; font-size: 16px; font-family: inherit; background: var(--surface); color: var(--text); }
  #stickybar { display: none; }
  @media (max-width: 768px) {
    #stickybar.show { display: flex; position: fixed; left: 0; right: 0; bottom: 0; z-index: 80; gap: 10px; padding: 10px 12px calc(10px + env(safe-area-inset-bottom)); background: var(--ink); box-shadow: 0 -6px 24px rgba(0,0,0,.25); align-items: center; }
    #stickybar .sb-name { color: var(--on-ink); font-size: 13px; font-weight: 700; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    #stickybar .btn { flex: 0 0 auto; }
    #stickybar .btn-line { color: var(--on-ink); border-color: var(--on-ink); }
  }
  .lastyear { margin-top: 4px; }
  .fx { font-size: 12.5px; color: var(--dim); font-weight: 700; display: block; }
  /* detail loading skeleton (wave 7): reserve the card's height so the
     footer does not jump while the full race record loads */
  #race-detail { min-height: 430px; }
  .skel { border: 1px solid var(--border); border-radius: var(--radius); background: var(--surface); padding: var(--sp-5); }
  .skel .sk-bar { height: 14px; border-radius: 6px; background: var(--surface-alt); margin-bottom: 12px; animation: skpulse 1.2s ease-in-out infinite; }
  .skel .sk-bar.w40 { width: 40%; } .skel .sk-bar.w70 { width: 70%; } .skel .sk-bar.w55 { width: 55%; }
  @keyframes skpulse { 0%, 100% { opacity: 1; } 50% { opacity: .45; } }
  .deepbox { margin-top: 10px; border: 1px dashed var(--border-strong); border-radius: 10px; padding: 4px 12px 8px; }
  .deepbox .dt2 { font-size: var(--fs-1); font-weight: 800; color: var(--dim); letter-spacing: 1px; margin-top: 6px; }
  .deepbox .dsrc { font-size: var(--fs-1); color: var(--dim); margin-top: 6px; }
  .deepbox .dsrc a { color: var(--dim); font-weight: 700; }
  .grid.compact .srcline, .grid.compact .deepbox { display: none; }
  /* The verified-date line and the still-open-route note are trust
     facts, not decoration: they stay visible in compact view too. */
  .grid.compact .srcline.vshow { display: block; }

  /* ---------- my list (personal strip) ---------- */
  .mine-panel { background: var(--surface); border: 1px solid var(--border); border-left: 5px solid var(--accent); border-radius: var(--radius); box-shadow: var(--shadow-card); padding: 18px 20px; }
  .mine-gt { font-size: 13px; font-weight: 800; color: var(--dim); letter-spacing: 1px; margin-bottom: 4px; }
  /* 2026-12-17 additions: /my tabs, race-day checklist, subscription
     pane, home returning-user strip, verified-participation mark,
     course-facts rows. */
  .mytabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
  .mytab { min-height: 44px; padding: 8px 16px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--ink); font-size: 14px; font-weight: 700; cursor: pointer; }
  .mytab.on { background: var(--ink); color: var(--on-ink); border-color: var(--ink); }
  .checkpane { padding: 4px 2px 10px; }
  .checkitem { display: flex; gap: 10px; align-items: flex-start; font-size: 14px; padding: 7px 0; border-bottom: 1px dashed var(--border); cursor: pointer; }
  .checkitem input { width: 20px; height: 20px; flex: none; margin-top: 1px; accent-color: var(--accent); }
  .checkitem input:checked + span { color: var(--dim); text-decoration: line-through; }
  .subhow { margin-top: 14px; font-size: 13px; color: var(--dim); line-height: 1.7; background: var(--surface-alt); border-radius: 10px; padding: 10px 12px; }
  #mystrip { margin-bottom: 4px; }
  .mystrip-in { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; background: var(--surface-alt); border: 1px solid var(--border); border-radius: 12px; padding: 10px 14px; }
  .mystrip-in .ms-t { font-size: 12.5px; font-weight: 800; letter-spacing: 1px; color: var(--dim); }
  .mystrip-in .ms-item { font-size: 14px; font-weight: 700; color: var(--ink); text-decoration: none; }
  .mystrip-in .ms-go { color: var(--accent); margin-left: auto; }
  .vmark { color: #1a7f37; font-weight: 700; font-size: 12px; border: 1px solid #1a7f37; border-radius: 999px; padding: 1px 7px; }
  .cf-row { display: flex; gap: 10px; font-size: 14px; padding: 4px 0; }
  .cf-k { flex: none; width: 76px; color: var(--dim); font-weight: 700; }
  .cf-v { flex: 1; }
  .cf-line { font-size: 14px; margin-top: 6px; }
  .cf-line a { color: var(--accent); font-weight: 700; text-decoration: none; }
  .rk-tab.on { background: var(--ink); color: var(--on-ink); border-color: var(--ink); }
  .mine-item { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; padding: 10px 0; border-top: 1px solid var(--border); }
  .mine-info { flex: 1; min-width: 170px; }
  .mine-info .nm { font-weight: 800; font-size: 15px; }
  .mine-info .meta { color: var(--dim); font-size: 12.5px; }
  .mine-days { font-size: 30px; font-weight: 900; line-height: 1; text-align: right; margin-left: auto; }
  .mine-days small { font-size: 13px; font-weight: 800; }
  .tagselect { width: auto; flex: 0 1 175px; padding: 6px 10px; font-size: 13px; }
  .remindbox { margin-top: 10px; background: var(--accent-soft); border-radius: 10px; padding: 12px; }
  .remindbox .rt { font-size: 14px; font-weight: 800; margin-bottom: 8px; }
  .remindbox .rowin { display: flex; gap: 8px; flex-wrap: wrap; }
  .remindbox input { flex: 1 1 200px; }
  .remindbox .rmsg { font-size: 13px; margin-top: 6px; }
  .lifecycle { margin-top: 12px; border: 1px solid var(--line); border-radius: 10px; padding: 12px; scroll-margin-top: 70px; }
  .cmtbox { scroll-margin-top: 70px; }
  .anchorrow { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
  .sharemenu { gap: 8px; align-items: center; }
  .act-primary { flex: 1; text-align: center; padding: 13px 20px; font-size: 15.5px; }
  .esheet { position: fixed; inset: 0; z-index: 96; display: none; }
  .esheet.open { display: block; }
  .es-back { position: absolute; inset: 0; background: rgba(12,12,12,.48); }
  .es-panel { position: absolute; left: 0; right: 0; bottom: 0; background: var(--surface); border-radius: 16px 16px 0 0; padding: 10px 16px calc(16px + env(safe-area-inset-bottom)); max-height: 86vh; overflow-y: auto; box-shadow: 0 -10px 34px rgba(0,0,0,.28); }
  @media (min-width: 901px) { .es-panel { left: 50%; right: auto; bottom: auto; top: 50%; transform: translate(-50%, -50%); width: 430px; max-width: calc(100vw - 32px); border-radius: 16px; } }
  .es-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 2px 0 6px; }
  .es-title { font-weight: 900; font-size: 16px; }
  .es-x { background: none; border: none; font-size: 17px; line-height: 1; cursor: pointer; color: var(--text); min-width: 44px; min-height: 44px; }
  .es-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; box-sizing: border-box; text-align: left; background: none; border: none; border-bottom: 1px solid var(--border); padding: 12px 4px; font: inherit; font-size: 15px; font-weight: 700; color: var(--text); cursor: pointer; text-decoration: none; min-height: 52px; }
  .es-row.es-primary { background: var(--accent); color: #fff; border-radius: 12px; border-bottom: none; justify-content: center; margin: 8px 0 6px; padding: 14px; font-size: 15.5px; }
  .es-tag { font-size: 12px; font-weight: 700; color: var(--dim); flex: none; }
  .es-sec { border-top: 8px solid var(--surface-alt); margin: 8px -16px 0; padding: 6px 16px 0; }
  .es-sec .es-row { font-size: 14px; font-weight: 600; min-height: 46px; }
  .es-sec .es-row:last-child { border-bottom: none; }
  .segact { display: inline-flex; }
  .segact .btn:first-child { border-radius: 999px 0 0 999px; }
  .segact .btn:last-child { border-radius: 0 999px 999px 0; }
  .segact .btn + .btn { margin-left: -1px; }
  .moresheet { margin-top: 10px; border: 1px solid var(--border-strong); border-radius: 12px; padding: 6px; flex-direction: column; }
  .more-item { display: flex; align-items: center; gap: 8px; width: 100%; box-sizing: border-box; text-align: left; background: none; border: none; border-bottom: 1px solid var(--border); padding: 10px; font: inherit; font-size: 14.5px; font-weight: 700; color: var(--text); cursor: pointer; text-decoration: none; min-height: 44px; }
  .moresheet .more-item:last-child { border-bottom: none; }
  .ep-area { padding: 6px 10px 10px; font-size: 13.5px; }
  .ep-area p { margin: 0; }
  .lifecycle .lc-title { font-size: 14px; font-weight: 800; margin-bottom: 8px; }
  .rt-rows { display: flex; flex-direction: column; }
  .rt-row { padding: 8px 0; border-top: 1px solid var(--line); }
  .rt-row:first-child { border-top: none; padding-top: 2px; }
  .rt-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .rt-name { font-size: 14px; font-weight: 800; }
  .rt-win { font-size: 13.5px; font-weight: 700; margin-top: 2px; }
  .rt-note { font-size: 13px; color: var(--dim); line-height: 1.6; margin-top: 2px; }
  .rt-fee { font-size: 13px; margin-top: 2px; }
  .rt-link { font-size: 13px; margin-top: 2px; }
  .rt-closed { opacity: .62; }
  .rt-tags { font-size: 12.5px; color: var(--dim); font-weight: 700; margin-top: 4px; }
  .docs-list { margin: 6px 0 2px; padding-left: 18px; font-size: 13px; color: var(--ink2); line-height: 1.65; }
  .elig-item { display: flex; gap: 8px; font-size: 13.5px; line-height: 1.6; padding: 3px 0; }
  .elig-k { flex: 0 0 auto; min-width: 62px; font-weight: 700; }
  .elig-mark { font-weight: 800; flex: none; }
  .elig-ok { color: var(--ok-text); }
  .elig-short { color: var(--warn-text); }
  .elig-na { color: var(--dim); }
  .elig-note { color: var(--dim); font-size: 12.5px; }
  .ef-steps { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 12px; }
  .ef-step { font-size: 13px; font-weight: 800; color: var(--dim); border: 1px solid var(--border-strong); border-radius: 999px; padding: 4px 12px; background: var(--surface); }
  .ef-step.on { background: var(--accent); border-color: var(--accent); color: #fff; }
  .ef-step.done { background: var(--ok-bg); color: var(--ok-text); border-color: var(--ok-bg); }
  .ef-arrow { color: var(--dim); font-weight: 800; }
  .ef-sumbar { position: sticky; top: 56px; z-index: 55; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 10px 14px; display: flex; gap: 8px 18px; flex-wrap: wrap; font-size: 13.5px; margin-bottom: 14px; box-shadow: 0 2px 8px rgba(0,0,0,.05); }
  .ef-sumbar .k { color: var(--dim); font-weight: 700; margin-right: 5px; }
  .pp-sec { margin-top: 10px; }
  .pp-title { font-weight: 700; font-size: 13.5px; margin-bottom: 4px; }
  .pp-row { display: flex; gap: 8px; font-size: 13px; color: var(--ink2); line-height: 1.6; padding: 2px 0; }
  .pp-k { flex: 0 0 auto; min-width: 58px; font-weight: 600; color: var(--ink); }
  .lc-steps { display: flex; flex-wrap: wrap; align-items: stretch; gap: 6px; }
  .lc-step { display: flex; flex-direction: column; background: var(--accent-soft); border-radius: 8px; padding: 6px 10px; min-width: 0; }
  .lc-step.past { background: #eef0ea; color: var(--dim); }
  .lc-step .lc-k { font-size: 11.5px; font-weight: 700; color: var(--dim); }
  .lc-step .lc-v { font-size: 13.5px; font-weight: 700; }
  .lc-arrow { align-self: center; color: var(--dim); font-weight: 700; }
  .lc-checks { display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 4px 0 8px; }
  .lc-check { font-size: 13.5px; display: inline-flex; align-items: center; gap: 5px; }
  .promptline { margin-top: 10px; font-size: 13.5px; background: var(--accent-soft); border-radius: 10px; padding: 10px 12px; display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }

  /* ---------- comments band / beginner quiz / calculator ---------- */
  .cmt .band { background: var(--surface-alt); color: var(--dim); font-weight: 800; font-size: 11px; padding: 1px 8px; border-radius: 999px; }
  .bq { margin-top: 14px; }
  .bq-q { font-size: 14.5px; font-weight: 800; }
  .bq .chips { margin-top: 6px; }
  .bq-note { font-size: 13.5px; color: var(--brand-text); font-weight: 700; margin-top: 12px; }
  .timerow { display: flex; gap: 6px; }
  .timerow input { flex: 1; min-width: 0; }
  /* ---------- site bar (multi-page nav) ---------- */
  .sitebar { position: sticky; top: 0; z-index: 60; background: var(--ink); color: var(--on-ink); border-bottom: 3px solid var(--accent); }
  .sb-in { display: flex; align-items: center; gap: 14px; padding-top: 9px; padding-bottom: 9px; }
  .sb-logo { color: var(--on-ink); text-decoration: none; font-weight: 900; font-size: 21px; letter-spacing: 1.5px; }
  .sb-logo span { color: var(--accent-bright); }
  .sb-logo .beta-badge, .wordmark .beta-badge { color: var(--on-ink); background: var(--accent); font-size: 10px; font-weight: 800; letter-spacing: 1px; padding: 2px 6px; border-radius: 999px; vertical-align: 4px; margin-left: 7px; }
  .wordmark .beta-badge { vertical-align: 10px; }
  .sb-nav { display: flex; gap: 2px; flex-wrap: nowrap; overflow-x: auto; margin-left: auto; scrollbar-width: none; }
  .sb-nav::-webkit-scrollbar { display: none; }
  .sb-nav a { color: var(--on-ink); text-decoration: none; font-size: 13.5px; font-weight: 700; padding: 6px 10px; border-radius: 999px; white-space: nowrap; opacity: .75; }
  .sb-nav a.on { background: var(--accent); color: #fff; opacity: 1; }
  .sb-nav.en a { font-size: 12.5px; padding-left: 8px; padding-right: 8px; }
  .sb-lang { display: flex; gap: 2px; align-items: center; margin-left: 10px; flex: none; }
  .sb-lang a { color: var(--on-ink); text-decoration: none; font-size: 13px; font-weight: 700; padding: 6px 9px; border-radius: 999px; opacity: .55; white-space: nowrap; }
  .sb-lang a.on { opacity: 1; background: rgba(255,255,255,.16); }
  .sb-acct { display: flex; align-items: center; margin-left: 10px; flex: none; }
  .sb-acct a { color: var(--on-ink); text-decoration: none; font-size: 13px; font-weight: 700; padding: 6px 10px; border: 1px solid rgba(255,255,255,.35); border-radius: 999px; white-space: nowrap; max-width: 170px; overflow: hidden; text-overflow: ellipsis; }
  .toolbar { top: 51px; }
  /* ---------- bottom tab bar + more sheet (phone-first nav) ----------
     Mobile (<= 900px): the scrolling top nav row is replaced by a fixed
     bottom tab bar (4 core sections + More) and a bottom sheet listing
     every other destination. Desktop keeps the top nav row; the tab bar
     and sheet stay hidden there, so nothing is duplicated. */
  .tabbar, .moresheet { display: none; }
  @media (max-width: 900px) {
    .sb-nav { display: none; }
    body { padding-bottom: calc(58px + env(safe-area-inset-bottom)); }
    .tabbar { display: flex; position: fixed; left: 0; right: 0; bottom: 0; z-index: 70; background: var(--ink); color: var(--on-ink); padding-bottom: env(safe-area-inset-bottom); box-shadow: 0 -6px 24px rgba(16,19,14,.22); }
    .tabbar a, .tabbar button { flex: 1 1 0; min-width: 0; height: 58px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; color: var(--on-ink); opacity: .62; text-decoration: none; font-size: 11.5px; font-weight: 700; font-family: inherit; background: none; border: none; cursor: pointer; padding: 0; }
    .tabbar a.on, .tabbar button.on, .tabbar button[aria-expanded="true"] { opacity: 1; box-shadow: inset 0 3px 0 var(--accent); }
    .tabbar svg { width: 22px; height: 22px; flex: none; }
  .tabbar a span, .tabbar button span { white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
  html[lang="en"] .tabbar a, html[lang="en"] .tabbar button { font-size: 10.5px; letter-spacing: -.2px; }
    #stickybar.show { bottom: calc(58px + env(safe-area-inset-bottom)); }
    .moresheet.open { display: block; position: fixed; inset: 0; z-index: 90; }
    .ms-back { position: absolute; inset: 0; background: rgba(10,12,9,.55); }
    .ms-panel { position: absolute; left: 0; right: 0; bottom: 0; max-height: 78vh; overflow-y: auto; background: var(--surface); color: var(--text); border-radius: 16px 16px 0 0; padding: 8px 16px calc(14px + env(safe-area-inset-bottom)); box-shadow: var(--shadow-pop); }
    .ms-panel a { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 13px 4px; color: var(--text); text-decoration: none; font-size: 15.5px; font-weight: 700; border-bottom: 1px solid var(--border); }
    .ms-panel a.on { color: var(--brand-text); }
    .ms-panel a .ms-go { color: var(--dim); font-size: 14px; }
    .ms-close { display: block; width: 100%; margin-top: 12px; padding: 12px; font-family: inherit; font-size: 15px; font-weight: 800; color: var(--text); background: var(--surface-alt); border: none; border-radius: 999px; cursor: pointer; }
  }
  /* ---------- card detail (progressive disclosure) ---------- */
  .detail { display: none; }
  .dchips { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }
  .dchip { font-size: var(--fs-1); font-weight: 800; background: var(--surface-alt); color: var(--dim); border-radius: 999px; padding: 2px 9px; line-height: 1.5; }
  .card-stars { margin-top: 8px; font-size: 13px; color: var(--dim); }
  .card-stars:empty { display: none; }
  .card-stars .stars { color: #e8a33d; letter-spacing: 1px; }
  /* ---------- calendar ---------- */
  .cal-head { display: flex; align-items: center; gap: 12px; margin-top: 16px; }
  .cal-head h3 { font-size: 19px; font-weight: 900; }
  .cal-nav { margin-left: auto; display: flex; gap: 8px; }
  .cal-grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; margin-top: 10px; }
  #cal-day { border-radius: var(--radius); scroll-margin-top: 70px; }
  #cal-day.cal-flash { animation: calflash 1.6s ease-out; }
  @keyframes calflash { 0% { background: var(--accent-soft); } 100% { background: transparent; } }
  .cal-wd { text-align: center; font-size: 12px; font-weight: 800; color: var(--dim); padding: 3px 0; }
  .cal-cell { background: var(--surface); border: 1px solid var(--border); border-radius: 9px; min-height: 64px; padding: 4px; text-align: left; font-family: inherit; cursor: pointer; display: block; width: 100%; color: var(--text); }
  .cal-cell.empty { background: transparent; border: none; cursor: default; min-height: 0; }
  .cal-cell.today { border-color: var(--accent); border-width: 2px; }
  .cal-cell.today .cal-dnum { color: var(--accent); }
  /* Bridge R239: today is marked by the accent border + accent day
     number ONLY. The old ::after dot was a 7px circle in brand red
     (#d92323) — pixel-identical to the legend's red deadline dot —
     so on a day whose deadline had passed (TCAA, 29 Dec 12:00) the
     cell showed a bare red dot with no count while its detail read
     "no races or key dates". No dot may imitate a category dot. */
  .cal-dnum { font-size: 12.5px; font-weight: 800; display: flex; align-items: center; gap: 4px; }
  .cal-dl { background: var(--warn-strong); color: #fff; border-radius: 50%; width: 14px; height: 14px; font-size: 10px; display: inline-flex; align-items: center; justify-content: center; font-weight: 900; }
  .cal-marks { display: flex; gap: 6px; margin-top: 3px; flex-wrap: wrap; }
  .cal-mk { font-size: 10.5px; font-weight: 800; display: inline-flex; align-items: center; gap: 3px; color: var(--ink2); font-style: normal; }
  .cal-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex: none; }
  .cal-dot.dl { background: #d92323; } .cal-dot.op { background: #1d7a3a; } .cal-dot.rs { background: #6d4bd8; } .cal-dot.py { background: #c47b12; } .cal-dot.rc { background: #2563eb; }
  .cal-legend { display: flex; gap: 14px; flex-wrap: wrap; font-size: 12.5px; color: var(--ink2); margin: 8px 0 4px; }
  .cal-legendrow { display: flex; gap: 14px; overflow-x: auto; white-space: nowrap; align-items: center; font-size: 12.5px; color: var(--ink2); margin: 8px 0 4px; padding-bottom: 4px; -webkit-overflow-scrolling: touch; }
  .cal-legendrow .cal-mk { font-size: 12.5px; flex: 0 0 auto; }
  .cal-legendrow .cal-sep { flex: 0 0 1px; align-self: stretch; background: var(--border); }
  .cal-legend .cal-mk { font-size: 12.5px; }
  .rv-sum { border: 1px solid var(--border); border-radius: 12px; padding: 14px; margin-bottom: 12px; background: var(--surface); }
  .rv-sum-top { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }
  .rv-avg { font-size: 30px; font-weight: 900; }
  .rv-count { color: var(--dim); font-size: 13px; }
  .rv-sub { display: flex; align-items: center; gap: 8px; font-size: 13px; margin-top: 6px; }
  .rv-sub .k { flex: 0 0 34px; font-weight: 700; }
  .rv-track { flex: 1; height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; }
  .rv-fill { height: 100%; background: var(--accent); }
  .rv-bar { display: flex; height: 8px; border-radius: 4px; overflow: hidden; margin-top: 10px; background: var(--border); }
  .rv-bar .pos { background: #1d7a3a; } .rv-bar .mid { background: #c9cdd2; } .rv-bar .neg { background: #d92323; }
  .rv-bar-cap { font-size: 12.5px; color: var(--dim); margin-top: 5px; }
  .cmp-pick { display: inline-flex; align-items: center; gap: 4px; font-size: 12.5px; font-weight: 700; color: var(--ink2); cursor: pointer; flex: none; }
  .cmp-pick input { width: 17px; height: 17px; accent-color: var(--accent); cursor: pointer; }
  .cmp-wrap { overflow-x: auto; margin-top: 8px; }
  .cmp-picks { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; }
  .cmp-pick { text-align: left; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 8px 10px; font-size: 13.5px; cursor: pointer; color: var(--ink); font-family: inherit; }
  .cmp-pick:hover { border-color: var(--accent); }
  .cmp-none { font-size: 13px; color: var(--dim); margin-top: 6px; }
  .cmp-table { border-collapse: collapse; width: 100%; font-size: 13.5px; }
  .cmp-table th, .cmp-table td { border: 1px solid var(--border); padding: 8px 10px; text-align: left; vertical-align: top; }
  .cmp-table th { background: var(--surface2); font-weight: 800; }
  .cmp-table td.k { font-weight: 700; color: var(--ink2); white-space: nowrap; background: var(--surface); }
  .cmp-line { font-size: 13.5px; margin-top: 6px; }
  .cal-chip { display: block; font-size: 10px; line-height: 1.3; border-radius: 4px; padding: 1px 4px; margin-top: 3px; background: var(--surface-alt); color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cal-chip.ent { background: var(--ok); color: #fff; font-weight: 800; }
  .cal-chip.want { background: transparent; border: 1.5px solid var(--ok-text); color: var(--ok-text); font-weight: 800; padding: 0 3px; }
  .cal-chip.match { box-shadow: inset 0 0 0 2px #e8a33d; font-weight: 800; }
  .cal-more { font-size: 10px; color: var(--dim); font-weight: 800; }
  @media (max-width: 480px) { .cal-cell { min-height: 54px; padding: 3px; } .cal-chip { font-size: 9px; } }
`;
const SCRIPT_SRC = `var NL = String.fromCharCode(10);
var REGION_ZH = { hong_kong: '香港', japan: '日本', taiwan: '台灣', korea: '韓國', china: '中國', thailand: '泰國', singapore: '新加坡', malaysia: '馬來西亞', vietnam: '越南', philippines: '菲律賓', india: '印度', indonesia: '印尼', kazakhstan: '哈薩克', usa: '美國', canada: '加拿大', mexico: '墨西哥', panama: '巴拿馬', brazil: '巴西', chile: '智利', argentina: '阿根廷', peru: '秘魯', ecuador: '厄瓜多爾', uk: '英國', ireland: '愛爾蘭', france: '法國', germany: '德國', spain: '西班牙', portugal: '葡萄牙', italy: '意大利', netherlands: '荷蘭', denmark: '丹麥', sweden: '瑞典', norway: '挪威', finland: '芬蘭', iceland: '冰島', switzerland: '瑞士', austria: '奧地利', czechia: '捷克', poland: '波蘭', latvia: '拉脫維亞', croatia: '克羅地亞', slovenia: '斯洛文尼亞', romania: '羅馬尼亞', greece: '希臘', turkey: '土耳其', andorra: '安道爾', australia: '澳洲', new_zealand: '紐西蘭', south_africa: '南非', oman: '阿曼', qatar: '卡塔爾', uae: '阿聯酋' };
var SPORT_ZH = { running: '跑步', trail: '越野', athletics: '田徑', hyrox: 'HYROX', triathlon: '三鐵', cycling: '單車', swimming: '游泳', basketball: '籃球', football: '足球', volleyball: '排球', handball: '手球', other: '其他' };
// Public catalogue scope (2026-12-16, Lau): only running, athletics
// and triathlon are offered as sport filters — trail is covered by the
// 越野 quick chip / type filter (trail races are sport 'running').
// Other sports' races are not served at all (the server applies the
// same scope); their labels stay in SPORT_ZH for non-catalogue use.
var SPORT_ORDER = ['running', 'athletics', 'triathlon'];
var SPORT_COLORS = { running: '#d92323', athletics: '#c2610a', hyrox: '#7c3aed', triathlon: '#0f766e', cycling: '#2563eb', swimming: '#0284c7', basketball: '#b45309', football: '#15803d', volleyball: '#db2777', handball: '#4d7c0f', other: '#64748b' };
var TYPE_ZH = { road: '路跑', trail: '越野跑', track: '田徑場', other: '其他' };
var WD = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
var RACES = [], shown = 0, PAGE = 30;
var RACE_BY_KEY = {};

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
  pushListToServer();
}

/* ---------- FX estimates (rates checked 2026-12-13, exchangerate-api.com) ---------- */
var FX = { USD: 7.83, EUR: 8.45, GBP: 10.12, AUD: 5.11, NZD: 4.22, CAD: 5.45, CHF: 9.08, JPY: 0.0485, KRW: 0.00591, TWD: 0.237, SGD: 6.04, THB: 0.231, CNY: 1.17, MYR: 1.88, PHP: 0.122, VND: 0.0003, IDR: 0.000425, INR: 0.087, QAR: 2.15, AED: 2.13, DKK: 1.13, SEK: 0.75, NOK: 0.77, ISK: 0.063, ZAR: 0.44, BRL: 1.38, PLN: 1.87 };
/* Wave 18: a closed / sold-out / finished race's fee is history, not
   an offer. Rendering a live-looking HKD conversion beside it (Prague,
   sold out, still converting €70 to "HK$592") reads as buyable. For
   such races the conversion is suppressed everywhere fxLine feeds
   (card, slim card, feeShort) and the fee line carries the status
   marker instead, unless the stored fee text already says so. */
function feeClosed(r) {
  if (!r) return false;
  if (r.entryStatus === 'soldout') return true;
  if (typeof raceFinished === 'function' && raceFinished(r)) return true;
  return (typeof entryPhase === 'function') && entryPhase(r) === 'closed';
}
function feeClosedMark(r) {
  // Bridge R241 (2026-12-30): when the stored headline IS the price of
  // a route that is still open (Seville: general entry sold out, the
  // headline now carries the open waiting-list price €97.10), the fee
  // figure is a live offer via that route, not a sold-out history
  // price — mark it with the open route, never （售罄）. Only fires
  // when the headline amount equals an open route's own fee item, so
  // races whose headline is a genuinely closed price (Rome €129 vs
  // its €149 waitlist item) keep the sold-out mark.
  if (r && r.fee && r.fee.headline && r.fee.items) {
    var openTypes = {};
    (typeof entryRoutesOf === 'function' ? entryRoutesOf(r) : (r.entryRoutes || [])).forEach(function (rt) { if (rt && (typeof routeStatusOf === 'function' ? routeStatusOf(rt) === 'open' : rt.status === 'open')) openTypes[rt.type] = true; });
    var routeLbl = { waitlist: EN ? ' (waiting list open)' : '（候補名單開放）', charity: EN ? ' (charity places open)' : '（慈善名額開放）', tour: EN ? ' (tour places open)' : '（旅行社名額開放）', qualifying: EN ? ' (qualifying entry open)' : '（達標途徑開放）', fcfs: EN ? ' (entries open)' : '（接受報名）', ballot: EN ? ' (ballot open)' : '（抽籤開放）', other: EN ? ' (other routes open)' : '（其他途徑開放）' };
    var matched = null;
    (r.fee.items || []).forEach(function (it) {
      if (!it || it.amount !== r.fee.headline.amount || it.currency !== r.fee.headline.currency) return;
      var lbl = String((EN ? it.labelEn : it.labelZh) || '');
      if (/候補|waiting list/i.test(lbl) && openTypes.waitlist) matched = routeLbl.waitlist;
      else if (/慈善|charity/i.test(lbl) && openTypes.charity) matched = routeLbl.charity;
      else if (/旅行社|tour/i.test(lbl) && openTypes.tour) matched = routeLbl.tour;
    });
    if (matched) return matched;
  }
  var t = String((r && r.feeNote) || '') + ' ' + String((r && r.entryMethod) || '');
  if (/售罄|額滿|名額已滿|sold out/i.test(t)) return EN ? ' (sold out)' : '（售罄）';
  if (typeof raceFinished === 'function' && raceFinished(r)) return EN ? ' (race finished)' : '（已完賽）';
  return EN ? ' (entries closed)' : '（已截止）';
}
function feeClosedMarkNeeded(r) {
  var t = String(feeText(r) || '');
  return !/售罄|額滿|名額已滿|已截止|已完賽|sold out|entries closed|race finished/i.test(t);
}
function fxLine(r) {
  // STRUCTURED-FIRST (fee/stage migration, 2026-12-19): a record with
  // a structured fee converts its flagged genuine amounts (fxCard
  // items, in stored text order) with the same display rule as below
  // (three or more amounts show only the first). The prose grab
  // remains ONLY as the fallback for records whose fee is still null.
  if (r && r.fee) {
    if (!r.feeNote || r.region === 'hong_kong') return '';
    if (feeClosed(r)) return '';
    if (r.fee.status !== 'published') return '';
    var foundS = [];
    (r.fee.items || []).forEach(function (it) { if (it.fxCard) foundS.push({ code: it.currency, amt: it.fxCardAmt !== undefined ? it.fxCardAmt : it.amount, lbl: EN ? (it.labelEn || it.labelZh || '') : (it.labelZh || '') }); });
    if (!foundS.length) return '';
    // Cross-check 2026-12-27: when the stored headline is the verified
    // actual charge (entry fee + mandatory processing fee — Great
    // North Run £73.50 = £70 + £3.50), the card conversion must use
    // that headline: converting the lone entry item alone (£70 →
    // HK$708) understated the real charge beside the summary's
    // headline-based figure (HK$744). Single flagged item, same
    // currency only; multi-item ladders keep per-item figures.
    if (foundS.length === 1 && r.fee.headline && r.fee.headline.currency === foundS[0].code && r.fee.headline.amount && r.fee.headline.amount !== foundS[0].amt) foundS[0].amt = r.fee.headline.amount;
    // Wave E (critique fix, 2026-12-19): with three or more priced
    // items the old rule converted only the first and left the figure
    // unlabelled — on Daegu the lone HK$ figure silently covered just
    // the marathon. Structured items carry their own labels, so every
    // converted figure now names its distance (up to four); the prose
    // fallback below keeps the first-only rule, having no labels to
    // map figures back with.
    var multiS = foundS.length > 1;
    if (multiS) foundS = foundS.slice(0, 4);
    var partsS = [];
    foundS.forEach(function (x) {
      var hkd = x.amt * FX[x.code];
      if (!(hkd > 0)) return;
      var v = hkd >= 1000 ? Math.round(hkd / 10) * 10 : Math.round(hkd);
      partsS.push((multiS && x.lbl ? esc(x.lbl) + ' ' : '') + 'HK$' + v.toLocaleString('en-US'));
    });
    if (!partsS.length) return '';
    return '<span class="fx">港幣約 ' + partsS.join(multiS ? ' · ' : ' / ') + '（估算） · 匯率以 2026 年 12 月為準</span>';
  }
  if (!r.feeNote || r.region === 'hong_kong') return '';
  if (feeClosed(r)) return '';
  if (feeClaimsUnpublished(r.feeNote)) return '';
  var f = String(r.feeNote), found = [];
  function grab(re, code) {
    var mm; re.lastIndex = 0;
    while ((mm = re.exec(f)) && found.length < 8) {
      var raw = mm[1];
      if (/^[0-9]{1,3}([.][0-9]{3})+$/.test(raw)) raw = raw.split('.').join('');
      else if (raw.indexOf(',') >= 0 && raw.indexOf('.') >= 0) raw = raw.split('.').join('').split(',').join('.');
      var amt = parseFloat(raw.split(',').join(''));
      if (!(amt > 0) || !FX[code]) continue;
      // Wave 18: the same genuine-amount rule as feeHkd — a non-entry
      // amount (deposit, discount, add-on, card pre-authorisation,
      // admin/service fee, charity minimum) never becomes a displayed
      // conversion, so the first displayed figure IS the derived fee.
      var before = f.slice(Math.max(0, mm.index - 12), mm.index);
      var after = f.slice(mm.index + mm[0].length, mm.index + mm[0].length + 14);
      if (/減|按金|訂金|另加|另購|加購|預授權|deposit|discount|pre-author/i.test(before)) continue;
      if (/籌款/.test(f.slice(Math.max(0, mm.index - 24), mm.index))) continue;
      if (/[+＋][ ]?$/.test(before)) continue;
      if (/^[ ]?[（(、，；]?[ ]?(按金|訂金|行政費|服務費|手續費|平台費|預授權|service fee|admin fee|pre-author)/i.test(after)) continue;
      if (/^[ ]off([ ]|,|$)/i.test(after)) continue;
      found.push({ code: code, amt: amt, idx: mm.index });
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
  found.sort(function (a, b) { return a.idx - b.idx; });
  // One or two amounts: convert each, in the fee text's own order —
  // the reader maps conversions to price tiers by position, so
  // duplicates are kept (two tiers can share a price). Three or more
  // amounts (tier ladders plus thresholds and surcharges) would render
  // as a string of figures nobody can map back, so only the first
  // amount — the entry-tier headline — is converted.
  if (found.length >= 3) found = found.slice(0, 1);
  var parts = [];
  found.forEach(function (x) {
    var hkd = x.amt * FX[x.code];
    var v = hkd >= 1000 ? Math.round(hkd / 10) * 10 : Math.round(hkd);
    parts.push('HK$' + v.toLocaleString('en-US'));
  });
  if (!parts.length) return '';
  return '<span class="fx">\u6e2f\u5e63\u7d04 ' + parts.slice(0, 8).join(' / ') + '\uff08\u4f30\u7b97\uff09 \u00b7 \u532f\u7387\u4ee5 2026 \u5e74 12 \u6708\u70ba\u6e96</span>';
}
/* The headline entry fee converted to HKD — the first genuine
   entry-fee amount in the note (wave 18 rule, see the tail of this
   function), for the 費用最低 sort and every budget gate. Parses the
   same stored feeNote the card renders (plus HK$ amounts);
   returns null when no amount can be read — those races sort last.
   Amounts that are not the entry fee itself never become the sort
   key: a member discount （減 HK$50 / HK$50 off), a deposit （按金／
   訂金）, a charity-fundraising minimum （籌款） or an add-on （另加，
   e.g. a day licence) is skipped, and currencies the note may use
   (PHP/INR/QAR/AED/NZ$/VND/IDR/DKK/SEK/NOK/ISK) all parse, so a race
   with a real fee never falls into the no-fee group. */
function feeHkd(r) {
  // STRUCTURED-FIRST (fee/stage migration, 2026-12-19): the stored
  // headline is the first genuine entry fee; conversion and rounding
  // are exactly the ones the prose parse below used. The parse
  // remains ONLY as the fallback for records whose fee is still null
  // (in EN mode it reads feeNoteEn, as before).
  if (r && r.fee) {
    if (r.fee.status !== 'published' || !r.fee.headline) return null;
    var hS = r.fee.headline;
    var vS = hS.currency === 'HKD' ? hS.amount : hS.amount * (FX[hS.currency] || 0);
    if (!(vS > 0)) return null;
    return vS >= 1000 ? Math.round(vS / 10) * 10 : Math.round(vS);
  }
  var f = String((EN && r.feeNoteEn) ? r.feeNoteEn : (r.feeNote || ''));
  if (!f) return null;
  if (feeClaimsUnpublished(f)) return null;
  var vals = [], ebVals = [];
  // A parenthesised early-bird variant of the headline price —
  // "HK$380（早鳥優惠 HK$350）" — is the same product at a discount,
  // not a cheaper entry point: it must never become the "from" price
  // or the budget-gate figure while the regular price exists (wave 9:
  // Run With Love showed 380 in the list but "HK$350 起" in match /
  // beginner). Amounts inside an early-bird parenthesis are collected
  // separately and used only when no regular amount exists at all.
  // Tier ladders whose early price is NOT parenthesised (Reykjavik,
  // Singapore) are untouched: their lead price stays the minimum.
  var ebSpans = [];
  (function () { var re = /[（(][^（）()]*[）)]/g, sm; while ((sm = re.exec(f))) { if (/早鳥|早割|early bird/i.test(sm[0])) ebSpans.push([sm.index, sm.index + sm[0].length]); } })();
  function inEbSpan(idx) { for (var i = 0; i < ebSpans.length; i++) if (idx >= ebSpans[i][0] && idx < ebSpans[i][1]) return true; return false; }
  function grab(re, code) {
    var mm; re.lastIndex = 0;
    while ((mm = re.exec(f))) {
      var raw = String(mm[1]);
      if (/^[0-9]{1,3}([.][0-9]{3})+$/.test(raw)) raw = raw.split('.').join('');
      var amt = parseFloat(raw.split(',').join(''));
      if (!(amt > 0)) continue;
      var before = f.slice(Math.max(0, mm.index - 12), mm.index);
      var after = f.slice(mm.index + mm[0].length, mm.index + mm[0].length + 14);
      if (/減|按金|訂金|另加|另購|加購|預授權|deposit|discount|pre-author/i.test(before)) continue;
      if (/籌款/.test(f.slice(Math.max(0, mm.index - 24), mm.index))) continue;
      if (/[+＋][ ]?$/.test(before)) continue;
      if (/^[ ]?[（(、，；]?[ ]?(按金|訂金|行政費|服務費|手續費|平台費|預授權|service fee|admin fee|pre-author)/i.test(after)) continue;
      if (/^[ ]off([ ]|,|$)/i.test(after)) continue;
      (inEbSpan(mm.index) ? ebVals : vals).push({ i: mm.index, v: code === 'HKD' ? amt : amt * (FX[code] || 0) });
    }
  }
  grab(/(?:HK[$]|港幣)[ ]?([0-9,]+(?:[.][0-9]+)?)/g, 'HKD');
  grab(/US[$][ ]?([0-9,]+(?:[.][0-9]+)?)/g, 'USD'); grab(/(?:^|[^A-Za-z])USD[ ]?([0-9,]+)/g, 'USD');
  grab(/€[ ]?([0-9,]+(?:[.,][0-9]+)?)/g, 'EUR'); grab(/(?:^|[^A-Za-z])EUR[ ]?([0-9,]+)/g, 'EUR');
  grab(/NT[$][ ]?([0-9,]+)/g, 'TWD'); grab(/(?:^|[^A-Za-z])TWD[ ]?([0-9,]+)/g, 'TWD');
  grab(/JP¥[ ]?([0-9,]+)/g, 'JPY'); grab(/(?:^|[^A-Za-z])JPY[ ]?([0-9,]+)/g, 'JPY');
  if (r.region === 'japan') grab(/(?:^|[^A-Za-z0-9])¥[ ]?([0-9,]+)/g, 'JPY');
  grab(/(?:^|[^A-Za-z])KRW[ ]?([0-9,]+)/g, 'KRW');
  grab(/£[ ]?([0-9,]+(?:[.,][0-9]+)?)/g, 'GBP'); grab(/(?:^|[^A-Za-z])GBP[ ]?([0-9,]+)/g, 'GBP');
  grab(/A[$][ ]?([0-9,]+(?:[.][0-9]+)?)/g, 'AUD'); grab(/(?:^|[^A-Za-z])AUD[ ]?([0-9,]+)/g, 'AUD');
  grab(/NZ[$][ ]?([0-9,]+)/g, 'NZD'); grab(/(?:^|[^A-Za-z])NZD[ ]?([0-9,]+)/g, 'NZD');
  grab(/(?:^|[^A-Za-z])RM[ ]?([0-9,]+)/g, 'MYR'); grab(/(?:^|[^A-Za-z])THB[ ]?([0-9,]+)/g, 'THB'); grab(/฿[ ]?([0-9,]+)/g, 'THB');
  grab(/(?:^|[^A-Za-z])CNY[ ]?([0-9,]+)/g, 'CNY'); grab(/(?:^|[^A-Za-z])RMB[ ]?([0-9,]+)/g, 'CNY');
  // Wave B (19 Dec critique): the S$ symbol grab fxLine always had —
  // without it an S$-only fee note (Singapore races) derived "fee
  // unknown" here while the server priced it, so the sort dropped
  // those races into the no-fee group and match quoted a fee the
  // card never showed.
  grab(/(?:^|[^A-Za-z])S[$][ ]?([0-9,]+(?:[.][0-9]+)?)/g, 'SGD'); grab(/(?:^|[^A-Za-z])SGD[ ]?([0-9,]+)/g, 'SGD'); grab(/(?:^|[^A-Za-z])CAD[ ]?([0-9,]+)/g, 'CAD'); grab(/(?:^|[^A-Za-z])CHF[ ]?([0-9,]+)/g, 'CHF');
  grab(/(?:^|[^A-Za-z])PHP[ ]?([0-9,]+)/g, 'PHP'); grab(/(?:^|[^A-Za-z])INR[ ]?([0-9,]+)/g, 'INR'); grab(/₹[ ]?([0-9,]+)/g, 'INR');
  grab(/(?:^|[^A-Za-z])QAR[ ]?([0-9,]+)/g, 'QAR'); grab(/(?:^|[^A-Za-z])AED[ ]?([0-9,]+)/g, 'AED');
  grab(/(?:^|[^A-Za-z])VND[ ]?([0-9,]+)/g, 'VND'); grab(/(?:^|[^A-Za-z])IDR[ ]?([0-9,]+)/g, 'IDR');
  grab(/(?:^|[^A-Za-z])DKK[ ]?([0-9,]+)/g, 'DKK'); grab(/(?:^|[^A-Za-z])SEK[ ]?([0-9,]+)/g, 'SEK');
  grab(/(?:^|[^A-Za-z])NOK[ ]?([0-9,]+)/g, 'NOK'); grab(/(?:^|[^A-Za-z])ISK[ ]?([0-9,]+)/g, 'ISK');
  if (r.region === 'taiwan') grab(/([0-9,]+)[ ]?元/g, 'TWD');
  if (r.region === 'china') grab(/([0-9,]+)[ ]?元/g, 'CNY');
  if (r.region === 'hong_kong') grab(/([0-9,]+)[ ]?元/g, 'HKD');
  // Wave 18: the derived figure is the FIRST genuine entry-fee
  // amount in the note's own order — the same figure fxLine displays
  // first — NOT the minimum amount in the note. The minimum rule
  // (waves 5–17) priced any small non-entry amount that appears in a
  // fee note: Valencia's €5 card pre-authorisation became a "HK$42"
  // fee, a ¥1,500 handling charge beat a ¥11,000 entry fee, and the
  // 費用最低 sort then ordered races by those bogus figures while the
  // cards displayed the real ones — the sort visibly did not sort.
  // First-in-text is also the honest current price on tier ladders
  // (organisers list the current tier first or the ladder ascending;
  // either way it is the figure the card shows). Rounding matches
  // fxLine exactly, so key and display agree to the dollar.
  var pool = vals.filter(function (x) { return x.v > 0; });
  if (!pool.length) pool = ebVals.filter(function (x) { return x.v > 0; });
  if (!pool.length) return null;
  pool.sort(function (a, b) { return a.i - b.i; });
  var v0 = pool[0].v;
  return v0 >= 1000 ? Math.round(v0 / 10) * 10 : Math.round(v0);
}
function feeHkdOf(r) { if (r._feeHkd === undefined) r._feeHkd = feeHkd(r); return r._feeHkd; }
function feeText(r) { return (KO && r.feeNoteKo) ? r.feeNoteKo : ((JA && r.feeNoteJa) ? r.feeNoteJa : ((EN && r.feeNoteEn) ? r.feeNoteEn : (r.feeNote || ''))); }
/* English venue names for the key races (proper-noun translations of
   the stored venue text). Filled only in the EN build; other races keep
   their stored venue until the data pass adds verified English names. */
var VENUE_EN = {};
function dispVenue(r) { return (KO && r.venueKo) || (JA && r.venueJa) || (EN && r.venueEn) || (EN && VENUE_EN[r.sourceKey]) || r.venue || ''; }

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
var F = { sport: '', leisure: false, region: '', type: '', month: '', dist: {}, status: '', hidePast: true, method: '', q: '', relay: false, sort: 'deadline', budget: 0 };
var DATA_CHECKED = '';
// Default list mode: 'curated' shows the editorial 精選 (see isCurated).
// Any active filter, or the 全部賽事 toggle, switches to the full
// catalogue — no capability is removed, only the default changes.
var MODE = 'curated';
// Editorial recognition signal, from verified fields only: the race carries
// deep-researched data, or its cert note shows federation / association
// backing (認可・認證・總會主辦). Applied-only (已申請) and explicitly
// non-recognised (非…認可 / 不作官方排名) notes do not count.
function isRecognised(r) {
  if (r.deep) return true;
  var c = r.certNote || '';
  if (!c) return false;
  if (c.indexOf('非') >= 0 || c.indexOf('不作') >= 0 || c.indexOf('已申請') >= 0) return false;
  return c.indexOf('認可') >= 0 || c.indexOf('認證') >= 0 || c.indexOf('主辦') >= 0;
}
function isCurated(r) {
  if (r.region !== 'hong_kong' || !r.startDate) return false;
  var dd = daysToDate(r.startDate);
  if (dd === null || dd < 0 || dd > 120 || !isRecognised(r)) return false;
  // Wave 8 (H): the completeness gate — thin shell records (the HKAAA
  // series shells at 2/5: no fee, no deadline, no venue) never take a
  // featured slot, however close their date is.
  if (!isComplete(r)) return false;
  // The featured default leads with races a visitor can still act on:
  // an entry-closed race (e.g. SCHKM after its ballot) never headlines
  // the picks — it stays one tap away in 全部賽事 with its real status.
  // Review bridge R9 (2026-12-20): the same applies to not-yet-open
  // races — the published criteria promise 仍可報名.
  if (entryPhase(r) === 'closed' || entryPhase(r) === 'upcoming' || raceFinished(r)) return false;
  return true;
}
/* Wave 20 (Lau, 18 Dec): a race with a live package may join the
   精選 set — on the SAME 5/5 completeness gate as every other
   featured race, plus the featured set's standing actionability bar
   (dated, not finished, general entry not closed). The gate is NOT
   relaxed for package races: Sapporo (2/5, edition unannounced)
   stays out however live its package is, and a package race whose
   general entry has closed (Sydney) appears in the package column
   only. Package admits lead the set via pkgFirst, as before. */
function isPkgFeatured(r) {
  if (!hasLivePackage(r) || !isComplete(r)) return false;
  if (!r.startDate || raceFinished(r)) return false;
  if (entryPhase(r) === 'closed') return false;
  // Review bridge R9 (2026-12-20): the published 精選 criteria say
  // 「仍可報名」 — a race whose entry has not opened yet (Daegu round
  // 3) is not enterable today and must not sit in the picks.
  if (entryPhase(r) === 'upcoming') return false;
  return true;
}
function isFeatured(r) { return isCurated(r) || isPkgFeatured(r); }

function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function fmtAnswer(t) {
  var raw = String(t == null ? '' : t);
  // Wave 7 (G23): never render the raw system-check scaffolding. Lines
  // carrying 系統核對 are the model's context, not its answer; a line
  // repeated verbatim, or an apology restart (the model correcting
  // itself mid-answer), is dropped the same way.
  var srcLines = raw.split('\\n'), kept = [];
  srcLines.forEach(function (ln, i) {
    if (ln.indexOf('系統核對') >= 0) return;
    var tr = ln.replace(/^\\s+|\\s+$/g, '');
    if (i > 0 && tr && /^(抱歉|不好意思|唔好意思|對不起)/.test(tr)) return;
    if (tr && kept.length && kept[kept.length - 1].replace(/^\\s+|\\s+$/g, '') === tr) return;
    kept.push(ln);
  });
  var out = kept.map(function (ln) {
    // G25: checklist-style lines ([ ] … / ☐ …) become real checkboxes;
    // bare URLs become links. Both used to render as literal text.
    var m = ln.match(/^\\s*(?:[-*]\\s*)?\\[\\s?\\]\\s*(.+)$/) || ln.match(/^\\s*☐\\s*(.+)$/);
    var s = esc(m ? m[1] : ln);
    s = s.split(String.fromCharCode(96)).join('');
    s = s.replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>');
    if (!m) {
      s = s.replace(/^#{1,4} *(.*)$/, '<strong>$1</strong>');
      s = s.replace(/^\\s*[-*] +(.*)$/, '・$1');
    }
    s = s.replace(/https?:\\/\\/[^\\s<，。；：、）】」』]+/g, function (u) { return '<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>'; });
    if (m) return '<label class="checkitem"><input type="checkbox"><span>' + s + '</span></label>';
    return s;
  });
  return out.join('<br>');
}
function aiDisclaimerHtml() {
  return '<div style="margin-top:10px;font-size:12px;color:var(--dim)">' + (EN ? 'Generated from this site’s verified race data — check the organiser’s official announcement before entering.' : '內容按本站已核實的賽事資料生成；報名前請以主辦單位官方公布為準。') + '</div>';
}
function hexA(hex, a) {
  var n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}
// Countdown convention (site-wide): remaining days = target date minus
// today in whole calendar days. The deadline day itself is 0 (shown as
// 今日截止), tomorrow is 1, yesterday is -1. daysTo and daysToDate are the
// same calendar-day difference; both names are kept for call-site clarity.
function hkTodayParts() { try { var s = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); var p = s.split('-'); if (p.length === 3) return [+p[0], +p[1], +p[2]]; } catch (e) {} var n = new Date(); return [n.getFullYear(), n.getMonth() + 1, n.getDate()]; }
function daysTo(d) { if (!d) return null; var p = String(d).slice(0, 10).split('-'); if (p.length < 3) return null; var t = Date.UTC(+p[0], +p[1] - 1, +p[2]); if (isNaN(t)) return null; var h = hkTodayParts(); var today = Date.UTC(h[0], h[1] - 1, h[2]); return Math.round((t - today) / 86400000); }
function daysToDate(d) { return daysTo(d); }
function fmtMD(dstr) { if (!dstr) return ''; var p = dstr.split('-'); return Number(p[1]) + '月' + Number(p[2]) + '日'; }
// Display name: when two listed races share a name (different editions of
// the same race, e.g. Honolulu 2026 vs 2027), append the race year so the
// two cards can never be mistaken for one another.
function dispName(r) {
  var base = NM(r);
  var yr = r.startDate ? String(r.startDate).slice(0, 4) : '';
  if (!yr || base.indexOf(yr) >= 0) return base;
  for (var i = 0; i < RACES.length; i++) {
    var o = RACES[i];
    if (o.sourceKey !== r.sourceKey && (o.nameZh === r.nameZh || (o.nameEn && r.nameEn && o.nameEn === r.nameEn))) return base + ' ' + yr;
  }
  return base;
}
function fmtMDW(dstr) { var t = new Date(dstr + 'T12:00:00'); return fmtDateYMD(dstr) + '（' + WD[t.getDay()] + '）'; }
function isLeisure(r) { return !!(r.certNote && r.certNote.indexOf('休閒') >= 0); }
function distBuckets(r) {
  if (r.sport !== 'running') return [];
  var t = ((r.eventsNote || '') + ' ' + (r.nameZh || '') + ' ' + (r.nameEn || ''));
  // A distance named in a cancellation note (e.g. （2027 年取消 10K）) is not on offer.
  t = t.replace(/[（(][^）)]*取消[^）)]*[）)]/g, '');
  // Relay legs (e.g. 2×21.1K 雙人接力) are not a standalone race at that distance.
  t = t.replace(/\\d+\\s?[×x]\\s?\\d+(?:\\.\\d+)?\\s?(?:[Kk]|公里|km)/g, '');
  var b = [];
  // 全馬/半馬/10K are road-race distances; trail races sit in the 超馬・越野 bucket instead.
  if (r.raceType !== 'trail') {
    var half = /半程馬拉松|半馬|半程|ハーフ|(^|[^0-9])21(\\.1)?\\s?[Kk]|(^|[^0-9])21\\s?公里|half\\s*marathon/i.test(t);
    if (half) b.push('half');
    // The word "Marathon" alone does not make a full when the race itself is an ultra (e.g. Comrades).
    var fullWord = /\\bmarathon\\b/i.test(t) && !/half/i.test(t) && t.indexOf('半') < 0 && !/series|系列/i.test(t) && !/超馬|超級馬拉松|\\bultra\\b/i.test(t);
    if (/全程馬拉松|全馬|フル|(^|[^0-9])42(\\.195)?\\s?[Kk]|(^|[^0-9])42\\s?公里|42\\.195/.test(t) || fullWord) b.push('full');
    // "10K" must be a standalone token, not glued to a brand/event name (e.g. BM10K).
    if (/(^|[^0-9A-Za-z])10\\s?[Kk](?![0-9])|(^|[^0-9A-Za-z])10\\s?公里|(^|[^0-9A-Za-z])10\\s?km(?![0-9a-z])/i.test(t)) b.push('10k');
  }
  if (/(^|[^0-9])[1-5]\\s?[Kk](?![0-9])|(^|[^0-9])[1-5]\\s?公里|(^|[^0-9])[1-5]\\s?km(?![0-9])|歡樂跑|歡樂早餐跑|親子|fun\\s?run/i.test(t)) b.push('short');
  // A passing 越野跑 mention does not make a road race an ultra/trail event; road races need an ultra signal.
  if (r.raceType === 'trail' || /超馬|超級馬拉松|ultra|trail|(^|[^0-9])(100|50|70)\\s?([Kk]|公里|km)/i.test(t)) b.push('ultra');
  return b;
}
function entryMethodKind(r) {
  var m = String(r.entryMethod || '').replace(/冇抽籤|無抽籤|不設抽籤|沒有抽籤|没抽籤|非抽籤|不經抽籤/g, '');
  if (/抽籤|抽選|lottery/i.test(m)) return 'lottery';
  // fcfs only on explicit first-come wording; bare channel mentions (網上報名/購票/開賣) do not count.
  if (/先到先得|先着順|先着|額滿即止|first[\\s-]?come/i.test(m)) return 'fcfs';
  return 'other';
}
function raceStatus(r) { return (r.entryStatus === 'open' || r.entryStatus === 'closed' || r.entryStatus === 'partial') ? r.entryStatus : 'tbc'; }
/* Wave 20 (item 4): a stored partialNote renders not only on partial
   races. When a race's status is carried as open with the note still
   on file — Sendai: entryStatus reverted to open while the note
   海外報名開放（國內額滿） is retained — the note must stay visible
   on the card and in the entry-routes note. The wave-11 partial
   races take the first branch exactly as before. */
function partialNoteShown(r) {
  return entryPhase(r) === 'partial' || r.entryStatus === 'open' || (!r.entryStatus && !!r.partialNote);
}
/* Multi-round entry windows: some races open in rounds with gaps
   between them (earlier rounds closed, the next round a short future
   window). entryWindowOpen/entryWindowClose carry that next window as
   ISO instants with their timezone offset; entryWindowLabelZh/En name
   the round and entryWindowTzZh/En name its timezone. While a window
   is stored it — not the stored entryStatus — decides the phase:
   before it opens the race is upcoming, inside it open, after it
   closed. A stored "open" must never send a runner to an official
   page that is not taking entries today. */
/* ==== wave 13 shared block — stage instants + fee-publication guard ====
   This block is IDENTICAL in server.js, shell.js (client script) and
   tools/consistency-check.js. Keep all three copies in sync.
   A stage (entry deadline / ballot close / opening) that carries a
   verified local time flips at that moment, not at the end of its
   date: the instant is computed from the stored timezone label, or
   from the stored Hong Kong-time conversion when no label maps.
   A stage with no computable time returns null and keeps the
   long-standing date behaviour (open through the deadline day).
   feeClaimsUnpublished: a fee note whose own claim is that the
   current fee is unpublished, with every amount it carries sitting
   inside a parenthesis (prior-year reference prices), is NOT a
   price — derivations must return nothing for it, so no surface can
   render an estimate the organiser never published for this edition. */
var STAGE_TZ_ZONES = {
  '香港時間': 'Asia/Hong_Kong', 'Hong Kong time': 'Asia/Hong_Kong',
  '台灣時間': 'Asia/Taipei', 'Taiwan time': 'Asia/Taipei',
  '中國時間': 'Asia/Shanghai', 'China time': 'Asia/Shanghai',
  '新加坡時間': 'Asia/Singapore', 'Singapore time': 'Asia/Singapore',
  '日本時間': 'Asia/Tokyo', 'Japan time': 'Asia/Tokyo',
  '韓國時間': 'Asia/Seoul', 'Korea time': 'Asia/Seoul',
  '越南時間': 'Asia/Ho_Chi_Minh', 'Vietnam time': 'Asia/Ho_Chi_Minh',
  '泰國時間': 'Asia/Bangkok', 'Thailand time': 'Asia/Bangkok',
  '印度時間': 'Asia/Kolkata', 'India time': 'Asia/Kolkata', 'India time (IST)': 'Asia/Kolkata',
  '意大利時間': 'Europe/Rome', 'Italy time': 'Europe/Rome',
  '西班牙時間': 'Europe/Madrid', 'Spain time': 'Europe/Madrid',
  '中歐時間': 'Europe/Amsterdam', 'Central European Time': 'Europe/Amsterdam',
  '波蘭時間': 'Europe/Warsaw', 'Poland time': 'Europe/Warsaw',
  '英國時間': 'Europe/London', 'UK time': 'Europe/London', 'British time': 'Europe/London',
  '澳洲東部時間': 'Australia/Sydney', 'Australian Eastern Time': 'Australia/Sydney',
  '土耳其時間': 'Europe/Istanbul', 'Turkey time': 'Europe/Istanbul',
  '太平洋時間': 'America/Los_Angeles', 'Pacific Time': 'America/Los_Angeles', 'PT': 'America/Los_Angeles',
  // Wave C (critique fix, 2026-12-19): mirror of server.js — labels
  // the catalogue already carries but the map missed; without a zone
  // the instant fell back to the Hong Kong clock read on the LOCAL
  // date, a day early whenever the conversion crosses midnight.
  '美東時間': 'America/New_York', 'Eastern Time': 'America/New_York',
  '美國中部時間': 'America/Chicago', 'US Central Time': 'America/Chicago',
  '中部時間': 'America/Mexico_City', 'Central Time': 'America/Chicago',
  '中歐夏令時間': 'Europe/Amsterdam', 'CEST': 'Europe/Amsterdam',
  '南非時間': 'Africa/Johannesburg', 'South Africa time': 'Africa/Johannesburg'
};
function zonedInstantMs(dateStr, timeStr, zone) {
  var dp = String(dateStr || '').slice(0, 10).split('-'), tp = String(timeStr || '').split(':');
  if (dp.length < 3 || tp.length < 2) return null;
  var guess = Date.UTC(+dp[0], +dp[1] - 1, +dp[2], +tp[0], +tp[1]);
  if (isNaN(guess)) return null;
  function offsetAt(ms) {
    try {
      var parts = {};
      new Intl.DateTimeFormat('en-US', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).forEach(function (x) { parts[x.type] = x.value; });
      return Date.UTC(+parts.year, +parts.month - 1, +parts.day, (+parts.hour) % 24, +parts.minute, +parts.second) - ms;
    } catch (e) { return null; }
  }
  var off = offsetAt(guess);
  if (off === null) return null;
  var inst = guess - off, off2 = offsetAt(inst);
  if (off2 !== null && off2 !== off) inst = guess - off2;
  return inst;
}
function stageInstantMs(dateStr, timeStr, tzLabel, tzEnLabel, timeHktStr) {
  if (!dateStr || !timeStr) return null;
  var zone = STAGE_TZ_ZONES[String(tzLabel || '')] || STAGE_TZ_ZONES[String(tzEnLabel || '')] || null;
  if (zone) return zonedInstantMs(dateStr, timeStr, zone);
  if (timeHktStr) {
    var t = Date.parse(String(dateStr).slice(0, 10) + 'T' + String(timeHktStr).slice(0, 5) + ':00+08:00');
    return isNaN(t) ? null : t;
  }
  return null;
}
/* STRUCTURED-FIRST (fee/stage migration, 2026-12-19): a record that
   carries a structured stages[] list answers stage-instant questions
   from it; the flat fields below remain the fallback for records
   whose stages are still null. stageOf returns the first stage of
   the given kind, or null. */
function stageOf(r, kind) {
  if (!r || !Array.isArray(r.stages)) return null;
  for (var i = 0; i < r.stages.length; i++) if (r.stages[i].kind === kind && !r.stages[i].reference) return r.stages[i];
  return null;
}
function closingInstantMs(r) {
  var ecS = stageOf(r, 'entry-close'), bcS = stageOf(r, 'ballot-close');
  if (ecS) {
    var ts = stageInstantMs(ecS.date, ecS.time, ecS.tzLabelZh, ecS.tzLabelEn, ecS.timeHkt);
    if (ts !== null) return ts;
    if (bcS && ecS.date === bcS.date) return stageInstantMs(bcS.date, bcS.time, bcS.tzLabelZh, bcS.tzLabelEn, bcS.timeHkt);
    return null;
  }
  if (!r.entryDeadline && bcS) return stageInstantMs(bcS.date, bcS.time, bcS.tzLabelZh, bcS.tzLabelEn, bcS.timeHkt);
  if (r.entryDeadline) {
    var t = stageInstantMs(r.entryDeadline, r.deadlineTime, r.deadlineTz, r.deadlineTzEn, r.deadlineTimeHkt);
    if (t !== null) return t;
    if (r.ballotCloseDate && r.entryDeadline === r.ballotCloseDate) return stageInstantMs(r.ballotCloseDate, r.ballotCloseTime, r.ballotCloseTz, r.ballotCloseTzEn, r.ballotCloseTimeHkt);
    return null;
  }
  if (r.ballotCloseDate) return stageInstantMs(r.ballotCloseDate, r.ballotCloseTime, r.ballotCloseTz, r.ballotCloseTzEn, r.ballotCloseTimeHkt);
  return null;
}
/* Bridge Turn 58 (R227): the verified closing instant for ONE
   specific closing date on the record (headline deadline, ballot
   close, a close stage, or a route close), or null when that date
   carries no verified time. Relative labels (今日截止 / days left)
   are date-granular — a close at 23:59 Vietnam time is 00:59 HKT
   the next day, so on that Hong Kong date the day-count still reads
   0 for hours after the instant has passed. Surfaces that print a
   relative label must check this instant first. */
function closeMsForDate(r, date) {
  if (!r || !date) return null;
  var d = String(date).slice(0, 10);
  if (r.entryDeadline && String(r.entryDeadline).slice(0, 10) === d) { var m0 = closingInstantMs(r); if (m0 !== null) return m0; }
  if (r.ballotCloseDate && String(r.ballotCloseDate).slice(0, 10) === d) { var mb = stageInstantMs(r.ballotCloseDate, r.ballotCloseTime, r.ballotCloseTz, r.ballotCloseTzEn, r.ballotCloseTimeHkt); if (mb !== null) return mb; }
  if (Array.isArray(r.stages)) for (var i = 0; i < r.stages.length; i++) { var s = r.stages[i]; if (s && (s.kind === 'entry-close' || s.kind === 'ballot-close' || s.kind === 'route-close') && s.date && String(s.date).slice(0, 10) === d) { var ms1 = stageInstantMs(s.date, s.time, s.tzLabelZh, s.tzLabelEn, s.timeHkt); if (ms1 !== null) return ms1; } }
  if (Array.isArray(r.entryRoutes)) for (var j = 0; j < r.entryRoutes.length; j++) { var rt = r.entryRoutes[j]; if (rt && rt.closeDate && String(rt.closeDate).slice(0, 10) === d) { var ms2 = stageInstantMs(rt.closeDate, rt.closeTime, rt.closeTz, rt.closeTzEn, rt.closeTimeHkt); if (ms2 !== null) return ms2; } }
  return null;
}
function openingInstantMs(r) {
  var boS = stageOf(r, 'ballot-open'), eoS = stageOf(r, 'entry-open');
  if (boS) return stageInstantMs(boS.date, boS.time, boS.tzLabelZh, boS.tzLabelEn, boS.timeHkt);
  if (!r.ballotOpenDate && eoS) return stageInstantMs(eoS.date, eoS.time, eoS.tzLabelZh, eoS.tzLabelEn, eoS.timeHkt);
  if (r.ballotOpenDate) return stageInstantMs(r.ballotOpenDate, r.ballotOpenTime, r.ballotOpenTz, r.ballotOpenTzEn, r.ballotOpenTimeHkt);
  if (r.entryOpenDate) return stageInstantMs(r.entryOpenDate, r.openTime, r.openTz, r.openTzEn, r.openTimeHkt);
  return null;
}
function firstSegmentInstantMs(r) {
  // Wave A (critique fix, 2026-12-19): mirror of server.js — a
  // segmented opening makes the race enterable from the FIRST
  // segment's instant, not the headline entry-open stage.
  var segs = openSegmentsOf(r);
  if (!segs) return null;
  var od = entryOpenDateOf(r);
  if (!od) return null;
  var best = null;
  for (var i = 0; i < segs.length; i++) {
    var t = stageInstantMs(od, segs[i].time, segs[i].tz, segs[i].tzEn, segs[i].timeHkt);
    if (t !== null && (best === null || t < best)) best = t;
  }
  return best;
}
function feeClaimsUnpublished(f) {
  var s = String(f || '');
  if (!s) return false;
  var claim = /(報名費|費用)(金額)?(官方)?(未有公布|未公布|尚未公布|未有公佈|尚未公佈)/.test(s)
    || /(未有公布|未公布|尚未公布)(報名費|費用)/.test(s)
    || /fees? (are |is )?not (yet )?(published|announced)/i.test(s)
    || /fees? not yet (published|announced)/i.test(s)
    || /has not published[^。]{0,40}fee/i.test(s)
    || /not yet (published|announced)[^。]{0,40}fees?/i.test(s);
  if (!claim) return false;
  var bare = s.replace(/[（(][^（）()]*[）)]/g, ' ');
  return !/(US[$]|HK[$]|NT[$]|JP¥|A[$]|NZ[$]|S[$]|€|£|¥|USD|EUR|GBP|AUD|JPY|KRW|TWD|SGD|CNY|RMB|THB|CHF|CAD|INR|PHP|VND|IDR|DKK|SEK|NOK|ISK|QAR|AED|RM)[ ]?[0-9]/.test(bare);
}
/* ==== end wave 13 shared block ==== */

function entryWindow(r) {
  // STRUCTURED-FIRST (fee/stage migration, 2026-12-19): the
  // entry-window stage carries the same ISO instants the flat
  // fields carry; flat fields are the fallback.
  var ws = stageOf(r, 'entry-window');
  if (ws) {
    var o = Date.parse(ws.openInstant), c = Date.parse(ws.closeInstant);
    if (isNaN(o) || isNaN(c) || c < o) return null;
    return { open: o, close: c };
  }
  if (!r.entryWindowOpen || !r.entryWindowClose) return null;
  var o = Date.parse(r.entryWindowOpen), c = Date.parse(r.entryWindowClose);
  if (isNaN(o) || isNaN(c) || c < o) return null;
  return { open: o, close: c };
}
function entryWindowText(r) {
  var w = entryWindow(r);
  if (!w) return '';
  var oStr = String(r.entryWindowOpen), cStr = String(r.entryWindowClose);
  var oDate = oStr.slice(0, 10), oTime = oStr.slice(11, 16), cTime = cStr.slice(11, 16);
  var label = EN ? (r.entryWindowLabelEn || r.entryWindowLabelZh || '') : (r.entryWindowLabelZh || '');
  var tz = EN ? (r.entryWindowTzEn || r.entryWindowTzZh || '') : (r.entryWindowTzZh || '');
  function hkParts(t) {
    try {
      var f = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      var parts = {}; f.formatToParts(new Date(t)).forEach(function (x) { parts[x.type] = x.value; });
      return { date: parts.year + '-' + parts.month + '-' + parts.day, time: parts.hour + ':' + parts.minute };
    } catch (e) { return null; }
  }
  var hkO = hkParts(w.open), hkC = hkParts(w.close);
  var hkTxt = '';
  if (hkO && hkC) {
    var hkRange = (hkO.date !== oDate ? fmtMD(hkO.date) + ' ' : '') + hkO.time + '–' + (hkC.date !== hkO.date ? fmtMD(hkC.date) + ' ' : '') + hkC.time;
    hkTxt = EN ? ' (' + hkRange + ' Hong Kong time)' : '（香港 ' + hkRange + '）';
  }
  var p = entryPhase(r);
  if (EN) return (p === 'upcoming' ? 'Next round: ' : '') + (label ? label + ', ' : '') + fmtMD(oDate) + ', ' + oTime + '–' + cTime + (tz ? ' ' + tz : '') + hkTxt;
  return (p === 'upcoming' ? '下一輪：' : '') + (label ? label + ' ' : '') + fmtMD(oDate) + ' ' + oTime + '–' + cTime + (tz ? ' ' + tz : '') + hkTxt;
}
function entryOpenDateOf(r) {
  // STRUCTURED-FIRST (fee/stage migration, 2026-12-19): window /
  // ballot-open / entry-open stage dates, each falling back to its
  // flat field when the stage is absent.
  var w = entryWindow(r);
  if (w) {
    var ws = stageOf(r, 'entry-window');
    return String(ws ? ws.openInstant : r.entryWindowOpen).slice(0, 10);
  }
  var boS = stageOf(r, 'ballot-open');
  if (boS && boS.date) return boS.date;
  if (r.ballotOpenDate) return r.ballotOpenDate;
  var eoS = stageOf(r, 'entry-open');
  if (eoS && eoS.date) return eoS.date;
  return r.entryOpenDate || null;
}
function entryPhase(r) {
  var w = entryWindow(r);
  if (w) {
    var nowMs = Date.now();
    if (nowMs < w.open) return 'upcoming';
    if (nowMs <= w.close) return (r.entryType === 'ballot') ? 'ballot-open' : 'open';
    return 'closed';
  }
  if (r.entryStatus === 'closed' || r.entryStatus === 'soldout') return 'closed';
  // A stored status must never contradict its own dates: once the final
  // closing date (entry deadline, or the ballot close for ballot-only
  // races) has passed, the race shows as closed whatever the stored
  // status says — the badge and the deadline chip always agree.
  // Wave 13: when the stage carries a verified time, the flip happens
  // at that moment (closingInstantMs), not at the end of the date —
  // the HKAAA pre-season trial showed open for three hours past its
  // 14:00 close under the date-only comparison. Date-only stages
  // return null and keep the date comparison.
  var effDl = r.entryDeadline || (r.entryType === 'ballot' ? r.ballotCloseDate : null);
  // Bridge R70: a partial race's headline deadline can be past while a
  // stored route (SAKUYA / Mini at Mt.FUJI100, to 2027-02-28) is still
  // open — the past-deadline flip must measure the LATEST verified
  // closing on the record (deadline, close stages, route close dates),
  // or it buries the live routes under 已截止.
  if (r.entryStatus === 'partial') {
    var lat = effDl;
    var ecSt = stageOf(r, 'entry-close'), bcSt = stageOf(r, 'ballot-close');
    if (ecSt && ecSt.date && (!lat || ecSt.date > lat)) lat = ecSt.date;
    if (bcSt && bcSt.date && (!lat || bcSt.date > lat)) lat = bcSt.date;
    if (Array.isArray(r.entryRoutes)) for (var ri = 0; ri < r.entryRoutes.length; ri++) { var cd0 = r.entryRoutes[ri].closeDate; if (cd0 && (!lat || cd0 > lat)) lat = cd0; }
    if (Array.isArray(r.stages)) for (var si = 0; si < r.stages.length; si++) { var sc0 = r.stages[si]; if (sc0 && sc0.kind === 'route-close' && sc0.date && (!lat || sc0.date > lat)) lat = sc0.date; }
    if (lat && daysToDate(lat) !== null && daysToDate(lat) >= 0) effDl = lat;
  }
  var closeMs = closingInstantMs(r);
  // Bridge R200/R201 (mirror of entryPhaseSrv in server.js): for a
  // partial race the ballot close is NOT the final closing — groups
  // still open first-come carry no deadline and stay open until full,
  // so the ballot-close instant must not stamp the whole race closed.
  // The R70 latest-closing measure (effDl) decides instead.
  if (r.entryStatus === 'partial') {
    if (!anyRouteOpenNow(r) && effDl && daysToDate(effDl) !== null && daysToDate(effDl) < 0) return 'closed';
  }
  else if (closeMs !== null) { if (Date.now() > closeMs) return anyRouteOpenNow(r) ? 'partial' : 'closed'; }
  else if (effDl && daysToDate(effDl) !== null && daysToDate(effDl) < 0) return 'closed';
  // "Open" is a claim a runner acts on: it is only shown when the record
  // carries a verified entry window (a deadline or ballot dates) or a
  // last-verified date backing it. A bare stored "open" with neither
  // falls through to the pending-verification phases below.
  var openSupported = !!(r.entryDeadline || r.ballotCloseDate || r.ballotOpenDate || r.lastVerified || r.verifiedAt);
  // A future opening date beats a stored "open": entries that start
  // tomorrow are not open today, whatever the stored status says.
  var od0 = entryOpenDateOf(r);
  if (od0 && daysToDate(od0) !== null && daysToDate(od0) > 0) {
    // Bridge Turn 13 (R118): a stored route that is open NOW (UTMB
    // PTL team applications, open while the main ballot is still
    // weeks away) makes the race partially enterable today — the
    // future headline opening must not stamp the whole race 尚未開報
    // on the deadlines board, the home strip and the calendar.
    if (hasOpenRouteNow(r)) return 'partial';
    return 'upcoming';
  }
  // Wave A: segmented openings flip at the first segment's instant
  // (mirror of entryPhaseSrv in server.js).
  var segMs = firstSegmentInstantMs(r);
  if (segMs !== null) {
    if (Date.now() < segMs) return 'upcoming';
    // Bridge Turn 49 (R217): a stored partial must stay partial once its
    // segments open — Amsterdam's segments flipped the whole race to
    // plain open, so the badge and decision summary said 接受報名中
    // while its own fee line marked the half marathon sold out.
    if (r.entryStatus === 'partial') return 'partial';
    return (r.entryType === 'ballot') ? 'ballot-open' : 'open';
  }
  var openMs = openingInstantMs(r);
  if (openMs !== null && od0 && daysToDate(od0) === 0 && Date.now() < openMs) return 'upcoming';
  // Bridge R310: a stored "tbc" whose verified opening instant has
  // passed is open — Detroit kept showing the not-yet-announced label
  // for hours after its 2027-01-01 00:01 ET opening because nothing
  // flipped the stored status. openingInstantMs only reads
  // non-reference stages and timed flat fields, so prior-year
  // reference openings cannot fire this.
  if (r.entryStatus === 'tbc' && openMs !== null && Date.now() >= openMs) return (r.entryType === 'ballot') ? 'ballot-open' : 'open';
  // Bridge Turn 14 (R123): a mixed race whose headline deadline IS
  // its ballot close, with the ballot window open today, is in its
  // ballot right now — the badge and the countdown must say 抽籤中
  // and count to the ballot close with its verified time, not 接受報名
  // beside a bare date (Gold Coast: ballot closes 8 Jan 23:59 AEST =
  // 21:59 Hong Kong time).
  if (r.entryStatus === 'open' && openSupported && r.ballotOpenDate && r.ballotCloseDate && r.entryDeadline && r.entryDeadline === r.ballotCloseDate && daysToDate(r.ballotOpenDate) !== null && daysToDate(r.ballotOpenDate) <= 0 && daysToDate(r.ballotCloseDate) !== null && daysToDate(r.ballotCloseDate) >= 0) return 'ballot-open';
  if (r.entryStatus === 'open' && openSupported) return (r.entryType === 'ballot') ? 'ballot-open' : 'open';
  // Partial entry (wave 11): the headline distances are full/closed
  // but some distances still take general entries (Vienna 10K/5K).
  // Enterable, so it belongs with the open races in filters — but
  // never dressed as fully open: its own phase and badge.
  if (r.entryStatus === 'partial' && openSupported) return 'partial';
  var od = entryOpenDateOf(r);
  if (od && daysToDate(od) !== null && daysToDate(od) > 0) return 'upcoming';
  if (r.tbcKind === 'upcoming') return 'upcoming';
  if (r.tbcKind === 'unannounced') return 'unannounced';
  if (r.tbcKind === 'unchecked') return 'unchecked';
  return (r.lastVerified || r.verifiedAt) ? 'unannounced' : 'unchecked';
}
function dateTbc(r) { return entryPhase(r) === 'unannounced' ? '官方未公布' : '待核實'; }
function raceFinished(r) { var d = r.endDate || r.startDate; return !!(d && daysToDate(d) !== null && daysToDate(d) < 0); }
function entryLive(r) { var p = entryPhase(r); return (p === 'open' || p === 'ballot-open' || p === 'partial') && !raceFinished(r); }
function verifiedDateOf(r) { var v = r.lastVerified || r.verifiedAt; return v ? String(v).slice(0, 10) : ''; }
/* The 資料核實 date is a claim a runner acts on, so it is only shown
   when the record's key facts are actually on file: a verified date
   AND at least one of the two facts a runner acts on — the entry
   timeline (a deadline / ballot / opening date) or the fee. A record
   checked on a date but with both still unknown (e.g. Mesa: fee
   officially unpublished, no deadline) shows 待核實 instead of a
   date, so the label never claims more than the record holds. */
function keyFieldsVerified(r) {
  if (!verifiedDateOf(r) || r.tbcKind === 'unchecked') return false;
  var hasEntryDate = !!(r.entryDeadline || r.ballotOpenDate || r.ballotCloseDate || r.entryOpenDate);
  // Bridge Turn 87 (R269/R275): a structured published fee is known even
  // when the note also records an unpublished sub-item, and a fee the
  // organiser has not published — stated as such on the page — is a
  // verified state, not an unknown (Lau, 2026-12-30: honestly stating
  // officially-unpublished passes that item).
  var feeKnown = !!((r.fee && r.fee.status === 'published' && r.fee.headline) || (r.fee && r.fee.status === 'unannounced') || (r.feeNote && !/未有公布|未公布|尚未公布/.test(r.feeNote)));
  // Wave 8 (D, checker class ii): a race shown as OPEN with neither a
  // fee nor a closing date on file gives a runner nothing to act on —
  // its record does not carry the verified-date claim either, however
  // recently it was checked. (Mesa was the type case: 接受報名 +
  // 截止待核實 + 已核實 + 待核實 on one page.)
  var p = entryPhase(r);
  if ((p === 'open' || p === 'ballot-open' || p === 'partial') && !feeKnown && !(r.entryDeadline || r.ballotCloseDate)) return false;
  return hasEntryDate || feeKnown;
}
/* Completeness gate (wave 8, item H): five core facts — verified
   status, known fee, known closing date, venue, entry method — all
   on file, or the race stays out of 精選 / home featured and out of
   /api/match recommendations (the server computes the same score).
   The full catalogue, search and filters are unaffected: a thin
   record is still listed, it just never headlines. */
function completenessOf(r) {
  var parts = {
    verified: !!((r.lastVerified || r.verifiedAt) && r.tbcKind !== 'unchecked'),
    fee: feeHkdOf(r) !== null,
    // Bridge R314: a known closing date carried only by an entry route
    // (e.g. Marine Corps bundles closing 2027-03-13) is still a known
    // closing date — the thin band must not call it unannounced while
    // the key-dates section prints it.
    deadline: !!(r.entryDeadline || r.ballotCloseDate || (r.entryRoutes && r.entryRoutes.some(function (rt) { return !!(rt && rt.closeDate); }))),
    venue: !!r.venue,
    method: !!r.entryMethod
  };
  var score = 0; for (var k in parts) if (parts[k]) score++;
  return { parts: parts, score: score };
}
function isComplete(r) { return completenessOf(r).score === 5; }
/* Wave 14: guide and pre-race sections carry their own 最後更新
   line, keyed to the same verified date the card's 資料核實 line
   shows (and shown only under the same keyFieldsVerified rule) —
   a reader of the guide alone can see how fresh it is. */
function guideUpdHtml(r) {
  // Design build (item 4): on detail pages the summary's canonical
  // stamp is the page's only verification line.
  if (DETAIL_CANON) return '';
  var v = verifiedShown(r);
  if (!v) return '';
  return '<div class="guide-upd">' + (EN ? 'Last updated ' : '最後更新 ') + esc(fmtDateYMD(v)) + '</div>';
}
function verifiedShown(r) { return keyFieldsVerified(r) ? verifiedDateOf(r) : ''; }
function verifiedLine(r) { var v = verifiedShown(r); if (v) return '<div class="srcline" style="margin-top:6px">資料核實：' + esc(fmtDateYMD(v)) + '</div>'; return verifiedDateOf(r) ? '<div class="srcline" style="margin-top:6px">資料核實：待核實</div>' : ''; }
/* A race whose general entry has closed can still have an official
   route open (charity places, official tour operators). The note is
   stored per race and only ever set from official sources; the badge
   keeps saying 已截止 for the general route — the note adds the open
   route underneath instead of hiding the closure. */
function openRouteHtml(r) {
  if (!r.openRouteNote || entryPhase(r) !== 'closed' || raceFinished(r)) return '';
  var t = (EN && r.openRouteNoteEn) ? r.openRouteNoteEn : r.openRouteNote;
  return '<div class="srcline" style="margin-top:6px;font-weight:600">' + esc(t) + '</div>';
}
/* Review bridge R9/R10 fix (2026-12-20): the headline phase describes
   the MAIN route only. When it reads closed while a stored alternative
   route (charity / tour operator / waiting list) is still open, the
   badge carries that qualifier so the headline never contradicts the
   entry-routes section below it. entryStatus itself is unchanged. */
function hasOpenAltRoute(r) {
  /* Bridge R283 (2026-12-31): time-aware, same rule as hasOpenRouteNow
     (R118) — a stored route whose own close instant has passed is NOT
     open, however its stored status reads. The raw-status version left
     Wuxi's summary/badge saying 其他途徑仍開放 after every route had
     closed at 2026-12-31 17:00, contradicting the per-route chips. */
  return Array.isArray(r.entryRoutes) && r.entryRoutes.some(function (rt) { return rt && routeStatusOf(rt) === 'open'; });
}
/* Bridge Turn 54 (R222): when the open alternative route is the
   waiting list itself, name it — a generic 其他途徑仍開放 beside
   已截止 left runners unable to tell the waitlist was still open
   (Seville / Rome: general entry sold out, waitlist open). */
function hasOpenWaitlist(r) {
  return Array.isArray(r.entryRoutes) && r.entryRoutes.some(function (rt) { return rt && rt.type === 'waitlist' && routeStatusOf(rt) === 'open'; });
}
function openAltQualifier(r) {
  if (hasOpenWaitlist(r)) return EN ? 'Waitlist open' : '候補名單開放';
  return EN ? 'Other routes open' : '其他途徑仍開放';
}
/* Bridge Turn 13 (R118): a route counts as open NOW only when its
   own stored window says so today (routeStatusOf is time-aware) —
   a future or closed route must not flip the headline phase. */
function hasOpenRouteNow(r) {
  return Array.isArray(r.entryRoutes) && r.entryRoutes.some(function (rt) { return rt && routeStatusOf(rt) === 'open'; });
}
/* Bridge Turn 57 (R225): a route window stored only as paired
   route-open / route-close stages (Nagoya's elite/qualifying entry,
   open 2026-12-01 to 2027-02-01) is a live route too — the phase
   engine used to read entryRoutes only, so once the headline
   entry-close passed, the whole race flipped to closed and buried
   the still-open qualifying route. */
function stageRouteOpenNow(r) {
  if (!Array.isArray(r.stages)) return false;
  var opens = {}, closes = {};
  r.stages.forEach(function (s) { if (!s || !s.routeType) return; if (s.kind === 'route-open') opens[s.routeType] = s; else if (s.kind === 'route-close') closes[s.routeType] = s; });
  for (var tp in closes) {
    var o = opens[tp], c = closes[tp]; if (!o || !c) continue;
    var oms = stageInstantMs(o.date, o.time, o.tzLabelZh, o.tzLabelEn, o.timeHkt);
    var cms = stageInstantMs(c.date, c.time, c.tzLabelZh, c.tzLabelEn, c.timeHkt);
    if (oms !== null && cms !== null) { if (Date.now() >= oms && Date.now() <= cms) return true; continue; }
    if (daysToDate(o.date) !== null && daysToDate(o.date) <= 0 && daysToDate(c.date) !== null && daysToDate(c.date) >= 0) return true;
  }
  return false;
}
function anyRouteOpenNow(r) { return hasOpenRouteNow(r) || stageRouteOpenNow(r); }
function statusBadge(r) {
  if (raceFinished(r)) return '<span class="badge b-closed">' + (EN ? 'Finished' : '已完賽') + '</span>';
  var p = entryPhase(r);
  if (p === 'closed') return '<span class="badge b-closed">已截止</span>' + (hasOpenAltRoute(r) ? '<span class="badge b-tbc">' + openAltQualifier(r) + '</span>' : '');
  if (p === 'ballot-open') return '<span class="badge b-open">抽籤中</span>';
  if (p === 'open') return '<span class="badge b-open">接受報名</span>';
  if (p === 'partial') return '<span class="badge b-tbc">部分組別接受報名</span>';
  if (p === 'upcoming') return '<span class="badge b-tbc">尚未開報</span>';
  if (p === 'unannounced') return '<span class="badge b-tbc">官方未公布</span>';
  return '<span class="badge b-tbc">待核實</span>';
}
/* Plain-text twin of statusBadge (wave 14): the same effective phase
   as a bare label, for surfaces that carry text only — the chat
   answer chips, where a closed race previously appeared as an
   unlabelled "related suggestion" beside open ones. */
function phaseLabelTxt(r) {
  if (raceFinished(r)) return EN ? 'Finished' : '已完賽';
  var p = entryPhase(r);
  if (p === 'closed') return (EN ? 'Entry closed' : '報名已截止') + (hasOpenAltRoute(r) ? (EN ? ' (' + openAltQualifier(r).toLowerCase() + ')' : '（' + openAltQualifier(r) + '）') : '');
  if (p === 'ballot-open') return EN ? 'Ballot open' : '抽籤進行中';
  if (p === 'open') return EN ? 'Entries open' : '接受報名中';
  if (p === 'partial') return EN ? 'Some categories open' : '部分組別接受報名';
  if (p === 'upcoming') return EN ? 'Not yet open' : '尚未開報';
  if (p === 'unannounced') return EN ? 'Not yet announced' : '官方未公布';
  return EN ? 'To be confirmed' : '待核實';
}
/* Entry restrictions are shown only where the stored race data states
   them outright (e.g. 只限女性 in the events note) — nothing is inferred
   from a race name alone, and a race with ordinary men's/women's
   categories does not count. */
/* Live-package signal (18 Dec, Lau): the slim payload carries hasPkg,
   computed server-side from the same Holication inventory the
   /packages page lists as available (a package on file, not sold
   out). The badge is a plain fact with a link to that race's package
   — no availability promise beyond what the package page itself
   states. */
function hasLivePackage(r) { return !!(r && r.hasPkg); }
function pkgBadge(r) {
  if (!hasLivePackage(r)) return '';
  return '<a class="badge b-pkg" href="/packages#pkg-' + esc(r.sourceKey) + '" style="text-decoration:none">' + (EN ? 'Package available' : '有套票') + '</a>';
}
function restrictionBadge(r) {
  var t = [r.nameZh, r.nameEn, r.eventsNote, r.eventsNoteEn, r.entryMethod, r.entryMethodEn].join(' ');
  if (/只限女性|女性限定|女子限定|女性のみ|女子のみ|women only|women's only|ladies only/i.test(t)) return '<span class="badge b-restr">' + (EN ? 'Women only' : '女性限定') + '</span>';
  if (/只限男性|男性限定|男性のみ|men only/i.test(t)) return '<span class="badge b-restr">' + (EN ? 'Men only' : '男性限定') + '</span>';
  return '';
}
function fmtDateYMD(iso) { if (!iso) return ''; var p = String(iso).slice(0, 10).split('-'); if (p.length < 3) return ''; return Number(p[0]) + '年' + Number(p[1]) + '月' + Number(p[2]) + '日'; }
/* Cross-check 2027-01-01: a mixed race whose headline deadline IS
   its ballot close — same date, a ballot-close stage on that date
   and no entry-close stage beside it (Gold Coast) — takes the ballot
   label everywhere; the old entryType test printed 報名截止 in the
   summary and on cards while /deadlines and the stage list said
   抽籤截止 for the same date. A date that genuinely carries both an
   entry close and a ballot close (Wan Jin Shi, Chicago) keeps the
   entry label. */
function headlineIsBallotClose(r) {
  if (!r.entryDeadline || !r.ballotCloseDate || String(r.entryDeadline).slice(0, 10) !== String(r.ballotCloseDate).slice(0, 10)) return false;
  if (!Array.isArray(r.stages)) return false;
  var d0 = String(r.entryDeadline).slice(0, 10), hasB = false, hasE = false;
  for (var i = 0; i < r.stages.length; i++) { var s = r.stages[i]; if (s && s.date && String(s.date).slice(0, 10) === d0) { if (s.kind === 'ballot-close') hasB = true; if (s.kind === 'entry-close') hasE = true; } }
  return hasB && !hasE;
}
function dlLabel(r) { if (r.deadlineLabelZh) return r.deadlineLabelZh; return (r.entryType === 'ballot' || headlineIsBallotClose(r)) ? '抽籤截止' : '報名截止'; }
/* Stored official times ride beside their dates (wave 4): the local
   time + timezone the organiser publishes, plus the Hong Kong time
   conversion where the data carries one (deadlineTimeHkt /
   openTimeHkt). Fields the data does not carry are simply omitted. */
/* One formatter for every stored official time (wave 4 + times-
   everywhere pass): local time, the timezone the organiser publishes,
   and the Hong Kong conversion where the data carries one. A field
   the data does not carry is simply omitted — never reconstructed. */
function hkDateOfMs(ms) {
  try {
    var p = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
    return p.year + '-' + p.month + '-' + p.day;
  } catch (e) { return null; }
}
function hkTimeOfMs(ms) {
  try {
    var p = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
    return p.hour + ':' + p.minute;
  } catch (e) { return null; }
}
function timeSuffix(time, tz, tzEn, hkt, dateStr) {
  if (!time) return '';
  var s = ' ' + esc(time);
  var z = EN && tzEn ? tzEn : tz;
  // Review bridge R8 fix (2026-12-20): a stored local time whose record
  // carries no Hong Kong conversion used to render with the timezone
  // label only, leaving the reader to convert. When the tz label maps
  // to a known zone and the date is known, derive the Hong Kong clock
  // from the same instant machinery the phase machine uses. The stored
  // fields are never altered; a Hong Kong-local time needs no bracket.
  if (!hkt && dateStr && tz !== '香港時間' && tzEn !== 'Hong Kong time') {
    var instD = stageInstantMs(dateStr, time, tz, tzEn, null);
    if (instD !== null) { var derived = hkTimeOfMs(instD); if (derived) hkt = derived; }
  }
  // Bridge Turn 67 (R234): a Hong Kong-local time IS the Hong Kong
  // time — a stored conversion for it (TCAA entry-close 12:00 Hong
  // Kong time with timeHkt 12:00; SCHKM stages likewise) must not
  // render a second time in the same bracket, which read
  // "12:00（香港時間；香港時間 12:00）" on /deadlines. Suppress the
  // conversion whenever the local zone is Hong Kong, system-wide.
  if (tz === '香港時間' || tzEn === 'Hong Kong time') hkt = null;
  // Bridge Turn 13 (R120): a stored Hong Kong conversion can carry a
  // Chinese next-day suffix (00:59（翌日）) — on the English page it
  // renders in English, never as leaked Chinese.
  var hkTxt = hkt ? esc(hkt) : '';
  if (EN) hkTxt = hkTxt.replace(/（翌日）/g, ' (next day)').replace(/\(翌日\)/g, ' (next day)');
  // Wave C (critique fix, 2026-12-19): the date printed beside a time
  // is the LOCAL date, but the Hong Kong conversion can land on a
  // different date (Vancouver's ballot closes 2027-01-10 23:59 Pacific
  // = 15:59 Hong Kong on 1月11日). A bare Hong Kong clock invites the
  // reader to assume the local date, a day out — so when the zone is
  // known and the converted date differs, the Hong Kong date is named.
  // The stored Hong Kong clock itself is never altered. When the zone
  // is unknown the shift cannot be computed and nothing is added —
  // every such record in the catalogue today converts within the day.
  if (hkt && dateStr) {
    var inst = stageInstantMs(dateStr, time, tz, tzEn, null);
    if (inst !== null) {
      var hd = hkDateOfMs(inst);
      if (hd && hd !== String(dateStr).slice(0, 10)) hkTxt = fmtMD(hd) + ' ' + hkTxt;
    }
  }
  // Bridge Turn 19 (R134): bracket style follows the page language —
  // full-width on Chinese pages, half-width on English pages. One path
  // (a stored conversion string) already rendered half-width in English
  // while this one rendered full-width, so the same page mixed both.
  if (z || hkt) s += EN
    ? ' (' + esc(z || '') + (hkt ? (z ? '; ' : '') + 'Hong Kong ' + hkTxt : '') + ')'
    : '（' + esc(z || '') + (hkt ? (z ? '；' : '') + '香港時間 ' + hkTxt : '') + '）';
  return s;
}
/* Wave E (critique fix, 2026-12-19): the structured-first migration
   left a display gap — a record whose verified stage time lives ONLY
   in stages[] (Wan Jin Shi, Boston, Chicago closings; eight entry-open
   stages) rendered its date with no time at all, because the text
   helpers below read only the flat fields. When the flat field carries
   no time, the matching stage's time rides along instead. The flat
   field always wins when present, and a stage whose date disagrees
   with the date being labelled is never borrowed. */
function stageTimeTxt(r, kind, dateStr) {
  var s = stageOf(r, kind);
  if (!s || !s.time) return '';
  if (dateStr && s.date && String(s.date).slice(0, 10) !== String(dateStr).slice(0, 10)) return '';
  return timeSuffix(s.time, s.tzLabelZh, s.tzLabelEn, s.timeHkt, s.date);
}
/* Bridge Turn 57 (R225): the verified closing time of a route stored
   as an entryRoutes item, for surfaces whose effective deadline is
   that route's close (Nagoya elite, 2027-02-01 23:59 JST). */
function routeCloseTimeTxt(r, date) {
  if (!Array.isArray(r.entryRoutes)) return '';
  for (var i = 0; i < r.entryRoutes.length; i++) { var rt = r.entryRoutes[i]; if (rt && rt.closeDate && String(rt.closeDate).slice(0, 10) === String(date).slice(0, 10)) { var t = timeSuffix(rt.closeTime, rt.closeTz, rt.closeTzEn, rt.closeTimeHkt, rt.closeDate); if (t) return t; } }
  return '';
}
function dlTimeTxt(r) { var t = timeSuffix(r.deadlineTime, r.deadlineTz, r.deadlineTzEn, r.deadlineTimeHkt, r.entryDeadline); if (t) return t; t = stageTimeTxt(r, 'entry-close', r.entryDeadline); if (t) return t; /* Bridge Turn 18 (R123 residual): when the headline entry deadline IS the ballot close (Gold Coast: entryDeadline = ballotCloseDate, time stored only on the ballot fields), the verified ballot closing time rides along — cards previously showed the date with no time while the deadlines page showed it. */ if (r.ballotCloseDate && r.entryDeadline && String(r.ballotCloseDate).slice(0, 10) === String(r.entryDeadline).slice(0, 10)) { t = timeSuffix(r.ballotCloseTime, r.ballotCloseTz, r.ballotCloseTzEn, r.ballotCloseTimeHkt, r.ballotCloseDate); if (t) return t; return stageTimeTxt(r, 'ballot-close', r.entryDeadline); } return ''; }
/* Wave 18: segmented openings. Some organisers open categories at
   DIFFERENT times on the same day (Amsterdam 2027: half marathon
   10:00, marathon 12:00, 7.5K/other 14:00 CET — verified on the
   official site, wave 13). A record may carry openSegments
   [{labelZh, labelEn, time, tz, tzEn, timeHkt}]; wherever the opening
   time is shown, the segments REPLACE the single openTime display —
   showing only the marathon's 12:00 would send half-marathon runners
   to a first-come opening two hours late. Races without segments are
   untouched. entryWindow is never used for this: its close would
   falsely close the race (wave 13 warning). */
function openSegmentsOf(r) {
  // STRUCTURED-FIRST (fee/stage migration, 2026-12-19): segments may
  // come from the structured stages[] list (entry-open-segment
  // stages, in stored order); the one-off openSegments field is the
  // fallback for records whose stages are still null.
  if (r && Array.isArray(r.stages)) {
    var segs = [];
    for (var i = 0; i < r.stages.length; i++) {
      var s = r.stages[i];
      if (s.kind === 'entry-open-segment') segs.push({ labelZh: s.labelZh || null, labelEn: s.labelEn || null, time: s.time || null, tz: s.tzLabelZh || null, tzEn: s.tzLabelEn || null, timeHkt: s.timeHkt || null });
    }
    // Review bridge R82 extension (2026-12-20): the entry-open stage's
    // own label (e.g. the early-bird window) leads the segment list —
    // without it the openings line showed the open date beside the
    // regular/late segments with no word that the first window is the
    // early bird.
    if (segs.length) {
      for (var j = 0; j < r.stages.length; j++) {
        var s0 = r.stages[j];
        if (s0.kind === 'entry-open' && (s0.labelZh || s0.labelEn)) { segs.unshift({ labelZh: s0.labelZh || null, labelEn: s0.labelEn || null, time: s0.time || null, tz: s0.tzLabelZh || null, tzEn: s0.tzLabelEn || null, timeHkt: s0.timeHkt || null }); break; }
      }
      return segs;
    }
  }
  return (r && Array.isArray(r.openSegments) && r.openSegments.length) ? r.openSegments : null;
}
function openSegmentsTxt(r) {
  var segs = openSegmentsOf(r);
  if (!segs) return '';
  return ' ' + segs.map(function (s) { return esc(EN ? (s.labelEn || s.labelZh || '') : (s.labelZh || '')) + timeSuffix(s.time, s.tz, s.tzEn, s.timeHkt, entryOpenDateOf(r)); }).join(EN ? '; ' : '；');
}
function openTimeTxt(r) { var sg = openSegmentsTxt(r); if (sg) return sg; var t = timeSuffix(r.openTime, r.openTz, r.openTzEn, r.openTimeHkt, r.entryOpenDate); if (t) return t; var od = entryOpenDateOf(r); return stageTimeTxt(r, 'entry-open', od) || stageTimeTxt(r, 'ballot-open', od); }
function segStatusLine(r) {
  // Wave A (critique fix, 2026-12-19): per-segment opening status for
  // the card / detail page, computed from the same segment instants
  // the phase engine uses — a segmented race must never carry a
  // single "not yet open" while one of its segments is already
  // enterable, nor hide which segments are still to come.
  if (!r || entryWindow(r)) return '';
  var segs = openSegmentsOf(r);
  if (!segs) return '';
  var od = entryOpenDateOf(r);
  if (!od) return '';
  var now = Date.now();
  var parts = segs.map(function (s) {
    var lbl = EN ? (s.labelEn || s.labelZh || '') : (s.labelZh || '');
    var t = stageInstantMs(od, s.time, s.tz, s.tzEn, s.timeHkt);
    if (t === null) return lbl;
    if (now >= t) return lbl + (EN ? ' — now open' : ' — 已開報');
    if (daysToDate(od) === 0 && s.timeHkt) return lbl + (EN ? ' — opens today ' + s.timeHkt + ' (Hong Kong time)' : ' — 今日 ' + s.timeHkt + '（香港時間）開報');
    return lbl + (EN ? ' — opens ' + fmtMD(od) : ' — ' + fmtMD(od) + ' 開報');
  });
  return parts.join('・');
}
function ballotOpenTimeTxt(r) { var t = timeSuffix(r.ballotOpenTime, r.ballotOpenTz, r.ballotOpenTzEn, r.ballotOpenTimeHkt, r.ballotOpenDate); return t || stageTimeTxt(r, 'ballot-open', r.ballotOpenDate); }
function ballotCloseTimeTxt(r) {
  var s = timeSuffix(r.ballotCloseTime, r.ballotCloseTz, r.ballotCloseTzEn, r.ballotCloseTimeHkt, r.ballotCloseDate);
  if (s) return s;
  // The ballot close often IS the entry deadline; its stored time rides along.
  if (r.deadlineTime && r.entryDeadline && r.entryDeadline === r.ballotCloseDate) return dlTimeTxt(r);
  return stageTimeTxt(r, 'ballot-close', r.ballotCloseDate) || stageTimeTxt(r, 'entry-close', r.ballotCloseDate);
}
function ballotResultTimeTxt(r) { var t = timeSuffix(r.ballotResultTime, r.ballotResultTz, r.ballotResultTzEn, r.ballotResultTimeHkt, r.ballotResultDate); return t || stageTimeTxt(r, 'ballot-result', r.ballotResultDate); }

/* Bridge Turn 12 (R70 residual): the latest verified closing on the
   record — headline deadline, close stages and stored route close
   dates — the same measure entryPhase uses for partial races, so the
   deadline chip/field can point at the routes that are still open
   instead of a past general deadline. */
function latestCloseDate(r) {
  var lat = r.entryDeadline || (r.entryType === 'ballot' ? r.ballotCloseDate : null);
  var ecSt = stageOf(r, 'entry-close'), bcSt = stageOf(r, 'ballot-close');
  if (ecSt && ecSt.date && (!lat || ecSt.date > lat)) lat = ecSt.date;
  if (bcSt && bcSt.date && (!lat || bcSt.date > lat)) lat = bcSt.date;
  if (Array.isArray(r.entryRoutes)) for (var i = 0; i < r.entryRoutes.length; i++) { var cd = r.entryRoutes[i].closeDate; if (cd && (!lat || cd > lat)) lat = cd; }
  if (Array.isArray(r.stages)) for (var j = 0; j < r.stages.length; j++) { var rc = r.stages[j]; if (rc && rc.kind === 'route-close' && rc.date && (!lat || rc.date > lat)) lat = rc.date; }
  return lat;
}
function dlChip(r, sumMode, bare) {
  var p = entryPhase(r);
  if (entryWindow(r) && p === 'upcoming') return '<span class="dlchip dl-amber">' + esc(entryWindowText(r)) + '</span>';
  if (entryWindow(r) && (p === 'open' || p === 'ballot-open')) return '<span class="dlchip dl-warn">' + esc(entryWindowText(r)) + '</span>';
  if (p === 'upcoming') {
    var od = entryOpenDateOf(r);
    if (od) {
      var d0 = daysTo(od);
      // Bridge Turn 44 (follow-up to R211): in the decision summary, an
      // opening date with no verified opening time says so — the
      // Singapore triathlon chip listed its entry periods with no time
      // and no note, leaving the opening moment unanswerable.
      // Bridge Turn 45 (R214): the same label now applies on EVERY
      // surface, not only the summary — Doom found the deadlines page
      // and calendar still showed Singapore's opening as a bare date.
      var noOpenT = '';
      {
        var segsOT = openSegmentsOf(r);
        var hasOT = false;
        if (segsOT) { for (var oi = 0; oi < segsOT.length; oi++) if (segsOT[oi].time) { hasOT = true; break; } }
        if (!hasOT) hasOT = !!(r.openTime || stageTimeTxt(r, 'entry-open', od) || stageTimeTxt(r, 'ballot-open', od));
        if (!hasOT) noOpenT = EN ? ' (opening time: not yet announced)' : '（開報時刻：官方未公布）';
      }
      if (d0 !== null && d0 >= 0 && d0 <= 30) return '<span class="dlchip dl-amber">' + (r.entryType === 'ballot' ? '抽籤' : '報名') + ' ' + fmtMDW(od) + openTimeTxt(r) + (d0 === 0 ? ' 今日開始' : ' 開始 · 還有 ' + d0 + ' 日') + noOpenT + '</span>';
      return '<span class="dlchip">' + (r.entryType === 'ballot' ? '抽籤' : '報名') + ' ' + fmtMDW(od) + openTimeTxt(r) + ' 開始' + noOpenT + '</span>';
    }
    // Bridge Turn 42 (R209): a verified opening MONTH with no exact
    // date yet (Melbourne: ballot opens February 2027, exact date not
    // yet announced, waitlist open now) must not collapse into
    // 開報日期：官方未公布 — the summary would contradict the same
    // page's routes section and the organiser's announcement.
    if (r.ballotOpenMonth) {
      var bmP = String(r.ballotOpenMonth).split('-');
      var bmZh = bmP.length === 2 ? (Number(bmP[0]) + '年' + Number(bmP[1]) + '月') : '';
      var bmEn = bmP.length === 2 ? (['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(bmP[1]) - 1] + ' ' + bmP[0]) : '';
      if (bmZh) return '<span class="dlchip dl-tbc">' + (r.entryType === 'ballot' ? (EN ? 'Ballot opens ' : '抽籤 ') : (EN ? 'Entries open ' : '報名 ')) + (EN ? bmEn : bmZh) + (hasOpenRouteNow(r) ? (EN ? ' · waitlist open' : ' · 候補名單開放') : (EN ? ' · exact date to be announced' : ' · 確實日期待公布')) + '</span>';
    }
    return '<span class="dlchip dl-tbc">開報日期：官方未公布</span>';
  }
  // The effective closing date mirrors entryPhase: the entry deadline,
  // or the ballot close for ballot races that store only that.
  var dlDate = r.entryDeadline || (r.entryType === 'ballot' ? r.ballotCloseDate : null);
  // Bridge Turn 15 (R126/R129): a partial race with no headline entry
  // deadline may still carry a verified closing on the record — the
  // ballot close (Vancouver) or a route close such as a waiting-list
  // deadline (Vienna). latestCloseDate already gathers exactly those;
  // without this fallback the chip claimed 截止日期：待核實 on the same
  // page that lists the verified closing time.
  if (!dlDate && p === 'partial') dlDate = latestCloseDate(r);
  if (!dlDate) {
    if (p === 'unannounced') return '<span class="dlchip dl-tbc">截止：官方未公布</span>';
    if (p === 'closed') return '<span class="dlchip dl-grey">已截止</span>';
    // Open with no closing date on file: one coherent statement —
    // never an 接受報名 badge beside a bare 截止：待核實 chip.
    if (p === 'partial') return '<span class="dlchip dl-tbc">' + (bare ? '截止日期' : '部分組別接受報名 · 截止日期') + (r.tbcKind === 'unannounced' ? '：官方未公布' : '：待核實') + '</span>';
    if (p === 'open' || p === 'ballot-open') return '<span class="dlchip dl-tbc">' + (p === 'ballot-open' ? '抽籤進行中' : '接受報名中') + ' · 截止日期' + (r.tbcKind === 'unannounced' ? '：官方未公布' : '：待核實') + '</span>';
    return '<span class="dlchip dl-tbc">截止：待核實</span>';
  }
  var dlT = r.entryDeadline ? dlTimeTxt(r) : ballotCloseTimeTxt(r);
  // Bridge Turn 42 (R211): in the decision summary, a stored closing
  // date with no verified time must say the time is unpublished — a
  // bare date reads as if a known time were omitted by mistake.
  // Bridge Turn 45 (R215): extended beyond the summary — cards, the
  // deadlines page and calendar rows carry the same label for any
  // race that is not already closed (a closed race's bare date is a
  // historical fact, not an action the reader must time).
  if (!dlT && (sumMode || p !== 'closed')) dlT = EN ? ' (time: not yet announced)' : '（時刻：官方未公布）';
  var d = cdDaysMs(closingInstantMs(r), dlDate);
  if (p === 'partial') {
    var latP = latestCloseDate(r);
    // Cross-check 2027-01-01: the day count follows the Hong Kong
    // date of the verified closing instant (cdDaysMs), the basis
    // /deadlines and the home strip already use — counting from the
    // stored local date read one day less whenever the conversion
    // crosses midnight (Mumbai virtual run: 7 here, 8 there).
    var dlp = latP ? cdDaysMs(closeMsForDate(r, latP), latP) : null;
    // Bridge Turn 59 (R227): a partial race whose latest verified
    // closing instant has already passed must not keep a relative
    // label (closes today / days left) — the instant wins over the
    // Hong-Kong-date day count, same rule as the detail field.
    var latMsP = latP ? closeMsForDate(r, latP) : null;
    var latPastP = latMsP !== null && Date.now() > latMsP;
    if (latP && dlp !== null && dlp >= 0 && !latPastP) {
      // Bridge Turn 44 (R213): this branch dropped the verified closing
      // time — the Vietnam summary showed the date alone while the same
      // page's detail field carried 23:59 local / 00:59 HKT. Attach the
      // time that belongs to the latest close, whichever field stores
      // it; in the summary, a latest close with no verified time says
      // so, matching the R211 treatment.
      var latT = (r.entryDeadline && latP === r.entryDeadline) ? dlT
        : (r.ballotCloseDate && latP === r.ballotCloseDate ? ballotCloseTimeTxt(r)
        : (stageTimeTxt(r, 'entry-close', latP) || stageTimeTxt(r, 'ballot-close', latP) || stageTimeTxt(r, 'route-close', latP) || routeCloseTimeTxt(r, latP) || ''));
      if (!latT) latT = EN ? ' (time: not yet announced)' : '（時刻：官方未公布）';
      // Cross-check 2026-12-25: when the latest close shown for a partial
      // ballot race IS the ballot close, name it — a bare 截止 beside a
      // 部分組別接受報名 badge read as if the open routes closed that day
      // (NYC: charity open now, ballot closes 24 Feb).
      var latBallot = (r.entryType === 'ballot' && r.ballotCloseDate && latP === r.ballotCloseDate);
      return '<span class="dlchip dl-amber">' + (bare ? (latBallot ? (EN ? 'Ballot closes ' : '抽籤截止 ') : (EN ? 'Closes ' : '截止 ')) : (latBallot ? (EN ? 'Some categories open · ballot closes ' : '部分組別接受報名 · 抽籤截止 ') : (EN ? 'Some categories open · closes ' : '部分組別接受報名 · 截止 '))) + fmtMDW(latP) + latT + '</span>';
    }
  }
  if (p === 'partial' && typeof latPastP !== 'undefined' && latPastP) { var anyOpen59 = entryRoutesOf(r).some(function (rt59) { return routeStatusOf(rt59) === 'open'; }); if (!anyOpen59) return '<span class="dlchip dl-grey">已截止 · ' + fmtMDW(latP) + '</span>'; }
  // Bridge Turn 30 (R203/R204): a partial race whose only stored closing
  // is the past ballot close must never read as fully closed — the groups
  // still open are first come, first served with no fixed date, so the
  // chip says exactly that instead of falling through to 已截止.
  if (p === 'partial' && d !== null && d < 0) return '<span class="dlchip dl-tbc">' + (bare ? (EN ? 'Until full' : '額滿即止') : (EN ? 'Some categories open · until full' : '部分組別接受報名 · 額滿即止')) + '</span>';
  // Bridge Turn 54 (R222): a race closed EARLY (sold out) whose stored
  // closing date is still in the future must not pair 已截止 with that
  // future date — it read as if the date were the (passed) deadline
  // while the same page said the waitlist was open (Seville / Rome).
  // The chip states the closure and the still-open route, no date.
  if (p === 'closed' && d !== null && d > 0) return '<span class="dlchip dl-grey">' + (EN ? 'Closed' : '已截止') + (hasOpenAltRoute(r) ? (EN ? ' · ' + openAltQualifier(r).toLowerCase() : ' · ' + openAltQualifier(r)) : '') + '</span>';
  if (p === 'closed' || (d !== null && d < 0)) return '<span class="dlchip dl-grey">已截止 · ' + fmtMDW(dlDate) + dlT + '</span>';
  if (d === 0) { var cim0 = closingInstantMs(r); if (cim0 !== null && Date.now() > cim0) return '<span class="dlchip dl-grey">已截止 · ' + fmtMDW(dlDate) + dlT + '</span>'; return '<span class="dlchip dl-warn">今日' + dlLabel(r) + ' · ' + fmtMDW(dlDate) + dlT + '</span>'; }
  if (d !== null && d <= 7) return '<span class="dlchip dl-warn">' + dlLabel(r) + '：還有 ' + d + ' 日 · ' + fmtMDW(dlDate) + dlT + '</span>';
  // Design build (proposal item 2): one grading everywhere — ≤7 days
  // red, ≤30 days amber WITH the day count, beyond that neutral. The
  // same-month amber below stays for 31+ day deadlines inside the
  // current month only as a date chip (no count needed past 30).
  if (d !== null && d <= 30) return '<span class="dlchip dl-amber">' + dlLabel(r) + '：還有 ' + d + ' 日 · ' + fmtMDW(dlDate) + dlT + '</span>';
  var hpM = hkTodayParts(); var dl = new Date(dlDate + 'T12:00:00');
  if (!isNaN(dl) && dl.getFullYear() === hpM[0] && dl.getMonth() === hpM[1] - 1) return '<span class="dlchip dl-amber">今個月' + dlLabel(r) + ' · ' + fmtMDW(dlDate) + dlT + '</span>';
  return '<span class="dlchip">' + dlLabel(r) + ' ' + fmtMDW(dlDate) + dlT + '</span>';
}
function subPick(key, f, label) {
  var s = '';
  for (var i = 1; i <= 5; i++) s += '<button type="button" data-substar="' + i + '" data-subfield="' + f + '" data-subkey="' + key + '" aria-label="' + label + ' ' + i + ' 星">★</button>';
  return '<div class="subpick" data-subbox="' + f + '-' + key + '" data-val="0"><span class="lbl">' + label + '</span>' + s + '</div>';
}
function subVal(key, f) { var b = document.querySelector('[data-subbox="' + f + '-' + key + '"]'); return b ? parseInt(b.getAttribute('data-val') || '0', 10) : 0; }
var FIELD_CLS = { '日期': 'f-date', '地點': 'f-venue', '主辦': 'f-org', '組別': 'f-events', '費用': 'f-fee', '報名': 'f-entry', '獎金': 'f-prize', '備註': 'f-note', '截止': 'f-deadline' };
function field(k, v, raw) { if (!v) return ''; return '<div class="field ' + (FIELD_CLS[k] || '') + '"><span class="k">' + k + '</span><span class="v">' + (raw ? v : esc(v)) + '</span></div>'; }

var DIST_LABEL = { full: '全馬', half: '半馬', '10k': '10K', short: '短途・歡樂跑', ultra: '超馬・越野' };
function cmtBoxHtml(key) {
  var spec = (key === 'hakone-2027');
  var lead = spec ? '支持哪一隊？留一句即可' : '參加過？留一句即可';
  var chips = spec
    ? '<button type="button" class="cmtchip" data-cmtchip="我支持" data-cmtkey="' + key + '">我支持…</button><button type="button" class="cmtchip" data-cmtchip="最難忘的一區是" data-cmtkey="' + key + '">最難忘的一區…</button><button type="button" class="cmtchip" data-cmtchip="今年看點是" data-cmtkey="' + key + '">今年看點…</button>'
    : '<button type="button" class="cmtchip" data-cmtchip="最辛苦的是" data-cmtkey="' + key + '">最辛苦的是…</button><button type="button" class="cmtchip" data-cmtchip="大會安排" data-cmtkey="' + key + '">大會安排…</button><button type="button" class="cmtchip" data-cmtchip="下年會／不會再參加，因為" data-cmtkey="' + key + '">下年會否再參加…</button>';
  var ph = spec ? '支持的隊伍、最難忘的一區、今年看點 — 一句即可' : '最辛苦的部分、安排如何、下年會否再參加 — 一句即可';
  return '<div class="cmtbox" id="cmt-' + key + '"><div class="cmt-title">留言</div>'
    + (spec ? '' : '<div class="cmtgate" id="cmtgate-' + key + '"><span>參賽後感會於比賽後開放予參賽者分享。</span></div>')
    + '<div class="cmtform" id="cmtform-' + key + '"' + (spec ? '' : ' style="display:none"') + '><div class="cmt-lead">' + lead + '</div>'
    + '<div class="cmtchips">' + chips + '</div>'
    + '<textarea id="cmttext-' + key + '" maxlength="300" placeholder="' + ph + '"></textarea>'
    + '<div class="rowin"><input id="cmtname-' + key + '" maxlength="30" placeholder="你的名字（不填則顯示「參加者」）"><button class="btn btn-red" data-cmtpost="' + key + '">留言</button><span class="cmt-msg" id="cmtmsg-' + key + '"></span></div>'
    + '<div class="rowin"><button type="button" class="btn btn-line" data-cmtrate="' + key + '">加評分（可選）▾</button></div>'
    + '<div class="cmtmore" id="cmtmore-' + key + '">'
    + '<div class="rowin"><select id="cmttag-' + key + '"><option value="">標籤（可選）</option><option value="完成">完成</option><option value="PB">PB</option><option value="第一次參加">第一次參加</option><option value="志願者">志願者</option></select><select id="cmtband-' + key + '"><option value="">你的成績（可選，供其他人參考）</option><option value="前三名">前三名</option><option value="前十名">前十名</option><option value="前 50 名">前 50 名</option><option value="順利完成">順利完成</option><option value="不便透露">不便透露</option></select><select id="cmtseg-' + key + '"><option value="">邊段最甘（可選）</option><option value="頭段">頭段</option><option value="中段">中段</option><option value="尾段">尾段</option><option value="補給">補給</option><option value="天氣">天氣</option><option value="其他">其他</option></select></div>'
    + '<div class="starpick" id="cmtstars-' + key + '" data-val="0"><span class="lbl">整體評分（可選）</span>' + starBtns(key) + '</div>'
    + subPick(key, 'course', '場地') + subPick(key, 'water', '補給') + subPick(key, 'bags', '配套') + subPick(key, 'transport', '交通')
    + '</div>'
    + '<div class="hint">留言會即時公開。說你的經歷即可；不要人身攻擊、粗口或貼連結，不要貼個人資料。</div></div>'
    + '<div id="cmtlist-' + key + '" style="margin-top:12px"><div class="cmt-empty">載入中…</div></div></div>';
}

/* Next edition of the same race in the catalogue (same key stem,
   race year + 1) — data-derived, never guessed. */
function nextEditionOf(r) {
  if (!r.startDate || typeof RACES === 'undefined') return null;
  var y = Number(String(r.startDate).slice(0, 4));
  if (!y) return null;
  // NOTE: no regex backslash escapes here — the client script source
  // passes through nested template literals that eat them.
  var stem = function (k) {
    k = String(k);
    var tail = k.slice(-4);
    var isYear = tail.length === 4 && tail.split('').every(function (c) { return c >= '0' && c <= '9'; });
    if (!isYear) return k;
    return k.slice(0, k.length - (k.charAt(k.length - 5) === '-' ? 5 : 4));
  };
  var base = stem(r.sourceKey);
  for (var i = 0; i < RACES.length; i++) {
    var o = RACES[i];
    if (o.sourceKey !== r.sourceKey && o.startDate && Number(String(o.startDate).slice(0, 4)) === y + 1 && stem(o.sourceKey) === base) return o;
  }
  return null;
}
/* Post-race block (2026-12-17): once a race is finished, link the
   official results / photos / certificate where the organiser has
   published them (fields filled by the patrol from official sources)
   and point at the next edition when the catalogue already has it.
   Renders nothing while every field is empty. */
function postRaceHtml(r) {
  // Cut batch 2 (audit item 46): results / photos / certificate links
  // live ONLY in the page-level post-race section (server.js
  // postRaceSection); the in-card block keeps just the next-edition link.
  if (!raceFinished(r)) return '';
  var next = nextEditionOf(r);
  if (!next) return '';
  return '<div class="lifecycle" id="rs-post"><div class="lc-title">' + (EN ? 'After the race' : '賽後') + '</div>'
    + '<div class="cf-line">' + (EN ? 'Next edition: ' : '下屆：') + '<a href="/race/' + esc(next.sourceKey) + '">' + esc(dispName(next)) + ' (' + fmtDateYMD(next.startDate) + ')</a></div></div>';
}
/* Course-facts block (2026-12-17): aid stations, notable climbs and
   toilets, driven by the optional courseFacts data field — filled
   only from official runner guides. Empty field = no block. */
function courseFactsHtml(r) {
  var cf = r.courseFacts;
  if (!cf) return '';
  var kmTxt = function (km, approx) { return EN ? ' (' + (approx ? 'from ' : '') + km + ' km)' : '（' + (approx ? '約 ' : '') + km + ' 公里' + (approx ? '起' : '') + '）'; };
  var rows = '';
  if (cf.aid && cf.aid.length) rows += '<div class="cf-row"><span class="cf-k">' + (EN ? 'Aid stations' : '補給站') + '</span><span class="cf-v">' + cf.aid.map(function (a) { return esc((EN && a.nameEn) ? a.nameEn : (a.name || '')) + (a.km != null ? kmTxt(a.km, false) : ''); }).join(EN ? ', ' : '、') + '</span></div>';
  if (cf.climbs && cf.climbs.length) rows += cf.climbs.map(function (c) { var note = EN ? (c.noteEn || '') : (c.note || ''); return '<div class="cf-row"><span class="cf-k">' + (EN ? 'Main climb' : '主要爬升') + '</span><span class="cf-v">' + esc((EN && c.nameEn) ? c.nameEn : (c.name || '')) + (c.km != null ? kmTxt(c.km, true) : '') + (note ? ' — ' + esc(note) : '') + '</span></div>'; }).join('');
  if (cf.toilets && cf.toilets.length) rows += '<div class="cf-row"><span class="cf-k">' + (EN ? 'Toilets' : '洗手間') + '</span><span class="cf-v">' + cf.toilets.map(function (t) { return esc((EN && t.nameEn) ? t.nameEn : (t.name || '')) + (t.km != null ? kmTxt(t.km, false) : ''); }).join(EN ? ', ' : '、') + '</span></div>';
  if (!rows) return '';
  var note = EN ? (cf.sourceNoteEn || '') : (cf.sourceNote || '');
  return '<div class="lifecycle" id="rs-course"><div class="lc-title">' + (EN ? 'On the course' : '賽道實況') + '</div>' + rows + (note ? '<div class="lc-note">' + esc(note) + '</div>' : '') + '</div>';
}

function card(r) {
  var col = SPORT_COLORS[r.sport] || SPORT_COLORS.other;
  var db = '';
  if (r.startDate) {
    var p = r.startDate.split('-');
    db = '<div class="datebox" style="background:' + hexA(col, 0.13) + ';color:' + col + '"><div class="d fd">' + Number(p[2]) + '</div><div class="m">' + Number(p[1]) + ' 月</div></div>';
  } else {
    db = '<div class="datebox tbc" style="background:' + hexA(col, 0.13) + ';color:' + col + '">賽期<br>' + dateTbc(r) + '</div>';
  }
  var dateTxt = (EN && r.dateLabelEn) || r.dateLabel || (r.startDate ? fmtMDW(r.startDate) + (r.endDate && r.endDate !== r.startDate ? (EN ? ' – ' : ' 至 ') + fmtMDW(r.endDate) : '') : '日期：' + dateTbc(r));
  var dd = daysToDate(r.startDate);
  if (r.startDate && dd !== null && dd > 0) dateTxt += ' <span class="fromnow">· ' + dd + ' 日後</span>';
  else if (r.startDate && dd === 0) dateTxt += ' <span class="fromnow">· 今日</span>';
  var badges = '<span class="badge badge-sport" style="background:' + col + '">' + esc(SPORT_ZH[r.sport] || r.sport || '') + '</span>'
    + '<span class="badge badge-region">' + esc(REGION_ZH[r.region] || r.region || '') + '</span>';
  if ((r.sport === 'running' || r.sport === 'athletics') && r.raceType && r.raceType !== 'other') badges += '<span class="badge badge-type">' + esc(TYPE_ZH[r.raceType] || r.raceType) + '</span>';
  badges += statusBadge(r) + restrictionBadge(r) + pkgBadge(r);
  // A closed race already says 已截止 in its badge and repeats the date
  // in the 截止 field — the deadline chip would print 已截止 a second time.
  if (entryPhase(r) !== 'closed' && !raceFinished(r)) badges += dlChip(r, false, true);
  var dlHtml = '';
  if (entryWindow(r)) {
    var wdleft = daysTo(entryOpenDateOf(r));
    dlHtml = '<span class="urgent">' + esc(entryWindowText(r)) + (entryPhase(r) === 'upcoming' && wdleft !== null && wdleft > 0 ? '（還有 ' + wdleft + ' 日）' : '') + '</span>';
  } else if (r.entryDeadline) {
    var dleft = cdDaysMs(closingInstantMs(r), r.entryDeadline);
    // Bridge Turn 12 (R70 residual): for a partial race whose headline
    // deadline has passed, the 截止 field points at the latest closing
    // still open (the routes a runner can still enter), not the past
    // general deadline — that date stays visible in the routes list.
    if (entryPhase(r) === 'partial') {
      var latC = latestCloseDate(r);
      var dlc = latC ? cdDaysMs(closeMsForDate(r, latC), latC) : null;
      // Bridge Turn 58 (R227): a latest close whose verified instant
      // has already passed must not be labelled 今日截止 / days left
      // either — fall through to the headline-deadline rendering.
      var latMs = latC ? closeMsForDate(r, latC) : null;
      var latPast = latMs !== null && Date.now() > latMs;
      if (latC && latC > r.entryDeadline && dlc !== null && dlc >= 0 && !latPast) { var latTX = (latC === r.entryDeadline) ? dlTimeTxt(r) : (stageTimeTxt(r, 'entry-close', latC) || stageTimeTxt(r, 'ballot-close', latC) || stageTimeTxt(r, 'route-close', latC) || routeCloseTimeTxt(r, latC) || (r.ballotCloseDate && latC === r.ballotCloseDate ? ballotCloseTimeTxt(r) : '')); dlHtml = '<span class="urgent">' + fmtMDW(latC) + (EN ? ' (categories still open' : '（部分組別') + (dlc === 0 ? (EN ? ' · closes today)' : ' · 今日截止）') : (EN ? ' · ' + dlc + ' days left)' : ' · 還有 ' + dlc + ' 日）')) + '</span>' + (latTX || (EN ? ' (time: not yet announced)' : '（時刻：官方未公布）')); }
    }
    if (!dlHtml) {
    // Bridge Turn 55 (R222 residual): the dlChip fix covered the chip
    // and the decision summary, but this detail 截止 field still paired
    // a future nominal date with a closed race (Seville / Rome). Same
    // rule here: closed early with a future stored date states the
    // closure (and the still-open route), never the future date.
    var closedEarly = entryPhase(r) === 'closed' && dleft !== null && dleft > 0;
    // Bridge Turn 58 (R227): the day-count is Hong-Kong-date granular
    // (cdDaysMs), so a verified closing instant that fell earlier
    // today (Vietnam 23:59 = 00:59 HKT next day, checked at 01:06)
    // still counted 0 and printed 今日截止 beside a 已截止 badge.
    // The instant wins: once it has passed, the relative label is
    // replaced by the closed marker, matching the badge.
    var cmsD = closingInstantMs(r);
    var pastClose = cmsD !== null && Date.now() > cmsD;
    var cls = (dleft !== null && dleft >= 0 && dleft <= 14 && r.entryStatus !== 'closed' && !pastClose) ? ' class="urgent"' : '';
    dlHtml = closedEarly
      ? '<span>' + (EN ? 'Closed' : '已截止') + (hasOpenAltRoute(r) ? ' · ' + openAltQualifier(r) : '') + '</span>'
      : '<span' + cls + '>' + fmtMDW(r.entryDeadline) + (pastClose ? (entryPhase(r) === 'closed' ? (EN ? ' (entries closed)' : '（已截止）') : '') : (dleft !== null && dleft >= 0 && r.entryStatus !== 'closed' ? (dleft === 0 ? '（今日截止）' : '（還有 ' + dleft + ' 日）') : '')) + '</span>';
    // Official deadline time + timezone (+ Hong Kong conversion),
    // where the organiser publishes one and it is stored. Bridge
    // Turn 30 (R205): use dlTimeTxt's own fallbacks (ballot-close /
    // stage times) — gating on r.deadlineTime alone dropped the time
    // for races that store it only on the ballot fields (Gold Coast).
    var dltX = dlTimeTxt(r);
    // Bridge Turn 45 (R215): the detail 截止 field itself carries the
    // unpublished-time label when no verified closing time is stored
    // (Kenting: official publishes the date only) — previously only
    // the decision summary said so.
    if (closedEarly) { /* closure already stated; no date/time suffix */ }
    else if (dltX) dlHtml += dltX;
    else if (entryPhase(r) !== 'closed') dlHtml += EN ? ' (time: not yet announced)' : '（時刻：官方未公布）';
    }
  }
  var guide = '';
  var gSteps = (typeof EN !== 'undefined' && EN && r.guideStepsEn && r.guideStepsEn.length) ? r.guideStepsEn : r.guideSteps;
  // A guide whose text is the shared generic template (the server flags
  // it guideGeneric / guideGenericEn — same text carried by many races)
  // is labelled as a general guide, never dressed up as reporting
  // researched for this specific race. Race-specific guides (flag off)
  // carry no label.
  var gGeneric = (typeof EN !== 'undefined' && EN && r.guideStepsEn && r.guideStepsEn.length) ? r.guideGenericEn : r.guideGeneric;
  // Review bridge R42 fix (2026-12-20): a closed race whose guide is the
  // shared generic template otherwise reads in the present tense, as if
  // entries were still open. Prefix a closed note for that case only;
  // race-specific guides already state their own status.
  var gClosedNote = (gGeneric && entryPhase(r) === 'closed') ? '<p class="guide-closed">' + (EN ? 'Entries for this edition have closed. The steps below describe the usual entry process for reference only; see the organiser’s announcements for the next edition.' : '本屆報名已經截止，以下為一般報名流程，只供參考；下一屆安排以大會公布為準。') + '</p>' : '';
  if (gSteps && gSteps.length) { var gBody = gClosedNote + '<ol>' + gSteps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' + guideUpdHtml(r); guide = gGeneric ? '<details><summary style="cursor:pointer;font-weight:700">' + (EN ? 'General entry guide' : '通用報名指南') + '</summary>' + gBody + '</details>' : gBody; }
  else guide = '<p>請去官方頁面看報名詳情。</p>';
  if (r.sourceUrl) guide += '<p style="margin-top:8px"><a href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + esc(r.sourceKey) + '">官方頁面 ↗</a></p>';
  var key = esc(r.sourceKey);
  var lst = listState(r.sourceKey);
  var wantOn = !!(lst && lst.st === 'want'), entOn = !!(lst && lst.st === 'entered');
  if (entOn) { badges += '<span class="badge b-ok">你已報名</span>'; if (dd !== null && dd > 0) dateTxt += ' <span class="fromnow">· 你已報名，還有 ' + dd + ' 日</span>'; }
  else if (wantOn) badges += '<span class="badge b-tbc">想報名</span>';
  var fx = fxLine(r);
  var feeMark = (feeClosed(r) && feeClosedMarkNeeded(r)) ? esc(feeClosedMark(r)) : '';
  var distChips = (r._dist && r._dist.length) ? '<div class="dchips">' + r._dist.map(function (b) { return '<span class="dchip">' + (DIST_LABEL[b] || b) + '</span>'; }).join('') + '</div>' : '';
  var deep = '';
  if (r.deep) {
    deep = '<div class="deepbox"><div class="dt2">深度資料</div><div class="fields">'
      + field('認證', r.deep.cert || dateTbc(r))
      + (r.raceType !== 'track' && r.sport !== 'hyrox' ? field('爬升', r.deep.elevation || dateTbc(r)) + field('氣溫', r.deep.weather || dateTbc(r)) : '')
      + '</div>'
      + (r.deep.sources && r.deep.sources.length ? '<div class="dsrc">來源：' + r.deep.sources.map(function (u, i) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">官方頁面 ' + (i + 1) + '</a>'; }).join(' · ') + '</div>' : '')
      + '</div>';
  }
  // Design build (item 4): on detail pages the source + verified
  // line lives once, in the decision summary's canonical stamp.
  var srcLine = DETAIL_CANON ? '' : '<div class="srcline">' + (r.sourceUrl ? '來源：<a href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + esc(r.sourceKey) + '">官方網站</a>' : '來源：主辦單位公布')
    + (verifiedShown(r) ? ' · 資料核實：' + esc(fmtDateYMD(verifiedShown(r))) : ' · 資料核實：待核實')
    + '</div>';
  var ballotTxt = '';
  if (r.ballotOpenDate) ballotTxt = fmtDateYMD(r.ballotOpenDate) + ballotOpenTimeTxt(r) + (r.ballotCloseDate ? ' 至 ' + fmtDateYMD(r.ballotCloseDate) + ballotCloseTimeTxt(r) : '') + (r.ballotResultDate ? '；結果公布：' + fmtDateYMD(r.ballotResultDate) + ballotResultTimeTxt(r) : '');
  // Bridge Turn 45 (R214): the detail 開報 field carries the
  // unpublished-opening-time label when no verified opening time is
  // stored (Singapore: official lists the early-bird start date only).
  var openTxt = '';
  if (!entryWindow(r) && entryOpenDateOf(r)) { var otX = openTimeTxt(r); openTxt = fmtDateYMD(entryOpenDateOf(r)) + otX + (/\\d{1,2}:\\d{2}/.test(otX) ? '' : (EN ? ' (opening time: not yet announced)' : '（開報時刻：官方未公布）')); }
  // Design build (item 5): the eligibility block is rendered once
  // and is the canonical home of 報名方法 + 資格門檻 — the detail
  // field grid below stands down on both when this block exists,
  // so the same prose never prints twice on one page.
  var elig = eligHtml(r);
  // Design build (item 6c): the review form belongs to finished
  // races and complete pages; an unfinished thin page does not
  // carry it (the hakone support box is a standing exception).
  var showCmt = raceFinished(r) || isComplete(r) || key === 'hakone-2027';
  var anch = '';
  if (lifecycleHtml(r)) anch += '<button type="button" class="chip anch" data-scrollto="rs-ballot">' + (r.entryType === 'mixed' ? (EN ? 'Entry timeline' : '報名時間表') : ((r.entryType === 'qualifying' || r.entryMethodType === 'qualifying') ? (EN ? 'Qualifying' : '達標安排') : (EN ? 'Ballot' : '抽籤安排'))) + '</button>';
  if (routesHtml(r)) anch += '<button type="button" class="chip anch" data-scrollto="rs-routes">' + (EN ? 'Entry routes' : '報名途徑') + '</button>';
  if (docsHtml(r)) anch += '<button type="button" class="chip anch" data-scrollto="rs-docs">' + (EN ? 'Documents' : '文件清單') + '</button>';
  if (preraceHtml(r)) anch += '<button type="button" class="chip anch" data-scrollto="rs-prerace">' + (EN ? 'Pre-race pack' : '賽前包') + '</button>';
  if (elig) anch += '<button type="button" class="chip anch" data-scrollto="rs-elig">' + (EN ? 'Requirements' : '資格') + '</button>';
  if (postRaceHtml(r)) anch += '<button type="button" class="chip anch" data-scrollto="rs-post">' + (EN ? 'After the race' : '賽後') + '</button>';
  if (showCmt) anch += '<button type="button" class="chip anch" data-cmttoggle="' + key + '" data-scrollto="cmt-' + key + '">' + (EN ? 'Reviews' : '後感') + '</button>';
  anch = '<div class="anchorrow">' + anch + '</div>';
  var prompt = '';
  // Wave E (critique fix, 2026-12-19): a race with a ballot/entry
  // lifecycle section carries that section's own whole-cycle reminder
  // form; the card tail then offered a SECOND email form for the same
  // race (Nagoya showed both). When the lifecycle form is on the
  // page, the tail reminder stands down — one form per race.
  var lcForm = (r.ballotOpenDate || r.ballotResultDate) && lifecycleStages(r).length >= 2 && !raceFinished(r)
    && lifecycleStages(r).some(function (s) { return s.date && daysToDate(s.date) !== null && daysToDate(s.date) >= 0; });
  if (entOn && dd !== null && dd < 0) prompt = '<div class="promptline"><span>這場已經結束 — 感覺如何？</span><button class="btn btn-ink" data-cmttoggle="' + key + '">留一句</button></div>';
  else if (lcForm) prompt = '';
  else if (wantOn && MEMBER && !reminderDone(r.sourceKey) && oneTapStages(r).length) prompt = oneTapHtml(key, r, 'p');
  else if (wantOn && r.entryDeadline && daysTo(r.entryDeadline) !== null && daysTo(r.entryDeadline) >= 0 && !reminderDone(r.sourceKey)) prompt = reminderBox(key, 'want');
  else if (notifyPhase(r)) prompt = notifyBlockHtml(key);
  // Action hierarchy (2026-12-17, Lau's approved design): the visible
  // card carries TWO controls — the 報名 button and the 想報名 toggle.
  // The 報名 button opens the entry action sheet (bottom sheet on
  // mobile, centred on desktop): four main rows by race state
  // (official entry / email me the entry details / reminder signup /
  // my list), then a secondary group holding everything that used to
  // crowd the card tail (guide, entered toggle, requirements,
  // details, share, ask, comments, official site). Nothing is
  // removed — only regrouped into the sheet.
  var primaryHtml = '<button type="button" class="btn ' + (entryLive(r) ? 'btn-red' : 'btn-line') + ' act-primary" data-esheet="' + key + '">' + (EN ? (entryLive(r) ? 'Enter' : 'Entry details') : (entryLive(r) ? '報名' : '報名詳情')) + '</button>';
  var ddE = daysTo(r.startDate);
  var isFinished = ddE !== null && ddE < 0;
  var officialRow = r.sourceUrl ? '<a class="es-row" href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + key + '"><span>' + (EN ? 'Official site' : '官方網站') + '</span><span aria-hidden="true">↗</span></a>' : '';
  var esRows = '';
  if (isFinished) {
    if (postRaceHtml(r)) esRows += '<button type="button" class="es-row es-primary" data-esgoto="rs-post">' + (EN ? 'Results, photos & certificate' : '賽後：成績・相片・證書') + '</button>';
    else if (nextEditionOf(r)) esRows += '<a class="es-row es-primary" href="/race/' + nextEditionOf(r).sourceKey + '">' + (EN ? 'Next edition →' : '下屆賽事 →') + '</a>';
    else esRows += '<button type="button" class="es-row es-primary es-nav" data-guide="' + key + '" data-esgoto="g-' + key + '">' + (EN ? 'Entry guide' : '報名指南') + '</button>';
  } else if (entryLive(r) && r.sourceUrl) {
    esRows += '<a class="es-row es-primary" href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + key + '">' + (entryPhase(r) === 'ballot-open' ? (EN ? 'Official ballot ↗' : '去官方抽籤 ↗') : (EN ? 'Official entry ↗' : '去官方報名 ↗')) + '</a>';
  } else {
    esRows += '<button type="button" class="es-row es-primary" data-esremind="' + key + '">' + (entryPhase(r) === 'closed' ? (EN ? 'Notify me — next edition' : '登記下屆開報提醒') : (EN ? 'Notify me when entries open' : '登記開報提醒')) + '</button>';
  }
  esRows += '<div class="ep-area" id="mremind-' + key + '" style="display:none"></div>';
  esRows += '<button type="button" class="es-row" data-entrypack="' + key + '"><span>' + (EN ? 'Email me the entry details' : '電郵我報名詳情') + '</span><span class="es-tag">' + (EN ? 'Members' : '會員') + '</span></button>'
    + '<div class="ep-area" id="ep-' + key + '"></div>';
  if (!isFinished && entryLive(r)) esRows += '<button type="button" class="es-row" data-esremind="' + key + '">' + (EN ? 'Email reminders' : '登記提醒') + '</button>';
  else if (!entryLive(r) || isFinished) esRows += officialRow;
  /* Wave 7 dedupe: no 加入我的清單 row in the sheet — the 想報名 toggle
     sits directly beside the 報名 button that opens this sheet, on the
     same card. */
  /* Cut batch 1 (audit item 51): the sheet share row duplicated the
     visible share bar on the detail page — removed; sharing lives
     in the share bar only. */
  var esSec = '';
  esSec += '<button type="button" class="es-row es-nav" data-guide="' + key + '" data-esgoto="g-' + key + '">' + (EN ? 'Entry guide' : '報名指南') + '</button>';
  esSec += '<button type="button" class="es-row" data-entered="' + key + '">' + (entOn ? (EN ? '✓ Entered' : '✓ 已報名') : (EN ? 'Mark as entered' : '標記已報名')) + '</button>';
  if (elig) esSec += '<button type="button" class="es-row es-nav" data-scrollto="rs-elig" data-esgoto="rs-elig">' + (EN ? 'Entry requirements' : '資格清單') + '</button>';
  /* Wave 7 dedupe: no 賽事詳情 row — the sheet only exists on the race
     detail page itself, so a row scrolling to the details block of the
     page the visitor is already reading is a duplicate action. */
  esSec += '<button type="button" class="es-row es-nav" data-asktoggle="' + key + '" data-esgoto="ask-' + key + '">' + (EN ? 'Ask a question' : '提問') + '</button>';
  if (showCmt) esSec += '<button type="button" class="es-row es-nav" data-cmttoggle="' + key + '" data-esgoto="cmt-' + key + '">' + (EN ? 'Comments' : '留言') + '</button>';
  /* Wave 7 dedupe: no second 官方網站 row here — for an entry-live race
     the sheet's primary row already goes to the same official URL. */
  if (r.sourceKey === 'schkm-2027' && location.pathname !== '/schkm') esSec += '<a class="es-row" href="/schkm">' + (EN ? 'SCHKM page →' : '渣馬專頁 →') + '</a>';
  var sheetHtml = '<div class="esheet" id="es-' + key + '" aria-hidden="true"><div class="es-back" data-esclose="' + key + '"></div>'
    + '<div class="es-panel" role="dialog" aria-modal="true" aria-label="' + (EN ? 'Entry options' : '報名選項') + '">'
    + '<div class="es-head"><span class="es-title">' + esc(dispName(r)) + '</span><button type="button" class="es-x" data-esclose="' + key + '" aria-label="' + (EN ? 'Close' : '關閉') + '">✕</button></div>'
    + esRows
    + '<div class="es-sec">' + esSec + '</div>'
    + '</div></div>';
  var actionsHtml = '<div class="card-actions main-actions">' + primaryHtml
    + '<button class="btn ' + (wantOn ? 'btn-ok' : 'btn-line') + '" data-want="' + key + '">' + (wantOn ? '✓ 想報名' : '想報名') + '</button></div>'
    + sheetHtml;
  return '<div class="card" id="card-' + key + '">' + db + '<div class="card-main">'
    + '<h3>' + esc(dispName(r)) + '</h3>'
    + (r.nameEn && r.nameZh ? '<div class="en">' + esc(r.nameEn) + '</div>' : '')
    + '<div class="badges">' + badges + '</div>'
    + distChips
    + '<div class="fields">'
    + field('日期', dateTxt, true)
    + field('地點', dispVenue(r))
    + (r.startTime ? field('起跑', (EN && r.startTimeEn) ? r.startTimeEn : r.startTime) : '')
    + (r.feeNote ? field('費用', esc(feeText(r)) + feeMark + fx, true) : '')
    + (dlHtml ? field(entryWindow(r) ? '下一輪' : (r.deadlineLabelZh ? (EN ? (r.deadlineLabelEn || r.deadlineLabelZh) : r.deadlineLabelZh) : '截止'), dlHtml, true) : '')
    + '</div>'
    + (DETAIL_CANON ? '' : verifiedLine(r).replace('srcline', 'srcline vshow'))
    + openRouteHtml(r).replace('srcline', 'srcline vshow')
    + '<div class="card-stars" data-starsfor="' + key + '"></div>'
    + actionsHtml
    + '<div class="detail" id="d-' + key + '">'
    + '<div class="fields">'
    + (dispVenue(r) ? field('地點', esc(dispVenue(r)) + ' <a href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(dispVenue(r)) + '" target="_blank" rel="noopener">' + (EN ? 'Map ↗' : '地圖 ↗') + '</a>') : '')
    + field('主辦', (KO && r.organiserKo) ? r.organiserKo : ((JA && r.organiserJa) ? r.organiserJa : ((EN && r.organiserEn) ? r.organiserEn : r.organiser)))
    + field('組別', (KO && r.eventsNoteKo) ? r.eventsNoteKo : ((JA && r.eventsNoteJa) ? r.eventsNoteJa : ((EN && r.eventsNoteEn) ? r.eventsNoteEn : r.eventsNote)))
    + (elig ? '' : field('報名', (KO && r.entryMethodKo) ? r.entryMethodKo : ((JA && r.entryMethodJa) ? r.entryMethodJa : ((EN && r.entryMethodEn) ? r.entryMethodEn : r.entryMethod))))
    + (openTxt ? field('開報', openTxt) : '')
    + (ballotTxt && !lifecycleHtml(r) ? field('抽籤', ballotTxt) : '')
    + (r.qualifyNote && !elig ? field('達標', (KO && r.qualifyNoteKo) ? r.qualifyNoteKo : ((JA && r.qualifyNoteJa) ? r.qualifyNoteJa : ((EN && r.qualifyNoteEn) ? r.qualifyNoteEn : r.qualifyNote))) : '')
    + field('獎金', r.prizeNote)
    + (DETAIL_CANON ? '' : field('備註', (EN && r.noteEn) ? r.noteEn : r.note))
    + '</div>'
    + (r.certNote ? '<div class="cert">' + esc(r.certNote) + '</div>' : '')
    + deep
    + srcLine
    + '</div>'
    + lifecycleHtml(r)
    + routesHtml(r)
    + docsHtml(r)
    + preraceHtml(r)
    + elig
    + postRaceHtml(r)
    + '<div class="guide" id="g-' + key + '">' + guide + '</div>'
    + '<div class="askbox" id="ask-' + key + '"><a class="btn btn-line" href="/match?race=' + key + '" style="text-decoration:none">' + (EN ? 'Ask about this race →' : '問呢場賽事 →') + '</a></div>'
    + (showCmt ? cmtBoxHtml(key) : '')
    + prompt
    + '</div></div>';
}

/* Slim list card — the only card shape used in list contexts (home
   sections, /races, /my). Shows date box, name, status + deadline chips,
   at most 2 key facts and the 2 primary actions; everything heavy lives
   on the /race/<key> detail page (full card). Binding is shared with the
   full card via bindCardButtons ([data-want] / [data-outbound]). */
function cardSlim(r) {
  var col = SPORT_COLORS[r.sport] || SPORT_COLORS.other;
  var db = '';
  if (r.startDate) {
    var p = r.startDate.split('-');
    db = '<div class="datebox" style="background:' + hexA(col, 0.13) + ';color:' + col + '"><div class="d fd">' + Number(p[2]) + '</div><div class="m">' + Number(p[1]) + ' 月</div></div>';
  } else {
    db = '<div class="datebox tbc" style="background:' + hexA(col, 0.13) + ';color:' + col + '">賽期<br>' + dateTbc(r) + '</div>';
  }
  var key = esc(r.sourceKey);
  var lst = listState(r.sourceKey);
  var wantOn = !!(lst && lst.st === 'want'), entOn = !!(lst && lst.st === 'entered');
  var badges = statusBadge(r) + restrictionBadge(r) + pkgBadge(r) + '<span class="badge badge-region">' + esc(REGION_ZH[r.region] || r.region || '') + '</span>' + (entryPhase(r) !== 'closed' && !raceFinished(r) ? dlChip(r, false, true) : '')
    + (entOn ? '<span class="badge b-ok">你已報名</span>' : (wantOn ? '<span class="badge b-tbc">想報名</span>' : ''));
  var fact1 = (r._dist && r._dist.length)
    ? r._dist.map(function (b) { return DIST_LABEL[b] || b; }).join('・')
    : ((SPORT_ZH[r.sport] || '') + (r.region ? ' · ' + (REGION_ZH[r.region] || '') : ''));
  var fxTxt = fxLine(r).replace(/<[^>]+>/g, '');
  var fact0 = '';
  if (r.startDate) { var _tw = new Date(r.startDate + 'T12:00:00'); fact0 = WD[_tw.getDay()] + (r.venue ? ' · ' + dispVenue(r) : ''); }
  // Design build (item 8): the slim card states only the price a
  // runner can enter at now (cardFeeLine) — the full tier table
  // lives on the detail page, and a closed race shows no price
  // here at all (its status badge already speaks).
  var fact2 = '';
  if (!feeClosed(r)) {
    var cfl = cardFeeLine(r);
    if (cfl) fact2 = esc(cfl);
    else if (r.feeNote && feeClaimsUnpublished(feeText(r))) fact2 = EN ? 'Fee: not yet announced' : '費用：官方未公布';
  }
  return '<div class="card slim" id="card-' + key + '">' + db + '<div class="card-main">'
    + '<h3><a href="/race/' + key + '">' + esc(dispName(r)) + '</a></h3>'
    + '<div class="badges">' + badges + '</div>'
    + ((partialNoteShown(r) && (r.partialNote || r.partialNoteEn)) ? '<div class="meta" style="margin-top:2px">' + esc(EN ? (r.partialNoteEn || r.partialNote) : r.partialNote) + '</div>' : '')
    + (segStatusLine(r) ? '<div class="meta" style="margin-top:2px">' + esc(segStatusLine(r)) + '</div>' : '')
    + routeTagsHtml(r)
    + '<div class="s-facts">'
    + (fact0 ? '<span class="s-fact">' + esc(fact0) + '</span>' : '')
    + (fact1 ? '<span class="s-fact">' + esc(fact1) + '</span>' : '')
    + (fact2 ? '<span class="s-fact s-fee">' + fact2 + '</span>' : '')
    + '</div>'
    + '<div class="card-actions">'
    + '<button class="btn ' + (wantOn ? 'btn-ok' : 'btn-line') + '" data-want="' + key + '">' + (wantOn ? '✓ 想報名' : '想報名') + '</button>'
    + (entryLive(r) && r.sourceUrl
      ? '<a class="btn btn-red" href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + key + '" style="text-decoration:none">' + (entryPhase(r) === 'ballot-open' ? '去抽籤 ↗' : '去報名 ↗') + '</a>'
      : '<a class="btn btn-line" href="/race/' + key + '" style="text-decoration:none">詳情</a>')
    + (notifyPhase(r) ? notifyBtnHtml(key) : '')
    + '</div>'
    + (notifyPhase(r) ? notifySlotHtml(key) : '')
    + verifiedLine(r).replace('srcline', 'srcline vshow')
    + openRouteHtml(r).replace('srcline', 'srcline vshow')
    + '</div></div>';
}

/* Diacritic folding (wave 13): NFD-decompose and drop combining
   marks (U+0300–U+036F) so an unaccented query finds accented names
   and vice versa — "Reykjavik" must find Reykjavík, "Kackar" must
   find Kaçkar (ç decomposes to c + combining cedilla). Applied
   inside normQ, the single normalisation point for search,
   suggestions and fuzzy matching, on BOTH the query and the indexed
   name text (both sides pass through normQ in fuzzyHit).
   Wave D (19 Dec critique): apostrophes are stripped too — a query
   typed without one ("Nagoya womens") must still match the stored
   name ("Nagoya Women's Marathon"); with the apostrophe kept, the
   token "womens" could never substring-match "women's" and the
   search returned zero for a race the catalogue plainly holds. */
function foldAcc(s) { try { return s.normalize('NFD').split('').filter(function (c) { var n = c.charCodeAt(0); return n < 768 || n > 879; }).join(''); } catch (e) { return s; } }
function normQ(s) { return foldAcc(String(s == null ? '' : s).toLowerCase()).replace(/臺/g, '台').replace(/['’‘ʼ]/g, '').replace(/\\s+/g, ''); }
function fuzzyHit(text, q) {
  var t = normQ(text), n = normQ(q);
  if (!n) return true;
  if (t.indexOf(n) >= 0) return true;
  if (n.length < 2) return false;
  // English queries match on substrings / word parts only — loose
  // subsequence matching made "Tokyo" hit unrelated races (Rothrock,
  // New York). Subsequence matching stays for CJK names, where a
  // two-character query must find its race inside a longer name.
  if (/[a-z]/.test(n)) return false;
  // CJK subsequence matches must stay compact: the matched characters
  // may span at most twice the query length. An unbounded subsequence
  // let "渣馬" match 渣打臺北公益馬拉松 (渣…馬 six characters apart),
  // while the real 渣打香港馬拉松 keeps them four apart.
  var i = 0, first = -1, last = -1;
  for (var j = 0; j < t.length && i < n.length; j++) {
    if (t[j] === n[i]) { if (first < 0) first = j; last = j; i++; }
  }
  return i === n.length && (last - first) <= n.length * 2;
}
/* Wave 18: tokenised + concept search. The old fuzzyRace passed the
   WHOLE query to fuzzyHit, and normQ strips whitespace — so a
   two-word query became one long token that could never substring-
   match ("Marathon Valencia" found nothing), and plain concept
   queries ("日本半馬") matched nothing at all because no race name
   contains that string. The query is now split into whitespace
   tokens; known concept words are peeled off each token (longest
   first, so 半程馬拉松 peels before 半馬） and must hold as
   region / distance / type / sport conditions on the record, and
   every remaining name token must hit the race's name-ish fields in
   ANY order. Accent folding (normQ/foldAcc) and aliases are kept. */
var CONCEPT_WORDS = [
  ['halfmarathon', 'dist:half'], ['fullmarathon', 'dist:full'],
  ['半程馬拉松', 'dist:half'], ['半馬', 'dist:half'], ['半程', 'dist:half'],
  ['全馬', 'dist:full'], ['馬拉松', 'dist:full'], ['marathon', 'dist:full'], ['half', 'dist:half'],
  ['10公里', 'dist:10k'], ['10km', 'dist:10k'], ['10k', 'dist:10k'],
  ['歡樂跑', 'dist:short'], ['短途', 'dist:short'],
  ['越野', 'type:trail'], ['trail', 'type:trail'],
  ['超馬', 'dist:ultra'], ['ultra', 'dist:ultra'],
  ['三鐵', 'sport:triathlon'], ['鐵人', 'sport:triathlon'], ['triathlon', 'sport:triathlon'],
  ['田徑', 'sport:athletics']
];
var CONCEPT_REGION_EN = [['hongkong', 'hong_kong'], ['japan', 'japan'], ['taiwan', 'taiwan'], ['korea', 'korea'], ['thailand', 'thailand'], ['singapore', 'singapore'], ['vietnam', 'vietnam'], ['malaysia', 'malaysia'], ['china', 'china'], ['macau', 'macau'], ['macao', 'macau'], ['usa', 'usa'], ['america', 'usa'], ['canada', 'canada'], ['uk', 'uk'], ['britain', 'uk'], ['england', 'uk'], ['france', 'france'], ['germany', 'germany'], ['spain', 'spain'], ['portugal', 'portugal'], ['italy', 'italy'], ['netherlands', 'netherlands'], ['denmark', 'denmark'], ['sweden', 'sweden'], ['norway', 'norway'], ['finland', 'finland'], ['iceland', 'iceland'], ['switzerland', 'switzerland'], ['austria', 'austria'], ['czechia', 'czechia'], ['poland', 'poland'], ['greece', 'greece'], ['turkey', 'turkey'], ['australia', 'australia'], ['india', 'india'], ['indonesia', 'indonesia'], ['philippines', 'philippines'], ['ireland', 'ireland'], ['latvia', 'latvia'], ['croatia', 'croatia'], ['slovenia', 'slovenia'], ['romania', 'romania'], ['andorra', 'andorra'], ['oman', 'oman'], ['qatar', 'qatar'], ['uae', 'uae'], ['mexico', 'mexico'], ['brazil', 'brazil'], ['chile', 'chile'], ['argentina', 'argentina'], ['peru', 'peru'], ['ecuador', 'ecuador'], ['kazakhstan', 'kazakhstan']];
var CONCEPT_ALL = null;
function conceptAll() {
  if (CONCEPT_ALL) return CONCEPT_ALL;
  var out = [];
  Object.keys(REGION_ZH).forEach(function (code) { var w = normQ(REGION_ZH[code]); if (w) out.push([w, 'region:' + code]); });
  CONCEPT_REGION_EN.forEach(function (p) { out.push([p[0], 'region:' + p[1]]); });
  CONCEPT_WORDS.forEach(function (p) { out.push([normQ(p[0]), p[1]]); });
  out.sort(function (a, b) { return b[0].length - a[0].length; });
  CONCEPT_ALL = out;
  return out;
}
function parseQuery(q) {
  var concepts = [], nameToks = [];
  var all = conceptAll();
  String(q || '').split(/[\\s,，、;；]+/).forEach(function (tk) {
    var t = normQ(tk);
    if (!t) return;
    var peeled = true;
    while (peeled && t) {
      peeled = false;
      for (var i = 0; i < all.length; i++) {
        var idx = t.indexOf(all[i][0]);
        if (idx >= 0) { concepts.push(all[i][1]); t = t.slice(0, idx) + t.slice(idx + all[i][0].length); peeled = true; break; }
      }
    }
    if (t) nameToks.push(t);
  });
  return { concepts: concepts, nameToks: nameToks };
}
function conceptHolds(r, c) {
  var p = c.split(':');
  if (p[0] === 'region') return r.region === p[1];
  if (p[0] === 'dist') { var d = r._dist || distBuckets(r); return d.indexOf(p[1]) >= 0; }
  if (p[0] === 'type') return r.raceType === p[1];
  if (p[0] === 'sport') return r.sport === p[1];
  return true;
}
function nameTokenHit(r, t, fields) {
  for (var i = 0; i < fields.length; i++) if (fuzzyHit(fields[i], t)) return true;
  return false;
}
function fuzzyRace(r, q) {
  if (!String(q || '').trim()) return true;
  var pq = parseQuery(q);
  for (var i = 0; i < pq.concepts.length; i++) if (!conceptHolds(r, pq.concepts[i])) return false;
  var fields = [(r.nameZh || '') + ' ' + (r.nameEn || ''), (r.aliases || []).join(' '), r.venue || '', r.organiser || '', (REGION_ZH[r.region] || '') + ' ' + (SPORT_ZH[r.sport] || '')];
  for (var j = 0; j < pq.nameToks.length; j++) if (!nameTokenHit(r, pq.nameToks[j], fields)) return false;
  return true;
}
function suggestRace(q) {
  var n = normQ(q);
  if (!n || n.length < 2) return null;
  var best = null, bestPrefix = 0, bestContain = false;
  RACES.forEach(function (r) {
    // Aliases (wave 10) are extra searchable spellings of the same race;
    // a hit on one suggests the race by its real display name and key.
    var cands = [];
    if (r.nameZh) cands.push({ t: r.nameZh, name: r.nameZh, q: r.nameZh });
    if (r.nameEn) cands.push({ t: r.nameEn, name: r.nameEn, q: r.nameEn });
    (r.aliases || []).forEach(function (al) { if (al) cands.push({ t: al, name: r.nameZh || r.nameEn, q: r.nameZh || r.nameEn }); });
    cands.forEach(function (c) {
      var t = normQ(c.t);
      var pre = 0;
      while (pre < Math.min(n.length, t.length) && n.charAt(pre) === t.charAt(pre)) pre++;
      var contain = t.indexOf(n) >= 0 || (t.length >= 3 && n.indexOf(t) >= 0);
      if ((contain && !bestContain) || (contain === bestContain && pre > bestPrefix)) {
        best = { name: c.name, q: c.q, key: r.sourceKey }; bestPrefix = pre; bestContain = contain;
      }
    });
  });
  // Suggest only when confident (wave 7, tightened after the first
  // pass still guessed): full containment either way, or a shared
  // prefix covering most of what the visitor typed. A bare 5-letter
  // prefix on a 16-letter query ("Standrd Chartered" -> a Taipei race
  // sharing only "stand") is a guess, not a suggestion. CJK queries
  // keep the lower bar: a 2+ character prefix on a 3+ character query.
  if (!best) return typoSuggest(q, n);
  if (bestContain) return best;
  if (/[a-z]/.test(n)) return (bestPrefix >= 4 && bestPrefix >= n.length * 0.6) ? best : typoSuggest(q, n);
  return (n.length >= 3 && bestPrefix >= 2) ? best : typoSuggest(q, n);
}
/* Wave B (19 Dec critique): one-edit typo suggestions. The prefix /
   containment rules above miss the commonest misspellings — a single
   dropped or swapped letter ("Tokio", "Kyto", "Londn", "台此馬拉松")
   shares too short a prefix to clear the bar, so a typo'd search
   dead-ended with no suggestion at all. This fallback scores the
   query against REAL catalogue names only, by edit distance: every
   significant Latin query word must sit within one edit (two for
   long words) of a word in the race's English name or aliases, with
   at least one genuine edit somewhere; a CJK query must sit within
   one edit (two for long queries) of a race's Chinese name with
   digits stripped. Anything looser stays unsuggested — a wrong
   guess is worse than none. */
function levDist(a, b, cap) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  var prev = [], cur = [], i, j, tmp;
  for (j = 0; j <= b.length; j++) prev[j] = j;
  for (i = 1; i <= a.length; i++) {
    cur[0] = i;
    var rowMin = cur[0];
    for (j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      if (cur[j] < rowMin) rowMin = cur[j];
    }
    if (rowMin > cap) return cap + 1;
    tmp = prev; prev = cur; cur = tmp;
  }
  return prev[b.length];
}
function typoSuggest(q, n) {
  var conceptLat = { marathon: 1, half: 1, ultra: 1, trail: 1, triathlon: 1 };
  var sigWords = foldAcc(String(q || '').toLowerCase()).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 3 && !conceptLat[w]; });
  if (sigWords.length) {
    var bestLat = null, bestLatScore = null;
    RACES.forEach(function (r) {
      var candWords = [];
      [r.nameEn].concat(r.aliases || []).forEach(function (t) {
        foldAcc(String(t || '').toLowerCase()).split(/[^a-z0-9]+/).forEach(function (w) { if (w.length >= 3) candWords.push(w); });
      });
      if (!candWords.length) return;
      var total = 0, edited = false;
      for (var i = 0; i < sigWords.length; i++) {
        var w = sigWords[i], cap = w.length >= 7 ? 2 : 1, dmin = Infinity;
        for (var j = 0; j < candWords.length; j++) { var d = levDist(w, candWords[j], cap); if (d < dmin) dmin = d; }
        if (dmin > cap) { total = Infinity; break; }
        total += dmin; if (dmin > 0) edited = true;
      }
      if (!edited || total > sigWords.length) return;
      // Tie-break: a typo of the race's LEAD name word beats the same
      // word buried later in another name ("Amsterdm" is Amsterdam
      // Marathon, not Challenge Almere-Amsterdam); then the shorter
      // name wins.
      var firstWord = foldAcc(String(r.nameEn || '').toLowerCase()).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 3; })[0] || '';
      var leadHit = firstWord && sigWords.some(function (w) { return levDist(w, firstWord, w.length >= 7 ? 2 : 1) <= (w.length >= 7 ? 2 : 1); }) ? 0 : 1;
      var score = [total, leadHit, String(r.nameEn || '').length];
      if (!bestLatScore || score[0] < bestLatScore[0] || (score[0] === bestLatScore[0] && (score[1] < bestLatScore[1] || (score[1] === bestLatScore[1] && score[2] < bestLatScore[2])))) {
        bestLatScore = score; bestLat = { name: r.nameEn || r.nameZh, q: r.nameEn || r.nameZh, key: r.sourceKey };
      }
    });
    if (bestLat) return bestLat;
  }
  if (/[^\\x00-\\x7F]/.test(n)) {
    var nq = n.replace(/[0-9]/g, '');
    if (nq.length >= 4) {
      var capC = nq.length >= 7 ? 2 : 1, bestC = null, bestCScore = Infinity;
      RACES.forEach(function (r) {
        var cands = [];
        if (r.nameZh) cands.push(r.nameZh);
        (r.aliases || []).forEach(function (al) { if (al && /[^\\x00-\\x7F]/.test(al)) cands.push(al); });
        cands.forEach(function (t) {
          var tn = normQ(t).replace(/[0-9]/g, '');
          if (tn.length < 4) return;
          var d = levDist(nq, tn, capC);
          if (d >= 1 && d <= capC && d < bestCScore) { bestCScore = d; bestC = { name: r.nameZh || r.nameEn, q: r.nameZh || r.nameEn, key: r.sourceKey }; }
        });
      });
      if (bestC) return bestC;
    }
  }
  return null;
}
function syncUrl() {
  if (!document.getElementById('grid')) return;
  try {
    var p = new URLSearchParams();
    var lg = new URLSearchParams(location.search).get('lang');
    if (lg) p.set('lang', lg);
    if (MODE === 'all') p.set('mode', 'all');
    if (F.sport) p.set('sport', F.sport);
    if (F.region) p.set('region', F.region);
    if (F.type) p.set('type', F.type);
    if (F.month) p.set('month', F.month);
    if (F.status) p.set('status', F.status);
    if (F.method) p.set('method', F.method);
    if (F.budget) p.set('budget', F.budget);
    if (F.sort && F.sort !== 'deadline') p.set('sort', F.sort);
    if (F.q) p.set('q', F.q);
    var dk = Object.keys(F.dist).filter(function (k) { return F.dist[k]; });
    if (dk.length) p.set('dist', dk.join(','));
    var qs = p.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
  } catch (e) {}
}
/* Status filters match the status a visitor actually sees on the card
   (entryPhase), never the raw stored status: the 報名中 filter returns
   only races whose entry is verifiably open right now, and a stored
   "open" that still lacks verification stays in the pending group with
   its 待核實 badge. Finished races carry their own 已完賽 badge and
   count in the closed bucket, so the three buckets always sum to the
   full catalogue total (wave 8, item E). */
function statusFilterMatch(r, st) {
  // Wave 8 (E): the three buckets must be exhaustive — every public
  // race in exactly one. Finished races used to match NO bucket (the
  // blanket return below), so the bucket counts summed to 282 against
  // a 286 total, with 4 finished races unaccounted for. A finished
  // race belongs to the closed bucket, whatever its stored phase says.
  if (raceFinished(r)) return st === 'closed';
  var p = entryPhase(r);
  if (st === 'open') return p === 'open' || p === 'ballot-open' || p === 'partial';
  if (st === 'closed') return p === 'closed';
  if (st === 'tbc') return p === 'upcoming' || p === 'unannounced' || p === 'unchecked';
  return true;
}
/* Wave B (19 Dec critique): result counts on the main filter chips.
   One counting rule, faceted: a chip's count is the number of races
   matching every OTHER active filter (search text and the
   hide-finished toggle included, via matchRace) plus that chip's own
   value — i.e. exactly the list its tap produces when it is the only
   change. The three status counts therefore always sum to the same
   total the 顯示 X / Y line reports, and no two numbers on the page
   can disagree. */
function filterFacetCounts() {
  var out = { status: {}, dist: {}, sport: {} };
  function countWith(mutate, extra) {
    var f2 = cloneF(F); mutate(f2);
    var n = 0;
    for (var i = 0; i < RACES.length; i++) if (matchRace(RACES[i], f2) && (!extra || extra(RACES[i]))) n++;
    return n;
  }
  ['', 'open', 'tbc', 'closed'].forEach(function (st) { out.status[st] = countWith(function (f) { f.status = st; }); });
  ['full', 'half', '10k', 'short', 'ultra'].forEach(function (dk) {
    out.dist[dk] = countWith(function (f) { f.dist = {}; }, function (r) { return (r._dist || []).indexOf(dk) >= 0; });
  });
  var sports = { '': 1 };
  RACES.forEach(function (r) { if (r.sport) sports[r.sport] = 1; });
  Object.keys(sports).forEach(function (sp) { out.sport[sp] = countWith(function (f) { f.sport = sp; }); });
  return out;
}
function paintChipCount(chip, n) {
  if (!chip || n === undefined) return;
  var sp = null;
  var kids = chip.childNodes || [];
  for (var i = 0; i < kids.length; i++) if (kids[i].className === 'fcn') { sp = kids[i]; break; }
  if (!sp) { sp = document.createElement('span'); sp.className = 'fcn'; chip.appendChild(sp); }
  sp.textContent = ' (' + n + ')';
}
function updateFilterCounts() {
  try {
    if (!document.getElementById('toolbar')) return;
    var fc = filterFacetCounts();
    var scs = document.querySelectorAll('#chips-status .chip');
    for (var i = 0; i < scs.length; i++) paintChipCount(scs[i], fc.status[scs[i].getAttribute('data-status') || '']);
    var dcs = document.querySelectorAll('#chips-dist .chip');
    for (var j = 0; j < dcs.length; j++) paintChipCount(dcs[j], fc.dist[dcs[j].getAttribute('data-dist')]);
    var pcs = document.querySelectorAll('#chips .chip');
    for (var k = 0; k < pcs.length; k++) paintChipCount(pcs[k], fc.sport[pcs[k].getAttribute('data-sport') || '']);
  } catch (e) {}
}
function matchRace(r, f) {
  if (f.sport && r.sport !== f.sport) return false;
  if (f.leisure && !isLeisure(r)) return false;
  if (f.region && r.region !== f.region) return false;
  if (f.type && r.raceType !== f.type) return false;
  if (f.month && (!r.startDate || r.startDate.slice(0, 7) !== f.month)) return false;
  if (f.status) { if (!statusFilterMatch(r, f.status)) return false; }
  // Default visibility is by RACE DATE, not entry status: a race whose
  // day has passed drops out of the default view, while an
  // entry-closed-but-upcoming race (e.g. SCHKM) stays visible with its
  // status badge.
  // Wave 14: the hide-finished rule used to be an else-if — it only
  // applied when NO status filter was set, so with a status filter on,
  // finished races leaked back in (they match the closed bucket via
  // statusFilterMatch) and the status buckets summed to the full
  // catalogue while the hide-finished view showed fewer. The rule now
  // applies whenever the toggle is on, so every count on the page —
  // bucket views and the 顯示 X / Y total — derives from the same
  // effective-phase + finished rule.
  if (f.hidePast && raceFinished(r)) return false;
  // The ballot filter keys off the verified entry type — the same
  // field that drives the 抽籤中 badge — so a race can never appear
  // under 抽籤 while wearing an 接受報名 badge.
  if (f.method === 'lottery') { if (r.entryType !== 'ballot') return false; }
  else if (f.method && r._method !== f.method) return false;
  // Budget (wave D, 19 Dec critique): the cap compares against the
  // same derived HK$ fee the completeness gate and the fee sort use
  // (feeHkdOf — structured fee headline, else the published fee
  // note). A race whose fee is not published cannot be claimed to
  // sit inside a budget, so it drops out while a cap is set.
  if (f.budget) { var fh = feeHkdOf(r); if (fh === null || fh > f.budget) return false; }
  if (f.relay && !/接力|relay/i.test((r.eventsNote || '') + ' ' + (r.eventsNoteEn || '') + ' ' + (r.nameZh || '') + ' ' + (r.nameEn || ''))) return false;
  if (f.q && !fuzzyRace(r, f.q)) return false;
  var dsel = Object.keys(f.dist).filter(function (k) { return f.dist[k]; });
  if (dsel.length && !r._dist.some(function (bk) { return f.dist[bk]; })) return false;
  return true;
}
/* 精選 balance (wave 7): the curated set is small and HKAAA's athletics
   series can fill most of it, which reads as a trials calendar rather
   than featured races. At most 2 athletics/track races lead the curated
   default; the rest stay in the list, behind everything else. The
   deadline order itself is untouched, so the visible order still
   matches the 最快截止 label for the races that lead. */
function curatedBalance(list) {
  var ath = 0, lead = [], rest = [];
  list.forEach(function (r) {
    if ((r.sport === 'athletics' || r.raceType === 'track') && ++ath > 2) rest.push(r);
    else lead.push(r);
  });
  return lead.concat(rest);
}
/* Package priority inside the curated list (18 Dec): races with a
   live package lead, the existing order preserved inside each group.
   Since wave 20 the curated set admits gate-passing package races
   (isPkgFeatured), so this rule bites here too, not only on the home
   overseas module and the match/chat order. */
function pkgFirst(list) {
  var lead = [], rest = [];
  list.forEach(function (r) { (hasLivePackage(r) ? lead : rest).push(r); });
  return lead.concat(rest);
}
/* Wave D (19 Dec critique): urgency outranks the package lead inside
   the 精選 order. pkgFirst is Lau's standing rule for the featured
   set, but it buried a race closing TODAY (TCAA, 19 Dec) behind five
   package races closing months later — under a sort control labelled
   最快截止， the visible order contradicted the label, the exact
   failure wave 8 (F) fixed for the old road-first tier. A race in
   the actionable group whose real closing date falls within 7 days
   now leads the set in deadline order; the package lead applies to
   everything behind that urgent block, unchanged. */
function urgentLead(list) {
  var urg = [], rest = [];
  list.forEach(function (r) {
    var k = dlKeyOf(r);
    var d = (dlGroup(r) === 0 && k && k !== '9999-99') ? daysToDate(k) : null;
    if (d !== null && d >= 0 && d <= 7) urg.push(r); else rest.push(r);
  });
  if (!urg.length) return list;
  urg.sort(function (a, b) {
    var ka = dlSortKey(a), kb = dlSortKey(b);
    if (ka !== kb) return ka < kb ? -1 : 1;
    return String(a.startDate || '9999').localeCompare(String(b.startDate || '9999'));
  });
  return urg.concat(rest);
}
function featuredOrder(list) { return urgentLead(pkgFirst(curatedBalance(list))); }
function nameHitQ(r, q) {
  // Wave 18: order-free like fuzzyRace — every name token must hit
  // the name/alias fields; concept tokens are not name hits.
  var pq = parseQuery(q);
  if (!pq.nameToks.length) return false;
  var fields = [(r.nameZh || '') + ' ' + (r.nameEn || ''), (r.aliases || []).join(' ')];
  for (var j = 0; j < pq.nameToks.length; j++) if (!nameTokenHit(r, pq.nameToks[j], fields)) return false;
  return true;
}
function filtered() {
  var list = RACES.filter(function (r) { return matchRace(r, F); });
  if (MODE === 'curated' && !filtersActive()) return sortRaces(list.filter(isFeatured));
  // Wave 14 local priority: on a .hk service, when a search matches
  // races by NAME, a Hong Kong race outranks overseas namesakes —
  // 「渣打馬拉松」 matched both the Hong Kong and Taipei Standard
  // Chartered races and listed Taipei first. Name/alias hits lead,
  // Hong Kong first among them; the chosen sort then orders inside
  // each group (stable partition, groups preserved).
  if (F.q) {
    var grp = new Map();
    list.forEach(function (r) {
      grp.set(r, !nameHitQ(r, F.q) ? 2 : (r.region === 'hong_kong' ? 0 : 1));
    });
    var sorted = sortRaces(list);
    // Array.prototype.sort is stable (ES2019+): sorting the
    // sortRaces output by group alone keeps the chosen sort's order
    // inside each group while the groups themselves lead in
    // name-hit / Hong Kong order.
    sorted.sort(function (a, b) { return grp.get(a) - grp.get(b); });
    return sorted;
  }
  return sortRaces(list);
}
/* The three sort tabs state their trade-off in their labels: earliest
   deadline first (the default — missing a deadline is the costliest
   error), earliest race day, or lowest stated fee. Sorting never
   changes which races are shown, only their order. Within the deadline
   order, actionability outranks the raw date: races that can still be
   entered lead (nearest deadline first), then races about to open,
   then the rest, and entry-closed races go last — a past deadline is
   not "earliest" in any sense a runner can act on. Finished races are
   last in every mode. */
function dlKeyOf(r) { return r.entryDeadline || (r.entryType === 'ballot' ? r.ballotCloseDate : null) || '9999-99'; }
function dlGroup(r) {
  var p = entryPhase(r);
  if (p === 'open' || p === 'ballot-open' || p === 'partial') return 0;
  if (p === 'upcoming') return 1;
  if (p === 'closed') return 3;
  return 2;
}
function dlSortKey(r) {
  var g = dlGroup(r);
  if (g === 1) return entryOpenDateOf(r) || dlKeyOf(r);
  if (g === 3) return r.startDate || '9999';
  // Wave 14: a race with NO verified deadline must sort LAST inside
  // its group, never interleaved among real deadlines by its race
  // date — the old startDate fallback put deadline-less races in the
  // middle of the 最早截止 order, where they read as if their race
  // day were a deadline.
  return dlKeyOf(r);
}
function sortRaces(list) {
  var mode = F.sort || 'deadline';
  var arr = list.slice();
  function fin(r) { return raceFinished(r) ? 1 : 0; }
  if (mode === 'date') arr.sort(function (a, b) { var f = fin(a) - fin(b); if (f) return f; return String(a.startDate || '9999').localeCompare(String(b.startDate || '9999')); });
  // Wave D (19 Dec critique): the fee order also keeps entry-closed
  // races last (after finished, before the fee comparison) — a
  // closed HK$20 race headlined 費用最低 although no one can enter
  // it at any price, the same defect class the deadline order's
  // actionability groups already guard against. Unknown fees stay
  // last inside each band, as before.
  else if (mode === 'fee') arr.sort(function (a, b) { var f = fin(a) - fin(b); if (f) return f; var ca = entryPhase(a) === 'closed' ? 1 : 0, cb = entryPhase(b) === 'closed' ? 1 : 0; if (ca !== cb) return ca - cb; var fa = feeHkdOf(a), fb = feeHkdOf(b); if (fa === null && fb === null) return 0; if (fa === null) return 1; if (fb === null) return -1; return fa - fb; });
  else arr.sort(function (a, b) {
    var f = fin(a) - fin(b); if (f) return f;
    var g = dlGroup(a) - dlGroup(b); if (g) return g;
    var ka = dlSortKey(a), kb = dlSortKey(b);
    if (ka !== kb) return ka < kb ? -1 : 1;
    var ia = closingInstantMs(a), ib = closingInstantMs(b);
    if (ia !== null && ib !== null && ia !== ib) return ia - ib;
    return String(a.startDate || '9999').localeCompare(String(b.startDate || '9999'));
  });
  return arr;
}
/* Editorial picks (home hub, /my empty state): the curated set in the
   same actionability order as the deadline sort, so closed races never
   headline the picks. */
function curatedList() {
  return featuredOrder(RACES.filter(isFeatured).sort(function (a, b) {
    var f = (raceFinished(a) ? 1 : 0) - (raceFinished(b) ? 1 : 0); if (f) return f;
    // Wave 8 (F): true deadline order — the same dlGroup/dlSortKey
    // order the /races 最快截止 sort promises. The old road-first tier
    // let a later-deadline road race headline over an earlier-deadline
    // trail race, so the featured order contradicted the label.
    var g = dlGroup(a) - dlGroup(b); if (g) return g;
    var ka = dlSortKey(a), kb = dlSortKey(b);
    if (ka !== kb) return ka < kb ? -1 : 1;
    return String(a.startDate || '9999').localeCompare(String(b.startDate || '9999'));
  }));
}
function filtersActive() {
  var dsel = Object.keys(F.dist).some(function (k) { return F.dist[k]; });
  return !!(F.sport || F.leisure || F.region || F.type || F.month || F.status || F.method || F.q || F.relay || F.budget || dsel || !F.hidePast);
}
function activeGroupCount() {
  var n = 0;
  if (F.sport) n++;
  if (Object.keys(F.dist).some(function (k) { return F.dist[k]; })) n++;
  if (F.status || !F.hidePast) n++;
  if (F.region) n++;
  if (F.type) n++;
  if (F.month) n++;
  if (F.method) n++;
  if (F.budget) n++;
  if (F.leisure) n++;
  if (F.q) n++;
  if (F.relay) n++;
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
/* Filter panel open/close. The panel stays as the visitor left it —
   it never folds itself away mid-browse — and the choice is remembered
   for the rest of the session. */
function setToolbarOpen(open) {
  var tb = document.getElementById('toolbar');
  if (!tb) return;
  tb.classList.toggle('open', open);
  document.getElementById('tb-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
  document.getElementById('tb-toggle-label').textContent = open ? '收起' : '展開';
  document.getElementById('tb-chev').textContent = open ? '▴' : '▾';
  try { sessionStorage.setItem('allez-tb-open', open ? '1' : '0'); } catch (e) {}
  updateBadge();
}
function setView(mode) {
  if (!document.getElementById('grid')) return;
  document.getElementById('grid').classList.toggle('compact', mode === 'compact');
  document.getElementById('view-card').classList.toggle('on', mode !== 'compact');
  document.getElementById('view-compact').classList.toggle('on', mode === 'compact');
  paintPressed();
  try { localStorage.setItem('allez-view', mode); } catch (e) {}
}
var gridRendered = 0, pendingRaceScroll = null;
function saveRacesPos(updateShown) {
  try {
    var cur = {};
    try { cur = JSON.parse(sessionStorage.getItem('allez-races-pos') || '{}') || {}; } catch (e) {}
    sessionStorage.setItem('allez-races-pos', JSON.stringify({ search: location.search, shown: updateShown === false ? (cur.shown || 0) : shown, y: window.scrollY || 0 }));
  } catch (e) {}
}
/* Zero results must not be a dead end: compute which single filter,
   relaxed on its own, yields races, and offer exactly that one tap. */
var RELAX_DIMS = [
  { k: 'status', zh: '報名狀態', en: 'entry status', on: function (f) { return !!f.status; }, off: function (f) { f.status = ''; } },
  { k: 'dist', zh: '距離', en: 'distance', on: function (f) { return Object.keys(f.dist).some(function (k) { return f.dist[k]; }); }, off: function (f) { f.dist = {}; } },
  { k: 'region', zh: '地區', en: 'region', on: function (f) { return !!f.region; }, off: function (f) { f.region = ''; } },
  { k: 'type', zh: '類型', en: 'type', on: function (f) { return !!f.type; }, off: function (f) { f.type = ''; } },
  { k: 'month', zh: '月份', en: 'month', on: function (f) { return !!f.month; }, off: function (f) { f.month = ''; } },
  { k: 'method', zh: '報名方式', en: 'entry method', on: function (f) { return !!f.method; }, off: function (f) { f.method = ''; } },
  { k: 'budget', zh: '預算', en: 'budget', on: function (f) { return !!f.budget; }, off: function (f) { f.budget = 0; } },
  { k: 'sport', zh: '運動', en: 'sport', on: function (f) { return !!f.sport; }, off: function (f) { f.sport = ''; } },
  { k: 'q', zh: '搜尋字眼', en: 'search text', on: function (f) { return !!f.q; }, off: function (f) { f.q = ''; } },
  { k: 'leisure', zh: '只看休閒跑', en: 'leisure-only filter', on: function (f) { return !!f.leisure; }, off: function (f) { f.leisure = false; } },
  { k: 'relay', zh: '接力', en: 'relay filter', on: function (f) { return !!f.relay; }, off: function (f) { f.relay = false; } },
  { k: 'hidePast', zh: '隱藏已完結賽事', en: 'finished races hidden', on: function (f) { return !!f.hidePast; }, off: function (f) { f.hidePast = false; } }
];
function cloneF(f) { var o = {}; for (var k in f) o[k] = (k === 'dist') ? Object.assign({}, f.dist) : f[k]; return o; }
function bestRelaxation() {
  var best = null;
  RELAX_DIMS.forEach(function (d) {
    if (!d.on(F)) return;
    var f2 = cloneF(F); d.off(f2);
    var n = 0;
    for (var i = 0; i < RACES.length; i++) if (matchRace(RACES[i], f2)) n++;
    if (n > 0 && (!best || n > best.n)) best = { dim: d, n: n };
  });
  return best;
}
function applyRelaxation(dimKey) {
  var d = null;
  RELAX_DIMS.forEach(function (x) { if (x.k === dimKey) d = x; });
  if (!d) return;
  d.off(F);
  if (dimKey === 'status') { var scs = document.querySelectorAll('#chips-status .chip'); for (var i = 0; i < scs.length; i++) scs[i].classList.toggle('on', scs[i].getAttribute('data-status') === ''); }
  if (dimKey === 'dist') { var dcs = document.querySelectorAll('#chips-dist .chip'); for (var j = 0; j < dcs.length; j++) dcs[j].classList.remove('on'); }
  if (dimKey === 'region') { var e1 = document.getElementById('f-region'); if (e1) e1.value = ''; }
  if (dimKey === 'type') { var e2 = document.getElementById('f-type'); if (e2) e2.value = ''; }
  if (dimKey === 'month') { var e3 = document.getElementById('f-month'); if (e3) e3.value = ''; }
  if (dimKey === 'method') { var e4 = document.getElementById('f-method'); if (e4) e4.value = ''; }
  if (dimKey === 'budget') { var bcs = document.querySelectorAll('#chips-budget .chip'); for (var bi = 0; bi < bcs.length; bi++) bcs[bi].classList.toggle('on', bcs[bi].getAttribute('data-budget') === ''); }
  if (dimKey === 'sport') { var cs = document.querySelectorAll('#chips .chip'); for (var m = 0; m < cs.length; m++) cs[m].classList.toggle('on', cs[m].getAttribute('data-sport') === ''); }
  if (dimKey === 'q') { var se = document.getElementById('f-search'); if (se) se.value = ''; }
  if (dimKey === 'leisure') { var tg = document.getElementById('tg-leisure'); if (tg) tg.classList.remove('on'); }
  if (dimKey === 'relay') { var rq = document.querySelector('[data-quick="relay"]'); if (rq) rq.classList.remove('on'); }
  if (dimKey === 'hidePast') { var tg2 = document.getElementById('tg-hideclosed'); if (tg2) tg2.classList.remove('on'); }
  applyFilter(true);
}
function render(reset, appendMore) {
  if (!document.getElementById('grid')) return;
  var list = filtered();
  if (reset) {
    shown = PAGE;
    gridRendered = 0;
    // Returning from a race detail page: restore the depth and scroll
    // position the visitor left at, when the filter URL still matches.
    try {
      var rp = JSON.parse(sessionStorage.getItem('allez-races-pos') || 'null');
      if (rp && rp.search === location.search) {
        if (rp.shown > shown) shown = Math.min(list.length, rp.shown);
        if (rp.y) pendingRaceScroll = rp.y;
      }
    } catch (e) {}
  }
  shown = Math.min(list.length, shown);
  var gridEl = document.getElementById('grid');
  if (appendMore && gridRendered > 0 && gridRendered < shown) {
    gridEl.insertAdjacentHTML('beforeend', list.slice(gridRendered, shown).map(cardSlim).join(''));
  } else if (!(appendMore && gridRendered === shown)) {
    gridEl.innerHTML = list.slice(0, shown).map(cardSlim).join('');
  }
  gridRendered = shown;
  var geEl = document.getElementById('grid-empty');
  geEl.style.display = list.length ? 'none' : 'block';
  if (!list.length) {
    var sug = F.q ? suggestRace(F.q) : null;
    geEl.innerHTML = sug
      ? (EN ? 'No races found for &ldquo;' + esc(F.q) + '&rdquo;. Did you mean: <a href="/race/' + esc(sug.key || '') + '" id="ge-sug" style="color:var(--accent);font-weight:700">' + esc(sug.name) + '</a>?' : '找不到「' + esc(F.q) + '」的賽事。你係咪想搵：<a href="/race/' + esc(sug.key || '') + '" id="ge-sug" style="color:var(--accent);font-weight:700">' + esc(sug.name) + '</a>？')
      : (EN ? 'No races match. Try loosening the filters or clearing them.' : '沒有符合的賽事，試試放寬條件或清除篩選。');
    var sgEl = document.getElementById('ge-sug');
    if (sgEl) sgEl.addEventListener('click', function (ev) { ev.preventDefault(); var se = document.getElementById('f-search'); if (se) se.value = sug.q; F.q = sug.q; var sr = null; for (var i = 0; i < RACES.length; i++) { if (RACES[i].nameZh === sug.name || RACES[i].nameEn === sug.name) { sr = RACES[i]; break; } } if (sr && raceFinished(sr) && F.hidePast) { F.hidePast = false; var tg = document.getElementById('tg-hideclosed'); if (tg) tg.classList.remove('on'); } applyFilter(false); });
    // Wave 7: no email capture on a zero-result search — the visitor
    // just failed to find something; asking for an email here reads as
    // a trap. The suggestion and the one-tap relaxation stay.
    var relax = bestRelaxation();
    if (relax) {
      geEl.innerHTML += '<div style="margin-top:12px">' + (EN ? 'Loosening just the ' + relax.dim.en + ' gives ' + relax.n + (relax.n === 1 ? ' race' : ' races') + '.' : '只放寬「' + relax.dim.zh + '」一項，可找到 ' + relax.n + ' 場。')
        + '<button type="button" class="btn btn-line" id="ge-relax" style="margin-left:8px">' + (EN ? 'Loosen it' : '放寬這一項') + '</button></div>';
      var geRelaxBtn = document.getElementById('ge-relax');
      if (geRelaxBtn) geRelaxBtn.addEventListener('click', function () { applyRelaxation(relax.dim.k); });
    }
  }
  paintPressed();
  if (typeof allezLangPass === 'function') allezLangPass();
  syncUrl();
  // Wave 14: the denominator is the visible universe under the same
  // hide-finished rule the list itself obeys — with finished races
  // hidden, "顯示 X / 286" beside status buckets summing to 282 was
  // the contradiction the audit flagged. Same rule, same number.
  var finN = RACES.filter(function (r) { return raceFinished(r); }).length;
  var universeN = F.hidePast ? RACES.length - finN : RACES.length;
  // Wave 18: one counting rule everywhere — the displayed total is
  // the sum of the displayed buckets, and any exclusion is NAMED in
  // the same line. The audit watched the total silently become 282
  // (the hide-finished universe) while the catalogue is 286; now the
  // line itself states the full catalogue and the hidden finished
  // count, so 282 can never be mistaken for the catalogue size.
  document.getElementById('tb-count').textContent = EN
    ? 'Showing ' + list.length + ' / ' + universeN + ' races'
      + ((F.hidePast && finN) ? ' (full catalogue ' + RACES.length + ' · ' + finN + ' finished hidden)' : '')
    : '顯示 ' + list.length + ' / ' + universeN + ' 場'
      + ((F.hidePast && finN) ? '（全目錄 ' + RACES.length + ' 場・已完賽 ' + finN + ' 場已隱藏）' : '');
  document.getElementById('tb-clear').style.display = filtersActive() ? 'block' : 'none';
  updateFilterCounts();
  updateBadge();
  document.getElementById('more-btn').style.display = shown < list.length ? '' : 'none';
  bindCardButtons();
  saveRacesPos(true);
  if (pendingRaceScroll !== null) { var py = pendingRaceScroll; pendingRaceScroll = null; setTimeout(function () { window.scrollTo(0, py); }, 60); }
}
function scrollToList() { var tb = document.getElementById('toolbar'); if (tb) tb.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function setModeUI(m) {
  MODE = m;
  document.getElementById('mode-curated').classList.toggle('on', m === 'curated');
  document.getElementById('mode-all').classList.toggle('on', m === 'all');
  // Wave D (19 Dec critique): the curated set has admitted complete
  // overseas package races since wave 20, so the old 香港精選 title
  // claimed a Hong Kong-only list the set no longer is (its first
  // five entries were overseas). The title now names the set as it
  // is, and the sub line states the actual gate — the criteria were
  // previously invisible to readers.
  document.getElementById('races-title').textContent = m === 'curated' ? '今季精選' : '賽事';
  document.getElementById('races-sub').textContent = m === 'curated'
    ? '精選準則：資料齊全（費用、截止日期、地點、報名方法）而且仍可報名；香港賽事須獲認可，有套票的海外賽事亦入選。'
    : '全部賽事 — 最新消息以官方公布為準。';
}
function applyFilter(scroll) { track('use_filters'); if (MODE === 'curated' && filtersActive()) setModeUI('all'); render(true); }

function fmtCmtDate(ts) { var d = new Date(ts); if (isNaN(d)) return ''; return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
function starsStr(n) { var s = ''; for (var i = 1; i <= 5; i++) s += i <= n ? '★' : '☆'; return s; }
function starBtns(key) { var s = ''; for (var i = 1; i <= 5; i++) s += '<button type="button" data-star="' + i + '" data-starkey="' + key + '" aria-label="' + i + ' 星">★</button>'; return s; }
function subLine(c) {
  if (!c.subs) return '';
  var L = { course: '場地', water: '補給', bags: '配套', transport: '交通' };
  var parts = [];
  ['course', 'water', 'bags', 'transport'].forEach(function (f) { if (c.subs[f]) parts.push(L[f] + ' ' + c.subs[f] + '★'); });
  return parts.length ? '<div class="cmt-subs">' + parts.join(' · ') + '</div>' : '';
}
function cmtMetaHtml(c, withReply, key) {
  return '<div class="meta"><span class="nm">' + esc(c.name) + '</span>'
    + (c.verified ? '<span class="vmark">✓ 已核實參賽</span>' : '')
    + (c.tag ? '<span class="tag">' + esc(c.tag) + '</span>' : '')
    + (c.band ? '<span class="band">' + esc(c.band) + '</span>' : '')
    + (c.seg ? '<span class="band">最甘：' + esc(c.seg) + '</span>' : '')
    + (c.rating ? '<span class="stars">' + starsStr(c.rating) + '</span>' : '')
    + '<span>' + fmtCmtDate(c.ts) + '</span>'
    + '<button type="button" class="usefulbtn" data-useful="' + esc(c.id) + '">推' + (c.useful ? ' · ' + c.useful : '') + '</button>'
    + '<button type="button" class="reportbtn" data-report="' + esc(c.id) + '">' + (EN ? 'Report' : '舉報') + '</button>'
    + (withReply ? '<button type="button" class="replybtn" data-reply="' + esc(c.id) + '" data-replykey="' + esc(key) + '">回覆</button>' : '')
    + '</div>';
}
function cmtHtml(c, key, canPost) {
  var reps = (c.replies || []).map(function (r) {
    return '<div class="cmt">' + cmtMetaHtml(r, false, key) + '<div class="tx">' + esc(r.text) + '</div></div>';
  }).join('');
  // Replies are posts too: under the participant-only gate the reply
  // button and box render only for members who may post on this race.
  var replyBox = canPost
    ? '<div class="cmtreplybox" id="replybox-' + esc(c.id) + '"><textarea id="replytext-' + esc(c.id) + '" maxlength="300" placeholder="回覆一句就得"></textarea>'
    + '<div class="rowin"><input id="replyname-' + esc(c.id) + '" maxlength="30" placeholder="你的名字（不填則顯示「參加者」）"><button class="btn btn-red" data-replypost="' + esc(c.id) + '" data-replykey="' + esc(key) + '">回覆</button><span class="cmt-msg" id="replymsg-' + esc(c.id) + '"></span></div></div>'
    : '';
  return '<div class="cmt">' + cmtMetaHtml(c, !!canPost, key) + '<div class="tx">' + esc(c.text) + '</div>' + subLine(c)
    + (reps ? '<div class="cmt-replies">' + reps + '</div>' : '')
    + replyBox
    + '</div>';
}
function usefulVotedSet() { try { return JSON.parse(localStorage.getItem('allez-useful') || '[]'); } catch (e) { return []; } }
function bindUseful(list) {
  var voted = usefulVotedSet();
  var bs = list.querySelectorAll('[data-useful]');
  for (var i = 0; i < bs.length; i++) {
    (function (btn) {
      var id = btn.getAttribute('data-useful');
      if (voted.indexOf(id) >= 0) { btn.className = 'usefulbtn on'; btn.disabled = true; }
      btn.onclick = function () {
        btn.disabled = true; btn.className = 'usefulbtn on';
        post('/api/comments/useful', { id: id }).then(function (d) {
          if (d && typeof d.useful === 'number') btn.textContent = '推' + (d.useful ? ' · ' + d.useful : '');
          try { var v = usefulVotedSet(); if (v.indexOf(id) < 0) v.push(id); localStorage.setItem('allez-useful', JSON.stringify(v.slice(-500))); } catch (e) {}
        }).catch(function () {});
      };
    })(bs[i]);
  }
}
/* Wave 14 accessibility: every toggle-style control (filter chips,
   view toggles, countdown filters, beginner questionnaire chips)
   exposes its state to assistive tech as aria-pressed, synced from
   the visual "on" class after each render — one helper, no per-site
   bookkeeping to drift. The visual cue itself is weight + underline
   + ring (CSS), not colour alone. */
function paintPressed() {
  try {
    document.querySelectorAll('.chip, .toggle, .vbtn, [data-bqv]').forEach(function (b) {
      if (b.tagName === 'A') return;
      b.setAttribute('aria-pressed', b.classList.contains('on') ? 'true' : 'false');
    });
  } catch (e) {}
}
/* Wave 14: comment reporting. The 舉報 button works signed in or
   not; the report is stored server-side (comment id + timestamp)
   and nothing about the comment's public display changes. One
   report per browser per comment (localStorage), mirroring the
   useful vote; the server dedupes per client as well. */
function reportedSet() { try { return JSON.parse(localStorage.getItem('allez-reported') || '[]'); } catch (e) { return []; } }
function bindReports(list) {
  var done = reportedSet();
  var bs = list.querySelectorAll('[data-report]');
  for (var i = 0; i < bs.length; i++) {
    (function (btn) {
      var id = btn.getAttribute('data-report');
      if (done.indexOf(id) >= 0) { btn.disabled = true; btn.textContent = EN ? 'Reported' : '已舉報'; }
      btn.onclick = function () {
        btn.disabled = true;
        post('/api/comments/report', { id: id }).then(function (d) {
          btn.textContent = (d && d.error) ? (EN ? 'Report' : '舉報') : (EN ? 'Reported' : '已舉報');
          if (d && d.error) { btn.disabled = false; return; }
          try { var v = reportedSet(); if (v.indexOf(id) < 0) v.push(id); localStorage.setItem('allez-reported', JSON.stringify(v.slice(-500))); } catch (e) {}
        }).catch(function () { btn.disabled = false; });
      };
    })(bs[i]);
  }
}
var CMT_DATA = {};
function cmtSortMode() { try { return localStorage.getItem('allez-cmtsort') === 'top' ? 'top' : 'new'; } catch (e) { return 'new'; } }
function renderComments(key) {
  var list = document.getElementById('cmtlist-' + key);
  var d = CMT_DATA[key];
  if (!list || !d) return;
  var canPost = key === 'hakone-2027' || !!(d.elig && d.elig.canPost);
  if (!d.comments || !d.comments.length) { list.innerHTML = '<div class="cmt-empty">' + (key === 'hakone-2027' ? '尚無人留言 — 支持哪一隊？留第一句。' : '尚無參賽後感。') + '</div>'; applyCmtGate(key); applyCmtVisibility(key); return; }
  var avgHtml = (d.ratingCount && d.ratingAvg) ? '<div class="cmt-avg">參加者評分 <span class="stars">' + starsStr(Math.round(d.ratingAvg)) + '</span> ' + Number(d.ratingAvg).toFixed(1) + ' / 5（' + d.ratingCount + ' 個評分）</div>' : '';
  var aggHtml = '';
  if (d.subAvg) {
    var L2 = { course: '場地', water: '補給', bags: '配套', transport: '交通' };
    var parts = [];
    ['course', 'water', 'bags', 'transport'].forEach(function (f) { var s = d.subAvg[f]; if (s && s.count >= 3) parts.push(L2[f] + ' ' + Number(s.avg).toFixed(1) + '（' + s.count + ' 人評）'); });
    if (parts.length) aggHtml = '<div class="aggbox"><strong>分項評分總覽</strong>：' + parts.join(' · ') + '</div>';
  }
  /* Summary header (overall + sub-ratings + count + positive/
     negative bar) — only at >=3 ratings, the same threshold the
     per-field averages already use; below it nothing changes. */
  var sumHtml = '';
  if (d.ratingCount >= 3 && d.ratingAvg) {
    var f1 = function (v) { return Number(v).toFixed(1); };
    var subDefs = [['course', EN ? 'Venue' : '場地'], ['water', EN ? 'Aid stations' : '補給'], ['bags', EN ? 'Facilities' : '配套'], ['transport', EN ? 'Transport' : '交通']];
    var subRows = '';
    if (d.subAvg) subDefs.forEach(function (sd) { var s = d.subAvg[sd[0]]; if (s && s.count >= 3) subRows += '<div class="rv-sub"><span class="k">' + sd[1] + '</span><span class="rv-track"><span class="rv-fill" style="display:block;width:' + Math.round(s.avg / 5 * 100) + '%"></span></span><span>' + f1(s.avg) + '</span></div>'; });
    var pos = 0, mid = 0, neg = 0, rated = 0;
    d.comments.forEach(function (c) { if (c.rating) { rated++; if (c.rating >= 4) pos++; else if (c.rating <= 2) neg++; else mid++; } });
    var posP = rated ? Math.round(pos / rated * 100) : 0, negP = rated ? Math.round(neg / rated * 100) : 0, midP = Math.max(0, 100 - posP - negP);
    sumHtml = '<div class="rv-sum"><div class="rv-sum-top"><span class="rv-avg">' + f1(d.ratingAvg) + '</span><span style="color:var(--accent);font-size:17px">' + starsStr(Math.round(d.ratingAvg)) + '</span><span class="rv-count">' + d.ratingCount + (EN ? ' ratings' : ' 個評分') + '</span></div>'
      + subRows
      + '<div class="rv-bar"><span class="pos" style="width:' + posP + '%"></span><span class="mid" style="width:' + midP + '%"></span><span class="neg" style="width:' + negP + '%"></span></div>'
      + '<div class="rv-bar-cap">' + (EN ? 'Positive ' + posP + '% · Mixed ' + midP + '% · Negative ' + negP + '%' : '正面 ' + posP + '% · 中立 ' + midP + '% · 負面 ' + negP + '%') + '</div></div>';
    avgHtml = ''; aggHtml = '';
  }
  /* "Toughest part" distribution — shown once >=3 comments carry a
     segment tag; independent of the ratings summary above. */
  var segHtml = '';
  if (d.segDist && d.segTotal >= 3) {
    var segOrder = ['頭段', '中段', '尾段', '補給', '天氣', '其他'];
    var segParts = segOrder.filter(function (s) { return d.segDist[s]; }).map(function (s) { return s + ' ' + d.segDist[s] + (EN ? '' : ' 人'); });
    if (segParts.length) segHtml = '<div class="aggbox"><strong>' + (EN ? 'Toughest part' : '邊段最甘') + '</strong>' + (EN ? ': ' : '：') + segParts.join(' · ') + '</div>';
  }
  var mode = cmtSortMode();
  var sortHtml = '<div class="cmtsort"><button type="button" data-cmtsort="top" data-sortkey="' + esc(key) + '"' + (mode === 'top' ? ' class="on"' : '') + '>熱門</button><button type="button" data-cmtsort="new" data-sortkey="' + esc(key) + '"' + (mode === 'new' ? ' class="on"' : '') + '>最新</button></div>';
  var items = d.comments.slice();
  if (mode === 'top') items.sort(function (a, b) { return ((b.useful || 0) - (a.useful || 0)) || (b.ts - a.ts); });
  else items.sort(function (a, b) { return b.ts - a.ts; });
  list.innerHTML = sumHtml + avgHtml + aggHtml + segHtml + sortHtml + items.map(function (c) { return cmtHtml(c, key, canPost); }).join('');
  bindUseful(list);
  bindReports(list);
  bindCommentActions(list, key);
  applyCmtGate(key); applyCmtVisibility(key);
}
function bindCommentActions(list, key) {
  var sbs = list.querySelectorAll('[data-cmtsort]');
  for (var i = 0; i < sbs.length; i++) sbs[i].onclick = function () {
    try { localStorage.setItem('allez-cmtsort', this.getAttribute('data-cmtsort')); } catch (e) {}
    renderComments(this.getAttribute('data-sortkey'));
  };
  var rbs = list.querySelectorAll('[data-reply]');
  for (var j = 0; j < rbs.length; j++) rbs[j].onclick = function () {
    var box = document.getElementById('replybox-' + this.getAttribute('data-reply'));
    if (!box) return;
    var open = box.className === 'cmtreplybox open';
    box.className = open ? 'cmtreplybox' : 'cmtreplybox open';
    if (!open) {
      var nm = document.getElementById('replyname-' + this.getAttribute('data-reply'));
      try { var sv = localStorage.getItem('allez-cmtname') || ''; if (nm && sv && !nm.value) nm.value = sv; } catch (e) {}
      var ta = document.getElementById('replytext-' + this.getAttribute('data-reply'));
      if (ta) try { ta.focus(); } catch (e) {}
    }
  };
  var pbs = list.querySelectorAll('[data-replypost]');
  for (var k = 0; k < pbs.length; k++) pbs[k].onclick = function () {
    var pid = this.getAttribute('data-replypost');
    var rkey = this.getAttribute('data-replykey');
    var ta2 = document.getElementById('replytext-' + pid);
    var nm2 = document.getElementById('replyname-' + pid);
    var msg = document.getElementById('replymsg-' + pid);
    var btn = this;
    var text = ta2 ? ta2.value : '';
    if (!text.trim()) { msg.textContent = '請先寫下一句。'; return; }
    var name = nm2 ? nm2.value : '';
    btn.disabled = true; msg.textContent = '刊登中…';
    post('/api/comments', { raceId: rkey, name: name, text: text, parentId: pid }).then(function (d) {
      btn.disabled = false;
      if (d.error) { msg.textContent = d.error; return; }
      try { if (name && name.trim()) localStorage.setItem('allez-cmtname', name.trim().slice(0, 30)); } catch (e) {}
      track('post_comment');
      loadComments(rkey);
    }).catch(function () { btn.disabled = false; msg.textContent = '連線出了問題，請再試。'; });
  };
}
/* Participant-only review gate (2026-12-18): the server answers
   every comments fetch with the member's eligibility for this race;
   the form stays hidden behind one explanatory line until the server
   confirms the member took part. The Hakone spectator page has no
   race record and keeps its open box. */
function applyCmtGate(key) {
  if (key === 'hakone-2027') return;
  var form = document.getElementById('cmtform-' + key);
  var note = document.getElementById('cmtgate-' + key);
  if (!form || !note) return;
  var d = CMT_DATA[key];
  var e = (d && d.elig) || null;
  if (e && e.canPost) {
    form.style.display = '';
    note.style.display = 'none';
    note.innerHTML = '';
    try {
      if (new URLSearchParams(location.search).get('cmt')) {
        var ta = document.getElementById('cmttext-' + key);
        if (ta) ta.focus({ preventScroll: true });
      }
    } catch (err) {}
    return;
  }
  form.style.display = 'none';
  note.style.display = '';
  var reason = e ? e.reason : '';
  var msg;
  if (reason === 'anon') msg = EN ? 'Runner reviews are for participants — please sign in first.' : '參賽後感只供參賽者分享，請先登入。';
  else if (reason === 'notpart') msg = EN ? 'Runner reviews are for participants — if you took part, mark yourself as entered first.' : '參賽後感只供參賽者分享。如你有參賽，請先標記「已報名」。';
  else msg = EN ? 'Runner reviews open to participants after race day.' : '參賽後感會於比賽後開放予參賽者分享。';
  note.innerHTML = '<span>' + msg + '</span>' + (reason === 'notpart' ? '<button type="button" class="btn btn-line" data-gateentered="' + esc(key) + '">' + (EN ? 'Mark as entered' : '標記已報名') + '</button>' : '');
  var bs = note.querySelectorAll('[data-gateentered]');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () {
    var k4 = this.getAttribute('data-gateentered');
    var cur = listState(k4);
    if (cur && cur.st === 'entered') setListState(k4, null);
    else { setListState(k4, 'entered'); track('entered_mark', k4); }
    this.disabled = true;
    // The list sync (600ms debounce) lands first; then the server
    // re-reads eligibility and the form opens in place.
    setTimeout(function () { loadComments(k4); }, 900);
  };
}
/* Cut batch 1 (2026-12-18, audit items 49/68): an empty review room
   is not rendered. When a race has no reviews yet and the server does
   not confirm this visitor may post, the review interface (gate line,
   rating form, stars) collapses to a single line and the review
   entrances for that race are hidden. As soon as a first review
   exists or the visitor becomes eligible, the next comments load
   restores the full interface — the posting gate itself is unchanged.
   The Hakone spectator box keeps its open behaviour. */
function applyCmtVisibility(key) {
  if (key === 'hakone-2027') return;
  var box = document.getElementById('cmt-' + key);
  if (!box) return;
  var d = CMT_DATA[key];
  if (!d) return;
  var show = !!((d.comments && d.comments.length) || (d.elig && d.elig.canPost));
  var line = document.getElementById('cmtline-' + key);
  if (!line && box.parentNode && box.parentNode.children) {
    var sib = box.parentNode.children;
    for (var si = 0; si < sib.length; si++) if (sib[si].id === 'cmtline-' + key) { line = sib[si]; break; }
  }
  var tg = document.querySelectorAll('[data-cmttoggle="' + key + '"]');
  var i;
  if (show) {
    if (line) line.style.display = 'none';
    if (box.getAttribute('data-collapsed')) { box.removeAttribute('data-collapsed'); box.style.display = ''; }
    for (i = 0; i < tg.length; i++) tg[i].style.display = '';
    return;
  }
  if (!line) {
    line = document.createElement('div');
    line.id = 'cmtline-' + key;
    line.className = 'cmt-empty';
    line.style.marginTop = '12px';
    line.textContent = EN ? 'After the race, participants will be invited to share their reviews.' : '賽後後感會邀請參賽者分享。';
    box.parentNode.insertBefore(line, box);
  }
  line.style.display = '';
  box.setAttribute('data-collapsed', '1');
  box.style.display = 'none';
  for (i = 0; i < tg.length; i++) tg[i].style.display = 'none';
}
function loadComments(key) {
  var list = document.getElementById('cmtlist-' + key);
  if (!list) return;
  fetch('/api/comments?raceId=' + encodeURIComponent(key)).then(function (r) { return r.json(); }).then(function (d) {
    CMT_DATA[key] = d;
    renderComments(key);
  }).catch(function () { list.innerHTML = '<div class="cmt-empty">留言暫時無法載入，請稍後再試。</div>'; });
}

function reminderDone(key) {
  try { return (JSON.parse(localStorage.getItem('allez-reminders') || '[]')).indexOf(key) >= 0; } catch (e) { return false; }
}
/* One shared reminder email: a signed-in member's account email, else
   the last email used at ANY reminder form on this device, prefills
   every reminder form (card prompt, lifecycle, /openings, SCHKM hub) —
   nobody types the same address four times. */
function remEmailGet() {
  if (typeof MEMBER !== 'undefined' && MEMBER && MEMBER.email) return MEMBER.email;
  try { return localStorage.getItem('allez-rem-email') || ''; } catch (e) { return ''; }
}
function remEmailSet(em) { try { if (em) localStorage.setItem('allez-rem-email', em); } catch (e) {} }
function remEmailPrefill(id) {
  var el = document.getElementById(id);
  if (el && !el.value) { var em = remEmailGet(); if (em) el.value = em; }
}
/* ---------- one confirmation pattern for every reminder signup ----------
   After any successful registration the visitor is told exactly what was
   registered: the race name plus the stage/date list. The detail text is
   kept in localStorage so the done-states (badges, lifecycle panel,
   countdown rows) can repeat it on later visits, not just at signup. */
function remDetailSet(marker, txt) { try { var m = JSON.parse(localStorage.getItem('allez-remind-detail') || '{}'); m[marker] = txt; localStorage.setItem('allez-remind-detail', JSON.stringify(m)); } catch (e) {} }
function remDetailGet(marker) { try { var m = JSON.parse(localStorage.getItem('allez-remind-detail') || '{}'); return m[marker] || ''; } catch (e) { return ''; } }
function stageLbl(k) { return { open: EN ? 'Entries open' : '開報', ballotClose: EN ? 'Ballot closes' : '抽籤截止', results: EN ? 'Results announced' : '公布結果', deadline: EN ? 'Entry deadline' : '報名截止', payment: EN ? 'Payment deadline' : '繳費期限' }[k] || ''; }
function stageItemsTxt(pairs) { var parts = []; for (var i = 0; i < pairs.length; i++) parts.push(stageLbl(pairs[i][0]) + ' ' + fmtMD(pairs[i][1])); return parts.join(EN ? ', ' : '、'); }
function remindConfirmHtml(r, itemsTxt) {
  return '<div class="rt">' + (EN ? '✓ Signed up — ' + esc(dispName(r)) + ' reminders: ' + esc(itemsTxt) + '. We will email you about a week before and 1 day before each date.' : '✓ 已登記「' + esc(dispName(r)) + '」提醒：' + esc(itemsTxt) + '。我們將於每項日期前約一星期及前一日以電郵通知你。') + '</div>';
}
/* How to stop, stated on every reminder form — and it is the real
   mechanism: every reminder email the server sends carries the line
   "Reply to this email … to stop reminders for this race." */
/* Wave 14: every email capture gets a VISIBLE <label> tied to its
   input (a placeholder is not a label — it vanishes on typing and
   screen readers treat it as a hint at best). */
function emailLabel(id) { return '<label class="emlabel" for="' + id + '">' + (EN ? 'Email address' : '電郵地址') + '</label>'; }
function remindFineHtml(generic) {
  // One consent line under every email capture: what the address is
  // used for, and how to stop it. (Wave 5: the line previously carried
  // only the unsubscribe half.) Wave 14: the line now also carries a
  // real link to the privacy policy — the audit found the consent
  // text existed but the policy was one undiscoverable footer link
  // away from every form that asked for an address.
  var priv = EN ? ' See our <a href="/privacy">privacy policy</a>.' : '詳見<a href="/privacy">私隱政策</a>。';
  if (generic) return '<div class="rmsg" style="color:var(--dim)">' + (EN ? 'Used only for your reminders and status updates. Every reminder email has a one-click unsubscribe link at the bottom — or just reply to stop them.' : '電郵只用於你的提醒與狀態更新；每封提醒電郵底部都有一鍵取消連結，撳連結即可取消，回覆電郵亦可。') + priv + '</div>';
  return '<div class="rmsg" style="color:var(--dim)">' + (EN ? 'Used only for reminders and status updates for this race. Every reminder email has a one-click unsubscribe link at the bottom — or just reply to stop them.' : '電郵只用於這場賽事的提醒與狀態更新；每封提醒電郵底部都有一鍵取消連結，撳連結即可取消，回覆電郵亦可。') + priv + '</div>';
}
function reminderBox(key, source) {
  return '<div class="remindbox" id="remind-' + key + '">'
    + '<div class="rt">不想錯過截止日期？留下電郵登記提醒 — 我們將於截止前約一星期及前一日以電郵通知，共兩封；如登記時已不足一星期，會盡快補寄較早的一封。</div>'
    + emailLabel('remindemail-' + key)
    + '<div class="rowin"><input type="email" id="remindemail-' + key + '" placeholder="你的 email" autocomplete="email">'
    + '<input type="text" id="remindhp-' + key + '" tabindex="-1" autocomplete="off" style="display:none">'
    + '<button class="btn btn-red" data-remind="' + key + '" data-remindsrc="' + source + '">登記</button></div>'
    + '<div class="rmsg" id="remindmsg-' + key + '"></div>' + remindFineHtml() + '</div>';
}
function bindReminderButtons() {
  var bs = document.querySelectorAll('[data-remind]');
  for (var i = 0; i < bs.length; i++) {
    remEmailPrefill('remindemail-' + bs[i].getAttribute('data-remind'));
    bs[i].onclick = function () {
    var key = this.getAttribute('data-remind');
    var src = this.getAttribute('data-remindsrc') || 'want';
    var email = document.getElementById('remindemail-' + key).value.trim();
    var hp = document.getElementById('remindhp-' + key).value;
    var msg = document.getElementById('remindmsg-' + key);
    var btn = this;
    if (!emailOk(email)) { msg.textContent = EN ? 'That email format looks wrong — please check it.' : '電郵格式不正確，請再檢查。'; return; }
    btn.disabled = true; msg.textContent = '儲存中…';
    post('/api/reminders', { email: email, raceKey: key, source: src, website: hp }).then(function (d) {
      if (d.error) { btn.disabled = false; msg.textContent = d.error; return; }
      try {
        var done = JSON.parse(localStorage.getItem('allez-reminders') || '[]');
        if (done.indexOf(key) < 0) done.push(key);
        localStorage.setItem('allez-reminders', JSON.stringify(done));
      } catch (e) {}
      remEmailSet(email);
      var rr = RACE_BY_KEY[key];
      var itxt = (rr && rr.entryDeadline) ? stageItemsTxt([['deadline', rr.entryDeadline]]) : '';
      if (itxt) remDetailSet(key, itxt);
      document.getElementById('remind-' + key).innerHTML = (rr && itxt) ? remindConfirmHtml(rr, itxt) : '<div class="rt">已登記 — 我們將於截止前約一星期及前一日以電郵通知。</div>';
    }).catch(function () { btn.disabled = false; msg.textContent = '連線出了問題，請再試。'; });
    };
  }
}
/* ---------- ballot lifecycle: full entry cycle on the detail page ---------- */
function lifecycleStages(r) {
  var stages = [];
  var od = entryOpenDateOf(r);
  var segs18 = (!entryWindow(r)) ? openSegmentsOf(r) : null;
  if (od && segs18) {
    // Wave 18: one timeline row per opening segment, each with its
    // own verified time — a single merged row hides exactly the
    // difference the segments exist to state.
    segs18.forEach(function (s) { stages.push({ k: 'open', label: (EN ? 'Entries open' : '開報') + '・' + (EN ? (s.labelEn || s.labelZh || '') : (s.labelZh || '')), date: od, time: timeSuffix(s.time, s.tz, s.tzEn, s.timeHkt, od) }); });
  }
  else if (od) stages.push({ k: 'open', label: entryWindow(r) ? (EN ? 'Next round opens' : '下一輪開報') : (EN ? 'Entries open' : '開報'), date: od, time: entryWindow(r) ? '' : (r.ballotOpenDate && od === r.ballotOpenDate ? ballotOpenTimeTxt(r) : openTimeTxt(r)) });
  if (r.ballotCloseDate) stages.push({ k: 'ballotClose', label: EN ? 'Ballot closes' : '抽籤截止', date: r.ballotCloseDate, time: ballotCloseTimeTxt(r) });
  if (r.ballotResultDate) stages.push({ k: 'results', label: EN ? 'Results announced' : '公布結果', date: r.ballotResultDate, time: ballotResultTimeTxt(r) });
  if (r.payDeadline) stages.push({ k: 'payment', label: EN ? 'Payment deadline' : '繳費期限', date: r.payDeadline });
  else if (r.payNote || r.payNoteEn) stages.push({ k: 'payment', label: EN ? 'Payment' : '繳費', note: EN ? (r.payNoteEn || r.payNote) : r.payNote });
  // Mixed-route races (domestic ballot + overseas first-come): the
  // overseas close is the live deadline for this site's readers, so it
  // belongs on the timeline next to the domestic ballot stages —
  // without it the panel reads as a finished ballot while the race is
  // still open overseas.
  if (r.entryType === 'mixed' && r.entryDeadline && r.entryDeadline !== r.ballotCloseDate) {
    // Wave 13 addendum: the second deadline is NOT always an overseas
    // close — Taipei's is its Gold Label limited group (the official
    // regulations have no overseas route at all). A record may carry
    // deadlineLabelZh/En to name the stage truthfully; the overseas
    // label remains the default for genuine mixed-route races.
    var dlLabel2 = r.deadlineLabelZh ? (EN ? (r.deadlineLabelEn || r.deadlineLabelZh) : r.deadlineLabelZh) : (EN ? 'Overseas entry closes' : '海外報名截止');
    stages.push({ k: 'deadline', label: dlLabel2, date: r.entryDeadline, time: (typeof dlTimeTxt === 'function') ? dlTimeTxt(r) : '' });
    stages.sort(function (a, b) { if (a.date && b.date) return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); if (a.date) return -1; if (b.date) return 1; return 0; });
  }
  return stages;
}
function docsHtml(r) {
  var list = EN ? (r.docsListEn || r.docsList) : r.docsList;
  if (!list || !list.length) return '';
  var items = list.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('');
  return '<div class="lifecycle" id="rs-docs"><div class="lc-title">' + (EN ? 'Entry documents checklist' : '報名文件清單') + '</div><ul class="docs-list">' + items + '</ul></div>';
}
function preraceHtml(r) {
  var p = r.preracePack;
  if (!p || !p.sections || !p.sections.length) return '';
  var secs = EN ? (p.sectionsEn || p.sections) : p.sections;
  var body = secs.map(function (s) {
    var rows = (s.rows || []).map(function (row) { return '<div class="pp-row"><span class="pp-k">' + esc(row[0]) + '</span><span class="pp-v">' + esc(row[1]) + '</span></div>'; }).join('');
    return '<div class="pp-sec"><div class="pp-title">' + esc(s.title) + '</div>' + rows + '</div>';
  }).join('');
  var src = EN ? (p.sourcesLineEn || p.sourcesLine || '') : (p.sourcesLine || '');
  return '<div class="lifecycle" id="rs-prerace"><div class="lc-title">' + (EN ? 'Pre-race pack' : '賽前資訊') + (p.edition ? ' · ' + esc(p.edition) : '') + '</div>' + body + (src ? '<div class="lc-note">' + esc(src) + '</div>' : '') + guideUpdHtml(r) + '</div>';
}
/* ---------- entry-requirements checklist （報名資格清單） ----------
   Rendered on the detail page before the entry actions, only for
   races whose requirements are verified and stored. Structured
   member checks (PB vs standard, age band) exist for the QUAL_STD
   qualifying races plus two flat standards taken from verified
   stored notes (Seoul's certified-record rule, Tokyo's semi-elite
   times); every other verified requirement is listed as text with
   no member judgement. Marks appear only for signed-in members —
   guests see the plain checklist and the profile prompt. */
var ELIG_FLAT = {
  'seoul-marathon-2027': { sec: 17999, zh: '全馬認證成績須為 4:59:59 或以內（主辦單位會核實成績證明）', en: 'A certified marathon record of 4:59:59 or faster is required (the organiser verifies the certificate)' },
  'tokyo-marathon-2027': { secM: 8520, secW: 10200, zh: '半菁英組（RUN as ONE）達標時間：男子 2:22:00／女子 2:50:00（槍聲時間）', en: 'Semi-elite (RUN as ONE) standard: men 2:22:00 / women 2:50:00 (gun time)' }
};
function eligNums(s) { var out = [], cur = ''; var t = String(s || ''); for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); if (c >= 48 && c <= 57) cur += t[i]; else if (cur) { out.push(Number(cur)); cur = ''; } } if (cur) out.push(Number(cur)); return out; }
function eligAgeAtRace(p, r) {
  var yr = r.startDate ? Number(String(r.startDate).slice(0, 4)) : 0;
  if (!yr) return 0;
  if (p.birthYear) return yr - p.birthYear;
  if (p.age) return p.age + (yr - hkTodayParts()[0]);
  return 0;
}
function eligMark(st) {
  if (st === 'ok') return '<span class="elig-mark elig-ok">' + (EN ? '✓ Meets it' : '✓ 符合') + '</span>';
  if (st === 'short') return '<span class="elig-mark elig-short">' + (EN ? 'Not yet' : '尚欠') + '</span>';
  return '<span class="elig-mark elig-na">' + (EN ? 'Not in profile' : '未填') + '</span>';
}
function eligHtml(r) {
  var q = QUAL_STD[r.sourceKey];
  var flat = ELIG_FLAT[r.sourceKey];
  var docs = EN ? (r.docsListEn || r.docsList) : r.docsList;
  if (!q && !flat && !(docs && docs.length) && !r.qualifyNote) return '';
  var p = {}; try { p = loadProfile() || {}; } catch (e) {}
  var isMember = (typeof MEMBER !== 'undefined' && !!MEMBER);
  var sex = p.gender || (p.pb && p.pb.sex) || '';
  var pb = (p.pb && p.pb.marathon) || 0;
  var items = [];
  var em = (KO && r.entryMethodKo) ? r.entryMethodKo : ((JA && r.entryMethodJa) ? r.entryMethodJa : ((EN && r.entryMethodEn) ? r.entryMethodEn : r.entryMethod));
  if (em) items.push('<div class="elig-item"><span class="elig-k">' + (EN ? 'How to enter' : '報名方式') + '</span><span>' + esc(em) + '</span></div>');
  // structured standard row
  var stdLabel = '', stdSec = 0, stdMiss = '', subOnly = false;
  if (q) {
    stdLabel = (EN ? q.en : q.zh) + (EN ? ' qualifying standard' : '達標時間');
    subOnly = !!q.subOnly;
    if (!sex) stdMiss = EN ? 'gender' : '性別';
    else {
      var idx = sex === 'male' ? 1 : 2;
      var row = null, rowLabel = '';
      if (q.byBirthYear) {
        var by = p.birthYear || (p.age ? (hkTodayParts()[0] - p.age) : 0);
        if (!by) stdMiss = EN ? 'birth year' : '出生年份';
        else for (var bi = 0; bi < q.ages.length; bi++) {
          var bn = eligNums(q.ages[bi][0]);
          var bMatch = (bn.length === 2 && by >= bn[0] && by <= bn[1]) || (bn.length === 1 && bi === q.ages.length - 1 && by <= bn[0]) || (bn.length === 1 && bi === 0 && by >= bn[0]);
          if (bMatch) { row = q.ages[bi]; rowLabel = (EN ? (q.agesZh ? q.ages[bi][0] : q.ages[bi][0]) : ((q.agesZh && q.agesZh[bi]) ? q.agesZh[bi][0] : q.ages[bi][0])); break; }
        }
      } else {
        var age = eligAgeAtRace(p, r);
        if (!age) stdMiss = EN ? 'birth year' : '出生年份';
        else for (var ai = 0; ai < q.ages.length; ai++) {
          var an = eligNums(q.ages[ai][0]);
          var aMatch = (an.length === 2 && age >= an[0] && age <= an[1]) || (an.length === 1 && age >= an[0]);
          if (aMatch) { row = q.ages[ai]; rowLabel = q.ages[ai][0]; break; }
        }
      }
      if (row) { stdSec = row[idx]; stdLabel += '（' + rowLabel + (EN ? (sex === 'male' ? ', men' : ', women') : (sex === 'male' ? '，男子' : '，女子')) + '）'; }
      else if (!stdMiss) stdMiss = EN ? 'age group' : '年齡組別';
    }
  } else if (flat) {
    stdLabel = EN ? flat.en : flat.zh;
    if (flat.sec) stdSec = flat.sec;
    else if (!sex) stdMiss = EN ? 'gender' : '性別';
    else stdSec = sex === 'male' ? flat.secM : flat.secW;
  }
  if (stdLabel) {
    var right = esc(stdLabel) + (stdSec ? '：' + fmtTime(stdSec) : '');
    if (isMember) {
      if (stdMiss) right += '<br>' + eligMark('na') + ' <span class="elig-note">' + (EN ? 'Your profile has no ' + stdMiss + ' yet, so this cannot be checked.' : '個人檔案未填' + stdMiss + '，未能對照。') + '</span>';
      else if (stdSec && !pb) right += '<br>' + eligMark('na') + ' <span class="elig-note">' + (EN ? 'No marathon PB in your profile yet.' : '個人檔案未填全馬 PB，未能對照。') + '</span>';
      else if (stdSec) {
        var meets = subOnly ? (pb < stdSec) : (pb <= stdSec);
        if (meets) right += '<br>' + eligMark('ok') + ' <span class="elig-note">' + (EN ? 'Your PB ' + fmtTime(pb) : '你的 PB ' + fmtTime(pb)) + '</span>';
        else right += '<br>' + eligMark('short') + ' <span class="elig-note">' + (EN ? 'Your PB ' + fmtTime(pb) + ' — ' + fmtTime(pb - stdSec) + ' to go' : '你的 PB ' + fmtTime(pb) + '，尚欠 ' + fmtTime(pb - stdSec)) + '</span>';
        if (q && q.cutoff && pb) {
          var cutSec = stdSec - q.cutoff;
          if (pb <= stdSec && pb > cutSec) right += '<br><span class="elig-note">' + (EN ? 'Note: the published 2027 acceptance cut-off was ' + fmtTime(cutSec) + ' — against that line you are ' + fmtTime(pb - cutSec) + ' short.' : '留意：2027 年實際取錄門檻為 ' + fmtTime(cutSec) + '，以此計尚欠 ' + fmtTime(pb - cutSec) + '。') + '</span>';
          else if (pb <= cutSec) right += '<br><span class="elig-note">' + (EN ? 'That also clears the published 2027 acceptance cut-off (' + fmtTime(cutSec) + ').' : '亦已達到 2027 年實際取錄門檻（' + fmtTime(cutSec) + '）。') + '</span>';
        }
      }
    }
    items.push('<div class="elig-item"><span class="elig-k">' + (EN ? 'Standard' : '資格門檻') + '</span><span>' + right + '</span></div>');
  }
  if (!q && !flat && r.qualifyNote) items.push('<div class="elig-item"><span class="elig-k">' + (EN ? 'Standard' : '資格門檻') + '</span><span>' + esc((KO && r.qualifyNoteKo) ? r.qualifyNoteKo : ((JA && r.qualifyNoteJa) ? r.qualifyNoteJa : ((EN && r.qualifyNoteEn) ? r.qualifyNoteEn : r.qualifyNote))) + '</span></div>');
  // Bridge R313 (2027-01-02): for QUAL_STD / ELIG_FLAT races the
  // checklist above showed only the structured standard label, so
  // the general eligibility stored in qualifyNote (age floor, course
  // time limit -- e.g. Berlin: born in or before 2009, 6:15 limit)
  // appeared nowhere in the requirements block. Add its first
  // sentence as a general-eligibility row; the standard-specific
  // remainder stays with the structured standard row above.
  if ((q || flat) && r.qualifyNote) {
    var gn313 = (KO && r.qualifyNoteKo) ? r.qualifyNoteKo : ((JA && r.qualifyNoteJa) ? r.qualifyNoteJa : ((EN && r.qualifyNoteEn) ? r.qualifyNoteEn : r.qualifyNote));
    var gs313 = String(gn313 || '');
    var gcut313 = EN ? gs313.search(/\\.\\s+[A-Z]/) : gs313.indexOf('\u3002');
    if (gcut313 > 0) gs313 = gs313.slice(0, gcut313 + 1);
    if (gs313 && gs313 !== stdLabel) items.push('<div class=\"elig-item\"><span class=\"elig-k\">' + (EN ? 'General eligibility' : '\u4e00\u822c\u8cc7\u683c') + '</span><span>' + esc(gs313) + '</span></div>');
  }
  // Design build (item 5): the documents list itself lives once, in
  // the rs-docs section — this block used to re-print it as a
  // 所需文件 item, so a documented race showed its documents twice.
  // The block keeps a pointer instead of a second copy.
  if (docs && docs.length) items.push('<div class="elig-item"><span class="elig-k">' + (EN ? 'Documents' : '所需文件') + '</span><span>' + (EN ? 'See the documents list on this page' : '見本頁文件清單') + '</span></div>');
  var dlParts = [];
  if (r.ballotOpenDate) dlParts.push((EN ? 'Ballot ' : '抽籤 ') + fmtMDW(r.ballotOpenDate) + ballotOpenTimeTxt(r) + (r.ballotCloseDate ? ' – ' + fmtMDW(r.ballotCloseDate) + ballotCloseTimeTxt(r) : ''));
  if (r.entryDeadline) { var edLeft = daysTo(r.entryDeadline); if (entryPhase(r) === 'closed' && edLeft !== null && edLeft > 0) dlParts.push((EN ? 'Entries closed' : '報名已截止') + (hasOpenAltRoute(r) ? ' · ' + openAltQualifier(r) : '')); else dlParts.push((EN ? 'Deadline ' : '截止 ') + fmtMDW(r.entryDeadline) + dlTimeTxt(r) + ((dlTimeTxt(r) || entryPhase(r) === 'closed') ? '' : (EN ? ' (time: not yet announced)' : '（時刻：官方未公布）'))); }
  // Bridge Turn 59 (R225): the key-dates list only read the ballot
  // window and the headline deadline, so an open route closing later
  // (Nagoya elite, 1 Feb) never appeared. Append each still-open
  // route's own close, deduped by date.
  var seen59 = {};
  var orts59 = entryRoutesOf(r);
  for (var oi59 = 0; oi59 < orts59.length; oi59++) { var ort59 = orts59[oi59]; if (ort59 && ort59.closeDate && routeStatusOf(ort59) === 'open' && String(ort59.closeDate).slice(0, 10) !== String(r.entryDeadline || '').slice(0, 10) && String(ort59.closeDate).slice(0, 10) !== String(r.ballotCloseDate || '').slice(0, 10) && !seen59[String(ort59.closeDate).slice(0, 10)]) { seen59[String(ort59.closeDate).slice(0, 10)] = 1; dlParts.push(((EN ? (ort59.nameEn || ort59.nameZh || 'Route') : (ort59.nameZh || ort59.nameEn || '途徑')) + (EN ? ' closes ' : '截止 ') + fmtMDW(ort59.closeDate) + routeCloseTimeTxt(r, ort59.closeDate))); } }
  if (dlParts.length) items.push('<div class="elig-item"><span class="elig-k">' + (EN ? 'Key dates' : '關鍵日期') + '</span><span>' + dlParts.join(' · ') + '</span></div>');
  if (!isMember) items.push('<div class="elig-note" style="margin-top:6px">' + (EN ? 'Sign in and complete your profile to see each standard checked against your PB and age group. ' : '登入並填寫個人檔案，即可逐項對照你的 PB 與年齡組別是否符合。') + '<a href="/account?next=' + encodeURIComponent('/race/' + r.sourceKey) + '" style="color:var(--accent);font-weight:700">' + (EN ? 'Sign in / Register' : '登入／登記') + '</a></div>');
  return '<div class="lifecycle" id="rs-elig"><div class="lc-title">' + (EN ? 'Entry requirements' : '報名資格清單') + '</div>' + items.join('') + '</div>';
}
function lifecycleHtml(r) {
  if (!r.ballotOpenDate && !r.ballotResultDate) return '';
  var mixed = r.entryType === 'mixed';
  // Review bridge R13 fix (2026-12-20): a qualifying race (e.g. Boston)
  // is not a ballot — its timeline, anchor chip and reminder copy must
  // say so. The branch keys on the same fields the data layer uses.
  var qualifying = r.entryType === 'qualifying' || r.entryMethodType === 'qualifying';
  var stages = lifecycleStages(r);
  if (stages.length < 2) return '';
  var key = esc(r.sourceKey);
  var steps = stages.map(function (s, i) {
    var past = s.date ? (daysToDate(s.date) !== null && daysToDate(s.date) < 0) : false;
    var main = s.date ? fmtMDW(s.date) + (s.time || '') : esc(s.note || '');
    return (i ? '<span class="lc-arrow" aria-hidden="true">→</span>' : '')
      + '<span class="lc-step' + (past ? ' past' : '') + '"><span class="lc-k">' + s.label + '</span><span class="lc-v">' + main + '</span></span>';
  }).join('');
  var future = stages.filter(function (s) { return s.date && daysToDate(s.date) !== null && daysToDate(s.date) >= 0; });
  var form = '';
  if (future.length && !raceFinished(r)) {
    if (reminderDone(key + ':lc')) {
      var ldet = remDetailGet(key + ':lc');
      form = '<p style="font-size:13.5px;margin-top:8px">' + (mixed ? (EN ? 'You are signed up for this entry cycle — we will email you about a week before and 1 day before each stage you picked.' : '已登記此賽事的報名週期提醒 — 我們將於你所選階段前約一星期及前一日以電郵通知。') : (qualifying ? (EN ? 'You are signed up for this qualifying cycle — we will email you about a week before and 1 day before each stage you picked.' : '已登記此賽事的達標週期提醒 — 我們將於你所選階段前約一星期及前一日以電郵通知。') : (EN ? 'You are signed up for this ballot cycle — we will email you about a week before and 1 day before each stage you picked.' : '已登記此賽事的抽籤週期提醒 — 我們將於你所選階段前約一星期及前一日以電郵通知。')))
        + (ldet ? (EN ? ' Signed up for: ' + esc(ldet) + '.' : ' 已登記：' + esc(ldet) + '。') : '') + '</p>';
    } else {
      var checks = future.map(function (s) {
        return '<label class="lc-check"><input type="checkbox" data-lcstage="' + s.k + '" checked> ' + s.label + '（' + fmtMD(s.date) + '）</label>';
      }).join('');
      form = '<div class="remindbox" id="lc-' + key + '"><div class="rt">' + (mixed ? (EN ? 'Sign up once for the whole entry cycle — we will email you about a week before and 1 day before each stage you pick.' : '一次登記整個報名週期 — 我們將於你所選的每個階段前約一星期及前一日以電郵通知。') : (qualifying ? (EN ? 'Sign up once for the whole qualifying cycle — we will email you about a week before and 1 day before each stage you pick.' : '一次登記整個達標週期 — 我們將於你所選的每個階段前約一星期及前一日以電郵通知。') : (EN ? 'Sign up once for the whole ballot cycle — we will email you about a week before and 1 day before each stage you pick.' : '一次登記整個抽籤週期 — 我們將於你所選的每個階段前約一星期及前一日以電郵通知。'))) + '</div>'
        + '<div class="lc-checks">' + checks + '</div>'
        + emailLabel('lcemail-' + key)
        + '<div class="rowin"><input type="email" id="lcemail-' + key + '" placeholder="' + (EN ? 'Your email' : '你的電郵') + '" autocomplete="email">'
        + '<button type="button" class="btn btn-red" data-lcsend="' + key + '">' + (EN ? 'Sign up' : '登記') + '</button></div>'
        + '<div class="rmsg" id="lcmsg-' + key + '"></div>' + remindFineHtml() + '</div>';
    }
  }
  return '<div class="lifecycle" id="rs-ballot"><div class="lc-title">' + (mixed ? (EN ? 'Entry timeline' : '報名時間表') : (qualifying ? (EN ? 'Qualifying timeline' : '達標時間表') : (EN ? 'Ballot timeline' : '抽籤時間表'))) + '</div>'
    + '<div class="lc-steps">' + steps + '</div>' + form + '</div>';
}
/* ==== wave 17 — 報名途徑 (entry routes) ====
   Every legitimate way into the race, as one structured list on the
   detail page. Routes come from two sources only: (1) derived from
   the record's own verified fields — the ballot window, the main
   first-come / qualifying entry, the second deadline of a mixed race,
   the Holication package — and (2) the record's entryRoutes list,
   whose items are condensations of the same record's verified entry
   text (charity / waiting list / member / tour / extra qualifying
   routes). Nothing is invented: a route with no verified window and
   no verified status renders with no status chip, and a race whose
   record supports no structured route falls back to the verified
   entry-method text. Statuses are computed live: derived main routes
   take the shared phase machine (entryPhase), windowed routes flip
   at their stored instants via stageInstantMs, so after a ballot
   closes the still-open alternatives sort to the top — the Plan B
   view. */
var ROUTE_TYPE_ZH = { ballot: '公開抽籤', qualifying: '達標・資格直入', fcfs: '先到先得公開報名', charity: '慈善名額', package: '官方套票・旅行團', tour: '官方旅行社名額', waitlist: '候補名單', elite: '精英・邀請通道', member: '會員優先', other: '其他官方途徑' };
var ROUTE_TYPE_EN = { ballot: 'Public ballot', qualifying: 'Qualifying entry', fcfs: 'First come, first served', charity: 'Charity places', package: 'Official package', tour: 'Official tour operator places', waitlist: 'Waiting list', elite: 'Elite / invitation', member: 'Member priority', other: 'Other official route' };
var ROUTE_TAG_ZH = { ballot: '抽籤', qualifying: '達標', fcfs: '先到先得', charity: '慈善', package: '套票', tour: '旅行社', waitlist: '候補', member: '會員優先', elite: '精英' };
var ROUTE_TAG_EN = { ballot: 'Ballot', qualifying: 'Qualifying', fcfs: 'First come', charity: 'Charity', package: 'Package', tour: 'Tour', waitlist: 'Waitlist', member: 'Member', elite: 'Elite' };
function routeStatusOf(rt) {
  if (rt.soldOut || rt.status === 'sold_out' || rt.status === 'soldout') return 'soldout';
  if (rt.closeDate) {
    var cms = stageInstantMs(rt.closeDate, rt.closeTime, rt.closeTz, rt.closeTzEn, rt.closeTimeHkt);
    if (cms !== null ? Date.now() > cms : (daysToDate(rt.closeDate) !== null && daysToDate(rt.closeDate) < 0)) return 'closed';
  }
  if (rt.openDate) {
    var oms = stageInstantMs(rt.openDate, rt.openTime, rt.openTz, rt.openTzEn, rt.openTimeHkt);
    if (oms !== null ? Date.now() < oms : (daysToDate(rt.openDate) !== null && daysToDate(rt.openDate) > 0)) return 'upcoming';
  }
  if (rt.status === 'closed') return 'closed';
  if (rt.status === 'pending') return 'pending';
  if (rt.status === 'open') return 'open';
  if (rt.openDate || rt.closeDate) return 'open';
  return '';
}
function routePhaseStatus(r) {
  var p = entryPhase(r);
  if (p === 'open' || p === 'ballot-open') return 'open';
  if (p === 'partial') return 'partial';
  if (p === 'upcoming') return 'upcoming';
  if (p === 'closed') return 'closed';
  if (p === 'unannounced') return 'unannounced';
  return 'unchecked';
}
function entryRoutesOf(r) {
  var extras = (r.entryRoutes || []).filter(function (x) { return x && (x.type || x.nameZh || x.nameEn); });
  function hasType(t) { for (var i = 0; i < extras.length; i++) if (extras[i].type === t) return true; return false; }
  var routes = [];
  var hasBallot = !!(r.ballotOpenDate || r.ballotCloseDate);
  if (hasBallot && !hasType('ballot')) {
    // Bridge Turn 21 (R137): the derived ballot route must carry the
    // verified closing TIME, not just the date. Many records store the
    // ballot times only on the structured ballot-close stage, or only
    // on the headline deadline fields when entryDeadline == the ballot
    // close (the closingInstantMs / dlTimeTxt fallback chain). Without
    // them routeStatusOf fell back to a date-only comparison and the
    // route chip kept reading 抽籤中 for hours after the ballot had
    // closed at its published time (Valencia, closed 17:59 HKT, chip
    // still open at 18:08) while the page-top badge had already flipped.
    var boS = stageOf(r, 'ballot-open'), bcS = stageOf(r, 'ballot-close'), brS = stageOf(r, 'ballot-result');
    var bCloseTime = r.ballotCloseTime || (bcS && bcS.date === r.ballotCloseDate ? bcS.time : null)
      || (r.entryDeadline && r.ballotCloseDate && String(r.entryDeadline).slice(0, 10) === String(r.ballotCloseDate).slice(0, 10) ? r.deadlineTime : null);
    var bCloseTz = r.ballotCloseTz || (bcS && bcS.date === r.ballotCloseDate ? bcS.tzLabelZh : null)
      || (bCloseTime === r.deadlineTime && r.ballotCloseTime == null && !(bcS && bcS.time) ? r.deadlineTz : null);
    var bCloseTzEn = r.ballotCloseTzEn || (bcS && bcS.date === r.ballotCloseDate ? bcS.tzLabelEn : null)
      || (bCloseTime === r.deadlineTime && r.ballotCloseTime == null && !(bcS && bcS.time) ? r.deadlineTzEn : null);
    var bCloseHkt = r.ballotCloseTimeHkt || (bcS && bcS.date === r.ballotCloseDate ? bcS.timeHkt : null)
      || (bCloseTime === r.deadlineTime && r.ballotCloseTime == null && !(bcS && bcS.time) ? r.deadlineTimeHkt : null);
    routes.push({ type: 'ballot', derived: true,
      openDate: r.ballotOpenDate, openTime: r.ballotOpenTime || (boS && boS.date === r.ballotOpenDate ? boS.time : null), openTz: r.ballotOpenTz || (boS && boS.date === r.ballotOpenDate ? boS.tzLabelZh : null), openTzEn: r.ballotOpenTzEn || (boS && boS.date === r.ballotOpenDate ? boS.tzLabelEn : null), openTimeHkt: r.ballotOpenTimeHkt || (boS && boS.date === r.ballotOpenDate ? boS.timeHkt : null),
      closeDate: r.ballotCloseDate, closeTime: bCloseTime, closeTz: bCloseTz, closeTzEn: bCloseTzEn, closeTimeHkt: bCloseHkt,
      resultDate: r.ballotResultDate, resultTime: r.ballotResultTime || (brS && brS.date === r.ballotResultDate ? brS.time : null), resultTz: r.ballotResultTz || (brS && brS.date === r.ballotResultDate ? brS.tzLabelZh : null), resultTzEn: r.ballotResultTzEn || (brS && brS.date === r.ballotResultDate ? brS.tzLabelEn : null), resultTimeHkt: r.ballotResultTimeHkt || (brS && brS.date === r.ballotResultDate ? brS.timeHkt : null) });
  }
  var mainKind = '';
  if (r.entryType === 'fcfs' || r.entryType === 'qualifying') mainKind = r.entryType;
  else if (r.entryType === 'mixed') {
    if (hasBallot && r.entryDeadline && r.entryDeadline !== r.ballotCloseDate) {
      if (!hasType('fcfs')) { var eoS3 = stageOf(r, 'entry-open'), ecS3 = stageOf(r, 'entry-close'); routes.push({ type: 'fcfs', derived: true, labelZh: r.deadlineLabelZh || '海外報名截止', labelEn: r.deadlineLabelEn || 'Overseas entry deadline',
        openDate: r.entryOpenDate, openTime: r.openTime || (eoS3 && eoS3.date === r.entryOpenDate ? eoS3.time : null), openTz: r.openTz || (eoS3 && eoS3.date === r.entryOpenDate ? eoS3.tzLabelZh : null), openTzEn: r.openTzEn || (eoS3 && eoS3.date === r.entryOpenDate ? eoS3.tzLabelEn : null), openTimeHkt: r.openTimeHkt || (eoS3 && eoS3.date === r.entryOpenDate ? eoS3.timeHkt : null),
        closeDate: r.entryDeadline, closeTime: r.deadlineTime || (ecS3 && ecS3.date === r.entryDeadline ? ecS3.time : null), closeTz: r.deadlineTz || (ecS3 && ecS3.date === r.entryDeadline ? ecS3.tzLabelZh : null), closeTzEn: r.deadlineTzEn || (ecS3 && ecS3.date === r.entryDeadline ? ecS3.tzLabelEn : null), closeTimeHkt: r.deadlineTimeHkt || (ecS3 && ecS3.date === r.entryDeadline ? ecS3.timeHkt : null) }); }
    } else if (!hasBallot) { var ps0 = routePhaseStatus(r); if (ps0 !== 'unannounced' && ps0 !== 'unchecked') mainKind = 'fcfs'; }
  } else if (!r.entryType && entryMethodKind(r) === 'fcfs') { var ps1 = routePhaseStatus(r); if (ps1 !== 'unannounced' && ps1 !== 'unchecked') mainKind = 'fcfs'; }
  if (mainKind && !hasType(mainKind)) {
    // Bridge Turn 60 (R231): the main route must fall back to the
    // entry-open / entry-close stages for its window times, like the
    // ballot derivation above (R137). Records that store the verified
    // opening time only on the stage (Detroit 00:00 ET, Seoul, Boston…)
    // otherwise rendered 開報時刻：官方未公布 on the route row while
    // every other surface quoted the verified time.
    var eoS2 = stageOf(r, 'entry-open'), ecS2 = stageOf(r, 'entry-close');
    var mr = { type: mainKind, derived: true, main: true, phaseStatus: routePhaseStatus(r),
      openDate: r.entryOpenDate, openTime: r.openTime || (eoS2 && eoS2.date === r.entryOpenDate ? eoS2.time : null), openTz: r.openTz || (eoS2 && eoS2.date === r.entryOpenDate ? eoS2.tzLabelZh : null), openTzEn: r.openTzEn || (eoS2 && eoS2.date === r.entryOpenDate ? eoS2.tzLabelEn : null), openTimeHkt: r.openTimeHkt || (eoS2 && eoS2.date === r.entryOpenDate ? eoS2.timeHkt : null),
      closeDate: r.entryDeadline, closeTime: r.deadlineTime || (ecS2 && ecS2.date === r.entryDeadline ? ecS2.time : null), closeTz: r.deadlineTz || (ecS2 && ecS2.date === r.entryDeadline ? ecS2.tzLabelZh : null), closeTzEn: r.deadlineTzEn || (ecS2 && ecS2.date === r.entryDeadline ? ecS2.tzLabelEn : null), closeTimeHkt: r.deadlineTimeHkt || (ecS2 && ecS2.date === r.entryDeadline ? ecS2.timeHkt : null) };
    if (entryWindow(r)) mr.windowText = entryWindowText(r);
    // Wave 18: a segmented opening replaces the main route's single
    // open time here too — the routes section must not keep quoting
    // only the marathon segment's 12:00.
    else if (openSegmentsOf(r) && mr.openDate) { var sgT = openSegmentsTxt(r); mr.windowText = fmtMDW(mr.openDate) + sgT + (/\\d{1,2}:\\d{2}/.test(sgT) ? '' : (EN ? ' (opening time: not yet announced)' : '（開報時刻：官方未公布）')); }
    if (partialNoteShown(r) && (r.partialNote || r.partialNoteEn)) { mr.noteZh = r.partialNote; mr.noteEn = r.partialNoteEn; }
    routes.push(mr);
  }
  // Bridge Turn 57 (R225): a route window stored only as paired
  // route-open / route-close stages never surfaced as a route at
  // all (Nagoya elite/qualifying). Derive it here, deduped by route
  // type against stored entryRoutes and the routes derived above —
  // races that already carry the route as an entryRoutes item
  // (Dublin, NYC) are untouched.
  if (Array.isArray(r.stages)) {
    var stageTypes = {};
    r.stages.forEach(function (s) { if (s && s.routeType && (s.kind === 'route-open' || s.kind === 'route-close')) { stageTypes[s.routeType] = stageTypes[s.routeType] || {}; stageTypes[s.routeType][s.kind] = s; } });
    Object.keys(stageTypes).forEach(function (tp) {
      var pair = stageTypes[tp];
      if (!pair['route-open'] || !pair['route-close'] || hasType(tp)) return;
      for (var di = 0; di < routes.length; di++) if (routes[di].type === tp) return;
      var os = pair['route-open'], cs = pair['route-close'];
      routes.push({ type: tp, derived: true,
        labelZh: cs.labelZh || os.labelZh || null, labelEn: cs.labelEn || os.labelEn || null,
        openDate: os.date, openTime: os.time, openTz: os.tzLabelZh, openTzEn: os.tzLabelEn, openTimeHkt: os.timeHkt,
        closeDate: cs.date, closeTime: cs.time, closeTz: cs.tzLabelZh, closeTzEn: cs.tzLabelEn, closeTimeHkt: cs.timeHkt });
    });
  }
  var pkg = r.travelPackage || null;
  if ((pkg || r.hasPkg) && !hasType('package')) {
    routes.push({ type: 'package', derived: true, pkg: true, soldOut: pkg ? !!pkg.soldOut : false,
      noteZh: pkg ? pkg.contentsZh : '', noteEn: pkg ? pkg.contentsEn : '', provider: pkg ? pkg.provider : 'Holication' });
  }
  routes = routes.concat(extras);
  // A travel package sells entry for THIS edition, so its chip follows
  // the race's own phase: a package on an unannounced race must never
  // read 接受報名 while the page itself says entries are not open
  // (bridge R100, Sapporo).
  var pkgPhase = (function () { var p = entryPhase(r); return (p === 'open' || p === 'ballot-open' || p === 'partial') ? 'open' : p; })();
  routes.forEach(function (rt) { rt._st = rt.main ? rt.phaseStatus : (rt.pkg ? (rt.soldOut ? 'soldout' : pkgPhase) : routeStatusOf(rt)); });
  var rank = { open: 0, partial: 0, upcoming: 1, pending: 2, unannounced: 2, unchecked: 2, closed: 3, soldout: 3 };
  routes.sort(function (a, b) {
    var ra = rank[a._st] !== undefined ? rank[a._st] : 2, rb = rank[b._st] !== undefined ? rank[b._st] : 2;
    if (ra !== rb) return ra - rb;
    if (a._st === 'upcoming') return String(a.openDate || '9999').localeCompare(String(b.openDate || '9999'));
    if (a._st === 'closed' || a._st === 'soldout') return String(b.closeDate || '').localeCompare(String(a.closeDate || ''));
    return 0;
  });
  return routes;
}
function routeWindowTxt(rt, r) {
  if (rt.windowText) return rt.windowText;
  // Bridge Turn 55 (R222 residual): a route already closed whose stored
  // closing date is still in the future (closed early, sold out) must
  // not print that future date as its window end — the row head already
  // chips it 已截止， and the date read as a live deadline (Seville /
  // Rome general-entry rows). A past closing date stays as history.
  // Bridge Turn 46 (R214/R215 residual): a route window date with no
  // verified time says so, like every other surface since Turn 45 —
  // the routes section was the last place still showing bare dates.
  var parts = [];
  if (rt.openDate) { var oSfx = timeSuffix(rt.openTime, rt.openTz, rt.openTzEn, rt.openTimeHkt, rt.openDate); parts.push(fmtMDW(rt.openDate) + oSfx + (oSfx ? '' : (EN ? ' (opening time: not yet announced)' : '（開報時刻：官方未公布）'))); }
  if (rt.closeDate) { var cSfx = timeSuffix(rt.closeTime, rt.closeTz, rt.closeTzEn, rt.closeTimeHkt, rt.closeDate); var cdLeft = cdDaysMs(r ? closeMsForDate(r, rt.closeDate) : null, rt.closeDate); if ((rt._st === 'closed' || rt._st === 'soldout') && cdLeft !== null && cdLeft > 0) { parts.push(EN ? 'Closed' : '已截止'); } else { parts.push(fmtMDW(rt.closeDate) + cSfx + (cSfx ? '' : (EN ? ' (time: not yet announced)' : '（時刻：官方未公布）'))); } }
  var s = parts.join(EN ? ' – ' : ' 至 ');
  if (rt.resultDate) { var rSfx = timeSuffix(rt.resultTime, rt.resultTz, rt.resultTzEn, rt.resultTimeHkt, rt.resultDate); s += (EN ? ' · Results: ' : '；結果公布：') + fmtMDW(rt.resultDate) + rSfx + (rSfx ? '' : (EN ? ' (time: not yet announced)' : '（時刻：官方未公布）')); }
  return s;
}
function routeChip(rt) {
  var st = rt._st;
  if (!st) return '';
  var lbl = '';
  if (st === 'open') lbl = rt.type === 'ballot' ? (EN ? 'Ballot open' : '抽籤中') : (rt.type === 'waitlist' ? (EN ? 'Waiting list open' : '候補名單開放') : (EN ? 'Entries open' : '接受報名'));
  else if (st === 'partial') lbl = EN ? 'Some categories open' : '部分組別接受報名';
  else if (st === 'upcoming') lbl = EN ? 'Not yet open' : '尚未開報';
  else if (st === 'closed') lbl = EN ? 'Closed' : '已截止';
  else if (st === 'soldout') lbl = EN ? 'Sold out' : '已售罄';
  else if (st === 'pending') lbl = EN ? 'Details to be announced' : '詳情待公布';
  else if (st === 'unannounced') lbl = EN ? 'Not yet announced' : '官方未公布';
  else if (st === 'unchecked') lbl = EN ? 'To be confirmed' : '待核實';
  var cls = (st === 'open' || st === 'partial') ? 'b-open' : 'b-tbc';
  if (st === 'closed' || st === 'soldout') cls = 'b-closed';
  return '<span class="badge ' + cls + '">' + lbl + '</span>';
}
function routeNameOf(rt) {
  if (rt.labelZh || rt.labelEn) {
    var lb = EN ? (rt.labelEn || rt.labelZh) : (rt.labelZh || rt.labelEn);
    return String(lb || '').replace(/截止$/, '').replace(/ deadline$/i, '');
  }
  var nm = EN ? (rt.nameEn || rt.nameZh) : (rt.nameZh || rt.nameEn);
  if (!nm) nm = EN ? (ROUTE_TYPE_EN[rt.type] || rt.type || '') : (ROUTE_TYPE_ZH[rt.type] || rt.type || '');
  return nm;
}
function routesHtml(r) {
  var routes = entryRoutesOf(r);
  var em = (KO && r.entryMethodKo) ? r.entryMethodKo : ((JA && r.entryMethodJa) ? r.entryMethodJa : ((EN && r.entryMethodEn) ? r.entryMethodEn : r.entryMethod));
  if (!routes.length && !em) return '';
  var body;
  if (routes.length) {
    body = '<div class="rt-rows">' + routes.map(function (rt) {
      var win = routeWindowTxt(rt, r);
      var note = EN ? (rt.noteEn || rt.noteZh) : (rt.noteZh || rt.noteEn);
      var fee = EN ? (rt.feeEn || rt.feeZh) : (rt.feeZh || rt.feeEn);
      var link = '';
      if (rt.pkg) link = '<div class="rt-link"><a href="/packages#pkg-' + esc(r.sourceKey) + '">' + (EN ? 'Package details' : '套票詳情') + (rt.provider ? '（' + esc(rt.provider) + '）' : '') + '</a></div>';
      else if (rt.url) link = '<div class="rt-link"><a href="' + esc(rt.url) + '" target="_blank" rel="noopener">' + (EN ? 'Official page ↗' : '官方頁面 ↗') + '</a></div>';
      var closedCls = (rt._st === 'closed' || rt._st === 'soldout') ? ' rt-closed' : '';
      return '<div class="rt-row' + closedCls + '"><div class="rt-head"><span class="rt-name">' + esc(routeNameOf(rt)) + '</span>' + routeChip(rt) + '</div>'
        + (win ? '<div class="rt-win">' + esc(win) + '</div>' : '')
        + (note ? '<div class="rt-note">' + esc(note) + '</div>' : '')
        + (fee ? '<div class="rt-fee">' + (EN ? 'Fee: ' : '費用：') + esc(fee) + '</div>' : '')
        + link + '</div>';
    }).join('') + '</div>';
  } else {
    body = '<div class="rt-note">' + esc(em) + '</div>';
  }
  return '<div class="lifecycle" id="rs-routes"><div class="lc-title">' + (EN ? 'Entry routes' : '報名途徑') + '</div>' + body + '</div>';
}
/* Card summary tags: ballot races with two or more supported routes
   get one quiet line (抽籤＋慈善＋套票) — the Plan B at a glance. */
function routeTagsHtml(r) {
  if (r.entryType !== 'ballot') return '';
  var routes = entryRoutesOf(r);
  var seen = {};
  routes.forEach(function (rt) { seen[rt.type] = 1; });
  var order = ['ballot', 'qualifying', 'fcfs', 'charity', 'package', 'tour', 'waitlist', 'member', 'elite'];
  var tags = [];
  order.forEach(function (t) { if (seen[t]) tags.push(EN ? (ROUTE_TAG_EN[t] || t) : (ROUTE_TAG_ZH[t] || t)); });
  if (tags.length < 2) return '';
  return '<div class="rt-tags">' + (EN ? 'Entry routes: ' : '報名途徑：') + tags.join(EN ? ' + ' : '＋') + '</div>';
}
function bindLifecycleButtons() {
  var bs = document.querySelectorAll('[data-lcsend]');
  for (var i = 0; i < bs.length; i++) remEmailPrefill('lcemail-' + bs[i].getAttribute('data-lcsend'));
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () {
    var key = this.getAttribute('data-lcsend');
    var box = document.getElementById('lc-' + key);
    var emailEl = document.getElementById('lcemail-' + key);
    var msg = document.getElementById('lcmsg-' + key);
    var email = emailEl ? emailEl.value.trim() : '';
    if (!emailOk(email)) { if (msg) msg.textContent = EN ? 'That email format looks wrong — please check it.' : '電郵格式不正確，請再檢查。'; return; }
    var stages = [];
    if (box) {
      var cbs = box.querySelectorAll('[data-lcstage]');
      for (var j = 0; j < cbs.length; j++) if (cbs[j].checked) stages.push(cbs[j].getAttribute('data-lcstage'));
    }
    if (!stages.length) { if (msg) msg.textContent = EN ? 'Pick at least one stage.' : '請至少選擇一個階段。'; return; }
    var btn = this;
    btn.disabled = true;
    if (msg) msg.textContent = EN ? 'Saving…' : '儲存中…';
    post('/api/reminders', { email: email, raceKey: key, source: 'lifecycle', stages: stages }).then(function (d) {
      if (d && d.error) { btn.disabled = false; if (msg) msg.textContent = d.error; return; }
      remEmailSet(email);
      try { var done = JSON.parse(localStorage.getItem('allez-reminders') || '[]'); if (done.indexOf(key + ':lc') < 0) done.push(key + ':lc'); localStorage.setItem('allez-reminders', JSON.stringify(done)); } catch (e) {}
      track('reminder_signup', key);
      var lr = RACE_BY_KEY[key];
      var ltxt = '';
      if (lr) {
        var lmap = {};
        lifecycleStages(lr).forEach(function (s) { if (s.date) lmap[s.k] = s.date; });
        var lpairs = [];
        for (var li = 0; li < stages.length; li++) if (lmap[stages[li]]) lpairs.push([stages[li], lmap[stages[li]]]);
        ltxt = stageItemsTxt(lpairs);
      }
      if (ltxt) remDetailSet(key + ':lc', ltxt);
      if (box) box.innerHTML = (lr && ltxt) ? remindConfirmHtml(lr, ltxt) : '<div class="rt">' + (EN ? 'Signed up — we will email you before each stage you picked.' : '已登記 — 我們將於你所選階段前約一星期及前一日以電郵通知。') + '</div>';
    }).catch(function () { btn.disabled = false; if (msg) msg.textContent = EN ? 'Network error — please try again.' : '網絡錯誤，請再試。'; });
  };
}
function bindCardButtons() {
  var gs = document.querySelectorAll('[data-guide]');
  for (var i = 0; i < gs.length; i++) gs[i].onclick = function () {
    var el = document.getElementById('g-' + this.getAttribute('data-guide'));
    el.style.display = el.style.display === 'block' ? 'none' : 'block';
  };
  var dtb = document.querySelectorAll('[data-detail]');
  for (var d0 = 0; d0 < dtb.length; d0++) dtb[d0].onclick = function () {
    var key = this.getAttribute('data-detail');
    var el2 = document.getElementById('d-' + key);
    if (el2) { var open = el2.style.display !== 'block'; el2.style.display = open ? 'block' : 'none'; if (open) showSticky(key); else hideSticky(); }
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
    var pend = aiPending(ans);
    this.disabled = true; var btn = this; var settled = false;
    var to = setTimeout(function () {
      if (settled) return; settled = true; pend.stop();
      ans.style.display = 'block'; ans.textContent = aiTimeoutMsg(); btn.disabled = false;
    }, 40000);
    post('/api/assistant', { key: key, question: q }).then(function (d) {
      if (settled) return; settled = true; clearTimeout(to); pend.stop();
      ans.style.display = 'block';
      ans.innerHTML = d.answer ? fmtAnswer(d.answer) + aiDisclaimerHtml() : '出了問題：' + esc(d.error || '未知錯誤');
      btn.disabled = false;
    }).catch(function () {
      if (settled) return; settled = true; clearTimeout(to); pend.stop();
      ans.textContent = EN ? 'Something went wrong with the connection — please try again.' : '連線出了問題，請再試。'; btn.disabled = false;
    });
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
    // Review bridge R10 (2026-12-20): 已報名 is the stronger state —
    // tapping 想報名 on an entered race used to silently replace
    // 'entered' with 'want', wiping the saved status in one click.
    if (cur && cur.st === 'entered') { /* keep entered */ }
    else if (cur && cur.st === 'want') setListState(k3, null);
    else { setListState(k3, 'want'); track('list_add', k3); }
    var okW = esheetOpenKey();
    renderMine(); render(false); renderHubPreview(); renderHubPkg(); renderHubBeginner(); renderRaceDetail();
    if (okW) esheetOpen(okW);
  };
  var eb = document.querySelectorAll('[data-entered]');
  for (var e2 = 0; e2 < eb.length; e2++) eb[e2].onclick = function () {
    var k4 = this.getAttribute('data-entered');
    var cur2 = listState(k4);
    if (cur2 && cur2.st === 'entered') setListState(k4, null);
    else { setListState(k4, 'entered'); track('entered_mark', k4); }
    // Review bridge R10 (2026-12-20): the full re-render used to wipe
    // the open entry sheet, so the ✓ 已報名 feedback vanished the
    // instant it was tapped. Re-open the sheet so the state shows.
    var okE = esheetOpenKey();
    renderMine(); render(false); renderHubPreview(); renderHubPkg(); renderHubBeginner(); renderRaceDetail();
    if (okE) esheetOpen(okE);
  };
  var shb = document.querySelectorAll('[data-share]');
  for (var h2 = 0; h2 < shb.length; h2++) shb[h2].onclick = function () { shareRace(this.getAttribute('data-share')); };
  var smb = document.querySelectorAll('[data-sharemenu]');
  for (var h3 = 0; h3 < smb.length; h3++) smb[h3].onclick = function () {
    var m = document.getElementById('sm-' + this.getAttribute('data-sharemenu'));
    if (m) m.style.display = (m.style.display === 'none' || !m.style.display) ? 'inline-flex' : 'none';
  };
  var anb = document.querySelectorAll('[data-scrollto]');
  for (var h4 = 0; h4 < anb.length; h4++) anb[h4].addEventListener('click', function () {
    var t = document.getElementById(this.getAttribute('data-scrollto'));
    if (t) setTimeout(function () { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  });
  var scb = document.querySelectorAll('[data-sharecard]');
  for (var s9 = 0; s9 < scb.length; s9++) scb[s9].onclick = function () { raceShareCard(this.getAttribute('data-sharecard'), this); };
  var wab = document.querySelectorAll('[data-washare]');
  for (var w2 = 0; w2 < wab.length; w2++) wab[w2].onclick = function () { shareWhatsApp(this.getAttribute('data-washare')); };
  var tgb = document.querySelectorAll('[data-tgshare]');
  for (var tg2 = 0; tg2 < tgb.length; tg2++) tgb[tg2].onclick = function () { shareTelegram(this.getAttribute('data-tgshare')); };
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
  var ub = document.querySelectorAll('[data-substar]');
  for (var u2 = 0; u2 < ub.length; u2++) ub[u2].onclick = function () {
    var box = document.querySelector('[data-subbox="' + this.getAttribute('data-subfield') + '-' + this.getAttribute('data-subkey') + '"]');
    if (!box) return;
    var v = parseInt(this.getAttribute('data-substar'), 10);
    box.setAttribute('data-val', String(v));
    var bs = box.querySelectorAll('[data-substar]');
    for (var b3 = 0; b3 < bs.length; b3++) bs[b3].className = parseInt(bs[b3].getAttribute('data-substar'), 10) <= v ? 'on' : '';
  };
  var chips = document.querySelectorAll('[data-cmtchip]');
  for (var c0 = 0; c0 < chips.length; c0++) chips[c0].onclick = function () {
    var k = this.getAttribute('data-cmtkey');
    var ta = document.getElementById('cmttext-' + k);
    if (!ta) return;
    var starter = this.getAttribute('data-cmtchip');
    var cur = ta.value.replace(/\\s+$/, '');
    ta.value = cur ? cur + ' ' + starter : starter;
    try { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}
  };
  var rts = document.querySelectorAll('[data-cmtrate]');
  for (var r0 = 0; r0 < rts.length; r0++) rts[r0].onclick = function () {
    var m = document.getElementById('cmtmore-' + this.getAttribute('data-cmtrate'));
    if (m) m.className = m.className === 'cmtmore open' ? 'cmtmore' : 'cmtmore open';
  };
  var nms = document.querySelectorAll('input[id^="cmtname-"]');
  for (var nm0 = 0; nm0 < nms.length; nm0++) {
    try { var savedNm = localStorage.getItem('allez-cmtname') || ''; if (savedNm && !nms[nm0].value) nms[nm0].value = savedNm; } catch (e) {}
  }
  var ps = document.querySelectorAll('[data-cmtpost]');
  for (var n = 0; n < ps.length; n++) ps[n].onclick = function () {
    var key = this.getAttribute('data-cmtpost');
    var name = document.getElementById('cmtname-' + key).value;
    var tagEl = document.getElementById('cmttag-' + key);
    var tag = tagEl ? tagEl.value : '';
    var bandEl = document.getElementById('cmtband-' + key);
    var band = bandEl ? bandEl.value : '';
    var segEl = document.getElementById('cmtseg-' + key);
    var seg = segEl ? segEl.value : '';
    var text = document.getElementById('cmttext-' + key).value;
    var starBox = document.getElementById('cmtstars-' + key);
    var rating = starBox ? parseInt(starBox.getAttribute('data-val') || '0', 10) : 0;
    var msg = document.getElementById('cmtmsg-' + key);
    var btn = this;
    if (!text.trim()) { msg.textContent = '請先寫下一句。'; return; }
    var subs = { course: subVal(key, 'course'), water: subVal(key, 'water'), bags: subVal(key, 'bags'), transport: subVal(key, 'transport') };
    btn.disabled = true; msg.textContent = '刊登中…';
    post('/api/comments', { raceId: key, name: name, tag: tag, band: band, seg: seg, text: text, rating: rating, subs: subs }).then(function (d) {
      btn.disabled = false;
      if (d.error) { msg.textContent = d.error; return; }
      msg.textContent = '多謝你的留言！';
      try { if (name && name.trim()) localStorage.setItem('allez-cmtname', name.trim().slice(0, 30)); } catch (e) {}
      document.getElementById('cmttext-' + key).value = '';
      ['course', 'water', 'bags', 'transport'].forEach(function (f) { var bx = document.querySelector('[data-subbox="' + f + '-' + key + '"]'); if (bx) { bx.setAttribute('data-val', '0'); var bb = bx.querySelectorAll('[data-substar]'); for (var z = 0; z < bb.length; z++) bb[z].className = ''; } });
      if (bandEl) bandEl.value = '';
      if (segEl) segEl.value = '';
      if (starBox) { starBox.setAttribute('data-val', '0'); var sbtns = starBox.querySelectorAll('[data-star]'); for (var r2 = 0; r2 < sbtns.length; r2++) sbtns[r2].className = ''; }
      track('post_comment');
      loadComments(key);
    }).catch(function () { btn.disabled = false; msg.textContent = '連線出了問題，請再試。'; });
  };
  bindReminderButtons();
  bindLifecycleButtons();
  bindNotifyButtons();
  bindActionExtras();
  bindOneTapButtons();
  lazyStars();
}

/* ---------- entry action sheet (2026-12-17) ----------
   The 報名 button opens the sheet; backdrop / ✕ / Esc close it and
   focus returns to the opener. The sheet's reminder row never forks
   the signup: when the page already carries a reminder form for
   the race (the want prompt, the ballot-cycle form or the
   next-edition block) it closes the sheet and scrolls there; only
   otherwise does it open its own inline form in the sheet. */
var ES_LAST_FOCUS = null;
var ES_KEYS_BOUND = false;
function esheetOpen(key, opener) {
  var sh = document.getElementById('es-' + key);
  if (!sh) return;
  ES_LAST_FOCUS = opener || document.activeElement || null;
  sh.classList.add('open');
  sh.setAttribute('aria-hidden', 'false');
  var x = sh.querySelector('.es-x');
  if (x) { try { x.focus(); } catch (e) {} }
}
function esheetClose(key) {
  var sh = document.getElementById('es-' + key);
  if (!sh) return;
  sh.classList.remove('open');
  sh.setAttribute('aria-hidden', 'true');
  if (ES_LAST_FOCUS) { try { ES_LAST_FOCUS.focus(); } catch (e) {} ES_LAST_FOCUS = null; }
}
function esheetOpenKey() {
  var open = document.querySelector('.esheet.open');
  return open ? open.id.replace('es-', '') : '';
}
function bindActionExtras() {
  var op = document.querySelectorAll('[data-esheet]');
  for (var i = 0; i < op.length; i++) op[i].onclick = function () { esheetOpen(this.getAttribute('data-esheet'), this); };
  var cl = document.querySelectorAll('[data-esclose]');
  for (var j = 0; j < cl.length; j++) cl[j].onclick = function () { esheetClose(this.getAttribute('data-esclose')); };
  var rm = document.querySelectorAll('[data-esremind]');
  for (var k = 0; k < rm.length; k++) rm[k].onclick = function () { esRemindOpen(this.getAttribute('data-esremind')); };
  var ep = document.querySelectorAll('[data-entrypack]');
  for (var n = 0; n < ep.length; n++) ep[n].onclick = function () { entryPackSend(this); };
  var sh2 = document.querySelectorAll('[data-esshare]');
  for (var s = 0; s < sh2.length; s++) sh2[s].onclick = function () {
    var m = document.getElementById('esm-' + this.getAttribute('data-esshare'));
    if (m) m.style.display = m.style.display === 'inline-flex' ? 'none' : 'inline-flex';
  };
  var gt = document.querySelectorAll('.esheet [data-esgoto]');
  for (var g = 0; g < gt.length; g++) gt[g].addEventListener('click', function () {
    var target = this.getAttribute('data-esgoto');
    var key = esheetOpenKey();
    if (key) esheetClose(key);
    if (target) setTimeout(function () { var t = document.getElementById(target); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 80);
  });
  if (!ES_KEYS_BOUND) {
    ES_KEYS_BOUND = true;
    document.addEventListener('keydown', function (e) {
      var key = esheetOpenKey();
      if (!key) return;
      if (e.key === 'Escape') { esheetClose(key); return; }
      if (e.key !== 'Tab') return;
      var panel = document.querySelector('#es-' + key + ' .es-panel');
      if (!panel) return;
      var f = panel.querySelectorAll('button, a[href], input, [tabindex]');
      var vis = [];
      for (var q = 0; q < f.length; q++) if (f[q].offsetParent !== null || f[q] === document.activeElement) vis.push(f[q]);
      if (!vis.length) return;
      var first = vis[0], last = vis[vis.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); try { last.focus(); } catch (err) {} }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); try { first.focus(); } catch (err) {} }
    });
  }
}
/* ---------- one-tap reminder signup for members (2026-12-17,
   addition 3) ----------
   A signed-in member never re-types their email: the signup posts
   the account email to the existing reminder endpoint with the
   race's applicable future stages (same stage names the lifecycle
   form uses; the server derives the dates). Offered in the card
   prompt right after a member adds the race to their list, and in
   the action sheet's reminder row. Guests keep the email form. */
function oneTapStages(r) {
  var out = [];
  var seen = {};
  lifecycleStages(r).forEach(function (s) {
    if (s.date && daysToDate(s.date) !== null && daysToDate(s.date) >= 0 && !seen[s.k]) { seen[s.k] = 1; out.push(s.k); }
  });
  if (!entryWindow(r) && r.entryDeadline && r.entryDeadline !== r.ballotCloseDate && daysToDate(r.entryDeadline) !== null && daysToDate(r.entryDeadline) >= 0 && !seen['deadline']) out.push('deadline');
  return out;
}
function oneTapLabel(stages) {
  if (stages.length === 1 && stages[0] === 'deadline') return EN ? 'Remind me about a week before and 1 day before the deadline' : '截止前約一星期及前一日提我';
  if (stages.length === 1 && stages[0] === 'open') return EN ? 'Remind me about a week before and 1 day before entries open' : '開報前約一星期及前一日提我';
  return EN ? 'Remind me about a week before and 1 day before each stage' : '各階段前約一星期及前一日提我';
}
function oneTapHtml(key, r, suffix) {
  var boxId = 'onetap-' + key + '-' + suffix;
  return '<div class="remindbox" id="' + boxId + '"><div class="rt">' + (EN ? 'Reminders to ' + esc(MEMBER.email) + ' — one tap, no typing:' : '提醒寄到 ' + esc(MEMBER.email) + '，一撳登記，唔使打字：') + '</div>'
    + '<div class="rowin"><button type="button" class="btn btn-red" data-onetap="' + key + '" data-otbox="' + boxId + '">' + oneTapLabel(oneTapStages(r)) + '</button></div>'
    + '<div class="rmsg" id="' + boxId + 'msg"></div>' + remindFineHtml() + '</div>';
}
function bindOneTapButtons() {
  var bs = document.querySelectorAll('[data-onetap]');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { oneTapSubmit(this); };
}
function oneTapSubmit(btn) {
  var key = btn.getAttribute('data-onetap');
  var boxId = btn.getAttribute('data-otbox');
  var r = RACE_BY_KEY[key];
  if (!r || typeof MEMBER === 'undefined' || !MEMBER) return;
  var stages = oneTapStages(r);
  if (!stages.length) return;
  var msg = document.getElementById(boxId + 'msg');
  btn.disabled = true;
  if (msg) msg.textContent = EN ? 'Saving…' : '儲存中…';
  var src = (stages.indexOf('ballotClose') >= 0 || stages.indexOf('results') >= 0) ? 'lifecycle' : 'want';
  post('/api/reminders', { email: MEMBER.email, raceKey: key, source: src, stages: stages }).then(function (d) {
    if (d && d.error) { btn.disabled = false; if (msg) msg.textContent = d.error; return; }
    try { var done = JSON.parse(localStorage.getItem('allez-reminders') || '[]'); if (done.indexOf(key) < 0) done.push(key); if (src === 'lifecycle' && done.indexOf(key + ':lc') < 0) done.push(key + ':lc'); localStorage.setItem('allez-reminders', JSON.stringify(done)); } catch (e) {}
    track('reminder_signup', key);
    var conf = '<p>' + (EN ? '✓ Reminders on — we will email ' + esc(MEMBER.email) + ' about a week before and 1 day before each stage.' : '✓ 已登記 — 會於每個階段前約一星期及前一日電郵到 ' + esc(MEMBER.email) + '。') + '</p>';
    var box = document.getElementById(boxId);
    if (box) box.innerHTML = conf;
    var area = document.getElementById('mremind-' + key);
    if (area && area.style.display !== 'none' && boxId !== 'onetap-' + key + '-s') area.innerHTML = conf;
  }).catch(function () { btn.disabled = false; if (msg) msg.textContent = EN ? 'Network error — please try again.' : '網絡錯誤，請再試。'; });
}
function esRemindOpen(key) {
  var rr = RACE_BY_KEY[key];
  if (typeof MEMBER !== 'undefined' && MEMBER && rr && !reminderDone(key) && oneTapStages(rr).length) {
    var marea = document.getElementById('mremind-' + key);
    if (marea) {
      if (marea.style.display !== 'none' && marea.innerHTML) { marea.style.display = 'none'; return; }
      marea.style.display = 'block';
      marea.innerHTML = oneTapHtml(key, rr, 's');
      bindOneTapButtons();
      return;
    }
  }
  var ids = ['remind-' + key, 'lc-' + key, 'notifyform-' + key];
  for (var i = 0; i < ids.length; i++) {
    var el = document.getElementById(ids[i]);
    if (el) {
      esheetClose(key);
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (ids[i] === 'notifyform-' + key) { var nb = document.querySelector('[data-notify="' + key + '"]'); if (nb) nb.click(); }
      return;
    }
  }
  var area = document.getElementById('mremind-' + key);
  if (!area) return;
  if (area.style.display !== 'none') { area.style.display = 'none'; return; }
  area.style.display = 'block';
  if (reminderDone(key)) {
    var rr0 = RACE_BY_KEY[key];
    area.innerHTML = '<p>' + (EN ? '✓ Reminders already on for ' + (rr0 ? esc(dispName(rr0)) : '') + '.' : '✓ 已登記「' + (rr0 ? esc(dispName(rr0)) : '') + '」的提醒。') + '</p>';
    return;
  }
  area.innerHTML = '<div class="rt" style="margin-bottom:8px">' + (EN ? 'We will email you about a week before and 1 day before each key date of this race.' : '我們將於這場賽事每個關鍵日期前約一星期及前一日以電郵通知。') + '</div>'
    + emailLabel('mremindemail-' + key)
    + '<div class="rowin"><input type="email" id="mremindemail-' + key + '" placeholder="' + (EN ? 'Your email' : '你的電郵') + '" autocomplete="email">'
    + '<button type="button" class="btn btn-red" data-mremindsend="' + key + '">' + (EN ? 'Sign up' : '登記') + '</button></div>'
    + '<div class="rmsg" id="mremindmsg-' + key + '"></div>' + remindFineHtml();
  remEmailPrefill('mremindemail-' + key);
  var sb = document.querySelector('[data-mremindsend="' + key + '"]');
  if (sb) sb.onclick = function () { moreRemindSubmit(key); };
}
function moreRemindSubmit(key) {
  var emailEl = document.getElementById('mremindemail-' + key);
  var msg = document.getElementById('mremindmsg-' + key);
  var email = emailEl ? emailEl.value.trim() : '';
  if (!emailOk(email)) { if (msg) msg.textContent = EN ? 'That email format looks wrong — please check it.' : '電郵格式不正確，請再檢查。'; return; }
  var btn = document.querySelector('[data-mremindsend="' + key + '"]');
  if (btn) btn.disabled = true;
  if (msg) msg.textContent = EN ? 'Saving…' : '儲存中…';
  post('/api/reminders', { email: email, raceKey: key, source: 'more' }).then(function (d) {
    if (d && d.error) { if (btn) btn.disabled = false; if (msg) msg.textContent = d.error; return; }
    remEmailSet(email);
    try { var done = JSON.parse(localStorage.getItem('allez-reminders') || '[]'); if (done.indexOf(key) < 0) done.push(key); localStorage.setItem('allez-reminders', JSON.stringify(done)); } catch (e) {}
    track('reminder_signup', key);
    var area = document.getElementById('mremind-' + key);
    var rr = RACE_BY_KEY[key];
    if (area) area.innerHTML = '<p>' + (EN ? '✓ Signed up — reminders for ' + (rr ? esc(dispName(rr)) : '') + ' will be emailed about a week before and 1 day before each key date.' : '✓ 已登記 — 「' + (rr ? esc(dispName(rr)) : '') + '」的提醒會於每個關鍵日期前約一星期及前一日以電郵寄出。') + '</p>';
  }).catch(function () { if (btn) btn.disabled = false; if (msg) msg.textContent = EN ? 'Network error — please try again.' : '網絡錯誤，請再試。'; });
}
/* Entry pack by email: members only. A guest tap shows the sign-in
   prompt in place and sends NO request; the sign-in link returns to
   this race with the sheet reopened (?esheet=1). A member tap posts
   once and the confirmation line reports exactly what the server
   answered (sent / rate-limited / mail unavailable), never a fake
   success. The server counts successful sends (entry_pack_sent);
   the client does not beacon its own count. */
function entryPackSend(btn) {
  var key = btn.getAttribute('data-entrypack');
  var area = document.getElementById('ep-' + key);
  if (!area) return;
  var loginHtml = '<p>' + (EN ? 'Members only — sign in and the entry details will be emailed to your account email. ' : '登入後可用 — 登入後，報名詳情會寄到你的帳戶電郵。') + '<a href="/account?next=' + encodeURIComponent('/race/' + key + '?esheet=1') + '" style="color:var(--accent);font-weight:700">' + (EN ? 'Sign in / Register' : '登入／註冊') + '</a></p>';
  if (typeof MEMBER !== 'undefined' && MEMBER) { entryPackPost(btn, key, area, loginHtml); return; }
  // MEMBER resolves asynchronously at boot; confirm once before
  // treating the visitor as a guest.
  area.innerHTML = '<p>' + (EN ? 'Checking…' : '確認中…') + '</p>';
  memberFetch('/api/auth/me').then(function (d) {
    if (d && d.user) { MEMBER = d.user; entryPackPost(btn, key, area, loginHtml); }
    else area.innerHTML = loginHtml;
  }).catch(function () { area.innerHTML = loginHtml; });
}
function entryPackPost(btn, key, area, loginHtml) {
  btn.disabled = true;
  area.innerHTML = '<p>' + (EN ? 'Sending…' : '傳送中…') + '</p>';
  post('/api/entry-pack', { raceKey: key }).then(function (d) {
    btn.disabled = false;
    if (d && d.ok && d.sent) {
      area.innerHTML = '<p>' + (EN ? '✓ Entry details sent to ' + esc(MEMBER.email) + ' — check your inbox.' : '✓ 報名詳情已寄到 ' + esc(MEMBER.email) + '，請查看收件箱。') + '</p>';
    } else if (d && d.error === 'not_logged_in') {
      area.innerHTML = loginHtml;
    } else if (d && d.error === 'rate_limited') {
      area.innerHTML = '<p>' + (EN ? 'The entry details for this race were emailed recently — please try again later.' : '這場賽事的報名詳情剛寄出不久，請稍後再試。') + '</p>';
    } else if (d && d.error === 'mail_unavailable') {
      area.innerHTML = '<p>' + (EN ? 'Email is not available right now — please try again later.' : '電郵功能暫時未能使用，請稍後再試。') + '</p>';
    } else {
      area.innerHTML = '<p>' + (EN ? 'Something went wrong — please try again.' : '出了問題，請再試。') + '</p>';
    }
  }).catch(function () { btn.disabled = false; area.innerHTML = '<p>' + (EN ? 'Network error — please try again.' : '網絡錯誤，請再試。') + '</p>'; });
}

/* ---------- lazy star summary on card faces (existing comments endpoint) ---------- */
var starObs = null;
function lazyStars() {
  var els = document.querySelectorAll('[data-starsfor]');
  if (!els.length) return;
  function fill(el) {
    if (el.getAttribute('data-done')) return;
    el.setAttribute('data-done', '1');
    var key = el.getAttribute('data-starsfor');
    fetch('/api/comments?raceId=' + encodeURIComponent(key)).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ratingCount) el.innerHTML = '<span class="stars">' + starsStr(Math.round(d.ratingAvg)) + '</span> ' + Number(d.ratingAvg).toFixed(1) + '（' + d.ratingCount + ' 則留言）';
    }).catch(function () {});
  }
  if (!('IntersectionObserver' in window)) { for (var i = 0; i < els.length; i++) fill(els[i]); return; }
  if (!starObs) {
    starObs = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) if (entries[j].isIntersecting) { fill(entries[j].target); starObs.unobserve(entries[j].target); }
    }, { rootMargin: '200px' });
  }
  for (var k = 0; k < els.length; k++) if (!els[k].getAttribute('data-done')) starObs.observe(els[k]);
}

/* ---------- mobile sticky action bar (shown while a race detail is open) ---------- */
function stickyEl() {
  var bar = document.getElementById('stickybar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'stickybar'; document.body.appendChild(bar); }
  return bar;
}
function showSticky(key) {
  var r = RACE_BY_KEY[key];
  if (!r) return;
  var bar = stickyEl();
  var lst = listState(key);
  var wantOn = !!(lst && lst.st === 'want');
  // Design build (item 3): the primary action follows the race's
  // stage — enter now / reminder for the opening / reminder for the
  // ballot result / next edition or Plan B once it is over. The
  // reminder labels open the entry sheet, whose first row is that
  // exact signup; nothing here gates a core action.
  var primary = '';
  if (entryLive(r) && r.sourceUrl) {
    primary = '<a class="btn btn-red" href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + esc(key) + '" style="text-decoration:none">' + (entryPhase(r) === 'ballot-open' ? (EN ? 'Enter ballot ↗' : '去抽籤 ↗') : (EN ? 'Enter ↗' : '去報名 ↗')) + '</a>';
  } else if (raceFinished(r)) {
    var ne = nextEditionOf(r);
    if (postRaceHtml(r)) primary = '<a class="btn btn-red" href="#rs-post" style="text-decoration:none">' + (EN ? 'Results & photos' : '賽後資料') + '</a>';
    else if (ne) primary = '<a class="btn btn-red" href="/race/' + esc(ne.sourceKey) + '" style="text-decoration:none">' + (EN ? 'Next edition →' : '下屆賽事 →') + '</a>';
    else if (planBFor(r).length) primary = '<a class="btn btn-red" href="#planb" style="text-decoration:none">' + (EN ? 'Plan B options' : 'Plan B 後備選擇') + '</a>';
  } else {
    var ph = entryPhase(r);
    var lbl;
    if (ph === 'closed' && r.entryType === 'ballot' && r.ballotResultDate && daysToDate(r.ballotResultDate) !== null && daysToDate(r.ballotResultDate) >= 0) lbl = EN ? 'Remind me — ballot result' : '登記結果提醒';
    else if (ph === 'closed') lbl = EN ? 'Remind me — next edition' : '登記下屆開報提醒';
    else lbl = EN ? 'Remind me when entries open' : '登記開報提醒';
    primary = '<button class="btn btn-red" data-sb-sheet="' + esc(key) + '">' + lbl + '</button>';
  }
  bar.innerHTML = '<span class="sb-name">' + esc(dispName(r)) + '</span>'
    + '<button class="btn btn-line" data-sb-want="' + esc(key) + '">' + (wantOn ? '✓ 想報名' : '想報名') + '</button>'
    + primary;
  bar.classList.add('show');
  var wb2 = bar.querySelector('[data-sb-want]');
  if (wb2) wb2.onclick = function () {
    var k = this.getAttribute('data-sb-want');
    var cur = listState(k);
    if (cur && cur.st === 'want') setListState(k, null); else { setListState(k, 'want'); track('list_add', k); }
    renderMine(); render(false); renderRaceDetail(); showSticky(k);
  };
  var sb2 = bar.querySelector('[data-sb-sheet]');
  if (sb2) sb2.onclick = function () { esheetOpen(this.getAttribute('data-sb-sheet'), null); };
}
function hideSticky() { var bar = document.getElementById('stickybar'); if (bar) bar.classList.remove('show'); }

/* ---------- share (Web Share API, WhatsApp fallback) ---------- */
function shareParts(key) {
  var r = RACE_BY_KEY[key];
  if (!r) return null;
  var when = r.startDate ? fmtMDW(r.startDate) : dateTbc(r);
  var _p = entryPhase(r);
  var hook = _p === 'partial' ? '部分組別仍可報名' : (_p === 'open' || _p === 'ballot-open') ? '還來得及報名' : (_p === 'upcoming' ? (entryWindow(r) ? entryWindowText(r) : '尚未開報') : (_p === 'closed' ? '報名已經截止，留意下屆' : '報名詳情留意官方公布'));
  var text = '我看中了這場比賽：' + (r.nameZh || r.nameEn || '') + '（' + when + (r.venue ? ' · ' + r.venue : '') + '）— ' + hook + '。一起去？詳情在 ALLEZ：';
  var url = location.origin + '/race/' + encodeURIComponent(key);
  return { text: text, url: url };
}
function shareRace(key) {
  var p = shareParts(key);
  if (!p) return;
  track('share_click', key);
  if (navigator.share) { navigator.share({ title: 'ALLEZ', text: p.text, url: p.url }).catch(function () {}); }
  else { window.open('https://wa.me/?text=' + encodeURIComponent(p.text + ' ' + p.url), '_blank'); }
}
function shareWhatsApp(key) {
  var p = shareParts(key);
  if (!p) return;
  track('share_whatsapp', key);
  window.open('https://wa.me/?text=' + encodeURIComponent(p.text + ' ' + p.url), '_blank');
}
function shareTelegram(key) {
  var p = shareParts(key);
  if (!p) return;
  track('share_telegram', key);
  window.open('https://t.me/share/url?url=' + encodeURIComponent(p.url) + '&text=' + encodeURIComponent(p.text), '_blank');
}

/* ---------- share card: a branded image card made on the device ----------
   Turns a calculator result (or a race) into a 1080x1350 PNG the visitor
   can download or share. Only the visitor's own numbers go on the card
   and generation is fully client-side — nothing is uploaded. Colours and
   the wordmark follow the OG-card language in server.js (ogSvg). */
function scPad2(n) { return (n < 10 ? '0' : '') + n; }
function scToday() { var hp = hkTodayParts(); return hp[0] + '-' + scPad2(hp[1]) + '-' + scPad2(hp[2]); }
function scFit(ctx, text, maxW, px, weight) {
  var s = px;
  ctx.font = weight + ' ' + s + 'px sans-serif';
  while (s > 22 && ctx.measureText(text).width > maxW) { s -= 2; ctx.font = weight + ' ' + s + 'px sans-serif'; }
  return s;
}
function scWrap(ctx, text, maxW, px, weight, maxLines) {
  ctx.font = weight + ' ' + px + 'px sans-serif';
  var lines = [], cur = '';
  for (var i = 0; i < text.length; i++) {
    var t = cur + text.charAt(i);
    if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = text.charAt(i); if (lines.length >= maxLines) return lines; }
    else cur = t;
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}
function shareCardDraw(spec) {
  var cv = document.createElement('canvas');
  cv.width = 1080; cv.height = 1350;
  var ctx = null;
  try { ctx = cv.getContext ? cv.getContext('2d') : null; } catch (e) {}
  if (!ctx) return null;
  ctx.fillStyle = '#10130e'; ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = '#d92323'; ctx.fillRect(0, 0, 1080, 16);
  ctx.fillStyle = '#f5f7f1'; ctx.font = '900 96px Archivo, sans-serif';
  ctx.fillText('ALLEZ', 72, 176);
  var aw = ctx.measureText('ALLEZ').width;
  ctx.fillStyle = '#d92323'; ctx.fillText('.', 78 + aw, 176);
  ctx.fillStyle = '#ff6b64'; ctx.font = '700 30px sans-serif';
  ctx.fillText(spec.kicker || '', 74, 234);
  var y = 336;
  ctx.fillStyle = '#f5f7f1';
  var tl = scWrap(ctx, spec.title || '', 936, 62, '800', 2);
  for (var i = 0; i < tl.length; i++) { ctx.fillText(tl[i], 72, y); y += 80; }
  ctx.fillStyle = '#d92323'; ctx.fillRect(72, y - 54, 120, 8);
  y += 62;
  var lines = spec.lines || [];
  var vh = lines.length > 5 ? 50 : 58, bh = lines.length > 5 ? 102 : 118;
  for (var j = 0; j < lines.length && y < 1050; j++) {
    ctx.fillStyle = '#c9cdc2'; ctx.font = '400 32px sans-serif';
    ctx.fillText(lines[j].k, 72, y);
    ctx.fillStyle = '#f5f7f1';
    var used = scFit(ctx, lines[j].v, 936, vh, '800');
    ctx.fillText(lines[j].v, 72, y + used + 16);
    y += bh;
  }
  if (spec.note) {
    ctx.fillStyle = '#c9cdc2';
    var nl = scWrap(ctx, spec.note, 936, 27, '400', 2);
    for (var m = 0; m < nl.length; m++) ctx.fillText(nl[m], 72, 1150 + m * 38);
  }
  ctx.fillStyle = '#c9cdc2'; ctx.font = '400 29px sans-serif';
  ctx.fillText((EN ? 'Generated ' : '生成日期：') + (EN ? scToday() : fmtDateYMD(scToday())), 72, 1244);
  ctx.fillStyle = '#ff6b64'; ctx.font = '800 46px Archivo, sans-serif';
  ctx.fillText('allez.hk', 72, 1306);
  return cv;
}
function shareCardOpen(anchorEl, spec) {
  if (!anchorEl) return;
  track('share_card');
  var old = document.getElementById('share-card-box');
  if (old && old.parentNode) old.parentNode.removeChild(old);
  var box = document.createElement('div');
  box.setAttribute('id', 'share-card-box'); box.className = 'answer'; box.style.display = 'block'; box.style.marginTop = '12px';
  if (anchorEl.parentNode) anchorEl.parentNode.insertBefore(box, anchorEl.nextSibling);
  else anchorEl.appendChild(box);
  var cv = shareCardDraw(spec);
  if (!cv || !cv.toDataURL) { box.innerHTML = '<p style="font-size:13.5px;color:var(--dim)">' + (EN ? 'Your browser cannot create the image card here.' : '此瀏覽器未能在此生成圖卡。') + '</p>'; return; }
  var url = cv.toDataURL('image/png');
  var fname = 'allez-' + (spec.fname || 'card') + '.png';
  box.innerHTML = '<img src="' + url + '" alt="" style="max-width:300px;width:100%;border-radius:12px;display:block">'
    + '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">'
    + '<a class="btn btn-red" href="' + url + '" download="' + fname + '" style="text-decoration:none">' + (EN ? 'Download card' : '下載圖卡') + '</a>'
    + '<button type="button" class="btn btn-line" id="share-card-share">' + (EN ? 'Share…' : '分享…') + '</button></div>';
  var sb = document.getElementById('share-card-share');
  if (sb) sb.addEventListener('click', function () {
    var done = false;
    function fallback() { if (done) return; done = true; if (navigator.share) navigator.share({ title: 'ALLEZ', text: spec.title || 'ALLEZ', url: location.origin + '/' }).catch(function () {}); }
    try {
      if (cv.toBlob && navigator.canShare && typeof File !== 'undefined') {
        cv.toBlob(function (blob) {
          if (!blob) { fallback(); return; }
          var f = new File([blob], fname, { type: 'image/png' });
          var payload = { files: [f], title: 'ALLEZ' };
          if (navigator.canShare(payload)) { done = true; navigator.share(payload).catch(function () {}); }
          else fallback();
        }, 'image/png');
      } else fallback();
    } catch (e) { fallback(); }
  });
}
function shareCardBtn(anchorId, spec) {
  var anchor = document.getElementById(anchorId);
  if (!anchor) return;
  var oldB = document.getElementById('share-card-btnrow');
  if (oldB && oldB.parentNode) oldB.parentNode.removeChild(oldB);
  var oldX = document.getElementById('share-card-box');
  if (oldX && oldX.parentNode) oldX.parentNode.removeChild(oldX);
  var row = document.createElement('div');
  row.setAttribute('id', 'share-card-btnrow');
  row.style.marginTop = '12px';
  row.innerHTML = '<button type="button" class="btn btn-line" id="share-card-open">' + (EN ? 'Share result card' : '分享結果卡') + '</button>'
    + ' <span style="font-size:12.5px;color:var(--dim)">' + (EN ? 'Make an image card from this result — save it or share it.' : '把這個結果製成圖卡，可儲存或分享。') + '</span>';
  if (anchor.parentNode) anchor.parentNode.insertBefore(row, anchor.nextSibling);
  else anchor.appendChild(row);
  document.getElementById('share-card-open').addEventListener('click', function () { shareCardOpen(row, spec); });
}
function phaseText(r) {
  if (raceFinished(r)) return EN ? 'Finished' : '已完賽';
  var p = entryPhase(r);
  if (p === 'open') return EN ? 'Open for entries' : '接受報名中';
  if (p === 'partial') return EN ? 'Some distances open' : '部分組別接受報名';
  if (p === 'ballot-open') return EN ? 'Ballot in progress' : '抽籤進行中';
  if (p === 'upcoming') return EN ? 'Entries not yet open' : '尚未開報';
  if (p === 'closed') return EN ? 'Entries closed' : '報名已截止';
  if (p === 'unannounced') return EN ? 'Not yet announced' : '官方未公布';
  return EN ? 'To be confirmed' : '待核實';
}
function raceShareCard(key, btn) {
  var r = RACE_BY_KEY[key];
  if (!r || !btn) return;
  var lines = [];
  lines.push({ k: EN ? 'Date' : '日期', v: r.startDate ? fmtMDW(r.startDate) : dateTbc(r) });
  var ven = dispVenue(r);
  if (ven) lines.push({ k: EN ? 'Venue' : '地點', v: ven });
  lines.push({ k: EN ? 'Entry status' : '報名狀態', v: phaseText(r) });
  var a = cdAction(r);
  if (a) lines.push({ k: a.kind === 'open' ? (EN ? 'Entries open' : '開報') : (a.kind === 'ballot' ? (EN ? 'Ballot closes' : '抽籤截止') : (EN ? 'Entry deadline' : '報名截止')), v: (a.kind === 'open' && entryWindow(r)) ? entryWindowText(r) : fmtMDW(a.date) });
  if (!entryWindow(r) && r.entryDeadline && (!a || a.date !== r.entryDeadline)) lines.push({ k: EN ? 'Entry deadline' : '報名截止', v: fmtMDW(r.entryDeadline) });
  shareCardOpen(btn.parentNode, { kicker: EN ? 'ALLEZ RACE CARD' : 'ALLEZ 賽事卡', title: dispName(r), lines: lines, fname: 'race-' + key });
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
/* ---------- /my compare: 2-3 list races side by side ----------
   Facts only: every cell and every editorial line is computed from
   stored, verified fields of the compared races themselves. */
var CMP = {};
try { (JSON.parse(localStorage.getItem('allez-compare') || '[]')).forEach(function (k) { CMP[k] = 1; }); } catch (e) {}
function cmpSave() { try { localStorage.setItem('allez-compare', JSON.stringify(Object.keys(CMP))); } catch (e) {} }
function cmpPickHtml(key) {
  return '<label class="cmp-pick"><input type="checkbox" data-cmp="' + esc(key) + '"' + (CMP[key] ? ' checked' : '') + '> ' + (EN ? 'Compare' : '對照') + '</label>';
}
function cmpSectionHtml(listKeys) {
  var sel = listKeys.filter(function (k) { return CMP[k] && RACE_BY_KEY[k]; });
  var h = '<div class="mine-gt" style="margin-top:16px">' + (EN ? 'Compare races' : '賽事對照') + '</div>';
  if (sel.length < 2) {
    h += '<p style="font-size:13.5px;color:var(--dim)">' + (EN ? 'Tick “Compare” on two or three races in your list to see them side by side.' : '在清單內勾選兩至三場賽事的「對照」，即可並排比較。') + '</p>';
    return h;
  }
  var rs = sel.map(function (k) { return RACE_BY_KEY[k]; });
  function dlOf(r) { return r.entryDeadline || (r.entryType === 'ballot' ? r.ballotCloseDate : null); }
  function methodLbl(r) { var m = entryMethodKind(r); return m === 'lottery' ? (EN ? 'Ballot' : '抽籤') : (m === 'fcfs' ? (EN ? 'First come, first served' : '先到先得') : (KO && r.entryMethodKo ? r.entryMethodKo : (JA && r.entryMethodJa ? r.entryMethodJa : (EN && r.entryMethodEn ? r.entryMethodEn : (r.entryMethod || (EN ? 'To be confirmed' : '待確認')))))); }
  function feeCell(r) { var t = feeText(r); if (!t) return EN ? 'To be confirmed' : '待確認'; var fh = feeHkdOf(r); var cur = feeHkd(r); if (fh && cur && cur[1] !== 'HKD') t += (EN ? ' (≈ HK$' : '（約 HK$') + Math.round(fh) + (EN ? ')' : '）'); return esc(t); }
  function reqCell(r) {
    if (QUAL_STD[r.sourceKey]) return esc((EN ? QUAL_STD[r.sourceKey].en : QUAL_STD[r.sourceKey].zh) + (EN ? ' qualifying standard applies' : '設達標門檻'));
    if (ELIG_FLAT[r.sourceKey]) return esc(EN ? ELIG_FLAT[r.sourceKey].en : ELIG_FLAT[r.sourceKey].zh);
    if (r.qualifyNote) return esc((KO && r.qualifyNoteKo) ? r.qualifyNoteKo : ((JA && r.qualifyNoteJa) ? r.qualifyNoteJa : ((EN && r.qualifyNoteEn) ? r.qualifyNoteEn : r.qualifyNote)));
    var docs = EN ? (r.docsListEn || r.docsList) : r.docsList;
    if (docs && docs.length) return EN ? 'Documents required — see the race page' : '需備文件（見賽事頁）';
    return EN ? 'No verified requirement on record' : '未有已核實資格要求記錄';
  }
  function rowOf(label, fn) { return '<tr><td class="k">' + label + '</td>' + rs.map(function (r) { return '<td>' + fn(r) + '</td>'; }).join('') + '</tr>'; }
  h += '<div class="cmp-wrap"><table class="cmp-table"><tr><th></th>' + rs.map(function (r) { return '<th><a href="/race/' + esc(r.sourceKey) + '" style="color:inherit;text-decoration:none">' + esc(dispName(r)) + '</a></th>'; }).join('') + '</tr>'
    + rowOf(EN ? 'Date' : '日期', function (r) { return r.startDate ? fmtMDW(r.startDate) : (EN ? 'To be confirmed' : '待確認'); })
    + rowOf(EN ? 'How to enter' : '報名方式', function (r) { return esc(methodLbl(r)); })
    + rowOf(EN ? 'Deadline' : '截止', function (r) { if (entryWindow(r)) return esc(entryWindowText(r)); var d = dlOf(r); return d ? fmtMDW(d) : (EN ? 'To be announced' : '待公布'); })
    + rowOf(EN ? 'Fee' : '費用', feeCell)
    + rowOf(EN ? 'Requirements' : '資格要求', reqCell)
    + rowOf(EN ? 'Last verified' : '最後核實', function (r) { var v = r.lastVerified || r.verifiedAt; return v ? esc(String(v).slice(0, 10)) : (EN ? 'Pending verification' : '待核實'); })
    + '</table></div>';
  // editorial lines — computed facts only
  var lines = [];
  var withDl = rs.filter(function (r) { return dlOf(r); });
  if (withDl.length >= 2) { withDl.sort(function (a, b) { return dlOf(a) < dlOf(b) ? -1 : 1; }); lines.push((EN ? 'Earliest deadline: ' : '截止最早：') + dispName(withDl[0]) + '（' + fmtMDW(dlOf(withDl[0])) + '）'); }
  var withFee = rs.map(function (r) { return { r: r, f: feeHkdOf(r) }; }).filter(function (x) { return x.f; });
  if (withFee.length >= 2) { withFee.sort(function (a, b) { return a.f - b.f; }); lines.push((EN ? 'Lowest fee: ' : '費用最低：') + dispName(withFee[0].r) + (EN ? ' (≈ HK$' : '（約 HK$') + Math.round(withFee[0].f) + (EN ? ')' : '）')); }
  var kinds = {}; rs.forEach(function (r) { kinds[entryMethodKind(r)] = 1; });
  if (kinds.lottery && kinds.fcfs) lines.push(EN ? 'Entry methods differ: ballot vs first come, first served — check each race’s dates.' : '報名方式不同：有抽籤亦有先到先得，留意各自日期。');
  if (lines.length) h += lines.map(function (t) { return '<div class="cmp-line">· ' + esc(t) + '</div>'; }).join('');
  return h;
}
/* ---------- /match compare: two races, searchable pickers ----------
   Facts only, rendered as a formatted table from the races' own
   stored fields — no generated prose. Defaults are the two soonest
   upcoming races whose entries are still open, so the tool never
   opens on a race nobody can enter. */
var CMP2 = { a: '', b: '' };
function cmp2Defaults() {
  // Default to a COMPARABLE pair (wave 4): both enterable, and the
  // second shares a distance bucket (or at least the sport/type) with
  // the first — not two unrelated races side by side.
  // Wave 8 (G4): the 'short' bucket (fun runs) is not a comparability
  // signal — nearly every race has one, so a Vietnam trail ultra
  // "matched" the Dubai Marathon on it and the tool opened on exactly
  // the unrelated pair wave 4 meant to kill. Substantive buckets
  // (full / half / 10k / ultra) pair first, then same sport+type.
  var soon = RACES.filter(function (r) { return entryLive(r) && r.startDate && daysToDate(r.startDate) >= 0; })
    .sort(function (x, y) { return String(x.startDate).localeCompare(String(y.startDate)); });
  if (soon.length < 2) return soon;
  var first = soon[0], fb = (first._dist || []).filter(function (b) { return b !== 'short'; });
  var second = null, i;
  for (i = 1; i < soon.length && !second; i++) if ((soon[i]._dist || []).some(function (b) { return b !== 'short' && fb.indexOf(b) >= 0; })) second = soon[i];
  if (!second) for (i = 1; i < soon.length && !second; i++) if (soon[i].sport === first.sport && soon[i].raceType === first.raceType) second = soon[i];
  return [first, second || soon[1]];
}
function cmp2Render() {
  var out = document.getElementById('cmp-out');
  if (!out) return;
  var ra = RACE_BY_KEY[CMP2.a], rb = RACE_BY_KEY[CMP2.b];
  if (!ra || !rb) { out.innerHTML = '<p style="font-size:13.5px;color:var(--dim)">' + (EN ? 'Pick two races above to see them side by side.' : '在上面選兩場賽事，即可並排比較。') + '</p>'; return; }
  var rs = [ra, rb];
  function dlOf(r) { return r.entryDeadline || (r.entryType === 'ballot' ? r.ballotCloseDate : null); }
  function feeOf(r) { var t = feeText(r); if (!t) return EN ? 'To be confirmed' : '待確認'; var fh = feeHkdOf(r); var cur = feeHkd(r); if (fh && cur && cur[1] !== 'HKD') t += (EN ? ' (≈ HK$' : '（約 HK$') + Math.round(fh) + (EN ? ')' : '）'); return esc(t); }
  function rowOf(label, fn) { return '<tr><td class="k">' + label + '</td>' + rs.map(function (r) { return '<td>' + fn(r) + '</td>'; }).join('') + '</tr>'; }
  out.innerHTML = '<div class="cmp-wrap"><table class="cmp-table"><tr><th></th>' + rs.map(function (r) { return '<th><a href="/race/' + esc(r.sourceKey) + '" style="color:inherit;text-decoration:none">' + esc(dispName(r)) + '</a></th>'; }).join('') + '</tr>'
    + rowOf(EN ? 'Date' : '日期', function (r) { return r.startDate ? fmtMDW(r.startDate) : (EN ? 'To be confirmed' : '待確認'); })
    + rowOf(EN ? 'City / venue' : '城市／地點', function (r) { var parts = [REGION_ZH[r.region] || '', dispVenue(r)].filter(Boolean); return parts.length ? esc(parts.join(' · ')) : (EN ? 'To be confirmed' : '待確認'); })
    + rowOf(EN ? 'Distances' : '距離', function (r) { if (r._dist && r._dist.length) return r._dist.map(function (b) { return DIST_LABEL[b] || b; }).join(EN ? ', ' : '、'); var ev = (KO && r.eventsNoteKo) ? r.eventsNoteKo : ((JA && r.eventsNoteJa) ? r.eventsNoteJa : ((EN && r.eventsNoteEn) ? r.eventsNoteEn : r.eventsNote)); return ev ? esc(ev) : (EN ? 'To be confirmed' : '待確認'); })
    + rowOf(EN ? 'Entry status' : '報名狀態', function (r) { return statusBadge(r); })
    + rowOf(EN ? 'Entry method' : '報名方式', function (r) { return esc(entryTypeLabel(r)); })
    + rowOf(EN ? 'Deadline' : '截止', function (r) { if (entryWindow(r)) return esc(entryWindowText(r)); var d = dlOf(r); if (!d) return EN ? 'To be announced' : '待公布'; var dLeft2 = daysTo(d); if (entryPhase(r) === 'closed' && dLeft2 !== null && dLeft2 > 0) return (EN ? 'Closed' : '已截止') + (hasOpenAltRoute(r) ? ' · ' + openAltQualifier(r) : ''); var t = fmtMDW(d); if (r.deadlineTime) t += dlTimeTxt(r); return t; })
    + rowOf(EN ? 'Fee' : '費用', feeOf)
    + '</table></div>';
}
function cmp2Pick(side, key) {
  CMP2[side] = key;
  var r = RACE_BY_KEY[key];
  var q = document.getElementById('cmp-q-' + side);
  if (q && r) q.value = dispName(r);
  var box = document.getElementById('cmp-picks-' + side);
  if (box) box.innerHTML = '';
  cmp2Render();
}
function cmp2Search(side) {
  var q = document.getElementById('cmp-q-' + side);
  var box = document.getElementById('cmp-picks-' + side);
  if (!q || !box) return;
  var s = normQ(q.value);
  if (!s) { box.innerHTML = ''; return; }
  var hits = RACES.filter(function (r) { return fuzzyHit((r.nameZh || '') + ' ' + (r.nameEn || ''), q.value); }).slice(0, 8);
  box.innerHTML = hits.length ? hits.map(function (r) { return '<button type="button" class="cmp-pick" data-cmp2="' + side + '" data-key="' + esc(r.sourceKey) + '">' + esc(dispName(r)) + (r.startDate ? ' · ' + fmtMDW(r.startDate) : '') + '</button>'; }).join('') : '<div class="cmp-none">' + (EN ? 'No race matches — try another name.' : '找不到符合的賽事，試試另一個名稱。') + '</div>';
  var bs = box.querySelectorAll('[data-cmp2]');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { cmp2Pick(this.getAttribute('data-cmp2'), this.getAttribute('data-key')); };
}
function cmpInit() {
  var defs = cmp2Defaults();
  if (defs[0]) CMP2.a = defs[0].sourceKey;
  if (defs[1]) CMP2.b = defs[1].sourceKey;
  ['a', 'b'].forEach(function (side) {
    var q = document.getElementById('cmp-q-' + side);
    if (!q) return;
    var r = RACE_BY_KEY[CMP2[side]];
    if (r) q.value = dispName(r);
    q.addEventListener('input', function () { cmp2Search(side); });
    q.addEventListener('focus', function () { cmp2Search(side); });
  });
  cmp2Render();
}

/* ---------- personal race-day checklist (2026-12-17) ----------
   Items are generated ONLY from the race's own verified data:
   docsList entries, the preracePack pickup / start / bag sections,
   the race date and venue. A race without that data gets fewer (or
   no) items — nothing is invented to fill the list. Tick state is
   kept per race in localStorage. */
function checkState(key) { try { return JSON.parse(localStorage.getItem('allez-check-' + key) || '{}'); } catch (e) { return {}; } }
function checklistItems(r) {
  var items = [];
  if (r.startDate) items.push((EN ? 'Race day: ' : '比賽日：') + fmtMDW(r.startDate));
  if (r.venue) items.push((EN ? 'Venue: ' : '地點：') + dispVenue(r));
  var docs = EN ? (r.docsListEn || r.docsList) : r.docsList;
  if (docs && docs.length) docs.forEach(function (d) { items.push((EN ? 'Bring: ' : '帶備：') + d); });
  var p = r.preracePack;
  if (p && p.sections) {
    p.sections.forEach(function (s) {
      var t = s.title || '';
      var isPick = /領|報到/.test(t) || /collection|check-in/i.test(t);
      var isStart = /起跑|集合/.test(t) || /start/i.test(t);
      var isBag = /寄袋|寄物/.test(t) || /bag/i.test(t);
      if (!isPick && !isStart && !isBag) return;
      (s.rows || []).forEach(function (row) {
        var k = String(row[0] || ''), v = String(row[1] || '');
        if (!v) return;
        if (isPick && (k === '地點' || k === 'Venue')) items.push((EN ? 'Pick up your race pack: ' : '領取選手包：') + v);
        else if (isPick && (k === '時間' || k === 'Hours')) items.push((EN ? 'Collection hours: ' : '領取時間：') + v);
        else if (isPick && (k === '要帶什麼' || /bring/i.test(k))) items.push((EN ? 'Bring for collection: ' : '領取要帶：') + v);
        else if (isStart) items.push(k + (EN ? ': ' : '：') + v);
        else if (isBag) items.push((EN ? 'Bag drop — ' : '寄袋：') + k + ' ' + v);
      });
    });
  }
  return items;
}
function checklistHtml(r) {
  var items = checklistItems(r);
  var head = '<div class="mine-item"><div class="mine-info"><div class="nm">' + esc(dispName(r)) + '</div><div class="meta">' + (r.startDate ? fmtMDW(r.startDate) : (EN ? 'Date to be confirmed' : '日期待核實')) + '</div></div>'
    + '<button class="btn btn-line" data-checktoggle="' + esc(r.sourceKey) + '">' + (EN ? 'Checklist' : '清單') + '</button></div>';
  var inner;
  if (!items.length) {
    inner = '<p style="font-size:13.5px;color:var(--dim)">' + (EN ? 'No verified pre-race details yet for this race.' : '這場賽事暫時未有已核實的賽前資料。') + '</p>';
  } else {
    var saved = checkState(r.sourceKey);
    inner = items.map(function (t, i) {
      return '<label class="checkitem"><input type="checkbox" data-checkfor="' + esc(r.sourceKey) + '" data-checkix="' + i + '"' + (saved[i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label>';
    }).join('');
  }
  return head + '<div class="checkpane" id="check-' + esc(r.sourceKey) + '" style="display:none">' + inner + '</div>';
}
function checklistSectionHtml(entered, want) {
  var all = entered.concat(want);
  var h = '<div class="mine-gt">' + (EN ? 'Race-day checklists' : '起跑清單') + '</div>'
    + '<p style="font-size:13.5px;color:var(--dim)">' + (EN ? 'Built from each race’s verified details — collection, documents, start times.' : '按每場賽事已核實的資料生成：領取選手包、文件、起跑時間。') + '</p>';
  if (!all.length) return h + '<p style="font-size:14px">' + (EN ? 'Your list is empty.' : '清單尚是空的。') + '</p>';
  return h + all.map(checklistHtml).join('');
}
/* /my section 4 (2026-12-18 overhaul): the profile summary block.
   The full profile form lives on /match and /account; /my only
   summarises its state and links onward. */
function profileSectionHtml(hasProf) {
  var h = '<div class="mine-gt" style="margin-top:16px">' + (EN ? 'Profile' : '個人檔案') + '</div>';
  if (hasProf) h += '<p style="font-size:14px">' + (EN ? 'Your profile is saved — Race Finder recommends from it. ' : '個人檔案已記錄，幫我選會按你的檔案推介。') + '<a href="/match" style="color:var(--accent);font-weight:700">' + (EN ? 'Review or update it →' : '查看或修改 →') + '</a></p>';
  else h += '<p style="font-size:14px">' + (EN ? 'No profile yet — add yours and Race Finder can match races to your eligibility and budget. ' : '尚未填寫個人檔案 — 填寫後，幫我選可按你的資格與預算推介賽事。') + '<a href="/match" style="color:var(--accent);font-weight:700">' + (EN ? 'Add your profile →' : '填寫檔案 →') + '</a></p>';
  return h;
}
/* ---------- calendar subscription pane (2026-12-17) ---------- */
function subPaneHtml() {
  var h = '<div class="mine-gt">' + (EN ? 'Subscribe to your season calendar' : '訂閱賽季曆') + '</div>'
    + '<p style="font-size:13.5px;color:var(--dim)">' + (EN ? 'One link carrying every key date of your races — entries opening, ballot dates, deadlines and race days. Your calendar app keeps it up to date.' : '一條連結，齊集你清單賽事的開報、抽籤、截止與比賽日；行事曆應用程式會自動更新。') + '</p>';
  if (MEMBER) {
    h += '<div style="margin-top:10px"><button type="button" class="btn btn-red" id="sub-create">' + (EN ? 'Create my subscription link' : '建立我的訂閱連結') + '</button></div>';
  } else {
    h += emailLabel('sub-email') + '<div class="rowin" style="margin-top:10px"><input type="email" id="sub-email" placeholder="' + (EN ? 'Email used for your reminders' : '登記提醒用的電郵') + '"><button type="button" class="btn btn-red" id="sub-create">' + (EN ? 'Create link' : '建立連結') + '</button></div>'
      + '<p style="font-size:13px;color:var(--dim);margin-top:6px">' + (EN ? 'The link covers the races on this list plus any race you registered reminders for with this email.' : '連結涵蓋這份清單的賽事，以及你用這個電郵登記過提醒的賽事。') + '</p>' + remindFineHtml(1);
  }
  h += '<div id="sub-out" style="margin-top:10px"></div>'
    + '<div class="subhow">' + (EN ? 'iPhone: Settings → Calendar → Accounts → Add Account → Other → Add Subscribed Calendar, then paste the link. Google Calendar: Settings → Add calendar → From URL, then paste the link.' : 'iPhone：「設定 → 行事曆 → 帳戶 → 加入帳戶 → 其他 → 加入訂閱行事曆」，貼上連結。Google 日曆：「設定 → 新增日曆 → 透過網址」，貼上連結。') + '</div>'
    + '<div style="margin-top:12px"><a class="btn btn-line" id="season-ics2" href="#" style="text-decoration:none">' + (EN ? 'Or download a one-off .ics file' : '或下載一次性 .ics 檔') + '</a></div>';
  return h;
}
/* ---------- returning-user strip on the home page (2026-12-17) ----
   Shown only when there is something personal to show: a signed-in
   member, or a guest with a local list. First-time logged-out
   visitors see the standard home page unchanged. */
function renderStrip() {
  var box = document.getElementById('mystrip');
  if (!box) return;
  var list = loadList();
  var keys = Object.keys(list).filter(function (k) { return RACE_BY_KEY[k]; });
  if (!MEMBER && !keys.length) { box.innerHTML = ''; box.style.display = 'none'; return; }
  var upcoming = keys.map(function (k) { return RACE_BY_KEY[k]; }).filter(function (r) { var d = daysToDate(r.startDate); return d !== null && d >= 0; });
  upcoming.sort(function (a, b) { return a.startDate < b.startDate ? -1 : 1; });
  var next = upcoming[0] || null;
  var sev = [];
  keys.forEach(function (k) {
    var r = RACE_BY_KEY[k];
    if (!r) return;
    lifecycleStages(r).forEach(function (s) { if (s.date) sev.push({ date: s.date, label: s.label, r: r }); });
    if (!entryWindow(r) && r.entryDeadline && entryPhase(r) !== 'closed' && r.entryDeadline !== r.ballotCloseDate) sev.push({ date: r.entryDeadline, label: EN ? 'Entry deadline' : '報名截止', r: r });
  });
  sev = sev.filter(function (e) { var d = daysToDate(e.date); return d !== null && d >= 0; });
  sev.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  var nd = sev[0] || null;
  if (!next && !nd) { box.innerHTML = ''; box.style.display = 'none'; return; }
  // Dismissible (2026-12-18 home overhaul): the visitor can close the
  // strip; the dismissal is keyed to the strip's current content and
  // expires after 7 days, so a new saved race or deadline brings it
  // back instead of the strip vanishing for good.
  var stripSig = (next ? next.sourceKey : '-') + '|' + (nd ? nd.r.sourceKey + '@' + nd.date : '-');
  try { var sx = JSON.parse(localStorage.getItem('allez-strip-x') || 'null'); if (sx && sx.sig === stripSig && (Date.now() - (sx.ts || 0)) < 7 * 864e5) { box.innerHTML = ''; box.style.display = 'none'; return; } } catch (e) {}
  box.style.display = '';
  var h = '<div class="mystrip-in"><span class="ms-t">' + (EN ? 'Your latest' : '我的近況') + '</span>';
  if (next) { var dd = daysToDate(next.startDate); h += '<a class="ms-item" href="/race/' + esc(next.sourceKey) + '">' + esc(dispName(next)) + ' · ' + (dd === 0 ? (EN ? 'race day today' : '今日比賽') : (EN ? 'race day in ' + dd + (dd === 1 ? ' day' : ' days') : '還有 ' + dd + ' 日比賽')) + '</a>'; }
  if (nd) h += '<a class="ms-item" href="/race/' + esc(nd.r.sourceKey) + '">' + esc(nd.label) + '：' + esc(dispName(nd.r)) + ' · ' + fmtMDW(nd.date) + '</a>';
  h += '<a class="ms-item ms-go" href="/my">' + (EN ? 'My list →' : '我的清單 →') + '</a><button type="button" class="ms-x" id="mystrip-x" aria-label="' + (EN ? 'Dismiss' : '關閉') + '">✕</button></div>';
  box.innerHTML = h;
  var xBtn = document.getElementById('mystrip-x');
  if (xBtn) xBtn.onclick = function () { try { localStorage.setItem('allez-strip-x', JSON.stringify({ sig: stripSig, ts: Date.now() })); } catch (e) {} box.innerHTML = ''; box.style.display = 'none'; };
}
/* /my rows carry each race's live status plus the next countdown that
   matters: the entry deadline while entries are open, the opening day
   while they are not, otherwise race day. All counts use the Hong Kong
   date arithmetic (daysTo). */
function myCountTxt(r) {
  var p = entryPhase(r);
  if (p === 'open' || p === 'ballot-open' || p === 'partial') {
    var dl = r.entryDeadline || r.ballotCloseDate;
    var d1 = daysTo(dl);
    if (d1 !== null && d1 >= 0) return EN ? (d1 === 0 ? 'Entries close today' : 'Entries close in ' + d1 + (d1 === 1 ? ' day' : ' days')) : (d1 === 0 ? '今日截止' : '還有 ' + d1 + ' 日截止');
  }
  if (p === 'upcoming') {
    var d2 = daysTo(entryOpenDateOf(r));
    if (d2 !== null && d2 >= 0) return EN ? (d2 === 0 ? 'Entries open today' : 'Entries open in ' + d2 + (d2 === 1 ? ' day' : ' days')) : (d2 === 0 ? '今日開報' : '還有 ' + d2 + ' 日開報');
  }
  if (raceFinished(r)) return EN ? 'Finished' : '已完賽';
  var d3 = daysToDate(r.startDate);
  if (d3 !== null && d3 >= 0) return EN ? (d3 === 0 ? 'Race day today' : 'Race day in ' + d3 + (d3 === 1 ? ' day' : ' days')) : (d3 === 0 ? '今日比賽' : '還有 ' + d3 + ' 日比賽');
  return '';
}
/* Saved-row extras (wave 4): the exact closing date+time where the
   data carries one, and a direct link to the official entry page. */
function mineDlLine(r) {
  var dl = r.entryDeadline || (r.entryType === 'ballot' ? r.ballotCloseDate : null);
  var s = '';
  if (dl && entryPhase(r) !== 'closed' && !raceFinished(r)) s = '<div class="meta">' + (EN ? 'Entries close ' : '截止：') + fmtMDW(dl) + dlTimeTxt(r) + (dlTimeTxt(r) ? '' : (EN ? ' (time: not yet announced)' : '（時刻：官方未公布）')) + '</div>';
  if (entryLive(r) && r.sourceUrl) s += '<div class="meta"><a href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + esc(r.sourceKey) + '" style="color:var(--accent);font-weight:700">' + (EN ? 'Official entry ↗' : '官方報名 ↗') + '</a></div>';
  return s;
}
function renderMine() {
  renderStrip();
  var sec = document.getElementById('sec-mine');
  var body = document.getElementById('mine-body');
  if (!sec || !body) return;
  var list = loadList();
  var keys = Object.keys(list).filter(function (k) { return RACE_BY_KEY[k]; });
  var prof = loadProfile();
  var hasProf = !!(prof && (prof.sport || prof.level || prof.goal || prof.budget || prof.target));
  if (!keys.length && !hasProf) {
    if (document.body.getAttribute('data-page') === 'my') {
      sec.style.display = '';
      var cur = curatedList().slice(0, 6);
      body.innerHTML = '<p style="font-size:14px">尚未記錄賽事 — 在賽事卡或賽事頁點按「想報名／已報名」，就會記錄在這裡，自動倒數截止日期。</p>'
        + (cur.length ? '<div class="mine-gt" style="margin-top:16px">編輯精選 — 點按「想報名」加入清單</div><div class="grid" style="margin-top:10px">' + cur.map(cardSlim).join('') + '</div>' : '<p style="font-size:14px;margin-top:10px">去<a href="/races" style="color:var(--accent);font-weight:700">賽事頁</a>看全部賽事。</p>')
        + profileSectionHtml(false);
      bindCardButtons();
    } else { sec.style.display = 'none'; }
    return;
  }
  sec.style.display = '';
  var entered = [], want = [];
  keys.forEach(function (k) { (list[k].st === 'entered' ? entered : want).push(RACE_BY_KEY[k]); });
  var byD = function (a, b) { return String(a.startDate || '9999').localeCompare(String(b.startDate || '9999')); };
  entered.sort(byD); want.sort(byD);
  var listHtml = '';
  if (entered.length) {
    listHtml += '<div class="mine-gt">已報名 — 你的倒數</div>' + entered.map(function (r) {
      var dd = daysToDate(r.startDate);
      var big = dd === null ? '日期待核實' : (dd > 0 ? dd + '<small> 日後</small>' : (dd === 0 ? '今日' : '已完賽'));
      var tag = list[r.sourceKey].tag || '';
      var row = '<div class="mine-item">' + '<div class="mine-info"><div class="nm">' + esc(dispName(r)) + '</div><div class="meta">' + (r.startDate ? fmtMDW(r.startDate) : '日期：' + dateTbc(r)) + (r.venue ? ' · ' + esc(dispVenue(r)) : '') + '</div><div class="meta">' + statusBadge(r) + restrictionBadge(r) + '</div>' + mineDlLine(r) + '</div>'
        + '<select class="tagselect" data-tagfor="' + esc(r.sourceKey) + '"><option value="">未分級</option><option value="A"' + (tag === 'A' ? ' selected' : '') + '>A 賽事（主目標）</option><option value="B"' + (tag === 'B' ? ' selected' : '') + '>B 賽事</option><option value="C"' + (tag === 'C' ? ' selected' : '') + '>C 賽事</option></select>'
        + '<div class="mine-days fd">' + big + '</div>';
      if (dd !== null && dd < 0) row += '<button class="btn btn-ink" data-gocmt="' + esc(r.sourceKey) + '">留一句</button>';
      return row + '</div>';
    }).join('');
  }
  if (want.length) {
    listHtml += '<div class="mine-gt" style="margin-top:16px">想報名</div>' + want.map(function (r) {
      var cd = myCountTxt(r);
      return '<div class="mine-item">' + '<div class="mine-info"><div class="nm">' + esc(dispName(r)) + '</div><div class="meta">' + (r.startDate ? fmtMDW(r.startDate) : '日期：' + dateTbc(r)) + '</div><div class="meta">' + statusBadge(r) + restrictionBadge(r) + (cd ? ' <span class="mcd">' + esc(cd) + '</span>' : '') + '</div>' + mineDlLine(r) + '</div>'
        + '<button class="btn btn-line" data-toentered="' + esc(r.sourceKey) + '">轉做已報名</button>'
        + '<button class="btn btn-line" data-unlist="' + esc(r.sourceKey) + '">移除</button></div>';
    }).join('');
  }
  // Personal season timeline: every upcoming key date (entry opening,
  // ballot close, results, payment, entry deadline, race day) of every
  // race on the list, in one chronological strip.
  var sev = [];
  keys.forEach(function (k) {
    var r = RACE_BY_KEY[k];
    if (!r) return;
    lifecycleStages(r).forEach(function (s) { if (s.date) sev.push({ date: s.date, label: s.label, r: r }); });
    if (!entryWindow(r) && r.entryDeadline && entryPhase(r) !== 'closed' && r.entryDeadline !== r.ballotCloseDate) sev.push({ date: r.entryDeadline, label: EN ? 'Entry deadline' : '報名截止', r: r });
    if (r.startDate) sev.push({ date: r.startDate, label: EN ? 'Race day' : '比賽日', r: r });
  });
  sev = sev.filter(function (e) { var d = daysToDate(e.date); return d !== null && d >= 0; });
  sev.sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
  var seasonHtml = '';
  if (sev.length) {
    seasonHtml += '<div class="mine-gt" style="margin-top:16px">' + (EN ? 'My season timeline' : '我的賽季時間表') + '</div>'
      + sev.map(function (e) {
        var d = daysToDate(e.date);
        var when = d === 0 ? (EN ? 'Today' : '今日') : (EN ? 'in ' + d + (d === 1 ? ' day' : ' days') : '還有 ' + d + ' 日');
        return '<div class="mine-item"><div class="mine-info"><div class="nm"><a href="/race/' + esc(e.r.sourceKey) + '" style="color:inherit;text-decoration:none">' + esc(dispName(e.r)) + '</a></div>'
          + '<div class="meta">' + e.label + ' · ' + fmtMDW(e.date) + '</div></div>'
          + '<div class="mine-days fd">' + when + '</div></div>';
      }).join('');
  }
  // ONE calendar export for the whole list: the season file carries
  // every key date (openings, ballot closes, results, payment, entry
  // deadlines, race days) — the old race-days-only and deadlines-only
  // exports were removed so importing two files can never double-book.
  var exportHtml = '';
  if (entered.length || want.length) {
    exportHtml = '<div style="margin-top:12px"><a class="btn btn-ink" id="season-ics" href="#" style="text-decoration:none">' + (EN ? 'Export season calendar (.ics)' : '匯出賽季曆（.ics）') + '</a></div>';
  }
  var profHtml = '';
  if (hasProf && !entered.length && !want.length) {
    profHtml = '<p style="font-size:14px">個人檔案已記錄。<a href="/match" style="color:var(--accent);font-weight:700">去幫我選重新選擇 →</a></p>';
  }
  // /my layout (2026-12-18 overhaul): one scroll, organised around
  // pre-race prep — (1) next-race countdown + race-day checklists,
  // (2) saved races (list, season timeline, export, compare),
  // (3) reminder signups / calendar subscription, (4) profile
  // (summary here; the PB-gap section follows in the page body),
  // (5) account (page-body section after the PB gap). Same components
  // as the old tabbed layout, nothing removed; the season pane's
  // empty-state line moves into section 2. Other surfaces that reuse
  // this panel (home) keep the original composition.
  var h;
  var isMyPage = document.body.getAttribute('data-page') === 'my';
  if (isMyPage && (entered.length || want.length)) {
    var s1 = '';
    var nx = null, nxD = null;
    entered.forEach(function (r) { var d = daysToDate(r.startDate); if (d !== null && d >= 0 && (nxD === null || d < nxD)) { nx = r; nxD = d; } });
    if (nx) {
      var nbig = nxD > 0 ? nxD + '<small> ' + (EN ? (nxD === 1 ? 'day to go' : 'days to go') : '日後') + '</small>' : (EN ? 'Today' : '今日');
      s1 += '<div class="mine-gt">' + (EN ? 'Your next race' : '下一場比賽') + '</div>'
        + '<div class="mine-item"><div class="mine-info"><div class="nm"><a href="/race/' + esc(nx.sourceKey) + '" style="color:inherit;text-decoration:none">' + esc(dispName(nx)) + '</a></div>'
        + '<div class="meta">' + (nx.startDate ? fmtMDW(nx.startDate) : (EN ? 'Date: ' : '日期：') + dateTbc(nx)) + (nx.venue ? ' · ' + esc(dispVenue(nx)) : '') + '</div>'
        + '<div class="meta">' + statusBadge(nx) + restrictionBadge(nx) + '</div>' + mineDlLine(nx) + '</div>'
        + '<div class="mine-days fd">' + nbig + '</div></div>'
        + '<div style="margin-top:16px">' + checklistSectionHtml(entered, want) + '</div>';
    } else {
      s1 += checklistSectionHtml(entered, want);
    }
    var s2 = '<div class="mine-gt" style="margin-top:16px">' + (EN ? 'Saved races' : '已儲存賽事') + '</div>'
      + listHtml
      + (seasonHtml || '<div class="mine-gt" style="margin-top:16px">' + (EN ? 'My season timeline' : '我的賽季時間表') + '</div><p style="font-size:14px;color:var(--dim)">' + (EN ? 'No upcoming key dates yet.' : '暫時未有未來的關鍵日子。') + '</p>')
      + exportHtml;
    h = s1 + s2 + subPaneHtml() + profileSectionHtml(hasProf);
  } else if (isMyPage && hasProf) {
    h = profileSectionHtml(hasProf);
  } else {
    h = listHtml + seasonHtml + exportHtml + profHtml;
  }
  body.innerHTML = h;
  var sics = document.getElementById('season-ics');
  if (sics) { sics.href = '/api/deadlines.ics?season=1&keys=' + encodeURIComponent(keys.join(',')); sics.setAttribute('download', 'allez-season.ics'); }
  var tsel = body.querySelectorAll('[data-tagfor]');
  for (var ti = 0; ti < tsel.length; ti++) tsel[ti].onchange = function () { var k = this.getAttribute('data-tagfor'); setListState(k, 'entered', this.value); };
  var te = body.querySelectorAll('[data-toentered]');
  for (var tj = 0; tj < te.length; tj++) te[tj].onclick = function () { var k = this.getAttribute('data-toentered'); setListState(k, 'entered'); track('entered_mark', k); renderMine(); render(false); };
  var un = body.querySelectorAll('[data-unlist]');
  for (var uk = 0; uk < un.length; uk++) un[uk].onclick = function () { setListState(this.getAttribute('data-unlist'), null); renderMine(); render(false); };
  var gc = body.querySelectorAll('[data-gocmt]');
  for (var gi = 0; gi < gc.length; gi++) gc[gi].onclick = function () { gotoComment(this.getAttribute('data-gocmt')); };
  var cbs = body.querySelectorAll('[data-cmp]');
  for (var ci = 0; ci < cbs.length; ci++) cbs[ci].onchange = function () {
    var k = this.getAttribute('data-cmp');
    if (this.checked) {
      if (Object.keys(CMP).length >= 3) { this.checked = false; return; }
      CMP[k] = 1;
    } else delete CMP[k];
    cmpSave(); renderMine();
  };
  // /my tabs (2026-12-17)
  var mtabs = body.querySelectorAll('[data-mytab]');
  for (var mi = 0; mi < mtabs.length; mi++) mtabs[mi].onclick = function () {
    var t = this.getAttribute('data-mytab');
    var bs = body.querySelectorAll('[data-mytab]');
    for (var bi = 0; bi < bs.length; bi++) bs[bi].className = 'mytab' + (bs[bi].getAttribute('data-mytab') === t ? ' on' : '');
    var ps = body.querySelectorAll('.mypane');
    for (var pi = 0; pi < ps.length; pi++) ps[pi].style.display = ps[pi].getAttribute('data-pane') === t ? '' : 'none';
  };
  var ctg = body.querySelectorAll('[data-checktoggle]');
  for (var cti = 0; cti < ctg.length; cti++) ctg[cti].onclick = function () {
    var p = document.getElementById('check-' + this.getAttribute('data-checktoggle'));
    if (p) p.style.display = p.style.display === 'none' ? '' : 'none';
  };
  var cks = body.querySelectorAll('[data-checkfor]');
  for (var cki = 0; cki < cks.length; cki++) cks[cki].onchange = function () {
    var k2 = this.getAttribute('data-checkfor');
    var st = checkState(k2);
    if (this.checked) st[this.getAttribute('data-checkix')] = 1; else delete st[this.getAttribute('data-checkix')];
    try { localStorage.setItem('allez-check-' + k2, JSON.stringify(st)); } catch (e) {}
  };
  var sc2 = document.getElementById('season-ics2');
  if (sc2) { sc2.href = '/api/deadlines.ics?season=1&keys=' + encodeURIComponent(keys.join(',')); sc2.setAttribute('download', 'allez-season.ics'); }
  var sem = document.getElementById('sub-email');
  if (sem && !sem.value) { var semv = remEmailGet(); if (semv) sem.value = semv; }
  var scb = document.getElementById('sub-create');
  if (scb) scb.onclick = function () {
    var out = document.getElementById('sub-out');
    scb.disabled = true;
    var done = function (d) {
      scb.disabled = false;
      if (d && d.url) {
        out.innerHTML = '<input type="text" readonly id="sub-url" value="' + esc(d.url) + '" style="width:100%">' + '<div style="margin-top:6px;font-size:13px;color:var(--dim)">' + (EN ? 'Copy this link into your calendar app (steps below). Anyone with the link can read these dates — keep it to yourself.' : '將連結貼到行事曆應用程式（步驟見下）。有連結的人都能看到這些日子，請勿公開。') + '</div>';
        var su = document.getElementById('sub-url'); if (su) { su.focus(); su.select(); }
        track('ics_subscribe');
      } else {
        out.innerHTML = '<span style="color:var(--accent)">' + (d && d.error ? esc(d.error) : (EN ? 'Something went wrong — try again.' : '出了問題，請再試。')) + '</span>';
      }
    };
    if (MEMBER) fetch('/api/ics/my-subscribe').then(function (r) { return r.json(); }).then(done).catch(function () { done(null); });
    else post('/api/ics/subscribe', { email: sem ? sem.value : '', keys: keys, lang: EN ? 'en' : 'zh' }).then(done).catch(function () { done(null); });
  };
}
function gotoComment(key) {
  // Reviews live on the race detail page now (list cards are slim).
  // ?cmt=1 tells the detail page to open the review box, scrolled into
  // view and ready to write — the WhatsApp seed-link flow end to end.
  location.href = '/race/' + encodeURIComponent(key) + '?cmt=1';
}

/* The bootstrap payload (/api/races/slim) carries only the fields the
   list/search/filter UI needs. The full card (detail page + SCHKM hub)
   also renders the heavy detail fields, so it fetches its one race in
   full from /api/race/<key> and swaps it into the shared stores. When
   the bootstrap fell back to the full payload, races arrive with
   _full=1 and no fetch happens. */
function fetchFullRace(key) {
  var slim = RACE_BY_KEY[key];
  if (!slim || slim._full) return Promise.resolve(slim || null);
  return fetch('/api/race/' + encodeURIComponent(key)).then(function (r) { return r.ok ? r.json() : null; }).then(function (full) {
    if (!full || !full.sourceKey) return slim;
    full._full = 1;
    full._dist = distBuckets(full);
    full._method = entryMethodKind(full);
    RACE_BY_KEY[key] = full;
    var ix = RACES.indexOf(slim);
    if (ix >= 0) RACES[ix] = full;
    return full;
  }).catch(function () { return slim; });
}

/* ---------- race detail page (/race/<key>): the full card lives here ---------- */
function renderRaceDetail() {
  var host = document.getElementById('race-detail');
  if (!host) return;
  var key = host.getAttribute('data-key');
  var r = RACE_BY_KEY[key];
  if (!r) { host.innerHTML = '<p style="color:var(--dim);font-size:13.5px">找不到這場賽事。</p>'; return; }
  if (r._full) { paintRaceDetail(host, key, r); return; }
  fetchFullRace(key).then(function (full) { paintRaceDetail(host, key, full || r); });
}
/* Wave 14: related races at the foot of a detail page — same region
   first, then same sport/type, excluding the race itself and any
   finished race, at most four. A detail page used to be an island:
   no onward path except the nav. */
function relatedRaces(r) {
  // Wave E (critique fix, 2026-12-19): closed races were eligible
  // here, so a detail page's onward path led to races nobody can
  // enter. Closed-phase races are excluded outright; with 290+
  // catalogue races the pool never runs dry.
  var pool = RACES.filter(function (o) { return o.sourceKey !== r.sourceKey && !raceFinished(o) && entryPhase(o) !== 'closed'; });
  var sameRegion = pool.filter(function (o) { return o.region === r.region; });
  var sameKind = pool.filter(function (o) { return o.region !== r.region && (o.sport === r.sport || o.raceType === r.raceType); });
  var byDate = function (a, b) { return String(a.startDate || '9999').localeCompare(String(b.startDate || '9999')); };
  return sameRegion.sort(byDate).concat(sameKind.sort(byDate)).slice(0, 4);
}
/* Plan B for ballot races (insurance build, 2026-12-20): a ballot is
   the one entry route that can leave a runner with nothing — no
   place and no plan. Every ballot race therefore names its honest
   fallbacks up front, on its detail page and under a match answer
   that recommends it. Selection is deterministic, from stored
   fields only — an alternative must be
     (a) in the same region, or a neighbouring region per
         PLANB_NEIGHBOURS below,
     (b) raced in the same or an adjacent month as the ballot race,
     (c) NOT decided by ballot — entryType fcfs or qualifying, the
         routes whose published terms, not a draw, decide the place,
     (d) enterable today (phase open / partial), or holding a
         published future entry window (a stored opening date,
         entry window or open-stage date still to come),
     (e) not finished, with a race date today or later.
   Order: same region before neighbouring, core-tier first, then
   closest month, then same sport/type, then earliest date, then
   key — the same ballot race always yields the same three names.
   Fees shown are each race's stored fee line (feeShort, the same
   guarded figure the cards use); nothing is estimated and no trip
   total is ever computed. No qualifying alternative → no block. */
var PLANB_NEIGHBOURS = {
  hong_kong: ['china', 'taiwan'], china: ['hong_kong', 'taiwan', 'japan', 'korea'], taiwan: ['china', 'hong_kong', 'japan', 'philippines'],
  japan: ['korea', 'china', 'taiwan'], korea: ['japan', 'china'], philippines: ['taiwan', 'vietnam', 'hong_kong'],
  singapore: ['malaysia', 'indonesia', 'thailand', 'vietnam'], malaysia: ['singapore', 'thailand', 'indonesia'],
  thailand: ['malaysia', 'vietnam', 'singapore'], vietnam: ['thailand', 'china', 'singapore', 'philippines'],
  indonesia: ['singapore', 'malaysia'], india: [], kazakhstan: ['china'],
  usa: ['canada', 'mexico'], canada: ['usa'], mexico: ['usa'], panama: [], brazil: ['peru', 'argentina'],
  chile: ['argentina', 'peru'], argentina: ['chile'], peru: ['chile', 'ecuador', 'brazil'], ecuador: ['peru'],
  uk: ['ireland', 'france', 'netherlands', 'germany'], ireland: ['uk'], france: ['uk', 'spain', 'italy', 'switzerland', 'germany', 'netherlands'],
  germany: ['netherlands', 'austria', 'czechia', 'poland', 'denmark', 'france', 'switzerland'], netherlands: ['germany', 'uk', 'denmark'],
  spain: ['france', 'portugal', 'andorra'], portugal: ['spain'], andorra: ['spain', 'france'],
  italy: ['austria', 'switzerland', 'france', 'croatia', 'slovenia'], austria: ['germany', 'italy', 'switzerland', 'czechia', 'slovenia'],
  switzerland: ['france', 'germany', 'italy', 'austria'], czechia: ['germany', 'austria', 'poland'], poland: ['germany', 'czechia'],
  denmark: ['germany', 'sweden', 'netherlands', 'norway'], sweden: ['denmark', 'norway', 'finland'], norway: ['sweden', 'denmark', 'finland'],
  finland: ['sweden', 'norway'], iceland: ['uk'], greece: ['turkey', 'italy'], turkey: ['greece'],
  croatia: ['slovenia', 'italy', 'austria'], slovenia: ['croatia', 'austria', 'italy'], romania: [], latvia: [],
  australia: ['new_zealand'], new_zealand: ['australia'], south_africa: [],
  oman: ['uae', 'qatar'], qatar: ['uae', 'oman'], uae: ['qatar', 'oman']
};
function planBMonthIdx(d) { return d ? (Number(String(d).slice(0, 4)) * 12 + Number(String(d).slice(5, 7))) : null; }
function planBHasFutureWindow(o) {
  var od = entryOpenDateOf(o);
  if (od && daysToDate(od) !== null && daysToDate(od) > 0) return true;
  if (o.entryWindowOpen && Date.parse(o.entryWindowOpen) > Date.now()) return true;
  if (Array.isArray(o.stages)) {
    for (var i = 0; i < o.stages.length; i++) {
      var s = o.stages[i];
      if ((s.kind === 'entry-open' || s.kind === 'ballot-open' || s.kind === 'route-open') && s.date && daysToDate(s.date) !== null && daysToDate(s.date) > 0) return true;
    }
  }
  return false;
}
function planBFor(r) {
  if (!r || r.entryType !== 'ballot' || !r.startDate) return [];
  var myMonth = planBMonthIdx(r.startDate);
  if (myMonth === null) return [];
  var near = PLANB_NEIGHBOURS[r.region] || [];
  var scored = [];
  for (var i = 0; i < RACES.length; i++) {
    var o = RACES[i];
    if (o.sourceKey === r.sourceKey || !o.startDate || raceFinished(o)) continue;
    if (o.entryType !== 'fcfs' && o.entryType !== 'qualifying') continue;
    var sameRegion = o.region === r.region;
    if (!sameRegion && near.indexOf(o.region) < 0) continue;
    var om = planBMonthIdx(o.startDate);
    if (om === null || Math.abs(om - myMonth) > 1) continue;
    var dd = daysToDate(o.startDate);
    if (dd === null || dd < 0) continue;
    var ph = entryPhase(o);
    var live = (ph === 'open' || ph === 'partial');
    if (!live && !(ph === 'upcoming' && planBHasFutureWindow(o))) continue;
    scored.push({ o: o, sameRegion: sameRegion ? 0 : 1, core: o.coreTier === 1 ? 0 : 1, mdiff: Math.abs(om - myMonth), sameKind: (o.sport === r.sport && o.raceType === r.raceType) ? 0 : 1 });
  }
  scored.sort(function (a, b) {
    if (a.sameRegion !== b.sameRegion) return a.sameRegion - b.sameRegion;
    if (a.core !== b.core) return a.core - b.core;
    if (a.mdiff !== b.mdiff) return a.mdiff - b.mdiff;
    if (a.sameKind !== b.sameKind) return a.sameKind - b.sameKind;
    var c = String(a.o.startDate).localeCompare(String(b.o.startDate));
    if (c) return c;
    return String(a.o.sourceKey).localeCompare(String(b.o.sourceKey));
  });
  return scored.slice(0, 3).map(function (s) { return s.o; });
}
function planBHtml(r) {
  var alts = planBFor(r);
  if (!alts.length) return '';
  var rows = alts.map(function (o) {
    var meta = (o.startDate ? fmtMDW(o.startDate) + ' · ' : '') + esc(REGION_ZH[o.region] || o.region || '') + ' · ' + esc(phaseLabelTxt(o));
    var fs = feeShort(o);
    if (fs) meta += ' · ' + esc(fs);
    return '<div class="rel-row"><a href="/race/' + esc(o.sourceKey) + '">' + esc(dispName(o)) + '</a><span class="rel-meta">' + meta + '</span></div>';
  }).join('');
  return '<div class="relblock" id="planb"><div class="rel-title">' + (EN ? 'Plan B — if the ballot does not come off' : '抽籤落選的後備選擇') + '</div>'
    + '<div style="font-size:13px;color:var(--dim);margin:2px 0 6px">' + (EN ? 'These races do not allocate places by ballot, and their entry routes are published — a workable fallback in the same season.' : '以下賽事不以抽籤分配名額，報名途徑已公布，同季可作後備計劃。') + '</div>'
    + rows + '</div>';
}
/* Design build (2026-12-21, proposal items 1/2/4/6/8): the card's
   fee line states ONLY the price a runner can enter at now — the
   same guarded figure the 費用最低 sort uses (feeHkdOf), so a card
   and the sort order can never disagree. Tier composition lives on
   the detail page's fee field, not on cards. Closed / sold-out /
   finished races show no price here at all: their status badge
   already speaks, and a historical figure reads as a live offer. */
function cardFeeLine(r) {
  if (feeClosed(r)) return '';
  var pe = perEventShort(r);
  if (pe) return pe;
  var v = feeHkdOf(r);
  if (v === null) return '';
  var note = (EN && r.feeNoteEn) ? r.feeNoteEn : (r.feeNote || '');
  var approx = !/HK[$]|港幣/.test(String(note));
  if (EN) return 'Entry fee ' + (approx ? '≈ ' : '') + 'HK$' + Math.round(v).toLocaleString('en-US');
  return '報名費' + (approx ? '約 ' : '') + 'HK$' + Math.round(v).toLocaleString('en-US');
}
function entryTypeLabel(r) {
  var m = {
    ballot: EN ? 'Ballot' : '抽籤制',
    fcfs: EN ? 'First come, first served' : '先到先得',
    qualifying: EN ? 'Qualifying standard' : '達標制',
    mixed: EN ? 'Multiple entry routes' : '多種報名途徑'
  };
  return m[r.entryType] || '';
}
/* One-line qualifying answer for the summary's fourth cell: the
   structured standard when one is stored, else the first sentence
   of the stored qualifying note, else the documents pointer, else
   an honest "not published" — never an invented threshold. */
function dsumQualLine(r) {
  var q = QUAL_STD[r.sourceKey];
  if (q) return (EN ? q.en : q.zh) + (EN ? ' qualifying standard' : '達標');
  var flat = ELIG_FLAT[r.sourceKey];
  if (flat) return EN ? flat.en : flat.zh;
  var qn = (EN && r.qualifyNoteEn) ? r.qualifyNoteEn : (r.qualifyNote || '');
  if (qn) {
    var s = String(qn);
    // Bridge Turn 59 (R225): on a partial race the first sentence of
    // the stored note usually describes the CLOSED main route, while
    // the only route a reader can still enter is a later sentence
    // (Nagoya: general first, elite second). When an open route
    // exists, start the summary at that route's sentence.
    if (entryPhase(r) === 'partial') {
      var KW59 = { qualifying: ['精英', 'elite', 'Elite', '達標', 'qualifying', 'Qualifying'], elite: ['精英', 'elite', 'Elite'], waitlist: ['候補', 'waitlist', 'Waitlist', 'waiting list'], charity: ['慈善', 'charity', 'Charity'], member: ['會員', 'member', 'Member'], package: ['套票', 'package', 'Package'], ballot: ['抽籤', 'ballot', 'Ballot'], fcfs: ['先到先得', 'first come', 'First come'] };
      var rts59 = entryRoutesOf(r);
      for (var ri59 = 0; ri59 < rts59.length; ri59++) {
        var rt59 = rts59[ri59];
        if (!rt59 || routeStatusOf(rt59) !== 'open') continue;
        var kws59 = KW59[rt59.type] || [];
        var nm59 = EN ? (rt59.nameEn || '') : (rt59.nameZh || '');
        if (nm59) kws59 = kws59.concat([nm59]);
        var hit59 = -1;
        for (var ki59 = 0; ki59 < kws59.length; ki59++) { var ix59 = s.indexOf(kws59[ki59]); if (ix59 >= 0) { hit59 = ix59; break; } }
        if (hit59 > 0) {
          var st59 = 0;
          var seps59 = ['。', '；', '; ', '. '];
          for (var si59 = 0; si59 < seps59.length; si59++) { var li59 = s.lastIndexOf(seps59[si59], hit59); if (li59 >= 0 && li59 + seps59[si59].length > st59) st59 = li59 + seps59[si59].length; }
          if (st59 > 0 && st59 < s.length) s = s.slice(st59);
        }
        break;
      }
    }
    var cut = s.search(/[。；]/);
    if (cut > 0) s = s.slice(0, cut + 1);
    if (s.length > 64) s = s.slice(0, 64) + '…';
    return s;
  }
  var docs = EN ? (r.docsListEn || r.docsList) : r.docsList;
  if (docs && docs.length) return EN ? 'Documents required — see the list below' : '需備文件 — 見下方文件清單';
  return EN ? 'No qualifying standard published' : '官方未公布達標要求';
}
/* Proposal item 4: ONE canonical trust stamp per race page — the
   verified date and the official source, in the summary. The card's
   own verified line, detail source line and guide update line stand
   down on detail pages (DETAIL_CANON) so the page never shows two
   dates for the same claim. */
var DETAIL_CANON = false;
function trustStampHtml(r) {
  var v = verifiedShown(r);
  var src = r.sourceUrl
    ? '<a href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + esc(r.sourceKey) + '">' + (EN ? 'Official site' : '官方網站') + '</a>'
    : (EN ? 'Organiser announcement' : '主辦單位公布');
  return '<div class="dsum-stamp">'
    + (v ? (EN ? 'Data verified: ' : '資料核實：') + esc(fmtDateYMD(v)) : (EN ? 'Data verified: pending' : '資料核實：待核實'))
    + ' · ' + (EN ? 'Source: ' : '來源：') + src + '</div>';
}
/* Proposal item 6(b): a thin page says plainly what is missing and
   puts the stage-appropriate action (open-entry reminder) in the
   band, instead of dressing up like a complete page. The missing
   list is the completeness gate's own parts, in reader words. */
function thinBandHtml(r) {
  var parts = completenessOf(r).parts;
  var miss = [];
  if (!parts.fee) miss.push(EN ? 'entry fee' : '費用');
  if (!parts.deadline) miss.push(EN ? 'closing date' : '截止日期');
  if (!parts.venue) miss.push(EN ? 'venue' : '比賽地點');
  if (!parts.method) miss.push(EN ? 'how to enter' : '報名方法');
  if (!miss.length) return '';
  // Cross-check fix (2026-12-26): the old wording called the whole page
  // "still being compiled" and lumped "not yet announced" together with
  // "still to be verified" — on a fully verified page missing only an
  // item the organiser has not published (Marine Corps Marathon: entry
  // closes on sell-out, no closing date exists) that misleads. State
  // which case applies: a verified page lists only what the organiser
  // has not announced; an unverified page says so plainly.
  var bandTxt = verifiedShown(r)
    ? (EN ? 'Not yet announced by the organiser: ' + miss.join(', ') + '. Everything else on this page has been verified.'
      : '以下資料官方尚未公布：' + miss.join('、') + '。本頁其餘資料已經核實。')
    : (EN ? 'Details for this race are still being compiled — ' + miss.join(', ') + ' still to be verified. They will be added once checked.'
      : '這場的資料仍在整理——' + miss.join('、') + '尚待核實，核實後即補上。');
  return '<div class="dsum-band"><span>' + bandTxt + '</span>'
    + (notifyPhase(r) ? notifyBtnHtml(r.sourceKey) : '') + '</div>';
}
function decisionSummaryHtml(r) {
  var fin = raceFinished(r);
  var c1 = '<div class="dsum-v">' + esc(phaseLabelTxt(r)) + '</div>'
    + (entryTypeLabel(r) ? '<div class="dsum-s">' + esc(entryTypeLabel(r)) + '</div>' : '');
  var c2 = fin
    ? '<div class="dsum-v">' + (r.startDate ? fmtMDW(r.startDate) : '') + '</div>'
    : dlChip(r, true, true);
  var fee = cardFeeLine(r);
  if (!fee && feeClosed(r)) fee = feeShort(r);
  var c3;
  if (fee) c3 = '<div class="dsum-v">' + esc(fee) + '</div>';
  else if (feeClosed(r)) c3 = '<div class="dsum-v">' + esc(phaseLabelTxt(r)) + '</div>';
  else c3 = '<div class="dsum-v">' + (EN ? 'Not yet announced' : '官方未公布') + '</div>';
  var c4 = '<div class="dsum-v dsum-qual">' + esc(dsumQualLine(r)) + '</div>';
  var tag = isComplete(r) ? '<span class="dsum-tag">' + (EN ? 'Complete guide' : '完整指南') + '</span>' : '';
  var band = (!isComplete(r) && !fin) ? thinBandHtml(r) : '';
  return '<div class="dsum"><div class="dsum-head"><span class="dsum-title">' + (EN ? 'At a glance' : '決策摘要') + '</span>' + tag + '</div>'
    + '<div class="dsum-grid">'
    + '<div class="dsum-cell"><div class="dsum-k">' + (EN ? 'ENTRY STATUS' : '報名狀態') + '</div>' + c1 + '</div>'
    + '<div class="dsum-cell"><div class="dsum-k">' + (EN ? 'KEY DEADLINE' : '關鍵截止') + '</div>' + c2 + '</div>'
    + '<div class="dsum-cell"><div class="dsum-k">' + (EN ? 'FEE' : '費用') + '</div>' + c3 + '</div>'
    + '<div class="dsum-cell"><div class="dsum-k">' + (EN ? 'QUALIFYING' : '資格') + '</div>' + c4 + '</div>'
    + '</div>' + trustStampHtml(r) + band + '</div>';
}
function paintRaceDetail(host, key, r) {
  // The page already heads itself with the race name (H1 + meta line);
  // the full card repeats both as its own title block, so strip the
  // card's title lines here — the card keeps them on hub pages, where
  // it is not under a same-name heading.
  // Design build (item 4): while the detail card renders, its own
  // verified / source / guide-update lines stand down — the summary
  // below carries the page's one canonical trust stamp.
  DETAIL_CANON = true;
  var html = card(r);
  DETAIL_CANON = false;
  var i1 = html.indexOf('<h3>');
  if (i1 >= 0) { var i2 = html.indexOf('</h3>', i1); if (i2 > i1) html = html.slice(0, i1) + html.slice(i2 + 5); }
  var j1 = html.indexOf('<div class="en">');
  if (j1 >= 0) { var j2 = html.indexOf('</div>', j1); if (j2 > j1) html = html.slice(0, j1) + html.slice(j2 + 6); }
  // Design build (item 1): the decision summary leads the page —
  // status, deadline, fee and qualifying answered before the deep
  // content starts.
  // Bridge R189 residual: the race note (e.g. SCHKM's side events)
  // lived only inside the collapsed card detail, so detail-page
  // readers never saw it. On the detail page it renders visibly under
  // the decision summary instead (the card's own note field stands
  // down under DETAIL_CANON, so it appears exactly once).
  var dnote = EN ? (r.noteEn || r.note) : r.note;
  html = decisionSummaryHtml(r)
    + (dnote ? '<p class="p-note" style="margin-top:8px">' + (EN ? 'Note: ' : '備註：') + esc(dnote) + '</p>' : '')
    + html;
  // Wave 14: sharing lives ON the detail page, not only inside the
  // entry action sheet — WhatsApp, Telegram and copy-link (the same
  // data-share / data-washare handlers the sheet uses, plus the new
  // Telegram one), each counted by the existing share trackers.
  html += '<div class="sharebar"><span class="sb-lbl">' + (EN ? 'Share' : '分享') + '</span>'
    + '<button type="button" class="btn btn-line" data-washare="' + esc(key) + '">WhatsApp</button>'
    + '<button type="button" class="btn btn-line" data-tgshare="' + esc(key) + '">Telegram</button>'
    + '<button type="button" class="btn btn-line" data-share="' + esc(key) + '">' + (EN ? 'Share link' : '分享連結') + '</button></div>';
  // Insurance build (2026-12-20): a ballot race carries its Plan B
  // block on its own page — see planBFor for the selection rule.
  // Design build (item 10): Plan B is decision information, so it
  // sits under the entry routes and before the guide — spliced into
  // the card just ahead of the guide block, not at the page foot.
  var pbHtml = planBHtml(r);
  if (pbHtml) {
    var gi = html.indexOf('<div class="guide"');
    if (gi >= 0) html = html.slice(0, gi) + pbHtml + html.slice(gi);
    else html += pbHtml;
  }
  var rel = relatedRaces(r);
  if (rel.length) {
    html += '<div class="relblock"><div class="rel-title">' + (EN ? 'Related races' : '相關賽事') + '</div>'
      + rel.map(function (o) {
        return '<div class="rel-row"><a href="/race/' + esc(o.sourceKey) + '">' + esc(dispName(o)) + '</a><span class="rel-meta">'
          + (o.startDate ? fmtMDW(o.startDate) + ' · ' : '') + esc(REGION_ZH[o.region] || o.region || '') + ' · ' + esc(phaseLabelTxt(o)) + '</span></div>';
      }).join('') + '</div>';
  }
  host.innerHTML = html;
  bindCardButtons();
  // Design build (item 3): the mobile sticky action bar belongs to
  // the detail page too (it previously only appeared when a list
  // card was expanded).
  try { showSticky(key); } catch (e) {}
  try {
    if (new URLSearchParams(location.search).get('cmt')) {
      var box = document.getElementById('cmt-' + key);
      if (box) {
        box.style.display = 'block';
        if (!box.getAttribute('data-loaded')) { box.setAttribute('data-loaded', '1'); loadComments(key); }
        setTimeout(function () {
          box.scrollIntoView({ behavior: 'smooth', block: 'center' });
          var ta = document.getElementById('cmttext-' + key);
          if (ta) { try { ta.focus({ preventScroll: true }); } catch (e) {} }
        }, 80);
      }
    }
  } catch (e) {}
  try {
    // Returning from sign-in for the entry pack: reopen the sheet
    // once, so the member lands where they left off.
    if (new URLSearchParams(location.search).get('esheet') && !window.__esAutoOpened) {
      window.__esAutoOpened = true;
      esheetOpen(key, null);
    }
  } catch (e) {}
}

/* ---------- zero-input default preview for 個人篩選 ---------- */
/* Wave 14 per-event fees (client mirror of the server rule): when
   the fee note prices PER EVENT, the short fee line states the
   condition instead of a bare "from" figure — 每項 HK$200，報三項共
   HK$600 — computed only when exactly one unambiguous HK$ amount
   survives outside parentheses; otherwise the stored note is
   quoted. Budget gating elsewhere stays on the stored figure. */
function perEventFee(r) {
  // STRUCTURED-FIRST (fee/stage migration, 2026-12-19): per-event
  // pricing is a stored fact (fee.perEvent / fee.perEventAmount) on
  // migrated records; the prose detection below is the fallback.
  if (r && r.fee) {
    if (!r.fee.perEvent) return null;
    return { per: (r.fee.perEventAmount != null ? r.fee.perEventAmount : null), note: String(r.feeNote || '') };
  }
  var f = String(r.feeNote || '') + ' ' + String(r.feeNoteEn || '');
  if (!/(每項|按項|per event)/i.test(f)) return null;
  var note = String(r.feeNote || '');
  var bare = note.replace(/（[^）]*）/g, '').replace(/\\([^)]*\\)/g, '');
  var amounts = [], m, re = /HK\\$\\s?([0-9,]+(?:\\.[0-9]+)?)/g;
  while ((m = re.exec(bare))) { var n = Number(m[1].replace(/,/g, '')); if (n > 0 && amounts.indexOf(n) < 0) amounts.push(n); }
  return { per: amounts.length === 1 ? amounts[0] : null, note: note };
}
function perEventShort(r) {
  var pe = perEventFee(r);
  if (!pe) return '';
  if (pe.per !== null) return EN ? ('HK$' + pe.per.toLocaleString('en-US') + ' per event — three events HK$' + (pe.per * 3).toLocaleString('en-US')) : ('每項 HK$' + pe.per.toLocaleString('en-US') + '，報三項共 HK$' + (pe.per * 3).toLocaleString('en-US'));
  return pe.note;
}
function feeShort(r) {
  var peS = perEventShort(r);
  if (peS) return peS;
  var fx = fxLine(r).replace(/<[^>]+>/g, '');
  if (fx) return fx;
  // Same guarded figure the 費用最低 sort uses, so the card's "from"
  // price and the sort order can never disagree (a member discount
  // amount is not the fee).
  var v = feeHkdOf(r);
  if (v === null) return '';
  var approx = !/HK[$]|港幣/.test(String((EN && r.feeNoteEn) ? r.feeNoteEn : (r.feeNote || '')));
  // Wave 18: a closed race's short fee is reference-only too — the
  // status marker ALWAYS rides along here: feeShort surfaces show
  // only this figure (the full fee note, which may itself say
  // 售罄/sold out, is not visible), so "from HK$X" must never stand
  // alone as what reads as a live offer.
  var cm = feeClosed(r) ? feeClosedMark(r) : '';
  if (EN) return 'Entry fee ' + (approx ? '≈ ' : '') + 'HK$' + Math.round(v).toLocaleString('en-US') + cm;
  return '報名費' + (approx ? '約 ' : '') + 'HK$' + Math.round(v).toLocaleString('en-US') + cm;
}
function renderDefaultPreview() {
  var wrap = document.getElementById('ai-default');
  var el = document.getElementById('def-list');
  if (!wrap || !el) return;
  var list = RACES.filter(function (r) {
    // Cut batch 2 (audit item 20): the no-form preview on /match now
    // leads with overseas races closing soon — the sword — instead of
    // a Hong Kong list. Same gates as before: registration-required
    // races are out, and the record must be core-complete.
    return r.region !== 'hong_kong' && r.startDate && daysToDate(r.startDate) >= 0 && !raceFinished(r) && entryLive(r) && !associationGate(r) && isComplete(r);
  }).sort(function (a, b) { return String(a.entryDeadline || a.ballotCloseDate || a.startDate).localeCompare(String(b.entryDeadline || b.ballotCloseDate || b.startDate)); }).slice(0, 5);
  if (!list.length) { wrap.style.display = 'none'; return; }
  el.innerHTML = list.map(function (r) {
    var meta = fmtMDW(r.startDate) + (r.venue ? ' · ' + esc(dispVenue(r)) : '') + (feeShort(r) ? ' · ' + esc(feeShort(r)) : '') + (r.entryDeadline ? ' · ' + dlLabel(r) + ' ' + fmtMDW(r.entryDeadline) : '');
    return '<div class="first-row"><div><div class="nm">' + esc(dispName(r)) + '</div><div class="meta">' + meta + '</div></div>'
      + statusBadge(r)
      + (entryLive(r) && r.sourceUrl
        ? '<a class="btn btn-line lk" href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + esc(r.sourceKey) + '">官方詳情 ↗</a>'
        : '<a class="btn btn-line lk" href="/race/' + esc(r.sourceKey) + '" style="text-decoration:none">詳情</a>')
      + '</div>';
  }).join('');
}

/* ---------- hub teaser: editorial 精選 preview (top 6) ---------- */
function renderHubPreview() {
  var el = document.getElementById('hub-grid');
  if (!el) return;
  // Review bridge R43 — Lau's decision, option A (2026-12-20): this
  // section is headed 精選賽事， so it shows the REAL featured top 6 —
  // curatedList().slice(0, 6), the same set and order the /races
  // 精選 leads with. The wave-7/D cross-module dedupe (personal strip,
  // key overseas, package shelf, countdown) starved this grid down to
  // 2 local cards while /races showed the full curated set under the
  // same name — the label lied. Duplication with the modules above is
  // accepted by decision; the label now tells the truth. (The earlier
  // backfill variant only fired below 4 cards and still reordered the
  // set; it is superseded by this decision.)
  var list = curatedList().slice(0, 6);
  el.innerHTML = list.length ? list.map(cardSlim).join('') : '<p style="color:var(--dim);font-size:13.5px">暫時未有精選賽事，去<a href="/races" style="color:var(--accent);font-weight:700">賽事頁</a>看全部。</p>';
  bindCardButtons();
}

/* Package column (wave 20, Lau 18 Dec): every race with a live
   package, in its own home section between the overseas module and
   the closing strip. Unlike the discovery modules around it, this
   column does NOT dedupe against them — its contract is the full
   live-package shelf, and dedupe would silently drop a race already
   shown above (Gold Coast sits in the overseas module). Order:
   actionable phases first by next key date, then upcoming, closed,
   and unannounced last. Cards render each race's stored status
   as-is — an unannounced edition (Sapporo) shows 官方未公布 here;
   the column is a package listing, not a quality claim. */
function pkgColumnList() {
  function tier(r) {
    var p = entryPhase(r);
    if (p === 'open' || p === 'ballot-open' || p === 'partial') return 0;
    if (p === 'upcoming') return 1;
    if (p === 'closed') return 2;
    return 3;
  }
  return RACES.filter(function (r) { return hasLivePackage(r); }).sort(function (a, b) {
    var t = tier(a) - tier(b);
    if (t) return t;
    return String(nextKeyDate(a)).localeCompare(String(nextKeyDate(b)));
  });
}
function renderHubPkg() {
  var el = document.getElementById('hub-pkg-grid');
  if (!el) return;
  var list = pkgColumnList();
  var sec = document.getElementById('sec-hub-pkg');
  if (!list.length) { if (sec) sec.style.display = 'none'; return; }
  if (sec) sec.style.display = '';
  el.innerHTML = list.map(cardSlim).join('');
  bindCardButtons();
}

/* Next step after a calculator result (wave 4): the nearest races
   whose entries are still open at the distance just calculated, from
   stored data — a verdict must not be a dead end. Races come from the
   same effective-phase test the cards use; nothing is invented.
   Wave C (critique fix, 2026-12-19): 'partial' races are NOT listed
   here. The heading claims entry at THIS distance, but a partial
   verdict is race-level — some distances are full (Ho Chi Minh City:
   the marathon is closed with a waitlist while the half and 10K are
   first-come; Vienna: marathon and half sold out, 10K/5K open). The
   cards can carry that nuance in the partial note; this list cannot,
   so it admits only phases the shared engine calls fully enterable
   (open / ballot-open) and lets the partial races speak for
   themselves on their own pages. */
function nextRacesHtml(bucket, sport) {
  var list = RACES.filter(function (r) {
    var ph = entryPhase(r);
    if ((ph !== 'open' && ph !== 'ballot-open') || raceFinished(r) || !r.startDate) return false;
    var dd = daysToDate(r.startDate);
    if (dd === null || dd < 0) return false;
    if (sport) return r.sport === sport;
    return r._dist && r._dist.indexOf(bucket) >= 0;
  }).sort(function (a, b) { return String(a.startDate).localeCompare(String(b.startDate)); }).slice(0, 3);
  if (!list.length) return '';
  return '<div style="margin-top:12px"><div style="font-weight:800;font-size:14px">' + (EN ? 'Next step — races at this distance you can still enter' : '下一步 — 此距離現正接受報名的賽事') + '</div>'
    + list.map(function (r) {
      return '<div style="margin-top:6px"><a href="/race/' + esc(r.sourceKey) + '" style="color:var(--accent);font-weight:700">' + esc(dispName(r)) + '</a> <span style="color:var(--dim);font-size:13px">' + fmtMDW(r.startDate) + (r.entryDeadline ? ' · ' + (EN ? 'entries close ' : '截止 ') + fmtMDW(r.entryDeadline) : '') + '</span></div>';
    }).join('') + '</div>';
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
  else { goal = rd('calc-t-h') * 3600 + rd('calc-t-m') * 60 + rd('calc-t-s'); goalName = '你的自訂目標'; }
  out.style.display = 'block';
  if (!pb || !goal) { out.textContent = '輸入你的 PB 時間（與目標時間）才能計算。'; return; }
  var crng = CALC_RANGE[dist];
  if (crng && (pb < crng[0] || pb > crng[1])) { out.textContent = '輸入的 PB 時間似乎不合常理，請確認輸入。'; return; }
  if (target === 'custom' && crng && (goal < crng[0] || goal > crng[1])) { out.textContent = '輸入的目標時間似乎不合常理，請確認輸入。'; return; }
  var km = CALC_KM[dist];
  var distName = EN ? (dist === 'marathon' ? 'Marathon' : (dist === 'half' ? 'Half marathon' : '10K')) : (dist === 'marathon' ? '全馬' : (dist === 'half' ? '半馬' : '10K'));
  var head = EN
    ? goalName + ' (' + distName + ' · ' + (sex === 'male' ? 'Men' : 'Women') + '): ' + fmtTime(goal) + ', average pace ' + fmtPace(goal / km) + '.'
    : goalName + '（' + distName + '・' + (sex === 'male' ? '男子' : '女子') + '）：' + fmtTime(goal) + '，即是平均 ' + fmtPace(goal / km) + '。';
  if (pb <= goal) out.innerHTML = '<strong>' + esc(head) + '</strong><br>' + (EN
    ? 'Your PB ' + fmtTime(pb) + ' is already inside the standard by ' + fmtTime(goal - pb) + ' — you qualify. Next: pick a recognised race below and push it further.'
    : '你的 PB ' + fmtTime(pb) + ' 已經快過門檻 ' + fmtTime(goal - pb) + ' — 達標了，恭喜！下一步：看看哪場認可賽事適合你再跑快一點。');
  else out.innerHTML = '<strong>' + esc(head) + '</strong><br>' + (EN
    ? 'Your PB ' + fmtTime(pb) + ' — gap ' + fmtTime(pb - goal) + ', about ' + Math.round((pb - goal) / km) + ' sec/km faster. No need to close it all at once — narrow it season by season.'
    : '你的 PB ' + fmtTime(pb) + '，還差 ' + fmtTime(pb - goal) + '，即是每公里要快約 ' + Math.round((pb - goal) / km) + ' 秒。不用一次全部追回 — 逐季收窄，千里之行，始於足下。');
  if (target === 'schkm' && pb <= goal) {
    var pbdEl = document.getElementById('calc-pb-date');
    var pbds = pbdEl ? pbdEl.value : '';
    if (!pbds) {
      out.innerHTML = '<strong>' + esc(head) + '</strong><br>' + (EN ? 'Your PB ' + fmtTime(pb) + ' meets the standard on time — but Challenge Group times only count when run between 1 January 2025 and 31 August 2026. Enter the date of this PB to check.' : '你的 PB ' + fmtTime(pb) + ' 在時間上達到門檻 — 但挑戰組只計算 2025 年 1 月 1 日至 2026 年 8 月 31 日期間內做出的成績，請填寫 PB 日期核對。');
    } else if (pbds < '2025-01-01' || pbds > '2026-08-31') {
      out.innerHTML = '<strong>' + esc(head) + '</strong><br>' + (EN ? 'Your PB ' + fmtTime(pb) + ' meets the standard on time, but it was run on ' + pbds + ', outside the Challenge Group qualifying window (1 January 2025 to 31 August 2026) — under the official terms it does not count towards the 2027 Challenge Group.' : '你的 PB ' + fmtTime(pb) + ' 在時間上達到門檻，但 PB 日期（' + pbds + '）不在挑戰組指定期間（2025 年 1 月 1 日至 2026 年 8 月 31 日）之內，按官方條款不計入 2027 挑戰組達標。');
    }
  }
  out.innerHTML += nextRacesHtml(dist === 'marathon' ? 'full' : dist, null);
  var cbm = {};
  if (dist === 'marathon') cbm.marathon = pb; else if (dist === 'half') cbm.half = pb; else if (dist === '10k') cbm['10k'] = pb;
  calcBridgeOffer('calc-out', cbm);
  shareCardBtn('calc-out', {
    kicker: EN ? 'ALLEZ STANDARDS CALCULATOR' : 'ALLEZ 達標計數機',
    title: EN ? 'How far off the standard?' : '差多少才能達標？',
    fname: 'gap',
    lines: [
      { k: EN ? 'Target' : '目標', v: (target === 'top100' ? (EN ? 'Hong Kong Top 100 threshold' : '香港長跑百傑入榜門檻') : (target === 'schkm' ? (EN ? 'SCHKM 2027 Challenge Group' : '渣打馬拉松 2027 挑戰組') : (EN ? 'Custom target' : '自訂目標'))) + ' · ' + (EN ? (dist === 'marathon' ? 'Marathon' : (dist === 'half' ? 'Half marathon' : '10K')) : distName) + ' · ' + (EN ? (sex === 'male' ? 'Men' : 'Women') : (sex === 'male' ? '男子' : '女子')) },
      { k: EN ? 'Standard' : '達標時間', v: fmtTime(goal) },
      { k: EN ? 'Your PB' : '你的 PB', v: fmtTime(pb) },
      { k: pb <= goal ? (EN ? 'Ahead by' : '快過門檻') : (EN ? 'Gap' : '還差'), v: fmtTime(Math.abs(pb - goal)) },
      { k: EN ? 'Verdict' : '結果', v: pb <= goal ? (EN ? 'Standard met' : '達標了') : (EN ? 'Not yet' : '尚未達標') }
    ]
  });
}

/* ---------- calculator → profile bridge ----------
   After a calculator result, offer (never push) to carry the times the
   visitor just typed into their personal profile. The times wait in
   localStorage under CALC_BRIDGE_KEY; /account picks them up, prefills
   the matching PB fields (5K / 10K / half / marathon only) and lets the
   member review and save through the normal profile save. Dismissing
   the card silences it for good on this device (localStorage). */
var CALC_BRIDGE_KEY = 'allez-calc-bridge';
var PF_FROM_CALC = false;
function calcBridgeOffer(anchorId, pb) {
  var keys = [];
  if (pb) for (var k in pb) if (pb[k] > 0) keys.push(k);
  if (!keys.length) return;
  try { if (localStorage.getItem('allez-bridge-no')) return; } catch (e) {}
  var anchor = document.getElementById(anchorId);
  if (!anchor || !anchor.parentNode) return;
  var old = document.getElementById('calc-bridge-card');
  if (old && old.parentNode) old.parentNode.removeChild(old);
  var card = document.createElement('div');
  card.id = 'calc-bridge-card';
  card.className = 'answer';
  card.style.display = 'block';
  card.style.marginTop = '12px';
  card.innerHTML = '<p style="font-size:14.5px"><strong>將你輸入的時間存入個人履歷</strong></p>'
    + '<p style="font-size:13.5px;color:var(--dim);margin-top:4px">存入後，你的清單與推薦會按這些時間計算。</p>'
    + '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-red" id="calc-bridge-go">存入履歷</button><button type="button" class="btn btn-line" id="calc-bridge-no">不用了</button></div>';
  anchor.parentNode.insertBefore(card, anchor.nextSibling);
  document.getElementById('calc-bridge-go').addEventListener('click', function () {
    try { localStorage.setItem(CALC_BRIDGE_KEY, JSON.stringify({ pb: pb, ts: Date.now() })); } catch (e) {}
    track('calc_to_profile');
    location.href = '/account';
  });
  document.getElementById('calc-bridge-no').addEventListener('click', function () {
    try { localStorage.setItem('allez-bridge-no', '1'); } catch (e) {}
    card.style.display = 'none';
  });
}
function loadCalcBridge() { try { var o = JSON.parse(localStorage.getItem(CALC_BRIDGE_KEY) || 'null'); return (o && o.pb && typeof o.pb === 'object') ? o : null; } catch (e) { return null; } }
function clearCalcBridge() { try { localStorage.removeItem(CALC_BRIDGE_KEY); } catch (e) {} }

/* ---------- calculator state: remember every field, share every PB ----------
   All calculator inputs on /rankings (and the shared panels on /schkm)
   persist by element id in localStorage, so a language switch, a trip
   to another page or an accidental reload no longer wipes a filled
   split sheet. On top of that, a PB typed into any one calculator is
   shared with the others by distance: the gap calculator, the
   qualifying panel and the predictor stop asking for the same fact
   four times. */
var CALC_STATE_KEY = 'allez-calc-state';
var CALC_PBS_KEY = 'allez-calc-pbs';
function hmsRead(p) {
  var h = document.getElementById(p + '-h'), m = document.getElementById(p + '-m'), s = document.getElementById(p + '-s');
  if (!h || !m || !s) return 0;
  return (parseInt(h.value || '0', 10) || 0) * 3600 + (parseInt(m.value || '0', 10) || 0) * 60 + (parseInt(s.value || '0', 10) || 0);
}
function hmsWrite(p, sec) {
  var h = document.getElementById(p + '-h'), m = document.getElementById(p + '-m'), s = document.getElementById(p + '-s');
  if (!h || !m || !s || !sec) return;
  h.value = Math.floor(sec / 3600); m.value = Math.floor((sec % 3600) / 60); s.value = sec % 60;
}
function syncCalcPbs() {
  var store = {};
  try { store = JSON.parse(localStorage.getItem(CALC_PBS_KEY) || '{}') || {}; } catch (e) {}
  var calcDistEl = document.getElementById('calc-dist');
  var groups = [
    { p: 'calc-pb', dist: calcDistEl ? calcDistEl.value : '' },
    { p: 'qual-pb', dist: 'marathon' },
    { p: 'pred-t1', dist: (function () { var e = document.getElementById('pred-ev1'); var v = e ? e.value : ''; return { emar: 'marathon', ehm: 'half', e10000: '10k', e5000: '5k' }[v] || ''; })() }
  ];
  groups.forEach(function (g) {
    if (!g.dist) return;
    var v = hmsRead(g.p);
    if (v > 0) store[g.dist] = v;
  });
  groups.forEach(function (g) {
    if (!g.dist) return;
    if (hmsRead(g.p) <= 0 && store[g.dist] > 0) hmsWrite(g.p, store[g.dist]);
  });
  try { localStorage.setItem(CALC_PBS_KEY, JSON.stringify(store)); } catch (e) {}
}
function wireCalcPersistence() {
  var panels = ['calc-panel', 'qual-panel', 'pred-panel', 'hyrox-panel'];
  var any = false;
  panels.forEach(function (pid) { if (document.getElementById(pid)) any = true; });
  if (!any) return;
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(CALC_STATE_KEY) || '{}') || {}; } catch (e) {}
  var els = [];
  panels.forEach(function (pid) {
    var panel = document.getElementById(pid);
    if (!panel) return;
    var found = panel.querySelectorAll('input, select, textarea');
    for (var i = 0; i < found.length; i++) if (found[i].id) els.push(found[i]);
  });
  els.forEach(function (el) {
    if (saved[el.id] !== undefined && saved[el.id] !== null && saved[el.id] !== '') {
      if (el.type === 'checkbox') el.checked = !!saved[el.id];
      else el.value = saved[el.id];
    }
  });
  syncCalcPbs();
  els.forEach(function (el) {
    var save = function () {
      try {
        var s = JSON.parse(localStorage.getItem(CALC_STATE_KEY) || '{}') || {};
        s[el.id] = el.type === 'checkbox' ? !!el.checked : el.value;
        localStorage.setItem(CALC_STATE_KEY, JSON.stringify(s));
      } catch (e) {}
      syncCalcPbs();
    };
    el.addEventListener('input', save);
    el.addEventListener('change', save);
  });
}

/* ---------- qualifying gap: overseas majors' time standards ---------- */
// Standards verified 2026-12-16 against each the official page of each organiser page:
// Boston — baa.org qualify page (2027/2028 standards + the official
// 2027 acceptance cut-off of 5:17); Chicago — chicagomarathon.com apply
// page (2027 time-qualifier table); New York — NYRR time-qualifiers page
// (2027 standards); Berlin — SCC Events registration page (fast-runner
// standards by birth year, as also stored in the race's qualifyNote);
// London — London Marathon Events Good For Age page (2027, UK residents
// only, times are "sub" — the runner must be UNDER the listed time).
var QUAL_STD = {
  'boston-marathon-2027': {
    zh: '波士頓馬拉松', en: 'Boston Marathon', cutoff: 317,
    ages: [['18–34', 10500, 12300], ['35–39', 10800, 12600], ['40–44', 11100, 12900], ['45–49', 11700, 13500], ['50–54', 12000, 13800], ['55–59', 12600, 14400], ['60–64', 13800, 15600], ['65–69', 14700, 16500], ['70–74', 15600, 17400], ['75–79', 16500, 18300], ['80+', 17400, 19200]],
    noteZh: '達標只取得申請資格，並不保證名額。2027 年實際取錄門檻為較標準快 5 分 17 秒（主辦單位公布）。年齡組別以比賽日（2027 年 4 月 19 日）年齡計算；成績須為認證全馬賽事的淨時間（晶片時間）。',
    noteEn: 'Meeting the standard only earns the right to apply — it does not guarantee a place. The actual acceptance cut-off for 2027 was 5:17 under the standard (published by the organiser). Age groups use your age on race day (19 April 2027); the time must be a net (chip) time from a certified marathon.'
  },
  'chicago-marathon-2027': {
    zh: '芝加哥馬拉松', en: 'Chicago Marathon', cutoff: 0,
    ages: [['16–34', 10200, 12000], ['35–39', 10500, 12300], ['40–44', 10800, 12600], ['45–49', 11400, 13200], ['50–54', 11700, 13500], ['55–59', 12300, 14100], ['60–64', 13200, 15300], ['65–69', 14100, 16200], ['70–74', 15300, 17100], ['75–79', 16200, 18000], ['80+', 17400, 19200]],
    noteZh: '時間達標組：達標並經主辦單位核實成績，即可保證名額。年齡組別以比賽日年齡計算；成績須於 2025 年 1 月 1 日至 2026 年 10 月 29 日期間，在 USATF、世界田聯或同等機構認證的賽道跑出。',
    noteEn: 'Time qualifier: meet the standard and have the result verified by the organiser and your place is guaranteed. Age groups use your age on race day; the time must be run between 1 January 2025 and 29 October 2026 on a course certified by USATF, World Athletics or an equivalent body.'
  },
  'nyc-marathon-2027': {
    zh: '紐約馬拉松', en: 'New York City Marathon', cutoff: 0,
    ages: [['18–34', 10380, 11580], ['35–39', 10500, 11700], ['40–44', 10680, 12360], ['45–49', 11100, 13080], ['50–54', 11640, 13860], ['55–59', 12180, 15000], ['60–64', 12840, 16020], ['65–69', 13500, 17400], ['70–74', 15000, 19800], ['75–79', 16200, 21600], ['80+', 17700, 23700]],
    noteZh: '於 NYRR 賽事跑出達標時間者可獲保證名額；於其他認證賽事達標者須另行申請，名額有限，不保證取錄。年齡組別以 2027 年 11 月 7 日年齡計算；以淨時間（晶片時間）為準。',
    noteEn: 'Running the standard at an NYRR race earns a guaranteed place; hitting it at another certified race requires a separate application with limited places — acceptance is not guaranteed. Age groups use your age on 7 November 2027; net (chip) time counts.'
  },
  'berlin-marathon-2027': {
    zh: '柏林馬拉松', en: 'Berlin Marathon', cutoff: 0, byBirthYear: true,
    ages: [['1983–2009', 9900, 11400], ['1968–1982', 10500, 12600], ['1967 or earlier', 12300, 15600]],
    agesZh: [['1983–2009 年出生', 9900, 11400], ['1968–1982 年出生', 10500, 12600], ['1967 年或以前出生', 12300, 15600]],
    noteZh: '快速跑手組以出生年份分組。成績須為 2025 或 2026 年在 AIMS 認證、USATF 名錄或世界馬拉松大滿貫年齡組排名賽事跑出的全馬時間，並須提交官方成績證明；登記為快速跑手不保證名額。',
    noteEn: 'Fast-runner groups are set by birth year. The time must be a marathon run in 2025 or 2026 at an AIMS-certified, USATF-listed or AbbottWMM Age Group World Rankings race, with an official results certificate submitted; registering as a fast runner does not guarantee a place.'
  },
  'london-marathon-2027': {
    zh: '倫敦馬拉松（Good For Age）', en: 'London Marathon (Good For Age)', cutoff: 0, subOnly: true,
    ages: [['18–39', 10320, 13080], ['40–44', 10620, 13380], ['45–49', 10920, 13560], ['50–54', 11220, 13980], ['55–59', 11520, 14280], ['60–64', 12840, 15780], ['65–69', 13920, 17580], ['70–74', 17520, 21180], ['75–79', 18420, 22380], ['80–84', 19620, 23880], ['85–89', 22200, 25800], ['90+', 26400, 27900]],
    noteZh: 'Good For Age 只限英國居民申請，香港跑手一般不符合資格，此表僅供參考。所列為須「快於」的時間；年齡組別以跑出成績當日的年齡計算；名額 6,000 個，按成績最快者優先取錄，達標不保證名額。',
    noteEn: 'Good For Age is open to UK residents only — most Hong Kong runners are not eligible; this table is for reference. Listed times must be beaten (run under the time). Age groups use your age on the day you ran the time; 6,000 places are allocated fastest-first, so meeting the time does not guarantee a place.'
  }
};
function qualSyncAges() {
  var race = document.getElementById('qual-race');
  var ageSel = document.getElementById('qual-age');
  if (!race || !ageSel) return;
  var q = QUAL_STD[race.value];
  if (!q) return;
  var labels = (EN && q.ages) ? q.ages : (q.agesZh || q.ages);
  if (!EN) labels = q.agesZh || q.ages;
  ageSel.innerHTML = labels.map(function (a, i) { return '<option value="' + i + '">' + a[0] + '</option>'; }).join('');
  var lab = document.getElementById('qual-age-label');
  if (lab) lab.textContent = q.byBirthYear ? (EN ? 'Birth year' : '出生年份') : (EN ? 'Age group (age on race day)' : '年齡組別（比賽日歲數）');
  var note = document.getElementById('qual-note');
  if (note) note.textContent = EN ? q.noteEn : q.noteZh;
}
function qualRun() {
  var raceEl = document.getElementById('qual-race');
  var sexEl = document.getElementById('qual-sex');
  var ageEl = document.getElementById('qual-age');
  var out = document.getElementById('qual-out');
  if (!raceEl || !out) return;
  var q = QUAL_STD[raceEl.value];
  if (!q) return;
  function rd(p) { var v = parseInt(document.getElementById(p).value || '0', 10); return isNaN(v) ? 0 : v; }
  var pb = rd('qual-pb-h') * 3600 + rd('qual-pb-m') * 60 + rd('qual-pb-s');
  var row = q.ages[parseInt(ageEl.value || '0', 10)] || q.ages[0];
  var ageLabel = (ageEl.options && ageEl.options[ageEl.selectedIndex]) ? ageEl.options[ageEl.selectedIndex].textContent : row[0];
  var goal = sexEl.value === 'female' ? row[2] : row[1];
  var raceName = EN ? q.en : q.zh;
  out.style.display = 'block';
  if (!pb) { out.textContent = EN ? 'Enter your marathon PB first.' : '請先輸入你的全馬 PB。'; return; }
  var rng = CALC_RANGE.marathon;
  if (pb < rng[0] || pb > rng[1]) { out.textContent = EN ? 'That PB does not look plausible — please check it.' : '輸入的 PB 時間似乎不合常理，請確認輸入。'; return; }
  var head = raceName + (EN ? ' standard' : '達標標準') + '（' + ageLabel + ' · ' + (sexEl.value === 'female' ? (EN ? 'Women' : '女子') : (EN ? 'Men' : '男子')) + '）：' + fmtTime(goal) + (q.subOnly ? (EN ? ' (must run under this time)' : '（須快於此時間）') : '') + '，' + (EN ? 'average pace ' : '平均配速 ') + fmtPace(goal / 42.195) + '。';
  var lines = ['<strong>' + esc(head) + '</strong>'];
  if (pb <= goal) {
    lines.push(EN ? 'Your PB ' + fmtTime(pb) + ' meets the standard by ' + fmtTime(goal - pb) + '.' : '你的 PB ' + fmtTime(pb) + ' 已達到標準，快了 ' + fmtTime(goal - pb) + '。');
    if (q.cutoff) {
      var co = goal - q.cutoff;
      if (pb <= co) lines.push(EN ? 'It also clears the 2027 acceptance cut-off (' + fmtTime(co) + ') by ' + fmtTime(co - pb) + '.' : '亦達到 2027 年實際取錄門檻（' + fmtTime(co) + '），快了 ' + fmtTime(co - pb) + '。');
      else lines.push(EN ? 'But the 2027 acceptance cut-off was ' + fmtTime(co) + ' — you are ' + fmtTime(pb - co) + ' short of the time that actually got in.' : '不過 2027 年實際取錄門檻為 ' + fmtTime(co) + '，你還差 ' + fmtTime(pb - co) + ' 才達到當年真正取錄的時間。');
    }
  } else {
    lines.push(EN ? 'Your PB ' + fmtTime(pb) + ' is ' + fmtTime(pb - goal) + ' short — about ' + Math.round((pb - goal) / 42.195) + ' seconds per kilometre to find.' : '你的 PB ' + fmtTime(pb) + '，還差 ' + fmtTime(pb - goal) + '，即每公里要快約 ' + Math.round((pb - goal) / 42.195) + ' 秒。');
    if (q.cutoff) {
      var co2 = goal - q.cutoff;
      lines.push(EN ? 'Against the 2027 acceptance cut-off (' + fmtTime(co2) + '), the gap is ' + fmtTime(pb - co2) + '.' : '若以 2027 年實際取錄門檻（' + fmtTime(co2) + '）計，差距為 ' + fmtTime(pb - co2) + '。');
    }
  }
  out.innerHTML = lines.join('<br>');
  out.innerHTML += nextRacesHtml('full', null);
  calcBridgeOffer('qual-out', { marathon: pb });
  var qlines = [
    { k: EN ? 'Race' : '賽事', v: raceName },
    { k: EN ? 'Group' : '組別', v: ageLabel + ' · ' + (sexEl.value === 'female' ? (EN ? 'Women' : '女子') : (EN ? 'Men' : '男子')) },
    { k: EN ? 'Standard' : '達標標準', v: fmtTime(goal) },
    { k: EN ? 'Your PB' : '你的 PB', v: fmtTime(pb) },
    { k: pb <= goal ? (EN ? 'Ahead by' : '快過標準') : (EN ? 'Gap' : '還差'), v: fmtTime(Math.abs(pb - goal)) }
  ];
  if (q.cutoff) qlines.push({ k: EN ? '2027 acceptance cut-off' : '2027 實際取錄門檻', v: fmtTime(goal - q.cutoff) });
  shareCardBtn('qual-out', { kicker: EN ? 'ALLEZ QUALIFYING GAP' : 'ALLEZ 達標差距', title: EN ? 'Qualifying gap' : '達標差距', fname: 'qualifying', lines: qlines });
}

/* ---------- HYROX podium standards + gap calculator + predictor ---------- */
// Standards: official HYROX results (results.hyrox.com), 3rd-place finishers
// at the 2026 World Championships + major races, median across races.
// Predictor: published models only (Riegel 1978; Rappelt et al. 2026;
// Yustres Amores et al. 2026; Gutierrez-Hellin et al. 2026). Strength
// inputs (squat/deadlift 1RM) are NOT used: no published link to HYROX
// station performance exists (Brandt et al. 2025). Research notes:
// hyrox-standards-research-2026-12-16.
var HYROX_STD = {"pro|M|U24":[3730,1701,256,236,203,221,183,243,99,187,236,3],"pro|M|25":[3378,1722,236,231,155,195,156,242,95,186,258,3],"pro|M|30":[3416,1727,253,232,182,192,157,241,82,174,221,3],"pro|M|35":[3687,1736,228,236,198,208,145,249,96,167,268,3],"pro|M|40":[3579,1676,232,234,192,231,151,245,107,199,306,3],"pro|M|45":[4075,1707,282,251,192,258,199,264,108,260,358,3],"pro|M|50":[4670,2097,343,262,249,267,261,260,110,280,403,3],"pro|M|55":[4367,1965,324,254,243,325,247,263,127,285,392,3],"pro|M|60":[7074,2489,1001,314,474,472,443,319,252,491,823,1],"pro|W|U24":[4061,1847,246,270,202,217,218,266,120,209,247,3],"pro|W|25":[3855,1735,247,255,158,231,263,268,109,218,250,3],"pro|W|30":[3827,1790,282,265,177,225,212,282,113,221,274,3],"pro|W|35":[3958,1813,248,274,177,214,226,274,117,197,242,3],"pro|W|40":[4248,1974,277,266,198,266,217,283,107,204,265,3],"pro|W|45":[4868,2040,302,288,199,244,291,308,140,290,319,3],"pro|W|50":[5044,2090,393,290,257,264,349,308,156,300,356,3],"pro|W|55":[5040,2007,580,294,280,335,330,306,166,340,404,2],"open|M|U24":[3538,1772,266,246,136,169,174,250,92,167,226,4],"open|M|25":[3586,1753,247,238,131,180,186,251,96,184,224,4],"open|M|30":[3528,1734,247,238,126,178,181,246,94,198,230,4],"open|M|35":[3520,1695,262,243,120,186,172,253,98,184,242,4],"open|M|40":[3678,1734,280,242,134,199,182,252,90,193,250,4],"open|M|45":[3866,1862,350,248,140,205,224,252,98,209,284,4],"open|M|50":[4116,1997,299,250,142,202,234,264,104,272,334,4],"open|M|55":[4414,2052,305,252,168,247,266,262,107,276,338,4],"open|M|60":[4969,2231,339,268,172,218,309,275,110,313,431,5],"open|M|65":[5656,2507,395,278,196,286,356,300,138,366,584,4],"open|M|70+":[5727,2883,375,276,219,299,344,313,117,361,545,1],"open|W|U24":[3978,1944,284,282,130,230,218,290,108,182,254,4],"open|W|25":[3986,1948,274,286,128,220,205,296,111,181,241,4],"open|W|30":[4048,1926,284,280,124,218,264,288,98,198,248,4],"open|W|35":[4069,1918,336,280,146,226,230,280,107,188,224,4],"open|W|40":[4022,1900,302,280,120,214,224,284,103,216,270,4],"open|W|45":[4340,2002,374,278,149,270,266,296,115,199,272,4],"open|W|50":[4626,2230,324,297,150,264,302,302,115,245,298,4],"open|W|55":[4848,2368,452,301,146,276,287,315,118,258,251,4],"open|W|60":[5042,2358,343,311,152,315,305,324,135,266,323,5],"open|W|65":[6783,2745,520,342,217,415,530,372,133,411,505,3],"open|W|70+":[5939,2666,567,348,247,471,428,373,143,288,412,1],"doubles|M|U24":[3565,1928,318,215,86,151,152,235,85,169,224,3],"doubles|M|25":[3348,1661,272,233,97,141,137,249,80,158,228,3],"doubles|M|30":[3385,1736,279,229,100,144,127,248,82,167,225,3],"doubles|M|35":[3453,1789,281,217,90,135,151,242,85,175,216,3],"doubles|M|40":[3683,2033,342,214,104,129,157,243,92,173,223,3],"doubles|M|45":[4018,2141,369,235,98,174,203,266,100,223,249,3],"doubles|M|50":[4092,2240,368,236,109,185,141,264,106,181,250,3],"doubles|M|55":[4552,2333,560,240,108,216,231,262,105,222,280,2],"doubles|M|60":[5568,2968,684,250,134,210,250,292,142,325,318,2],"doubles|W|U24":[4052,2115,344,271,95,174,198,289,89,168,210,3],"doubles|W|25":[3864,2221,335,252,88,151,167,274,90,170,209,3],"doubles|W|30":[3857,2135,345,249,84,158,199,275,100,174,235,3],"doubles|W|35":[3976,2063,366,268,97,218,194,281,94,184,238,3],"doubles|W|40":[4078,2379,355,259,80,183,193,276,90,181,217,3],"doubles|W|45":[4504,2385,378,271,109,247,256,299,111,220,249,3],"doubles|W|50":[4651,2401,408,274,103,217,261,309,106,229,269,3],"doubles|W|55":[5223,2839,547,304,132,283,278,320,130,240,293,3],"doubles|W|60":[6272,3034,864,308,166,291,326,344,172,346,428,2],"doubles|X|U24":[3726,2061,362,235,115,191,138,251,92,172,230,3],"doubles|X|25":[3559,1945,306,225,98,189,130,252,87,164,222,3],"doubles|X|30":[3461,1862,298,224,104,160,139,243,93,160,210,3],"doubles|X|35":[3698,1951,433,230,104,159,166,250,94,164,227,3],"doubles|X|40":[3825,2065,325,227,112,185,151,240,79,156,230,3],"doubles|X|45":[4072,2179,473,248,121,193,168,257,90,197,246,3],"doubles|X|50":[4353,2496,463,248,134,199,173,270,119,206,244,3],"doubles|X|55":[4509,2185,518,250,137,233,228,286,122,252,301,2],"doubles|X|60":[7522,4146,854,277,185,282,370,340,166,429,476,2],"prodoubles|M|U24":[3198,1663,222,215,98,162,138,233,83,143,214,3],"prodoubles|M|25":[3095,1605,220,212,108,151,104,225,82,147,207,3],"prodoubles|M|30":[3186,1651,221,208,112,159,111,227,84,140,223,3],"prodoubles|M|35":[3239,1697,241,209,107,174,108,232,85,147,218,3],"prodoubles|M|40":[3474,1637,220,210,116,174,115,230,89,167,232,3],"prodoubles|M|45":[3637,1799,273,223,117,179,161,250,90,191,245,3],"prodoubles|M|50":[3825,1961,286,224,130,229,143,252,104,192,260,3],"prodoubles|M|55":[4096,1904,483,232,155,234,188,256,98,237,312,2],"prodoubles|W|U24":[3624,1888,308,254,115,199,151,269,98,167,203,3],"prodoubles|W|25":[3528,1815,245,241,109,194,166,261,96,167,216,3],"prodoubles|W|30":[3653,1871,282,235,125,194,136,264,95,159,208,3],"prodoubles|W|35":[3771,1856,254,240,124,201,146,262,96,185,214,3],"prodoubles|W|40":[3962,1948,262,264,136,219,163,281,101,189,223,3],"prodoubles|W|45":[4206,1980,271,265,151,253,216,287,115,269,232,3],"prodoubles|W|50":[4515,2182,418,267,164,275,183,287,114,225,266,3],"prodoubles|W|55":[6038,2890,876,299,188,312,334,328,132,356,327,2]};
var HYROX_CAL = {"open|M":{"rs":0.4986,"xs":0.0685,"sh":[0.063,0.0362,0.0498,0.0545,0.066,0.026,0.0562,0.0734],"lap":[0.114,0.1157,0.1199,0.1202,0.1229,0.1225,0.1237,0.1627]},"open|W":{"rs":0.4914,"xs":0.0736,"sh":[0.0676,0.0311,0.0564,0.0598,0.0693,0.0264,0.0494,0.0639],"lap":[0.113,0.117,0.1203,0.12,0.1246,0.1221,0.1231,0.1587]},"pro|M":{"rs":0.485,"xs":0.073,"sh":[0.048,0.0456,0.0816,0.054,0.0525,0.0268,0.0624,0.0842],"lap":[0.1037,0.1162,0.1211,0.1217,0.1227,0.1228,0.1238,0.1546]},"pro|W":{"rs":0.479,"xs":0.072,"sh":[0.0641,0.0463,0.0588,0.0584,0.0672,0.0293,0.0565,0.0662],"lap":[0.1057,0.1159,0.121,0.1216,0.1251,0.1233,0.1262,0.1524]}};
/* Wave E (critique fix, 2026-12-19): the standards note used to give
   only the sample COUNT — the races behind the numbers were unnamed.
   The pool is the one the standards were built from (research notes
   hyrox-standards-research-2026-12-16, official results throughout);
   it is named here so the standard can be checked against its source. */
var HX_POOL_ZH = '樣本賽事池：2026 世界錦標賽（斯德哥爾摩，6 月）、柏林（2026 年 5 月）、紐約（2026 年 5 至 6 月）、EMEA 錦標賽（倫敦，2026）、APAC 錦標賽（布里斯班，2026）。';
var HX_POOL_EN = 'Sample pool: 2026 World Championships (Stockholm, June), Berlin (May 2026), New York (May–June 2026), EMEA Championships (London, 2026), APAC Championships (Brisbane, 2026).';
var HX_ST_ZH = ['滑雪機 1000 米', '推雪橇 50 米', '拉雪橇 50 米', '波比跳遠 80 米', '划船機 1000 米', '農夫走路 200 米', '沙袋弓步 100 米', '藥球 100 次'];
var HX_ST_EN = ['SkiErg 1000m', 'Sled Push 50m', 'Sled Pull 50m', 'Burpee Broad Jump 80m', 'Rowing 1000m', 'Farmers Carry 200m', 'Sandbag Lunges 100m', 'Wall Balls 100'];
function hxStLbl(i) { return EN ? HX_ST_EN[i] : HX_ST_ZH[i]; }
function hxGapTxt(sec) { return (sec > 0 ? '+' : (sec < 0 ? '-' : '')) + fmtTime(sec); }
function hxStdKey() { return document.getElementById('hx-cat').value + '|' + document.getElementById('hx-age').value; }
function hxRenderStd() {
  var body = document.getElementById('hx-std-body');
  if (!body) return;
  var d = HYROX_STD[hxStdKey()];
  if (!d) {
    body.innerHTML = '<p style="color:var(--dim);font-size:13.5px">' + (EN ? 'No verified official standard is available for this group yet.' : '此組別暫時未有已核實的官方標準。') + '</p>';
    return;
  }
  var n = d[11] || 0;
  var rows = '';
  rows += '<tr><td style="font-weight:700">' + (EN ? 'Total time' : '總時間') + '</td><td class="rk-res fd">' + fmtTime(d[0]) + '</td></tr>';
  rows += '<tr><td>' + (EN ? 'Running total (8 x 1 km)' : '跑步總時間（8 × 1 公里）') + '</td><td class="fd">' + fmtTime(d[1]) + '</td></tr>';
  rows += '<tr><td>' + (EN ? 'Average per run' : '每圈平均') + '</td><td class="fd">' + fmtTime(d[1] / 8) + '</td></tr>';
  // A standard resting on a single sample race is one race's podium,
  // not a standard: its station splits (and Roxzone) are suppressed —
  // only the total and running total are shown, with the sample stated.
  if (n !== 1) {
    rows += '<tr><td>' + (EN ? 'Roxzone time' : '轉換區時間') + '</td><td class="fd">' + fmtTime(d[2]) + '</td></tr>';
    for (var i = 0; i < 8; i++) rows += '<tr><td>' + hxStLbl(i) + '</td><td class="fd">' + fmtTime(d[3 + i]) + '</td></tr>';
  }
  var note = n === 1
    ? (EN ? 'Sample: 1 race only — station standards are not shown for a single-race sample. Source: official HYROX results. ' + HX_POOL_EN : '樣本只有 1 場賽事 — 單場樣本不列分站標準。來源：HYROX 官方賽果。' + HX_POOL_ZH)
    : (EN ? 'Standard: median of the 3rd-place finishers across ' + n + ' sample races. Source: official HYROX results. ' + HX_POOL_EN : '標準為 ' + n + ' 場樣本賽事季軍成績的中位數。來源：HYROX 官方賽果。' + HX_POOL_ZH);
  body.innerHTML = '<div class="rk-tablewrap"><table class="rk"><tbody>' + rows + '</tbody></table></div>'
    + '<p style="margin-top:6px;font-size:12.5px;color:var(--dim)">' + note + '</p>';
}
function hxReadHMS(p) {
  function rd(x) { var v = parseInt(document.getElementById(p + x).value || '0', 10); return isNaN(v) ? 0 : v; }
  return rd('-h') * 3600 + rd('-m') * 60 + rd('-s');
}
function hxReadMS(p) {
  function rd(x) { var v = parseInt(document.getElementById(p + x).value || '0', 10); return isNaN(v) ? 0 : v; }
  return rd('-m') * 60 + rd('-s');
}
function hxGapRun() {
  var out = document.getElementById('hx-out');
  out.style.display = 'block';
  // Wave E: same 60-second field rule as the predictor (see msFieldsBad).
  var hxBad = msFieldsBad('hx-my') || msFieldsBad('hx-my-run');
  for (var bi = 0; bi < 8 && !hxBad; bi++) hxBad = msFieldsBad('hx-my-st' + bi);
  if (hxBad) { out.textContent = EN ? 'Minutes and seconds must be under 60 — please check the time fields.' : '時間的分／秒欄位要小於 60，請再確認。'; return; }
  var d = HYROX_STD[hxStdKey()];
  if (!d) { out.textContent = EN ? 'No verified official standard is available for this group yet.' : '此組別暫時未有已核實的官方標準。'; return; }
  var mine = hxReadHMS('hx-my');
  if (!mine) { out.textContent = EN ? 'Enter your total time first.' : '請先輸入你的總時間。'; return; }
  if (mine < 2400 || mine > 14400) { out.textContent = EN ? 'That total time looks implausible — please check it.' : '這個總時間似乎不合常理，請確認輸入。'; return; }
  var rows = '';
  var losses = [];
  rows += '<tr><td style="font-weight:700">' + (EN ? 'Total time' : '總時間') + '</td><td class="fd">' + fmtTime(mine) + '</td><td class="fd">' + fmtTime(d[0]) + '</td><td class="rk-res fd">' + hxGapTxt(mine - d[0]) + '</td></tr>';
  var myRun = hxReadHMS('hx-my-run');
  if (myRun > 0) {
    rows += '<tr><td>' + (EN ? 'Running total' : '跑步總時間') + '</td><td class="fd">' + fmtTime(myRun) + '</td><td class="fd">' + fmtTime(d[1]) + '</td><td class="rk-res fd">' + hxGapTxt(myRun - d[1]) + '</td></tr>';
    losses.push([myRun - d[1], EN ? 'Running' : '跑步']);
  }
  var anySplit = myRun > 0;
  var singleSample = (d[11] || 0) === 1;
  for (var i = 0; i < 8 && !singleSample; i++) {
    var v = hxReadMS('hx-my-st' + i);
    if (v > 0) {
      anySplit = true;
      rows += '<tr><td>' + hxStLbl(i) + '</td><td class="fd">' + fmtTime(v) + '</td><td class="fd">' + fmtTime(d[3 + i]) + '</td><td class="rk-res fd">' + hxGapTxt(v - d[3 + i]) + '</td></tr>';
      losses.push([v - d[3 + i], hxStLbl(i)]);
    }
  }
  var html = '<div class="rk-tablewrap" style="margin-top:4px"><table class="rk"><thead><tr><th>' + (EN ? 'Segment' : '項目') + '</th><th>' + (EN ? 'You' : '你的時間') + '</th><th>' + (EN ? 'Standard' : '標準') + '</th><th>' + (EN ? 'Gap' : '差多少') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  var g = mine - d[0];
  if (g <= 0) {
    html += '<p style="margin-top:8px;font-size:13.5px">' + (EN ? 'Your total is inside the podium standard for this group. ' : '你的總時間已達到此組別的頒獎台標準。') + '</p>';
  } else {
    html += '<p style="margin-top:8px;font-size:13.5px">' + (EN ? 'Total gap: ' : '總差距：') + '<strong>' + fmtTime(g) + '</strong></p>';
  }
  losses.sort(function (a, b) { return b[0] - a[0]; });
  var big = [];
  for (var j = 0; j < losses.length && big.length < 2; j++) if (losses[j][0] > 0) big.push(losses[j]);
  if (big.length) {
    var parts = [];
    for (var k = 0; k < big.length; k++) parts.push(big[k][1] + '（' + hxGapTxt(big[k][0]) + '）');
    html += '<p style="margin-top:6px;font-size:13.5px">' + (EN ? 'Biggest time losses: ' : '最值得練：') + '<strong>' + parts.join(EN ? ', ' : '、') + '</strong></p>';
  } else if (!anySplit) {
    html += '<p style="margin-top:6px;font-size:13.5px;color:var(--dim)">' + (EN ? 'Add your split times to see the gap segment by segment.' : '填入分站時間，可逐站計算差距。') + '</p>';
  }
  if (singleSample) {
    html += '<p style="margin-top:6px;font-size:12.5px;color:var(--dim)">' + (EN ? 'The standard for this group rests on a single sample race — station-by-station standards are not shown.' : '此組別標準只來自一場樣本賽事 — 不列分站標準。') + '</p>';
  } else if ((d[11] || 0) > 1) {
    html += '<p style="margin-top:6px;font-size:12.5px;color:var(--dim)">' + (EN ? 'Standard sample: ' + d[11] + ' races.' : '標準樣本：' + d[11] + ' 場賽事。') + '</p>';
  }
  out.innerHTML = html + nextRacesHtml(null, 'hyrox');
  var hxCatEl = document.getElementById('hx-cat'), hxAgeEl = document.getElementById('hx-age');
  var hxGrp = ((hxCatEl && hxCatEl.options && hxCatEl.options[hxCatEl.selectedIndex]) ? hxCatEl.options[hxCatEl.selectedIndex].textContent : '')
    + ' · ' + ((hxAgeEl && hxAgeEl.options && hxAgeEl.options[hxAgeEl.selectedIndex]) ? hxAgeEl.options[hxAgeEl.selectedIndex].textContent : '');
  var hxLines = [
    { k: EN ? 'Group' : '組別', v: hxGrp },
    { k: EN ? 'Your total' : '你的總時間', v: fmtTime(mine) },
    { k: EN ? 'Podium standard' : '頒獎台標準', v: fmtTime(d[0]) },
    { k: g <= 0 ? (EN ? 'Verdict' : '結果') : (EN ? 'Gap' : '還差'), v: g <= 0 ? (EN ? 'Inside the standard' : '已達標') : fmtTime(g) }
  ];
  if (big.length) hxLines.push({ k: EN ? 'Biggest losses' : '最值得練', v: parts.join(EN ? ', ' : '、') });
  shareCardBtn('hx-out', { kicker: 'ALLEZ HYROX', title: EN ? 'HYROX — how far off?' : 'HYROX 差多少？', fname: 'hyrox-gap', lines: hxLines });
}
function hxChipToggle(i, btn) {
  var body = document.getElementById('hx-splits-body');
  if (body && body.style.display === 'none') {
    body.style.display = '';
    var tg = document.getElementById('hx-splits-toggle');
    if (tg) tg.textContent = EN ? '- Hide split times' : '－ 收起分站時間';
  }
  var on = btn.classList.toggle('on');
  var wrap = document.getElementById('hx-stwrap' + i);
  if (wrap) { if (on) wrap.classList.add('hx-hot'); else wrap.classList.remove('hx-hot'); }
  if (on) { var inp = document.getElementById('hx-my-st' + i + '-m'); if (inp) inp.focus(); }
}
function hxPredRun() {
  var out = document.getElementById('hx-p-out');
  out.style.display = 'block';
  var sex = document.getElementById('hx-p-sex').value;
  var div = document.getElementById('hx-p-div').value;
  var age = document.getElementById('hx-p-age').value;
  var dist = parseInt(document.getElementById('hx-p-dist').value, 10);
  var t = hxReadHMS('hx-p-t');
  if (!t) { out.textContent = EN ? 'Enter your 5K or 10K time.' : '請輸入你的 5 公里或 10 公里時間。'; return; }
  var tRng = dist === 10000 ? [1500, 9000] : [720, 4500];
  if (t < tRng[0] || t > tRng[1]) { out.textContent = EN ? 'That time looks implausible — please check it.' : '這個時間似乎不合常理，請確認輸入。'; return; }
  var cal = HYROX_CAL[div + '|' + sex];
  var t10 = dist === 10000 ? t : t * Math.pow(2, 1.06);
  var vRun1 = 0.98 * (10000 / t10);
  var run1 = 1000 / vRun1;
  var lapSum = 0, shSum = 0, i;
  for (i = 0; i < 8; i++) { lapSum += cal.lap[i]; shSum += cal.sh[i]; }
  var runTotal = run1 / (cal.lap[0] / lapSum);
  var total = runTotal / cal.rs;
  var rox = total * cal.xs;
  var stTotal = total - runTotal - rox;
  var sts = [];
  for (i = 0; i < 8; i++) sts.push(stTotal * cal.sh[i] / shSum);
  var skiT = hxReadMS('hx-p-ski');
  var rowT = hxReadMS('hx-p-row');
  if (skiT > 0) { total += skiT - sts[0]; sts[0] = skiT; }
  if (rowT > 0) { total += rowT - sts[4]; sts[4] = rowT; }
  var band = div === 'pro' ? (skiT > 0 && rowT > 0 ? 0.07 : 0.09) : 0.13;
  var lo = total * (1 - band), hi = total * (1 + band);
  var d = HYROX_STD[div + '|' + sex + '|' + age];
  var html = '<p style="font-size:14.5px">' + (EN ? 'Predicted total: ' : '預測總時間：') + '<strong>' + fmtTime(total) + '</strong>' + (EN ? ' (' : '（') + fmtTime(lo) + ' – ' + fmtTime(hi) + (EN ? ')' : '）') + '</p>';
  var rows = '';
  rows += '<tr><td>' + (EN ? 'Running total' : '跑步總時間') + '</td><td class="rk-res fd">' + fmtTime(runTotal) + '</td>' + (d ? '<td class="fd">' + fmtTime(d[1]) + '</td><td class="fd">' + hxGapTxt(runTotal - d[1]) + '</td>' : '') + '</tr>';
  rows += '<tr><td>' + (EN ? 'Roxzone time' : '轉換區時間') + '</td><td class="rk-res fd">' + fmtTime(rox) + '</td>' + (d ? '<td class="fd">' + fmtTime(d[2]) + '</td><td class="fd">' + hxGapTxt(rox - d[2]) + '</td>' : '') + '</tr>';
  for (i = 0; i < 8; i++) {
    rows += '<tr><td>' + hxStLbl(i) + '</td><td class="rk-res fd">' + fmtTime(sts[i]) + '</td>' + (d ? '<td class="fd">' + fmtTime(d[3 + i]) + '</td><td class="fd">' + hxGapTxt(sts[i] - d[3 + i]) + '</td>' : '') + '</tr>';
  }
  html += '<div class="rk-tablewrap" style="margin-top:8px"><table class="rk"><thead><tr><th>' + (EN ? 'Segment' : '項目') + '</th><th>' + (EN ? 'Predicted' : '預測') + '</th>' + (d ? '<th>' + (EN ? 'Standard' : '標準') + '</th><th>' + (EN ? 'Gap' : '差多少') + '</th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  if (d) {
    var g = total - d[0];
    html += '<p style="margin-top:8px;font-size:13.5px">' + (EN ? 'Gap to the podium standard for your group: ' : '與你組別的頒獎台標準相差：') + '<strong>' + hxGapTxt(g) + '</strong></p>';
  }
  out.innerHTML = html + nextRacesHtml(null, 'hyrox');
  var hpb = {};
  if (dist === 5000) hpb['5k'] = t; else if (dist === 10000) hpb['10k'] = t;
  calcBridgeOffer('hx-p-out', hpb);
  shareCardBtn('hx-p-out', {
    kicker: 'ALLEZ HYROX',
    title: EN ? 'HYROX time prediction' : 'HYROX 時間預測',
    fname: 'hyrox-prediction',
    note: EN ? 'Predictions are calculated by a quantitative model and are estimates for reference only.' : '預測由計量模型計算，僅供參考。',
    lines: [
      { k: (EN ? 'Your ' : '你的 ') + (dist === 10000 ? '10K' : '5K') + (EN ? ' time' : ' 時間'), v: fmtTime(t) },
      { k: EN ? 'Predicted HYROX total' : '預測 HYROX 總時間', v: fmtTime(total) },
      { k: EN ? 'Range' : '合理範圍', v: fmtTime(lo) + ' – ' + fmtTime(hi) },
      { k: EN ? 'Running total' : '跑步總時間', v: fmtTime(runTotal) }
    ]
  });
}

/* ---------- 成績預測 predictor ---------- */
// Model stack (research notes: track-predictor-research-2026-12-16):
// WA Scoring Tables 2025 equivalence as backbone; Daniels-Gilbert VDOT
// (1979 equations) for endurance cross-check; personal Riegel exponent
// and Critical Speed when two inputs exist. Predictions are estimates.
var PRED_EVENTS = [
  { k: 'e400', zh: '400 米', en: '400m', d: 400 },
  { k: 'e800', zh: '800 米', en: '800m', d: 800 },
  { k: 'e1500', zh: '1500 米', en: '1500m', d: 1500 },
  { k: 'e5000', zh: '5000 米', en: '5000m', d: 5000 },
  { k: 'e10000', zh: '10000 米', en: '10,000m', d: 10000 },
  { k: 'ehm', zh: '半馬拉松', en: 'Half marathon', d: 21097.5 },
  { k: 'emar', zh: '馬拉松', en: 'Marathon', d: 42195 }
];
var PRED_WA = {
  male: { e400: [1.021, 79], e800: [0.198, 182], e1500: [0.04066, 385], e5000: [0.002778, 1440], e10000: [0.000524, 3150], ehm: [0.0000947089, 7139.8], emar: [0.0000201035, 15299] },
  female: { e400: [0.33498, 110], e800: [0.068807, 250], e1500: [0.0134, 540], e5000: [0.00080799, 2100], e10000: [0.0001712, 4500], ehm: [0.0000259627, 10797.3], emar: [0.00000538981, 23399.7] }
};
var PRED_WX = null;
// Plausibility ranges (seconds) for race-result inputs — outside these,
// the input is almost certainly a typo, and any "prediction" or
// "standard met" verdict would be nonsense.
var PRED_RANGE = { e400: [40, 180], e800: [100, 360], e1500: [200, 900], e5000: [720, 4500], e10000: [1500, 9000], ehm: [3000, 14400], emar: [6600, 28800] };
function predPlausible(k, t) { var r = PRED_RANGE[k]; return !r || (t >= r[0] && t <= r[1]); }
var CALC_RANGE = { marathon: [6600, 28800], half: [3000, 14400], '10k': [1500, 9000] };
var PRED_LAST = null;
function predEv(k) { for (var i = 0; i < PRED_EVENTS.length; i++) if (PRED_EVENTS[i].k === k) return PRED_EVENTS[i]; return null; }
function predEvName(ev) { return EN ? ev.en : ev.zh; }
function predIsEnd(ev) { return ev.d >= 1500; }
function predPts(sex, k, t) { var c = PRED_WA[sex][k]; var x = c[1] - t; return x > 0 ? c[0] * x * x : 0; }
function predInv(sex, k, p) { var c = PRED_WA[sex][k]; return c[1] - Math.sqrt(p / c[0]); }
function predVO2(v) { return -4.60 + 0.182258 * v + 0.000104 * v * v; }
function predFrac(tmin) { return 0.8 + 0.1894393 * Math.exp(-0.012778 * tmin) + 0.2989558 * Math.exp(-0.1932605 * tmin); }
function predVDOT(d, tsec) { var tm = tsec / 60; return predVO2(d / tm) / predFrac(tm); }
function predVDOTTime(d, V) { var lo = 60, hi = 30000, mid; for (var i = 0; i < 60; i++) { mid = (lo + hi) / 2; if (predVDOT(d, mid) < V) hi = mid; else lo = mid; } return (lo + hi) / 2; }
function predGeo(arr) { var s = 0; for (var i = 0; i < arr.length; i++) s += Math.log(arr[i]); return Math.exp(s / arr.length); }
function predWBGT(ta, rh) { var es = 6.105 * Math.exp(17.27 * ta / (237.7 + ta)); var e = rh / 100 * es; return 0.567 * ta + 0.393 * e + 3.94; }
function predWxFor(tSec, ev, base) {
  if (!PRED_WX) return null;
  var wbgt = Math.min(predWBGT(PRED_WX.ta, PRED_WX.rh), 25);
  var marT = base.emar || tSec;
  var slope;
  if (marT <= 8400) slope = 0.19; else if (marT >= 13500) slope = 0.64; else slope = 0.19 + 0.45 * (marT - 8400) / 5100;
  var heatMar = Math.min(0.07, slope * Math.max(0, wbgt - 10) / 100);
  var exposure = Math.max(0.1, Math.min(1, tSec / marT));
  var heat = heatMar * exposure;
  var v = ev.d / tSec;
  var w = PRED_WX.wind / 3.6;
  var dragShare = Math.min(0.09, Math.max(0.01, 0.075 * Math.pow(v / 5.8, 2)));
  var windPen = Math.min(0.05, dragShare * Math.pow(w / v, 2));
  var total = (1 + heat) * (1 + windPen) - 1;
  return { t: tSec * (1 + total), pct: total * 100 };
}
function predCompute(sex, inputs, vdotOpt, csOpt, bandMult) {
  var vd = [];
  for (var i = 0; i < inputs.length; i++) { var e0 = predEv(inputs[i].k); if (predIsEnd(e0)) vd.push(predVDOT(e0.d, inputs[i].t)); }
  if (vdotOpt) vd.push(vdotOpt);
  var V = vd.length ? predGeo(vd) : null;
  var cs = csOpt || null;
  if (!cs && inputs.length === 2) {
    var a = inputs[0], b = inputs[1];
    var ea = predEv(a.k), eb = predEv(b.k);
    var s1 = a.t < b.t ? { e: ea, t: a.t } : { e: eb, t: b.t };
    var s2 = a.t < b.t ? { e: eb, t: b.t } : { e: ea, t: a.t };
    if (s1.e.d >= 1500 && s2.e.d <= 10000 && s1.t >= 120 && s2.t <= 1800 && s2.t > s1.t * 1.4) {
      var csv = (s2.e.d - s1.e.d) / (s2.t - s1.t);
      var dp = s1.e.d - csv * s1.t;
      if (csv > 2 && dp >= 50 && dp <= 400) cs = { cs: csv, dp: dp };
    }
  }
  var rk = null, rkBase = null;
  if (inputs.length === 2) {
    var i1 = inputs[0], i2 = inputs[1];
    var d1 = predEv(i1.k).d, d2 = predEv(i2.k).d;
    if (d1 !== d2 && predIsEnd(predEv(i1.k)) && predIsEnd(predEv(i2.k))) {
      var lo = d1 < d2 ? { d: d1, t: i1.t } : { d: d2, t: i2.t };
      var hi2 = d1 < d2 ? { d: d2, t: i2.t } : { d: d1, t: i1.t };
      rk = Math.log(hi2.t / lo.t) / Math.log(hi2.d / lo.d);
      rk = Math.max(1.02, Math.min(1.15, rk));
      rkBase = hi2;
    }
  }
  var out = {};
  for (var j = 0; j < PRED_EVENTS.length; j++) {
    var ev = PRED_EVENTS[j];
    var pool = [];
    var isInput = false;
    for (var m = 0; m < inputs.length; m++) {
      if (inputs[m].k === ev.k) isInput = true;
      pool.push(predInv(sex, ev.k, predPts(sex, inputs[m].k, inputs[m].t)));
    }
    if (predIsEnd(ev)) {
      if (V) pool.push(predVDOTTime(ev.d, V));
      if (rk && rkBase) pool.push(rkBase.t * Math.pow(ev.d / rkBase.d, rk));
      if (cs && ev.d <= 10000) pool.push((ev.d - cs.dp) / cs.cs);
    }
    var t = predGeo(pool);
    var nearest = 99, cross = true;
    for (var n = 0; n < inputs.length; n++) {
      var ie = predEv(inputs[n].k);
      var lr = Math.abs(Math.log(ev.d / ie.d));
      if (lr < nearest) nearest = lr;
      if (predIsEnd(ie) === predIsEnd(ev)) cross = false;
    }
    var half = 1.2 + 3.0 * nearest + (cross ? 2 : 0);
    if (half > 9) half = 9;
    if (inputs.length === 2) half *= 0.8;
    half *= bandMult;
    if (half > 12) half = 12;
    if (isInput) { for (var q = 0; q < inputs.length; q++) if (inputs[q].k === ev.k) t = inputs[q].t; half = 0; }
    out[ev.k] = { t: t, half: half, isInput: isInput };
  }
  return out;
}
function predReadTime(p) {
  function rd(x) { var v = parseFloat(document.getElementById(p + x).value || '0'); return isNaN(v) ? 0 : v; }
  return rd('-h') * 3600 + rd('-m') * 60 + rd('-s');
}
/* Wave E (critique fix, 2026-12-19): the minute/second fields carry
   max=59 attributes, but typed values are not clamped — 20:99 was
   silently read as 21:39 and predicted on. Any minutes/seconds field
   at 60 or above is a typo, and every calculator that reads h/m/s
   fields now refuses it instead of absorbing it. */
function msFieldsBad(p) {
  function raw(x) { var el = document.getElementById(p + x); if (!el) return 0; var v = parseFloat(el.value || '0'); return isNaN(v) ? 0 : v; }
  return raw('-m') >= 60 || raw('-m') < 0 || raw('-s') >= 60 || raw('-s') < 0;
}
function predRender(sex, inputs, vdotOpt, csOpt, bandMult, workout) {
  var out = document.getElementById('pred-out');
  var res = predCompute(sex, inputs, vdotOpt, csOpt, bandMult);
  var base = {};
  for (var i = 0; i < PRED_EVENTS.length; i++) base[PRED_EVENTS[i].k] = res[PRED_EVENTS[i].k].t;
  var wxOn = !!PRED_WX;
  var html = '<div class="rk-tablewrap" style="margin-top:4px"><table class="rk"><thead><tr><th>項目</th><th>預測時間</th><th>合理範圍</th><th>平均配速</th>' + (wxOn ? '<th>天氣調整後</th><th>天氣影響</th>' : '') + '</tr></thead><tbody>';
  for (var j = 0; j < PRED_EVENTS.length; j++) {
    var ev = PRED_EVENTS[j];
    var r = res[ev.k];
    html += '<tr><td style="font-weight:700">' + esc(predEvName(ev)) + (r.isInput ? ' <span style="color:var(--accent);font-size:12px">' + (workout ? '估算基準' : '你的成績') + '</span>' : '') + '</td>'
      + '<td class="rk-res fd">' + fmtTime(r.t) + '</td>'
      + '<td class="fd">' + (r.half > 0 ? fmtTime(r.t * (1 - r.half / 100)) + ' – ' + fmtTime(r.t * (1 + r.half / 100)) : '—') + '</td>'
      + '<td class="fd">' + fmtPace(r.t / (ev.d / 1000)) + '</td>';
    if (wxOn) {
      if (ev.d >= 5000) {
        var adj = predWxFor(r.t, ev, base);
        html += '<td class="rk-res fd">' + fmtTime(adj.t) + '</td><td class="fd">+' + adj.pct.toFixed(1) + '%</td>';
      } else { html += '<td>—</td><td>—</td>'; }
    }
    html += '</tr>';
  }
  html += '</tbody></table></div>';
  if (wxOn) html += '<p style="margin-top:8px;font-size:13px">天氣調整按所選天氣計算：氣溫 ' + PRED_WX.ta + '°C、相對濕度 ' + PRED_WX.rh + '%、風速 ' + PRED_WX.wind + ' km/h。一般天氣下以上面「預測時間」為準。</p>';
  out.innerHTML = html;
  out.style.display = 'block';
  var predBucket = { e5000: '10k', e10000: '10k', ehm: 'half', emar: 'full' }[inputs.length ? inputs[0].k : ''] || '10k';
  out.innerHTML += nextRacesHtml(predBucket, null);
  var pLines = [];
  for (var q2 = 0; q2 < inputs.length; q2++) {
    var iev = predEv(inputs[q2].k);
    if (iev) pLines.push({ k: (EN ? 'Your result · ' : '你的成績 · ') + predEvName(iev), v: fmtTime(inputs[q2].t) });
  }
  for (var q3 = 0; q3 < PRED_EVENTS.length && pLines.length < 7; q3++) {
    if (res[PRED_EVENTS[q3].k].isInput) continue;
    pLines.push({ k: (EN ? 'Predicted · ' : '預測 · ') + predEvName(PRED_EVENTS[q3]), v: fmtTime(res[PRED_EVENTS[q3].k].t) });
  }
  shareCardBtn('pred-out', {
    kicker: EN ? 'ALLEZ PREDICTOR' : 'ALLEZ 成績預測',
    title: EN ? 'Race time predictions' : '成績預測',
    fname: 'predictions',
    note: EN ? 'Predictions are calculated from published sports-science models — estimates only, not a guarantee.' : '預測按已發表的運動科學模型計算，只屬估算，不是保證。',
    lines: pLines
  });
}
function predFail(msg) { var out = document.getElementById('pred-out'); out.style.display = 'block'; out.textContent = msg; }
function predRunA() {
  var sex = document.getElementById('pred-sex').value;
  var k1 = document.getElementById('pred-ev1').value;
  if (msFieldsBad('pred-t1') || (document.getElementById('pred-second').style.display !== 'none' && msFieldsBad('pred-t2'))) { predFail(EN ? 'Minutes and seconds must be under 60 — please check the time fields.' : '時間的分／秒欄位要小於 60，請再確認。'); return; }
  var t1 = predReadTime('pred-t1');
  if (!t1 || t1 <= 0) { predFail('先輸入你的成績時間。'); return; }
  var inputs = [{ k: k1, t: t1 }];
  if (document.getElementById('pred-second').style.display !== 'none') {
    var k2 = document.getElementById('pred-ev2').value;
    var t2 = predReadTime('pred-t2');
    if (t2 > 0 && k2 !== k1) inputs.push({ k: k2, t: t2 });
  }
  for (var ci = 0; ci < inputs.length; ci++) {
    if (!predPlausible(inputs[ci].k, inputs[ci].t)) { predFail('這個成績時間似乎不合常理，請確認輸入。'); return; }
  }
  PRED_LAST = 'A';
  predRender(sex, inputs, null, null, 1, false);
  var pbm = {};
  var evMap = { e5000: '5k', e10000: '10k', ehm: 'half', emar: 'marathon' };
  for (var pi = 0; pi < inputs.length; pi++) if (evMap[inputs[pi].k]) pbm[evMap[inputs[pi].k]] = inputs[pi].t;
  calcBridgeOffer('pred-out', pbm);
}
function predRunB() {
  var sex = document.getElementById('pred-sex').value;
  var tpl = document.getElementById('pred-w-tpl').value;
  function num(id) { var v = parseFloat(document.getElementById(id).value || '0'); return isNaN(v) ? 0 : v; }
  if (tpl === 'test') {
    var d3 = num('pred-w-d3'), d12 = num('pred-w-d12');
    if (d3 > 0 && d12 > 0) {
      var csv = (d12 - d3) / 540, dp = d3 - csv * 180;
      if (csv <= 2 || dp < 30 || dp > 500) { predFail('兩項測試的數字似乎不合常理，請確認輸入的是全力測試距離。'); return; }
      var t5 = (5000 - dp) / csv;
      PRED_LAST = 'B';
      predRender(sex, [{ k: 'e5000', t: t5 }], null, { cs: csv, dp: dp }, 1.3, true);
      return;
    }
    if (d12 > 0) {
      var V = (d12 - 504.9) / 44.73;
      if (V < 15 || V > 90) { predFail('12 分鐘測試距離似乎不合常理，請確認輸入。'); return; }
      PRED_LAST = 'B';
      predRender(sex, [{ k: 'e5000', t: predVDOTTime(5000, V) }], V, null, 1.4, true);
      return;
    }
    predFail('只填 3 分鐘測試未能計算 — 請同時填上 12 分鐘測試的距離。');
    return;
  }
  if (tpl === 'interval') {
    if (msFieldsBad('pred-w-rept')) { predFail(EN ? 'Minutes and seconds must be under 60 — please check the time fields.' : '時間的分／秒欄位要小於 60，請再確認。'); return; }
    var reps = num('pred-w-reps'), rd2 = num('pred-w-repd'), rest = num('pred-w-rest');
    var repT = predReadTime('pred-w-rept');
    if (reps < 3 || rd2 <= 0 || repT <= 0) { predFail('請填組數（至少 3 組）、每組距離與平均時間。'); return; }
    var v = rd2 / repT * 60;
    var frac = repT >= 150 ? 0.99 : (repT >= 90 ? 1.02 : 1.05);
    var V2 = predVO2(v) / frac;
    var bm = 1.6;
    if (rest > repT && repT >= 150) bm *= 1.3;
    PRED_LAST = 'B';
    predRender(sex, [{ k: 'e5000', t: predVDOTTime(5000, V2) }], V2, null, bm, true);
    return;
  }
  if (tpl === 'tempo') {
    if (msFieldsBad('pred-w-tt')) { predFail(EN ? 'Minutes and seconds must be under 60 — please check the time fields.' : '時間的分／秒欄位要小於 60，請再確認。'); return; }
    var km = num('pred-w-tkm');
    var tt = predReadTime('pred-w-tt');
    if (km <= 0 || tt < 900) { predFail('請輸入至少 15 分鐘的節奏跑距離與時間。'); return; }
    var V3 = predVO2(km * 1000 / (tt / 60)) / 0.88;
    PRED_LAST = 'B';
    predRender(sex, [{ k: 'e5000', t: predVDOTTime(5000, V3) }], V3, null, 1.5, true);
    return;
  }
}
function predRun() { if (document.getElementById('pred-modeb').style.display !== 'none') predRunB(); else predRunA(); }
function predWxRead() {
  function num(id) { var v = parseFloat(document.getElementById(id).value); return isNaN(v) ? null : v; }
  var ta = num('pred-wx-t'), rh = num('pred-wx-rh'), wind = num('pred-wx-w');
  if (ta === null || rh === null || wind === null) { PRED_WX = null; return; }
  PRED_WX = { ta: ta, rh: rh, wind: wind };
}
function predWxPreset(ta, rh, wind) {
  document.getElementById('pred-wx-t').value = ta;
  document.getElementById('pred-wx-rh').value = rh;
  document.getElementById('pred-wx-w').value = wind;
  predWxRead();
  if (PRED_LAST) predRun();
}


/* Wave 18: client mirror of associationGateSrv (server.js) — the ONE
   record-level signal for "association registration number required".
   The beginner list used to substring-match entryMethod （屬會/註冊
   運動員/達標）, a second, divergent rule that could disagree with
   the server gate; both surfaces now derive from the same stored
   text with the same scoping (an elite/category-scoped registration
   note does NOT gate general entry). Keep the two in step. */
function associationGate(r) {
  if (!r) return false;
  var m = String(r.entryMethod || '');
  if (/註冊(?:運動員)?編號|registered athlete/i.test(m)) return true;
  var q = String(r.qualifyNote || '') + ' ' + String((r.deep && r.deep.qualify) || '');
  if (q && !/精英|組別\\s*[0-9]|elite|categor/i.test(q) && /(?:必須|須|需|只接受|只限)[^。；]{0,24}註冊|註冊(?:運動員|選手|會員)(?:方可|才可|始)/.test(q)) return true;
  return false;
}
// Beginner list for the 第一次比賽 section: Hong Kong running races with a
// short-distance option (歡樂跑／短途／10K buckets from the race data itself),
// entry not closed, soonest first. Status is shown with the usual badge so
// 待公佈 (entry not yet open) is never dressed up as open.
var BQ = { walk: '', when: '', who: '' };
// Beginner candidate list — THE single shared beginner function for
// the client surfaces: /beginner (renderFirst) and the home beginner
// band (renderHubBeginner) both call this, so they always agree.
// Server-side counterpart: beginnerScopeSrv() in server.js applies
// the same beginner definition (no level/PB given) to /api/match's
// candidate scope. Keep the two in step when the definition changes.
function beginnerList() {
  var list = RACES.filter(function (r) {
    if (r.region !== 'hong_kong' || r.sport !== 'running' || !r.startDate) return false;
    // Only races whose entry facts are verified enough to act on are
    // ever recommended to a first-timer: entry open, ballot open, or a
    // verified opening ahead. Closed, unverified （待核實） and
    // unannounced races are never recommended.
    var ph = entryPhase(r);
    if (ph !== 'open' && ph !== 'ballot-open' && ph !== 'upcoming') return false;
    if (r.raceType === 'track' || r.raceType === 'trail') return false;
    if (r.deep && r.deep.qualify && /(達標|資格時間|邀請制|註冊運動員|最佳時間[^。]*以內|成績[^。]*優次|成績[^。]*選取)/.test(r.deep.qualify)) return false;
    // Wave 18: registration-required races are never beginner
    // recommendations — the unified gate, not substring matching.
    // A beginner by definition holds no association registration.
    if (associationGate(r)) return false;
    var em = r.entryMethod || '';
    if (em.indexOf('達標') >= 0) return false;
    if (!(r._dist.indexOf('short') >= 0 || r._dist.indexOf('10k') >= 0 || isLeisure(r))) return false;
    if (BQ.walk === 'no' && !(r._dist.indexOf('short') >= 0 || isLeisure(r))) return false;
    var dd = daysToDate(r.startDate);
    if (dd === null || dd < 0) return false;
    if (BQ.when === 'soon' && dd > 35) return false;
    if (BQ.when === 'later' && dd > 100) return false;
    return true;
  });
  // Answer-aware ordering (wave C, critique fix 2026-12-19): the
  // eligibility filter above fixes the candidate SET — deliberately
  // strict, and on today's catalogue only a handful of Hong Kong
  // races pass it — but the quiz answers used to leave the ORDER
  // untouched too: 'who' only re-sorted by leisure (no current
  // candidate is leisure, so the sort never bit) and 'walk' changed
  // nothing a visitor could see. Now each answer moves the list:
  // - walk=no: short-only races first — the gentlest possible start —
  //   ahead of races whose short option sits beside a 10K.
  // - walk=yes: races offering a 10K first (a step up for someone who
  //   can already walk 30 minutes), short-only races last.
  // - who=friends/family: races with more distance options first (a
  //   mixed group can split across distances), leisure next.
  // - otherwise (solo / unanswered): soonest first, as before — the
  //   home beginner band, which has no answers, is unchanged.
  list = list.slice().sort(function (a, b) {
    var ka = 0, kb = 0;
    if (BQ.walk === 'no') { ka = bqShortOnly(a) ? 0 : 1; kb = bqShortOnly(b) ? 0 : 1; }
    else if (BQ.walk === 'yes') { ka = a._dist.indexOf('10k') >= 0 ? 0 : 1; kb = b._dist.indexOf('10k') >= 0 ? 0 : 1; }
    if (ka !== kb) return ka - kb;
    if (BQ.who === 'friends' || BQ.who === 'family') {
      var na = (b._dist || []).length, nb = (a._dist || []).length;
      if (na !== nb) return na - nb;
      var la = isLeisure(a) ? 0 : 1, lb = isLeisure(b) ? 0 : 1;
      if (la !== lb) return la - lb;
    }
    return String(a.startDate).localeCompare(String(b.startDate));
  });
  return list;
}
function bqShortOnly(r) {
  return r._dist.indexOf('short') >= 0 && r._dist.indexOf('10k') < 0 && r._dist.indexOf('half') < 0 && r._dist.indexOf('full') < 0;
}
function firstRowHtml(r) {
  var meta = fmtMDW(r.startDate) + (r.venue ? ' · ' + esc(dispVenue(r)) : '');
  // A first-timer's first questions are "how far, how much, by when"
  // (wave 4): distance, fee and entry deadline ride on the card
  // itself, from the race's stored fields — a field the data does
  // not carry is simply left off, never filled in.
  var distTxt = (r._dist && r._dist.length) ? r._dist.map(function (b) { return DIST_LABEL[b] || b; }).join(EN ? ', ' : '、') : '';
  var feeTxt = feeShort(r);
  var dlTxt = r.entryDeadline ? (EN ? 'Entries close ' : '截止 ') + fmtMDW(r.entryDeadline) : (r.ballotCloseDate ? (EN ? 'Ballot closes ' : '抽籤截止 ') + fmtMDW(r.ballotCloseDate) : '');
  var meta2 = [distTxt, feeTxt, dlTxt].filter(Boolean).join(' · ');
  return '<div class="first-row"><div><div class="nm">' + esc(dispName(r)) + '</div><div class="meta">' + meta + '</div>' + (meta2 ? '<div class="meta">' + esc(meta2) + '</div>' : '') + '</div>'
    + statusBadge(r)
    + (r.sourceUrl ? '<a class="btn btn-line lk" href="' + esc(r.sourceUrl) + '" target="_blank" rel="noopener" data-outbound="' + esc(r.sourceKey) + '">官方詳情 ↗</a>' : '')
    + '</div>';
}
function renderFirst() {
  var el = document.getElementById('first-list');
  if (!el) return;
  var answered = BQ.walk || BQ.when || BQ.who;
  // Hard beginner filter (verified fields only): Hong Kong running races
  // that are short/fun or leisure, no qualifying standard, no club-only or
  // registered-athlete entry, not track/trail, not closed. Tighter wins.
  var list = beginnerList().slice(0, 6);
  var note = document.getElementById('bq-note');
  if (note) {
    var noteTxt = (answered && list.length) ? '按你的答案，這幾場適合你現在試：' : '';
    // Wave 7 (H34) + wave 10 + wave 14: the health line keys off the
    // walk answer ALONE. Wave 14 re-audit found the inversion the
    // seven-line audit reported: walk=no only produced the line when
    // the race was also "soon" — a visitor who cannot yet walk 30
    // minutes and picked a later race (or had not answered when) got
    // recommendations with NO health line, while the line is most
    // needed exactly there. Now: walk=no always carries the line
    // (the "soon" wording keeps its race-day-is-close clause; other
    // timings get the neutral wording), walk=yes keeps its line from
    // wave 10, and the note is set before the list renders, so the
    // line appears whether or not recommendations exist.
    var healthTxt = '';
    if (BQ.walk === 'no') healthTxt = BQ.when === 'soon'
      ? (EN ? 'One gentle note: if 30 minutes of walking is not there yet and race day is close, build up gradually first — and if anything feels unwell, check with a doctor before deciding to race.' : '溫馨提示：暫時未能走 30 分鐘、比賽日子又近，不妨先循序漸進練好體能；身體如有不適，先諮詢醫生意見再決定參賽。')
      : (EN ? 'One gentle note: if 30 minutes of walking is not there yet, build up gradually first — and if anything feels unwell, check with a doctor before deciding to race.' : '溫馨提示：暫時未能走 30 分鐘，不妨先循序漸進練好體能；身體如有不適，先諮詢醫生意見再決定參賽。');
    else if (BQ.walk === 'yes') healthTxt = (EN ? 'One gentle note: if anything feels unwell, check with a doctor before deciding to race.' : '溫馨提示：身體如有不適，先諮詢醫生意見再決定參賽。');
    if (healthTxt) noteTxt = (noteTxt ? noteTxt + ' ' : '') + healthTxt;
    note.textContent = noteTxt;
  }
  paintPressed();
  if (!list.length) { el.innerHTML = '<p style="color:var(--dim);font-size:13.5px">' + (answered ? '按你的答案，暫時未有完全適合的比賽 — 可更改答案，或到<a href="/races" style="color:var(--accent);font-weight:700">賽事頁</a>瀏覽。' : '暫時未有適合新手的香港比賽，可去<a href="/races" style="color:var(--accent);font-weight:700">賽事頁</a>瀏覽。') + '</p>'; return; }
  el.innerHTML = list.map(firstRowHtml).join('');
}
// Home beginner band (2026-12-18): up to three mini-cards from the
// same beginnerList() /beginner uses (no quiz answers on home, so the
// base filter), deduped against every home module above it — personal
// strip, key overseas, closing soon and the featured grid — in the
// same order those modules claim their keys. An empty result hides
// the whole band rather than leaving an empty shell.
function renderHubBeginner() {
  var el = document.getElementById('hub-first-list');
  if (!el) return;
  var excl = hubPersonalKeys();
  excl = excl.concat(hubKeyKeys(excl));
  excl = excl.concat(hubCdKeys(excl));
  // R43 option A (2026-12-20): the featured grid above now shows the
  // unfiltered curated top 6, so dedupe against exactly those keys.
  var gridKeys = curatedList().slice(0, 6).map(function (r) { return r.sourceKey; });
  excl = excl.concat(gridKeys);
  var list = beginnerList().filter(function (r) { return excl.indexOf(r.sourceKey) < 0; }).slice(0, 3);
  var sec = document.getElementById('sec-hub-first');
  if (!list.length) { if (sec) sec.style.display = 'none'; return; }
  if (sec) sec.style.display = '';
  el.innerHTML = list.map(firstRowHtml).join('');
}
/* The countdown counts to each race's NEXT entry action, and only for
   races whose dates are verified: a race that has not opened yet counts
   to its opening day (not a later deadline), a ballot in progress counts
   to the ballot close, an open race counts to its entry deadline.
   Unverified （待核實） and unannounced races never appear — a precise
   countdown on an unchecked date would be a claim the data cannot back. */
function cdAction(r) {
  if (raceFinished(r)) return null;
  var p = entryPhase(r);
  if (p === 'upcoming') { var od = entryOpenDateOf(r); return od ? { date: od, kind: 'open' } : null; }
  if (p === 'ballot-open') { var bd = r.ballotCloseDate || r.entryDeadline; return bd ? { date: bd, kind: 'ballot' } : null; }
  if (p === 'open' || p === 'partial') { var dd = r.entryDeadline || r.ballotCloseDate; if (!dd) return null; return { date: dd, kind: (!r.entryDeadline && dd === r.ballotCloseDate) ? 'ballot' : 'deadline' }; }
  return null;
}
function cdMarker(r, a) { return a.kind === 'open' ? r.sourceKey + ':open' : (a.kind === 'ballot' ? r.sourceKey + ':lc' : r.sourceKey); }
function cdRow(r) {
  var a = cdAction(r);
  if (!a) return '';
  var col = SPORT_COLORS[r.sport] || SPORT_COLORS.other;
  var d = cdDays(r, a);
  var key = esc(r.sourceKey);
  var lbl = a.kind === 'open' ? (EN ? (r.entryType === 'ballot' ? 'Ballot opens' : 'Entries open') : (r.entryType === 'ballot' ? '抽籤開報' : '報名開報')) : (a.kind === 'ballot' ? (EN ? 'Ballot closes' : '抽籤截止') : dlLabel(r));
  var unit = a.kind === 'open' ? (EN ? 'opens' : '開報') : (EN ? 'deadline' : '截止');
  var unitDays = a.kind === 'open' ? (EN ? 'days to opening' : '日後開報') : (EN ? 'days left' : '日後截止');
  var marker = cdMarker(r, a);
  // Stored official times ride beside the countdown date too (wave 10):
  // the same per-stage time text the list and detail renderers use, so
  // /deadlines and the home strip never show a bare date where the
  // catalogue carries a verified time.
  // Bridge Turn 45 (R214/R215): a date-only key date now says so here
  // too — Doom found Singapore's opening and Kenting's deadline on
  // /deadlines and home as bare dates with no unpublished-time label,
  // while the official pages publish dates only.
  var timeTxt = '';
  if (!entryWindow(r)) {
    if (a.kind === 'ballot') timeTxt = ballotCloseTimeTxt(r);
    else if (a.kind === 'deadline') timeTxt = dlTimeTxt(r);
    else timeTxt = (r.ballotOpenDate && a.date === r.ballotOpenDate) ? ballotOpenTimeTxt(r) : openTimeTxt(r);
    if (!timeTxt) timeTxt = a.kind === 'open'
      ? (EN ? ' (opening time: not yet announced)' : '（開報時刻：官方未公布）')
      : (EN ? ' (time: not yet announced)' : '（時刻：官方未公布）');
  }
  var done = reminderDone(marker);
  var det = done ? remDetailGet(marker) : '';
  // Wave E (critique fix, 2026-12-19): a closing that falls TODAY can
  // never be reminded — the scheduler only sends at 7/1 days out and
  // skips day 0 — so offering the signup here promised emails that
  // could never arrive. The row links straight to the race page
  // instead; the deadline itself is the call to action.
  var act = done
    ? '<span class="badge b-ok">' + (EN ? '✓ Signed up' : '✓ 已登記') + '</span>'
    : (d === 0 && a.kind !== 'open'
      ? '<a class="btn btn-line" href="/race/' + key + '" style="text-decoration:none">' + (EN ? 'Closes today · View' : '今日截止 · 查看') + '</a>'
      : '<button type="button" class="btn btn-line" data-cdremind="' + key + '" data-cdkind="' + a.kind + '">' + (a.kind === 'open' ? (EN ? 'Remind me' : '登記開報提醒') : (a.kind === 'ballot' ? (EN ? 'Remind me' : '登記抽籤提醒') : (EN ? 'Remind me' : '登記截止提醒'))) + '</button>');
  return '<div class="cd-wrap"><div class="cd-row"><div class="cd-bar" style="background:' + col + '"></div><div class="inner">'
    + '<div><div class="nm"><a href="/race/' + key + '" style="color:inherit;text-decoration:none">' + esc(dispName(r)) + '</a></div><div class="meta">' + esc(REGION_ZH[r.region] || '') + ' · ' + esc(SPORT_ZH[r.sport] || '') + ' · ' + (entryWindow(r) ? esc(entryWindowText(r)) : lbl + ' ' + fmtMDW(a.date) + timeTxt) + ' · 比賽日 ' + (r.startDate ? fmtMDW(r.startDate) : dateTbc(r)) + '</div><div style="margin-top:4px">' + statusBadge(r) + '</div>'
    + (det ? '<div class="meta" style="margin-top:2px">' + (EN ? 'Signed up: ' : '已登記：') + esc(det) + '</div>' : '')
    + '</div>'
    + (d === 0
      ? '<div class="cd-days"><div class="n fd" style="color:var(--warn-text)">' + (EN ? 'Today' : '今日') + '</div><div class="u">' + unit + '</div></div>'
      : '<div class="cd-days"><div class="n fd" style="color:' + (d <= 14 ? 'var(--warn-text)' : 'inherit') + '">' + d + '</div><div class="u">' + unitDays + '</div></div>')
    + '<div>' + act + '</div>'
    + '</div></div>'
    + '<div class="cd-form" id="cdform-' + key + '" style="display:none"></div></div>';
}
function bindCountdown() {
  var bs = document.querySelectorAll('[data-cdremind]');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () {
    var key = this.getAttribute('data-cdremind');
    var kind = this.getAttribute('data-cdkind');
    var box = document.getElementById('cdform-' + key);
    if (!box) return;
    if (box.style.display !== 'none') { box.style.display = 'none'; return; }
    box.style.display = 'block';
    var rt = kind === 'open'
      ? (EN ? 'Sign up with your email — we will email you about a week before and 1 day before entries open; if you sign up with less than a week to go, the earlier reminder follows as soon as possible.' : '留下電郵登記提醒 — 我們將於開報前約一星期及前一日以電郵通知；如登記時已不足一星期，會盡快補寄較早的一封。')
      : kind === 'ballot'
      ? (EN ? 'Sign up with your email — we will email you about a week before and 1 day before the ballot closes; if you sign up with less than a week to go, the earlier reminder follows as soon as possible.' : '留下電郵登記提醒 — 我們將於抽籤截止前約一星期及前一日以電郵通知；如登記時已不足一星期，會盡快補寄較早的一封。')
      : (EN ? 'Sign up with your email — we will email you about a week before and 1 day before the entry deadline; if you sign up with less than a week to go, the earlier reminder follows as soon as possible.' : '留下電郵登記提醒 — 我們將於報名截止前約一星期及前一日以電郵通知；如登記時已不足一星期，會盡快補寄較早的一封。');
    box.innerHTML = '<div class="remindbox"><div class="rt">' + rt + '</div>'
      + emailLabel('cdemail-' + key)
      + '<div class="rowin"><input type="email" id="cdemail-' + key + '" placeholder="' + (EN ? 'Your email' : '你的電郵') + '" autocomplete="email">'
      + '<button type="button" class="btn btn-red" id="cdsend-' + key + '" data-cdkind="' + kind + '">' + (EN ? 'Sign up' : '登記') + '</button></div>'
      + '<div class="rmsg" id="cdmsg-' + key + '"></div>' + remindFineHtml() + '</div>';
    remEmailPrefill('cdemail-' + key);
    var sb = document.getElementById('cdsend-' + key);
    if (sb) sb.onclick = function () { submitCdReminder(key, this.getAttribute('data-cdkind'), this); };
  };
}
function submitCdReminder(key, kind, btn) {
  var emailEl = document.getElementById('cdemail-' + key);
  var msg = document.getElementById('cdmsg-' + key);
  var email = emailEl ? emailEl.value.trim() : '';
  if (!emailOk(email)) { if (msg) msg.textContent = EN ? 'That email format looks wrong — please check it.' : '電郵格式不正確，請再檢查。'; return; }
  var r = RACE_BY_KEY[key];
  var a = r ? cdAction(r) : null;
  if (!a) return;
  var src = kind === 'open' ? 'openings' : (kind === 'ballot' ? 'lifecycle' : 'want');
  var stage = kind === 'open' ? 'open' : (kind === 'ballot' ? 'ballotClose' : 'deadline');
  var marker = cdMarker(r, a);
  btn.disabled = true;
  post('/api/reminders', { email: email, raceKey: key, source: src, stages: [stage] }).then(function (d) {
    if (d && d.error) { btn.disabled = false; if (msg) msg.textContent = d.error; return; }
    remEmailSet(email);
    try { var done = JSON.parse(localStorage.getItem('allez-reminders') || '[]'); if (done.indexOf(marker) < 0) done.push(marker); localStorage.setItem('allez-reminders', JSON.stringify(done)); } catch (e) {}
    track('reminder_signup', key);
    var itxt = stageItemsTxt([[stage, a.date]]);
    remDetailSet(marker, itxt);
    renderCountdown();
    var box2 = document.getElementById('cdform-' + key);
    if (box2 && r) { box2.style.display = 'block'; box2.innerHTML = '<div class="remindbox">' + remindConfirmHtml(r, itxt) + '</div>'; }
  }).catch(function () { btn.disabled = false; if (msg) msg.textContent = EN ? 'Network error — please try again.' : '網絡錯誤，請再試。'; });
}
/* /deadlines filters (wave 4): closings and openings are separate
   groups — the countdown list holds closings only (openings keep
   their own section below), tiered by urgency instead of one flat
   list running hundreds of days out. */
var CD_F = { hk: false, road: false };
/* Home dedupe (wave 7): a saved race used to appear up to four times on
   the home page (strip, 我的比賽, countdown strip, key races, featured
   grid). Discovery modules now exclude races already shown by the
   modules above them: personal modules claim the visitor's saved list,
   the countdown strip claims its six, key races claim theirs. */
function hubPersonalKeys() {
  var list = loadList();
  return Object.keys(list).filter(function (k) { return RACE_BY_KEY[k]; });
}
function cdInstantMs(r, a) {
  // Bridge R106: order by the true closing/opening instant (verified
  // stage time + timezone, Hong Kong instant), not the local date
  // string — two closings on adjacent local dates can invert in HKT.
  var ms = a.kind === 'open' ? openingInstantMs(r) : closingInstantMs(r);
  if (ms !== null) return ms;
  // Bridge Turn 12 (R106 residual): a date-only closing means the
  // race closes ON that date, so its fallback instant is the END of
  // that Hong Kong date — the start-of-day fallback put Chianti
  // (27 Feb, date-only) ahead of Puerto Vallarta (26 Feb 23:59 CST =
  // 27 Feb 13:59 HKT), an inversion against both date and instant.
  var t = Date.parse(String(a.date).slice(0, 10) + 'T23:59:59+08:00');
  return isNaN(t) ? 0 : t;
}
/* Bridge Turn 20 (R135): the countdown day-count follows the Hong Kong
   date of the true instant, the same basis Lau's R125 decision put the
   calendar on. A closing stored as 22 Dec 23:59 CET is 23 Dec 06:59 in
   Hong Kong, so from 21 Dec it is 2 days away, not 1 — counting from
   the local date string contradicted the calendar grid. Date-only
   closings fall back to the end of that Hong Kong date inside
   cdInstantMs, so their count is unchanged. */
function cdDaysMs(ms, dateStr) { if (ms === null || ms === undefined) return daysTo(dateStr); var hd = hkDateOfMs(ms); return hd ? daysTo(hd) : daysTo(dateStr); }
function cdDays(r, a) { return cdDaysMs(cdInstantMs(r, a), a.date); }

/* Bridge Turn 12 (R89 PTL): route-level closings. cdAction answers
   ONE next action per race, so an open route closing weeks before the
   race's next headline action (UTMB PTL team applications, closing
   22 Dec, while the ballot opens 19 Jan) never reached /deadlines,
   the home strip or the calendar. Stored routes that are still open
   with their own future close date get their own countdown rows —
   except where the race-level action already IS that closing (same
   date), which would duplicate the row. */
function cdRouteActions(r) {
  if (!r || raceFinished(r) || !Array.isArray(r.entryRoutes)) return [];
  var a = cdAction(r);
  var out = [];
  for (var i = 0; i < r.entryRoutes.length; i++) {
    var rt = r.entryRoutes[i];
    if (!rt || !rt.closeDate) continue;
    if (routeStatusOf(rt) !== 'open') continue;
    if (a && a.date === rt.closeDate) continue;
    var ms = stageInstantMs(rt.closeDate, rt.closeTime, rt.closeTz, rt.closeTzEn, rt.closeTimeHkt);
    if (ms === null) { var t = Date.parse(String(rt.closeDate).slice(0, 10) + 'T23:59:59+08:00'); ms = isNaN(t) ? 0 : t; }
    var dleft = cdDaysMs(ms, rt.closeDate);
    if (dleft === null || dleft < 0) continue;
    out.push({ date: rt.closeDate, ms: ms, route: rt });
  }
  return out;
}
/* Cross-check fix (2026-12-26): a route row describes the ROUTE, not
   the race headline. When the headline phase is closed (general entry
   shut) but the stored route on the row is itself still open, the
   race-level badge pair （已截止 + 其他途徑仍開放）contradicted the
   row's own countdown — Rotterdam's fast-runner and Masters rows
   showed 已截止 beside "65 days left". Mirror the detail page's
   per-route chip for that case; all other phases keep the race badge. */
function cdRouteBadge(r, rt) {
  if (entryPhase(r) === 'closed') {
    var lbl = rt && rt.type === 'waitlist' ? (EN ? 'Waiting list open' : '候補名單開放')
      : (rt && rt.type === 'ballot' ? (EN ? 'Ballot open' : '抽籤中') : (EN ? 'Entries open' : '接受報名'));
    return '<span class="badge b-open">' + lbl + '</span>';
  }
  return statusBadge(r);
}
function cdRowRoute(r, ra) {
  var col = SPORT_COLORS[r.sport] || SPORT_COLORS.other;
  var d = cdDaysMs(ra.ms, ra.date);
  var key = esc(r.sourceKey);
  var rname = EN ? (ra.route.nameEn || ra.route.nameZh || '') : (ra.route.nameZh || ra.route.nameEn || '');
  var timeTxt = '';
  if (ra.route.closeTime) {
    // Bridge Turn 13 (R118): when the Hong Kong conversion lands on a
    // different date than the local closing date (PTL closes 22 Dec
    // 23:59 CET = 23 Dec 06:59 in Hong Kong), name the Hong Kong date
    // too — a bare "Hong Kong 06:59" reads as the morning of the
    // local date, a day early.
    // Bridge Turn 67 (R234): a Hong Kong-local route close needs no
    // Hong Kong conversion in the same bracket (see timeSuffix).
    var hkPart = (ra.route.closeTz === '香港時間' || ra.route.closeTzEn === 'Hong Kong time') ? '' : (ra.route.closeTimeHkt || '');
    if (hkPart) {
      var cms2 = stageInstantMs(ra.route.closeDate, ra.route.closeTime, ra.route.closeTz, ra.route.closeTzEn, ra.route.closeTimeHkt);
      var hd2 = cms2 !== null ? hkDateOfMs(cms2) : null;
      if (hd2 && hd2 !== String(ra.route.closeDate).slice(0, 10)) hkPart = fmtMDW(hd2) + ' ' + hkPart;
    }
    timeTxt = ' ' + ra.route.closeTime + (ra.route.closeTz ? (EN ? ' (' : '（') + (EN ? (ra.route.closeTzEn || ra.route.closeTz) : ra.route.closeTz) + (hkPart ? (EN ? '; Hong Kong ' : '；香港 ') + hkPart : '') + (EN ? ')' : '）') : '');
  } else {
    // Bridge Turn 49 (R218): a route close date with no verified time
    // says so, like every other date-only surface — Doom found route
    // rows on /deadlines (Austin elite, Mt.FUJI100 routes, Rotterdam
    // routes) showing a bare date beside labelled neighbours.
    timeTxt = EN ? ' (time: not yet announced)' : '（時刻：官方未公布）';
  }
  return '<div class="cd-wrap"><div class="cd-row"><div class="cd-bar" style="background:' + col + '"></div><div class="inner">'
    + '<div><div class="nm"><a href="/race/' + key + '" style="color:inherit;text-decoration:none">' + esc(dispName(r)) + '</a></div><div class="meta">' + esc(REGION_ZH[r.region] || '') + ' · ' + esc(SPORT_ZH[r.sport] || '') + ' · ' + esc(rname) + (EN ? ' closes ' : '截止 ') + fmtMDW(ra.date) + esc(timeTxt) + ' · ' + (EN ? 'Race day ' : '比賽日 ') + (r.startDate ? fmtMDW(r.startDate) : dateTbc(r)) + '</div><div style="margin-top:4px">' + cdRouteBadge(r, ra.route) + '</div></div>'
    + (d === 0
      ? '<div class="cd-days"><div class="n fd" style="color:var(--warn-text)">' + (EN ? 'Today' : '今日') + '</div><div class="u">' + (EN ? 'deadline' : '截止') + '</div></div>'
      : '<div class="cd-days"><div class="n fd" style="color:' + (d <= 14 ? 'var(--warn-text)' : 'inherit') + '">' + d + '</div><div class="u">' + (EN ? 'days left' : '日後截止') + '</div></div>')
    + '<div><a class="btn btn-line" href="/race/' + key + '" style="text-decoration:none">' + (EN ? 'View' : '查看') + '</a></div>'
    + '</div></div></div>';
}
function cdClosings() {
  var ups = RACES.filter(function (r) { var a = cdAction(r); return a && cdDays(r, a) !== null && cdDays(r, a) >= 0; })
    .sort(function (a, b) { return cdInstantMs(a, cdAction(a)) - cdInstantMs(b, cdAction(b)); });
  return ups.filter(function (r) { return cdAction(r).kind !== 'open'; });
}
function hubCdKeys(excl) {
  // Wave 14: the home 即將截止 strip shows the six soonest real
  // deadlines in pure deadline order — no cross-module dedupe. The
  // old behaviour subtracted whatever the personal and overseas
  // modules above had shown, which removed Valencia (the third most
  // urgent deadline) from the strip entirely. Duplication with the
  // overseas module is acceptable for the strip's purpose; this
  // helper now reports what the strip actually shows, so the
  // modules BELOW it still dedupe against the strip, not against
  // modules above it.
  void excl;
  return cdClosings().slice(0, 6).map(function (r) { return r.sourceKey; });
}
function renderCountdown() {
  var closings = cdClosings();
  var el = document.getElementById('cd-list');
  if (el) {
    var list = closings;
    if (CD_F.hk) list = list.filter(function (r) { return r.region === 'hong_kong'; });
    if (CD_F.road) list = list.filter(function (r) { return r.raceType === 'road'; });
    // Wave E (critique fix, 2026-12-19): the third tier used to run to
    // Infinity, so a page headed 截止倒數 listed closings eleven
    // months out and the urgent ones drowned. The board now covers
    // 90 days; further-out closings stay in the race catalogue (and
    // in the full .ics subscription), and a closing line says how
    // many were left beyond the horizon.
    var beyond = list.filter(function (r) { var d = cdDays(r, cdAction(r)); return d !== null && d > 90; }).length;
    if (!list.length) {
      el.innerHTML = '<div class="empty">' + (EN ? 'No verified closing dates match — loosen a filter to see more.' : '暫時沒有符合的已核實截止日期 — 放寬篩選可看更多。') + '</div>';
    } else {
      var tiers = [
        { max: 7, zh: '7 日內', en: 'Within 7 days' },
        { max: 30, zh: '8 至 30 日', en: '8–30 days' },
        { max: 90, zh: '31 至 90 日', en: '31–90 days' }
      ];
      var html = '', used = {};
      // Bridge Turn 12 (R89): merge route-level closings into the same
      // tiers, ordered by true instant alongside the race-level rows.
      var items = list.map(function (r) { var a = cdAction(r); return { r: r, date: a.date, ms: cdInstantMs(r, a), route: null }; });
      RACES.forEach(function (r) {
        if (CD_F.hk && r.region !== 'hong_kong') return;
        if (CD_F.road && r.raceType !== 'road') return;
        cdRouteActions(r).forEach(function (ra) { items.push({ r: r, date: ra.date, ms: ra.ms, route: ra.route, ra: ra }); });
      });
      items.sort(function (x, y) { return x.ms - y.ms; });
      tiers.forEach(function (t) {
        var rows = items.filter(function (it) { var d = cdDaysMs(it.ms, it.date); return d !== null && d <= t.max && !used[it.r.sourceKey + '|' + it.date + '|' + (it.route ? (it.route.nameZh || '') : '')]; });
        rows.forEach(function (it) { used[it.r.sourceKey + '|' + it.date + '|' + (it.route ? (it.route.nameZh || '') : '')] = 1; });
        if (rows.length) html += '<div class="mine-gt" style="margin:16px 0 8px">' + (EN ? t.en : t.zh) + '</div>' + rows.map(function (it) { return it.route ? cdRowRoute(it.r, it.ra) : cdRow(it.r); }).join('');
      });
      if (beyond) html += '<p class="p-note" style="margin-top:12px">' + (EN ? beyond + ' more races close more than 90 days out — see the <a href="/races" style="color:var(--accent);font-weight:700">race catalogue</a>, or subscribe to the full deadline calendar below.' : '另有 ' + beyond + ' 場於 90 日後截止 — 可到<a href="/races" style="color:var(--accent);font-weight:700">賽事目錄</a>查看，或訂閱下方完整截止日曆。') + '</p>';
      el.innerHTML = html;
    }
    var cf = document.querySelectorAll('[data-cdf]');
    for (var ci = 0; ci < cf.length; ci++) {
      cf[ci].classList.toggle('on', !!CD_F[cf[ci].getAttribute('data-cdf')]);
      cf[ci].onclick = function () { var k = this.getAttribute('data-cdf'); CD_F[k] = !CD_F[k]; renderCountdown(); };
    }
  }
  var sub = document.getElementById('cd-sub');
  if (sub && closings.length && !sub.getAttribute('data-counted')) { sub.setAttribute('data-counted', '1'); var seenN = {}; var soonN = 0; (typeof items !== 'undefined' && items ? items : []).forEach(function (it) { var d = cdDaysMs(it.ms, it.date); if (d === null || d < 0 || d > 90) return; if (!seenN[it.r.sourceKey]) { seenN[it.r.sourceKey] = 1; soonN++; } }); if (!soonN) soonN = closings.filter(function (r) { var d2 = cdDays(r, cdAction(r)); return d2 !== null && d2 <= 90; }).length; sub.textContent += (EN ? ' (' + soonN + ' races closing within 90 days · races with several category or route deadlines are listed row by row)' : '（' + soonN + ' 場於 90 日內截止 · 個別賽事有多個組別或途徑截止，分行列出）'); }
  // Home strip is headed 即將截止 (closing soon): openings never
  // appear in it (wave 4) — closings only, up to six, urgency order.
  // Wave 14: pure deadline order with NO cross-module dedupe — the
  // six soonest real deadlines, even when the overseas module above
  // shows the same race (see hubCdKeys).
  var hubEl = document.getElementById('hub-cd-list');
  if (hubEl) {
    var hubItems = closings.map(function (r) { var a = cdAction(r); return { r: r, date: a.date, ms: cdInstantMs(r, a), route: null }; });
    RACES.forEach(function (r) { cdRouteActions(r).forEach(function (ra) { hubItems.push({ r: r, date: ra.date, ms: ra.ms, route: ra.route, ra: ra }); }); });
    hubItems.sort(function (x, y) { return x.ms - y.ms; });
    hubEl.innerHTML = hubItems.slice(0, 6).map(function (it) { return it.route ? cdRowRoute(it.r, it.ra) : cdRow(it.r); }).join('');
  }
  bindCountdown();
  paintPressed();
  if (typeof allezLangPass === 'function') allezLangPass();
}
/* The next date on this race a runner can still act on, WITH its
   stage label (wave 9): the old keyRow picked its countdown by phase
   alone — ballot races counted to entryDeadline (often null or the
   wrong stage) and closed races counted to race day — then sorted
   every meaning into one list, so the home module read as a jumble
   of bare numbers (21, 2, 3, 23, 47…). The countdown now always
   names its stage: 開報／抽籤截止／截止／繳費截止／公布結果， with
   race day as the labelled fallback when every stage has passed. */
function keyStage(r) {
  var cands = [];
  var od = entryOpenDateOf(r);
  // Cross-check 2026-12-25: for a ballot race the opening this counts to
  // is the ballot opening — name it, so a partial race (some routes open
  // now) never shows an unlabelled 開報 countdown beside its open badge.
  if (od) { if (r.entryType === 'ballot') cands.push({ d: od, zh: '日後抽籤開報', zh0: '抽籤開報', en: 'days to ballot opening', en0: 'Ballot opening' }); else cands.push({ d: od, zh: '日後開報', zh0: '開報', en: 'days to opening', en0: 'Opening' }); }
  // Wave D (19 Dec critique): the entry-deadline candidate is pushed
  // BEFORE the ballot-close candidate so a same-day tie resolves to
  // the entry deadline's label. A mixed race (Gold Coast) whose
  // ballot close and entry deadline share one date showed 抽籤截止
  // here while its own deadline chip on the same row said 報名截止 —
  // two names for one date. Ballot-only races are unaffected: their
  // entry-deadline label is 抽籤截止 too. An EARLIER ballot close
  // still wins outright — it is the next stage a runner can act on.
  if (r.entryDeadline) { var hbK = (r.entryType === 'ballot' || headlineIsBallotClose(r)); cands.push({ d: r.entryDeadline, zh: (hbK ? '日後抽籤截止' : '日後截止'), zh0: (hbK ? '抽籤截止' : '截止'), en: (hbK ? 'days to ballot close' : 'days left'), en0: (hbK ? 'Ballot close' : 'Deadline') }); }
  if (r.ballotCloseDate) cands.push({ d: r.ballotCloseDate, zh: '日後抽籤截止', zh0: '抽籤截止', en: 'days to ballot close', en0: 'Ballot close' });
  var w = entryWindow(r);
  if (w) cands.push({ d: String(r.entryWindowClose).slice(0, 10), zh: '日後截止', zh0: '截止', en: 'days left', en0: 'Deadline' });
  if (r.payDeadline) cands.push({ d: r.payDeadline, zh: '日後繳費截止', zh0: '繳費截止', en: 'days to payment deadline', en0: 'Payment deadline' });
  if (r.ballotResultDate) cands.push({ d: r.ballotResultDate, zh: '日後公布結果', zh0: '公布結果', en: 'days to results', en0: 'Results' });
  var best = null;
  cands.forEach(function (c) { var n = daysToDate(c.d); if (n !== null && (c.d === r.entryDeadline || c.d === r.ballotCloseDate)) { var cmsK = closingInstantMs(r); var hdK = cmsK !== null ? hkDateOfMs(cmsK) : null; if (hdK) n = daysToDate(hdK); } if (n !== null && n >= 0 && (!best || c.d < best.d)) { c.n = n; best = c; } });
  if (best) return best;
  if (r.startDate) { var m = daysToDate(r.startDate); if (m !== null && m >= 0) return { d: r.startDate, n: m, zh: '日後比賽', zh0: '比賽', en: 'days to race day', en0: 'Race day' }; }
  return null;
}
function keyRow(r) {
  var col = SPORT_COLORS[r.sport] || SPORT_COLORS.other;
  var st = keyStage(r);
  var days = '';
  // Cross-check 2026-12-27: the countdown names its stage, but when the
  // stage it counts to is not the closing date the row's chip already
  // shows (NYC: chip shows ballot close 24 Feb while the countdown
  // counts to the 3 Feb ballot opening), the reader cannot tell which
  // date the number belongs to. Print the counted-to date under the
  // unit whenever it differs from that chip date.
  var stDate = (st && st.d !== r.entryDeadline && st.d !== r.ballotCloseDate && st.d !== r.startDate) ? '<div class="u">' + fmtMD(st.d) + '</div>' : '';
  if (st && st.n === 0) days = '<div class="cd-days"><div class="n fd">' + (EN ? 'Today' : '今日') + '</div><div class="u">' + (EN ? st.en0 : st.zh0) + '</div>' + stDate + '</div>';
  else if (st) days = '<div class="cd-days"><div class="n fd">' + st.n + '</div><div class="u">' + (EN ? st.en : st.zh) + '</div>' + stDate + '</div>';
  // Cross-check 2027-01-01: a race whose phase reads partial ONLY
  // because dateless charity / membership routes are stored open,
  // while the entry this row counts to does not open until a future
  // date, must not headline 部分組別接受報名 on the home row — the
  // row leads with the opening instead (NYC: the drawing opens
  // 3 Feb; Team for Kids is open, but it is not the entry the row
  // counts to). A timed route open now (its own countdown row, or a
  // stage window), or any open general-entry route, keeps the
  // partial badge.
  var kBadge = statusBadge(r);
  if (entryPhase(r) === 'partial' && st && entryOpenDateOf(r) && st.d === entryOpenDateOf(r) && cdRouteActions(r).length === 0 && !stageRouteOpenNow(r)) {
    var generalOpen = entryRoutesOf(r).some(function (rt) { return routeStatusOf(rt) === 'open' && rt.type !== 'charity' && rt.type !== 'member'; });
    if (!generalOpen) kBadge = '<span class="badge b-tbc">' + (EN ? 'Opening soon' : '即將開報') + '</span>';
  }
  return '<div class="cd-row"><div class="cd-bar" style="background:' + col + '"></div><div class="inner">'
    + '<div><div class="nm"><a href="/race/' + esc(r.sourceKey) + '" style="color:inherit;text-decoration:none">' + esc(dispName(r)) + '</a></div>'
    + '<div class="meta">' + esc(REGION_ZH[r.region] || r.region || '') + ' · 比賽 ' + (r.startDate ? fmtMDW(r.startDate) : '日期：' + dateTbc(r)) + (verifiedShown(r) ? ' · 資料核實：' + esc(fmtDateYMD(verifiedShown(r))) : '') + '</div>'
    + '<div style="margin-top:4px">' + kBadge + pkgBadge(r) + (entryPhase(r) !== 'closed' && !raceFinished(r) ? ' ' + dlChip(r, false, true) : '') + '</div></div>'
    + days
    + '</div></div>';
}
/* The editorial featured-15 (the deep-guide tracker's 精選層）: the
   home overseas module is built from this set. Hong Kong's own
   flagship (SCHKM) is the one Hong Kong entry — it has its own hub
   presence, so the overseas module filters it out by region. */
var FEATURED15 = ['schkm-2027', 'taipei-marathon-2026', 'xiamen-marathon-2027', 'kyoto-marathon-2027', 'osaka-marathon-2027', 'tokyo-marathon-2027', 'wan-jin-shi-marathon-2027', 'seoul-marathon-2027', 'boston-marathon-2027', 'london-marathon-2027', 'gold-coast-marathon-2027', 'berlin-marathon-2027', 'chicago-marathon-2027', 'nyc-marathon-2027', 'valencia-marathon-2027'];
/* The next date a runner can act on: the earliest upcoming ballot /
   entry / payment stage on file. A race whose stages have all passed
   (or are not yet announced) falls back to its race day; a race with
   neither shows last. Stored fields only — nothing is reconstructed. */
function nextKeyDate(r) {
  var ds = [entryOpenDateOf(r), r.ballotCloseDate, r.entryDeadline, r.payDeadline, r.ballotResultDate]
    .filter(function (d) { return d && daysToDate(d) !== null && daysToDate(d) >= 0; }).sort();
  if (ds.length) return ds[0];
  return r.startDate || '9999';
}
/* Overseas module order (18 Dec, Lau; tiered in wave 9): live-package
   races lead — they are the races this audience can act on end-to-end.
   Then races a runner can still act on (entries open, ballot open, or
   opening soon) by next key date. Editions that can no longer be
   entered — and unannounced ones — go last, also by next key date: a
   closed race never sits above an actionable one outside the package
   group. No completeness gate here: this is an editorial module and
   an unannounced next edition is still the audience's target, shown
   with its honest stored status. */
function featuredOverseasList() {
  var list = FEATURED15.map(function (k) { return RACE_BY_KEY[k]; })
    .filter(function (r) { return r && r.region !== 'hong_kong' && !raceFinished(r); });
  function tier(r) {
    if (hasLivePackage(r)) return 0;
    var p = entryPhase(r);
    return (p === 'open' || p === 'ballot-open' || p === 'partial' || p === 'upcoming') ? 1 : 2;
  }
  list.sort(function (a, b) {
    var t = tier(a) - tier(b);
    if (t) return t;
    return String(nextKeyDate(a)).localeCompare(String(nextKeyDate(b)));
  });
  return list;
}
function hubKeyKeys(excl) {
  return featuredOverseasList().filter(function (r) { return excl.indexOf(r.sourceKey) < 0; }).slice(0, 8).map(function (r) { return r.sourceKey; });
}
/* Home two-tier (2026-12-26, decided): the key-overseas module no
   longer mixes enterable races with closed majors in one flat list.
   Tier 1 (top): races a runner can still act on — entries open,
   ballot open, partly open, or opening soon — in the module's
   standing order. Tier 2 (folded below): closed / unannounced
   majors, each row leading with its NEXT edition — the stored
   next-ballot timing where one is on file, an honest 官方未公布
   where it is not — plus the next-edition reminder signup, instead
   of a bare closed card. The full catalogue and search are
   untouched. The same split is exposed to agents as homeTier in
   the API projection (server.js agentRace). */
function homeTierOf(r) {
  var p = entryPhase(r);
  return (p === 'open' || p === 'ballot-open' || p === 'partial' || p === 'upcoming') ? 1 : 2;
}
function nextEditionLine(r) {
  // Stored next-edition timing only: a published ballot-open month
  // for the next edition. Anything else is honestly unannounced —
  // never reconstructed from this edition's window.
  if (r.ballotOpenMonth) {
    var p = String(r.ballotOpenMonth).split('-');
    if (p.length === 2 && p[0] && p[1]) {
      return EN ? 'Next ballot: ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(p[1]) - 1] + ' ' + p[0]
        : '下屆抽籤：' + p[0] + ' 年 ' + Number(p[1]) + ' 月';
    }
  }
  return EN ? 'Next edition ballot / entry dates: not yet announced' : '下屆抽籤／開報日期：官方未公布';
}
function keyRowNext(r) {
  var col = SPORT_COLORS[r.sport] || SPORT_COLORS.other;
  return '<div class="cd-row"><div class="cd-bar" style="background:' + col + '"></div><div class="inner">'
    + '<div><div class="nm"><a href="/race/' + esc(r.sourceKey) + '" style="color:inherit;text-decoration:none">' + esc(dispName(r)) + '</a></div>'
    + '<div class="meta">' + esc(REGION_ZH[r.region] || r.region || '') + ' · 比賽 ' + (r.startDate ? fmtMDW(r.startDate) : '日期：' + dateTbc(r)) + (verifiedShown(r) ? ' · 資料核實：' + esc(fmtDateYMD(verifiedShown(r))) : '') + '</div>'
    + '<div class="meta" style="margin-top:2px">' + nextEditionLine(r) + '</div>'
    + '<div style="margin-top:4px">' + statusBadge(r) + pkgBadge(r) + '</div></div>'
    + (notifyPhase(r) ? notifyBtnHtml(r.sourceKey) : '')
    + '</div>'
    + (notifyPhase(r) ? notifySlotHtml(r.sourceKey) : '')
    + '</div>';
}
function renderKeyRaces() {
  var el = document.getElementById('hub-key-list');
  if (!el) return;
  var excl = hubPersonalKeys();
  var list = featuredOverseasList().filter(function (r) { return excl.indexOf(r.sourceKey) < 0; });
  var t1 = list.filter(function (r) { return homeTierOf(r) === 1; });
  var t2 = list.filter(function (r) { return homeTierOf(r) === 2; });
  var html = '';
  if (t1.length) html += t1.slice(0, 8).map(keyRow).join('');
  if (t2.length) {
    html += '<button type="button" class="btn btn-line" id="hub-key-t2-toggle" style="margin-top:12px">' + (EN ? 'Closed key races — next edition (' + t2.length + ') ▾' : '已截止重點賽事 · 下屆再戰（' + t2.length + '）▾') + '</button>'
      + '<div id="hub-key-t2" style="display:none;margin-top:10px">' + t2.map(keyRowNext).join('') + '</div>';
  }
  el.innerHTML = html || '<div class="empty">暫時未有重點賽事資料。</div>';
  var tg = document.getElementById('hub-key-t2-toggle');
  if (tg) tg.onclick = function () { var b = document.getElementById('hub-key-t2'); if (b) b.style.display = b.style.display === 'none' ? '' : 'none'; };
  bindNotifyButtons();
}

/* ---------- entry openings board (/openings) ---------- */
function entryTypeLabel(r) {
  var t = r.entryType || '';
  if (EN) {
    if (t === 'ballot') return 'Ballot';
    if (t === 'fcfs' || t === 'first_come') return 'First come, first served';
    if (t === 'qualifying') return 'Qualifying standard';
    if (t === 'mixed') return 'Multiple entry routes';
    if (t === 'member') return 'Members first';
    return 'See the race page';
  }
  if (t === 'ballot') return '抽籤';
  if (t === 'fcfs' || t === 'first_come') return '先到先得';
  if (t === 'qualifying') return '成績達標';
  if (t === 'mixed') return '多種報名途徑';
  if (t === 'member') return '會員優先';
  return '見賽事頁';
}
function openingRow(r) {
  var od = entryOpenDateOf(r);
  var d = daysToDate(od);
  var key = esc(r.sourceKey);
  var days = d === 0 ? (EN ? 'opens today' : '今日開報') : d === 1 ? (EN ? 'tomorrow' : '明日開報') : (EN ? 'in ' + d + ' days' : '還有 ' + d + ' 日');
  var done = reminderDone(r.sourceKey + ':open');
  return '<div class="cd-row"><div class="cd-bar" style="background:' + (SPORT_COLORS[r.sport] || SPORT_COLORS.other) + '"></div><div class="inner">'
    + '<div><div class="nm"><a href="/race/' + key + '" style="color:inherit;text-decoration:none">' + esc(dispName(r)) + '</a></div>'
    + '<div class="meta">' + (entryWindow(r) ? esc(entryWindowText(r)) : (EN ? 'Entries open: ' : '開報：') + fmtMDW(od) + openTimeTxt(r) + (/\\d{1,2}:\\d{2}/.test(openTimeTxt(r)) ? '' : (EN ? ' (opening time: not yet announced)' : '（開報時刻：官方未公布）'))) + ' · ' + days + ' · ' + entryTypeLabel(r)
    + (r.startDate ? ' · ' + (EN ? 'Race day ' : '比賽 ') + fmtMDW(r.startDate) : '')
    + (verifiedShown(r) ? ' · ' + (EN ? 'Verified ' : '資料核實：') + esc(fmtDateYMD(verifiedShown(r))) : '') + '</div></div>'
    + (done ? '<span class="badge b-ok">' + (EN ? 'Signed up' : '已登記') + '</span>'
      : '<button type="button" class="btn btn-line" data-openremind="' + key + '">' + (EN ? 'Remind me' : '登記開報提醒') + '</button>')
    + '</div>'
    + (done && remDetailGet(key + ':open') ? '<div class="op-form"><div class="remindbox">' + remindConfirmHtml(r, remDetailGet(key + ':open')) + '</div></div>' : '<div class="op-form" id="opform-' + key + '" style="display:none"></div>')
    + '</div>';
}
function submitOpeningReminder(key) {
  var emailEl = document.getElementById('opemail-' + key);
  var msg = document.getElementById('opmsg-' + key);
  var email = emailEl ? emailEl.value.trim() : '';
  if (!emailOk(email)) { if (msg) msg.textContent = EN ? 'That email format looks wrong — please check it.' : '電郵格式不正確，請再檢查。'; return; }
  post('/api/reminders', { email: email, raceKey: key, source: 'openings', stages: ['open'] }).then(function (d) {
    if (d && d.error) { if (msg) msg.textContent = d.error; return; }
    remEmailSet(email);
    try { var done = JSON.parse(localStorage.getItem('allez-reminders') || '[]'); if (done.indexOf(key + ':open') < 0) done.push(key + ':open'); localStorage.setItem('allez-reminders', JSON.stringify(done)); } catch (e) {}
    track('reminder_signup', key);
    var orr = RACE_BY_KEY[key];
    var ood = orr ? entryOpenDateOf(orr) : null;
    if (ood) remDetailSet(key + ':open', stageItemsTxt([['open', ood]]));
    renderOpenings();
  }).catch(function () { if (msg) msg.textContent = EN ? 'Network error — please try again.' : '網絡錯誤，請再試。'; });
}
function bindOpenings() {
  var bs = document.querySelectorAll('[data-openremind]');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () {
    var key = this.getAttribute('data-openremind');
    var box = document.getElementById('opform-' + key);
    if (!box) return;
    if (box.style.display !== 'none') { box.style.display = 'none'; return; }
    box.style.display = 'block';
    box.innerHTML = '<div class="remindbox"><div class="rt">' + (EN ? 'Sign up with your email — we will email you about a week before and 1 day before entries open; if you sign up with less than a week to go, the earlier reminder follows as soon as possible.' : '留下電郵登記提醒 — 我們將於開報前約一星期及前一日以電郵通知；如登記時已不足一星期，會盡快補寄較早的一封。') + '</div>'
      + emailLabel('opemail-' + key)
      + '<div class="rowin"><input type="email" id="opemail-' + key + '" placeholder="' + (EN ? 'Your email' : '你的電郵') + '" autocomplete="email">'
      + '<button type="button" class="btn btn-red" data-opensend="' + key + '">' + (EN ? 'Sign up' : '登記') + '</button></div>'
      + '<div class="rmsg" id="opmsg-' + key + '"></div>' + remindFineHtml() + '</div>';
    remEmailPrefill('opemail-' + key);
    var sb = box.querySelector('[data-opensend]');
    if (sb) sb.onclick = function () { submitOpeningReminder(this.getAttribute('data-opensend')); };
  };
}
/* ---------- next-edition notify: the tracking button placed at the
   two highest-intent dead ends — a race whose entries are closed or
   not yet announced, and the /races zero-results state. One tap opens
   the shared reminder form (email prefilled); the signup reuses the
   reminder store with source 'next', done-marker key+':next'. */
function notifyPhase(r) {
  var p = entryPhase(r);
  if (!((p === 'closed' || p === 'unannounced') && !raceFinished(r))) return false;
  // Bridge R315 (2027-01-02): a race whose main entry has closed but
  // which still has a route open NOW (Chicago charity / tour places
  // to Sep / Aug 2027, Berlin charity / tour places) is enterable --
  // the next-edition "not open for entries" box contradicted the
  // open routes listed on the same page. The box stands down
  // whenever any route is open now (anyRouteOpenNow, time-aware).
  if (anyRouteOpenNow(r)) return false;
  // A race with a dated stage still ahead in THIS edition (a ballot
  // that opens in January, a deadline still to come) is not a
  // next-edition case: its reminders must target this edition's dates.
  var fut = [r.entryDeadline, r.ballotCloseDate, r.ballotOpenDate, r.entryOpenDate].some(function (d) { return d && daysToDate(d) !== null && daysToDate(d) >= 0; });
  return !fut;
}
function notifyBtnHtml(key) {
  if (reminderDone(key + ':next')) return '<span class="badge b-ok">' + (EN ? '✓ Next-edition alerts on' : '✓ 已登記下屆通知') + '</span>';
  return '<button type="button" class="btn btn-line" data-notify="' + key + '">' + (EN ? 'Notify me' : '下屆開報通知我') + '</button>';
}
function notifySlotHtml(key) { return '<div class="notify-form" id="notifyform-' + key + '" style="display:none"></div>'; }
function notifyBlockHtml(key) {
  if (reminderDone(key + ':next')) { var nr = RACE_BY_KEY[key]; var nnm = nr ? esc(dispName(nr)) : ''; return '<div class="remindbox"><div class="rt">' + (EN ? '✓ Signed up — ' + nnm + ' next-edition alerts: we will email you when the next edition opens for entries.' : '✓ 已登記「' + nnm + '」下屆開報通知 — 下屆開報時會以電郵通知你。') + '</div></div>'; }
  return '<div class="remindbox"><div class="rt">' + (EN ? 'Not open for entries right now. Leave your email — we will email you when the next edition opens.' : '這場暫時未能報名。留下電郵登記 — 我們將於下屆開報時以電郵通知。') + '</div>'
    + '<div class="rmsg" style="color:var(--dim)">' + (EN ? 'This is a next-edition signup: one email when the next edition opens. To cancel, reply to that email.' : '此為下屆提醒登記：下屆開報時只會發出一封電郵；如不想再收到，回覆該電郵即可取消。') + '</div>'
    + '<div class="rowin"><button type="button" class="btn btn-red" data-notify="' + key + '">' + (EN ? 'Notify me' : '下屆開報通知我') + '</button></div>'
    + notifySlotHtml(key) + '</div>';
}
function submitNotify(key) {
  var emailEl = document.getElementById('notifyemail-' + key);
  var msg = document.getElementById('notifymsg-' + key);
  var email = emailEl ? emailEl.value.trim() : '';
  if (!emailOk(email)) { if (msg) msg.textContent = EN ? 'That email format looks wrong — please check it.' : '電郵格式不正確，請再檢查。'; return; }
  post('/api/reminders', { email: email, raceKey: key, source: 'next' }).then(function (d) {
    if (d && d.error) { if (msg) msg.textContent = d.error; return; }
    remEmailSet(email);
    try { var done = JSON.parse(localStorage.getItem('allez-reminders') || '[]'); if (done.indexOf(key + ':next') < 0) done.push(key + ':next'); localStorage.setItem('allez-reminders', JSON.stringify(done)); } catch (e) {}
    track('reminder_signup', key);
    render(false); renderMine(); renderRaceDetail();
  }).catch(function () { if (msg) msg.textContent = EN ? 'Network error — please try again.' : '網絡錯誤，請再試。'; });
}
function bindNotifyButtons() {
  var bs = document.querySelectorAll('[data-notify]');
  for (var i = 0; i < bs.length; i++) bs[i].onclick = function () {
    var key = this.getAttribute('data-notify');
    var box = document.getElementById('notifyform-' + key);
    if (!box) return;
    if (box.style.display !== 'none') { box.style.display = 'none'; return; }
    box.style.display = 'block';
    box.innerHTML = emailLabel('notifyemail-' + key) + '<div class="rowin" style="margin-top:8px"><input type="email" id="notifyemail-' + key + '" placeholder="' + (EN ? 'Your email' : '你的電郵') + '" autocomplete="email">'
      + '<button type="button" class="btn btn-red" data-notifysend="' + key + '">' + (EN ? 'Sign up' : '登記') + '</button></div>'
      + '<div class="rmsg" id="notifymsg-' + key + '"></div>' + remindFineHtml();
    remEmailPrefill('notifyemail-' + key);
    var sb = box.querySelector('[data-notifysend]');
    if (sb) sb.onclick = function () { submitNotify(this.getAttribute('data-notifysend')); };
  };
}
function renderOpenings() {
  var host = document.getElementById('openings-list');
  if (!host) return;
  var rows = RACES.filter(function (r) {
    var od = entryOpenDateOf(r);
    if (!od) return false;
    var d = daysToDate(od);
    if (d === null || d < 0 || raceFinished(r)) return false;
    // Wave E (critique fix, 2026-12-19): the board filtered on the
    // opening DATE alone, so a race that opened this morning (Amsterdam,
    // 19 Dec) still sat under 即將開報 in the evening. A race the phase
    // machine already counts as enterable has opened — it leaves the
    // board, whatever its opening date says.
    var p = entryPhase(r);
    return p !== 'open' && p !== 'ballot-open' && p !== 'partial' && p !== 'closed';
  });
  rows.sort(function (a, b) { return String(entryOpenDateOf(a)).localeCompare(String(entryOpenDateOf(b))); });
  if (!rows.length) {
    host.innerHTML = '<div class="empty">' + (EN ? 'No verified entry opening dates are coming up in the next few weeks. Browse the race list for announced race dates.' : '未來數週暫時未有已核實的開報日期。可先到賽事頁查看已公布的賽事。') + '</div>';
    return;
  }
  function group(title, list) { return list.length ? '<div class="mine-gt" style="margin:14px 0 8px">' + title + '</div>' + list.map(openingRow).join('') : ''; }
  var wk = rows.filter(function (r) { return daysToDate(entryOpenDateOf(r)) <= 7; });
  // Wave E: this group is a rolling 30-day window, not the calendar
  // month — from 19 Dec it held 1 Jan and 11 Jan openings under a
  // 「本月開報」 heading. The heading now says what the window is.
  var mo = rows.filter(function (r) { var d = daysToDate(entryOpenDateOf(r)); return d > 7 && d <= 30; });
  var later = rows.filter(function (r) { return daysToDate(entryOpenDateOf(r)) > 30; });
  host.innerHTML = group(EN ? 'Opening this week' : '本週開報', wk)
    + group(EN ? 'Opening within 30 days' : '30 日內開報', mo)
    + group(EN ? 'Opening later' : '稍後開報', later);
  bindOpenings();
}

function post(path, body) {
  if (body && typeof body === 'object') { try { body.lang = LANG; } catch (e) {} }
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

/* ---------- 「你差幾多」auto-compare on /my (wave 2, WS1) ----------
   Standards come ONLY from the calculator's own data above (TOP100 and
   SCHKM_STD) — nothing new is introduced here. PBs come from the saved
   profile: structured p.pb if present, else a tolerant parse of the
   free-text p.level. Everything stays in the browser, like the profile. */
var PB_DISTS = [
  { k: 'marathon', zh: '全馬' },
  { k: 'half', zh: '半馬' },
  { k: '10k', zh: '10K' }
];
function parseTimeText(t) {
  // Returns seconds or null. Accepts H:MM:SS / M:SS / X小時Y分 / Y分Z秒 / Y分鐘.
  t = String(t || '').replace(/\\s+/g, '');
  var m = t.match(/(\\d+):([0-5]?\\d):([0-5]?\\d)/);
  if (m) return (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]);
  m = t.match(/(\\d+):([0-5]?\\d)(?![\\d:])/);
  if (m) return (+m[1]) * 60 + (+m[2]);
  var sec = 0, hit = false;
  m = t.match(/(\\d+(?:\\.\\d+)?)\\s*(?:小時|個鐘)/); if (m) { sec += parseFloat(m[1]) * 3600; hit = true; }
  m = t.match(/(\\d+(?:\\.\\d+)?)\\s*分(?:鐘)?/); if (m) { sec += parseFloat(m[1]) * 60; hit = true; }
  m = t.match(/(\\d+(?:\\.\\d+)?)\\s*秒/); if (m) { sec += parseFloat(m[1]); hit = true; }
  return hit ? Math.round(sec) : null;
}
function parseLevelPBs(level) {
  // Split the free text on separators, then bucket each chunk by distance
  // keyword and parse its time. Chunks without a distance keyword are
  // ignored (never guessed).
  var out = {};
  var chunks = String(level || '').split(/[／\\/、，,；;·•|]+/);
  chunks.forEach(function (c) {
    var dist = null;
    if (/10\\s*[kK公里]|十公里/.test(c)) dist = '10k';
    else if (/全馬|馬拉松|42/.test(c)) dist = 'marathon';
    else if (/半馬|21/.test(c)) dist = 'half';
    if (!dist || out[dist]) return;
    var sec = parseTimeText(c);
    if (sec && sec > 300 && sec < 30000) out[dist] = sec;
  });
  return out;
}
function pbAgeBandFromAge(age) {
  var a = parseInt(age, 10);
  if (isNaN(a)) return null;
  if (a <= 34) return 0; if (a <= 39) return 1; if (a <= 44) return 2;
  if (a <= 49) return 3; if (a <= 54) return 4; if (a <= 59) return 5;
  if (a <= 64) return 6; if (a <= 69) return 7; return 8;
}
function gapRow(label, distZh, goal, pb, href) {
  var km = CALC_KM[distZh === '全馬' ? 'marathon' : (distZh === '半馬' ? 'half' : '10k')];
  var res;
  var isSchkm = label.indexOf('挑戰組') >= 0;
  if (pb <= goal && isSchkm) res = '<span style="color:var(--ok,#1a7f37);font-weight:800">時間上已達標</span>（快 ' + fmtTime(goal - pb) + '；須於 2025 年 1 月 1 日至 2026 年 8 月 31 日期間內做出）';
  else if (pb <= goal) res = '<span style="color:var(--ok,#1a7f37);font-weight:800">已達標</span>（快 ' + fmtTime(goal - pb) + '）';
  else res = '<span style="font-weight:800">還差 ' + fmtTime(pb - goal) + '</span>（每公里約快 ' + Math.round((pb - goal) / km) + ' 秒）';
  return '<div style="display:flex;gap:10px;align-items:baseline;padding:10px 0;border-top:1px solid var(--border)">'
    + '<div style="flex:1;min-width:0"><div style="font-size:var(--fs-3)"><strong>' + esc(label) + '</strong></div>'
    + '<div style="font-size:var(--fs-2);color:var(--dim);margin-top:2px">達標時間 ' + fmtTime(goal) + ' · 平均 ' + fmtPace(goal / km) + '</div></div>'
    + '<div style="text-align:right"><div style="font-size:var(--fs-3)">你的 PB ' + fmtTime(pb) + '</div>'
    + '<div style="font-size:var(--fs-2);margin-top:2px">' + res + '</div></div></div>';
}
function renderPbGap() {
  var host = document.getElementById('pbgap-body');
  if (!host) return;
  // Cut batch 2 (audit item 60): no PB on file -> the whole section
  // stays hidden instead of showing an empty panel to new visitors.
  var _p0 = loadProfile() || {};
  var _hasPb = !!((_p0.pb && ['5k', '10k', 'half', 'marathon'].some(function (k) { return Number(_p0.pb[k]) > 0; })) || (_p0.level && parseLevelPBs(_p0.level) && Object.keys(parseLevelPBs(_p0.level)).length));
  var _sec = document.getElementById('sec-pbgap');
  if (_sec) _sec.style.display = _hasPb ? '' : 'none';
  if (!_hasPb) return;
  var p = loadProfile() || {};
  var sex = (p.pb && p.pb.sex) || p.gender || '';
  var band = (p.pb && typeof p.pb.ageBand === 'number') ? p.pb.ageBand : pbAgeBandFromAge(p.age);
  var pbs = {};
  if (p.pb) PB_DISTS.forEach(function (d) { if (p.pb[d.k] > 0) pbs[d.k] = p.pb[d.k]; });
  if (!Object.keys(pbs).length && p.level) pbs = parseLevelPBs(p.level);
  var h = '';
  var rows = '';
  PB_DISTS.forEach(function (d) {
    var pb = pbs[d.k];
    if (!pb) return;
    if (sex && TOP100[d.k] && TOP100[d.k][sex]) rows += gapRow('香港長跑百傑入榜門檻（' + d.zh + '）', d.zh, TOP100[d.k][sex], pb, '');
    if (sex && typeof band === 'number' && SCHKM_STD[d.k] && SCHKM_STD[d.k][sex]) rows += gapRow('渣打香港馬拉松 2027 挑戰組（' + d.zh + '）', d.zh, SCHKM_STD[d.k][sex][band], pb, '/race/schkm-2027');
  });
  if (rows) {
    h += '<div class="mine-gt">按你的 PB 對照</div>' + rows
      + '<p class="p-note" style="margin-top:8px">門檻來源與「差多少」計數機一樣：百傑門檻（hktop100.run 整理）、渣馬挑戰組（《渣打香港馬拉松 2027 條款及細則》，按你的年齡組別）。</p>';
  } else if (Object.keys(pbs).length) {
    h += '<p style="font-size:14px">讀到你的 PB，但還需要性別（與渣馬挑戰組的年齡組別）才能對照 — 在下面補上。</p>';
  } else {
    h += '<p style="font-size:14px">未有可對照的 PB — 在下面輸入你的最佳時間，即可對照百傑門檻與渣馬挑戰組達標線。還沒有 PB？去<a href="/match" style="color:var(--accent);font-weight:700">幫我選</a>填寫你的水平。</p>';
  }
  // Entry form (structured PBs) — always available to add/correct.
  function tInputs(k) {
    var v = (p.pb && p.pb[k]) || pbs[k] || 0;
    var hh = Math.floor(v / 3600), mm = Math.floor((v % 3600) / 60), ss = v % 60;
    return '<div class="timerow"><input id="pbg-' + k + '-h" type="number" min="0" max="99" placeholder="時" value="' + (v ? hh : '') + '"><input id="pbg-' + k + '-m" type="number" min="0" max="59" placeholder="分" value="' + (v ? mm : '') + '"><input id="pbg-' + k + '-s" type="number" min="0" max="59" placeholder="秒" value="' + (v ? ss : '') + '"></div>';
  }
  var ageOpts = ['34 歲或以下', '35–39 歲', '40–44 歲', '45–49 歲', '50–54 歲', '55–59 歲', '60–64 歲', '65–69 歲', '70 歲或以上'].map(function (t, i) {
    return '<option value="' + i + '"' + (band === i ? ' selected' : '') + '>' + t + '</option>';
  }).join('');
  h += '<div class="fgrid" style="margin-top:14px">'
    + '<div class="fitem"><label>組別</label><select id="pbg-sex"><option value="">選組別</option><option value="male"' + (sex === 'male' ? ' selected' : '') + '>男子</option><option value="female"' + (sex === 'female' ? ' selected' : '') + '>女子</option></select></div>'
    + '<div class="fitem"><label>年齡組別（比賽日歲數，渣馬挑戰組用）</label><select id="pbg-age">' + ageOpts + '</select></div></div>'
    + '<div class="fgrid" style="margin-top:10px">'
    + PB_DISTS.map(function (d) { return '<div class="fitem"><label>' + d.zh + ' PB（時／分／秒）</label>' + tInputs(d.k) + '</div>'; }).join('')
    + '</div>'
    + '<div style="margin-top:12px"><button type="button" class="btn btn-red" id="pbg-save">儲存並對照</button></div>'
    + '<div class="answer" id="pbg-out" style="display:none"></div>';
  host.innerHTML = h;
  var btn = document.getElementById('pbg-save');
  if (btn) btn.addEventListener('click', function () {
    var cur = loadProfile() || {};
    function rd(k) {
      var hh = parseInt(document.getElementById('pbg-' + k + '-h').value || '0', 10) || 0;
      var mm = parseInt(document.getElementById('pbg-' + k + '-m').value || '0', 10) || 0;
      var ss = parseInt(document.getElementById('pbg-' + k + '-s').value || '0', 10) || 0;
      return hh * 3600 + mm * 60 + ss;
    }
    var npb = { sex: document.getElementById('pbg-sex').value, ageBand: parseInt(document.getElementById('pbg-age').value || '0', 10) };
    if (cur.pb && cur.pb['5k'] > 0) npb['5k'] = cur.pb['5k']; // 5K PB is kept on the account Profile page; never drop it here
    PB_DISTS.forEach(function (d) { var v = rd(d.k); if (v > 0) npb[d.k] = v; });
    cur.pb = npb;
    if (npb.sex && !cur.gender) cur.gender = npb.sex;
    saveProfile(cur);
    renderPbGap();
  });
}

/* ---------- personal profile (browser storage + optional sync) ----
   The profile lives in this browser's localStorage and is only sent
   per-query to /api/match, same as the plain match form always did.
   Signed-in members additionally sync it to their account (see the
   member section below); guests are unaffected. */
var PROFILE_KEY = 'allez-profile';
var profileStarted = false;
var P_EXP = 'pb';
var P_COACH = '';
var LAST_MATCH_SHARE = null;
function loadProfile() {
  try { var p = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null'); return (p && typeof p === 'object') ? p : null; } catch (e) { return null; }
}
function saveProfile(p) { try { if (p && typeof p === 'object') p.updatedAt = Date.now(); localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (e) {} pushProfileToServer(); }
function wipeProfile() { try { localStorage.removeItem(PROFILE_KEY); } catch (e) {} if (MEMBER) memberFetch('/api/auth/profile', { profile: null }).catch(function () {}); }
/* ---------- member accounts (optional sync layer) ----------
   An account only ADDS sync: when signed in, the list and profile also
   save to the account, so they follow the member across devices. On
   sign-in the device copy and the account copy are merged (list: union,
   newest entry wins per race; profile: the later updatedAt wins) and the
   merged result is written back both ways — nothing is lost either side.
   Signed out, everything below is inert and the site behaves exactly as
   before: localStorage only. */
var MEMBER = null;
var memberListTimer = null, memberProfileTimer = null;
function memberFetch(path, body) {
  var opt = { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json' } };
  if (body) opt.body = JSON.stringify(body);
  return fetch(path, opt).then(function (r) { return r.json(); });
}
function pushListToServer() {
  if (!MEMBER) return;
  if (memberListTimer) clearTimeout(memberListTimer);
  memberListTimer = setTimeout(function () {
    memberFetch('/api/auth/list', { list: loadList() }).catch(function () {});
  }, 600);
}
function pushProfileToServer() {
  if (!MEMBER) return;
  if (memberProfileTimer) clearTimeout(memberProfileTimer);
  memberProfileTimer = setTimeout(function () {
    memberFetch('/api/auth/profile', { profile: loadProfile() }).catch(function () {});
  }, 600);
}
function mergeServerState(d) {
  if (!d) return;
  var local = loadList();
  var remote = (d.list && typeof d.list === 'object') ? d.list : {};
  var merged = {};
  Object.keys(remote).forEach(function (k) { merged[k] = remote[k]; });
  Object.keys(local).forEach(function (k) {
    if (!merged[k] || (local[k].ts || 0) >= (merged[k].ts || 0)) merged[k] = local[k];
  });
  saveList(merged);
  var lp = loadProfile();
  var rp = (d.profile && typeof d.profile === 'object') ? d.profile : null;
  if (rp && (!lp || (rp.updatedAt || 0) >= (lp.updatedAt || 0))) {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(rp)); } catch (e) {}
  }
  memberFetch('/api/auth/list', { list: merged }).catch(function () {});
  var fp = loadProfile();
  if (fp) memberFetch('/api/auth/profile', { profile: fp }).catch(function () {});
}
function renderAcctBar() {
  var el = document.getElementById('sb-acct');
  if (!el) return;
  if (MEMBER) el.innerHTML = '<a href="/account">' + esc(MEMBER.name || MEMBER.email) + '</a>';
  else el.innerHTML = '<a href="/account">' + (EN ? 'Log in' : '登入') + '</a>';
}
function acctMsg(id, txt) {
  var o = document.getElementById(id);
  if (!o) return;
  o.style.display = 'block';
  o.textContent = txt;
}
function renderAccountPage() {
  var out = document.getElementById('acct-out'), inn = document.getElementById('acct-in');
  if (!out || !inn) return;
  if (MEMBER) {
    out.style.display = 'none';
    inn.style.display = '';
    var who = document.getElementById('acct-who');
    if (who) who.textContent = MEMBER.email;
    var nm = document.getElementById('acct-name');
    if (nm && document.activeElement !== nm) nm.value = MEMBER.name || '';
    fillAcctProfile();
  } else {
    out.style.display = '';
    inn.style.display = 'none';
  }
}
function setMember(d) {
  MEMBER = (d && d.user) ? d.user : null;
  renderAcctBar();
  renderAccountPage();
}
/* ---------- member Profile section on /account ----------
   Eight optional fields, one shared profile object: gender, birth year
   (age + the calculator's age band are derived from it with the SAME
   pbAgeBandFromAge the /my panel uses), PBs (the same p.pb the /my
   panel reads and writes — plus 5K, which only lives here), running
   years, preferred distances, interested regions, and the email-
   reminder opt-in (a preference only; sending is not live yet).
   Saving goes through saveProfile, so a signed-in member's copy syncs
   to the account exactly like every other profile save. */
var PF_PB_DISTS = ['5k', '10k', 'half', 'marathon'];
function pfSetChips(group, vals) {
  document.querySelectorAll('.pf-chip[data-g="' + group + '"]').forEach(function (c) {
    c.classList.toggle('on', (vals || []).indexOf(c.getAttribute('data-v')) >= 0);
  });
}
function pfChipValues(group) {
  var out = [];
  document.querySelectorAll('.pf-chip[data-g="' + group + '"].on').forEach(function (c) { out.push(c.getAttribute('data-v')); });
  return out;
}
function pfFilledCount(p) {
  var n = 0;
  if (MEMBER && MEMBER.name) n++;
  if (p.gender || (p.pb && p.pb.sex)) n++;
  if (p.birthYear) n++;
  if (p.pb && PF_PB_DISTS.some(function (d) { return p.pb[d] > 0; })) n++;
  if (p.runYears) n++;
  if (p.distPrefs && p.distPrefs.length) n++;
  if (p.regions && p.regions.length) n++;
  if (typeof p.emailReminders === 'boolean') n++;
  return n;
}
function renderPfHint() {
  var el = document.getElementById('pf-hint');
  if (!el || !MEMBER) return;
  var missing = 8 - pfFilledCount(loadProfile() || {});
  el.textContent = missing > 0
    ? (EN ? 'Your profile has ' + missing + ' of 8 fields still empty — every field is optional.' : '個人檔案 8 項還有 ' + missing + ' 項未填 — 填不填都可以，隨時回來補。')
    : (EN ? 'Profile complete.' : '個人檔案已填齊。');
}
function fillAcctProfile() {
  if (!MEMBER || !document.getElementById('pf-save')) return;
  var p = loadProfile() || {};
  var g = document.getElementById('pf-gender'); if (g) g.value = p.gender || (p.pb && p.pb.sex) || '';
  var by = document.getElementById('pf-birthyear'); if (by) by.value = p.birthYear || '';
  PF_PB_DISTS.forEach(function (d) {
    var v = (p.pb && p.pb[d]) || 0;
    var h = document.getElementById('pf-pb-' + d + '-h'), m = document.getElementById('pf-pb-' + d + '-m'), s = document.getElementById('pf-pb-' + d + '-s');
    if (h) h.value = v ? Math.floor(v / 3600) : '';
    if (m) m.value = v ? Math.floor((v % 3600) / 60) : '';
    if (s) s.value = v ? (v % 60) : '';
  });
  var brg = loadCalcBridge();
  if (brg) {
    var brgApplied = false;
    PF_PB_DISTS.forEach(function (d) {
      var v = brg.pb[d] || 0;
      if (v > 0) {
        var bh = document.getElementById('pf-pb-' + d + '-h'), bm2 = document.getElementById('pf-pb-' + d + '-m'), bs = document.getElementById('pf-pb-' + d + '-s');
        if (bh && bm2 && bs) {
          bh.value = Math.floor(v / 3600); bm2.value = Math.floor((v % 3600) / 60); bs.value = v % 60;
          brgApplied = true;
        }
      }
    });
    if (brgApplied) {
      PF_FROM_CALC = true;
      var fc = document.getElementById('pf-from-calc');
      if (fc) { fc.style.display = 'block'; fc.textContent = EN ? 'The times below were carried over from the calculator — check them, then save.' : '以下時間由計算機帶入 — 核對後按儲存即可。'; }
    }
  }
  var ry = document.getElementById('pf-runyears'); if (ry) ry.value = p.runYears || '';
  pfSetChips('pf-dists', p.distPrefs || []);
  pfSetChips('pf-regions', p.regions || []);
  var er = document.getElementById('pf-emailrem'); if (er) er.checked = p.emailReminders === true;
  renderPfHint();
}
function saveAcctProfile() {
  var cur = loadProfile() || {};
  var gender = document.getElementById('pf-gender').value;
  if (gender) cur.gender = gender; else delete cur.gender;
  var npb = (cur.pb && typeof cur.pb === 'object') ? Object.assign({}, cur.pb) : {};
  if (gender) npb.sex = gender;
  var byv = parseInt(document.getElementById('pf-birthyear').value || '', 10);
  var yr = hkTodayParts()[0];
  if (byv && byv >= 1900 && byv <= yr) {
    cur.birthYear = byv;
    cur.age = yr - byv;
    var band = pbAgeBandFromAge(cur.age);
    if (typeof band === 'number') npb.ageBand = band;
  } else { delete cur.birthYear; }
  PF_PB_DISTS.forEach(function (d) {
    function rd(part) { return parseInt(document.getElementById('pf-pb-' + d + '-' + part).value || '0', 10) || 0; }
    var t = rd('h') * 3600 + rd('m') * 60 + rd('s');
    if (t > 0) npb[d] = t; else delete npb[d];
  });
  if (Object.keys(npb).length) cur.pb = npb; else delete cur.pb;
  var ry = document.getElementById('pf-runyears').value;
  if (ry) cur.runYears = ry; else delete cur.runYears;
  var dp = pfChipValues('pf-dists'); if (dp.length) cur.distPrefs = dp; else delete cur.distPrefs;
  var rg = pfChipValues('pf-regions'); if (rg.length) cur.regions = rg; else delete cur.regions;
  cur.emailReminders = !!document.getElementById('pf-emailrem').checked;
  var nameEl = document.getElementById('acct-name');
  if (nameEl) {
    var nv = nameEl.value.trim();
    if (MEMBER && nv !== (MEMBER.name || '')) {
      post('/api/auth/name', { name: nv }).then(function (d) { if (d && d.user) { MEMBER = d.user; renderAcctBar(); } }).catch(function () {});
    }
  }
  saveProfile(cur);
  track('profile_completed');
  acctMsg('pf-msg', EN ? 'Saved.' : '已儲存。');
  if (PF_FROM_CALC) {
    clearCalcBridge();
    PF_FROM_CALC = false;
    var pnx = document.getElementById('pf-next');
    if (pnx) { pnx.style.display = 'block'; pnx.innerHTML = '下一步：<a href="/match" style="color:var(--accent);font-weight:700">看你的個人推薦 →</a>'; }
  }
  renderPfHint();
  renderPbGap();
}
/* ---------- Sportiverse running-class page (/running-class) ----------
   The form posts DIRECTLY to Sportiverse's Apps Script backend (the
   same endpoint their own site uses) — ALLEZ stores no copy of any
   submission. source is hard-coded 'ALLEZ'; the website field is the
   honeypot (always empty for real visitors). */
var RC_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzaXvCXYLG-SmbNKgspywFWfnuMxMu3CAMq1BkJbxETU5REjNgi4DDQkchxCNKvM4I-/exec';
function rcVal(id) { var el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; }
function emailOk(em) { if (!em || em.indexOf(' ') >= 0) return false; var ep = em.split('@'); if (ep.length !== 2 || !ep[0] || !ep[1]) return false; var dot = ep[1].lastIndexOf('.'); return dot > 0 && ep[1].length - dot >= 3; }
function wireRunningClass() {
  if (!document.getElementById('rc-form')) return;
  track('view_running_class');
  document.querySelectorAll('.rc-exp-chip').forEach(function (c) {
    c.addEventListener('click', function () { c.classList.toggle('on'); });
  });
  var btn = document.getElementById('rc-submit');
  if (!btn) return;
  btn.onclick = function () {
    var exp = [];
    document.querySelectorAll('.rc-exp-chip.on').forEach(function (c) { exp.push(c.getAttribute('data-v')); });
    var missing = [];
    var email = rcVal('rc-email');
    if (!email) missing.push(EN ? 'email' : '電郵');
    else if (!emailOk(email)) { acctMsg('rc-out', EN ? 'That email format looks wrong — please check it.' : '電郵格式不正確，請再檢查。'); return; }
    if (!rcVal('rc-phone')) missing.push(EN ? 'phone (WhatsApp)' : '聯絡電話（WhatsApp）');
    if (!rcVal('rc-english_name')) missing.push(EN ? 'full name (English)' : '英文全名');
    if (!rcVal('rc-gender')) missing.push(EN ? 'gender' : '性別');
    if (!rcVal('rc-dob')) missing.push(EN ? 'date of birth' : '出生日期');
    if (!rcVal('rc-running_years')) missing.push(EN ? 'running years' : '跑齡');
    if (!rcVal('rc-first_time')) missing.push(EN ? 'first-time question' : '是否首次參與');
    if (!rcVal('rc-past_participation')) missing.push(EN ? 'Sportiverse tour/class history' : '是否曾參與 Sportiverse 旅行團或跑班');
    if (!rcVal('rc-target_race')) missing.push(EN ? 'target overseas race' : '目標海外賽事及項目');
    if (!exp.length) missing.push(EN ? 'races you have done' : '曾參與比賽');
    if (missing.length) {
      acctMsg('rc-out', (EN ? 'Still missing: ' : '尚未填好：') + missing.join(EN ? ', ' : '、'));
      return;
    }
    var payload = {
      formType: 'runningClass',
      email: email,
      phone: rcVal('rc-phone'),
      english_name: rcVal('rc-english_name'),
      nickname: rcVal('rc-nickname'),
      gender: rcVal('rc-gender'),
      dob: rcVal('rc-dob'),
      running_years: rcVal('rc-running_years'),
      first_time: rcVal('rc-first_time'),
      past_participation: rcVal('rc-past_participation'),
      target_race: rcVal('rc-target_race'),
      race_experience: exp.join('、'),
      pb_5k: rcVal('rc-pb_5k'),
      pb_10k: rcVal('rc-pb_10k'),
      pb_half: rcVal('rc-pb_half'),
      pb_full: rcVal('rc-pb_full'),
      goal: rcVal('rc-goal'),
      injury: rcVal('rc-injury'),
      promo_code: rcVal('rc-promo_code'),
      other: rcVal('rc-other'),
      source: 'ALLEZ',
      website: rcVal('rc-website')
    };
    btn.disabled = true;
    var orig = btn.textContent;
    btn.textContent = EN ? 'Submitting…' : '提交中…';
    fetch(RC_ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function () {
      track('submit_running_class');
      var fields = document.getElementById('rc-fields');
      if (fields) fields.style.display = 'none';
      var done = document.getElementById('rc-done');
      if (done) done.style.display = '';
      var o = document.getElementById('rc-out');
      if (o) o.style.display = 'none';
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = orig;
      var o = document.getElementById('rc-out');
      if (o) {
        o.style.display = 'block';
        o.innerHTML = '';
        o.appendChild(document.createTextNode(EN
          ? 'The submission did not go through — please sign up directly via WhatsApp 6796 0300: '
          : '提交不成功 — 請直接用 WhatsApp 6796 0300 報名：'));
        var a = document.createElement('a');
        a.href = 'https://wa.me/85267960300';
        a.target = '_blank'; a.rel = 'noopener';
        a.textContent = 'WhatsApp 6796 0300';
        o.appendChild(a);
      }
    });
  };
}
function afterAuth(d) {
  MEMBER = d.user;
  mergeServerState(d);
  setMember(d);
  renderMine();
  renderPbGap();
  try { refreshProfileUI(); } catch (e) {}
  // Return-to: /account?next=/running-class (and similar) sends a freshly
  // signed-in member back to the page that sent them here.
  try {
    var nx = new URLSearchParams(location.search).get('next');
    if (nx && nx.charAt(0) === '/' && nx.charAt(1) !== '/') { location.href = nx; return; }
  } catch (e) {}
}
function wireAccountPage() {
  var tabLi = document.getElementById('acct-tab-li'), tabRg = document.getElementById('acct-tab-rg');
  var formLi = document.getElementById('acct-form-li'), formRg = document.getElementById('acct-form-rg');
  function acctTab(reg) {
    if (formLi) formLi.style.display = reg ? 'none' : '';
    if (formRg) formRg.style.display = reg ? '' : 'none';
    if (tabLi) tabLi.classList.toggle('on', !reg);
    if (tabRg) tabRg.classList.toggle('on', !!reg);
  }
  if (tabLi) tabLi.onclick = function () { acctTab(false); };
  if (tabRg) tabRg.onclick = function () { acctTab(true); };
  var rb = document.getElementById('rg-btn');
  if (rb) rb.onclick = function () {
    var email = document.getElementById('rg-email').value.trim();
    var pw = document.getElementById('rg-pass').value;
    var name = document.getElementById('rg-name').value.trim();
    if (!email) { acctMsg('rg-out', EN ? 'Enter your email first.' : '請先填電郵。'); return; }
    if (pw.length < 8) { acctMsg('rg-out', EN ? 'Password needs at least 8 characters.' : '密碼最少 8 個字。'); return; }
    var termsEl = document.getElementById('rg-terms');
    if (termsEl && !termsEl.checked) { acctMsg('rg-out', EN ? 'Please agree to the Terms and Privacy Policy first.' : '請先同意使用條款與私隱政策。'); return; }
    rb.disabled = true;
    post('/api/auth/register', { email: email, password: pw, name: name, terms: termsEl ? termsEl.checked : false }).then(function (d) {
      rb.disabled = false;
      if (d.error) { acctMsg('rg-out', d.error); return; }
      afterAuth(d);
    }).catch(function () { rb.disabled = false; acctMsg('rg-out', EN ? 'Connection problem — please try again.' : '連線出了問題，請再試。'); });
  };
  var lb = document.getElementById('li-btn');
  if (lb) lb.onclick = function () {
    var email = document.getElementById('li-email').value.trim();
    var pw = document.getElementById('li-pass').value;
    if (!email || !pw) { acctMsg('li-out', EN ? 'Enter your email and password.' : '請先填寫電郵與密碼。'); return; }
    lb.disabled = true;
    post('/api/auth/login', { email: email, password: pw }).then(function (d) {
      lb.disabled = false;
      if (d.error) { acctMsg('li-out', d.error); return; }
      afterAuth(d);
    }).catch(function () { lb.disabled = false; acctMsg('li-out', EN ? 'Connection problem — please try again.' : '連線出了問題，請再試。'); });
  };
  var lo = document.getElementById('lo-btn');
  if (lo) lo.onclick = function () {
    post('/api/auth/logout', {}).then(function () { setMember(null); }).catch(function () { setMember(null); });
  };
  // Forgot password: reveal the email panel (prefilled from the login
  // form), post to /api/auth/forgot, and always show the same honest
  // confirmation — the server never reveals whether the email exists.
  var fg = document.getElementById('li-forgot');
  var fpPanel = document.getElementById('acct-form-fp');
  if (fg && fpPanel) fg.onclick = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    fpPanel.style.display = fpPanel.style.display === 'none' ? '' : 'none';
    var le = document.getElementById('li-email'), fe = document.getElementById('fp-email');
    if (fe && le && !fe.value) fe.value = le.value;
  };
  var fpb = document.getElementById('fp-btn');
  if (fpb) fpb.onclick = function () {
    var fe = document.getElementById('fp-email');
    var email = fe ? fe.value.trim() : '';
    if (!email) { acctMsg('fp-out', EN ? 'Enter your email first.' : '請先填電郵。'); return; }
    fpb.disabled = true;
    post('/api/auth/forgot', { email: email }).then(function (d) {
      fpb.disabled = false;
      if (d && d.error) { acctMsg('fp-out', d.error); return; }
      acctMsg('fp-out', EN ? 'If that email is registered, a reset link is on its way — please check your inbox.' : '如電郵已登記，重置連結會寄到該電郵，請查收郵箱。');
    }).catch(function () { fpb.disabled = false; acctMsg('fp-out', EN ? 'Connection problem — please try again.' : '連線出了問題，請再試。'); });
  };
  // Reset landing: /account?reset=<token> swaps the login/register
  // forms for the set-new-password form.
  var rsPanel = document.getElementById('acct-form-rs');
  var rsToken = '';
  try { rsToken = new URLSearchParams(location.search).get('reset') || ''; } catch (e) { rsToken = ''; }
  if (rsPanel && rsToken) {
    rsPanel.style.display = '';
    if (formLi) formLi.style.display = 'none';
    if (formRg) formRg.style.display = 'none';
    if (fg) fg.style.display = 'none';
    if (fpPanel) fpPanel.style.display = 'none';
  }
  var rsb = document.getElementById('rs-btn');
  if (rsb) rsb.onclick = function () {
    var rp = document.getElementById('rs-pass');
    var pw = rp ? rp.value : '';
    if (pw.length < 8) { acctMsg('rs-out', EN ? 'Password needs at least 8 characters.' : '密碼最少 8 個字。'); return; }
    rsb.disabled = true;
    post('/api/auth/reset', { token: rsToken, newPassword: pw }).then(function (d) {
      rsb.disabled = false;
      if (d.error) { acctMsg('rs-out', d.error); return; }
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      if (rsPanel) rsPanel.style.display = 'none';
      afterAuth(d);
    }).catch(function () { rsb.disabled = false; acctMsg('rs-out', EN ? 'Connection problem — please try again.' : '連線出了問題，請再試。'); });
  };
  document.querySelectorAll('.pf-chip').forEach(function (c) {
    c.addEventListener('click', function () { c.classList.toggle('on'); });
  });
  var ps = document.getElementById('pf-save');
  if (ps) ps.onclick = saveAcctProfile;
  var rp2 = document.getElementById('rg-pass');
  if (rp2) rp2.addEventListener('keydown', function (e) { if (e.key === 'Enter' && rb) rb.click(); });
  var lp2 = document.getElementById('li-pass');
  if (lp2) lp2.addEventListener('keydown', function (e) { if (e.key === 'Enter' && lb) lb.click(); });
  // profile_started: the first genuine edit of any /account profile field
  // in this page view (focus alone does not count — input/change/click do).
  if (document.getElementById('pf-save')) {
    var pfEls = document.querySelectorAll('#acct-in input, #acct-in select, #acct-in .pf-chip');
    pfEls.forEach(function (el) {
      el.addEventListener('input', markProfileStarted);
      el.addEventListener('change', markProfileStarted);
      el.addEventListener('click', markProfileStarted);
    });
  }
}
function memberBoot() {
  wireAccountPage();
  wireRunningClass();
  memberFetch('/api/auth/me').then(function (d) {
    if (d && d.user) {
      MEMBER = d.user;
      mergeServerState(d);
      renderMine();
      renderPbGap();
      renderRaceDetail();
      try { refreshProfileUI(); } catch (e) {}
    }
    setMember(d);
  }).catch(function () {});
}
memberBoot();

function markProfileStarted() { if (!profileStarted) { profileStarted = true; track('profile_started'); } }
function profileSummary(p) {
  var d = profileDerived(p);
  var bits = [];
  bits.push(p.sport && p.sport !== 'any' ? (SPORT_ZH[p.sport] || p.sport) : '運動不限');
  if (d.expMode === 'new') bits.push(d.goal || '未跑過');
  else if (d.level) bits.push('PB／水平：' + d.level);
  if (p.budget) bits.push('預算：' + p.budget);
  if (d.region && d.region !== 'any') bits.push('地區：' + (REGION_ZH[d.region] || d.region));
  if (p.target) bits.push('目標：' + p.target);
  return '我們記錄了你的資料：' + bits.join(' · ');
}
function profilePayload(p) {
  var d = profileDerived(p);
  return {
    age: d.age,
    gender: d.gender,
    sport: p.sport || 'any',
    region: d.region,
    level: d.expMode === 'new' ? '' : d.level,
    goal: d.goal,
    budget: p.budget || '',
    months: p.months || '',
    target: p.target || ''
  };
}
/* Design build (item 9b): each recommended race gets one reason
   line built from the match engine's own judgements — the stored
   fee against the stated budget, the closing countdown, the entry
   route — never a new claim. The budget parse mirrors the server
   rule at headline level: distance tokens are not money, and the
   figure is the largest plausible amount in the field. */
function matchBudgetNum(p) {
  var s = String((p && p.budget) || '');
  if (!s) return null;
  s = s.replace(/\\d+\\s*(公里|km|k)\\b/gi, ' ').replace(/(半馬|全馬|馬拉松)/g, ' ');
  var m = s.match(/(\\d[\\d,]*(?:\\.\\d+)?)/g);
  if (!m) return null;
  var nums = m.map(function (x) { return parseFloat(x.replace(/,/g, '')); }).filter(function (n) { return n >= 50; });
  if (!nums.length) return null;
  return Math.max.apply(null, nums);
}
function appendMatchReasons(el, p, d) {
  if (!el || !d || !d.races || !d.races.length) return;
  var bn = matchBudgetNum(p);
  var rows = [];
  d.races.filter(function (k) { return RACE_BY_KEY[k]; }).slice(0, 6).forEach(function (k) {
    var r = RACE_BY_KEY[k];
    var bits = [];
    var v = feeHkdOf(r);
    if (bn && v !== null) bits.push(v <= bn
      ? (EN ? 'Within your HK$' + bn.toLocaleString('en-US') + ' budget' : '喺你 HK$' + bn.toLocaleString('en-US') + ' 預算內')
      : (EN ? 'Above the budget you gave' : '高過你填的預算'));
    var dld = r.entryDeadline || (r.entryType === 'ballot' ? r.ballotCloseDate : null);
    var dd2 = dld ? daysTo(dld) : null;
    if (dd2 !== null && dd2 >= 0 && !raceFinished(r)) bits.push(dd2 === 0 ? (EN ? 'Closes today' : '今日截止') : (EN ? 'Closes in ' + dd2 + ' days' : '仲有 ' + dd2 + ' 日截止'));
    if (entryLive(r)) bits.push(EN ? 'Entries open now' : '而家報得');
    if (r.entryType === 'qualifying') bits.push(EN ? 'Qualifying standard applies' : '達標制，要符合資格門檻');
    if (bits.length) rows.push('<div class="match-why"><a href="/race/' + esc(k) + '">' + esc(dispName(r)) + '</a><span>' + bits.join(' · ') + '</span></div>');
  });
  if (rows.length) el.innerHTML += '<div class="match-whys"><div class="match-whys-t">' + (EN ? 'Why these fit' : '點解呢幾場啱你') + '</div>' + rows.join('') + '</div>';
}
function runProfileMatch(p) {
  var el = document.getElementById('p-answer');
  el.style.display = 'block'; el.textContent = '對照中…';
  post('/api/match', profilePayload(p)).then(function (d) { showAnswer(el, d); renderMatchShare(p, d); appendMatchReasons(el, p, d); })
    .catch(function () { el.textContent = '連線出了問題，請再試。'; });
}
function renderMatchShare(p, d) {
  var host = document.getElementById('p-share');
  if (!host) return;
  if (!d || !d.races || !d.races.length) { host.innerHTML = ''; return; }
  LAST_MATCH_SHARE = { p: p, keys: d.races.slice(0, 5) };
  host.innerHTML = '<div style="margin-top:12px"><button class="btn btn-ink" id="p-share-btn">分享我的推介卡</button></div>';
  document.getElementById('p-share-btn').onclick = shareMatchCard;
}
function shareMatchCard() {
  if (!LAST_MATCH_SHARE) return;
  track('share_match');
  var p = LAST_MATCH_SHARE.p;
  var cv = document.createElement('canvas'); cv.width = 1200; cv.height = 630;
  var x = cv.getContext('2d');
  x.fillStyle = '#10130e'; x.fillRect(0, 0, 1200, 630);
  x.fillStyle = '#d92323'; x.fillRect(0, 0, 1200, 10);
  x.fillStyle = '#f5f7f1'; x.font = '900 64px Archivo, sans-serif'; x.fillText('ALLEZ.', 56, 100);
  x.font = '700 34px sans-serif'; x.fillText('幫我選 — 適合我的比賽', 56, 162);
  x.font = '400 25px sans-serif'; x.fillStyle = '#c9cdc2';
  var sum = profileSummary(p).replace('我們記錄了你的資料：', '');
  if (sum.length > 44) sum = sum.slice(0, 44) + '…';
  x.fillText(sum, 56, 206);
  var y = 292;
  LAST_MATCH_SHARE.keys.forEach(function (k) {
    var r = RACE_BY_KEY[k]; if (!r) return;
    x.fillStyle = '#f5f7f1'; x.font = '700 31px sans-serif';
    var nm = (r.nameZh || r.nameEn || ''); if (nm.length > 20) nm = nm.slice(0, 20) + '…';
    x.fillText('• ' + nm, 56, y);
    x.fillStyle = '#c9cdc2'; x.font = '400 25px sans-serif';
    x.fillText((r.startDate ? fmtMDW(r.startDate) : '日期：' + dateTbc(r)) + (r.entryDeadline ? ' · 截止 ' + r.entryDeadline : ''), 640, y);
    y += 56;
  });
  x.fillStyle = '#ff6b64'; x.font = '700 26px Archivo, sans-serif';
  x.fillText('allez.hk/match', 56, 592);
  var done = function (blob) {
    var text = 'ALLEZ 幫我選為我選了這幾場，你也試試：';
    var url = location.origin + '/match';
    if (blob && navigator.canShare) {
      var file = new File([blob], 'allez-match.png', { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) { navigator.share({ files: [file], title: 'ALLEZ 幫我選', text: text }).catch(function () {}); return; }
    }
    if (blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'allez-match.png'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
    else if (navigator.share) { navigator.share({ title: 'ALLEZ', text: text, url: url }).catch(function () {}); }
  };
  if (cv.toBlob) cv.toBlob(done, 'image/png'); else done(null);
}
function setCoachUI() {
  var y = document.getElementById('p-coach-yes'), n = document.getElementById('p-coach-no'), f = document.getElementById('p-coach-fields');
  if (!y || !n || !f) return;
  y.classList.toggle('on', P_COACH === 'yes');
  n.classList.toggle('on', P_COACH === 'no');
  f.style.display = P_COACH === 'yes' ? 'block' : 'none';
}
function setExpMode(mode) {
  P_EXP = mode;
  document.getElementById('p-exp-pb').classList.toggle('on', mode === 'pb');
  document.getElementById('p-exp-new').classList.toggle('on', mode === 'new');
  document.getElementById('p-level').style.display = mode === 'pb' ? '' : 'none';
  document.getElementById('p-goalexp').style.display = mode === 'new' ? '' : 'none';
}
/* The account Profile page and the /match form collect overlapping
   answers in different shapes: the account stores birthYear, a regions
   ARRAY (hong_kong/japan/taiwan/other) and structured pb times, while
   the match form wants age, ONE region and a free-text level. Derive
   the match shape from whichever the profile actually holds, so a
   member who filled the 8 account fields is not treated as a blank
   first-timer here. */
function profileDerived(p) {
  p = p || {};
  var d = {};
  d.age = p.age || '';
  if (!d.age && p.birthYear) { var a = hkTodayParts()[0] - Number(p.birthYear); if (a > 0 && a < 120) d.age = a; }
  d.region = p.region || '';
  if (!d.region && p.regions && p.regions.length) {
    var m = { hong_kong: 'hong_kong', japan: 'japan', taiwan: 'taiwan' };
    d.region = m[p.regions[0]] || 'any';
  }
  if (!d.region) d.region = 'any';
  d.gender = p.gender || (p.pb && p.pb.sex) || '';
  d.level = p.level || '';
  if (!d.level && p.pb) {
    var bits = [];
    var names = { '5k': '5K', '10k': '10K', half: '半馬', marathon: '全馬' };
    ['5k', '10k', 'half', 'marathon'].forEach(function (k) { if (p.pb[k] > 0) bits.push(names[k] + ' ' + fmtTime(p.pb[k])); });
    if (bits.length) d.level = bits.join('／');
  }
  d.expMode = (p.expMode === 'new' && !d.level) ? 'new' : (d.level ? 'pb' : (p.expMode || 'pb'));
  // A stored first-timer goal must not survive next to real PBs.
  d.goal = (d.level && p.goal === '想完成我第一場比賽') ? '' : (p.goal || '');
  return d;
}
function fillProfileForm(p) {
  var d = profileDerived(p);
  document.getElementById('p-sport').value = p.sport || 'any';
  document.getElementById('p-budget').value = p.budget || '';
  setExpMode(d.expMode);
  document.getElementById('p-level').value = d.level;
  var ge = document.getElementById('p-goalexp');
  if (d.goal) { for (var i = 0; i < ge.options.length; i++) if (ge.options[i].value === d.goal) ge.selectedIndex = i; }
  document.getElementById('p-region').value = d.region;
  var pa = document.getElementById('p-age'); if (pa) pa.value = d.age;
  var pg = document.getElementById('p-gender'); if (pg) pg.value = d.gender;
  var pm = document.getElementById('p-months'); if (pm) pm.value = p.months || '';
  document.getElementById('p-target').value = p.target || '';
  P_COACH = p.coach || '';
  var ca = document.getElementById('p-coach-area'); if (ca) ca.value = p.coachArea || '';
  var cg = document.getElementById('p-coach-goal'); if (cg) cg.value = p.coachGoal || '';
  setCoachUI();
}
function prefillMatchForm(p) {
  // The standalone match form was consolidated into the profile form;
  // this stays as a guarded no-op for any page still carrying m-* fields.
  var d = profileDerived(p);
  var set = function (id, v) { var el = document.getElementById(id); if (el && v) el.value = v; };
  set('m-age', d.age); set('m-gender', d.gender); set('m-sport', p.sport); set('m-region', d.region);
  set('m-level', d.level); set('m-goal', d.goal); set('m-budget', p.budget); set('m-months', p.months);
}
function refreshProfileUI() {
  var p = loadProfile();
  var has = !!(p && (p.sport || p.level || p.goal || p.budget || (p.pb && PF_PB_DISTS.some(function (dk) { return p.pb[dk] > 0; })) || p.birthYear || (p.regions && p.regions.length)));
  document.getElementById('p-view').style.display = has ? 'block' : 'none';
  document.getElementById('p-form-wrap').style.display = has ? 'none' : 'block';
  if (has) document.getElementById('p-summary').textContent = profileSummary(p);
}
function showAnswer(el, data) {
  el.style.display = 'block';
  if (data && data.answer) {
    var h = fmtAnswer(data.answer);
    // G23: races the answer is grounded in become tappable chips, so
    // the visitor can act on a named race without searching for it.
    if (data.races && data.races.length) {
      var chips = data.races.filter(function (k) { return RACE_BY_KEY[k]; }).slice(0, 6).map(function (k) {
        var r = RACE_BY_KEY[k];
        // Wave 14: every chip carries its phase label — a closed or
        // finished race cited as a related suggestion must read as
        // one, never as an open recommendation.
        return '<a class="chip" href="/race/' + esc(k) + '" style="text-decoration:none">' + esc(dispName(r)) + (r.startDate ? ' · ' + fmtMDW(r.startDate) : '') + ' · ' + esc(phaseLabelTxt(r)) + '</a>'
          + (hasLivePackage(r) ? ' ' + pkgBadge(r) : '');
      }).join('');
      if (chips) h += '<div class="chips" style="margin-top:10px">' + chips + '</div>';
      // Insurance build (2026-12-20): when the answer recommends a
      // ballot race, its Plan B block rides under the answer — the
      // first ballot race in the returned order only, so the answer
      // stays readable. Same deterministic selection as the detail
      // page (planBFor); no qualifying alternative → nothing added.
      for (var bi = 0; bi < data.races.length; bi++) {
        var br = RACE_BY_KEY[data.races[bi]];
        if (br && br.entryType === 'ballot') { h += planBHtml(br); break; }
      }
    }
    h += aiDisclaimerHtml();
    el.innerHTML = h;
  } else {
    el.innerHTML = '出了問題：' + esc((data && data.error) || '未知錯誤');
  }
}
/* Visible pending state for the AI tools: an animated "checking"
   line, a slower-progress note after 15 seconds, and an honest
   give-up message at 40 seconds — a slow answer must never look
   like a dead page. Returns a handle whose stop() ends the cycle. */
function aiPending(el) {
  var t0 = Date.now(), dead = false;
  function paint() {
    if (dead) return;
    var s = Math.floor((Date.now() - t0) / 1000);
    var dots = ['…', '……', '………'][Math.floor(s / 2) % 3];
    el.style.display = 'block';
    el.textContent = s >= 15
      ? (EN ? 'Still working — this lookup is taking longer than usual' + dots : '仍在處理 — 今次查閱需時較長' + dots)
      : (EN ? 'Checking the race data' + dots : '正在查閱賽事資料' + dots);
  }
  paint();
  var iv = setInterval(paint, 600);
  return { stop: function () { dead = true; clearInterval(iv); } };
}
function aiTimeoutMsg() { return EN ? 'This lookup took too long and did not finish — please try again.' : '今次查詢需時太久，未能完成 — 請再試一次。'; }
function wireAiButton(btnId, ansId, build) {
  var btn0 = document.getElementById(btnId);
  if (!btn0) return;
  btn0.addEventListener('click', function () {
    var el = document.getElementById(ansId);
    var payload = build();
    if (payload === null) return;
    var pend = aiPending(el);
    this.disabled = true; var btn = this; var settled = false;
    var to = setTimeout(function () {
      if (settled) return; settled = true; pend.stop();
      el.style.display = 'block'; el.textContent = aiTimeoutMsg(); btn.disabled = false;
    }, 40000);
    post(payload.path, payload.body).then(function (d) {
      if (settled) return; settled = true; clearTimeout(to); pend.stop();
      showAnswer(el, d); btn.disabled = false;
    }).catch(function () {
      if (settled) return; settled = true; clearTimeout(to); pend.stop();
      el.textContent = EN ? 'Something went wrong with the connection — please try again.' : '連線出了問題，請再試。'; btn.disabled = false;
    });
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

/* Cross-tab list sync (wave 4): when the saved list changes in
   another tab, this tab refreshes its list views and card states
   without a manual reload. */
var XTAB_BOUND = false;
function bindCrossTab() {
  if (XTAB_BOUND) return;
  XTAB_BOUND = true;
  window.addEventListener('storage', function (e) {
    if (!e.key || e.key !== LIST_KEY) return;
    if (document.getElementById('mine-body')) renderMine();
    if (document.getElementById('hub-mine')) renderStrip();
    if (document.getElementById('grid')) render();
  });
}
function init(data) {
  bindCrossTab();
  DATA_CHECKED = data.sourceLastCheckedAt ? String(data.sourceLastCheckedAt).slice(0, 10) : '';
  RACES = (data.races || []).slice().sort(function (a, b) { var fa = raceFinished(a) ? 1 : 0, fb = raceFinished(b) ? 1 : 0; if (fa !== fb) return fa - fb; return String(a.startDate || '9999').localeCompare(String(b.startDate || '9999')); });
  RACES.forEach(function (r) { r._dist = distBuckets(r); r._method = entryMethodKind(r); RACE_BY_KEY[r.sourceKey] = r; });
  var regs = {}, cats = {}, sps = {};
  RACES.forEach(function (r) {
    regs[r.region] = 1;
    sps[r.sport] = 1;
    if (r.sport === 'running' && r.raceType !== 'trail') cats.road = 1;
    if (r.sport === 'athletics') cats.athletics = 1;
    if (r.raceType === 'trail') cats.trail = 1;
    if (r.sport === 'triathlon') cats.triathlon = 1;
  });
  // The hero carries no catalogue counts: breadth numbers are not the
  // promise — checked entry and deadline facts are (pages.js hero line
  // is qualitative on purpose).
  if (document.getElementById('toolbar')) {
  var searchEl = document.getElementById('f-search');
  if (searchEl) {
    var searchTimer = null;
    searchEl.addEventListener('input', function () {
      var v = this.value;
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(function () { F.q = v.trim(); applyFilter(false); }, 180);
    });
  }
  var qchips = document.querySelectorAll('[data-quick]');
  for (var qi = 0; qi < qchips.length; qi++) qchips[qi].onclick = function () {
    var q = this.getAttribute('data-quick');
    if (q === 'trail') { var ft = document.getElementById('f-type'); if (ft) { ft.value = 'trail'; F.type = 'trail'; applyFilter(true); } return; }
    // relay is a real filter now (races whose listed events include a
    // relay), not text typed into the search box
    if (q === 'relay') { F.relay = !F.relay; this.classList.toggle('on', F.relay); applyFilter(true); return; }
  };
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
  // sort: one select in the toolbar row (wave 7 — the duplicate chip
  // row inside the panel is gone; this select is the only control)
  var sortSel = document.getElementById('tb-sortsel');
  if (sortSel) sortSel.addEventListener('change', function () { F.sort = this.value; render(true); });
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
  // budget chips (single-select; wave D) — the cap is a HK$ ceiling
  // on the derived entry fee (see matchRace).
  var bchips = document.querySelectorAll('#chips-budget .chip');
  for (var bi2 = 0; bi2 < bchips.length; bi2++) bchips[bi2].onclick = function () {
    for (var bj = 0; bj < bchips.length; bj++) bchips[bj].classList.remove('on');
    this.classList.add('on');
    F.budget = parseInt(this.getAttribute('data-budget') || '0', 10) || 0;
    applyFilter(true);
  };
  // entry-status chips (single-select)
  var schips = document.querySelectorAll('#chips-status .chip');
  for (var si = 0; si < schips.length; si++) schips[si].onclick = function () {
    for (var sj = 0; sj < schips.length; sj++) schips[sj].classList.remove('on');
    this.classList.add('on');
    F.status = this.getAttribute('data-status');
    applyFilter(true);
  };
  // hide-past toggle (default on): hides races whose day has passed
  document.getElementById('tg-hideclosed').addEventListener('click', function () {
    F.hidePast = !F.hidePast;
    this.classList.toggle('on', F.hidePast);
    applyFilter(true);
  });
  }
  // selects
  function fillSelect(id, map, keys, anyLabel) {
    var sel = document.getElementById(id);
    if (!sel) return;
    keys.forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = map[k] || k; sel.appendChild(o); });
  }
  var regKeys = Object.keys(regs).sort(function (a, b) { if (a === 'hong_kong') return -1; if (b === 'hong_kong') return 1; return (REGION_ZH[a] || a).localeCompare(REGION_ZH[b] || b); });
  fillSelect('f-region', REGION_ZH, regKeys);
  fillSelect('m-region', REGION_ZH, regKeys);
  fillSelect('p-region', REGION_ZH, regKeys);
  var sportKeys = SPORT_ORDER.filter(function (s) { return sps[s]; });
  fillSelect('m-sport', SPORT_ZH, sportKeys);
  fillSelect('p-sport', SPORT_ZH, sportKeys);
  // The match/profile selects also offer 越野 (trail) — a catalogue
  // category of its own (sport 'running' with raceType 'trail', the
  // same split the calendar uses) — so the four public categories
  // 路跑・田徑・越野・三鐵 are selectable here too.
  if (cats.trail) {
    ['m-sport', 'p-sport'].forEach(function (id) {
      var sel = document.getElementById(id);
      if (!sel) return;
      var o = document.createElement('option');
      o.value = 'trail'; o.textContent = SPORT_ZH.trail;
      var runOpt = null;
      for (var oi = 0; oi < sel.options.length; oi++) if (sel.options[oi].value === 'running') runOpt = sel.options[oi];
      if (runOpt && runOpt.nextSibling) sel.insertBefore(o, runOpt.nextSibling); else sel.appendChild(o);
    });
  }
  // month select: distinct year-months from data
  var months = {};
  RACES.forEach(function (r) { if (r.startDate) months[r.startDate.slice(0, 7)] = 1; });
  var msel = document.getElementById('f-month');
  if (msel) Object.keys(months).sort().forEach(function (ym) {
    var p = ym.split('-'); var o = document.createElement('option');
    o.value = ym; o.textContent = p[0] + '年' + Number(p[1]) + '月'; msel.appendChild(o);
  });
  if (document.getElementById('toolbar')) {
  document.getElementById('f-region').addEventListener('change', function () { F.region = this.value; applyFilter(true); });
  document.getElementById('f-type').addEventListener('change', function () { F.type = this.value; applyFilter(true); });
  document.getElementById('f-month').addEventListener('change', function () { F.month = this.value; applyFilter(true); });
  document.getElementById('f-method').addEventListener('change', function () { F.method = this.value; applyFilter(true); });
  // filter collapse toggle: slim sticky bar stays reachable; the panel
  // keeps whatever state the visitor left it in (restored per session).
  document.getElementById('tb-toggle').addEventListener('click', function () {
    setToolbarOpen(!document.getElementById('toolbar').classList.contains('open'));
  });
  var mfBtn = document.getElementById('more-filters-btn');
  if (mfBtn) mfBtn.addEventListener('click', function () {
    var mf = document.getElementById('more-filters');
    var open = mf && mf.style.display !== 'none';
    if (mf) mf.style.display = open ? 'none' : 'block';
    mfBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
    mfBtn.textContent = (EN ? 'More filters ' : '更多篩選 ') + (open ? '▾' : '▴');
  });
  try { if (sessionStorage.getItem('allez-tb-open') === '1') setToolbarOpen(true); } catch (e) {}
  // remember list depth + scroll so coming back from a race restores both
  var posTicking = false;
  window.addEventListener('scroll', function () {
    if (posTicking) return;
    posTicking = true;
    requestAnimationFrame(function () { posTicking = false; saveRacesPos(false); });
  }, { passive: true });
  // list view toggle (card / compact), persisted across visits
  var savedView = 'card';
  try { savedView = localStorage.getItem('allez-view') || 'card'; } catch (e) {}
  setView(savedView === 'compact' ? 'compact' : 'card');
  document.getElementById('view-card').addEventListener('click', function () { track('view_compact_toggle'); setView('card'); });
  document.getElementById('view-compact').addEventListener('click', function () { track('view_compact_toggle'); setView('compact'); });
  document.getElementById('tb-clear').addEventListener('click', function () {
    F = { sport: '', leisure: false, region: '', type: '', month: '', dist: {}, status: '', hidePast: true, method: '', q: '', relay: false, sort: 'deadline', budget: 0 };
    var ssel = document.getElementById('tb-sortsel'); if (ssel) ssel.value = 'deadline';
    var rq = document.querySelector('[data-quick="relay"]'); if (rq) rq.classList.remove('on');
    var se = document.getElementById('f-search'); if (se) se.value = '';
    setModeUI('curated');
    document.getElementById('f-region').value = '';
    document.getElementById('f-type').value = '';
    document.getElementById('f-month').value = '';
    document.getElementById('f-method').value = '';
    document.getElementById('tg-leisure').classList.remove('on');
    document.getElementById('tg-hideclosed').classList.add('on');
    var dcs = document.querySelectorAll('#chips-dist .chip');
    for (var dci = 0; dci < dcs.length; dci++) dcs[dci].classList.remove('on');
    var bcs2 = document.querySelectorAll('#chips-budget .chip');
    for (var bci = 0; bci < bcs2.length; bci++) bcs2[bci].classList.toggle('on', bcs2[bci].getAttribute('data-budget') === '');
    var scs = document.querySelectorAll('#chips-status .chip');
    for (var sci = 0; sci < scs.length; sci++) scs[sci].classList.toggle('on', scs[sci].getAttribute('data-status') === '');
    var cs = document.querySelectorAll('#chips .chip');
    for (var i = 0; i < cs.length; i++) cs[i].classList.toggle('on', cs[i].getAttribute('data-sport') === '');
    applyFilter(true);
  });
  document.getElementById('more-btn').addEventListener('click', function () { shown = Math.min(filtered().length, shown + PAGE); render(false, true); });
  // cd-all lives in the hub hero, not the toolbar; wired separately below.
  // curated / full-catalogue mode toggle
  document.getElementById('mode-curated').addEventListener('click', function () { setModeUI('curated'); render(true); });
  document.getElementById('mode-all').addEventListener('click', function () { setModeUI('all'); render(true); });
  }
  var cdAll = document.getElementById('cd-all');
  if (cdAll) cdAll.addEventListener('click', function () { location.href = '/races'; });
  // hero doors: count which door visitors take (aggregate counts only)
  var doorEls = document.querySelectorAll('[data-door]');
  for (var dr = 0; dr < doorEls.length; dr++) doorEls[dr].addEventListener('click', function () { track('door_' + this.getAttribute('data-door')); });
  renderFirst();
  renderMine();
  renderPbGap();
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
  // HYROX wiring
  if (document.getElementById('hx-btn')) {
    hxRenderStd();
    document.getElementById('hx-cat').addEventListener('change', hxRenderStd);
    document.getElementById('hx-age').addEventListener('change', hxRenderStd);
    document.getElementById('hx-btn').addEventListener('click', hxGapRun);
    document.getElementById('hx-p-btn').addEventListener('click', hxPredRun);
    document.getElementById('hx-splits-toggle').addEventListener('click', function () {
      var s = document.getElementById('hx-splits-body');
      s.style.display = s.style.display === 'none' ? '' : 'none';
      this.textContent = s.style.display === 'none' ? (EN ? '+ Add split times (optional)' : '＋ 填入分站時間（選填）') : (EN ? '- Hide split times' : '－ 收起分站時間');
    });
    var hxchips = document.querySelectorAll('[data-hxchip]');
    for (var hci = 0; hci < hxchips.length; hci++) (function (b) {
      b.addEventListener('click', function () { hxChipToggle(parseInt(b.getAttribute('data-hxchip'), 10), b); });
    })(hxchips[hci]);
    document.getElementById('hx-p-ergs-toggle').addEventListener('click', function () {
      var s = document.getElementById('hx-p-ergs-body');
      s.style.display = s.style.display === 'none' ? '' : 'none';
      this.textContent = s.style.display === 'none' ? (EN ? '+ Add erg best times (optional)' : '＋ 填入划船機／滑雪機最佳時間（選填）') : (EN ? '- Hide erg best times' : '－ 收起划船機／滑雪機最佳時間');
    });
  }
  // qualifying-gap wiring (rankings page)
  if (document.getElementById('qual-btn')) {
    qualSyncAges();
    document.getElementById('qual-race').addEventListener('change', qualSyncAges);
    document.getElementById('qual-btn').addEventListener('click', qualRun);
  }
  wireCalcPersistence();
  // calculator wiring
  if (document.getElementById('calc-btn')) {
    // on the /schkm hub the calculator's centrepiece is the 挑戰組 standard
    if (document.body.getAttribute('data-page') === 'schkm') {
      var ct0 = document.getElementById('calc-target');
      if (ct0) { ct0.value = 'schkm'; document.getElementById('calc-age-wrap').style.display = ''; var pdw0 = document.getElementById('calc-pbdate-wrap'); if (pdw0) pdw0.style.display = ''; }
    }
    document.getElementById('calc-btn').addEventListener('click', calcRun);
    var cst = document.getElementById('calc-src-toggle');
    if (cst) cst.addEventListener('click', function () {
      var b = document.getElementById('calc-src');
      if (!b) return;
      var show = b.style.display === 'none' || !b.style.display;
      b.style.display = show ? 'block' : 'none';
      this.textContent = this.textContent.replace(show ? '▸' : '▾', show ? '▾' : '▸');
    });
    document.getElementById('calc-target').addEventListener('change', function () {
      document.getElementById('calc-age-wrap').style.display = this.value === 'schkm' ? '' : 'none';
      document.getElementById('calc-custom-wrap').style.display = this.value === 'custom' ? '' : 'none';
      var pdw = document.getElementById('calc-pbdate-wrap');
      if (pdw) pdw.style.display = this.value === 'schkm' ? '' : 'none';
    });
  }
  // predictor wiring
  if (document.getElementById('pred-btn')) {
    document.getElementById('pred-btn').addEventListener('click', predRun);
    document.getElementById('pred-tab-a').addEventListener('click', function () {
      document.getElementById('pred-modea').style.display = '';
      document.getElementById('pred-modeb').style.display = 'none';
      this.classList.add('on'); document.getElementById('pred-tab-b').classList.remove('on');
    });
    document.getElementById('pred-tab-b').addEventListener('click', function () {
      document.getElementById('pred-modeb').style.display = '';
      document.getElementById('pred-modea').style.display = 'none';
      this.classList.add('on'); document.getElementById('pred-tab-a').classList.remove('on');
    });
    document.getElementById('pred-add2').addEventListener('click', function () {
      var s = document.getElementById('pred-second');
      s.style.display = s.style.display === 'none' ? '' : 'none';
      this.textContent = s.style.display === 'none' ? '＋ 增加一項成績（更準）' : '－ 收起第二項成績';
    });
    document.getElementById('pred-w-tpl').addEventListener('change', function () {
      var v = this.value;
      document.getElementById('pred-w-test').style.display = v === 'test' ? '' : 'none';
      document.getElementById('pred-w-interval').style.display = v === 'interval' ? '' : 'none';
      document.getElementById('pred-w-tempo').style.display = v === 'tempo' ? '' : 'none';
    });
    document.getElementById('pred-wx-toggle').addEventListener('click', function () {
      var s = document.getElementById('pred-wx-body');
      s.style.display = s.style.display === 'none' ? '' : 'none';
      this.textContent = s.style.display === 'none' ? '＋ 天氣調整（5 公里或以上）' : '－ 收起天氣調整';
    });
    var wxc = document.querySelectorAll('[data-wxpreset]');
    for (var wi = 0; wi < wxc.length; wi++) wxc[wi].addEventListener('click', function () {
      var p = this.getAttribute('data-wxpreset').split(',');
      predWxPreset(parseFloat(p[0]), parseFloat(p[1]), parseFloat(p[2]));
    });
    var wxInputs = ['pred-wx-t', 'pred-wx-rh', 'pred-wx-w'];
    for (var wj = 0; wj < wxInputs.length; wj++) document.getElementById(wxInputs[wj]).addEventListener('change', function () { predWxRead(); if (PRED_LAST) predRun(); });
    document.getElementById('pred-wx-hk').addEventListener('click', function () {
      var st = document.getElementById('pred-wx-status');
      st.textContent = '正在取得香港天氣…';
      fetch('https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,relative_humidity_2m,wind_speed_10m').then(function (r) { return r.json(); }).then(function (d) {
        if (d && d.current) {
          predWxPreset(Math.round(d.current.temperature_2m * 10) / 10, Math.round(d.current.relative_humidity_2m), Math.round(d.current.wind_speed_10m));
          st.textContent = '已填入香港目前天氣。';
        } else { st.textContent = '未能取得天氣資料，可手動輸入。'; }
      }).catch(function () { st.textContent = '未能取得天氣資料，可手動輸入。'; });
    });
  }
  // outbound official-entry clicks, tracked per race (delegated: covers all renders)
  document.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== document) {
      if (t.getAttribute && t.getAttribute('data-outbound')) {
        var okey = t.getAttribute('data-outbound');
        track('outbound_entry', okey);
        var orace = null;
        for (var oi = 0; oi < RACES.length; oi++) if (RACES[oi].sourceKey === okey) { orace = RACES[oi]; break; }
        var ocard = document.getElementById('card-' + okey);
        if (orace && ocard && orace.entryDeadline && daysTo(orace.entryDeadline) !== null && daysTo(orace.entryDeadline) >= 0 && !reminderDone(okey) && !document.getElementById('remind-' + okey)) {
          var main = ocard.querySelector('.card-main');
          if (main) { main.insertAdjacentHTML('beforeend', reminderBox(okey, 'outbound')); bindReminderButtons(); track('reminder_prompt', okey); }
        }
        break;
      }
      t = t.parentNode;
    }
  });
  // checklist select (the compare tab has its own searchable pickers)
  if (document.getElementById('chk-sel')) {
    document.getElementById('chk-sel').innerHTML = RACES.filter(function (r) { var dd = daysToDate(r.startDate); return dd === null || dd >= 0; }).map(function (r) { return '<option value="' + esc(r.sourceKey) + '">' + esc((r.startDate || '待定') + ' · ' + (r.nameZh || r.nameEn || '')) + '</option>'; }).join('');
  }
  if (document.getElementById('cmp-q-a')) cmpInit();
  // assistant tabs
  var tabs = document.querySelectorAll('.tab');
  for (var t = 0; t < tabs.length; t++) tabs[t].onclick = function () {
    for (var u = 0; u < tabs.length; u++) tabs[u].classList.remove('on');
    this.classList.add('on');
    var name = this.getAttribute('data-tab');
    ['chat', 'compare', 'checklist'].forEach(function (n) {
      var tp = document.getElementById('tab-' + n);
      if (tp) tp.style.display = n === name ? 'block' : 'none';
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
    if (!q) { alert('請先輸入你的問題'); return null; }
    return { path: '/api/chat', body: { question: q } };
  });
  wireAiButton('chk-btn', 'chk-answer', function () {
    return { path: '/api/checklist', body: { key: document.getElementById('chk-sel').value } };
  });
  // personal profile wiring
  if (document.getElementById('profile-panel')) {
  document.getElementById('p-exp-pb').addEventListener('click', function () { markProfileStarted(); setExpMode('pb'); });
  document.getElementById('p-exp-new').addEventListener('click', function () { markProfileStarted(); setExpMode('new'); });
  ['p-sport', 'p-budget', 'p-level', 'p-goalexp', 'p-region', 'p-target', 'p-age', 'p-gender', 'p-months'].forEach(function (id) {
    var el = document.getElementById(id);
    el.addEventListener('focus', markProfileStarted);
    el.addEventListener('input', markProfileStarted);
    el.addEventListener('change', markProfileStarted);
  });
  var cyEl = document.getElementById('p-coach-yes'), cnEl = document.getElementById('p-coach-no');
  if (cyEl) cyEl.addEventListener('click', function () { markProfileStarted(); P_COACH = 'yes'; setCoachUI(); });
  if (cnEl) cnEl.addEventListener('click', function () { markProfileStarted(); P_COACH = 'no'; setCoachUI(); });
  ['p-coach-area', 'p-coach-goal'].forEach(function (id) { var el = document.getElementById(id); if (el) { el.addEventListener('focus', markProfileStarted); el.addEventListener('input', markProfileStarted); } });
  document.getElementById('p-more-toggle').addEventListener('click', function () {
    markProfileStarted();
    var m = document.getElementById('p-more');
    var open = m.style.display !== 'block';
    m.style.display = open ? 'block' : 'none';
    this.textContent = open ? '收起 ▴' : '多填幾項，推介更準（可跳過）▾';
  });
  document.getElementById('p-btn').addEventListener('click', function () {
    var level = document.getElementById('p-level').value.trim();
    if (P_EXP === 'pb' && !level) { alert('請填你的 PB／水平，或選「未跑過／不知道」'); return; }
    var prev = loadProfile() || {};
    var p = {
      sport: document.getElementById('p-sport').value,
      expMode: P_EXP,
      level: P_EXP === 'pb' ? level : '',
      goal: P_EXP === 'new' ? document.getElementById('p-goalexp').value : (prev.goal || ''),
      budget: document.getElementById('p-budget').value.trim(),
      region: document.getElementById('p-region').value,
      target: document.getElementById('p-target').value.trim(),
      age: (document.getElementById('p-age') ? document.getElementById('p-age').value : (prev.age || '')),
      gender: (document.getElementById('p-gender') ? document.getElementById('p-gender').value : (prev.gender || '')),
      months: (document.getElementById('p-months') ? document.getElementById('p-months').value.trim() : (prev.months || '')),
      coach: P_COACH || '',
      coachArea: document.getElementById('p-coach-area') ? document.getElementById('p-coach-area').value.trim() : '',
      coachGoal: document.getElementById('p-coach-goal') ? document.getElementById('p-coach-goal').value.trim() : ''
    };
    saveProfile(p);
    track('profile_completed');
    if (p.coach === 'yes') track('coach_demand');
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
    var pa2 = document.getElementById('p-age'); if (pa2) pa2.value = '';
    var pg2 = document.getElementById('p-gender'); if (pg2) pg2.value = '';
    var pm2 = document.getElementById('p-months'); if (pm2) pm2.value = '';
    P_COACH = '';
    var ca3 = document.getElementById('p-coach-area'); if (ca3) ca3.value = '';
    var cg3 = document.getElementById('p-coach-goal'); if (cg3) cg3.value = '';
    setCoachUI();
    setExpMode('pb');
    var ans = document.getElementById('p-answer');
    ans.style.display = 'none'; ans.innerHTML = '';
    refreshProfileUI();
    alert('已清除你存在這部裝置的全部資料。');
  });
    var existingProfile = loadProfile();
    if (existingProfile) { fillProfileForm(existingProfile); prefillMatchForm(existingProfile); }
    refreshProfileUI();
  }
  renderCountdown();
  renderOpenings();
  renderKeyRaces();
  renderHubPkg();
  var fgo = document.getElementById('finder-go');
  if (fgo) fgo.addEventListener('click', function () {
    var fm = document.getElementById('finder-month'), fg = document.getElementById('finder-region'), fd = document.getElementById('finder-dist');
    var qs = [];
    if (fm && fm.value) qs.push('month=' + encodeURIComponent(fm.value));
    if (fg && fg.value) qs.push('region=' + encodeURIComponent(fg.value));
    if (fd && fd.value) qs.push('dist=' + encodeURIComponent(fd.value));
    if (typeof LANG !== 'undefined' && LANG !== 'zh') qs.push('lang=' + encodeURIComponent(LANG));
    location.href = '/races' + (qs.length ? '?' + qs.join('&') : '');
  });
  renderHubPreview();
  renderHubBeginner();
  renderCalendar();
  // home tiles / region entries land on /races with a filter in the query
  // string (?dist= / ?type= / ?region= / ?q=) — apply it to the same
  // filter state the chips and selects drive, before the first render.
  if (document.getElementById('grid')) {
    try {
      var qp = new URLSearchParams(location.search);
      var applied = false;
      var qd = qp.get('dist');
      if (qd) qd.split(',').forEach(function (one) { if (DIST_LABEL[one]) { F.dist[one] = true; applied = true; var dce = document.querySelector('#chips-dist [data-dist="' + one + '"]'); if (dce) dce.classList.add('on'); } });
      var qt = qp.get('type');
      if (qt) { F.type = qt; var fte = document.getElementById('f-type'); if (fte) fte.value = qt; applied = true; }
      var qr = qp.get('region');
      if (qr) { F.region = qr; var fre = document.getElementById('f-region'); if (fre) fre.value = qr; applied = true; }
      var qmn = qp.get('month');
      if (qmn) { F.month = qmn; var fmn = document.getElementById('f-month'); if (fmn) fmn.value = qmn; applied = true; }
      var qq = qp.get('q');
      if (qq) { F.q = qq; var fqe = document.getElementById('f-search'); if (fqe) fqe.value = qq; applied = true; }
      var qsp = qp.get('sport');
      if (qsp) { F.sport = qsp; applied = true; var csp = document.querySelectorAll('#chips .chip'); for (var csi = 0; csi < csp.length; csi++) csp[csi].classList.toggle('on', csp[csi].getAttribute('data-sport') === qsp); }
      var qst = qp.get('status');
      if (qst) { F.status = qst; applied = true; var sst = document.querySelectorAll('#chips-status .chip'); for (var ssi = 0; ssi < sst.length; ssi++) sst[ssi].classList.toggle('on', sst[ssi].getAttribute('data-status') === qst); }
      var qmt = qp.get('method');
      if (qmt) { F.method = qmt; var fme = document.getElementById('f-method'); if (fme) fme.value = qmt; applied = true; }
      var qbg = qp.get('budget');
      if (qbg) { var bgv = parseInt(qbg, 10); if (bgv > 0) { F.budget = bgv; applied = true; var bce = document.querySelectorAll('#chips-budget .chip'); for (var bqi = 0; bqi < bce.length; bqi++) bce[bqi].classList.toggle('on', bce[bqi].getAttribute('data-budget') === String(bgv)); } }
      var qso = qp.get('sort');
      if (qso && ['deadline', 'date', 'fee'].indexOf(qso) >= 0) { F.sort = qso; var ssel2 = document.getElementById('tb-sortsel'); if (ssel2) ssel2.value = qso; }
      if (qp.get('mode') === 'all') applied = true;
      if (applied) {
        setModeUI('all');
        // A deep link (finder, tiles, region chips, "see all") names a
        // specific scope — show everything in it, including closed races,
        // rather than the open-only default view.
        /* finished races stay hidden on deep links too (date rule) */
      }
    } catch (e) {}
  }
  render(true);
  renderRaceDetail();
  // deep link (WhatsApp seed links use /races?cmt=<raceKey>): reviews
  // live on the detail page — route there with the review box opened.
  // On the detail page itself renderRaceDetail handles ?cmt instead.
  try {
    var cmtKey = new URLSearchParams(location.search).get('cmt');
    if (cmtKey && RACE_BY_KEY[cmtKey] && document.body.getAttribute('data-page') !== 'race') {
      location.replace('/race/' + encodeURIComponent(cmtKey) + '?cmt=1');
      return;
    }
  } catch (e) {}
  // /schkm hub: render the race's own card (essentials, detail, guide,
  // actions, source line — the standard card, nothing forked), mount the
  // reminder capture, and move the card's 後感 box into the reviews
  // section, opened, so the reviews are the showcase the hub promises.
  var skCard = document.getElementById('schkm-card');
  if (skCard) {
    var skSlim = RACE_BY_KEY['schkm-2027'];
    if (skSlim) {
      fetchFullRace('schkm-2027').then(function (skRace) {
        if (!skRace) return;
        skCard.innerHTML = card(skRace);
        var skRemind = document.getElementById('schkm-remind');
        if (skRemind) {
          if (reminderDone('schkm-2027')) skRemind.innerHTML = '<p style="font-size:14px">你已經登記了渣馬提醒 — 有下屆報名消息會以電郵通知你。</p>';
          else skRemind.innerHTML = reminderBox('schkm-2027', 'want');
        }
        bindCardButtons();
        var skBox = document.getElementById('cmt-schkm-2027');
        var skSlot = document.getElementById('schkm-cmt-slot');
        if (skBox && skSlot) {
          skSlot.appendChild(skBox);
          skBox.style.display = 'block';
          skBox.setAttribute('data-loaded', '1');
          loadComments('schkm-2027');
        }
      });
    }
  }
  // /hakone hub: the page has no race card, so mount the shared comment
  // box directly into its slot (same YouTube-style system, page key
  // 'hakone-2027', allowlisted server-side).
  var hkSlot = document.getElementById('hakone-cmt-slot');
  if (hkSlot) {
    hkSlot.innerHTML = cmtBoxHtml('hakone-2027');
    var hkBox = document.getElementById('cmt-hakone-2027');
    if (hkBox) {
      hkBox.style.display = 'block';
      hkBox.setAttribute('data-loaded', '1');
    }
    bindCardButtons();
    loadComments('hakone-2027');
  }
}

function bootData(url, full) {
  return fetch(url).then(function (r) { if (!r.ok) throw new Error('boot'); return r.json(); }).then(function (data) {
    if (full) (data.races || []).forEach(function (r) { r._full = 1; });
    return data;
  });
}
bootData('/api/races/slim', false).catch(function () { return bootData('/api/races', true); }).then(init).catch(function () {
  var tc = document.getElementById('tb-count');
  if (tc) tc.textContent = '賽事資料載入失敗，請重新整理頁面。';
  // Every page, not just /races: any section still sitting on its
  // loading placeholder gets the same honest error instead of
  // spinning forever.
  ['grid', 'openings-list', 'def-list', 'first-list', 'cd-list', 'schkm-card', 'mine-body', 'cal-grid', 'hub-key-list'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el && el.innerHTML.indexOf('載入中') >= 0) el.innerHTML = '<div class="empty">賽事資料載入失敗，請重新整理頁面。</div>';
  });
});

/* ---------- per-sport calendar (/calendar) ---------- */
var CAL = { key: '', y: 0, m: 0, matchKeys: {}, matchLoaded: false };
function calMonthValue() { return CAL.y + '-' + ('0' + (CAL.m + 1)).slice(-2); }
function calSyncUrl() { try { var u = new URL(location.href); u.searchParams.set('m', calMonthValue()); history.replaceState(null, '', u.pathname + '?' + u.searchParams.toString() + (u.hash || '')); } catch (e) {} }
function calReadUrl() { try { var mv = new URLSearchParams(location.search).get('m'); if (!mv) return false; var p = mv.split('-'); if (p.length !== 2) return false; var y = Number(p[0]), m = Number(p[1]); if (!y || m < 1 || m > 12) return false; CAL.y = y; CAL.m = m - 1; return true; } catch (e) { return false; } }
var CAL_SPORTS = [
  { k: 'all', label: '全部' },
  { k: 'running', label: '跑步' }, { k: 'athletics', label: '田徑' },
  { k: 'trail', label: '越野' }, { k: 'triathlon', label: '三鐵' }
];
function calSportMatch(r) {
  if (!CAL.key || CAL.key === 'all') return true;
  if (CAL.key === 'trail') return r.raceType === 'trail';
  return r.sport === CAL.key;
}
function calDistLabel(r) {
  if (!r._dist || !r._dist.length) return '';
  return r._dist.map(function (b) { return DIST_LABEL[b] || b; }).join('・');
}
/* R125 (Lau decision 2026-12-21): the calendar grid places every
   dated item on its HONG KONG date. An item whose record carries a
   verified time converts through the same stage-instant machinery
   the phase engine uses (stageInstantMs), and the cell is the Hong
   Kong date of that instant; the day-detail row keeps the
   organiser-local date and time. An item with no computable time
   (date only, or a time with neither a mapped timezone nor a stored
   Hong Kong conversion) keeps its stored local date — no conversion
   is invented. One stored-conversion exception: when the timezone
   label has no mapped zone, stageInstantMs reads the stored Hong
   Kong clock on the LOCAL date; where that stored conversion itself
   marks the Hong Kong time as next-day （翌日）, the Hong Kong date
   is the day after, read from the data. Race days convert only from
   a structured race stage carrying a time (the catalogue's flat
   startTime is prose with no timezone), so a race day otherwise
   keeps startDate. Grid and day detail share these helpers, so a
   marker and its row can never sit on different days. */
function calNextDayStr(d) {
  var t = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) + 86400000);
  return t.getUTCFullYear() + '-' + ('0' + (t.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + t.getUTCDate()).slice(-2);
}
function calKeyHkDate(dateStr, cands) {
  if (!dateStr) return dateStr;
  var d = String(dateStr).slice(0, 10);
  for (var i = 0; i < cands.length; i++) {
    var c = cands[i];
    if (!c || !c[1]) continue;
    var inst = stageInstantMs(c[0] || d, c[1], c[2], c[3], c[4]);
    if (inst === null) continue;
    if (!(STAGE_TZ_ZONES[String(c[2] || '')] || STAGE_TZ_ZONES[String(c[3] || '')]) && c[4] && /翌日/.test(String(c[4]))) return calNextDayStr(d);
    return hkDateOfMs(inst) || d;
  }
  return d;
}
function calStageCand(r, kind, dateStr) {
  var s = stageOf(r, kind);
  if (s && s.time && s.date && String(s.date).slice(0, 10) === String(dateStr).slice(0, 10)) return [s.date, s.time, s.tzLabelZh, s.tzLabelEn, s.timeHkt];
  return null;
}
function calRaceHkDate(r) {
  if (!r.startDate) return r.startDate;
  var c = calStageCand(r, 'race', r.startDate);
  return c ? calKeyHkDate(r.startDate, [c]) : String(r.startDate).slice(0, 10);
}
function calDlHkDate(r) {
  var d = r.entryDeadline;
  if (!d) return d;
  var cands = [[d, r.deadlineTime, r.deadlineTz, r.deadlineTzEn, r.deadlineTimeHkt]];
  var ec = calStageCand(r, 'entry-close', d); if (ec) cands.push(ec);
  if (r.ballotCloseDate && String(r.ballotCloseDate).slice(0, 10) === String(d).slice(0, 10)) {
    cands.push([r.ballotCloseDate, r.ballotCloseTime, r.ballotCloseTz, r.ballotCloseTzEn, r.ballotCloseTimeHkt]);
    var bc = calStageCand(r, 'ballot-close', d); if (bc) cands.push(bc);
  }
  return calKeyHkDate(d, cands);
}
// Bridge Turn 59 (R230): a partial race's deadline chip displays the
// LATEST close (dlChip partial branch), so the calendar must place
// the deadline on that same date — Nagoya sat on 25 Dec in the grid
// while its own row text said "closes 1 Feb". Placement date must
// equal displayed date, system-wide.
function calEffectiveDlHkDate(r) {
  if (entryPhase(r) === 'partial') {
    var latE = latestCloseDate(r);
    if (latE && r.entryDeadline && String(latE).slice(0, 10) > String(r.entryDeadline).slice(0, 10)) {
      if (Array.isArray(r.entryRoutes)) for (var ei = 0; ei < r.entryRoutes.length; ei++) { var erc = r.entryRoutes[ei]; if (erc && erc.closeDate && String(erc.closeDate).slice(0, 10) === String(latE).slice(0, 10)) return calRouteCloseHkDate(erc); }
      var ecands = [[latE, null, null, null, null]];
      var esc1 = calStageCand(r, 'route-close', latE); if (esc1) ecands.push(esc1);
      var esc2 = calStageCand(r, 'entry-close', latE); if (esc2) ecands.push(esc2);
      return calKeyHkDate(latE, ecands);
    }
  }
  return calDlHkDate(r);
}
function calOpenHkDate(r) {
  var w = entryWindow(r);
  if (!w) return entryOpenDateOf(r);
  return hkDateOfMs(w.open) || entryOpenDateOf(r);
}
function calBallotOpenHkDate(r) {
  if (!r.ballotOpenDate) return r.ballotOpenDate;
  var cands = [[r.ballotOpenDate, r.ballotOpenTime, r.ballotOpenTz, r.ballotOpenTzEn, r.ballotOpenTimeHkt]];
  var s = calStageCand(r, 'ballot-open', r.ballotOpenDate); if (s) cands.push(s);
  return calKeyHkDate(r.ballotOpenDate, cands);
}
function calEntryOpenHkDate(r) {
  if (!r.entryOpenDate) return r.entryOpenDate;
  var cands = [[r.entryOpenDate, r.openTime, r.openTz, r.openTzEn, r.openTimeHkt]];
  var s = calStageCand(r, 'entry-open', r.entryOpenDate); if (s) cands.push(s);
  return calKeyHkDate(r.entryOpenDate, cands);
}
function calResultHkDate(r) {
  if (!r.ballotResultDate) return r.ballotResultDate;
  var cands = [[r.ballotResultDate, r.ballotResultTime, r.ballotResultTz, r.ballotResultTzEn, r.ballotResultTimeHkt]];
  var s = calStageCand(r, 'ballot-result', r.ballotResultDate); if (s) cands.push(s);
  return calKeyHkDate(r.ballotResultDate, cands);
}
function calRouteCloseHkDate(rc) {
  return calKeyHkDate(rc.closeDate, [[rc.closeDate, rc.closeTime, rc.closeTz, rc.closeTzEn, rc.closeTimeHkt]]);
}
function renderCalendar() {
  var grid = document.getElementById('cal-grid');
  if (!grid) return;
  var dayBox = document.getElementById('cal-day');
  if (dayBox) dayBox.innerHTML = '';
  if (!CAL.key) {
    var prof = loadProfile();
    // Default view: ALL sports. The calendar used to preselect the
    // profile's sport (or running), which silently hid athletics and
    // the other sports until the visitor found the switcher — the
    // 全部 chip now leads the switcher and starts selected.
    CAL.key = 'all';
    if (!calReadUrl()) { var hp0 = hkTodayParts(); CAL.y = hp0[0]; CAL.m = hp0[1] - 1; }
    calSyncUrl();
    var sw = document.getElementById('cal-sports');
    sw.innerHTML = CAL_SPORTS.map(function (sp) { return '<button type="button" class="chip' + (sp.k === CAL.key ? ' on' : '') + '" data-calsport="' + sp.k + '">' + sp.label + '</button>'; }).join('');
    var bs = sw.querySelectorAll('[data-calsport]');
    for (var i = 0; i < bs.length; i++) bs[i].onclick = function () { CAL.key = this.getAttribute('data-calsport'); renderCalendar(); };
    document.getElementById('cal-prev').onclick = function () { CAL.m--; if (CAL.m < 0) { CAL.m = 11; CAL.y--; } calSyncUrl(); renderCalendar(); };
    document.getElementById('cal-next').onclick = function () { CAL.m++; if (CAL.m > 11) { CAL.m = 0; CAL.y++; } calSyncUrl(); renderCalendar(); };
    var inv = document.getElementById('cal-invite');
    if (false && prof && (prof.sport || prof.level || prof.goal || prof.budget)) {
      // Opt-in only (2026-12-18): opening the calendar used to POST the
      // visitor's profile to /api/match automatically, with no notice at
      // the moment it happened. Nothing is sent now until the visitor
      // presses the button, and the line beside it says exactly what
      // pressing it does before anything leaves the browser.
      inv.innerHTML = '<button type="button" class="btn btn-ink" id="cal-match-btn" style="padding:7px 14px;font-size:13.5px">' + (EN ? 'Show races that fit me' : '顯示適合我的賽事') + '</button>'
        + '<span style="margin-left:10px">' + (EN ? 'Pressing this sends your profile answers to the matching service, which highlights the races that fit you on this calendar.' : '按下後，你的個人檔案答案會傳送至配對服務，在日曆標示適合你的賽事。') + '</span>';
      document.getElementById('cal-match-btn').onclick = function () {
        track('calendar_match_click');
        this.disabled = true;
        post('/api/match', profilePayload(prof)).then(function (d) {
          if (d && d.races) { d.races.forEach(function (k) { CAL.matchKeys[k] = 1; }); CAL.matchLoaded = true; }
          inv.innerHTML = (EN ? 'Highlighted races are the ones that fit your profile. ' : '按你的個人檔案，高亮的是適合你的賽事。') + '<a href="/match" style="color:var(--accent);font-weight:700">' + (EN ? 'Edit profile →' : '改檔案 →') + '</a>';
          renderCalendar();
        }).catch(function () {
          inv.innerHTML = EN ? 'That did not load — reload the page and try again.' : '載入失敗，請重新整理頁面再試。';
        });
      };
    } else {
      inv.innerHTML = '';
    }
  }
  var swb = document.querySelectorAll('[data-calsport]');
  for (var j = 0; j < swb.length; j++) swb[j].classList.toggle('on', swb[j].getAttribute('data-calsport') === CAL.key);
  document.getElementById('cal-title').textContent = CAL.y + ' 年 ' + (CAL.m + 1) + ' 月';
  var first = new Date(CAL.y, CAL.m, 1);
  var startOffset = (first.getDay() + 6) % 7; // Monday start
  var daysInMonth = new Date(CAL.y, CAL.m + 1, 0).getDate();
  // "Today" is the Hong Kong calendar date, never the viewer's local
  // date: at 01:51 HKT a UTC-clock browser used to highlight the
  // previous day while the home page (HKT-based) already showed the
  // new one (wave 9). One site, one today.
  var hpT = hkTodayParts(); var todayKey = hpT[0] + '-' + ('0' + hpT[1]).slice(-2) + '-' + ('0' + hpT[2]).slice(-2);
  function ds(y, m, d) { return y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + d).slice(-2); }
  var byDay = {}, dlDay = {}, kdDay = {};
  function kdPush(dateStr, type, r) { if (!dateStr) return; var a = kdDay[dateStr] = kdDay[dateStr] || {}; (a[type] = a[type] || []).push(r); }
  RACES.forEach(function (r) {
    if (!calSportMatch(r)) return;
    // R125: every item is placed by its Hong Kong date (helpers
    // above); an item with no computable time keeps its local date.
    if (r.startDate) { var rd = calRaceHkDate(r); (byDay[rd] = byDay[rd] || []).push(r); }
    if (r.entryDeadline && entryPhase(r) !== 'closed' && !entryWindow(r)) { var dd = calEffectiveDlHkDate(r); (dlDay[dd] = dlDay[dd] || []).push(r); }
    if (entryWindow(r)) kdPush(calOpenHkDate(r), 'op', r); else { kdPush(calBallotOpenHkDate(r), 'op', r); kdPush(calEntryOpenHkDate(r), 'op', r); }
    kdPush(calResultHkDate(r), 'rs', r); kdPush(r.ballotPayDeadline, 'py', r);
    // Bridge Turn 12 (R89): an open route's own close date is a key
    // date too (UTMB PTL applications close 22 Dec) — mark it as a
    // deadline day unless the race-level deadline already marks it.
    if (Array.isArray(r.entryRoutes)) for (var rci = 0; rci < r.entryRoutes.length; rci++) { var rc = r.entryRoutes[rci]; if (rc && rc.closeDate && rc.closeDate !== r.entryDeadline && routeStatusOf(rc) === 'open' && calRouteCloseHkDate(rc) !== calEffectiveDlHkDate(r)) kdPush(calRouteCloseHkDate(rc), 'dl', r); }
  });
  var list = loadList();
  var h = '';
  var wd = ['一', '二', '三', '四', '五', '六', '日'];
  for (var w = 0; w < 7; w++) h += '<div class="cal-wd">' + wd[w] + '</div>';
  for (var b = 0; b < startOffset; b++) h += '<div class="cal-cell empty"></div>';
  for (var d = 1; d <= daysInMonth; d++) {
    var key = ds(CAL.y, CAL.m, d);
    var rs = byDay[key] || [];
    var dls = dlDay[key] || [];
    var isToday = key === todayKey;
    var chips = rs.slice(0, 2).map(function (r) {
      var st = list[r.sourceKey] && list[r.sourceKey].st;
      var cls = 'cal-chip' + (st === 'entered' ? ' ent' : (st === 'want' ? ' want' : '')) + (CAL.matchKeys[r.sourceKey] ? ' match' : '');
      var prefix = (CAL.matchKeys[r.sourceKey] ? '★ ' : '') + (st === 'entered' ? '✓ ' : (st === 'want' ? (EN ? 'Want ' : '想 ') : ''));
      return '<span class="' + cls + '">' + prefix + esc(dispName(r)) + '</span>';
    }).join('');
    if (rs.length > 2) chips += '<span class="cal-more">+' + (rs.length - 2) + '</span>';
    var kd = kdDay[key] || {};
    var marks = '';
    // Bridge Turn 68 (R235): race-level deadlines and route-level
    // closes are the same category (red 截止) — the cell used to print
    // them as two separate red counts (e.g. ●4 ●1), which reads as
    // two different categories. One merged red count per cell.
    var dlCount = dls.length + (kd.dl ? kd.dl.length : 0);
    if (dlCount) marks += '<span class="cal-mk"><i class="cal-dot dl"></i>' + dlCount + '</span>';
    if (kd.op) marks += '<span class="cal-mk"><i class="cal-dot op"></i>' + kd.op.length + '</span>';
    if (kd.rs) marks += '<span class="cal-mk"><i class="cal-dot rs"></i>' + kd.rs.length + '</span>';
    if (kd.py) marks += '<span class="cal-mk"><i class="cal-dot py"></i>' + kd.py.length + '</span>';
    if (rs.length) marks += '<span class="cal-mk"><i class="cal-dot rc"></i>' + rs.length + '</span>';
    if (marks) chips += '<span class="cal-marks">' + marks + '</span>';
    h += '<button type="button" class="cal-cell' + (isToday ? ' today' : '') + '" data-calday="' + key + '"><span class="cal-dnum">' + d + '</span>' + chips + '</button>';
  }
  grid.innerHTML = h;
  var cells = grid.querySelectorAll('[data-calday]');
  for (var c = 0; c < cells.length; c++) cells[c].onclick = function () { calShowDay(this.getAttribute('data-calday')); };
}
function calShowDay(key) {
  var box = document.getElementById('cal-day');
  if (!box) return;
  var rs = RACES.filter(function (r) { return calSportMatch(r) && calRaceHkDate(r) === key; });
  var dls = RACES.filter(function (r) { return calSportMatch(r) && r.entryDeadline && calEffectiveDlHkDate(r) === key && entryPhase(r) !== 'closed' && !entryWindow(r) && calRaceHkDate(r) !== key; });
  var kdRows = [];
  // R125: a row whose item moved cells under the Hong Kong-date rule
  // keeps its organiser-local date (and time) in the row text.
  function movedNote(localDate, timeTxt) {
    if (!localDate || String(localDate).slice(0, 10) === key) return '';
    return (EN ? ' · local ' : ' · 當地 ') + fmtMDW(localDate) + (timeTxt || '');
  }
  // Bridge Turn 66 (R233): a key-date row must PRINT its verified time.
  // movedNote only carries the time when the Hong Kong date differs
  // from the local date; on a same-date conversion (Detroit opens
  // 00:00 ET = 13:00 HK the same day) the time text was dropped
  // entirely and the calendar row read as a bare opening date.
  function kdTime(localDate, timeTxt) {
    if (!timeTxt) return '';
    if (localDate && String(localDate).slice(0, 10) !== key) return movedNote(localDate, timeTxt);
    return timeTxt;
  }
  RACES.forEach(function (r) {
    if (!calSportMatch(r)) return;
    if (entryWindow(r)) {
      if (calOpenHkDate(r) === key) kdRows.push({ r: r, t: entryWindowText(r) + movedNote(entryOpenDateOf(r), '') });
    } else if (r.ballotOpenDate && calBallotOpenHkDate(r) === key) {
      // Bridge Turn 45 (R214): a calendar opening row with no verified
      // opening time says so, same as every other surface.
      var boT = ballotOpenTimeTxt(r);
      kdRows.push({ r: r, t: (EN ? 'Entries open' : '開報') + kdTime(r.ballotOpenDate, boT) + (boT ? '' : (EN ? ' (opening time: not yet announced)' : '（開報時刻：官方未公布）')) });
    } else if (r.entryOpenDate && calEntryOpenHkDate(r) === key) {
      var eoT = openTimeTxt(r);
      kdRows.push({ r: r, t: (EN ? 'Entries open' : '開報') + kdTime(r.entryOpenDate, eoT) + (/\\d{1,2}:\\d{2}/.test(eoT) ? '' : (EN ? ' (opening time: not yet announced)' : '（開報時刻：官方未公布）')) });
    }
    if (r.ballotResultDate && calResultHkDate(r) === key) kdRows.push({ r: r, t: (EN ? 'Ballot results announced' : '公布抽籤結果') + kdTime(r.ballotResultDate, ballotResultTimeTxt(r)) });
    if (r.ballotPayDeadline === key) kdRows.push({ r: r, t: EN ? 'Payment deadline' : '繳費期限' });
    if (Array.isArray(r.entryRoutes)) for (var rci2 = 0; rci2 < r.entryRoutes.length; rci2++) { var rc2 = r.entryRoutes[rci2]; if (rc2 && rc2.closeDate && rc2.closeDate !== r.entryDeadline && routeStatusOf(rc2) === 'open' && calRouteCloseHkDate(rc2) === key && !(entryPhase(r) !== 'closed' && !entryWindow(r) && calEffectiveDlHkDate(r) === key)) { var rcD = daysTo(calRouteCloseHkDate(rc2)); var rcChip = ''; if (rcD !== null && rcD >= 0) rcChip = '<span class="dlchip ' + (rcD <= 7 ? 'dl-warn' : (rcD <= 30 ? 'dl-amber' : 'dl-grey')) + '">' + (EN ? 'Closes' : '截止') + (rcD === 0 ? (EN ? ' today' : '：今日') : (EN ? ' · ' + rcD + (rcD === 1 ? ' day' : ' days') + ' left' : '：還有 ' + rcD + ' 日')) + '</span>'; kdRows.push({ r: r, t: (EN ? (rc2.nameEn || rc2.nameZh || 'Route') : (rc2.nameZh || rc2.nameEn || '途徑')) + (EN ? ' closes' : '截止') + (rc2.closeTime ? timeSuffix(rc2.closeTime, rc2.closeTz, rc2.closeTzEn, rc2.closeTimeHkt, rc2.closeDate) : (EN ? ' (time: not yet announced)' : '（時刻：官方未公布）')) + movedNote(rc2.closeDate, ''), chip: rcChip }); } }
  });
  var p = key.split('-');
  var head = EN ? (Number(p[1]) + '/' + Number(p[2])) : (Number(p[1]) + '月' + Number(p[2]) + '日');
  if (!rs.length && !dls.length && !kdRows.length) { box.innerHTML = '<p style="color:var(--dim);font-size:13.5px">' + head + (EN ? ' — no races or key dates.' : ' — 沒有賽事或關鍵日期。') + '</p>'; calFocusDay(box); return; }
  var rows = rs.map(function (r) {
    return '<a class="first-row" href="/race/' + encodeURIComponent(r.sourceKey) + '" style="text-decoration:none;color:inherit"><div><div class="nm">' + esc(dispName(r)) + '</div><div class="meta">' + esc(calDistLabel(r)) + (r.venue ? ' · ' + esc(dispVenue(r)) : '') + '</div></div>' + statusBadge(r) + '</a>';
  }).join('');
  rows += dls.map(function (r) {
    // R125: a deadline that moved cells under the Hong Kong-date
    // rule keeps its organiser-local date and time in the row.
    var dlMoved = calEffectiveDlHkDate(r) !== String(r.entryDeadline).slice(0, 10);
    var dlMeta = dlMoved
      ? (EN ? 'Entry deadline ' : '報名截止 ') + fmtMDW(r.entryDeadline) + dlTimeTxt(r) + (EN ? ' · race ' : ' · 比賽 ') + (r.startDate ? fmtMDW(r.startDate) : dateTbc(r))
      : (EN ? 'Entry deadline · race ' : '報名截止日 · 比賽 ') + (r.startDate ? fmtMDW(r.startDate) : dateTbc(r));
    return '<a class="first-row" href="/race/' + encodeURIComponent(r.sourceKey) + '" style="text-decoration:none;color:inherit"><div><div class="nm">' + esc(dispName(r)) + '</div><div class="meta">' + dlMeta + '</div></div>' + dlChip(r) + '</a>';
  }).join('');
  rows += kdRows.map(function (k) {
    // Bridge Turn 68 (R235): a route-close row must read as a
    // deadline — it carries its own countdown chip (same treatment
    // as the deadlines page), not the race-level status badge,
    // which beside a 截止 row read as an opening signal (Austin
    // Elite Field showed 接受報名 next to its 31 Dec close while
    // /deadlines counted the same close down as a deadline).
    return '<a class="first-row" href="/race/' + encodeURIComponent(k.r.sourceKey) + '" style="text-decoration:none;color:inherit"><div><div class="nm">' + esc(dispName(k.r)) + '</div><div class="meta">' + k.t + (k.r.startDate ? (EN ? ' · race ' : ' · 比賽 ') + fmtMDW(k.r.startDate) : '') + '</div></div>' + (k.chip || statusBadge(k.r)) + '</a>';
  }).join('');
  box.innerHTML = '<div class="mine-gt">' + head + '</div>' + rows;
  calFocusDay(box);
}
/* Wave 7 (H31): a day tap used to update the results box silently —
   on a phone the box sits below the fold, so the tap felt dead. Now
   it scrolls into view and flashes once. */
function calFocusDay(box) {
  try { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  box.classList.remove('cal-flash');
  void box.offsetWidth;
  box.classList.add('cal-flash');
}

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
  if (!boards.length) { body.innerHTML = '<p style="color:var(--dim);font-size:13.5px">這個運動暫時未有榜單連結。</p>'; return; }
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
    html += links.map(function (l) { return '<a class="rk-linkcard" href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="t">' + esc(l.label) + '</span><br><span class="go">去官方來源 →</span></a>'; }).join('');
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
if (document.getElementById('rk-body')) fetch('/api/rankings').then(function (r) { return r.json(); }).then(function (d) {
  RK = d;
  RK_SPORT = (d.sports && d.sports[0]) || '';
  rkRenderRankings();
}).catch(function () {
  var rb = document.getElementById('rk-body');
  if (rb) rb.innerHTML = '<p style="color:var(--dim);font-size:13.5px">榜單暫時無法載入，請稍後再試。</p>';
});
/* Rankings tabs (2026-12-17): one tool visible at a time; the index
   chips switch panes. Deep links keep working — #calc-panel /
   #qual-panel / #pred-panel / #hyrox-panel / #rk-body select the
   matching pane on load, and switching updates the hash. Panels are
   only hidden, never rebuilt, so inputs and results persist. */
(function () {
  var tabs = document.querySelectorAll('[data-rktab]');
  if (!tabs.length) return;
  var byHash = { 'calc-panel': 'calc', 'qual-panel': 'qual', 'pred-panel': 'pred', 'hyrox-panel': 'hyrox', 'rk-body': 'boards', 'rk-sports': 'boards' };
  var byPane = { calc: 'calc-panel', qual: 'qual-panel', pred: 'pred-panel', hyrox: 'hyrox-panel', boards: 'rk-body' };
  function activateRk(name, noHash) {
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute('data-rktab') === name;
      tabs[i].className = 'chip rk-tab' + (on ? ' on' : '');
    }
    var panes = document.querySelectorAll('[data-rkpane]');
    for (var j = 0; j < panes.length; j++) panes[j].style.display = panes[j].getAttribute('data-rkpane') === name ? '' : 'none';
    if (!noHash && byPane[name]) { try { history.replaceState(null, '', '#' + byPane[name]); } catch (e) {} }
  }
  for (var i = 0; i < tabs.length; i++) tabs[i].addEventListener('click', function () { activateRk(this.getAttribute('data-rktab')); });
  var h0 = String(location.hash || '').replace('#', '');
  if (byHash[h0]) activateRk(byHash[h0], true);
})();
// count a rankings view once per page load, when the section scrolls into view
try {
  var rkSec = document.getElementById('sec-rankings');
  if (rkSec && 'IntersectionObserver' in window) {
    var rkObs = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) if (entries[i].isIntersecting) { track('view_rankings'); rkObs.disconnect(); }
    }, { threshold: 0.15 });
    rkObs.observe(rkSec);
  }
} catch (e) {}`;
const NAV = [
  ['/races', '賽事', 'Races', 'races'], ['/calendar', '日曆', 'Calendar', 'calendar'], ['/deadlines', '截止倒數', 'Deadlines', 'deadlines'], ['/packages', '套票', 'Packages', 'packages'],
  ['/match', '幫我選', 'Race Finder', 'match'], ['/rankings', '達標計數機', 'Standards', 'rankings'],
  ['/my', '我的清單', 'My List', 'my']
];
// Phone-first navigation: 4 core sections live in the fixed bottom tab
// bar; every other destination lives in the More sheet it opens.
const TABS = [
  ['/', '主頁', 'Home', 'home'],
  ['/races', '賽事', 'Races', 'races'], ['/calendar', '日曆', 'Calendar', 'calendar'],
  ['/my', '我的清單', 'My List', 'my']
];
const MORE = [
  ['/running-class', '跑班', 'Running Class', 'running-class'], ['/packages', '套票', 'Packages', 'packages'], ['/match', '幫我選', 'Race Finder', 'match'],
  ['/deadlines', '截止倒數', 'Deadlines', 'deadlines'], ['/rankings', '達標計數機', 'Standards Calculator', 'rankings']
];
const TB_ICONS = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 9.8V20h11V9.8"/></svg>',
  races: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 21.5v-17"/><path d="M6 4.8h10.2l-2.4 3.2 2.4 3.2H6"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  leagues: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h8v4.5a4 4 0 0 1-8 0V4z"/><path d="M8 5.5H4.8a3.3 3.3 0 0 0 3.4 4M16 5.5h3.2a3.3 3.3 0 0 1-3.4 4"/><path d="M12 12.5v2.7M9.4 20h5.2M10.2 15.2h3.6l.6 4.8H9.6z"/></svg>',
  my: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h10V21l-5-3.8L7 21z"/></svg>',
  more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="6.5" cy="6.5" r="2.1"/><circle cx="17.5" cy="6.5" r="2.1"/><circle cx="6.5" cy="17.5" r="2.1"/><circle cx="17.5" cy="17.5" r="2.1"/></svg>'
};
const NAV_LBL_KO = { races: '대회', calendar: '캘린더', deadlines: '마감', packages: '패키지', beginner: '첫 대회', match: '대회 찾기', rankings: '기준 계산기', my: '내 목록', home: '홈', 'running-class': '러닝 클래스' };
const NAV_LBL_JA = { races: '大会', calendar: 'カレンダー', deadlines: '締切', packages: 'パッケージ', beginner: '初心者', match: '大会選び', rankings: '参加標準', my: 'マイリスト', home: 'ホーム', 'running-class': 'ランニング教室' };
function navLabel(n, lang) {
  if (lang === 'en') return n[2];
  if (lang === 'zh-cn') return I18N.convertT2S(n[1]);
  if (lang === 'ko') return NAV_LBL_KO[n[3]] || n[2];
  if (lang === 'ja') return NAV_LBL_JA[n[3]] || n[2];
  return n[1];
}
function uiWord(zh, en, ko, ja, lang) {
  if (lang === 'en') return en;
  if (lang === 'zh-cn') return I18N.convertT2S(zh);
  if (lang === 'ko') return ko;
  if (lang === 'ja') return ja;
  return zh;
}
function tabbar(active, lang) {
  const en = lang === 'en';
  if (!active) active = ''; // only the hub passes 'home'; pages outside the tab set (account, entry, static…) highlight nothing
  const moreOn = MORE.some(function (n) { return n[3] === active; });
  let h = '<nav class="tabbar" aria-label="' + uiWord('主要欄目', 'Main sections', '주요 메뉴', 'メインメニュー', lang) + '">'
    + TABS.map(function (n) { return '<a href="' + n[0] + '"' + (n[3] === active ? ' class="on" aria-current="page"' : '') + '>' + TB_ICONS[n[3]] + '<span>' + navLabel(n, lang) + '</span></a>'; }).join('')
    + '<button type="button" id="tb-more" aria-haspopup="true" aria-expanded="false"' + (moreOn ? ' class="on"' : '') + '>' + TB_ICONS.more + '<span>' + uiWord('更多', 'More', '더보기', 'もっと見る', lang) + '</span></button></nav>'
    + '<div class="moresheet" id="moresheet" aria-hidden="true"><div class="ms-back" data-ms-close></div><div class="ms-panel" role="menu">'
    + MORE.map(function (n) { return '<a href="' + n[0] + '" role="menuitem"' + (n[3] === active ? ' class="on"' : '') + '><span>' + navLabel(n, lang) + '</span><span class="ms-go" aria-hidden="true">→</span></a>'; }).join('')
    + '<button type="button" class="ms-close" data-ms-close>' + uiWord('關閉', 'Close', '닫기', '閉じる', lang) + '</button></div></div>'
    + '<script>(function(){var b=document.getElementById("tb-more"),s=document.getElementById("moresheet");if(!b||!s)return;function open(){s.classList.add("open");s.setAttribute("aria-hidden","false");b.setAttribute("aria-expanded","true");}function close(){s.classList.remove("open");s.setAttribute("aria-hidden","true");b.setAttribute("aria-expanded","false");}b.addEventListener("click",function(){if(s.classList.contains("open"))close();else open();});var c=s.querySelectorAll("[data-ms-close]");for(var i=0;i<c.length;i++)c[i].addEventListener("click",close);document.addEventListener("keydown",function(e){if(e.key==="Escape")close();});})();</script>';
  return h;
}
// Wave 16 (Lau, 18 Dec 2026): the switcher offers zh + en only.
// The zh-cn / ko / ja anchors were removed from the sb-lang span
// below ONLY -- every other part of those languages (subs, data
// fields, converter) is untouched and re-enables by restoring
// the three anchors here plus server.js LANGS_OK.
function sitebar(active, lang) {
  const en = lang === 'en';
  return '<header class="sitebar"><div class="wrap sb-in"><a class="sb-logo" href="/">ALLEZ<span>.</span><span class="beta-badge">Beta</span></a><nav class="sb-nav' + (en ? ' en' : '') + '">'
    + NAV.map(function (n) { return '<a href="' + n[0] + '"' + (n[3] === active ? ' class="on"' : '') + '>' + navLabel(n, lang) + '</a>'; }).join('')
    + '</nav><span class="sb-acct" id="sb-acct"><a href="/account">' + uiWord('登入', 'Log in', '로그인', 'ログイン', lang) + '</a></span><span class="sb-lang"><a data-langset="zh" href="?lang=zh"' + (lang === 'zh' ? ' class="on"' : '') + '>繁</a><a data-langset="en" href="?lang=en"' + (en ? ' class="on"' : '') + '>EN</a></span></div></header>'
    + tabbar(active, lang);
}
function head(title, page, lang, o) {
  const en = lang === 'en';
  o = o || {};
  const DESC_I18N = {
    zh: 'ALLEZ — 全世界比賽日曆：賽事、報名截止、報名方法與參賽後感，一站盡覽。',
    en: 'ALLEZ — a worldwide race calendar: races, entry deadlines, how to enter and runner reviews, all in one place.',
    ko: 'ALLEZ — 전 세계 대회 캘린더: 대회, 접수 마감, 접수 방법과 참가 후기를 한곳에서.',
    ja: 'ALLEZ — 世界の大会カレンダー：大会、エントリー締切、申込方法、参加レビューをひとつの場所に。'
  };
  const OGDESC_I18N = {
    zh: '全世界比賽，一站盡覽：截止倒數、報名教學、參賽後感。',
    en: 'Races worldwide, in one place: deadline countdowns, entry guides and runner reviews.',
    ko: '전 세계 대회를 한곳에서: 마감 카운트다운, 접수 가이드, 참가 후기.',
    ja: '世界の大会をひとつの場所に：締切カウントダウン、エントリーガイド、参加レビュー。'
  };
  const desc = o.desc || (lang === 'zh-cn' ? I18N.convertT2S(DESC_I18N.zh) : (DESC_I18N[lang] || DESC_I18N.zh));
  const ogDesc = o.ogDesc || (lang === 'zh-cn' ? I18N.convertT2S(OGDESC_I18N.zh) : (OGDESC_I18N[lang] || OGDESC_I18N.zh));
  const canonical = o.canonical || (o.path ? 'https://allez.hk' + o.path : '');
  // Share cards are PNG (ogimages.js): WhatsApp/Facebook/X do not render
  // SVG og:images, so shared links previously showed no image at all.
  const ogImage = o.ogImage || (en ? 'https://allez.hk/og-en.png' : 'https://allez.hk/og.png');
  const ogImgType = /\.png($|\?)/.test(ogImage) ? 'image/png' : (/\.svg($|\?)/.test(ogImage) ? 'image/svg+xml' : '');
  return '<!DOCTYPE html>\n<html lang="' + ({ zh: 'zh-Hant', 'zh-cn': 'zh-Hans', en: 'en', ko: 'ko', ja: 'ja' }[lang] || 'zh-Hant') + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + title + '</title>\n'
    + '<meta name="description" content="' + desc + '">\n'
    + (canonical ? '<link rel="canonical" href="' + canonical + '">\n' : '')
    + (o.noindex ? '<meta name="robots" content="noindex">\n' : '')
    + '<meta property="og:type" content="website">\n<meta property="og:site_name" content="ALLEZ">\n'
    + '<meta property="og:title" content="' + title + '">\n<meta property="og:description" content="' + ogDesc + '">\n'
    + '<meta property="og:image" content="' + ogImage + '">\n'
    + '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
    + (ogImgType ? '<meta property="og:image:type" content="' + ogImgType + '">\n' : '')
    + (canonical ? '<meta property="og:url" content="' + canonical + '">\n' : '')
    + '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="' + title + '">\n<meta name="twitter:description" content="' + ogDesc + '">\n<meta name="twitter:image" content="' + ogImage + '">\n'
    + (o.jsonLd ? '<script type="application/ld+json">' + o.jsonLd + '</script>\n' : '')
    + '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
    + '<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;800;900&family=Noto+Sans+TC:wght@400;500;700;900&display=swap" rel="stylesheet">\n'
    + '<style>' + CSS + '</style>\n</head>\n<body data-page="' + page + '">';
}
const FOOTER = `  <footer>
    <div class="foot">
      <div>
        <div class="wm fd">ALLEZ<span style="color:var(--accent)">.</span></div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">全世界比賽日曆。</div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">Beta 版 — 賽事資料持續核實更新中</div>
        <div style="margin-top:14px;font-size:13.5px;color:var(--dim)">主辦方・品牌合作：<a href="/partners" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">合作方案 →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)">資料如何核實、出錯如何處理：<a href="/trust" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">我們如何核實資料 →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)">去海外比賽：<a href="/packages" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">海外賽事套票 →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)">焦點專頁：<a href="/schkm" style="color:var(--ink);font-weight:700;text-decoration:none">渣打香港馬拉松</a>・<a href="/hakone" style="color:var(--ink);font-weight:700;text-decoration:none">箱根駅伝</a>・<a href="/taipei" style="color:var(--ink);font-weight:700;text-decoration:none">台北馬拉松</a>・<a href="/running-class" style="color:var(--ink);font-weight:700;text-decoration:none">跑步訓練班</a>・<a href="/beginner" style="color:var(--ink);font-weight:700;text-decoration:none">新手指南</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)"><a href="/about" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">關於 ALLEZ</a>・<a href="/privacy" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">私隱政策</a>・<a href="/terms" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">使用條款</a></div>
      </div>
      <div class="src">資料來自各賽事主辦單位官方頁面；日期、費用與名額隨時可能改動，報名前以主辦單位最新公布為準。外幣費用的港幣數字是估算，實際收費以付款時為準。© 2026 ALLEZ。</div>
    </div>
  </footer>`;
const FOOTER_EN = `  <footer>
    <div class="foot">
      <div>
        <div class="wm fd">ALLEZ<span style="color:var(--accent)">.</span></div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">A race calendar for the world.</div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">Beta — race data is being verified and updated continuously</div>
        <div style="margin-top:14px;font-size:13.5px;color:var(--dim)">Organisers &amp; brands: <a href="/partners" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">Partnership options →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)">How data is verified and corrected: <a href="/trust" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">How we check our data →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)">Racing overseas: <a href="/packages" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">Overseas race packages →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)">Featured pages: <a href="/schkm" style="color:var(--ink);font-weight:700;text-decoration:none">Standard Chartered Hong Kong Marathon</a> · <a href="/hakone" style="color:var(--ink);font-weight:700;text-decoration:none">Hakone Ekiden</a> · <a href="/taipei" style="color:var(--ink);font-weight:700;text-decoration:none">Taipei Marathon</a> · <a href="/running-class" style="color:var(--ink);font-weight:700;text-decoration:none">Running class</a> · <a href="/beginner" style="color:var(--ink);font-weight:700;text-decoration:none">Beginner guide</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)"><a href="/about" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">About ALLEZ</a> · <a href="/privacy" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">Privacy</a> · <a href="/terms" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">Terms</a></div>
      </div>
      <div class="src">Race information comes from each event organiser's official pages; dates, fees and quotas can change — check the organiser's latest announcement before entering. Hong Kong dollar figures for foreign-currency fees are estimates; the amount charged at payment applies. © 2026 ALLEZ.</div>
    </div>
  </footer>`;
const FOOTER_KO = `  <footer>
    <div class="foot">
      <div>
        <div class="wm fd">ALLEZ<span style="color:var(--accent)">.</span></div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">전 세계 대회 캘린더.</div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">Beta — 대회 데이터를 계속 확인하고 업데이트하고 있습니다</div>
        <div style="margin-top:14px;font-size:13.5px;color:var(--dim)">주최자・브랜드 제휴: <a href="/partners" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">제휴 안내 →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)">데이터 확인 및 정정 방법: <a href="/trust" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">데이터 확인 방법・정정 기록 →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)">해외 대회 참가: <a href="/packages" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">해외 대회 패키지 →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)"><a href="/about" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">ALLEZ 소개</a>・<a href="/privacy" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">개인정보 처리방침</a>・<a href="/terms" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">이용약관</a></div>
      </div>
      <div class="src">대회 정보는 각 대회 주최자의 공식 페이지에서 가져옵니다. 날짜, 참가비, 정원은 변경될 수 있으니 접수 전에 주최자의 최신 공지를 확인하세요. 외화 참가비의 홍콩 달러 금액은 추정치이며, 실제 청구 금액은 결제 시점을 기준으로 합니다. © 2026 ALLEZ.</div>
    </div>
  </footer>`;
const FOOTER_JA = `  <footer>
    <div class="foot">
      <div>
        <div class="wm fd">ALLEZ<span style="color:var(--accent)">.</span></div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">世界の大会カレンダー。</div>
        <div style="color:var(--dim);font-size:13px;margin-top:6px">Beta — 大会データを確認しながら随時更新中</div>
        <div style="margin-top:14px;font-size:13.5px;color:var(--dim)">主催者・ブランド提携：<a href="/partners" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">提携プラン →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)">データの確認方法と訂正について：<a href="/trust" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">データ確認方法・訂正記録 →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)">海外大会への参加：<a href="/packages" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">海外大会パッケージ →</a></div>
        <div style="margin-top:10px;font-size:13.5px;color:var(--dim)"><a href="/about" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">ALLEZについて</a>・<a href="/privacy" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">プライバシーポリシー</a>・<a href="/terms" style="color:var(--ink);font-weight:700;text-decoration:none;border-bottom:2px solid var(--accent)">利用規約</a></div>
      </div>
      <div class="src">大会情報は各大会主催者の公式ページに基づきます。日程、参加費、定員は変更される場合があります。エントリー前に主催者の最新情報をご確認ください。外貨の参加費の香港ドル表示は推定額で、実際の請求額は支払い時点のものが適用されます。© 2026 ALLEZ。</div>
    </div>
  </footer>`;
function footerFor(lang) {
  if (lang === 'en') return FOOTER_EN;
  if (lang === 'zh-cn') return I18N.convertT2S(FOOTER);
  if (lang === 'ko') return FOOTER_KO;
  if (lang === 'ja') return FOOTER_JA;
  return FOOTER;
}
const QUAL_PANEL = `    <div class="panel" id="qual-panel" style="margin-bottom:16px">
      <p style="font-size:15px"><strong>4 · 海外大賽達標差距：你與達標線相差多少？</strong></p>
      <div class="fgrid" style="margin-top:12px">
        <div class="fitem"><label>賽事</label><select id="qual-race"><option value="boston-marathon-2027">波士頓馬拉松</option><option value="chicago-marathon-2027">芝加哥馬拉松</option><option value="nyc-marathon-2027">紐約馬拉松</option><option value="berlin-marathon-2027">柏林馬拉松</option><option value="london-marathon-2027">倫敦馬拉松（Good For Age）</option></select></div>
        <div class="fitem"><label>組別</label><select id="qual-sex"><option value="male">男子</option><option value="female">女子</option></select></div>
        <div class="fitem"><label id="qual-age-label">年齡組別（比賽日歲數）</label><select id="qual-age"></select></div>
        <div class="fitem"><label>你的全馬 PB（時／分／秒）</label><div class="timerow"><input id="qual-pb-h" type="number" min="0" max="99" placeholder="時"><input id="qual-pb-m" type="number" min="0" max="59" placeholder="分"><input id="qual-pb-s" type="number" min="0" max="59" placeholder="秒"></div></div>
      </div>
      <div style="margin-top:12px"><button type="button" class="btn btn-red" id="qual-btn">計算差距</button></div>
      <div class="answer" id="qual-out" style="display:none"></div>
      <p class="p-note" id="qual-note" style="margin-top:8px"></p>
      <p class="p-note">標準來源：各賽事主辦單位官方達標頁面，2026 年 12 月核實；一切以官方條款為準。</p>
    </div>`;
function qualPanel(lang) {
  if (lang !== 'en') return QUAL_PANEL;
  return `    <div class="panel" id="qual-panel" style="margin-bottom:16px">
      <p style="font-size:15px"><strong>4 · Qualifying gap: how far are you from the standard?</strong></p>
      <div class="fgrid" style="margin-top:12px">
        <div class="fitem"><label>Race</label><select id="qual-race"><option value="boston-marathon-2027">Boston Marathon</option><option value="chicago-marathon-2027">Chicago Marathon</option><option value="nyc-marathon-2027">New York City Marathon</option><option value="berlin-marathon-2027">Berlin Marathon</option><option value="london-marathon-2027">London Marathon (Good For Age)</option></select></div>
        <div class="fitem"><label>Group</label><select id="qual-sex"><option value="male">Men</option><option value="female">Women</option></select></div>
        <div class="fitem"><label id="qual-age-label">Age group (age on race day)</label><select id="qual-age"></select></div>
        <div class="fitem"><label>Your marathon PB (h / m / s)</label><div class="timerow"><input id="qual-pb-h" type="number" min="0" max="99" placeholder="h"><input id="qual-pb-m" type="number" min="0" max="59" placeholder="m"><input id="qual-pb-s" type="number" min="0" max="59" placeholder="s"></div></div>
      </div>
      <div style="margin-top:12px"><button type="button" class="btn btn-red" id="qual-btn">Calculate the gap</button></div>
      <div class="answer" id="qual-out" style="display:none"></div>
      <p class="p-note" id="qual-note" style="margin-top:8px"></p>
      <p class="p-note">Standards: the official qualifying page of each organiser, checked December 2026. The official terms prevail.</p>
    </div>`;
}
function calcPanel(lang) {
  if (lang !== 'en') return CALC_PANEL;
  return `    <div class="panel" id="calc-panel" style="margin-bottom:16px">
      <p style="font-size:15px"><strong>3 · How far off the standard are you?</strong> Enter your PB and pick a target.</p>
      <div class="fgrid" style="margin-top:12px">
        <div class="fitem"><label>Distance</label><select id="calc-dist"><option value="marathon">Marathon</option><option value="half">Half marathon</option><option value="10k">10K</option></select></div>
        <div class="fitem"><label>Group</label><select id="calc-sex"><option value="male">Men</option><option value="female">Women</option></select></div>
        <div class="fitem"><label>Target</label><select id="calc-target"><option value="top100">Hong Kong Top 100 qualifying threshold</option><option value="schkm">SCHKM 2027 Challenge Group standard</option><option value="custom">Custom target time</option></select></div>
        <div class="fitem" id="calc-age-wrap" style="display:none"><label>Age group (age on race day)</label><select id="calc-age"><option value="0">34 or under</option><option value="1">35–39</option><option value="2">40–44</option><option value="3">45–49</option><option value="4">50–54</option><option value="5">55–59</option><option value="6">60–64</option><option value="7">65–69</option><option value="8">70 or over</option></select></div>
      </div>
      <div class="fgrid" style="margin-top:10px">
        <div class="fitem"><label>Your PB (h / m / s)</label><div class="timerow"><input id="calc-pb-h" type="number" min="0" max="99" placeholder="h"><input id="calc-pb-m" type="number" min="0" max="59" placeholder="m"><input id="calc-pb-s" type="number" min="0" max="59" placeholder="s"></div></div>
        <div class="fitem" id="calc-custom-wrap" style="display:none"><label>Custom target (h / m / s)</label><div class="timerow"><input id="calc-t-h" type="number" min="0" max="99" placeholder="h"><input id="calc-t-m" type="number" min="0" max="59" placeholder="m"><input id="calc-t-s" type="number" min="0" max="59" placeholder="s"></div></div>
      </div>
      <div class="fgrid" id="calc-pbdate-wrap" style="margin-top:10px;display:none"><div class="fitem"><label>Date of this PB (checks the Challenge Group qualifying window)</label><input id="calc-pb-date" type="date"></div></div>
      <div style="margin-top:12px"><button type="button" class="btn btn-red" id="calc-btn">Calculate the gap</button></div>
      <div class="answer" id="calc-out" style="display:none"></div>
      <div style="margin-top:10px"><button type="button" class="btn btn-line" id="calc-src-toggle">Sources &amp; terms ▸</button><p class="p-note" id="calc-src" style="display:none;margin-top:8px">The Top 100 thresholds are the entry thresholds compiled by the Hong Kong long-distance Top 100 list (source: hktop100.run). SCHKM Challenge Group standards come from the Standard Chartered Hong Kong Marathon 2027 Terms &amp; Conditions: the time must be run at an event recognised by the organiser / World Athletics / AIMS, as a personal finish (net) time, between 1 January 2025 and 31 August 2026; the half-marathon Challenge Group has its own time-limit conversion — the official terms prevail.</p></div>
    </div>`;
}
// 「差幾多」calculator panel — shared by /rankings and the /schkm hub
// (single source; calcRun() + wiring live in the client script above).
const CALC_PANEL = `    <div class="panel" id="calc-panel" style="margin-bottom:16px">
      <p style="font-size:15px"><strong>3 · 差多少才能達標？</strong> 輸入 PB，選目標。</p>
      <div class="fgrid" style="margin-top:12px">
        <div class="fitem"><label>距離</label><select id="calc-dist"><option value="marathon">全馬</option><option value="half">半馬</option><option value="10k">10K</option></select></div>
        <div class="fitem"><label>組別</label><select id="calc-sex"><option value="male">男子</option><option value="female">女子</option></select></div>
        <div class="fitem"><label>目標</label><select id="calc-target"><option value="top100">香港長跑百傑入榜門檻</option><option value="schkm">渣打馬拉松 2027 挑戰組達標</option><option value="custom">自訂目標時間</option></select></div>
        <div class="fitem" id="calc-age-wrap" style="display:none"><label>年齡組別（比賽日歲數）</label><select id="calc-age"><option value="0">34 歲或以下</option><option value="1">35–39 歲</option><option value="2">40–44 歲</option><option value="3">45–49 歲</option><option value="4">50–54 歲</option><option value="5">55–59 歲</option><option value="6">60–64 歲</option><option value="7">65–69 歲</option><option value="8">70 歲或以上</option></select></div>
      </div>
      <div class="fgrid" style="margin-top:10px">
        <div class="fitem"><label>你的 PB（時／分／秒）</label><div class="timerow"><input id="calc-pb-h" type="number" min="0" max="99" placeholder="時"><input id="calc-pb-m" type="number" min="0" max="59" placeholder="分"><input id="calc-pb-s" type="number" min="0" max="59" placeholder="秒"></div></div>
        <div class="fitem" id="calc-custom-wrap" style="display:none"><label>自訂目標（時／分／秒）</label><div class="timerow"><input id="calc-t-h" type="number" min="0" max="99" placeholder="時"><input id="calc-t-m" type="number" min="0" max="59" placeholder="分"><input id="calc-t-s" type="number" min="0" max="59" placeholder="秒"></div></div>
      </div>
      <div class="fgrid" id="calc-pbdate-wrap" style="margin-top:10px;display:none"><div class="fitem"><label>這次 PB 的日期（核對挑戰組指定期間）</label><input id="calc-pb-date" type="date"></div></div>
      <div style="margin-top:12px"><button type="button" class="btn btn-red" id="calc-btn">計算差多少</button></div>
      <div class="answer" id="calc-out" style="display:none"></div>
      <div style="margin-top:10px"><button type="button" class="btn btn-line" id="calc-src-toggle">標準來源與條款 ▸</button><p class="p-note" id="calc-src" style="display:none;margin-top:8px">百傑門檻是民間整理「香港長跑百傑」的入榜門檻（來源：hktop100.run）。渣馬挑戰組達標時間來自《渣打香港馬拉松 2027 條款及細則》：要在 2025 年 1 月 1 日至 2026 年 8 月 31 日期間，於大會／世界田聯／AIMS 認可賽事以個人完成時間（Net Time）做到；半馬挑戰組另有比賽時限換算安排，一切以官方條款為準。</p></div>
    </div>`;
const PRED_PANEL = `    <div class="panel" id="pred-panel" style="margin-bottom:16px">
      <p style="font-size:15px"><strong>1 · 成績預測：其他距離跑幾快？</strong> 輸入一項成績或一次訓練，預測各距離的時間。</p>
      <div class="chips" style="margin-top:12px">
        <button type="button" class="chip on" id="pred-tab-a">用比賽成績</button>
        <button type="button" class="chip" id="pred-tab-b">用訓練預測</button>
      </div>
      <div class="fgrid" style="margin-top:12px">
        <div class="fitem"><label>組別</label><select id="pred-sex"><option value="male">男子</option><option value="female">女子</option></select></div>
      </div>
      <div id="pred-modea">
        <div class="fgrid" style="margin-top:10px">
          <div class="fitem"><label>你的成績（項目）</label><select id="pred-ev1"><option value="e400">400 米</option><option value="e800">800 米</option><option value="e1500">1500 米</option><option value="e5000" selected>5000 米</option><option value="e10000">10000 米</option><option value="ehm">半馬拉松</option><option value="emar">馬拉松</option></select></div>
          <div class="fitem"><label>時間（時／分／秒）</label><div class="timerow"><input id="pred-t1-h" type="number" min="0" max="99" placeholder="時"><input id="pred-t1-m" type="number" min="0" max="59" placeholder="分"><input id="pred-t1-s" type="number" min="0" max="59" placeholder="秒"></div></div>
        </div>
        <p style="margin-top:10px"><a href="javascript:void(0)" id="pred-add2" style="color:var(--accent);font-weight:700;font-size:13.5px">＋ 增加一項成績（更準）</a></p>
        <div class="fgrid" id="pred-second" style="display:none;margin-top:6px">
          <div class="fitem"><label>第二項成績（項目）</label><select id="pred-ev2"><option value="e400">400 米</option><option value="e800">800 米</option><option value="e1500">1500 米</option><option value="e5000">5000 米</option><option value="e10000" selected>10000 米</option><option value="ehm">半馬拉松</option><option value="emar">馬拉松</option></select></div>
          <div class="fitem"><label>時間（時／分／秒）</label><div class="timerow"><input id="pred-t2-h" type="number" min="0" max="99" placeholder="時"><input id="pred-t2-m" type="number" min="0" max="59" placeholder="分"><input id="pred-t2-s" type="number" min="0" max="59" placeholder="秒"></div></div>
        </div>
      </div>
      <div id="pred-modeb" style="display:none">
        <div class="fgrid" style="margin-top:10px">
          <div class="fitem"><label>訓練類型</label><select id="pred-w-tpl"><option value="test">全速測試（3 分鐘／12 分鐘）</option><option value="interval">間歇訓練</option><option value="tempo">閾值跑（節奏跑）</option></select></div>
        </div>
        <div id="pred-w-test">
          <div class="fgrid" style="margin-top:10px">
            <div class="fitem"><label>3 分鐘全力跑距離（米）</label><input id="pred-w-d3" type="number" min="0" placeholder="例如 950"></div>
            <div class="fitem"><label>12 分鐘全力跑距離（米）</label><input id="pred-w-d12" type="number" min="0" placeholder="例如 3050"></div>
          </div>
          <p class="p-note">兩項都填會以臨界速度模型計算；只填 12 分鐘亦可。</p>
        </div>
        <div id="pred-w-interval" style="display:none">
          <div class="fgrid" style="margin-top:10px">
            <div class="fitem"><label>組數</label><input id="pred-w-reps" type="number" min="0" placeholder="例如 6"></div>
            <div class="fitem"><label>每組距離（米）</label><input id="pred-w-repd" type="number" min="0" placeholder="例如 1000"></div>
            <div class="fitem"><label>每組平均時間（分／秒）</label><div class="timerow"><input id="pred-w-rept-h" type="number" value="0" style="display:none"><input id="pred-w-rept-m" type="number" min="0" max="59" placeholder="分"><input id="pred-w-rept-s" type="number" min="0" max="59" placeholder="秒"></div></div>
            <div class="fitem"><label>組間慢跑恢復（秒）</label><input id="pred-w-rest" type="number" min="0" placeholder="例如 90"></div>
          </div>
        </div>
        <div id="pred-w-tempo" style="display:none">
          <div class="fgrid" style="margin-top:10px">
            <div class="fitem"><label>距離（公里）</label><input id="pred-w-tkm" type="number" min="0" step="0.1" placeholder="例如 8"></div>
            <div class="fitem"><label>時間（時／分／秒）</label><div class="timerow"><input id="pred-w-tt-h" type="number" min="0" max="99" placeholder="時"><input id="pred-w-tt-m" type="number" min="0" max="59" placeholder="分"><input id="pred-w-tt-s" type="number" min="0" max="59" placeholder="秒"></div></div>
          </div>
          <p class="p-note">以「舒服地辛苦」的強度持續跑 15 分鐘以上，輸入距離與時間。</p>
        </div>
      </div>
      <p style="margin-top:12px"><a href="javascript:void(0)" id="pred-wx-toggle" style="color:var(--accent);font-weight:700;font-size:13.5px">＋ 天氣調整（5 公里或以上）</a></p>
      <div id="pred-wx-body" style="display:none">
        <div class="chips" style="margin-top:8px">
          <button type="button" class="chip" data-wxpreset="8,50,5">清涼乾燥</button>
          <button type="button" class="chip" data-wxpreset="18,60,10">和暖</button>
          <button type="button" class="chip" data-wxpreset="28,65,8">炎熱</button>
          <button type="button" class="chip" data-wxpreset="30,85,6">炎熱潮濕</button>
          <button type="button" class="chip" data-wxpreset="15,55,30">大風</button>
        </div>
        <div class="fgrid" style="margin-top:10px">
          <div class="fitem"><label>氣溫（°C）</label><input id="pred-wx-t" type="number" placeholder="例如 28"></div>
          <div class="fitem"><label>相對濕度（%）</label><input id="pred-wx-rh" type="number" min="0" max="100" placeholder="例如 80"></div>
          <div class="fitem"><label>風速（km/h）</label><input id="pred-wx-w" type="number" min="0" placeholder="例如 10"></div>
        </div>
        <p style="margin-top:8px"><button type="button" class="btn btn-line" id="pred-wx-hk">使用香港目前天氣</button> <span id="pred-wx-status" style="font-size:13px;color:var(--dim)"></span></p>
      </div>
      <div style="margin-top:12px"><button type="button" class="btn btn-red" id="pred-btn">預測成績</button></div>
      <div class="answer" id="pred-out" style="display:none"></div>
      <p class="p-note">預測按世界田徑評分表與已發表的運動科學模型計算，只屬估算。以短距離成績推算長距離（或相反）的不確定性較大，上面「合理範圍」已按距離差距擴闊；輸入兩項成績會較準。天氣調整按馬拉松天氣研究推算，只適用於 5000 米或以上。</p>
    </div>`;
function predPanel(lang) {
  if (lang !== 'en') return PRED_PANEL;
  return `    <div class="panel" id="pred-panel" style="margin-bottom:16px">
      <p style="font-size:15px"><strong>1 · Race predictor: how fast at other distances?</strong> Enter one result or one workout and get predicted times for every distance.</p>
      <div class="chips" style="margin-top:12px">
        <button type="button" class="chip on" id="pred-tab-a">From a race result</button>
        <button type="button" class="chip" id="pred-tab-b">From a workout</button>
      </div>
      <div class="fgrid" style="margin-top:12px">
        <div class="fitem"><label>Group</label><select id="pred-sex"><option value="male">Men</option><option value="female">Women</option></select></div>
      </div>
      <div id="pred-modea">
        <div class="fgrid" style="margin-top:10px">
          <div class="fitem"><label>Your result (event)</label><select id="pred-ev1"><option value="e400">400m</option><option value="e800">800m</option><option value="e1500">1500m</option><option value="e5000" selected>5000m</option><option value="e10000">10,000m</option><option value="ehm">Half marathon</option><option value="emar">Marathon</option></select></div>
          <div class="fitem"><label>Time (h / m / s)</label><div class="timerow"><input id="pred-t1-h" type="number" min="0" max="99" placeholder="h"><input id="pred-t1-m" type="number" min="0" max="59" placeholder="m"><input id="pred-t1-s" type="number" min="0" max="59" placeholder="s"></div></div>
        </div>
        <p style="margin-top:10px"><a href="javascript:void(0)" id="pred-add2" style="color:var(--accent);font-weight:700;font-size:13.5px">+ Add a second result (more accurate)</a></p>
        <div class="fgrid" id="pred-second" style="display:none;margin-top:6px">
          <div class="fitem"><label>Second result (event)</label><select id="pred-ev2"><option value="e400">400m</option><option value="e800">800m</option><option value="e1500">1500m</option><option value="e5000">5000m</option><option value="e10000" selected>10,000m</option><option value="ehm">Half marathon</option><option value="emar">Marathon</option></select></div>
          <div class="fitem"><label>Time (h / m / s)</label><div class="timerow"><input id="pred-t2-h" type="number" min="0" max="99" placeholder="h"><input id="pred-t2-m" type="number" min="0" max="59" placeholder="m"><input id="pred-t2-s" type="number" min="0" max="59" placeholder="s"></div></div>
        </div>
      </div>
      <div id="pred-modeb" style="display:none">
        <div class="fgrid" style="margin-top:10px">
          <div class="fitem"><label>Workout type</label><select id="pred-w-tpl"><option value="test">All-out tests (3 min / 12 min)</option><option value="interval">Interval session</option><option value="tempo">Threshold (tempo) run</option></select></div>
        </div>
        <div id="pred-w-test">
          <div class="fgrid" style="margin-top:10px">
            <div class="fitem"><label>3-minute all-out distance (m)</label><input id="pred-w-d3" type="number" min="0" placeholder="e.g. 950"></div>
            <div class="fitem"><label>12-minute all-out distance (m)</label><input id="pred-w-d12" type="number" min="0" placeholder="e.g. 3050"></div>
          </div>
          <p class="p-note">With both tests the critical-speed model is used; the 12-minute test alone also works.</p>
        </div>
        <div id="pred-w-interval" style="display:none">
          <div class="fgrid" style="margin-top:10px">
            <div class="fitem"><label>Reps</label><input id="pred-w-reps" type="number" min="0" placeholder="e.g. 6"></div>
            <div class="fitem"><label>Distance per rep (m)</label><input id="pred-w-repd" type="number" min="0" placeholder="e.g. 1000"></div>
            <div class="fitem"><label>Average rep time (m / s)</label><div class="timerow"><input id="pred-w-rept-h" type="number" value="0" style="display:none"><input id="pred-w-rept-m" type="number" min="0" max="59" placeholder="m"><input id="pred-w-rept-s" type="number" min="0" max="59" placeholder="s"></div></div>
            <div class="fitem"><label>Jog recovery between reps (s)</label><input id="pred-w-rest" type="number" min="0" placeholder="e.g. 90"></div>
          </div>
        </div>
        <div id="pred-w-tempo" style="display:none">
          <div class="fgrid" style="margin-top:10px">
            <div class="fitem"><label>Distance (km)</label><input id="pred-w-tkm" type="number" min="0" step="0.1" placeholder="e.g. 8"></div>
            <div class="fitem"><label>Time (h / m / s)</label><div class="timerow"><input id="pred-w-tt-h" type="number" min="0" max="99" placeholder="h"><input id="pred-w-tt-m" type="number" min="0" max="59" placeholder="m"><input id="pred-w-tt-s" type="number" min="0" max="59" placeholder="s"></div></div>
          </div>
          <p class="p-note">Run at a comfortably hard effort for at least 15 minutes and enter the distance and time.</p>
        </div>
      </div>
      <p style="margin-top:12px"><a href="javascript:void(0)" id="pred-wx-toggle" style="color:var(--accent);font-weight:700;font-size:13.5px">+ Weather adjustment (5K and up)</a></p>
      <div id="pred-wx-body" style="display:none">
        <div class="chips" style="margin-top:8px">
          <button type="button" class="chip" data-wxpreset="8,50,5">Cool &amp; dry</button>
          <button type="button" class="chip" data-wxpreset="18,60,10">Warm</button>
          <button type="button" class="chip" data-wxpreset="28,65,8">Hot</button>
          <button type="button" class="chip" data-wxpreset="30,85,6">Hot &amp; humid</button>
          <button type="button" class="chip" data-wxpreset="15,55,30">Windy</button>
        </div>
        <div class="fgrid" style="margin-top:10px">
          <div class="fitem"><label>Temperature (°C)</label><input id="pred-wx-t" type="number" placeholder="e.g. 28"></div>
          <div class="fitem"><label>Relative humidity (%)</label><input id="pred-wx-rh" type="number" min="0" max="100" placeholder="e.g. 80"></div>
          <div class="fitem"><label>Wind speed (km/h)</label><input id="pred-wx-w" type="number" min="0" placeholder="e.g. 10"></div>
        </div>
        <p style="margin-top:8px"><button type="button" class="btn btn-line" id="pred-wx-hk">Use current Hong Kong weather</button> <span id="pred-wx-status" style="font-size:13px;color:var(--dim)"></span></p>
      </div>
      <div style="margin-top:12px"><button type="button" class="btn btn-red" id="pred-btn">Predict my times</button></div>
      <div class="answer" id="pred-out" style="display:none"></div>
      <p class="p-note">Predictions are calculated from the World Athletics scoring tables and published sports-science models — estimates only. Predicting a long distance from a short-distance result (or the reverse) is less certain; the range above widens with the distance gap, and entering two results improves it. Weather adjustment follows published marathon weather research and applies to 5000 m and above.</p>
    </div>`;
}
// Cloudflare Web Analytics beacon (allez.hk site token) — loaded once
// per public page, just before </body>.
const CF_BEACON = "<script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{\"token\": \"cef0c8241ef0468197ee1f7f4198f647\"}'></script>";
function page(o) {
  const lang = (o.lang === 'en' || o.lang === 'zh-cn' || o.lang === 'ko' || o.lang === 'ja') ? o.lang : 'zh';
  // Exactly one H1 per page: promote the first section heading (hero
  // first, then body) unless the page already carries an H1.
  let hero = o.hero || '', body = o.body || '';
  if (!/<h1[\s>]/.test(hero + body)) {
    if (/<h2[\s>]/.test(hero)) hero = hero.replace(/<h2/, '<h1').replace(/<\/h2>/, '</h1>');
    else body = body.replace(/<h2/, '<h1').replace(/<\/h2>/, '</h1>');
  }
  let out = head(o.title, o.page, lang, o) + sitebar(o.active, lang) + hero
    + '<div class="wrap">\n' + body + footerFor(lang) + '\n</div>\n';
  if (lang === 'zh-cn' || lang === 'ko' || lang === 'ja') out = applyServerSubs(out, lang);
  return out + '<script>' + buildScript(lang) + '</script>\n' + CF_BEACON + '\n</body>\n</html>';
}

// ---------- client script: language builds ----------
// SCRIPT_SRC is the (Chinese) source. The EN build applies display-string
// substitutions plus a tail that swaps the lookup maps to English values.
// Data-matching logic strings (entry methods, level parsing, tag values)
// are deliberately NOT substituted.
// HYROX podium standards panel for /rankings (standards + gap calculator + predictor).
// Data and model notes: hyrox-standards-research-2026-12-16.
const HX_ST_LBL_ZH = ['滑雪機 1000 米', '推雪橇 50 米', '拉雪橇 50 米', '波比跳遠 80 米', '划船機 1000 米', '農夫走路 200 米', '沙袋弓步 100 米', '藥球 100 次'];
const HX_ST_LBL_EN = ['SkiErg 1000m', 'Sled Push 50m', 'Sled Pull 50m', 'Burpee Broad Jump 80m', 'Rowing 1000m', 'Farmers Carry 200m', 'Sandbag Lunges 100m', 'Wall Balls 100'];
const HX_AGE_VALS = ['U24', '25', '30', '35', '40', '45', '50', '55', '60', '65', '70+'];
const HX_AGE_ZH = ['16–24 歲', '25–29 歲', '30–34 歲', '35–39 歲', '40–44 歲', '45–49 歲', '50–54 歲', '55–59 歲', '60–64 歲', '65–69 歲', '70 歲或以上'];
const HX_AGE_EN = ['16–24', '25–29', '30–34', '35–39', '40–44', '45–49', '50–54', '55–59', '60–64', '65–69', '70+'];
function hxAgeOpts(lang) {
  let s = '';
  for (let i = 0; i < HX_AGE_VALS.length; i++) s += '<option value="' + HX_AGE_VALS[i] + '"' + (HX_AGE_VALS[i] === '30' ? ' selected' : '') + '>' + (lang === 'en' ? HX_AGE_EN[i] : HX_AGE_ZH[i]) + '</option>';
  return s;
}
const HX_POP_IDX = [1, 2, 7, 0, 4];
const HX_POP_ZH = ['推雪橇', '拉雪橇', '藥球', '滑雪機', '划船機'];
const HX_POP_EN = ['Sled Push', 'Sled Pull', 'Wall Balls', 'SkiErg', 'Rowing'];
function hxSplitInputs(lang) {
  const lbl = lang === 'en' ? HX_ST_LBL_EN : HX_ST_LBL_ZH;
  let s = '<div style="grid-column:1/-1"><div style="font-size:12.5px;font-weight:800;color:var(--dim)">' + (lang === 'en' ? 'Popular stations' : '熱門分站') + '</div><div class="chips" style="margin-top:6px">';
  for (let j = 0; j < HX_POP_IDX.length; j++) s += '<button type="button" class="chip" data-hxchip="' + HX_POP_IDX[j] + '">' + (lang === 'en' ? HX_POP_EN[j] : HX_POP_ZH[j]) + '</button>';
  s += '</div></div>';
  s += '<div class="fitem"><label>' + (lang === 'en' ? 'Running total (h / m / s)' : '跑步總時間（時／分／秒）') + '</label><div class="timerow"><input id="hx-my-run-h" type="number" min="0" max="99" placeholder="' + (lang === 'en' ? 'h' : '時') + '"><input id="hx-my-run-m" type="number" min="0" max="59" placeholder="' + (lang === 'en' ? 'm' : '分') + '"><input id="hx-my-run-s" type="number" min="0" max="59" placeholder="' + (lang === 'en' ? 's' : '秒') + '"></div></div>';
  for (let i = 0; i < 8; i++) {
    s += '<div class="fitem" id="hx-stwrap' + i + '"><label>' + lbl[i] + (lang === 'en' ? ' (m / s)' : '（分／秒）') + '</label><div class="timerow"><input id="hx-my-st' + i + '-m" type="number" min="0" max="99" placeholder="' + (lang === 'en' ? 'm' : '分') + '"><input id="hx-my-st' + i + '-s" type="number" min="0" max="59" placeholder="' + (lang === 'en' ? 's' : '秒') + '"></div></div>';
  }
  return s;
}
function hyroxPanel(lang) {
  const en = lang === 'en';
  return `    <div class="panel" id="hyrox-panel" style="margin-bottom:16px">
      <p style="font-size:15px"><strong>${en ? '2 · HYROX podium standards' : '2 · HYROX 頒獎台標準'}</strong> ${en ? 'The running and station times it takes to reach the podium in each group, and how far you are from them.' : '各組別登上頒獎台所需的跑步與分站時間標準，以及你與標準的差距。'}</p>
      <div class="fgrid" style="margin-top:12px">
        <div class="fitem"><label>${en ? 'Category' : '組別'}</label><select id="hx-cat"><option value="pro|M">${en ? 'Men Pro' : '男子單人 Pro'}</option><option value="open|M">${en ? 'Men Open' : '男子單人 Open'}</option><option value="pro|W">${en ? 'Women Pro' : '女子單人 Pro'}</option><option value="open|W">${en ? 'Women Open' : '女子單人 Open'}</option><option value="doubles|M">${en ? 'Men Doubles' : '男子雙人'}</option><option value="doubles|W">${en ? 'Women Doubles' : '女子雙人'}</option><option value="doubles|X">${en ? 'Mixed Doubles' : '混合雙人'}</option><option value="prodoubles|M">${en ? 'Men Pro Doubles' : '男子雙人 Pro'}</option><option value="prodoubles|W">${en ? 'Women Pro Doubles' : '女子雙人 Pro'}</option></select></div>
        <div class="fitem"><label>${en ? 'Age group' : '年齡組'}</label><select id="hx-age">${hxAgeOpts(lang)}</select></div>
      </div>
      <div id="hx-std-body" style="margin-top:12px"></div>
      <p class="p-note">${en ? 'Standards source: official HYROX results.' : '標準來源：HYROX 官方賽果。'}</p>
      <p style="font-size:15px;margin-top:18px"><strong>${en ? 'How far off are you?' : '計算差多少'}</strong></p>
      <div class="fgrid" style="margin-top:10px">
        <div class="fitem"><label>${en ? 'Your total time (h / m / s)' : '你的總時間（時／分／秒）'}</label><div class="timerow"><input id="hx-my-h" type="number" min="0" max="99" placeholder="${en ? 'h' : '時'}"><input id="hx-my-m" type="number" min="0" max="59" placeholder="${en ? 'm' : '分'}"><input id="hx-my-s" type="number" min="0" max="59" placeholder="${en ? 's' : '秒'}"></div></div>
      </div>
      <p style="margin-top:10px"><a href="javascript:void(0)" id="hx-splits-toggle" style="color:var(--accent);font-weight:700;font-size:13.5px">${en ? '+ Add split times (optional)' : '＋ 填入分站時間（選填）'}</a></p>
      <div class="fgrid" id="hx-splits-body" style="display:none;margin-top:6px">${hxSplitInputs(lang)}</div>
      <div style="margin-top:12px"><button type="button" class="btn btn-red" id="hx-btn">${en ? 'Calculate the gap' : '計算差多少'}</button></div>
      <div class="answer" id="hx-out" style="display:none"></div>
      <p style="font-size:15px;margin-top:18px"><strong>${en ? 'Predict my time' : '預測我的時間'}</strong> ${en ? 'Estimate your HYROX total and station times from a running result.' : '以你的跑步成績推算 HYROX 總時間與分站時間。'}</p>
      <div class="fgrid" style="margin-top:10px">
        <div class="fitem"><label>${en ? 'Group' : '組別'}</label><select id="hx-p-sex"><option value="M">${en ? 'Men' : '男子'}</option><option value="W">${en ? 'Women' : '女子'}</option></select></div>
        <div class="fitem"><label>${en ? 'Division' : '級別'}</label><select id="hx-p-div"><option value="pro">Pro</option><option value="open">Open</option></select></div>
        <div class="fitem"><label>${en ? 'Age group' : '年齡組'}</label><select id="hx-p-age">${hxAgeOpts(lang)}</select></div>
        <div class="fitem"><label>${en ? 'Running result' : '跑步成績'}</label><select id="hx-p-dist"><option value="5000">${en ? '5K' : '5 公里'}</option><option value="10000">${en ? '10K' : '10 公里'}</option></select></div>
        <div class="fitem"><label>${en ? 'Time (h / m / s)' : '時間（時／分／秒）'}</label><div class="timerow"><input id="hx-p-t-h" type="number" min="0" max="99" placeholder="${en ? 'h' : '時'}"><input id="hx-p-t-m" type="number" min="0" max="59" placeholder="${en ? 'm' : '分'}"><input id="hx-p-t-s" type="number" min="0" max="59" placeholder="${en ? 's' : '秒'}"></div></div>
      </div>
      <p style="margin-top:10px"><a href="javascript:void(0)" id="hx-p-ergs-toggle" style="color:var(--accent);font-weight:700;font-size:13.5px">${en ? '+ Add erg best times (optional)' : '＋ 填入划船機／滑雪機最佳時間（選填）'}</a></p>
      <div class="fgrid" id="hx-p-ergs-body" style="display:none;margin-top:6px">
        <div class="fitem"><label>${en ? 'Rowing 1000m best (m / s)' : '划船機 1000 米最佳時間（分／秒）'}</label><div class="timerow"><input id="hx-p-row-m" type="number" min="0" max="99" placeholder="${en ? 'm' : '分'}"><input id="hx-p-row-s" type="number" min="0" max="59" placeholder="${en ? 's' : '秒'}"></div></div>
        <div class="fitem"><label>${en ? 'SkiErg 1000m best (m / s)' : '滑雪機 1000 米最佳時間（分／秒）'}</label><div class="timerow"><input id="hx-p-ski-m" type="number" min="0" max="99" placeholder="${en ? 'm' : '分'}"><input id="hx-p-ski-s" type="number" min="0" max="59" placeholder="${en ? 's' : '秒'}"></div></div>
      </div>
      <div style="margin-top:12px"><button type="button" class="btn btn-red" id="hx-p-btn">${en ? 'Predict my time' : '預測時間'}</button></div>
      <div class="answer" id="hx-p-out" style="display:none"></div>
      <p class="p-note">${en ? 'Predictions are calculated by a quantitative model and are estimates for reference only.' : '預測由計量模型計算，僅供參考。'}</p>
    </div>`;
}
const I18N = require('./i18n-subs.js');
function scriptPrefix(lang) {
  const nmEn = (lang === 'en' || lang === 'ko');
  return "var LANG = '" + lang + "'; var EN = " + (lang === 'en' ? 'true' : 'false') + "; var JA = " + (lang === 'ja' ? 'true' : 'false') + "; var KO = " + (lang === 'ko' ? 'true' : 'false') + ";\n"
    + "try { var _lq = document.querySelectorAll('[data-langset]'); for (var _li = 0; _li < _lq.length; _li++) { (function (a) { try { var _u = new URL(location.href); _u.searchParams.set('lang', a.getAttribute('data-langset')); a.setAttribute('href', _u.pathname + _u.search + _u.hash); } catch (e) {} })(_lq[_li]); } } catch (e) {}\n"
    + "try { if (!/[?&]lang=/.test(location.search)) { var _lm = /(?:^|;\\s*)allez_lang=([a-z-]+)(?:;|$)/.exec(document.cookie); if (_lm && (_lm[1] === 'en' || _lm[1] === 'zh') && _lm[1] !== '" + lang + "') { var _lu = new URL(location.href); _lu.searchParams.set('lang', _lm[1]); location.replace(_lu.pathname + _lu.search + _lu.hash); } } } catch (e) {}\n"
    // Wave 14 language persistence: an explicit ?lang= always wins,
    // and in-site navigation must CARRY the current language — before
    // this, nav / footer / card links were bare paths, so following
    // one from an English or Korean page fell back to the cookie (or
    // the Chinese default) and the page "changed language"
    // mid-journey. Internal anchors without a lang parameter get the
    // rendered page's language: once at load (static nav/footer),
    // again after renders (dynamic cards, via allezLangPass calls in
    // render paths), and once more at click time for anything
    // rendered in between. Language-switcher links (data-langset)
    // are exempt — they exist to change the language.
    + "function allezLangHref(h) { try { if (!h || h.charAt(0) !== '/' || h.charAt(1) === '/') return h; if (h.indexOf('/api/') === 0) return h; var _u = new URL(h, location.href); if (_u.searchParams.has('lang')) return h; _u.searchParams.set('lang', LANG); return _u.pathname + _u.search + _u.hash; } catch (e) { return h; } }\n"
    + "function allezLangPass() { try { var _as = document.querySelectorAll('a'); for (var _ai = 0; _ai < _as.length; _ai++) { var _a = _as[_ai]; if (_a.hasAttribute('data-langset')) continue; var _h = _a.getAttribute('href'); if (!_h) continue; var _n = allezLangHref(_h); if (_n !== _h) _a.setAttribute('href', _n); } } catch (e) {} }\n"
    + "allezLangPass();\n"
    + "document.addEventListener('click', function (e) { try { var _a = e.target && e.target.closest ? e.target.closest('a') : null; if (!_a || _a.hasAttribute('data-langset')) return; var _h = _a.getAttribute('href'); if (!_h) return; var _n = allezLangHref(_h); if (_n !== _h) _a.setAttribute('href', _n); } catch (err) {} }, true);\n"
    + (lang === 'ja' ? "function NM(r) { return (r.nameJa || r.nameEn || r.nameZh || ''); }\n" : (lang === 'ko' ? "function NM(r) { return (r.nameKo || r.nameEn || r.nameZh || ''); }\n" : (nmEn ? "function NM(r) { return (r.nameEn || r.nameZh || ''); }\n" : "function NM(r) { return (r.nameZh || r.nameEn || ''); }\n")));
}
const SCRIPT_PREFIX_ZH = scriptPrefix('zh');
const SCRIPT_PREFIX_EN = scriptPrefix('en');
const SCRIPT_TAIL_EN = "\n"
  + "var MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];\n"
  + "REGION_ZH = { hong_kong: 'Hong Kong', macau: 'Macau', japan: 'Japan', taiwan: 'Taiwan', korea: 'South Korea', china: 'China', thailand: 'Thailand', singapore: 'Singapore', malaysia: 'Malaysia', vietnam: 'Vietnam', philippines: 'Philippines', india: 'India', indonesia: 'Indonesia', kazakhstan: 'Kazakhstan', usa: 'United States', canada: 'Canada', mexico: 'Mexico', panama: 'Panama', brazil: 'Brazil', chile: 'Chile', argentina: 'Argentina', peru: 'Peru', ecuador: 'Ecuador', uk: 'United Kingdom', ireland: 'Ireland', france: 'France', germany: 'Germany', spain: 'Spain', portugal: 'Portugal', italy: 'Italy', netherlands: 'Netherlands', denmark: 'Denmark', sweden: 'Sweden', norway: 'Norway', finland: 'Finland', iceland: 'Iceland', switzerland: 'Switzerland', austria: 'Austria', czechia: 'Czechia', poland: 'Poland', latvia: 'Latvia', croatia: 'Croatia', slovenia: 'Slovenia', romania: 'Romania', greece: 'Greece', turkey: 'Turkey', andorra: 'Andorra', australia: 'Australia', new_zealand: 'New Zealand', south_africa: 'South Africa', oman: 'Oman', qatar: 'Qatar', uae: 'UAE', other: 'Other' };\n"
  + "SPORT_ZH = { running: 'Running', athletics: 'Athletics', hyrox: 'HYROX', trail: 'Trail running', triathlon: 'Triathlon', cycling: 'Cycling', swimming: 'Swimming', basketball: 'Basketball', football: 'Football', volleyball: 'Volleyball', handball: 'Handball', ocr: 'Obstacle racing', duathlon: 'Duathlon', aquathlon: 'Aquathlon', ultra: 'Ultrarunning', other: 'Other sports' };\n"
  + "TYPE_ZH = { road: 'Road', trail: 'Trail', track: 'Track', mixed: 'Mixed', other: 'Other' };\n"
  + "WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];\n"
  + "DIST_LABEL = { full: 'Marathon', half: 'Half marathon', '10k': '10K', short: 'Short · Fun run', ultra: 'Ultra · Trail' };\n"
  + "CAL_SPORTS = [{ k: 'all', label: 'All' }, { k: 'running', label: 'Running' }, { k: 'athletics', label: 'Athletics' }, { k: 'trail', label: 'Trail' }, { k: 'triathlon', label: 'Triathlon' }];\n"
  + "var _fxLine = fxLine; fxLine = function (r) { return _fxLine(r).replace('港幣約', '≈').replace('（估算）', '(est.)').replace('匯率以 2026 年 12 月為準', 'rates as of Dec 2026'); };\n"
  + "VENUE_EN = { 'honolulu-marathon-2026': 'Start: Ala Moana Blvd (Queen Street); finish: Kapiolani Park', 'honolulu-marathon-2027': 'Start: Ala Moana Blvd (Queen Street); finish: Kapiolani Park', 'streetathon-neighbourhood-run-2027': 'Start/finish: Tseung Lam Highway cycle track, Tseung Kwan O', 'streetathon-inclusion-run-2027': 'Start/finish: Lung Wo Road, Central', 'nara-marathon-2026': 'Start: Rohto Field Nara (Konoike Athletic Stadium); Nara-Tenri course', 'mt-fuji-international-marathon-2026': 'Lake Kawaguchi, Funatsu shore (Lake Kawaguchi-Lake Saiko loop course)', 'taipei-marathon-2026': 'Starts at Taipei City Hall plaza; finishes at Taipei Stadium (marathon)', 'chiang-mai-marathon-2026': 'Start: Tha Phae Gate', 'xiamen-marathon-2027': 'Start/finish: Xiamen International Conference & Exhibition Center', 'bangkok-marathon-2027': 'Start/finish: Sanam Chai Road (beside the Grand Palace); early-morning start (marathon 00:30)', 'kyoto-marathon-2027': 'Starts at Nishikyogoku Athletic Park stadium; finishes in front of Heian Shrine', 'osaka-marathon-2027': 'Starts in front of the Osaka Prefectural Government building; finishes at Osaka Castle Park', 'tokyo-marathon-2027': 'Starts in front of the Tokyo Metropolitan Government Building; finishes at Gyoko-dori, Tokyo Station', 'nagoya-womens-marathon-2027': 'Start and finish: Vantelin Dome Nagoya', 'wan-jin-shi-marathon-2027': 'Start/finish at Pacific Hot Spring Hotel, Emerald Bay, Wanli, New Taipei City; course through Wanli, Jinshan and Shimen', 'paris-marathon-2027': 'Start: Champs-Elysees; finish: Avenue Foch', 'rotterdam-marathon-2027': 'Start: Schiedamsedijk (by the Erasmus Bridge); finish: Coolsingel', 'boston-marathon-2027': 'Start: Hopkinton; finish: Boylston Street, Boston (Copley Square)', 'london-marathon-2027': 'Start: Greenwich / Blackheath; finish: The Mall', 'berlin-marathon-2027': 'Start: Strasse des 17. Juni (near the Brandenburg Gate)', 'chicago-marathon-2027': 'Start/finish: Grant Park', 'amsterdam-marathon-2027': 'Start/finish: Olympic Stadium', 'nyc-marathon-2027': 'Start: Fort Wadsworth, Staten Island; finish: Central Park', 'valencia-marathon-2027': 'Valencia, Spain', 'hkaaa-preseason-trial-2027': 'Wan Chai Sports Ground', 'tcaa-open-championships-r1-2027': 'Wan Chai Sports Ground', 'hkaaa-easy-sports-2027': 'Wan Chai Sports Ground', 'lcsd-kwun-tong-athletics-2027': 'Kowloon Bay Sports Ground', 'hkgsa-division3-sc-part2-2027': 'Shing Mun Valley Swimming Pool', 'hkgsa-age-group-sc-champs-2027': 'Victoria Park Swimming Pool', 'trihk-aquathlon-1-2027': 'Hong Kong Sports Institute', 'run-with-love-2027': 'Hong Kong Science Park', 'uci-track-world-cup-hk-2027': 'Hong Kong Velodrome, Tseung Kwan O', 'kanazawa-marathon-2027': 'Kanazawa, Ishikawa, Japan', 'kobe-marathon-2027': 'Kobe, Hyogo, Japan', 'fukuoka-marathon-2027': 'Fukuoka City to Itoshima, Fukuoka, Japan', 'hokkaido-marathon-2027': 'Sapporo, Hokkaido, Japan', 'singapore-marathon-2027': 'Singapore city centre', 'melbourne-marathon-2027': 'Melbourne, Australia', 'cebu-marathon-2027': 'Start and finish: SM Seaside City Cebu Grounds (the course crosses the CCLEX bridge)', 'dubai-marathon-2027': 'Marathon start: Umm Suqeim Road; 10K & 4K start: Al Sufouh Road', 'mumbai-marathon-2027': 'Start and finish: to be announced (TBD)' };\n";
const SCRIPT_TAIL_CN = "\n"
  + "REGION_ZH = { hong_kong: '香港', japan: '日本', taiwan: '台湾', korea: '韩国', china: '中国', thailand: '泰国', singapore: '新加坡', malaysia: '马来西亞', vietnam: '越南', philippines: '菲律宾', india: '印度', indonesia: '印尼', kazakhstan: '哈薩克', usa: '美国', canada: '加拿大', mexico: '墨西哥', panama: '巴拿马', brazil: '巴西', chile: '智利', argentina: '阿根廷', peru: '秘鲁', ecuador: '厄瓜多尔', uk: '英国', ireland: '爱尔蘭', france: '法国', germany: '德国', spain: '西班牙', portugal: '葡萄牙', italy: '意大利', netherlands: '荷蘭', denmark: '丹麦', sweden: '瑞典', norway: '挪威', finland: '芬蘭', iceland: '冰島', switzerland: '瑞士', austria: '奧地利', czechia: '捷克', poland: '波蘭', latvia: '拉脱維亞', croatia: '克罗地亞', slovenia: '斯洛文尼亞', romania: '罗马尼亞', greece: '希臘', turkey: '土耳其', andorra: '安道尔', australia: '澳洲', new_zealand: '紐西蘭', south_africa: '南非', oman: '阿曼', qatar: '卡塔尔', uae: '阿联酋' };\n"
  + "SPORT_ZH = { running: '跑步', trail: '越野', athletics: '田径', hyrox: 'HYROX', triathlon: '三铁', cycling: '单车', swimming: '游泳', basketball: '篮球', football: '足球', volleyball: '排球', handball: '手球', other: '其他' };\n"
  + "TYPE_ZH = { road: '路跑', trail: '越野跑', track: '田径场', other: '其他' };\n"
  + "WD = ['日', '一', '二', '三', '四', '五', '六'];\n"
  + "DIST_LABEL = { full: '全马', half: '半马', '10k': '10K', short: '短途・欢乐跑', ultra: '超马・越野' };\n"
  + "CAL_SPORTS = [{ k: 'all', label: '全部' }, { k: 'running', label: '跑步' }, { k: 'athletics', label: '田径' }, { k: 'trail', label: '越野' }, { k: 'triathlon', label: '三铁' }];\n"
  + "var _fxLine = fxLine; fxLine = function (r) { return _fxLine(r).replace('港幣約', '港币约').replace('匯率以 2026 年 12 月為準', '汇率以 2026 年 12 月为准') };\n";
const SCRIPT_TAIL_KO = "\n"
  + "REGION_ZH = { hong_kong: '홍콩', macau: '마카오', japan: '일본', taiwan: '대만', korea: '한국', china: '중국', thailand: '태국', singapore: '싱가포르', malaysia: '말레이시아', vietnam: '베트남', philippines: '필리핀', india: '인도', indonesia: '인도네시아', kazakhstan: '카자흐스탄', usa: '미국', canada: '캐나다', mexico: '멕시코', panama: '파나마', brazil: '브라질', chile: '칠레', argentina: '아르헨티나', peru: '페루', ecuador: '에콰도르', uk: '영국', ireland: '아일랜드', france: '프랑스', germany: '독일', spain: '스페인', portugal: '포르투갈', italy: '이탈리아', netherlands: '네덜란드', denmark: '덴마크', sweden: '스웨덴', norway: '노르웨이', finland: '핀란드', iceland: '아이슬란드', switzerland: '스위스', austria: '오스트리아', czechia: '체코', poland: '폴란드', latvia: '라트비아', croatia: '크로아티아', slovenia: '슬로베니아', romania: '루마니아', greece: '그리스', turkey: '튀르키예', andorra: '안도라', australia: '호주', new_zealand: '뉴질랜드', south_africa: '남아프리카공화국', oman: '오만', qatar: '카타르', uae: '아랍에미리트', other: '기타' };\n"
  + "SPORT_ZH = { running: '러닝', athletics: '육상', hyrox: 'HYROX', trail: '트레일 러닝', triathlon: '트라이애슬론', cycling: '사이클링', swimming: '수영', basketball: '농구', football: '축구', volleyball: '배구', handball: '핸드볼', ocr: '장애물 레이스', duathlon: '듀애슬론', aquathlon: '아쿠아슬론', ultra: '울트라 러닝', other: '기타 종목' };\n"
  + "TYPE_ZH = { road: '로드', trail: '트레일', track: '트랙', mixed: '혼합', other: '기타' };\n"
  + "WD = ['일', '월', '화', '수', '목', '금', '토'];\n"
  + "DIST_LABEL = { full: '마라톤', half: '하프 마라톤', '10k': '10K', short: '단거리 · 펀런', ultra: '울트라 · 트레일' };\n"
  + "CAL_SPORTS = [{ k: 'all', label: '전체' }, { k: 'running', label: '러닝' }, { k: 'athletics', label: '육상' }, { k: 'trail', label: '트레일' }, { k: 'triathlon', label: '트라이애슬론' }];\n"
  + "var _fxLine = fxLine; fxLine = function (r) { return _fxLine(r).replace('港幣約', '약').replace('（估算）', '(추정)').replace('匯率以 2026 年 12 月為準', '환율은 2026년 12월 기준') };\n"
  + "VENUE_EN = { 'honolulu-marathon-2026': 'Start: Ala Moana Blvd (Queen Street); finish: Kapiolani Park', 'honolulu-marathon-2027': 'Start: Ala Moana Blvd (Queen Street); finish: Kapiolani Park', 'streetathon-neighbourhood-run-2027': 'Start/finish: Tseung Lam Highway cycle track, Tseung Kwan O', 'streetathon-inclusion-run-2027': 'Start/finish: Lung Wo Road, Central', 'nara-marathon-2026': 'Start: Rohto Field Nara (Konoike Athletic Stadium); Nara-Tenri course', 'mt-fuji-international-marathon-2026': 'Lake Kawaguchi, Funatsu shore (Lake Kawaguchi-Lake Saiko loop course)', 'taipei-marathon-2026': 'Starts at Taipei City Hall plaza; finishes at Taipei Stadium (marathon)', 'chiang-mai-marathon-2026': 'Start: Tha Phae Gate', 'xiamen-marathon-2027': 'Start/finish: Xiamen International Conference & Exhibition Center', 'bangkok-marathon-2027': 'Start/finish: Sanam Chai Road (beside the Grand Palace); early-morning start (marathon 00:30)', 'kyoto-marathon-2027': 'Starts at Nishikyogoku Athletic Park stadium; finishes in front of Heian Shrine', 'osaka-marathon-2027': 'Starts in front of the Osaka Prefectural Government building; finishes at Osaka Castle Park', 'tokyo-marathon-2027': 'Starts in front of the Tokyo Metropolitan Government Building; finishes at Gyoko-dori, Tokyo Station', 'nagoya-womens-marathon-2027': 'Start and finish: Vantelin Dome Nagoya', 'wan-jin-shi-marathon-2027': 'Start/finish at Pacific Hot Spring Hotel, Emerald Bay, Wanli, New Taipei City; course through Wanli, Jinshan and Shimen', 'paris-marathon-2027': 'Start: Champs-Elysees; finish: Avenue Foch', 'rotterdam-marathon-2027': 'Start: Schiedamsedijk (by the Erasmus Bridge); finish: Coolsingel', 'boston-marathon-2027': 'Start: Hopkinton; finish: Boylston Street, Boston (Copley Square)', 'london-marathon-2027': 'Start: Greenwich / Blackheath; finish: The Mall', 'berlin-marathon-2027': 'Start: Strasse des 17. Juni (near the Brandenburg Gate)', 'chicago-marathon-2027': 'Start/finish: Grant Park', 'amsterdam-marathon-2027': 'Start/finish: Olympic Stadium', 'nyc-marathon-2027': 'Start: Fort Wadsworth, Staten Island; finish: Central Park', 'valencia-marathon-2027': 'Valencia, Spain', 'hkaaa-preseason-trial-2027': 'Wan Chai Sports Ground', 'tcaa-open-championships-r1-2027': 'Wan Chai Sports Ground', 'hkaaa-easy-sports-2027': 'Wan Chai Sports Ground', 'lcsd-kwun-tong-athletics-2027': 'Kowloon Bay Sports Ground', 'hkgsa-division3-sc-part2-2027': 'Shing Mun Valley Swimming Pool', 'hkgsa-age-group-sc-champs-2027': 'Victoria Park Swimming Pool', 'trihk-aquathlon-1-2027': 'Hong Kong Sports Institute', 'run-with-love-2027': 'Hong Kong Science Park', 'uci-track-world-cup-hk-2027': 'Hong Kong Velodrome, Tseung Kwan O', 'kanazawa-marathon-2027': 'Kanazawa, Ishikawa, Japan', 'kobe-marathon-2027': 'Kobe, Hyogo, Japan', 'fukuoka-marathon-2027': 'Fukuoka City to Itoshima, Fukuoka, Japan', 'hokkaido-marathon-2027': 'Sapporo, Hokkaido, Japan', 'singapore-marathon-2027': 'Singapore city centre', 'melbourne-marathon-2027': 'Melbourne, Australia', 'cebu-marathon-2027': 'Start and finish: SM Seaside City Cebu Grounds (the course crosses the CCLEX bridge)', 'dubai-marathon-2027': 'Marathon start: Umm Suqeim Road; 10K & 4K start: Al Sufouh Road', 'mumbai-marathon-2027': 'Start and finish: to be announced (TBD)' };\n";
const SCRIPT_TAIL_JA = "\n"
  + "REGION_ZH = { hong_kong: '香港', macau: 'マカオ', japan: '日本', taiwan: '台湾', korea: '韓国', china: '中国', thailand: 'タイ', singapore: 'シンガポール', malaysia: 'マレーシア', vietnam: 'ベトナム', philippines: 'フィリピン', india: 'インド', indonesia: 'インドネシア', kazakhstan: 'カザフスタン', usa: 'アメリカ', canada: 'カナダ', mexico: 'メキシコ', panama: 'パナマ', brazil: 'ブラジル', chile: 'チリ', argentina: 'アルゼンチン', peru: 'ペルー', ecuador: 'エクアドル', uk: 'イギリス', ireland: 'アイルランド', france: 'フランス', germany: 'ドイツ', spain: 'スペイン', portugal: 'ポルトガル', italy: 'イタリア', netherlands: 'オランダ', denmark: 'デンマーク', sweden: 'スウェーデン', norway: 'ノルウェー', finland: 'フィンランド', iceland: 'アイスランド', switzerland: 'スイス', austria: 'オーストリア', czechia: 'チェコ', poland: 'ポーランド', latvia: 'ラトビア', croatia: 'クロアチア', slovenia: 'スロベニア', romania: 'ルーマニア', greece: 'ギリシャ', turkey: 'トルコ', andorra: 'アンドラ', australia: 'オーストラリア', new_zealand: 'ニュージーランド', south_africa: '南アフリカ', oman: 'オマーン', qatar: 'カタール', uae: 'UAE', other: 'その他' };\n"
  + "SPORT_ZH = { running: 'ランニング', athletics: '陸上', hyrox: 'HYROX', trail: 'トレイルランニング', triathlon: 'トライアスロン', cycling: 'サイクリング', swimming: '水泳', basketball: 'バスケットボール', football: 'サッカー', volleyball: 'バレーボール', handball: 'ハンドボール', ocr: '障害物レース', duathlon: 'デュアスロン', aquathlon: 'アクアスロン', ultra: 'ウルトラランニング', other: 'その他の競技' };\n"
  + "TYPE_ZH = { road: 'ロード', trail: 'トレイル', track: 'トラック', mixed: '混合', other: 'その他' };\n"
  + "WD = ['日', '月', '火', '水', '木', '金', '土'];\n"
  + "DIST_LABEL = { full: 'マラソン', half: 'ハーフマラソン', '10k': '10K', short: '短距離・ファンラン', ultra: 'ウルトラ・トレイル' };\n"
  + "CAL_SPORTS = [{ k: 'all', label: 'すべて' }, { k: 'running', label: 'ランニング' }, { k: 'athletics', label: '陸上' }, { k: 'trail', label: 'トレイル' }, { k: 'triathlon', label: 'トライアスロン' }];\n"
  + "var _fxLine = fxLine; fxLine = function (r) { return _fxLine(r).replace('港幣約', '約').replace('（估算）', '（推定）').replace('匯率以 2026 年 12 月為準', '為替レートは2026年12月時点') };\n"
  + "VENUE_EN = { 'honolulu-marathon-2026': 'Start: Ala Moana Blvd (Queen Street); finish: Kapiolani Park', 'honolulu-marathon-2027': 'Start: Ala Moana Blvd (Queen Street); finish: Kapiolani Park', 'streetathon-neighbourhood-run-2027': 'Start/finish: Tseung Lam Highway cycle track, Tseung Kwan O', 'streetathon-inclusion-run-2027': 'Start/finish: Lung Wo Road, Central', 'nara-marathon-2026': 'Start: Rohto Field Nara (Konoike Athletic Stadium); Nara-Tenri course', 'mt-fuji-international-marathon-2026': 'Lake Kawaguchi, Funatsu shore (Lake Kawaguchi-Lake Saiko loop course)', 'taipei-marathon-2026': 'Starts at Taipei City Hall plaza; finishes at Taipei Stadium (marathon)', 'chiang-mai-marathon-2026': 'Start: Tha Phae Gate', 'xiamen-marathon-2027': 'Start/finish: Xiamen International Conference & Exhibition Center', 'bangkok-marathon-2027': 'Start/finish: Sanam Chai Road (beside the Grand Palace); early-morning start (marathon 00:30)', 'kyoto-marathon-2027': 'Starts at Nishikyogoku Athletic Park stadium; finishes in front of Heian Shrine', 'osaka-marathon-2027': 'Starts in front of the Osaka Prefectural Government building; finishes at Osaka Castle Park', 'tokyo-marathon-2027': 'Starts in front of the Tokyo Metropolitan Government Building; finishes at Gyoko-dori, Tokyo Station', 'nagoya-womens-marathon-2027': 'Start and finish: Vantelin Dome Nagoya', 'wan-jin-shi-marathon-2027': 'Start/finish at Pacific Hot Spring Hotel, Emerald Bay, Wanli, New Taipei City; course through Wanli, Jinshan and Shimen', 'paris-marathon-2027': 'Start: Champs-Elysees; finish: Avenue Foch', 'rotterdam-marathon-2027': 'Start: Schiedamsedijk (by the Erasmus Bridge); finish: Coolsingel', 'boston-marathon-2027': 'Start: Hopkinton; finish: Boylston Street, Boston (Copley Square)', 'london-marathon-2027': 'Start: Greenwich / Blackheath; finish: The Mall', 'berlin-marathon-2027': 'Start: Strasse des 17. Juni (near the Brandenburg Gate)', 'chicago-marathon-2027': 'Start/finish: Grant Park', 'amsterdam-marathon-2027': 'Start/finish: Olympic Stadium', 'nyc-marathon-2027': 'Start: Fort Wadsworth, Staten Island; finish: Central Park', 'valencia-marathon-2027': 'Valencia, Spain', 'hkaaa-preseason-trial-2027': 'Wan Chai Sports Ground', 'tcaa-open-championships-r1-2027': 'Wan Chai Sports Ground', 'hkaaa-easy-sports-2027': 'Wan Chai Sports Ground', 'lcsd-kwun-tong-athletics-2027': 'Kowloon Bay Sports Ground', 'hkgsa-division3-sc-part2-2027': 'Shing Mun Valley Swimming Pool', 'hkgsa-age-group-sc-champs-2027': 'Victoria Park Swimming Pool', 'trihk-aquathlon-1-2027': 'Hong Kong Sports Institute', 'run-with-love-2027': 'Hong Kong Science Park', 'uci-track-world-cup-hk-2027': 'Hong Kong Velodrome, Tseung Kwan O', 'kanazawa-marathon-2027': 'Kanazawa, Ishikawa, Japan', 'kobe-marathon-2027': 'Kobe, Hyogo, Japan', 'fukuoka-marathon-2027': 'Fukuoka City to Itoshima, Fukuoka, Japan', 'hokkaido-marathon-2027': 'Sapporo, Hokkaido, Japan', 'singapore-marathon-2027': 'Singapore city centre', 'melbourne-marathon-2027': 'Melbourne, Australia', 'cebu-marathon-2027': 'Start and finish: SM Seaside City Cebu Grounds (the course crosses the CCLEX bridge)', 'dubai-marathon-2027': 'Marathon start: Umm Suqeim Road; 10K & 4K start: Al Sufouh Road', 'mumbai-marathon-2027': 'Start and finish: to be announced (TBD)' };\n";

const EN_SUBS = [
  // wave 11 partial-entry badge/chip/share — before generic pairs
  [">部分組別接受報名</span>", ">Some distances open</span>"],
  ["return '<span class=\"dlchip dl-tbc\">' + (bare ? '截止日期' : '部分組別接受報名 · 截止日期') + (r.tbcKind === 'unannounced' ? '：官方未公布' : '：待核實') + '</span>';",
   "return '<span class=\"dlchip dl-tbc\">' + (bare ? 'Deadline' : 'Some distances open · deadline') + (r.tbcKind === 'unannounced' ? ': not yet announced' : ': verification pending') + '</span>';"],
  ["'部分組別仍可報名'", "'Some distances are still open'"],
  // name display: English-first in EN mode
  ["r.nameZh || r.nameEn || ''", "NM(r)"],
  ["'<div class=\"en\">' + esc(r.nameEn) + '</div>'", "'<div class=\"en\">' + esc(r.nameZh) + '</div>'"],
  // date formats
  ["function fmtMD(dstr) { if (!dstr) return ''; var p = dstr.split('-'); return Number(p[1]) + '月' + Number(p[2]) + '日'; }",
   "function fmtMD(dstr) { if (!dstr) return ''; var p = dstr.split('-'); return Number(p[2]) + ' ' + MON_EN[Number(p[1]) - 1]; }"],
  ["return Number(p[0]) + '年' + Number(p[1]) + '月' + Number(p[2]) + '日';",
   "return Number(p[2]) + ' ' + MON_EN[Number(p[1]) - 1] + ' ' + Number(p[0]);"],
  ["return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';",
   "return d.getDate() + ' ' + MON_EN[d.getMonth()] + ' ' + d.getFullYear();"],
  ["var h = t.getHours(); var ap = h < 12 ? '上午' : '下午';", "var h = t.getHours(); var ap = h < 12 ? 'am' : 'pm';"],
  ["return t.getFullYear() + '年' + (t.getMonth() + 1) + '月' + t.getDate() + '日 ' + ap + h12 + ':' + mm;",
   "return t.getDate() + ' ' + MON_EN[t.getMonth()] + ' ' + t.getFullYear() + ', ' + h12 + ':' + mm + ' ' + ap;"],
  ["Number(p[1]) + ' 月</div>", "MON_EN[Number(p[1]) - 1] + '</div>"],
  ["o.textContent = p[0] + '年' + Number(p[1]) + '月';", "o.textContent = MON_EN[Number(p[1]) - 1] + ' ' + p[0];"],
  ["document.getElementById('cal-title').textContent = CAL.y + ' 年 ' + (CAL.m + 1) + ' 月';",
   "document.getElementById('cal-title').textContent = MON_EN[CAL.m] + ' ' + CAL.y;"],
  ["var head = Number(p[1]) + '月' + Number(p[2]) + '日';", "var head = Number(p[2]) + ' ' + MON_EN[Number(p[1]) - 1];"],
  ["var wd = ['一', '二', '三', '四', '五', '六', '日'];", "var wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];"],
  ["' /公里'", "' /km'"],
  // badges, chips, TBA
  ["'<span class=\"badge b-open\">接受報名</span>'", "'<span class=\"badge b-open\">Entries open</span>'"],
  ["'<span class=\"badge b-open\">抽籤中</span>'", "'<span class=\"badge b-open\">Ballot open</span>'"],
  ["'<span class=\"badge b-tbc\">尚未開報</span>'", "'<span class=\"badge b-tbc\">Not yet open</span>'"],
  ["'<span class=\"badge b-tbc\">官方未公布</span>'", "'<span class=\"badge b-tbc\">Not yet announced</span>'"],
  ["'<span class=\"badge b-tbc\">待核實</span>'", "'<span class=\"badge b-tbc\">Verification pending</span>'"],
  ["function dlLabel(r) { if (r.deadlineLabelZh) return r.deadlineLabelZh; return (r.entryType === 'ballot' || headlineIsBallotClose(r)) ? '抽籤截止' : '報名截止'; }",
   "function dlLabel(r) { if (r.deadlineLabelEn || r.deadlineLabelZh) return r.deadlineLabelEn || r.deadlineLabelZh; return (r.entryType === 'ballot' || headlineIsBallotClose(r)) ? 'Ballot closes' : 'Entry closes'; }"],
  ["return '<span class=\"dlchip dl-amber\">' + (r.entryType === 'ballot' ? '抽籤' : '報名') + ' ' + fmtMDW(od) + openTimeTxt(r) + (d0 === 0 ? ' 今日開始' : ' 開始 · 還有 ' + d0 + ' 日') + noOpenT + '</span>';",
   "return '<span class=\"dlchip dl-amber\">' + (r.entryType === 'ballot' ? 'Ballot' : 'Entry') + ' opens ' + fmtMDW(od) + openTimeTxt(r) + (d0 === 0 ? ' today' : ' · ' + d0 + (d0 === 1 ? ' day' : ' days') + ' to go') + noOpenT + '</span>';"],
  ["return '<span class=\"dlchip\">' + (r.entryType === 'ballot' ? '抽籤' : '報名') + ' ' + fmtMDW(od) + openTimeTxt(r) + ' 開始' + noOpenT + '</span>';",
   "return '<span class=\"dlchip\">' + (r.entryType === 'ballot' ? 'Ballot' : 'Entry') + ' opens ' + fmtMDW(od) + openTimeTxt(r) + noOpenT + '</span>';"],
  ["return '<span class=\"dlchip dl-tbc\">' + (p === 'ballot-open' ? '抽籤進行中' : '接受報名中') + ' · 截止日期' + (r.tbcKind === 'unannounced' ? '：官方未公布' : '：待核實') + '</span>';",
   "return '<span class=\"dlchip dl-tbc\">' + (p === 'ballot-open' ? 'Ballot in progress' : 'Entries open') + ' · deadline' + (r.tbcKind === 'unannounced' ? ': not yet announced' : ': verification pending') + '</span>';"],
  ["return '<span class=\"dlchip dl-grey\">已截止 · ' + fmtMDW(dlDate) + dlT + '</span>';",
   "return '<span class=\"dlchip dl-grey\">Closed · ' + fmtMDW(dlDate) + dlT + '</span>';"],
  ["return '<span class=\"dlchip dl-warn\">今日' + dlLabel(r) + ' · ' + fmtMDW(dlDate) + dlT + '</span>';",
   "return '<span class=\"dlchip dl-warn\">' + dlLabel(r) + ' today · ' + fmtMDW(dlDate) + dlT + '</span>';"],
  ["'<span class=\"dlchip dl-tbc\">開報日期：官方未公布</span>'", "'<span class=\"dlchip dl-tbc\">Opening date: not yet announced</span>'"],
  ["'<span class=\"dlchip dl-tbc\">截止：官方未公布</span>'", "'<span class=\"dlchip dl-tbc\">Deadline: not yet announced</span>'"],
  ["'<span class=\"dlchip dl-tbc\">截止：待核實</span>'", "'<span class=\"dlchip dl-tbc\">Deadline: verification pending</span>'"],
  ["return '<span class=\"dlchip dl-warn\">' + dlLabel(r) + '：還有 ' + d + ' 日 · ' + fmtMDW(dlDate) + dlT + '</span>';",
   "return '<span class=\"dlchip dl-warn\">' + dlLabel(r) + ': ' + d + (d === 1 ? ' day' : ' days') + ' left · ' + fmtMDW(dlDate) + dlT + '</span>';"],
  ["return '<span class=\"dlchip dl-amber\">' + dlLabel(r) + '：還有 ' + d + ' 日 · ' + fmtMDW(dlDate) + dlT + '</span>';",
   "return '<span class=\"dlchip dl-amber\">' + dlLabel(r) + ': ' + d + (d === 1 ? ' day' : ' days') + ' left · ' + fmtMDW(dlDate) + dlT + '</span>';"],
  ["return '<span class=\"dlchip dl-amber\">今個月' + dlLabel(r) + ' · ' + fmtMDW(dlDate) + dlT + '</span>';",
   "return '<span class=\"dlchip dl-amber\">' + dlLabel(r) + ' this month · ' + fmtMDW(dlDate) + dlT + '</span>';"],
  ["return '<span class=\"dlchip\">' + dlLabel(r) + ' ' + fmtMDW(dlDate) + dlT + '</span>';",
   "return '<span class=\"dlchip\">' + dlLabel(r) + ' ' + fmtMDW(dlDate) + dlT + '</span>';"],

  ["<div class=\"n fd\">今日</div>", "<div class=\"n fd\">Today</div>"],
  ["<div class=\"n fd\" style=\"color:var(--warn-text)\">今日</div>", "<div class=\"n fd\" style=\"color:var(--warn-text)\">Today</div>"],
  ["<div class=\"u\">截止</div>", "<div class=\"u\">deadline</div>"],
  ["' · 比賽 ' + (r.startDate ? fmtMDW(r.startDate) : '日期：' + dateTbc(r))", "' · Race ' + (r.startDate ? fmtMDW(r.startDate) : '日期：' + dateTbc(r))"],
  ["暫時未有重點賽事資料。", "No featured race data yet."],
  ["；結果公布：", "; results: "],
  [">已截止</span>", ">Closed</span>"],
  ["已截止 · '", "Closed · '"],
  ["截止：待公佈", "Deadline: TBA"],
  ["'日期待公佈'", "'Date TBA'"],
  ["dd === null ? '日期待核實'", "dd === null ? 'Date: verification pending'"],
  ["賽期<br>待公佈", "Date<br>TBA"],
  ["待公佈", "TBA"],
  ["return '<span class=\"dlchip dl-warn\">還有 ' + d + ' 日截止</span>';",
   "return '<span class=\"dlchip dl-warn\">Closes in ' + d + (d === 1 ? ' day' : ' days') + '</span>';"],
  ["今個月截止 · '", "Closes this month · '"],
  ["'<span class=\"dlchip\">截止 '", "'<span class=\"dlchip\">Deadline '"],
  ["' · 截止 '", "' · deadline '"],
  ["'（還有 ' + dleft + ' 日）'", "' (' + dleft + (dleft === 1 ? ' day' : ' days') + ' left)'"],
  ["'（今日截止）'", "' (closes today)'"],
  // card chrome
  ["'<span class=\"badge b-ok\">你已報名</span>'", "'<span class=\"badge b-ok\">You entered</span>'"],
  ["'<span class=\"badge b-tbc\">想報名</span>'", "'<span class=\"badge b-tbc\">On my list</span>'"],
  ["· 你已報名，還有 ' + dd + ' 日</span>", "· You entered — ' + dd + (dd === 1 ? ' day' : ' days') + ' to go</span>"],
  ["· ' + dd + ' 日後</span>", "· in ' + dd + (dd === 1 ? ' day' : ' days') + '</span>"],
  ["· 今日</span>", "· Today</span>"],
  ["'<button class=\"btn ' + (wantOn ? 'btn-ok' : 'btn-line') + '\" data-want=\"' + key + '\">' + (wantOn ? '✓ 想報名' : '想報名') + '</button>'",
   "'<button class=\"btn ' + (wantOn ? 'btn-ok' : 'btn-line') + '\" data-want=\"' + key + '\">' + (wantOn ? '✓ Saved' : 'Save') + '</button>'"],
  ["(wantOn ? '✓ 想報名' : '想報名')", "(wantOn ? '✓ Saved' : 'Save')"],
  ["(entOn ? '✓ 已報名' : '已報名')", "(entOn ? '✓ Entered' : 'I entered')"],
  ["data-detail=\"' + key + '\">詳情</button>", "data-detail=\"' + key + '\">Details</button>"],
  [">報名</button>", ">Enter</button>"],
  ["data-asktoggle=\"' + key + '\">提問</button>", "data-asktoggle=\"' + key + '\">Ask</button>"],
  ["data-cmttoggle=\"' + key + '\">留言</button>", "data-cmttoggle=\"' + key + '\">Comments</button>"],
  ["data-sharemenu=\"' + key + '\">分享 ▾</button>", "data-sharemenu=\"' + key + '\">Share ▾</button>"],
  ["data-share=\"' + key + '\">分享連結</button>", "data-share=\"' + key + '\">Share link</button>"],
  ["data-sharecard=\"' + key + '\">分享圖卡</button>", "data-sharecard=\"' + key + '\">Share card</button>"],
  ["data-washare=\"' + key + '\">WhatsApp 分享</button>", "data-washare=\"' + key + '\">WhatsApp Share</button>"],
  [">渣馬專頁 →</a>", ">SCHKM page →</a>"],
  ["官方詳情 ↗", "Official details ↗"],
  [">去報名 ↗</a>", ">Enter now ↗</a>"],
  ["style=\"text-decoration:none\">去報名</a>", "style=\"text-decoration:none\">Enter now</a>"],
  [">詳情</a>", ">Details</a>"],
  // field labels via field()
  ["function field(k, v, raw) { if (!v) return ''; return '<div class=\"field ' + (FIELD_CLS[k] || '') + '\"><span class=\"k\">' + k + '</span>",
   "function field(k, v, raw) { if (!v) return ''; var LK = { '日期': 'Date', '地點': 'Venue', '主辦': 'Organiser', '組別': 'Categories', '費用': 'Entry fee', '報名': 'How to enter', '開報': 'Entry opens', '抽籤': 'Ballot', '獎金': 'Prize money', '備註': 'Notes', '截止': 'Deadline', '下一輪': 'Next round', '起跑': 'Start', '上屆情況': 'Last edition', '認證': 'Certification', '達標': 'Qualifying', '爬升': 'Elevation gain', '氣溫': 'Weather' }; return '<div class=\"field ' + (FIELD_CLS[k] || '') + '\"><span class=\"k\">' + (EN ? (LK[k] || k) : k) + '</span>"],
  // detail / guide / sources
  ["'<p>請去官方頁面看報名詳情。</p>'", "'<p>See the official page for entry details.</p>'"],
  [">官方頁面 ↗</a>", ">Official page ↗</a>"],
  [">官方頁面 ' + (i + 1)", ">Official page ' + (i + 1)"],
  ["'來源：<a href=\"'", "'Source: <a href=\"'"],
  ["\">官方網站</a>", "\">Official site</a>"],
  ["'來源：主辦單位公布'", "'Source: organiser announcement'"],
  ["(verifiedShown(r) ? ' · 資料核實：' + esc(fmtDateYMD(verifiedShown(r))) : ' · 資料核實：待核實')",
   "(verifiedShown(r) ? ' · Data verified: ' + esc(fmtDateYMD(verifiedShown(r))) : ' · Data verified: verification pending')"],
  ["資料核實：待核實", "Data verified: verification pending"],
  ["function dateTbc(r) { return entryPhase(r) === 'unannounced' ? '官方未公布' : '待核實'; }",
   "function dateTbc(r) { return entryPhase(r) === 'unannounced' ? 'Not yet announced' : 'Verification pending'; }"],
  ["'日期：' + dateTbc(r)", "'Date: ' + dateTbc(r)"],
  ["賽期<br>' + dateTbc(r)", "Date<br>' + dateTbc(r)"],
  [">深度資料</div>", ">In-depth</div>"],
  ["相片：", "Photo: "],
  // ask box
  ["placeholder=\"問問這場比賽（例如：外國人能報名嗎？）\"", "placeholder=\"Ask about this race (e.g. can overseas runners enter?)\""],
  ["data-ask=\"' + key + '\">提問</button>", "data-ask=\"' + key + '\">Ask</button>"],
  ["搜尋中…", "Searching…"],
  ["出了問題：", "Something went wrong: "],
  ["未知錯誤", "unknown error"],
  ["連線出了問題，請再試。", "Connection problem — please try again."],
  // reviews
  ["<div class=\"cmt-title\">留言</div>",
   "<div class=\"cmt-title\">Comments</div><p class=\"p-note\" style=\"margin-bottom:8px\">Comments are written by local participants in Chinese.</p>"],
  [">參加過？留一句即可</div>", ">Took part? Leave a line.</div>"],
  ["<div class=\"cmtchips\"><button type=\"button\" class=\"cmtchip\" data-cmtchip=\"最辛苦的是\" data-cmtkey=\"' + key + '\">最辛苦的是…</button><button type=\"button\" class=\"cmtchip\" data-cmtchip=\"大會安排\" data-cmtkey=\"' + key + '\">大會安排…</button><button type=\"button\" class=\"cmtchip\" data-cmtchip=\"下年會／不會再參加，因為\" data-cmtkey=\"' + key + '\">下年會否再參加…</button></div>",
   "<div class=\"cmtchips\"><button type=\"button\" class=\"cmtchip\" data-cmtchip=\"The toughest part was\" data-cmtkey=\"' + key + '\">The toughest part…</button><button type=\"button\" class=\"cmtchip\" data-cmtchip=\"Event arrangements\" data-cmtkey=\"' + key + '\">Arrangements…</button><button type=\"button\" class=\"cmtchip\" data-cmtchip=\"I would / would not take part again next year, because\" data-cmtkey=\"' + key + '\">Again next year?…</button></div>"],
  ["data-cmtpost=\"' + key + '\">留言</button>", "data-cmtpost=\"' + key + '\">Post</button>"],
  [">加評分（可選）▾</button>", ">Add ratings (optional) ▾</button>"],
  // cmtBoxHtml lead + chips (wave 5): the lead and the chip buttons are
  // built in JS vars, so the older whole-block pairs no longer match;
  // pair the current snippets.
  ["'參加過？留一句即可'", "'Took part? Leave a line.'"],
  ["data-cmtchip=\"最辛苦的是\" data-cmtkey=\"' + key + '\">最辛苦的是…</button>", "data-cmtchip=\"The toughest part was\" data-cmtkey=\"' + key + '\">The toughest part…</button>"],
  ["data-cmtchip=\"大會安排\" data-cmtkey=\"' + key + '\">大會安排…</button>", "data-cmtchip=\"Event arrangements\" data-cmtkey=\"' + key + '\">Arrangements…</button>"],
  ["data-cmtchip=\"下年會／不會再參加，因為\" data-cmtkey=\"' + key + '\">下年會否再參加…</button>", "data-cmtchip=\"I would / would not take part again next year, because\" data-cmtkey=\"' + key + '\">Again next year?…</button>"],
  ["data-cmtchip=\"我支持\" data-cmtkey=\"' + key + '\">我支持…</button>", "data-cmtchip=\"I back\" data-cmtkey=\"' + key + '\">I back…</button>"],
  ["data-cmtchip=\"最難忘的一區是\" data-cmtkey=\"' + key + '\">最難忘的一區…</button>", "data-cmtchip=\"The most memorable section was\" data-cmtkey=\"' + key + '\">Most memorable section…</button>"],
  ["data-cmtchip=\"今年看點是\" data-cmtkey=\"' + key + '\">今年看點…</button>", "data-cmtchip=\"This year\\'s highlight is\" data-cmtkey=\"' + key + '\">This year\\'s highlight…</button>"],
  ["'<div class=\"dsrc\">來源：'", "'<div class=\"dsrc\">Source: '"],
  ["data-useful=\"' + esc(c.id) + '\">推'", "data-useful=\"' + esc(c.id) + '\">Useful'"],
  ["btn.textContent = '推' + (d.useful", "btn.textContent = 'Useful' + (d.useful"],
  ["data-reply=\"' + esc(c.id) + '\" data-replykey=\"' + esc(key) + '\">回覆</button>", "data-reply=\"' + esc(c.id) + '\" data-replykey=\"' + esc(key) + '\">Reply</button>"],
  ["data-replypost=\"' + esc(c.id) + '\" data-replykey=\"' + esc(key) + '\">回覆</button>", "data-replypost=\"' + esc(c.id) + '\" data-replykey=\"' + esc(key) + '\">Reply</button>"],
  ["placeholder=\"回覆一句就得\"", "placeholder=\"Write a one-line reply\""],
  ["(mode === 'top' ? ' class=\"on\"' : '') + '>熱門</button>", "(mode === 'top' ? ' class=\"on\"' : '') + '>Top</button>"],
  ["(mode === 'new' ? ' class=\"on\"' : '') + '>最新</button>", "(mode === 'new' ? ' class=\"on\"' : '') + '>Newest</button>"],
  ["這場已經結束 — 感覺如何？", "This one is over — how was it?"],
  [">留一句</button>", ">Leave a line</button>"],
  ["placeholder=\"你的名字（不填則顯示「參加者」）\"", "placeholder=\"Your name (shown as Participant if left blank)\""],
  [">標籤（可選）</option>", ">Tag (optional)</option>"],
  [">邊段最甘（可選）</option>", ">Toughest part (optional)</option>"],
  ["✓ 已核實參賽", "✓ Verified entry"],
  ["最甘：", "Toughest: "],
  [">完成</option>", ">Finished</option>"],
  [">第一次參加</option>", ">First time taking part</option>"],
  [">志願者</option>", ">Volunteer</option>"],
  [">你的成績（可選，供其他人參考）</option>", ">Your result (optional, helps other participants)</option>"],
  [">前三名</option>", ">Top 3</option>"],
  [">前十名</option>", ">Top 10</option>"],
  [">前 50 名</option>", ">Top 50</option>"],
  [">順利完成</option>", ">Finished</option>"],
  [">不便透露</option>", ">Prefer not to say</option>"],
  [">整體評分（可選）</span>", ">Overall rating (optional)</span>"],
  ["' 星\">★</button>'", "' stars\">★</button>'"],
  ["subPick(key, 'course', '場地')", "subPick(key, 'course', 'Venue')"],
  ["subPick(key, 'water', '補給')", "subPick(key, 'water', 'Refreshments')"],
  ["subPick(key, 'bags', '配套')", "subPick(key, 'bags', 'Support & facilities')"],
  ["subPick(key, 'transport', '交通')", "subPick(key, 'transport', 'Transport')"],
  ["{ course: '場地', water: '補給', bags: '配套', transport: '交通' }", "{ course: 'Venue', water: 'Refreshments', bags: 'Support & facilities', transport: 'Transport' }"],
  ["placeholder=\"最辛苦的部分、安排如何、下年會否再參加 — 一句即可\"", "placeholder=\"The toughest part, the arrangements, whether you would take part again — one line is enough\""],
  [">加相（可選）<input", ">Add a photo (optional)<input"],
  ["上載相片的話，我授權 ALLEZ 使用這張相（不勾選就不要加相）。", "If I upload a photo, I give ALLEZ permission to use it. (If you do not tick this, do not add a photo.)"],
  ["留言會即時公開。說你的經歷即可；不要人身攻擊、粗口或貼連結，不要貼個人資料。",
   "Comments are published immediately. Just share your experience; no personal attacks, profanity or links, and please do not post personal details."],
  ["參賽後感會於比賽後開放予參賽者分享。", "Runner reviews open to participants after race day."],
  ["'請先寫下一句。'", "'Write a line first.'"],
  ["'已上載相片 — 勾選授權格才能刊登，或不要加相。'", "'You added a photo — tick the permission box to publish, or remove the photo.'"],
  ["'刊登中…'", "'Posting…'"],
  ["'多謝你的留言！'", "'Thanks for your comment!'"],
  ["'已加相 — 記得剔授權格。'", "'Photo added — remember to tick the permission box.'"],
  ["'這張相無法讀取，請試另一張。'", "'That photo could not be read — try another.'"],
  ["尚無參賽後感。", "No runner reviews yet."],
  ["參加者評分 <span class=\"stars\">", "Participant rating <span class=\"stars\">"],
  [" / 5（' + d.ratingCount + ' 個評分）", " / 5 (' + d.ratingCount + ' ratings)"],
  ["'（' + d.ratingCount + ' 則留言）'", "' (' + d.ratingCount + ' comments)'"],
  ["分項評分總覽</strong>：", "Category averages</strong>: "],
  ["'（' + s.count + ' 人評）'", "' (' + s.count + ' ratings)'"],
  ["參賽者相片 — 由上載者授權 ALLEZ 使用", "Participant photos — used with the uploaders\\' permission"],
  ["alt=\"參賽者上載的相片\"", "alt=\"Photo uploaded by a participant\""],
  ["留言暫時無法載入，請稍後再試。", "Comments could not be loaded — please try later."],
  ["載入中…", "Loading…"],
  // wave 4: remaining comment-box + share gaps in EN mode (option
  // values stay Chinese — they are stored data; only labels change)
  ["\">頭段</option>", "\">Opening section</option>"],
  ["\">中段</option>", "\">Middle section</option>"],
  ["\">尾段</option>", "\">Final section</option>"],
  ["\">補給</option>", "\">Aid stations</option>"],
  ["\">天氣</option>", "\">Weather</option>"],
  ["\">其他</option>", "\">Other</option>"],
  ["<button type=\"button\" class=\"cmtchip\" data-cmtchip=\"我支持\" data-cmtkey=\"' + key + '\">我支持…</button><button type=\"button\" class=\"cmtchip\" data-cmtchip=\"最難忘的一區是\" data-cmtkey=\"' + key + '\">最難忘的一區…</button><button type=\"button\" class=\"cmtchip\" data-cmtchip=\"今年看點是\" data-cmtkey=\"' + key + '\">今年看點…</button>",
   "<button type=\"button\" class=\"cmtchip\" data-cmtchip=\"The team I back is\" data-cmtkey=\"' + key + '\">The team I back…</button><button type=\"button\" class=\"cmtchip\" data-cmtchip=\"The most memorable section was\" data-cmtkey=\"' + key + '\">Most memorable section…</button><button type=\"button\" class=\"cmtchip\" data-cmtchip=\"This year\\'s highlight is\" data-cmtkey=\"' + key + '\">This year\\'s highlight…</button>"],
  ["支持的隊伍、最難忘的一區、今年看點 — 一句即可", "The team you back, the most memorable section, this year\\'s highlight — one line is enough"],
  ["id=\"p-share-btn\">分享我的推介卡</button>", "id=\"p-share-btn\">Share my picks card</button>"],
  // reminder box
  ["不想錯過截止日期？留下電郵登記提醒 — 我們將於截止前約一星期及前一日以電郵通知，共兩封；如登記時已不足一星期，會盡快補寄較早的一封。", "Do not miss the deadline — sign up with your email: we will remind you by email about a week before and 1 day before it, two emails in total; if you sign up with less than a week to go, the earlier reminder follows as soon as possible."],
  ["placeholder=\"你的 email\"", "placeholder=\"Your email\""],
  [">登記</button>", ">Sign up</button>"],
  ["'請先填 email。'", "'Enter your email first.'"],
  ["'儲存中…'", "'Saving…'"],
  ["'<div class=\"rt\">已登記 — 我們將於截止前約一星期及前一日以電郵通知。</div>'", "'<div class=\"rt\">Signed up — we will remind you about a week before and 1 day before the deadline.</div>'"],
  // toolbar / list
  ["+ ' / ' + RACES.length + ' 場'", "+ ' / ' + RACES.length + ' races'"],
  ["'顯示 '", "'Showing '"],
  ["document.getElementById('races-title').textContent = m === 'curated' ? '今季精選' : '賽事';",
   "document.getElementById('races-title').textContent = m === 'curated' ? 'This season\\'s picks' : 'Races';"],
  ["'精選準則：資料齊全（費用、截止日期、地點、報名方法）而且仍可報名；香港賽事須獲認可，有套票的海外賽事亦入選。'", "'How picks are chosen: complete details (fee, deadline, venue, entry method) with entries still open; Hong Kong races must also carry recognised backing, and overseas races with a travel package are included.'"],
  ["'全部賽事 — 最新消息以官方公布為準。'", "'All races — check official announcements for the latest.'"],
  ["document.getElementById('tb-toggle-label').textContent = open ? '收起' : '展開';",
   "document.getElementById('tb-toggle-label').textContent = open ? 'Collapse' : 'Expand';"],
  ["this.textContent = open ? '收起 ▴' : '多填幾項，推介更準（可跳過）▾';",
   "this.textContent = open ? 'Show less ▴' : 'Add more for better matches (optional) ▾';"],
  // my list
  ["'<p style=\"font-size:14px\">尚未記錄賽事 — 在賽事卡或賽事頁點按「想報名／已報名」，就會記錄在這裡，自動倒數截止日期。</p>'",
   "'<p style=\"font-size:14px\">Nothing saved yet — tap \"Want to enter / I entered\" on a race card or race page, and it will be saved here with a countdown to its deadline.</p>'"],
  [">編輯精選 — 點按「想報名」加入清單</div>", ">Editor\\'s picks — tap \"Want to enter\" to save</div>"],
  ["去<a href=\"/races\" style=\"color:var(--accent);font-weight:700\">賽事頁</a>看全部賽事。",
   "See all races on the <a href=\"/races\" style=\"color:var(--accent);font-weight:700\">races page</a>."],
  ["'<div class=\"mine-gt\">已報名 — 你的倒數</div>'", "'<div class=\"mine-gt\">Entered — your countdown</div>'"],
  ["(dd === 0 ? '今日' : '已完賽')", "(dd === 0 ? 'Today' : 'Finished')"],
  ["dd + '<small> 日後</small>'", "dd + '<small>' + (dd === 1 ? ' day to go' : ' days to go') + '</small>'"],
  [">未分級</option>", ">No grade</option>"],
  [">A 賽事（主目標）</option>", ">A race (main goal)</option>"],
  [">B 賽事</option>", ">B race</option>"],
  [">C 賽事</option>", ">C race</option>"],
  ["匯出行事曆（.ics）", "Export calendar (.ics)"],
  ["訂閱截止日曆", "Subscribe to deadline calendar"],
  ["'<div class=\"mine-gt\" style=\"margin-top:16px\">想報名</div>'", "'<div class=\"mine-gt\" style=\"margin-top:16px\">Want to enter</div>'"],
  [">轉做已報名</button>", ">Mark as entered</button>"],
  [">移除</button>", ">Remove</button>"],
  ["個人檔案已記錄。<a href=\"/match\" style=\"color:var(--accent);font-weight:700\">去幫我選重新選擇 →</a>",
   "Your profile is saved. <a href=\"/match\" style=\"color:var(--accent);font-weight:700\">Pick again in Race Finder →</a>"],
  // PB gap panel
  ["'<span style=\"color:var(--ok,#1a7f37);font-weight:800\">已達標</span>（快 ' + fmtTime(goal - pb) + '）'",
   "'<span style=\"color:var(--ok,#1a7f37);font-weight:800\">Qualified</span> (by ' + fmtTime(goal - pb) + ')'"],
  ["'<span style=\"font-weight:800\">還差 ' + fmtTime(pb - goal) + '</span>（每公里約快 ' + Math.round((pb - goal) / km) + ' 秒）'",
   "'<span style=\"font-weight:800\">' + fmtTime(pb - goal) + ' to go</span> (about ' + Math.round((pb - goal) / km) + ' sec/km faster)'"],
  ["達標時間 '", "Standard '"],
  ["' · 平均 '", "' · avg pace '"],
  ["你的 PB '", "Your PB '"],
  ["門檻來源與「差多少」計數機一樣：百傑門檻（hktop100.run 整理）、渣馬挑戰組（《渣打香港馬拉松 2027 條款及細則》，按你的年齡組別）。",
   "Standards are the same as the gap calculator: the Top 100 thresholds (compiled by hktop100.run) and the SCHKM Challenge Group standards (Standard Chartered Hong Kong Marathon 2027 Terms & Conditions), for your age group."],
  ["讀到你的 PB，但還需要性別（與渣馬挑戰組的年齡組別）才能對照 — 在下面補上。",
   "We have your PB — add your group (and age group for the SCHKM standards) below to compare."],
  ["未有可對照的 PB — 在下面輸入你的最佳時間，即可對照百傑門檻與渣馬挑戰組達標線。還沒有 PB？去<a href=\"/match\" style=\"color:var(--accent);font-weight:700\">幫我選</a>填寫你的水平。",
   "No PB to compare yet — enter your best times below to check them against the Top 100 thresholds and the SCHKM Challenge Group standards. No PB yet? Tell us your level in <a href=\"/match\" style=\"color:var(--accent);font-weight:700\">Race Finder</a>."],
  [">按你的 PB 對照</div>", ">Against your PB</div>"],
  ["<label>組別</label><select id=\"pbg-sex\">", "<label>Group</label><select id=\"pbg-sex\">"],
  [">選組別</option>", ">Choose</option>"],
  [">男子</option>", ">Men</option>"],
  [">女子</option>", ">Women</option>"],
  [">年齡組別（比賽日歲數，渣馬挑戰組用）</label>", ">Age group (age on race day, for SCHKM standards)</label>"],
  ["'34 歲或以下'", "'34 or under'"],
  ["'35–39 歲'", "'35–39'"],
  ["'40–44 歲'", "'40–44'"],
  ["'45–49 歲'", "'45–49'"],
  ["'50–54 歲'", "'50–54'"],
  ["'55–59 歲'", "'55–59'"],
  ["'60–64 歲'", "'60–64'"],
  ["'65–69 歲'", "'65–69'"],
  ["'70 歲或以上'", "'70 or over'"],
  ["PB_DISTS.map(function (d) { return '<div class=\"fitem\"><label>' + d.zh + ' PB（時／分／秒）</label>' + tInputs(d.k) + '</div>'; }).join('')",
   "PB_DISTS.map(function (d) { return '<div class=\"fitem\"><label>' + ({ marathon: 'Marathon', half: 'Half marathon', '10k': '10K' })[d.k] + ' PB (h / m / s)</label>' + tInputs(d.k) + '</div>'; }).join('')"],
  ["placeholder=\"時\"", "placeholder=\"h\""],
  ["placeholder=\"分\"", "placeholder=\"m\""],
  ["placeholder=\"秒\"", "placeholder=\"s\""],
  [">儲存並對照</button>", ">Save & compare</button>"],
  ["gapRow('香港長跑百傑入榜門檻（' + d.zh + '）', d.zh,", "gapRow('Hong Kong Top 100 qualifying threshold (' + ({ '全馬': 'Marathon', '半馬': 'Half marathon', '10K': '10K' })[d.zh] + ')', d.zh,"],
  ["gapRow('渣打香港馬拉松 2027 挑戰組（' + d.zh + '）', d.zh,", "gapRow('SCHKM 2027 Challenge Group (' + ({ '全馬': 'Marathon', '半馬': 'Half marathon', '10K': '10K' })[d.zh] + ')', d.zh,"],
  // gap calculator output
  ["goalName = '香港長跑百傑入榜門檻';", "goalName = 'Hong Kong Top 100 qualifying threshold';"],
  ["goalName = '渣打馬拉松 2027 挑戰組達標時間';", "goalName = 'SCHKM 2027 Challenge Group qualifying time';"],
  ["goalName = '你的自訂目標';", "goalName = 'Your custom target';"],
  ["var head = goalName + '（' + distName + '・' + (sex === 'male' ? '男子' : '女子') + '）：' + fmtTime(goal) + '，即是平均 ' + fmtPace(goal / km) + '。';",
   "var head = goalName + ' (' + distName + ' · ' + (sex === 'male' ? 'Men' : 'Women') + '): ' + fmtTime(goal) + ', average pace ' + fmtPace(goal / km) + '.';"],
  ["out.textContent = '輸入你的 PB 時間（與目標時間）才能計算。';", "out.textContent = 'Enter your PB (and target time) to calculate.';"],
  ["' 已經快過門檻 '", "' is already inside the standard by '"],
  ["' — 達標了，恭喜！下一步：看看哪場認可賽事適合你再跑快一點。'", "' — you qualify. Next: find a recognised race and push it further.'"],
  ["'，還差 '", "', gap '"],
  ["'，即是每公里要快約 '", "', about '"],
  ["' 秒。不用一次全部追回 — 逐季收窄，千里之行，始於足下。'", "' sec/km faster. No need to close it all at once — narrow it season by season.'"],
  // beginner wizard
  ["? '按你的答案，這幾場適合你現在試：' : ''", "? 'Based on your answers, these suit you best right now:' : ''"],
  ["按你的答案，暫時未有完全適合的比賽 — 可更改答案，或到<a href=\"/races\" style=\"color:var(--accent);font-weight:700\">賽事頁</a>瀏覽。",
   "No race fully matches your answers yet — change an answer, or browse the <a href=\"/races\" style=\"color:var(--accent);font-weight:700\">races page</a>."],
  ["暫時未有適合新手的香港比賽，可去<a href=\"/races\" style=\"color:var(--accent);font-weight:700\">賽事頁</a>瀏覽。",
   "No beginner-friendly Hong Kong races right now — browse the <a href=\"/races\" style=\"color:var(--accent);font-weight:700\">races page</a>."],
  // countdown
  ["' · 比賽日 '", "' · race day '"],
  ["<div class=\"u\">日後截止</div>", "<div class=\"u\">days left</div>"],
  ["暫時沒有已核實的報名日期。", "No verified entry dates right now."],
  // calendar
  ["'按你的個人檔案，高亮的是適合你的賽事。<a href=\"/match\" style=\"color:var(--accent);font-weight:700\">改檔案 →</a>'",
   "'Based on your profile, the highlighted races suit you. <a href=\"/match\" style=\"color:var(--accent);font-weight:700\">Edit profile →</a>'"],
  ["'填寫 3 項個人資料，適合你的賽事會在日曆亮起。<a href=\"/match\" style=\"color:var(--accent);font-weight:700\">去填 →</a>'",
   "'Add a few profile details and the races that suit you will light up here. <a href=\"/match\" style=\"color:var(--accent);font-weight:700\">Add details →</a>'"],
  ["title=\"報名截止\"", "title=\"Entry deadline\""],
  [" — 沒有賽事。", " — no races."],
  [">報名截止日 · 比賽 '", ">Entry deadline · race day '"],
  // rankings
  ["這個運動暫時未有榜單連結。", "No leaderboard links for this sport yet."],
  ["<span class=\"tb-label\">項目</span>", "<span class=\"tb-label\">Event</span>"],
  ["<span class=\"tb-label\">組別</span>", "<span class=\"tb-label\">Group</span>"],
  ["<th>名次</th><th>運動員</th><th>成績</th><th>日期 · 賽事 · 地點</th>", "<th>Rank</th><th>Athlete</th><th>Result</th><th>Date · Race · Venue</th>"],
  [">去官方來源 →</span>", ">Official source →</span>"],
  ["'<p class=\"rk-src\">來源：<a href=\"'", "'<p class=\"rk-src\">Source: <a href=\"'"],
  ["榜單暫時無法載入，請稍後再試。", "Leaderboards could not be loaded — please try later."],
  // predictor
  ["<th>項目</th><th>預測時間</th><th>合理範圍</th><th>平均配速</th>", "<th>Event</th><th>Predicted time</th><th>Range</th><th>Avg pace</th>"],
  ["<th>天氣調整後</th><th>天氣影響</th>", "<th>Weather-adjusted</th><th>Weather effect</th>"],
  ["'你的成績'", "'Your result'"],
  ["'估算基準'", "'Estimate base'"],
  ["天氣調整按所選天氣計算：氣溫 ", "Weather adjustment uses your selected conditions: temperature "],
  ["°C、相對濕度 ", "°C, humidity "],
  ["%、風速 ", "%, wind "],
  [" km/h。一般天氣下以上面「預測時間」為準。", " km/h. In neutral conditions, use the predicted times above."],
  ["先輸入你的成績時間。", "Enter your race time first."],
  ["兩項測試的數字似乎不合常理，請確認輸入的是全力測試距離。", "Those test numbers look implausible — check that you entered all-out test distances."],
  ["12 分鐘測試距離似乎不合常理，請確認輸入。", "That 12-minute distance looks implausible — please check it."],
  ["這個成績時間似乎不合常理，請確認輸入。", "That result time looks implausible — please check it."],
  ["輸入的 PB 時間似乎不合常理，請確認輸入。", "That PB looks implausible — please check it."],
  ["輸入的目標時間似乎不合常理，請確認輸入。", "That target time looks implausible — please check it."],
  ["只填 3 分鐘測試未能計算 — 請同時填上 12 分鐘測試的距離。", "The 3-minute test alone is not enough — please also enter your 12-minute test distance."],
  ["請填組數（至少 3 組）、每組距離與平均時間。", "Enter reps (at least 3), distance per rep and average rep time."],
  ["請輸入至少 15 分鐘的節奏跑距離與時間。", "Enter a threshold run of at least 15 minutes (distance and time)."],
  ["正在取得香港天氣…", "Fetching Hong Kong weather…"],
  ["已填入香港目前天氣。", "Current Hong Kong weather filled in."],
  ["未能取得天氣資料，可手動輸入。", "Could not fetch weather — enter it manually."],
  ["'＋ 增加一項成績（更準）'", "'+ Add a second result (more accurate)'"],
  ["'－ 收起第二項成績'", "'- Hide the second result'"],
  ["'＋ 天氣調整（5 公里或以上）'", "'+ Weather adjustment (5K and up)'"],
  ["'－ 收起天氣調整'", "'- Hide weather adjustment'"],
  // profile / match client
  ["'運動不限'", "'Any sport'"],
  ["(p.goal || '未跑過')", "(p.goal || 'Never raced')"],
  ["bits.push('PB／水平：' + p.level);", "bits.push('PB / level: ' + p.level);"],
  ["bits.push('預算：' + p.budget);", "bits.push('Budget: ' + p.budget);"],
  ["bits.push('地區：' + (REGION_ZH[p.region] || p.region));", "bits.push('Region: ' + (REGION_ZH[p.region] || p.region));"],
  ["bits.push('目標：' + p.target);", "bits.push('Goal: ' + p.target);"],
  ["'想找教練／跑班'", "'Wants a coach / running class'"],
  ["'我們記錄了你的資料：'", "'Your saved details: '"],
  [".replace('我們記錄了你的資料：', '')", ".replace('Your saved details: ', '')"],
  ["'對照中…'", "'Matching…'"],
  ["'幫我選 — 適合我的比賽'", "'Race Finder — races that suit me'"],
  ["'ALLEZ 幫我選為我選了這幾場，你也試試：'", "'ALLEZ Race Finder picked these races for me — try it:'"],
  ["title: 'ALLEZ 幫我選'", "title: 'ALLEZ Race Finder'"],
  // misc
  ["你已經登記了渣馬提醒 — 有下屆報名消息會以電郵通知你。", "You are signed up for SCHKM reminders — we will email you when entries for the next edition open."],
  [">全部運動</button>", ">All sports</button>"],
  ["(r.startDate || '待定')", "(r.startDate || 'TBA')"],
  ["'賽事資料載入失敗，請重新整理頁面。'", "'Race data failed to load — please refresh the page.'"],
  ["'<div class=\"empty\">賽事資料載入失敗，請重新整理頁面。</div>'", "'<div class=\"empty\">Race data failed to load — please refresh the page.</div>'"],
  ["找不到這場賽事。", "Race not found."],
  ["? '還來得及報名' :", "? 'entries still open' :"],
  ["? '報名已經截止，留意下屆' :", "? 'entries have closed — look to the next edition' :"],
  [": '報名詳情留意官方公布');", ": 'see official announcements for entry details');"],
  ["'我看中了這場比賽：'", "'I have my eye on this race: '"],
  ["'）— ' + hook + '。一起去？詳情在 ALLEZ：'", "') — ' + hook + '. Join me? Details on ALLEZ:'"],
  ["'（' + when +", "'(' + when +"],
  ["'（比賽日）'", "' (race day)'"],
  ["'（報名截止）'", "' (entry deadline)'"],
  ["暫時未有精選賽事，去<a href=\"/races\" style=\"color:var(--accent);font-weight:700\">賽事頁</a>看全部。",
   "No featured races right now — see all on the <a href=\"/races\" style=\"color:var(--accent);font-weight:700\">races page</a>."],
  ["searchEl.value = '接力'; F.q = '接力';", "searchEl.value = 'relay'; F.q = 'relay';"],
  // calculator → profile bridge
  ["將你輸入的時間存入個人履歷", "Save these times to your profile"],
  ["存入後，你的清單與推薦會按這些時間計算。", "Once saved, your list and recommendations use these times."],
  ["id=\"calc-bridge-go\">存入履歷</button>", "id=\"calc-bridge-go\">Save to profile</button>"],
  ["id=\"calc-bridge-no\">不用了</button>", "id=\"calc-bridge-no\">Not now</button>"],
  ["以下時間由計算機帶入 — 核對後按儲存即可。", "The times below were carried over from the calculator — check them, then save."],
  ["下一步：<a href=\"/match\" style=\"color:var(--accent);font-weight:700\">看你的個人推薦 →</a>", "Next step: <a href=\"/match\" style=\"color:var(--accent);font-weight:700\">See your personal recommendations →</a>"],
  ["function fmtMDW(dstr) { var t = new Date(dstr + 'T12:00:00'); return fmtDateYMD(dstr) + '（' + WD[t.getDay()] + '）'; }",
   "function fmtMDW(dstr) { var t = new Date(dstr + 'T12:00:00'); return fmtDateYMD(dstr) + ' (' + WD[t.getDay()] + ')'; }"],
  ["資料核實：", "Data verified: "],
  ["'去抽籤 ↗'", "'Enter the ballot ↗'"],
  ["'去報名 ↗'", "'Enter now ↗'"],
  ["'報名詳情'", "'Entry details'"],
  [" · 比賽日 ", " · Race day "],
  ["時間上已達標", "Meets the standard on time"],
  ["；須於 2025 年 1 月 1 日至 2026 年 8 月 31 日期間內做出）", "; must be run between 1 Jan 2025 and 31 Aug 2026)"],
  ["支持哪一隊？留一句即可", "Which team are you backing? Leave a line"],
  ["尚無人留言 — 支持哪一隊？留第一句。", "No comments yet — which team are you backing? Leave the first line."],
  ['data-cmtchip="我支持"', 'data-cmtchip="I support"'],
  [">我支持…</button>", ">I support…</button>"],
  ['data-cmtchip="最難忘的一區是"', 'data-cmtchip="The most memorable leg was"'],
  [">最難忘的一區…</button>", ">Most memorable leg…</button>"],
  ['data-cmtchip="今年看點是"', 'data-cmtchip="The highlight this year is"'],
  [">今年看點…</button>", ">The highlight this year…</button>"],
  ["支持的隊伍、最難忘的一區、今年看點 — 一句即可", "Your team, the most memorable leg, the highlight of the year — one line is enough"],

];

function buildScript(lang) {
  if (lang === 'en') {
    let s = SCRIPT_SRC;
    for (const pair of EN_SUBS) s = s.split(pair[0]).join(pair[1]);
    return SCRIPT_PREFIX_EN + s + SCRIPT_TAIL_EN;
  }
  if (lang === 'zh-cn' || lang === 'ko' || lang === 'ja') {
    const subs = lang === 'zh-cn' ? I18N.CN_SUBS : lang === 'ko' ? I18N.KO_SUBS : I18N.JA_SUBS;
    const tail = lang === 'zh-cn' ? SCRIPT_TAIL_CN : lang === 'ko' ? SCRIPT_TAIL_KO : SCRIPT_TAIL_JA;
    let s = SCRIPT_SRC;
    for (const pair of subs) s = s.split(pair[0]).join(pair[1]);
    return scriptPrefix(lang) + s + tail;
  }
  return SCRIPT_PREFIX_ZH + SCRIPT_SRC;
}
function applyServerSubs(html, lang) {
  const pairs = I18N.SERVER_SUBS[lang === 'zh-cn' ? 'cn' : lang];
  if (!pairs) return html;
  for (const p of pairs) html = html.split(p[0]).join(p[1]);
  return html;
}
const SCRIPT = SCRIPT_PREFIX_ZH + SCRIPT_SRC;
module.exports = { CSS: CSS, SCRIPT: SCRIPT, buildScript: buildScript, localize: applyServerSubs, sitebar: sitebar, head: head, page: page, FOOTER: FOOTER, footerFor: footerFor, CALC_PANEL: CALC_PANEL, calcPanel: calcPanel, PRED_PANEL: PRED_PANEL, predPanel: predPanel, hyroxPanel: hyroxPanel, qualPanel: qualPanel };

