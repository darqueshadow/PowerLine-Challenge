/* ===========================================================================
   printer.js — THE C64 CORNER'S PRINTER                            2026-12-24

   Andrew: "if a print command is typed, can it be printed out both on screen,
   and on the printer?" What a typed PRINT, LIST or RUN writes on the C64's
   screen comes out here too. emulator/emu.js ("THE PRINTER") decides what that
   is and sends the rows (cat:print); this file only prints them.

   WHERE: over the Artwork frame, which is wide enough to read 40 columns by.
   It is not there until something prints. Selecting a game, or TEAR OFF, puts
   the artwork back. CORNER ONLY, and not in full screen (the crates are hidden).
   MOUSE ONLY, and nothing in it takes the keyboard: that belongs to the C64.
     · click the paper: a large copy, to read; click again to put it back
     · the wheel: back through the printout
   The letters are the C64's own, dot for dot, from the machine's character ROM.
   No image files; the printer is drawn in CSS (cat.css, "THE PRINTER").
   ========================================================================= */
(function () {
  "use strict";
  var COLS = 40, MARGIN = 20, W = COLS * 8 + MARGIN * 2, PITCH = 10;   /* in dots */
  /* Andrew, 2026-12-24, after seeing it on the page: no printer paper beside the C64 ("other than what is already
     showing for the game list"), "show it only when going back to the habitat". So the page draws nothing and only
     keeps what was printed, for the Habitat's desk printer. true puts the printer back over the Artwork frame. */
  var ON_PAGE = false;
  var STORE = "c64:printout", KEEP_LINES = 200;
  var KEEP = 500;                       /* rows of paper, and rows waiting */
  var host = null, cv, ctx, head, tear;
  var rows = [], queue = [], font = null, line = null, raf = 0, last = 0, back = 0, k = 2;
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function make(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function build() {
    var shot = document.getElementById("detail-shot");
    if (!shot) return false;
    host = make("div", "c64-printer"); host.id = "c64-printer"; host.hidden = true;
    host.setAttribute("role", "img"); host.setAttribute("aria-label", "Printer");
    var sheet = make("div", "c64-printer__paper"); cv = make("canvas"); ctx = cv.getContext("2d"); sheet.appendChild(cv);
    sheet.title = "Click to read it larger; the wheel goes back through the printout";
    var roller = make("div", "c64-printer__roller"); head = make("i"); roller.appendChild(head);
    var body = make("div", "c64-printer__body"), plate = make("div", "c64-printer__plate");
    plate.appendChild(make("b", "", "MPS 801"));
    tear = make("button", "c64-printer__tear", "Tear off"); tear.type = "button"; tear.tabIndex = -1; tear.title = "Clear the paper and show the artwork again";
    plate.appendChild(tear); plate.appendChild(make("span", "c64-printer__light")); body.appendChild(plate);
    host.appendChild(sheet); host.appendChild(roller); host.appendChild(body);
    shot.parentNode.insertBefore(host, shot.nextSibling);
    /* the keyboard stays with the C64 */
    host.addEventListener("mousedown", function (e) { e.preventDefault(); });
    sheet.addEventListener("click", function () { host.classList.toggle("is-big"); back = 0; fit(); });
    sheet.addEventListener("wheel", function (e) { e.preventDefault(); back = Math.max(0, Math.min(Math.max(0, rows.length - 4), back + (e.deltaY < 0 ? 3 : -3))); paint(); }, { passive: false });
    tear.addEventListener("click", function () { rows = []; queue = []; line = null; hide(); });
    /* a click anywhere else puts the large copy away; the click still does its own job */
    document.addEventListener("click", function (e) { if (!host.contains(e.target)) small(); }, true);
    window.addEventListener("resize", function () { if (!host.hidden) fit(); });
    return true;
  }

  /* the canvas in whole dots, at least as fine as the screen shows it */
  function fit() {
    var r = cv.parentNode.getBoundingClientRect(); if (!r.width) return;
    k = Math.max(1, Math.ceil(r.width / W * (window.devicePixelRatio || 1)));
    cv.width = W * k; cv.height = Math.ceil(r.height / r.width * W) * k;
    paint();
  }
  function glyphs(row, y, upTo) {
    var c, j, b, code, bits;
    for (c = 0; c < COLS && c * 8 < upTo; c++) {
      code = row[c]; if (code === 32) continue;
      for (j = 0; j < 8; j++) {
        bits = font ? font[(code & 127) * 8 + j] : 0; if (code & 128) bits ^= 255;
        for (b = 0; b < 8; b++) if (bits & (128 >> b) && c * 8 + b < upTo) ctx.fillRect((MARGIN + c * 8 + b) * k, (y + j) * k, k, k);
      }
    }
  }
  function plain(row, y) {              /* no character ROM found: ordinary letters */
    var t = "", c, v; for (c = 0; c < COLS; c++) { v = row[c] & 127; t += v === 0 ? "@" : v < 27 ? String.fromCharCode(v + 64) : v < 64 ? String.fromCharCode(v) : " "; }
    ctx.font = 8 * k + "px monospace"; ctx.textBaseline = "top"; ctx.fillText(t, MARGIN * k, y * k);
  }
  /* the newest row sits just above the roller; `line` is being printed, and feeds up when it is done */
  function paint() {
    if (!ctx || !cv.width) return;
    var H = cv.height / k, feed = line ? line.feed : 1, total = rows.length, i, y, s;
    ctx.fillStyle = "#f5f1e3"; ctx.fillRect(0, 0, cv.width, cv.height);
    /* green bars and holes belong to the paper, so they travel with it */
    s = Math.max(0, total - 1 - back + feed) * PITCH;
    ctx.fillStyle = "#cfe8d3"; for (y = H - (s % 40); y > -20; y -= 40) ctx.fillRect(14 * k, Math.round(y * k), (W - 28) * k, 20 * k);
    if (s % 40 > 20) ctx.fillRect(14 * k, Math.round((H - (s % 40) + 40) * k), (W - 28) * k, 20 * k);
    ctx.fillStyle = "#2b2d33";
    for (i = total - 1 - back, y = H - 4 - PITCH * feed; i >= 0 && y > -8; i--, y -= PITCH) {
      var part = line && i === total - 1 ? Math.floor(line.done * COLS * 8) : COLS * 8;
      if (font) glyphs(rows[i], y, part); else if (part) plain(rows[i], y);
    }
    ctx.fillStyle = "#1a1622"; for (y = H + 11 - (s % 16); y > -4; y -= 16) [7, W - 7].forEach(function (x) { ctx.beginPath(); ctx.arc(x * k, y * k, 2.4 * k, 0, 7); ctx.fill(); });
  }

  function step(t) {
    raf = 0;
    var dt = last ? Math.min(60, t - last) : 16; last = t;
    if (!line && queue.length) { back = 0; rows.push(queue.shift()); if (rows.length > KEEP) rows.splice(0, 40); line = { feed: 0, done: 0 }; }
    if (line) {
      /* unhurried for a line or two, as fast as it takes for a long listing */
      var ms = calm ? 1 : Math.max(12, 260 - queue.length * 14);
      if (line.feed < 1) line.feed = Math.min(1, line.feed + dt / (ms * 0.25)); else line.done = Math.min(1, line.done + dt / (ms * 0.75));
      head.style.left = (6 + 84 * line.done) + "%";
      if (line.done >= 1) line = null;
      paint();
    }
    if (line || queue.length) raf = requestAnimationFrame(step); else last = 0;
  }

  function show() { if (!host && !build()) return false; if (host.hidden) { host.hidden = false; fit(); } return true; }
  function hide() { if (!host) return; host.hidden = true; host.classList.remove("is-big"); }

  /* the large copy goes back in its place (cat.js calls this when the C64's screen is clicked) */
  function small() { if (host && host.classList.contains("is-big")) { host.classList.remove("is-big"); back = 0; fit(); } }

  function plain(row) { var t = ""; for (var c = 0; c < COLS; c++) { var v = row[c] & 127; t += v === 0 ? "@" : v < 27 ? String.fromCharCode(v + 64) : v < 64 ? String.fromCharCode(v) : "#"; } return t.replace(/ +$/, ""); }
  /* what was printed, as plain lines, newest last. It outlives the page, because the Habitat reads it afterwards. */
  function kept() { try { var k = JSON.parse(localStorage.getItem(STORE) || "null"); return k && Array.isArray(k.lines) ? k.lines : []; } catch (e) { return []; } }
  function keep(more) {
    var lines = kept().concat(more.filter(function (r) { return r && r.length === COLS; }).map(plain)).slice(-KEEP_LINES);
    try { localStorage.setItem(STORE, JSON.stringify({ at: Date.now(), lines: lines })); } catch (e) { /* nothing kept, nothing broken */ }
  }

  window.C64Printer = {
    /* { rows: [Uint8Array(40) of screen codes], font: the character ROM, the first time } */
    print: function (m) {
      if (m.font && m.font.length >= 1024) font = m.font;
      if (!Array.isArray(m.rows)) return;
      keep(m.rows);
      if (!ON_PAGE || !show()) return;
      m.rows.forEach(function (r) { if (r && r.length === COLS && queue.length < KEEP) queue.push(r); });
      if (!raf) raf = requestAnimationFrame(step);
    },
    hide: hide,
    small: small,
    state: function () { return { shown: !!host && !host.hidden, big: !!host && host.classList.contains("is-big"), rows: rows.length, waiting: queue.length + (line ? 1 : 0), rom: !!font, back: back,
      text: rows.map(plain), kept: kept() }; }
  };
})();
