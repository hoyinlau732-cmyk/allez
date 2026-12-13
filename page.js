// ALLEZ frontend — multi-page restructure (2026-12-13).
// The old single-page module now re-exports the hub page so existing
// consumers keep working: partners.js / trust.js lift the shared <style>
// from it, and anything still requiring './page' gets the hub. All pages
// are built by pages.js from shell.js (shared CSS + script + chrome).
module.exports = require('./pages').hub;
