/* ===========================================================================
   THE CAT COMPUTER TERMINAL — behaviour.

   A classic script in one IIFE. 🚫 No module, no bundler, no build step — it
   has to run from file:// inside the Fang Rock shell, and anything that needs
   a server or a toolchain is a thing that breaks on the machine this actually
   ships to.

   ⭐⭐ THE ONE RULE THIS FILE IS ORGANISED AROUND: SINGLE EXECUTION PATH.
   Clicking a button and typing its equivalent command must always produce the
   identical on-screen sequence and result. So the buttons do not "do" things —
   each one submits a command STRING through `execute()`, exactly as if it had
   been typed. There is one resolver, and two input surfaces feeding it.
   🚫 If you ever find yourself giving a button its own behaviour, that is the
   bug: it will drift from the typed form, and only one of the two will get
   tested.

   Nothing here knows the name of a single game. The roster is disks.js.
   ========================================================================= */
(function () {
  "use strict";

  var out    = document.getElementById("out");
  var line   = document.getElementById("line");
  var typedEl= document.getElementById("typed");
  var screen = document.getElementById("screen");
  var slot   = document.getElementById("drive-slot");
  var led    = document.getElementById("drive-led");
  var play   = document.getElementById("play");
  var frame  = document.getElementById("play-frame");
  var playTitle = document.getElementById("play-title");

  var btnInsert = document.getElementById("btn-insert");
  var btnEject  = document.getElementById("btn-eject");
  var btnExit   = document.getElementById("btn-exit");
  var btnPower  = document.getElementById("btn-power");
  var btnInput  = document.getElementById("btn-input");
  var btnPort   = document.getElementById("btn-port");
  /* the label and the hotkey hint inside each. 🚨 The label is the live region,
     NOT the button — otherwise a screen reader re-reads "F2 to swap" on every
     single flip, which is noise exactly when the mode has changed. */
  var inputLabel = btnInput.querySelector(".btn__label");
  var inputHint  = btnInput.querySelector(".btn__hint");
  var portLabel  = btnPort.querySelector(".btn__label");
  var portHint   = btnPort.querySelector(".btn__hint");

  /* 🚨🚨 ONE CONSTANT PER HOTKEY, AND THE HINT IS RENDERED FROM IT.
     The hint here and the key handler in emu.js are TWO RENDERINGS OF ONE FACT.
     This repo family has paid for that shape before: NB's controls panel has
     THREE files drawing one key binding and needed verify-controls.mjs to stop
     them drifting. Hard-coding "F2" in the markup and again in emu.js, with
     nothing checking they match, is how a hint ends up naming a key that does
     nothing — and a wrong hint is worse than none, because it is believed.
     ⭐ `verify-cat.mjs` presses the key the hint NAMES and asserts the mode
     actually changed, so the two cannot come apart silently.
     📌 The port key is deliberately not settled — his words, "we'll figure out
     the hotkeys later". Changing it is one edit HERE, and the hint follows. */
  var HOTKEY_INPUT = "F2";
  var HOTKEY_PORT  = "F9";
  /* 🆕 2026-09-16 — the way out of a game, and on the real C64 the way back to
     READY. It was Shift/Ctrl+Escape. His call moved it, because Shift+Escape is
     Shift+RUN/STOP, and on a real C64 that is how a tape loads. emu.js holds
     the same key (HOTKEY_EXIT there) for when the frame has focus. */
  /* 🔄 2026-09-17 — MOVED F10 -> F12, his call, and the reason is good:
     Reset sat one key from the joystick-port key, and a mis-hit wiped the
     machine. The DANGEROUS key is the one that moved, not the safe one.
     🚫 F4 was asked for first and refused, on a fact worth keeping: F1..F8
     are REAL C64 keys and games use them, so a hub hotkey there would fire
     while someone was playing. F2, F9 and F12 are not C64 keys at all, which
     is the whole reason those three were chosen. Keep any new hotkey off
     F1..F8. */
  var HOTKEY_EXIT  = "F12";
  var swapBar   = document.getElementById("play-disks");

  /* 🆕 2026-09-16 — the real C64 and the deck controls that go with it */
  var machineFrame = document.getElementById("machine-frame");
  var deckNote   = document.getElementById("deck-note");
  var deckTop    = document.getElementById("deck-top");
  var driveEl    = document.getElementById("drive");
  var driveLabel = document.getElementById("drive-label");
  var btnLoad    = document.getElementById("btn-load");
  var btnList    = document.getElementById("btn-list");
  var btnListing = document.getElementById("btn-listing");
  var btnRun     = document.getElementById("btn-run");
  var btnReset   = document.getElementById("btn-reset");
  /* 🆕 2026-10-05 (Phase 5a) — Reset's arrow (Hard Reset), the 1541's lever, and
     the Datasette's PLAY and EJECT keys, all of which now take clicks */
  var btnResetMore = document.getElementById("btn-reset-more");
  var leverBtn   = document.getElementById("drive-lever");
  var dsPlay     = document.getElementById("datasette-play");
  var dsEject    = document.getElementById("datasette-eject");
  /* 🆕 2026-09-16 — the C64 side panel (his addendum) */
  var screenShell = document.getElementById("screen-shell");
  var sidePanel  = document.getElementById("c64-side");
  var sidePower  = document.getElementById("c64-power");
  var sidePort1  = document.getElementById("c64-port1");
  var sidePort2  = document.getElementById("c64-port2");
  /* 🔄 2026-10-02 — the Keyboard part is gone (the keyboard is always live);
     the Arrows switch and Help take its place */
  var sideArrows   = document.getElementById("c64-arrows");
  var arrowsStick  = document.getElementById("c64-arrows-stick");
  var arrowsCursor = document.getElementById("c64-arrows-cursor");
  var sideHelp     = document.getElementById("c64-help");
  var helpPanel    = document.getElementById("c64-help-panel");
  var helpKeys     = document.getElementById("c64-help-keys");
  var deckStart    = document.getElementById("deck-start");
  var sideStatus = document.getElementById("c64-side-status");
  /* 🆕 2026-09-16 — the multi-disk side swap (his second addendum) */
  var sideSwap   = document.getElementById("side-swap");
  var driveSide  = document.getElementById("drive-side");
  /* 🆕 2026-09-17 — the corner's new hardware: the joystick cable, and the 1541
     front the disk artwork now sits in.
     🗑 2026-10-04 — the cartridge port went (his ruling, Phase 1). */
  var driveBay   = document.getElementById("drive-bay");
  var btnFast    = document.getElementById("btn-fastload");
  var fastState  = document.getElementById("btn-fastload-state");
  var fastLoad   = false;   /* what the MACHINE last confirmed, not what was asked */
  /* 🆕 2026-09-25 — Pause and Full Screen (see PAUSE AND FULL SCREEN below) */
  var catEl      = document.getElementById("cat");
  var sidePause  = document.getElementById("c64-pause");
  var sideFull   = document.getElementById("c64-full");
  var pausedSign = document.getElementById("screen-paused");

  /* the two crates and the detail panel, 2026-09-11 */
  var stackPlc  = document.querySelector("#crate-plc .crate__stack");
  var stackLib  = document.querySelector("#crate-lib .crate__stack");
  var tabsLib   = document.querySelector("#crate-lib .crate__tabs");
  var crateLib  = document.getElementById("crate-lib");
  var noteLib   = document.getElementById("crate-lib-notice");
  var dShot     = document.getElementById("detail-shot");
  var dTitle    = document.getElementById("detail-title");
  var dMeta     = document.getElementById("detail-meta");
  var dSyn      = document.getElementById("detail-synopsis");

  /* 🚫 `games.js` is OPTIONAL, like crackintro.js and library.js. A missing one
     means every disk reads as "no entry yet", which is already what 55 of the
     59 do — so the stand-in is the honest state rather than a degradation. */
  var GAMEINFO = window.CAT_GAMEINFO || { info: function () { return null; } };

  var DISKS = (window.CAT_DISKS || []).slice();

  /* ---- state ------------------------------------------------------------
     `selected` is the disk highlighted in the box. `inserted` is the disk in
     the drive. They are deliberately two different things: inserting is an
     explicit, separate action (core spec, Interaction Model 2), so that
     picking a disk up is never the same gesture as committing to it. */
  var selected = null;
  var inserted = null;
  var typed    = "";
  var busy     = false;   /* true while the load theatre is playing */
  /* 🆕 2026-10-04 — a reset is its own kind of busy (F12 works at ALL times, his
     ruling): `busy` = what setBusy() was last told OR a reset in flight, so a
     load that ends during a reset cannot hand the deck back early. resetSeq
     counts resets, so a load's wait can tell its answer came from a reset. */
  var busyOwn = false, resetting = false, resetSeq = 0;
  var devUnlocked = false;
  var running  = null;    /* the disk currently up in the play overlay */

  /* =======================================================================
     🆕 2026-09-13 — THE LINK TOKEN, AND WHERE THE HUB IS RUNNING. Read up here,
     before the first render, because both can change the ROSTER. (index.html
     reads the token; "THE LINK" further down acts on it.)

     `IN_SHELL` — inside Fang Rock. `window.fangRockShell` is the shell's own
     marker (its preload.js), the sanctioned way to tell the shell from a tab.

     ⭐ CRACKED ONLY: the corner C64's `cracked` token, AND ANYWHERE INSIDE FANG
     ROCK (his call, 2026-09-14: "that C64 main screen in FR, remove the PLC
     games" — in Fang Rock the cabinets are how a PLC game is played). The
     regular cartridges are HIDDEN ENTIRELY — "hidden" chosen over "disabled" —
     so they are not filtered at render, they are taken out of `DISKS` itself,
     and the CAD crate is removed from the page. Every path that could reach a
     cartridge — the crates, the A-Z tabs, arrow keys, the resolver,
     Ctrl+Shift+B, even `__cat.select` — reads this one array, so none of them
     has anything to find. 🚫 A CSS hide, or a check in `visibleDisks()`, would
     leave them in memory for the next path someone adds.
     ⚠️ `runner === "emulator"`, not `!== "plc"`: "cracked only" names what is
     KEPT, so a runner nobody has invented yet stays out too.

     🚨 A CABINET'S GAME IS RESOLVED FIRST, BEFORE THE CUT. Inside Fang Rock a
     cabinet link names a cartridge the menu must not show, so `LINKED` holds
     that one disk object from the full roster and nothing else does. It goes
     straight into the drive and the play overlay, and Exit Game closes the
     window (see `exitGame`) — so the menu it is missing from is never on screen
     while it is loaded. Resolved against `visibleDisks()`, NEVER `DISKS`: a
     link must not be a way round the Ctrl+Shift+B gate (Laws 0.15/0.16).
     ⚠️ `^[a-z]+$` ONLY, so a link can only ever name a hand-written cartridge —
     library.js ids all carry a hyphen (`lib-…`), and they have not been
     scanned yet at this point anyway.
     ===================================================================== */
  var LINK = window.CAT_LINK === undefined ? null : window.CAT_LINK;
  var IN_SHELL = window.fangRockShell === true;
  var CART_ID = /^[a-z]+$/;

  /* 🆕 2026-09-17 — the six books on the corner's shelf (books.js). An empty
     shelf is a SUPPORTED state, like a missing crackintro.js: the reader opens
     and says the shelf is empty, rather than the hub failing over a decoration.
     🚨 DECLARED HERE, NOT WITH CRACK AND DRIVE BELOW. The book token a few
     lines down reads it at IIFE time, and `var` hoisting made that an
     `undefined.forEach` that killed cat.js before `window.__cat` existed —
     i.e. a blank hub, not a missing reader. Keep it above its first reader. */
  var BOOKS = window.CAT_BOOKS || [];

  /* 🆕 2026-09-17 — A BOOK IS A TOKEN TOO, and `book` is a RESERVED PREFIX.
     His ruling: the reader opens from the SHELF IN THE ROOM, not from a hub
     button — so a spine click has to reach this page, and the only thing that
     reaches this page is the one opaque `?cart=` string (his guardrail: Fang
     Rock must not interpret it). `book` alone is the shelf; `book` + a books.js
     id is that one book, so the spine opens the book it shows.
     🚫 A cartridge may therefore never be given an id starting with "book" —
     it would be shadowed here and simply never launch. Nothing does today.
     🚨 An unknown `book…` token is NOT FOUND, exactly like an unknown cartridge,
     and never quietly falls back to the shelf: substituting something that
     works for something that does not is indistinguishable from success on the
     corridor's side, which is the same reasoning as `followLink` below. */
  var BOOK_PREFIX = "book";
  var BOOK_LINK = null;   /* null | "shelf" | "<books.js id>" | "none" */
  if (LINK !== null && CART_ID.test(LINK) && LINK.indexOf(BOOK_PREFIX) === 0) {
    if (LINK === BOOK_PREFIX) BOOK_LINK = "shelf";
    else {
      BOOKS.forEach(function (b) { if (!BOOK_LINK && BOOK_PREFIX + b.id === LINK) BOOK_LINK = b.id; });
      if (!BOOK_LINK) BOOK_LINK = "none";
    }
  }

  /* 🆕 2026-12-24 — A GAME PICKED OFF THE HABITAT'S C64 DESK IS A TOKEN TOO, and `game` is a RESERVED PREFIX like
     `book`: "game" + the title in letters (library.js linkToken). It brings the real C64 with it, as `cracked` does,
     and once the disks are listed AND the machine is up the game goes in and loads by itself (tryGameLink), exactly
     as a double-click on it would. 🚫 So no cartridge may be given an id starting with "game". */
  var GAME_PREFIX = "game";
  var GAME_LINK = LINK !== null && CART_ID.test(LINK) && LINK.indexOf(GAME_PREFIX) === 0 ? LINK : null;

  var LINKED = null;
  if (LINK !== "cracked" && !BOOK_LINK && !GAME_LINK && CART_ID.test(LINK || "")) {
    visibleDisks().forEach(function (d) { if (!LINKED && d.id === LINK) LINKED = d; });
  }
  /* A book token is a CORNER token — the shelf it came from is in the corner —
     so it brings the real C64 with it, just as `cracked` does. */
  var CRACKED_ONLY = LINK === "cracked" || IN_SHELL || !!BOOK_LINK || !!GAME_LINK;
  if (CRACKED_ONLY) {
    DISKS = DISKS.filter(function (d) { return d.runner === "emulator"; });
    var cratePlc = document.getElementById("crate-plc");
    if (cratePlc) cratePlc.parentNode.removeChild(cratePlc);
    stackPlc = null;
  }

  /* 🆕 2026-09-16 — CRACKED MODE IS THE REAL C64. His locked ask: "Booting
     through FR must show the real emulator home/boot screen — not a
     placeholder", with typed LOAD"*",8,1 and the Load Game button giving the
     same machine state, and real BASIC. Cracked mode is exactly "inside Fang
     Rock" plus the corner C64's token, so the two are one switch.
     ⭐ Only cracked disks run on a C64 at all: a PLC cartridge is a web page, so
     the ordinary hub (cartridges and all) keeps its resolver unchanged, and a
     cabinet inside Fang Rock still opens its game in the play overlay.
     See "THE MACHINE" below. */
  var MACHINE = CRACKED_ONLY;

  /* The crack intro, with a no-op stand-in when crackintro.js is not on the
     page. 🚨 The stand-in is not politeness — `theatre()` chains the LAUNCH
     off this promise, so a missing file without it would leave every load
     hanging forever at "run" with no error anywhere. A hub that cannot start
     a game because a decoration is absent is the worse failure by far. */
  var CRACK = window.CAT_CRACK || { play: function () { return Promise.resolve("no-intro"); } };
  /* 🆕 2026-09-16 — the C64 corner's disk-into-drive animation, which replaces
     the crack intro THERE (his addendum). Same stand-in, same reason. */
  var DRIVE = window.CAT_DRIVE || { play: function () { return Promise.resolve("no-animation"); } };

  /* A per-disk tint for the sleeve stripe. Cosmetic only — derived from the
     id so a new cartridge gets a colour without anyone choosing one. */
  function tintFor(id) {
    var h = 0, i;
    for (i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 360;
    return "hsl(" + h + " 62% 62%)";
  }

  /* ---- screen ----------------------------------------------------------- */
  function write(text, cls) {
    var d = document.createElement("div");
    if (cls) d.className = cls;
    d.textContent = text;
    out.appendChild(d);
    out.scrollTop = out.scrollHeight;
    /* On the real C64 the transcript is off the glass, so the hub's latest
       words go on the deck's note line instead — the prompt itself belongs to
       the machine, so "ready." is never echoed there. */
    if (MACHINE && String(text).trim() && text !== "ready.") {
      deckNote.textContent = text;
      deckNote.className = cls === "warn" || cls === "err" ? cls : "";
    }
    return d;
  }
  function blank() { write(" "); }
  function ready() { write("ready."); renderLine(); }

  function renderLine() { typedEl.textContent = typed; }

  /* A short pause, used only by the load theatre. Wrapped so the whole file
     has exactly one timer idiom and reduced-motion can shorten it in one
     place rather than in five. */
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function wait(ms) {
    return new Promise(function (r) { setTimeout(r, REDUCED ? Math.min(ms, 40) : ms); });
  }

  /* ---- the disk box ------------------------------------------------------
     🚨 `coming-soon` disks are filtered out HERE, before render, and that is
     load-bearing rather than cosmetic. Because a disk that cannot be loaded
     never appears in the box, it can never be selected, never be inserted,
     and never reach Command Resolution — which is why the resolver below has
     no status check anywhere in it, and needs none. Every disk the rules can
     reach is loadable by construction.

     `dev` disks are held back the same way, but for a different reason: Laws
     0.15/0.16 make the Empty Cartridge Developer-Mode content behind
     Ctrl+Shift+B. The box's fixed roster is what enforces that — 🚫 never the
     broken path that used to hide it by accident. */
  function visibleDisks() {
    return DISKS.filter(function (d) {
      if (d.status === "coming-soon") return false;
      if (d.dev && !devUnlocked) return false;
      return true;
    });
  }

  /* 🔄 2026-09-11 — TWO CRATES, NOT ONE BOX.
     His ask: separate the CAD/PLC cartridges from the Cracked disks, lay them
     like records, flip the selected one forward.
     🔄 2026-09-12 — the "flip forward" is gone: the selected record lights up
     in place (cat.css, "selected"), because opening it covered its neighbours.

     ⭐ The split costs almost nothing because the two groups were never really
     one thing: `runner:"plc"` entries are hand-written in disks.js, and
     `runner:"emulator"` entries are discovered at runtime by library.js off a
     directory listing. Two sources, now two crates.

     🚨 STILL ONE ROSTER. Both crates are filled from `visibleDisks()` and
     nothing else. That function is what enforces the Laws 0.15/0.16 dev gate
     and the `coming-soon` filter, and it is why the command resolver needs no
     status check anywhere. 🚫 A crate that renders from its own array re-opens
     both holes at once, silently — the dev disk would simply reappear.

     ⚠️ `--i` IS THE RECORD'S DEPTH IN THE PILE and it is set here rather than
     in CSS because only JS knows the order after filtering. It is an index into
     the RENDERED crate, not into DISKS — those two stopped being the same thing
     the moment `coming-soon` and `dev` were filtered out. */
  function renderBox() {
    var groups = [
      { el: stackPlc, tabs: null,     disks: [] },
      { el: stackLib, tabs: tabsLib,  disks: [] }
    ];
    visibleDisks().forEach(function (d) {
      (d.runner === "plc" ? groups[0] : groups[1]).disks.push(d);
    });

    groups.forEach(function (g) {
      if (!g.el) return;   /* cracked-only: the CAD crate is not in the page at all */
      g.el.textContent = "";
      /* 🚨 THE PILE IS A SEPARATE ELEMENT FROM THE SCROLLER, and it has to be.
         The records are absolutely positioned and contribute NO height, so a
         scroller holding them directly has nothing to scroll. Giving the
         SCROLLER the pile's height instead is the one repair that cannot work —
         a scroller as tall as its content never scrolls, and 55 records became
         950px of page that pushed the column off the bottom of the screen.
         So: `.crate__stack` is the window, `.crate__pile` is the depth. */
      var pile = document.createElement("div");
      pile.className = "crate__pile";
      g.disks.forEach(function (disk, i) {
        var b = renderDisk(disk);
        b.style.setProperty("--i", String(i));
        pile.appendChild(b);
      });
      /* ⚠️ Read the pitch back from CSS rather than repeating 17 here. The two
         numbers have to agree exactly or the last record is clipped or floats,
         and a literal in JS is how they drift apart silently. */
      var pitch = parseFloat(getComputedStyle(pile).getPropertyValue("--pitch")) || 17;
      pile.style.height = (g.disks.length * pitch) + "px";
      g.el.appendChild(pile);
      if (g.tabs) renderTabs(g.tabs, g.disks);
    });
    /* 🆕 5d: the first rows in view start out printed; later ones print as they show */
    if (MACHINE && stackLib && stackLib.querySelector(".crate__pile .disk")) { printVisible(printStarted); printStarted = true; }
  }

  /* =======================================================================
     🆕 2026-10-07 — PHASE 5d: THE GAME LIST IS A PRINTOUT (his rulings).
     Corner only. Continuous-feed paper (green bars, tractor holes, CSS only,
     no new art) in a dot-matrix face (DotGothic16, self-hosted, OFL), with
     the printer's head along the bottom of the list.
       - The rows in view when the list first appears are ALREADY PRINTED.
       - A row that scrolls into view for the first time PRINTS QUICKLY (one
         after another, the head running along the bottom while it does).
       - A printed row STAYS printed: `printed` is kept by disk id, across
         scrolling and across every rebuild of the pile.
       - Reduced motion: everything is printed from the start, and the head
         never moves.
     Behaviour is untouched: a row is the same button, selected the same way. */
  var printed = {};          /* disk id -> printed */
  var printStarted = false;  /* the list has been shown once */
  var PRINT = { lineMs: 45, printMs: 120 };   /* one row after another; each row's own sweep */
  var printHead = null, printHeadOff = 0;
  function printVisible(animate) {
    var pile = stackLib && stackLib.querySelector(".crate__pile");
    if (!MACHINE || !pile) return;
    var rows = pile.querySelectorAll(".disk");
    if (!rows.length || !stackLib.clientHeight) return;
    var pitch = parseFloat(getComputedStyle(pile).getPropertyValue("--pitch")) || 17;
    var first = Math.max(0, Math.floor(stackLib.scrollTop / pitch));
    var last = Math.min(rows.length - 1, Math.floor((stackLib.scrollTop + stackLib.clientHeight - 1) / pitch));
    var n = 0;
    for (var i = first; i <= last; i++) {
      var r = rows[i], id = r.dataset.id;
      if (printed[id]) continue;
      printed[id] = true;
      if (animate && !REDUCED) {
        r.style.setProperty("--dm-delay", (n * PRINT.lineMs) + "ms");
        r.classList.add("is-printing");
        n++;
      }
      r.classList.add("is-printed");
    }
    if (!n || !printHead) return;
    var ms = (n - 1) * PRINT.lineMs + PRINT.printMs;
    printHead.classList.add("is-printing");
    clearTimeout(printHeadOff);
    printHeadOff = setTimeout(function () {
      printHead.classList.remove("is-printing");
      Array.prototype.forEach.call(stackLib.querySelectorAll(".disk.is-printing"), function (x) { x.classList.remove("is-printing"); });
    }, ms + 60);
  }
  function setupPrintout() {
    var crate = document.getElementById("crate-lib");
    if (!crate || !stackLib) return;
    crate.classList.add("is-printout");
    document.getElementById("crate-lib-label").textContent = "Game List";
    printHead = document.createElement("div");
    printHead.className = "printhead";
    printHead.setAttribute("aria-hidden", "true");
    printHead.innerHTML = '<span class="printhead__rail"></span><span class="printhead__head"></span>';
    stackLib.parentNode.insertBefore(printHead, stackLib.nextSibling);
    var queued = false;
    var onScroll = function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; printVisible(true); });
    };
    stackLib.addEventListener("scroll", onScroll);
    window.addEventListener("resize", onScroll);
  }

  /* The A-Z crate dividers. 🚫 Only letters that HAVE a disk — a dead tab
     teaches nothing and invites a click that does nothing. Clicking scrolls the
     first matching record into view and selects it, so the jump and the
     selection are one gesture rather than two. */
  function renderTabs(host, disks) {
    host.textContent = "";
    var seen = {};
    disks.forEach(function (d, i) {
      var ch = String(d.displayName).trim().charAt(0).toUpperCase();
      if (!/[A-Z]/.test(ch)) ch = "#";
      if (seen[ch] === undefined) seen[ch] = i;
    });
    Object.keys(seen).sort().forEach(function (ch) {
      var t = document.createElement("button");
      t.type = "button";
      t.className = "crate__tab";
      t.textContent = ch;
      t.title = "Jump to " + ch;
      t.addEventListener("click", function () {
        var d = disks[seen[ch]];
        if (!d) return;
        select(d);
        var el = host.parentNode.querySelector('.crate__pile .disk[data-id="' + cssEsc(d.id) + '"]');
        if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
      });
      host.appendChild(t);
    });
  }

  /* 🚨 `CSS.escape` IS NOT ON EVERY BUILD THIS SHIP RUNS ON, and an id here can
     carry characters a selector treats as syntax — library.js slugs a filename,
     so "M.U.L.E." becomes `lib-m-u-l-e` but a future one need not be so kind.
     Quote-safe fallback rather than assuming the global exists. */
  function cssEsc(s) {
    return (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/["\\]/g, "\\$&");
  }

  function renderDisk(disk) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "disk" + (printed[disk.id] || REDUCED ? " is-printed" : "");
      b.setAttribute("aria-pressed", String(selected === disk));
      b.dataset.id = disk.id;

      var sleeve = document.createElement("div");
      sleeve.className = "sleeve";
      sleeve.style.setProperty("--tint", tintFor(disk.id));

      var label = document.createElement("div");
      label.className = "label";
      label.textContent = disk.displayName;
      var stripe = document.createElement("span");
      stripe.className = "stripe";
      label.appendChild(stripe);
      sleeve.appendChild(label);

      var name = document.createElement("span");
      name.className = "name";
      name.textContent = disk.displayName;

      b.appendChild(sleeve);
      b.appendChild(name);

      if (disk.dev) {
        var dev = document.createElement("span");
        dev.className = "badge dev";
        dev.textContent = "dev";
        b.appendChild(dev);
      } else if (disk.status === "test") {
        var t = document.createElement("span");
        t.className = "badge";
        t.textContent = "test";
        b.appendChild(t);
      }

      /* 🔄 2026-10-07 (his ruling) — in the corner a click keeps the keyboard in the
         LIST (Up/Down/Enter work next); any other key still goes to the C64 */
      b.addEventListener("click", function () { if (MACHINE) { select(disk, true); focusListRow(disk); } else select(disk); });
      /* 🆕 2026-12-10 (his ruling) — a double-click puts it in and loads it */
      b.addEventListener("dblclick", function () { if (MACHINE) insertAndLoad(disk); });
      /* ⌨ Arrow keys flip through the pile, which is what a stack of records
         wants. 🚫 Not a global handler: the hub's terminal owns the keyboard
         (blind typing a LOAD command is a first-class surface), so this fires
         only while a record itself has focus. */
      b.addEventListener("keydown", function (e) {
        if (MACHINE) return;   /* 🔄 5d: the corner's keys are the list's (listKeys) */
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        var sibs = Array.prototype.slice.call(b.parentNode.querySelectorAll(".disk"));
        var next = sibs[sibs.indexOf(b) + (e.key === "ArrowDown" ? 1 : -1)];
        if (!next) return;
        next.focus();
        if (next.scrollIntoView) next.scrollIntoView({ block: "nearest" });
        var d = null;
        DISKS.forEach(function (x) { if (x.id === next.dataset.id) d = x; });
        /* keep focus on the pile: on the real C64 selecting would otherwise
           hand the keyboard to the machine, and the next arrow would move the
           C64's cursor instead of the next record */
        if (d) select(d, true);
      });
    return b;
  }

  /* ---- the detail panel ---------------------------------------------------
     🚨 ITS COMMON STATE IS "NOTHING YET", AND THAT MUST READ AS DELIBERATE.
     55 of 59 disks have no screenshot and no synopsis; `games.js` carries the
     four that do, in his own words, and nothing is generated for the rest.
     🚫 Never render an empty image frame — it reads as a picture that failed to
     load, which is a bug report waiting to happen. The frame says, in words,
     that there is no shot yet. Same call `library.js` makes for an empty
     folder: information, not a fault. */
  /* =======================================================================
     🆕 2026-09-12 — DISK ART, looked up by NAME. His locked call: one image per
     disk in `disk-art/`, named after the disk, hand-curated exactly like
     `Game/C64/roms/` — no manifest, no metadata file.

     ⭐ SO IT IS FOUND THE WAY THE DISKS ARE FOUND: one listing of the folder,
     read once when the library is scanned. 🚫 NOT a blind <img> per selection.
     55 of 59 disks have no art, so guessing `<name>.png`, `.jpg`, `.webp` would
     put up to three red 404s in the console on nearly every click, and an error
     census that always carries expected failures is one nobody reads (the same
     reasoning library.js gives for `_favourites.txt`).
     ⚠️ ONLY WHERE THE DISK FOLDER COULD BE LISTED. On file:// and Pages that
     request already failed, so asking again for this folder would only add a
     second failure to the console. There the frame shows the screenshot or the
     blank sleeve — and those are the origins with no Cracked disks anyway.
     ⚠️ The listing parsers are library.js's own `_parse` helpers, borrowed
     rather than copied: the HTML-autoindex one carries two measured traps
     (DOMParser, the href ATTRIBUTE), and a second copy is how they drift.

     MATCHING: the art's name, minus its extension, case-insensitive, against
     the disk's displayName OR any of its side files' names. So "Paradroid.png"
     matches Paradroid.d64, and "Airborne Ranger.png" and "Airborne Ranger -
     d1.png" both match that two-sided title. A cartridge has no disk file, so
     it matches on its displayName ("Asteroid Command.png").
     ===================================================================== */
  var ART_DIR  = "disk-art/";
  var ART_PREF = { png: 0, webp: 1, jpg: 2, jpeg: 3, gif: 4 };   /* two formats of one name: first wins */
  var artIndex = {};

  function loadArt(res) {
    var P = window.CAT_LIBRARY && window.CAT_LIBRARY._parse;
    if (!P || !res || res.state === "unlistable") return Promise.resolve(0);
    return fetch(ART_DIR)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
      .then(function (body) {
        var files = null;
        try { files = P.parseJsonIndex(body); } catch (e) { /* not JSON; try HTML */ }
        if (!files) files = P.parseHtmlIndex(body);
        var idx = {};
        (files || []).forEach(function (name) {
          var m = String(name).match(/^(.*)\.(png|webp|jpe?g|gif)$/i);
          if (!m) return;                                   /* README.md, desktop.ini … */
          var key = m[1].trim().toLowerCase(), ext = m[2].toLowerCase();
          if (!idx[key] || ART_PREF[ext] < ART_PREF[idx[key].ext]) idx[key] = { file: name, ext: ext };
        });
        artIndex = idx;
        return Object.keys(idx).length;
      })
      /* 🚫 no art is the ordinary state, not an error — same as an empty library */
      .catch(function () { artIndex = {}; return 0; });
  }

  function artFor(disk) {
    var names = [disk.displayName];
    (disk.files || []).forEach(function (f) { names.push(String(f.name).replace(/\.[^.]+$/, "")); });
    for (var i = 0; i < names.length; i++) {
      var hit = artIndex[String(names[i]).trim().toLowerCase()];
      if (hit) return ART_DIR + encodeURIComponent(hit.file);
    }
    return null;
  }

  /* 🆕 2026-10-04 — ONE LINE UNDER THE 1541 (his ruling, Phase 1): the game's
     name, plus "Disk 1 of 2" for a multi-disk set ("Side A" for a two-sided
     game), and nothing else. In the
     corner the meta line and the synopsis are hidden (cat.css), and so is the
     deck's old "Drive 8 / name / Now playing" row. The disk number is the one
     in the drive when this is the inserted game, and Disk 1 (what Insert puts
     in) when it is only picked. The ordinary hub keeps the bare name. */
  /* 🔄 2026-10-04 — a TWO-SIDED game says "Side A" / "Side B" here, to match
     its "Swap to Side B" button (his ruling); a numbered set says "Disk 1 of 3". */
  /* 🔄 2026-10-05 — DOUBLE-SIDED DISKS (his rulings): the words are the file's
     own label from library.js, "Disk 1, Side A" ("Disk 3" for a set with no
     sides), the SAME words as the swap button, so the two cannot disagree. */
  function detailDisk(disk) {
    return diskWords(disk, disk === inserted ? (disk.side || 0) : 0);
  }
  /* the words for side `k` of a set ("Disk 1, Side B", "Disk 3"), "" for one disk */
  function diskWords(disk, k) {
    var n = disk && disk.runner === "emulator" && disk.files ? disk.files.length : 0;
    if (n < 2) return "";
    return sideLabel(disk, k);
  }
  /* is side `k` a Side B (the plain jacket, no label)? */
  function isSideB(disk, k) {
    var f = disk && disk.files && disk.files[k];
    return !!(f && f.face === "B");
  }
  function detailBack(disk) {
    return isSideB(disk, disk === inserted ? (disk.side || 0) : 0);
  }
  /* the same disk, its other side: a turn-over, not a swap of disks */
  function sameDisk(disk, a, b) {
    var fa = disk && disk.files && disk.files[a], fb = disk && disk.files && disk.files[b];
    return !!(fa && fb && fa.face && fb.face && fa.disk === fb.disk);
  }
  function paintDetailLine(disk) {
    dTitle.textContent = disk.displayName;
    var d = MACHINE ? detailDisk(disk) : "";
    if (!d) return;
    dTitle.appendChild(document.createTextNode(" · "));
    var sp = document.createElement("span");
    sp.className = "detail-disk";
    sp.textContent = d;
    dTitle.appendChild(sp);
  }

  function renderDetail(disk) {
    if (!disk) {
      dShot.className = "is-empty";
      dShot.style.backgroundImage = "";
      dTitle.textContent = "—";
      dMeta.textContent = "";
      dSyn.textContent = "Pick a disk to see what is on it.";
      dSyn.className = "is-empty";
      return;
    }
    var info = GAMEINFO.info(disk.id) || {};

    /* art first; then the games.js screenshot, as before; then the blank sleeve */
    var art = artFor(disk);
    var pic = art || info.screenshot || null;
    if (pic) {
      dShot.className = art ? "is-art" : "";
      /* url() with quotes — these paths contain spaces ("Asteroid Command"). */
      dShot.style.backgroundImage = 'url("' + pic + '")';
      /* 🚨 A FILE THAT IS THERE BUT WILL NOT DECODE paints NOTHING as a CSS
         background — no broken-image icon, just a dark frame, which is the one
         thing this frame must never be. A background has no onerror, so a
         throwaway Image asks the same question and puts the blank sleeve back.
         ⚠️ Only for the disk still selected: a slow failure must not blank the
         picture of a disk the player has since moved on to. */
      var probe = new Image();
      probe.onerror = function () {
        if (selected !== disk) return;
        dShot.className = "is-empty";
        dShot.style.backgroundImage = "";
      };
      probe.src = pic;
    } else {
      dShot.className = "is-empty";
      dShot.style.backgroundImage = "";
    }

    paintDetailLine(disk);

    /* what is genuinely known about every disk, invented for none of them:
       how many sides, and what the hub has flagged it as. */
    dMeta.textContent = "";
    var sides = (disk.files && disk.files.length) || 0;
    var bits = [];
    if (disk.runner === "plc") bits.push("cartridge");
    else bits.push(sides > 1 ? sides + " disk sides" : "single disk");
    dMeta.appendChild(document.createTextNode(bits.join(" · ")));
    if (disk.dev || disk.status === "test") {
      var badge = document.createElement("span");
      badge.className = "badge" + (disk.dev ? " dev" : "");
      badge.textContent = disk.dev ? "dev" : "test";
      dMeta.appendChild(badge);
    }

    if (info.synopsis) {
      dSyn.textContent = info.synopsis;
      dSyn.className = "";
    } else {
      dSyn.textContent = "No synopsis written for this disk yet.";
      dSyn.className = "is-empty";
    }
  }

  function select(disk, keepFocus) {
    selected = disk;
    if (window.C64Printer && disk) window.C64Printer.hide();   /* the artwork frame goes back to the game */
    btnInsert.disabled = !disk || disk === inserted;
    paintShotClick();
    /* on the real C64 a tape goes into a datasette, and the button says so */
    if (MACHINE) btnInsert.textContent = disk && disk.runner === "emulator" && mediumOfDisk(disk) === "tape" ? "Insert Tape" : "Insert Disk";
    renderDetail(disk);
    renderBox();
    if (!keepFocus) focusTerminal();
  }

  /* 🆕 2026-10-05 — THE EJECT BUTTON'S ICON (his rulings, Phase 4b items 1-2),
     corner only (cat.css): the 1541's latch for a disk, or nothing in; the
     Datasette's EJECT key for a tape, held down while the tape is in. While a
     tape is LEAVING it stays the key, down, until the cassette is out
     (tapeLeaving, machineEject); then the empty drive's latch, up. */
  var tapeLeaving = false;
  function paintEjectIcon() {
    if (!MACHINE) return;
    var tape = tapeLeaving || !!(inserted && mediumOfDisk(inserted) === "tape");
    btnEject.dataset.icon = tape ? "tape" : "disk";
    btnEject.classList.toggle("is-key", tape);
  }
  function setDrive(disk) {
    inserted = disk;
    slot.textContent = disk ? disk.displayName.toUpperCase() : "–– empty ––";
    slot.classList.toggle("loaded", !!disk);
    btnEject.disabled = !disk;
    btnInsert.disabled = !selected || selected === inserted;
    paintShotClick();
    paintEjectIcon();
  }

  function insertSelected() {
    if (!selected || selected === inserted) return;
    /* a cracked disk on the real C64 goes into the RUNNING machine; a PLC
       cartridge (a cabinet link) never does, it is a web page */
    if (MACHINE && selected.runner === "emulator") { machineInsert(selected); return; }
    setDrive(selected);
    write("disk inserted: " + selected.displayName.toUpperCase(), "dim");
    ready();
    renderBox();
  }

  function ejectDisk() {
    if (!inserted) return;
    if (MACHINE && inserted.runner === "emulator") { machineEject(); return; }
    var was = inserted.displayName.toUpperCase();
    setDrive(null);
    write("disk removed: " + was, "dim");
    ready();
    renderBox();
  }

  /* =======================================================================
     COMMAND RESOLUTION — the single source of truth for load behaviour.
     Buttons and the keyboard both arrive here and nowhere else.

     A trailing `,1` is optional throughout and never changes behaviour, so it
     is absorbed by the pattern rather than branched on.
     ===================================================================== */
  var LOAD_RE = /^LOAD\s*"([^"]*)"\s*,\s*8\s*(?:,\s*1\s*)?$/i;
  var RUN_RE  = /^RUN$/i;

  function execute(raw) {
    var cmd = String(raw == null ? "" : raw).trim();
    if (!cmd) { ready(); return; }

    write("> " + cmd.toUpperCase(), "hi");

    var m = cmd.match(LOAD_RE);

    /* Rule 5 — a bare RUN is a no-op, and is checked BEFORE the drive.
       The load theatre prints RUN on screen as the next step after LOAD, so
       answering ?SYNTAX ERROR would punish a player for typing the exact
       thing just shown to them. Rules 3 and 4 already fused load-and-run;
       this only stops that self-inflicted trap from firing. It is deliberately
       not a ?DEVICE NOT PRESENT either — nothing was asked of the drive. */
    if (RUN_RE.test(cmd)) { ready(); return; }

    /* Rule 6 — anything that is not one of the implemented forms. Checked
       before the drive too: a string that never parsed as a load never
       reached the drive, so "device not present" would be answering a
       question nobody asked. */
    if (!m) { write("?syntax  error", "err"); ready(); return; }

    /* Rule 1 — a load form with an empty drive. */
    if (!inserted) { write("?device not present  error", "err"); ready(); return; }

    var arg = m[1];

    /* Rule 2 — LOAD"$",8 lists the directory. Not matched against entries. */
    if (arg === "$") { listDirectory(); return; }

    /* Rule 3 — LOAD"*",8 resolves directly to the disk's one game entry.
       Not matched by name: `*` is not a filename and is never compared to
       one. There is exactly one kind:"game" entry per disk, by construction. */
    if (arg === "*") {
      var game = gameEntry(inserted);
      if (!game) { write("?file not found  error", "err"); ready(); return; }
      loadEntry(inserted, game);
      return;
    }

    /* Rule 4 — any other quoted name: exact, case-insensitive match against
       the inserted disk's entry filenames. */
    var want = arg.trim().toUpperCase();
    var hit = null;
    (inserted.entries || []).forEach(function (e) {
      if (!hit && String(e.filename).toUpperCase() === want) hit = e;
    });

    if (!hit) {
      write("searching for " + want);
      write("?file not found  error", "err");
      ready();
      return;
    }
    loadEntry(inserted, hit);
  }

  function gameEntry(disk) {
    var found = null;
    (disk.entries || []).forEach(function (e) { if (!found && e.kind === "game") found = e; });
    return found;
  }

  function listDirectory() {
    var disk = inserted;
    write('0 "' + disk.displayName.toUpperCase() + '" 8a', "hi");
    (disk.entries || []).forEach(function (e) {
      /* filename is the loadable string; label rides alongside as the
         description, which is what makes blind typing discoverable. */
      var blocks = String(e.kind === "help" ? 4 : 32);
      write("  " + blocks + "  \"" + String(e.filename).toUpperCase() + "\"" +
            "   " + (e.kind === "help" ? "seq" : "prg") + "   " + e.label);
    });
    write("blocks free.", "dim");
    ready();
  }

  /* ---- loading ---------------------------------------------------------- */
  function loadEntry(disk, entry) {
    /* A help entry is displayed by the Hub itself and is NEVER passed to a
       runner. An emulator disk's help note must not try to boot anything. */
    if (entry.kind === "help") {
      showHelp(disk, entry);
      return;
    }
    runGame(disk, entry);
  }

  function showHelp(disk, entry) {
    var content = entry.content && (entry.content.text || entry.content.src);
    if (!content) {
      write("no help content on this disk.", "warn");
      ready();
      return;
    }
    if (entry.content.text) {
      String(entry.content.text).split("\n").forEach(function (l) { write(l); });
      ready();
      return;
    }
    /* A src is a file beside the cartridge. Read it with fetch when the origin
       allows; say so plainly when it does not, rather than showing a blank. */
    fetch(encodeURI(entry.content.src))
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { t.split("\n").forEach(function (l) { write(l); }); ready(); })
      .catch(function (e) {
        write("could not read help file: " + e.message, "err");
        ready();
      });
  }

  /* 🚨 RUNNER DISPATCH. The `runner` field decides which system loads a disk.
     "plc" is a cartridge and loads its own page. "emulator" is a real C64
     image out of Game/C64/roms/, scanned at runtime by library.js, and loads in
     emulator/index.html.
     🚫 Do NOT "fix" anything here by routing one runner to the other. A disk
     loaded by the wrong runner is exactly the silent-wrong-destination
     failure the shell routing above it was built to end.

     ⭐ THE HONEST REFUSAL THAT USED TO LIVE HERE MOVED; IT WAS NOT DELETED.
     It is emulator/emu.js's job now, because only that page can tell the
     three "no" cases apart — no core installed, an origin that cannot run
     WebAssembly, and a core that would not execute. One message here would
     have had to guess between them, and would have been wrong two times in
     three. 🚫 Do not reinstate a core check in this file; it cannot see any
     of the three things it would be claiming. */
  function runGame(disk, entry) {
    if (busy) return;

    if (disk.runner === "emulator") {
      if (!disk.files || !disk.files.length) {
        /* Only reachable if the scanner built a group with no sides in it.
           Reported as a hub fault rather than blamed on the drive. */
        write("?file not found  error", "err");
        write("this disk has no image behind it.", "warn");
        ready();
        return;
      }
      theatre(disk, entry);
      return;
    }
    if (disk.runner !== "plc") {
      write("?unknown runner: " + String(disk.runner).toUpperCase(), "err");
      ready();
      return;
    }
    if (!disk.launch) {
      write("?file not found  error", "err");
      ready();
      return;
    }
    theatre(disk, entry);
  }

  /* The load theatre. Deliberately the same on-screen sequence whether the
     command was typed or came off a button. */
  function theatre(disk, entry) {
    setBusy(true);
    line.classList.add("idle");
    led.classList.add("on");

    var name = String(entry.filename).toUpperCase();
    write("searching for " + name);

    wait(560)
      .then(function () { write("loading"); return wait(760); })
      .then(function () { write("ready."); return wait(260); })
      .then(function () { write("run", "hi"); return wait(340); })
      .then(function () {
        led.classList.remove("on");
        /* 🚨 THE CRACK INTRO SITS HERE, BETWEEN "RUN" AND THE LAUNCH, AND IT
           RUNS FOR EVERY DISK. His ruling: "not flag-gated, not a one-time
           hidden Easter egg". Spec: cat-computer-cracked-disk-easter-egg-spec.md.
           ⚠️ `busy` stays TRUE across it. The intro swallows keys in the
           capture phase, but the resolver must not be reachable by any other
           route either while a load is mid-flight. */
        return introThenLaunch(disk);
      })
      .then(function () {
        setBusy(false);
        line.classList.remove("idle");
      });
  }

  /* The last step of every load: the crack intro, then the game. One function
     because a cabinet link (below) ends the same way without the theatre in
     front — and an intro that two callers each chained for themselves is how
     one of them ends up skipping it. */
  function introThenLaunch(disk) {
    return CRACK.play(disk).then(function () { launch(disk); });
  }

  /* The cartridge runs in an overlay, NOT a navigation. The hub stays alive
     underneath, so exit is a hide: no reload, no second boot sequence, and
     the disk is still in the drive where the player left it. */
  function launch(disk) {
    playTitle.textContent = disk.displayName;
    running = disk;
    /* 🆕 2026-09-14 — the way out says where it goes (his calls). A PLC game is
       "Exit Game": inside Fang Rock that closes the Arcade window, back to the
       Arcade room. A cracked disk is "Reset", the machine's own way out of a
       game: back to the disk screen, disk still in the drive. It used to say
       "Exit to CAT" for both. See `exitGame`. */
    var leaves = disk.runner === "plc";
    btnExit.textContent = leaves ? "Exit Game" : "Reset";
    btnExit.title = leaves
      ? (IN_SHELL ? "Stop the game and go back to the Arcade room"
         : LINKED ? "Stop the game and close this window, back to Nerva Beacon" : "Stop the game")
      : "Stop the game and go back to the disk screen";
    frame.src = sourceFor(disk);
    /* a fresh boot always starts on the first side, whichever was in last time */
    if (disk.runner === "emulator") disk.side = 0;
    renderSwap(disk);
    /* 🚨 Hidden, NOT set to a guess. Only a cartridge running EmulatorJS has an
       input mode at all - a plain cartridge has none - so this stays out of the
       bar until the frame reports one. Showing "Joystick" here would be the hub
       asserting something it has not been told and cannot see. */
    btnInput.hidden = true;
    inputLabel.textContent = "Input: —";
    inputHint.textContent = "";
    /* the joystick port is the same shape of fact and gets the same treatment:
       hidden until the cartridge says which one it is actually on. */
    btnPort.hidden = true;
    portLabel.textContent = "Port: —";
    portHint.textContent = "";
    play.hidden = false;
    frame.focus();
  }

  /* Where a disk's iframe actually points. A cartridge names its own entry
     point; a library disk is handed to the drive with every side listed in
     order, so the swap control has something to swap TO without the emulator
     page having to re-scan anything. */
  function sourceFor(disk) {
    if (disk.runner !== "emulator") return encodeURI(disk.launch);
    var q = "?title=" + encodeURIComponent(disk.displayName);
    /* 🚨 ABSOLUTE, NOT THE RELATIVE STRING library.js BUILT. `f.url` is
       "roms/<name>", which is correct RELATIVE TO THIS PAGE (Game/C64/) —
       and this query is handed to Game/C64/emulator/index.html, one level
       deeper, where the same string resolves to Game/C64/emulator/roms/ and 404s.
       EmulatorJS reports that as a bare "Network Error" after the core has
       already loaded, which sends you looking at the core.
       ⭐ Resolving against location.href here fixes it from any depth and on
       any origin — arcade://, http://localhost, or file://.
       🚫 Do not "fix" this by adding a ../ to library.js's DIR: that string is
       also what the hub scans and displays from, and this is its only consumer
       that crosses into a different directory. */
    disk.files.forEach(function (f) {
      q += "&d=" + encodeURIComponent(new URL(f.url, location.href).href);
    });
    if (disk.port === 1) q += "&port=1";
    return "emulator/index.html" + q;
  }

  function exitToHub() {
    /* Blank the frame on the way out so the cartridge really stops rather
       than running on behind a hidden panel — audio included. */
    frame.src = "about:blank";
    play.hidden = true;
    /* whatever is exiting to the hub (a cracked disk's Reset, or any game
       outside Fang Rock), the curtain that kept the menu off the glass during a
       cabinet launch comes down here */
    liftCurtain();
    running = null;
    renderSwap(null);
    blank();
    write("cartridge stopped.", "dim");
    ready();
    /* a cabinet's game inside cracked mode kept the machine switched off behind
       it; the hub is on the glass now, so the machine comes on */
    if (MACHINE) { startMachine(); renderSwap(inserted); }
    focusTerminal();
  }

  /* 🆕 2026-09-14 — THE PLAY BAR'S WAY OUT, and the one function the button,
     the exit key (F10 from 2026-09-16, F12 from 2026-09-17) and the emulator's own exit message all use, so the
     three cannot disagree about where a player lands.
     His call: a PLC game's Exit Game goes BACK TO THE ARCADE ROOM. Inside Fang
     Rock that means closing this window. A cracked disk's Reset goes back to the
     disk screen. Outside Fang Rock there is no Arcade room to return to and a
     tab cannot close itself, so every game comes back to the hub. */
  function exitGame() {
    if (running && running.runner === "plc" && IN_SHELL) { leaveArcade(); return; }
    /* 🆕 2026-12-15 — HIS REPORT: a co-worker without Fang Rock played a cabinet from
       Nerva Beacon in a browser, pressed Exit Game, and was left on this hub with no
       way back (*"This is wrong, just close out that browser"*). Outside Fang Rock a
       CABINET LINK now leaves the same way it does inside: the window closes, back to
       Nerva Beacon. 🔄 This overturns the 2026-09-14 note above ("a tab cannot close
       itself"): NB's browser route opens the hub with window.open, and a window a
       script opened is one a script may close. Only a cabinet link (`LINKED`) — the
       Pages hub opened by hand, with no ?cart=, still exits to the hub as before. */
    if (running && running.runner === "plc" && LINKED) { leaveToBeacon(); return; }
    /* 🆕 2026-09-16 — on the real C64 a cracked game is not in an overlay, it
       is running in the machine, so its way out is the machine's: Reset, back
       to READY. with the disk still in the drive. */
    if (!running && MACHINE) { machineReset(); return; }
    exitToHub();
  }

  /* Closes Fang Rock's Arcade window, back to the Arcade room: Exit Game on a
     PLC game, and Power Off on the disk screen.
     📌 MEASURED, NOT ASSUMED, 2026-09-14: under the shell's own Electron
     (32.3.3), with its arcade: scheme, webPreferences and preload mirrored in a
     scratch main, `window.close()` from this page closes the room window — on a
     first load AND after the shell has reloaded it with a different token
     (history.length 2), which is the case Chromium's "scripts may close only
     the windows they opened" rule would refuse in a browser. No shell change,
     no IPC. The real shell was not launched (it re-points fangrock:// in dev).
     ⚠️ If the window is somehow still here a moment later, say so on the
     terminal rather than leave a button that looks like it did nothing. */
  function leaveArcade() {
    frame.src = "about:blank";
    window.close();
    setTimeout(function () {
      if (running) exitToHub();
      /* the rocker went down on the way out; the machine is still on */
      if (MACHINE) paintPower(true);
      write("the arcade window did not close.", "err");
      ready();
    }, 1500);
  }

  /* 🆕 2026-12-15 — the browser's half of `leaveArcade`: a cabinet opened from Nerva
     Beacon in a browser, not in Fang Rock. His ask: close the window, or go back to
     NB if closing is not allowed. In order:
       1. window.close() — works whenever NB opened this window, which is NB's only
          browser route (openInBrowser → window.open).
       2. the page that linked here (document.referrer), when it is a web page — the
          window would not close because the link was followed in the same tab.
          🚫 NOT history.back(): the game iframe's src changes are entries in this
          tab's history too, so back() only steps the iframe — measured 2026-12-15, it
          left the hub on screen with the game half-restarted.
       3. neither: the hub, with one line saying to close the tab. NB at work runs off
          a file:// path, which a web page may not send anyone to (and does not get
          as a referrer), so this is the honest end there.
     The frame is blanked first so the game stops at once, sound included. */
  function leaveToBeacon() {
    frame.src = "about:blank";
    try { window.close(); } catch (e) {}
    setTimeout(function () {
      if (window.closed) return;
      var back = document.referrer || "";
      if (/^https?:/i.test(back) && back.split("#")[0] !== location.href.split("#")[0]) {
        location.assign(back);
        return;
      }
      /* 🔄 2026-12-21 — also Power Off's way out, which can arrive with no game running */
      if (running) exitToHub();
      write("this browser will not let the page close itself.", "dim");
      write("close this tab to power down.", "hi");
      ready();
    }, 600);
  }

  /* 🆕 2026-12-21 — A GAME THAT LEAVES BY NAVIGATING, NOT BY ASKING. His report (12-21, after the
     12-16 fix): in a browser, leaving a PLC game still dropped him on this screen with no way to
     power down. Exit Game, F12 and `cat:exit` all reach `exitGame`, but a cartridge can also leave
     on its own: Pitstop's cassette eject sends its frame to the old Training Console
     (../../../index.html), a whole second menu inside the play overlay. So when the play frame
     lands on a page OUTSIDE the running cartridge's own folder, that is the game leaving, and it
     leaves the ordinary way. about:blank (exit's own blanking) is not a page and is ignored. */
  function cartridgeRoot(disk) {
    var path = new URL(disk.launch, location.href).pathname;
    var m = /^.*\/cartridges\/[^/]+\//.exec(path);
    return m ? m[0] : path.replace(/[^/]*$/, "");
  }
  frame.addEventListener("load", function () {
    if (!running || running.runner !== "plc") return;
    var here;
    try { here = frame.contentWindow.location; } catch (e) { return; }   /* another origin: not ours to read */
    if (!here || here.protocol === "about:") return;
    if (decodeURIComponent(here.pathname).indexOf(decodeURIComponent(cartridgeRoot(running))) === 0) return;
    exitGame();
  });

  /* =======================================================================
     🆕 2026-09-16 — THE MACHINE: a real C64 on the CAT computer's screen.

     His locked requirements (plc_c64_boot_and_typing_prompt.md, and the
     corridor's Brief_Real-C64-Typing_2026-09-16.md in this folder):
       1. booting shows the REAL emulator boot screen, not a placeholder;
       2. a disk inserted, then LOAD"*",8,1 typed or the Load Game button —
          identical machine state, "no parallel fake logic path";
       3. real typing: arbitrary BASIC works;
     and his answers the same day: the crack intro plays ON INSERT DISK, the
     machine opens in KEYBOARD mode, and the exit key is F12 (F10 until 2026-09-17).

     ⭐ THE ONE-PATH RULE STILL HOLDS; ITS PATH MOVED. In the resolver hub a
     button submits a string to execute(). Here a button TYPES its string into
     the machine, one key at a time, through the same element a real key press
     lands on (emu.js). The machine then does whatever a C64 does with it —
     including ?SYNTAX ERROR, ?FILE NOT FOUND and PRESS PLAY ON TAPE, which
     the hub no longer fakes and no longer needs to.
     🚫 So nothing in this section interprets a command. It moves disks, types
     keys, resets, and reports what the machine answered.

     The crack intro cannot sit between RUN and the game any more: RUN goes
     straight into the machine and the hub never sees it. His call: it plays
     when the disk goes in.
     🔄 SAME DAY, HIS ADDENDUM (plc_c64_ui_addendum.md): here, Insert plays a
     disk sliding into a drive (driveinsert.js) instead of the crack intro, and
     the deck's Input / Port / Power Off become a drawn C64 side panel. The
     crack intro still plays for a cabinet's launch.
     ===================================================================== */
  var machineStarted = false;
  var machineFailed  = null;
  var noCore = false;   /* 🆕 2026-10-02 — no emulator core on this origin (cat:nocore) */
  var NOCORE_INERT = "#deck-top button, #c64-arrows button, #c64-port1, #c64-port2, #c64-pause, #btn-fastload";
  var machineOff     = false;   /* the rocker, outside Fang Rock (see "power") */
  var medium   = null;      /* "disk" | "tape" | null — what the machine said went in */
  var waiters  = [];        /* commands waiting on the machine's answer */
  var forwarded = {};       /* keys the hub passed on, so their release follows them */

  function startMachine() {
    if (!MACHINE || machineStarted) return;
    machineStarted = true;
    screen.classList.add("is-machine");
    machineFrame.hidden = false;
    machineFrame.src = "emulator/index.html?machine=1&title=CAT";
    paintPause();
  }

  /* 🆕 2026-12-25 — WHAT WAS TYPED SURVIVES THE NEXT BOOK. A book picked in the
     Habitat while this window is already open arrives as a NAVIGATION, which
     restarts the C64 and lost the program the last book had the person type in.
     So as the page goes, the whole machine is put by, and a BOOK link that
     arrives in the same window gets it back. emu.js waits for the new C64 to be
     up before it writes the old one over it.
     - Only once something was typed, and never with a disk or tape in: the new
       page's drive is empty, and the machine would not agree with it.
     - sessionStorage on purpose: it dies with the window, so a C64 opened fresh
       is always a fresh C64. Taken out on arrival, whatever the link was.
     - The core's state is about 190 KB and takes under 20 ms, and it must be
       read directly (CAT_EMU.keep): a page that is going cannot wait for a
       message. Anything that goes wrong here means only the old behaviour. */
  var KEEP_STORE = "c64:keep", KEEP_ON = true;   /* false: every book starts a fresh C64, as before */
  var keepTyped = false, keepWaiting = null;
  function keepMachine() {
    try {
      if (!KEEP_ON) return;
      if (keepWaiting) { sessionStorage.setItem(KEEP_STORE, keepWaiting); return; }   /* gone again before it was put back */
      if (!keepTyped || !machineStarted || machineOff || machineFailed || inserted) return;
      var u = machineFrame.contentWindow.CAT_EMU.keep(), s = "";
      for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
      sessionStorage.setItem(KEEP_STORE, btoa(s));
    } catch (e) { /* no storage, or a core that will not save: the next page starts fresh */ }
  }
  function takeKept() {
    try {
      var s = sessionStorage.getItem(KEEP_STORE);
      sessionStorage.removeItem(KEEP_STORE);
      if (KEEP_ON && s && BOOK_LINK && MACHINE) keepWaiting = s;
    } catch (e) { /* no storage: nothing was kept */ }
  }
  function restoreKept() {
    if (!keepWaiting) return;
    var bytes;
    try { bytes = Uint8Array.from(atob(keepWaiting), function (c) { return c.charCodeAt(0); }); }
    catch (e) { keepWaiting = null; return; }
    machineCall({ type: "cat:keeprestore", bytes: bytes }, ["cat:keeprestored", "cat:keeprestorefailed"], 40000)
      .then(function (m) {
        if (m.type !== "cat:keeprestored") return;
        keepTyped = true;
        write("your typing is still here.", "dim");
      })
      .catch(function () { /* a fresh C64, as before */ })
      .then(function () { keepWaiting = null; });
  }
  window.addEventListener("pagehide", keepMachine);

  /* 🚨 FOCUS GOES INTO THE MACHINE, ALL THE WAY. Focusing the iframe alone puts
     keys on the frame's body, which the core does not listen to; emu.js passes
     those on and takes focus itself, and cat:focus asks for it directly. */
  function focusMachine() {
    if (!MACHINE || !machineStarted || !play.hidden) return;
    try { machineFrame.focus(); } catch (e) { /* not focusable yet */ }
    postMachine({ type: "cat:focus" });
  }

  /* the crack intro takes its skip key in the hub's document, so the machine
     must not be holding the keyboard while it plays */
  function releaseMachineFocus() {
    if (document.activeElement === machineFrame) machineFrame.blur();
  }

  function postMachine(msg) {
    try { machineFrame.contentWindow.postMessage(msg, "*"); return true; }
    catch (e) { return false; }
  }

  /* Send a command and wait for the machine's answer. ⚠️ ALWAYS SETTLES: an
     answer, a machine that has said it cannot run, or a timeout that says so —
     never a button that silently stays busy. */
  function machineCall(msg, replies, ms) {
    return new Promise(function (resolve, reject) {
      if (machineOff) { reject(new Error("the c64 is switched off")); return; }
      if (machineFailed) { reject(new Error(machineFailed)); return; }
      var w = { replies: replies, resolve: resolve, reject: reject };
      w.timer = setTimeout(function () {
        var i = waiters.indexOf(w);
        if (i !== -1) waiters.splice(i, 1);
        reject(new Error("the machine did not answer"));
      }, ms);
      waiters.push(w);
      if (!postMachine(msg)) {
        clearTimeout(w.timer);
        waiters.splice(waiters.indexOf(w), 1);
        reject(new Error("the machine is not reachable"));
      }
    });
  }

  /* 🆕 2026-12-07 — THE LOAD HINT (his ask: "so people who have no idea what to
     do, have an idea"). Load and Directory shimmer from the moment the C64 is up
     at READY until the person clicks either one or types a key into the machine;
     then they stop for the rest of this visit and never come back. Typing is
     untouched — this only adds a class. 🚫 No red or yellow (NB: those mean
     flags), so it is the C64's own light blue; the look is in cat.css. */
  /* 🔄 2026-12-10 — with Insert and Load gone, the first thing to do is pick a
     game, so it is the GAME LIST that shimmers now, until the first insert or
     the first key typed into the machine. */
  var loadHintDone = false;
  function loadHint(on) {
    if (loadHintDone || !crateLib) return;
    if (!on) loadHintDone = true;
    crateLib.classList.toggle("is-shimmer", !!on);
  }

  /* 🆕 2026-12-10 — ONE STEP: IN, AND LOADING (his ruling): "when a disk/tape
     is inserted in the C64, the game should automatically load", with a choice
     of game or manual when the disk has one, and "if the disk/tape is double
     clicked, automatically insert" — so the Insert, Swap and Load buttons are
     gone from the corner. A double-click (or Enter in the list) puts the game
     in; once it is in, Load runs exactly as its button did: the library
     manifest's Play / Instructions choice, or LOAD"*",8,1 and RUN.
     A double-click on the game ALREADY IN turns it over (two sides) or opens
     the side picker (a set of three or more): that is what Swap did.
     🚫 The buttons stay in the DOM, hidden: the corner's code paths still run
     through them, and the rigs read them. RIG: autoLoadOff keeps the old
     insert-only behaviour for the sections written before this ruling. */
  var autoLoadNext = false, autoLoadOff = false;
  function rowFor(disk) {
    return disk && stackLib ? stackLib.querySelector('.crate__pile .disk[data-id="' + cssEsc(disk.id) + '"]') : null;
  }
  /* 🆕 2026-12-14 (his ruling) — the game's PICTURE takes a click too, exactly
     when Insert would: a game picked that is not the one in the drive. A data
     attribute, because renderDetail rewrites the picture's className. */
  function paintShotClick() {
    if (!dShot) return;
    if (MACHINE && selected && selected !== inserted) dShot.dataset.insert = "1";
    else delete dShot.dataset.insert;
  }

  function insertAndLoad(disk) {
    if (!MACHINE || busy || !disk) return;
    loadHint(false);
    if (inserted && disk.id === inserted.id) {
      disk = inserted;
      var n = disk.files ? disk.files.length : 0;
      if (n === 2) machineSwap((disk.side || 0) === 0 ? 1 : 0);
      else if (n > 2) pickDisk(rowFor(disk) || crateLib);
      return;
    }
    if (disk !== selected) select(disk, true);
    autoLoadNext = !autoLoadOff;
    insertSelected();
    if (!busy) autoLoadNext = false;   /* nothing went in (switched off, not a C64 disk) */
  }
  /* where Load's choice opens, now Load is hidden: above the game's own row */
  function loadAnchor() {
    if (btnLoad.offsetParent) return btnLoad;
    var row = rowFor(inserted);
    /* the game's row may be scrolled out of the list: bring it back first, or the
       choice would open off the window, above a row nobody can see */
    if (row && row.scrollIntoView) row.scrollIntoView({ block: "nearest" });
    return row || crateLib || btnLoad;
  }

  /* 🆕 2026-12-09 — THE MEDIA HINT (his ask: "when it comes time to insert disk
     or tape, put a shimmer on the proper button"). Same look as the Load hint.
     "When it comes time" is either of:
       · the machine's own screen asks for one (emu.js cat:wantmedia: PRESS
         PLAY ON TAPE, INSERT … DISK, TURN … SIDE, and the like);
       · Load was pressed with nothing in the drive ("no disk in the drive.").
     The proper button: a two-sided or numbered set already in the drive → its
     swap button; otherwise Insert. A tape already in plays by itself, so a
     PRESS PLAY then needs nothing. Clicking the shimmering button ends it until
     the machine asks again. */
  /* 🔄 2026-12-10 — THE BUTTONS ARE GONE (his ruling: a double-click on a game
     puts it in and loads it), so the hint points at what to double-click: the
     game in the drive when it has another side to turn to, else the list. */
  var mediaWant = "", mediaNudge = false, mediaDismissed = false;
  function paintMediaHint() {
    var want = mediaWant || (mediaNudge && !inserted ? "disk" : "");
    var targets = [];
    if (!mediaDismissed && MACHINE && machineStarted && crateLib) {
      if (want === "tape" && !(inserted && medium === "tape")) targets = [crateLib];
      else if (want === "disk") {
        var row = inserted && inserted.files && inserted.files.length > 1 ? rowFor(inserted) : null;
        targets = [row || crateLib];
      }
    }
    Array.prototype.forEach.call(document.querySelectorAll(".is-media-hint"), function (el) {
      if (targets.indexOf(el) === -1) el.classList.remove("is-media-hint");
    });
    targets.forEach(function (el) { el.classList.add("is-media-hint"); });
  }
  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest(".is-media-hint")) {
      mediaDismissed = true; mediaNudge = false; paintMediaHint();
    }
  }, true);

  /* A message from the machine frame. Returns true when nothing else should
     look at it. */
  function machineMessage(m) {
    /* 🆕 2026-10-02 — no emulator core here (the public site): a SUPPORTED
       state, not a fault. Nothing is written, and the deck's machine buttons go
       inert instead of each saying "could not ..." when clicked. emu.js shows
       its one plain plate on the glass. */
    if (m.type === "cat:nocore") {
      noCore = true;
      machineFailed = "the c64 is available in fang rock only";
      waiters.splice(0).forEach(function (w) { clearTimeout(w.timer); w.reject(new Error(machineFailed)); });
      catEl.classList.add("is-nocore");
      Array.prototype.forEach.call(document.querySelectorAll(NOCORE_INERT), function (b) { b.disabled = true; });
      sideFull.disabled = false; sideHelp.disabled = false;   /* 🆕 5b: they sit in #deck-top now, and need no core */
      forgetPause();
      return true;
    }
    if (m.type === "cat:machinefailed" && noCore) return true;
    if (m.type === "cat:machinefailed") {
      machineFailed = String(m.reason || "the machine could not start");
      waiters.splice(0).forEach(function (w) { clearTimeout(w.timer); w.reject(new Error(machineFailed)); });
      write("the c64 could not start: " + machineFailed, "err");
      forgetPause();
      return true;
    }
    if (m.type === "cat:machine") {
      if (m.state === "ready") { firstOpenKeys(); loadHint(true); gameLink.up = true; tryGameLink(); restoreKept(); }
      return true;
    }
    /* 🆕 2026-12-07 — a key typed on the glass (emu.js): the shimmer has done its job */
    if (m.type === "cat:keystroke") { loadHint(false); keepTyped = true; return true; }
    /* 🆕 2026-12-09 — the machine's screen asks for a disk or a tape, or stopped asking */
    if (m.type === "cat:wantmedia") {
      mediaWant = m.want === "disk" || m.want === "tape" ? m.want : "";
      mediaDismissed = false;
      paintMediaHint();
      return true;
    }
    /* 🆕 2026-10-04 — a tape LOAD is running, or has stopped (emu.js, from the
       machine's own words): the Datasette's hubs turn and its counter counts */
    if (m.type === "cat:tapemotor") {
      if (DRIVE.tape) DRIVE.tape.motor(!!m.on && medium === "tape");
      return true;
    }
    /* 🆕 2026-10-04 — the drive is stuck on SEARCHING (emu.js watchDrive):
       reset, the disk stays in. Never while a game the hub started is running,
       and never while paused (his ruling). */
    if (m.type === "cat:drivestuck") {
      if (!gameOn && !paused && !machineOff) machineReset("stuck");
      return true;
    }
    /* 🆕 2026-10-01 — the glass was clicked: that is outside the small prompt */
    if (m.type === "cat:pointer") { playerActed = true; closePick(); if (window.C64Printer) window.C64Printer.small(); return true; }
    if (m.type === "cat:print") { if (window.C64Printer) window.C64Printer.print(m); return true; }   /* 🆕 2026-12-24, printer.js */
    for (var i = 0; i < waiters.length; i++) {
      if (waiters[i].replies.indexOf(m.type) !== -1) {
        var w = waiters.splice(i, 1)[0];
        clearTimeout(w.timer);
        w.resolve(m);
        return true;
      }
    }
    return false;
  }

  /* The Load button types what loads the medium that is in: LOAD"*",8,1 for a
     disk, LOAD for a tape. It says exactly what it will type, so a player
     watching it learns what to type themselves. */
  function paintLoad() {
    var tape = MACHINE && medium === "tape";
    btnLoad.dataset.cmd = tape ? "LOAD" : 'LOAD"*",8,1';
    btnLoad.textContent = tape ? "Load" : "Load \"*\",8,1";
    driveLabel.textContent = tape ? "Tape" : "Drive 8";
    if (MACHINE) paintFast();   /* a .CRT in or out decides whether Fast Load can switch */
    /* 🆕 2026-10-01 — a title the library manifest names says what IT types:
       its one file by name, or "Load…" when there is a choice to make first.
       A title the manifest does not name keeps LOAD"*",8,1 exactly. */
    var ch = MACHINE ? choicesOf(inserted) : [];
    if (ch.length === 1 && ch[0].file) {
      btnLoad.dataset.cmd = loadCmdFor(ch[0].file);
      btnLoad.textContent = tape ? "Load \"" + ch[0].file + "\"" : "Load \"" + ch[0].file + "\",8,1";
    } else if (ch.length) {
      btnLoad.textContent = "Load…";
    }
    /* 🆕 2026-10-04 — ONE BUTTON, LOAD OR RUN (his ruling): Run only when a load
       came back to READY. and RUN was not typed. It types exactly RUN. */
    if (MACHINE && loadMode === "run") {
      btnLoad.dataset.cmd = "RUN";
      btnLoad.textContent = "Run";
    }
    btnLoad.classList.toggle("is-next", !!(MACHINE && loadMode === "run"));
    /* 🆕 2026-12-10 — the corner's Start group shows only when there is a Run to press */
    if (MACHINE && deckStart) deckStart.classList.toggle("is-gone", loadMode !== "run");
    paintDir();
    paintLever();
    paintDatasette();
  }
  function loadDefault() { loadMode = "load"; dirMode = "load"; paintLoad(); }

  /* 🆕 2026-10-04 — THE DATASETTE (his rulings, Phase 4): the cassette shows
     while a tape is in, with the game's name printed on its blank label (in
     code, never in the art; it shrinks and wraps rather than clips). The
     Datasette itself, its sequences, hubs and counter, is driveinsert.js's
     CAT_DRIVE.tape; this only says what should be in it. Painted with the Load
     button, so every insert, swap, eject and power-off repaints it. While a
     sequence is playing, the sequence owns the cassette and this waits. */
  function paintDatasette() {
    var T = window.CAT_DRIVE && window.CAT_DRIVE.tape;
    if (!T) return;
    var tape = !!(MACHINE && inserted && medium === "tape");
    T.present(tape, tape ? inserted.displayName : "");
  }

  /* 🆕 2026-10-04 — RESET AND WAIT FOR READY. (Phase 2's Eject and Insert).
     📏 Measured: cat:resetdone comes back 75 frames after the restart, BEFORE
     the KERNAL has finished booting, and keys typed in that gap are lost (the
     rig's next typed line lost its first character). So the game is only over
     once the boot screen's READY. is really up. */
  function resetToReady() {
    return machineCall({ type: "cat:reset" }, ["cat:resetdone", "cat:resetfailed"], 20000)
      .then(function (r) {
        if (r.type !== "cat:resetdone") throw new Error(String(r.reason || "no reason given"));
        return machineCall({ type: "cat:awaitready", ms: 15000 }, ["cat:atready"], 20000);
      })
      .then(function () { gameOn = false; loadMode = "load"; dirMode = "load"; });
  }

  /* =======================================================================
     🆕 2026-10-01 — THE LOAD CHOICE, THE DISK PICKER, AND THE INPUT A TITLE
     STARTS ON. Chat's handoff ("Load Choice Prompt + Multi-Disk Sets") and
     Andrew's rulings of the same day.

     LOAD. A title in the library manifest (roms/_library.json, git-ignored,
     read by library.js) lists what Load may load. One entry loads straight
     away; two or more open a small prompt with ONLY those entries — never a
     game part, a data file or a divider off the directory. The hub then TYPES
     the matching LOAD"<file>",8,1 itself, so the LOAD/RUN theatre still plays
     and the player sees what to type next time. An entry can instead carry
     text, which the prompt shows in place of loading anything.

     THE DISK PICKER. Two images keep the one "Swap to …" button. Three or more
     get ONE button that opens the same small prompt, listing that set's images
     by their plain labels ("Disk 2"). Never an automatic swap: the player swaps
     when the game asks, as on the machine.

     🚫 MOUSE ONLY, both of them — no new key, because every free key is one a
     game may want. Clicking outside closes them; so does Cancel. Neither opens
     while the machine is paused or busy, and pausing closes either. Every
     choice ends in focusMachine(), so the next key goes into the C64.

     THE INPUT A TITLE STARTS ON (his ruling, replacing two earlier drafts).
     Every title starts on joystick port 2; a title the manifest marks `port: 1`
     starts on port 1. After the hub has typed LOAD and RUN, it switches to
     that. 🔄 And it LEARNS: whatever the player switches to during a game — F9
     or a port, F2 or the Arrows switch — is remembered for that title and used
     on its next load. 🔄 2026-10-02: that is {port, arrows} now; the keyboard
     is always live, so there is no keyboard to switch to. Stored in this browser's
     localStorage under INPUT_STORE (Fang Rock keeps it in its own profile for
     the arcade:// origin) — never in the repo, and losing it only means the
     next load starts on the default again.
     ⚠️ This supersedes the 2026-09-08 note in emu.js ("not a per-title
     default"): that described a guessed default; this is the player's own
     last choice for that title.
     ===================================================================== */
  var INPUT_STORE = "plc.c64.input";
  var learnFor = null;   /* the title whose input changes are being remembered */
  var learnWant = null;  /* what the handover asked for; lessons start once the machine reports it */
  var pickEl    = document.getElementById("c64-pick");
  var pickTitle = document.getElementById("c64-pick-title");
  var pickBody  = document.getElementById("c64-pick-body");
  var pickAnchor = null;

  function choicesOf(disk) {
    return disk && disk.library && Array.isArray(disk.choices) ? disk.choices : [];
  }
  function loadCmdFor(file) {
    return medium === "tape" ? 'LOAD"' + file + '"' : 'LOAD"' + file + '",8,1';
  }
  function sideLabel(disk, i) {
    var f = disk && disk.files && disk.files[i];
    return (f && f.label) || sideName(i);
  }

  /* the prompt sits ABOVE what opened it — in full screen that is the strip —
     and drops below only where there is no room above */
  function placePick() {
    if (!pickAnchor || pickEl.hidden) return;
    /* 🆕 2026-12-14 (his ruling) — the Play / Instructions choice sits IN FRONT
       OF THE MONITOR, centred on the glass, not beside the game's row */
    var glass = document.getElementById("screen-shell");
    if (pickEl.classList.contains("is-centre") && glass && glass.offsetParent) {
      var g = glass.getBoundingClientRect();
      var cw = pickEl.offsetWidth, chh = pickEl.offsetHeight;
      pickEl.style.left = Math.round(Math.max(8, Math.min(g.left + (g.width - cw) / 2, window.innerWidth - cw - 8))) + "px";
      pickEl.style.top = Math.round(Math.max(8, Math.min(g.top + (g.height - chh) / 2, window.innerHeight - chh - 8))) + "px";
      return;
    }
    var r = pickAnchor.getBoundingClientRect();
    var w = pickEl.offsetWidth, h = pickEl.offsetHeight;
    var left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    /* in full screen, above the whole STRIP, not just the button inside it */
    var deckEl = document.getElementById("deck");
    var above = fullView && deckEl.contains(pickAnchor) ? deckEl.getBoundingClientRect().top : r.top;
    var top = above - h - 6;
    if (top < 8) top = Math.min(r.bottom + 6, window.innerHeight - h - 8);
    pickEl.style.left = Math.round(left) + "px";
    pickEl.style.top = Math.round(top) + "px";
  }

  function closePick(refocus) {
    if (!pickEl || pickEl.hidden) return;
    pickEl.hidden = true;
    pickEl.classList.remove("is-lever", "is-centre");
    pickBody.textContent = "";
    if (pickAnchor) pickAnchor.setAttribute("aria-expanded", "false");
    pickAnchor = null;
    if (refocus) focusMachine();
  }

  function cancelButton(text) {
    var c = document.createElement("button");
    c.type = "button";
    c.className = "btn c64-pick__cancel";
    c.textContent = text;
    c.addEventListener("click", function () { closePick(true); });
    return c;
  }

  function showPick(anchor, title) {
    pickTitle.textContent = title;
    pickAnchor = anchor;
    anchor.setAttribute("aria-expanded", "true");
    pickEl.hidden = false;
    placePick();
  }

  /* items: [{label, lit, onPick}]. `lever`: the popped-out disk's own menu,
     which opens while the lever holds the machine paused (5a) */
  function openPick(anchor, title, items, lever) {
    if ((paused && !lever) || pauseAsk || busy) return;
    closePick();
    pickEl.classList.toggle("is-lever", !!lever);
    items.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn c64-pick__opt" + (it.lit ? " is-lit" : "");
      b.textContent = it.label;
      b.disabled = !!it.lit;
      b.setAttribute("aria-pressed", String(!!it.lit));
      b.addEventListener("click", function () {
        if ((paused && !lever) || busy) return;
        closePick();
        it.onPick();
      });
      pickBody.appendChild(b);
    });
    pickBody.appendChild(cancelButton("Cancel"));
    showPick(anchor, title);
  }

  /* a `text` entry: the hub shows it, nothing is loaded */
  function showPickText(anchor, entry) {
    if (paused || pauseAsk || busy) return;
    closePick();
    pickEl.classList.add("is-centre");
    var t = document.createElement("div");
    t.className = "c64-pick__text";
    t.textContent = entry.text;
    pickBody.appendChild(t);
    pickBody.appendChild(cancelButton("Close"));
    showPick(anchor, entry.label);
  }

  function chooseEntry(entry) {
    if (entry.text !== undefined) { showPickText(loadAnchor(), entry); return; }
    loadThenRun(loadCmdFor(entry.file));
  }

  function pressLoad() {
    if (loadMode === "run") { runLoaded(); return; }
    /* 🆕 2026-10-04 — NO DISK, NOTHING TYPED (his ruling, the hang pass). An
       empty drive's LOAD can only fail, and about one in 40 of those never
       comes back (emu.js, THE STUCK DRIVE). A typed LOAD still reaches the
       machine; only the button stops here. */
    if (!inserted) {
      if (busy) return;
      write("no disk in the drive.", "warn");
      mediaNudge = true; mediaDismissed = false; paintMediaHint();   /* 🆕 2026-12-09: Insert is the next step */
      focusMachine();
      return;
    }
    var ch = choicesOf(inserted);
    if (ch.length > 1) {
      if (!pickEl.hidden && pickAnchor === loadAnchor()) { closePick(true); return; }
      openPick(loadAnchor(), "Load " + inserted.displayName + ":", ch.map(function (e) {
        return { label: e.label, onPick: function () { chooseEntry(e); } };
      }));
      pickEl.classList.add("is-centre");
      placePick();
      return;
    }
    if (ch.length === 1) { chooseEntry(ch[0]); return; }
    loadThenRun(btnLoad.dataset.cmd);
  }

  function pickDisk(anchor) {
    var disk = inserted;
    if (!disk || !disk.files) return;
    if (!pickEl.hidden && pickAnchor === anchor) { closePick(true); return; }
    var cur = disk.side || 0;
    openPick(anchor, "Put in the drive:", disk.files.map(function (f, i) {
      return { label: sideLabel(disk, i), lit: i === cur, onPick: function () { machineSwap(i); } };
    }));
  }

  /* ---- the input a title starts on, and what the player teaches it ------ */
  function readInputs() {
    try {
      var all = JSON.parse(window.localStorage.getItem(INPUT_STORE) || "{}");
      return all && typeof all === "object" && !Array.isArray(all) ? all : {};
    } catch (e) { return {}; }
  }
  /* 🔄 2026-10-02 — {port, arrows} per title (his ruling). A value stored
     before that is ONE string and is read as: "1"/"2" = that port, "keyboard" =
     the arrows on the cursor keys (that player wanted keys for this title) with
     the manifest's port. It is rewritten in the new shape the next time the
     player changes something for that title. */
  function startingInput(disk) {
    var v = readInputs()[disk.id];
    var want = { port: disk.port === 1 ? "1" : "2", arrows: "stick" };
    if (v === "1" || v === "2") want.port = v;
    else if (v === "keyboard") want.arrows = "cursor";
    else if (v && typeof v === "object") {
      if (v.port === "1" || v.port === "2") want.port = v.port;
      if (v.arrows === "stick" || v.arrows === "cursor") want.arrows = v.arrows;
    }
    return want;
  }
  function rememberInput(disk, v) {
    var all = readInputs(), was = all[disk.id];
    if (was && typeof was === "object" && was.port === v.port && was.arrows === v.arrows) return;
    all[disk.id] = { port: v.port, arrows: v.arrows };
    try { window.localStorage.setItem(INPUT_STORE, JSON.stringify(all)); } catch (e) { /* private window: nothing learned, nothing broken */ }
  }
  /* after LOAD and RUN: the keyboard the typing needed hands over to the
     title's input, and from here on a change the player makes is a lesson */
  function applyInput(disk) {
    if (!disk || !disk.library || disk !== inserted || machineOff) return;
    var want = startingInput(disk);
    learnFor = disk;
    learnWant = want;
    postMachine({ type: "cat:setinput", port: want.port, arrows: want.arrows });
  }
  /* 🚨 Only while a game is running and the hub is not typing: the hub's own
     typing switches the machine to the keyboard, and that is not the player's
     choice. 🚨 NOR IS THE HANDOVER: until the machine reports the input
     applyInput asked for, the reports are the hub's own switch arriving, and
     storing them would write the default down as if the player had picked it —
     which would then outvote a later `port: 1` in the manifest (measured: the
     rig's control caught exactly that). Learned from the machine's REPORTS, so
     what is remembered is what actually took, never what was clicked. */
  function learnInput() {
    if (!learnFor || learnFor !== inserted || busy || side.arrows === null || side.port === null) return;
    var now = { port: side.port, arrows: side.arrows };
    if (learnWant !== null) { if (now.port === learnWant.port && now.arrows === learnWant.arrows) learnWant = null; return; }
    /* 🚨 port and arrows come back as TWO reports. The second one landing after
       the handover had already matched would otherwise be learned, writing the
       title's default down as if the player had chosen it (measured: verify-c64
       §Q's control caught every title learned). Only a real change is a lesson. */
    /* `start` already reflects anything stored, so "same as start" means nothing changed */
    var start = startingInput(learnFor);
    if (now.port === start.port && now.arrows === start.arrows) return;
    rememberInput(learnFor, now);
  }

  function machineInsert(disk) {
    if (busy) return;
    if (machineOff) { write("the c64 is switched off. power it on first.", "warn"); return; }
    leverOpen = false; leverPaused = false;   /* 🆕 5a: the outgoing disk leaves from where it is */
    setBusy(true);
    if (mediumOfDisk(disk) !== "tape") led.classList.add("on");   /* 🔄 5a: the 1541's lamp, not a tape's */
    /* 🆕 2026-09-17 — the drive's red lamp comes on SOLID for the access, and a
       cartridge never lights it at all: a cart is read by the CPU on power-up,
       the drive is not touched, and lighting it would be the corner telling a
       lie about the machine. */
    /* the next Insert clears a ?FILE NOT FOUND blink (his ruling) */
    /* 🔄 2026-10-05 (Phase 5a) — and never for a TAPE: the red light is the
       1541's, and a tape goes into the Datasette (its counter is the tape's) */
    paintDrive(isCartridge(disk) || mediumOfDisk(disk) === "tape" ? null : "loading");
    releaseMachineFocus();
    var files = (disk.files || []).map(function (f) { return new URL(f.url, location.href).href; });
    /* 🆕 2026-10-04 — INSERT WHILE A GAME IS RUNNING RESETS FIRST (his ruling).
       At a bare READY. it still goes into the running machine, no reset (§C). */
    var ended = gameOn;
    var diskIn = false;   /* the 1541's animation put this disk in (and shut the latch) */
    (ended ? resetToReady()
      .then(function () { write("game ended: reset for the new disk.", "dim"); },
            function (err) { throw new Error("the game would not stop: " + err.message); }) : Promise.resolve())
      /* 🔄 2026-10-04 — a tape plays the real Datasette in the bay (Phase 4) */
      /* 🔄 2026-10-05 — AND A DISK PLAYS THE REAL 1541 (his redesign, Phase 4b):
         no scene over the screen any more. THE OUTGOING ITEM LEAVES FIRST (his
         ruling): a tape leaves the Datasette, or a disk is pulled out of the 1541
         (latch up, out downward); then the new one goes in. A tape over a tape is
         the Datasette's own sequence (it takes the old one out itself). */
      .then(function () {
        var toTape = mediumOfDisk(disk) === "tape";
        var D = DRIVE.disk;
        var out = Promise.resolve();
        if (MACHINE && medium === "tape" && inserted && DRIVE.tape && !toTape) out = DRIVE.tape.eject();
        else if (MACHINE && medium === "disk" && inserted && !isCartridge(inserted) && D) {
          var was = inserted;
          out = latchTo("up").then(function () { return D.eject(was.displayName, detailDisk(was), detailBack(was)); });
        }
        return out.then(function () {
          if (toTape) return DRIVE.tape ? DRIVE.tape.insert(disk.displayName) : null;
          /* a .CRT is a cartridge: it never goes near the drive */
          if (!MACHINE || isCartridge(disk) || !D) return null;
          diskIn = true;
          return latchTo("up")
            .then(function () { return D.insert(disk.displayName, detailDisk(disk), detailBack(disk)); })
            .then(function () { return latchTo("down"); });
        });
      })
      .then(function () {
        return machineCall({ type: "cat:insert", files: files }, ["cat:inserted", "cat:insertfailed"], 60000);
      })
      .then(function (m) {
        if (m.type === "cat:inserted") {
          disk.side = 0;
          learnFor = null; learnWant = null;
          medium = m.medium === "tape" ? "tape" : "disk";
          setDrive(disk);
          /* the animation already shut the latch on a disk it put in */
          if (!isCartridge(disk) && !diskIn) latchFor(disk);
          paintLoad();
          renderSwap(disk);
          write((medium === "tape" ? "tape inserted: " : "disk inserted: ") + disk.displayName.toUpperCase(), "dim");
        } else {
          /* 🚨 THE BLINK IS SPENT HERE, and only here: on a real 1541 a blinking
             red light is the DOS error signal, so this is the one moment it is
             telling the truth. */
          paintDrive("failed");
          paintDatasette();   /* the cassette the sequence dropped in goes again */
          if (diskIn) latchTo("up");   /* and the drive is empty again */
          write("could not insert " + disk.displayName.toUpperCase() + ": " + String(m.reason || "no reason given"), "err");
        }
      })
      .catch(function (err) {
        paintDrive("failed");
        paintDatasette();
        if (diskIn) latchTo("up");
        if (!err.byPowerOff) write("could not insert " + disk.displayName.toUpperCase() + ": " + err.message, "err");
      })
      .then(function () {
        /* 🆕 2026-12-10 — in by a double-click (or Enter): load it now, as Load did */
        var go = autoLoadNext && inserted === disk;
        autoLoadNext = false;
        led.classList.remove("on");
        if (!driveBay.classList.contains("is-failed")) paintDrive(null);
        setBusy(false);
        ready();
        renderBox();
        focusMachine();
        if (go) pressLoad();
      });
  }

  /* 🔄 2026-10-04 — EJECT IS A FULL STOP (his ruling, "Eject (ends game)"):
     the drive is emptied, then the machine is reset, so it ends on the boot
     screen's READY. with the latch up and the green lamp on.
     🚨 A PAUSED MACHINE IS RESUMED FIRST. A reset is paced in emulated frames,
     so it cannot finish on a frozen machine, and the end state is a READY.
     prompt. This replaces 2026-09-25's "Eject works without unpausing". */
  function machineEject() {
    if (busy) return;
    leverOpen = false; leverPaused = false;   /* 🆕 5a: it leaves from where it is; the pause is woken below */
    setBusy(true);
    var was = inserted.displayName.toUpperCase();
    var wake = paused
      ? machineCall({ type: "cat:resume" }, ["cat:resumed", "cat:resumefailed"], 5000)
          .then(function (m) {
            if (m.type !== "cat:resumed") throw new Error("the machine would not resume: " + String(m.reason || "no reason given"));
            paused = false;
            paintPause();
          })
      : Promise.resolve();
    wake
      .then(function () { return machineCall({ type: "cat:eject" }, ["cat:ejected", "cat:ejectfailed"], 20000); })
      .then(function (m) {
        if (m.type !== "cat:ejected") throw new Error(String(m.reason || "no reason given"));
        learnFor = null; learnWant = null;
        /* 🆕 2026-10-04 — a tape leaves the Datasette: lid open, tape out, lid shut */
        if (medium === "tape" && DRIVE.tape) {
          tapeLeaving = true;
          DRIVE.tape.eject().then(function () { tapeLeaving = false; paintEjectIcon(); });
        }
        /* 🆕 2026-10-05 — a disk leaves the 1541 (his redesign, Phase 4b): the
           latch lifts, then the disk slides out downward and is gone. Its label
           says the side that was in. */
        var out = medium === "disk" && inserted && !isCartridge(inserted) && DRIVE.disk
          ? { name: inserted.displayName, side: detailDisk(inserted), back: detailBack(inserted) } : null;
        medium = null;
        setDrive(null);
        var lift = latchTo("up");
        if (out) lift.then(function () { return DRIVE.disk.eject(out.name, out.side, out.back); });
        renderSwap(null);
        return resetToReady().catch(function (err) { throw new Error("the disk is out, but the reset failed: " + err.message); });
      })
      .then(function () {
        write("removed: " + was + ". game over: back to ready.", "dim");
      })
      .catch(function (err) { if (!err.byPowerOff) write("could not eject: " + err.message, "err"); })
      .then(function () { paintLoad(); setBusy(false); ready(); renderBox(); focusMachine(); });
  }

  /* A command button on the real C64: TYPE the string, then RETURN. */
  function machineType(cmd) {
    if (busy) return;
    setBusy(true);
    machineCall({ type: "cat:type", text: String(cmd) + "\n" }, ["cat:typed", "cat:typefailed"], 30000)
      .then(function (m) {
        if (m.type !== "cat:typed") throw new Error(String(m.reason || "no reason given"));
      })
      .catch(function (err) { if (!err.byPowerOff) write("could not type " + String(cmd) + ": " + err.message, "err"); })
      .then(function () { setBusy(false); focusMachine(); });
  }

  /* 🔄 2026-10-04 — F12 WORKS AT ALL TIMES (his ruling, the hang pass), the
     hub waiting on a load included: a stuck drive used to hold the deck busy
     for two minutes with Reset refused. Only a second reset on top of one is
     refused, and a paused machine (F-keys do nothing there, his 2026-09-25 rule).
     A load whose wait ends during this sees resetSeq move and stays quiet.
     `why` "stuck" is the stuck drive (emu.js watchDrive): the same reset, then
     it waits for READY. and says what happened in plain words. */
  function machineReset(why) {
    if (resetting || !machineStarted || paused) return;
    resetting = true;
    resetSeq++;
    syncBusy();
    var was = inserted ? inserted.displayName.toUpperCase() : "";
    machineCall({ type: "cat:reset" }, ["cat:resetdone", "cat:resetfailed"], 20000)
      .then(function (m) {
        if (m.type !== "cat:resetdone") throw new Error(String(m.reason || "no reason given"));
        learnFor = null; learnWant = null;
        gameOn = false;
        loadMode = "load";
        dirMode = "load";
        if (why !== "stuck") { write("reset." + (was ? " " + was + " is still in." : ""), "dim"); return null; }
        return machineCall({ type: "cat:awaitready", ms: 15000 }, ["cat:atready"], 20000).then(function () {
          write("the drive stopped answering, so the c64 was reset." + (was ? " " + was + " is still in the drive." : ""), "warn");
        });
      })
      .catch(function (err) { if (!err.byPowerOff) write("could not reset: " + err.message, "err"); })
      .then(function () { resetting = false; paintDrive(null); paintLoad(); syncBusy(); ready(); focusMachine(); });
  }

  /* ---- the sides of a multi-disk game ------------------------------------
     His second addendum, written because swapping has gone wrong for him before:
     the player never picks a FILE, never needs a second drive, and never has to
     wonder which side is in.
       - The sides are ONE library entry already: library.js pairs "- d1 / d2",
         "(Disk 1)", "Side A / B" off the file names, and Insert puts side A in.
       - DRIVE 8 ONLY. A swap writes the other side over the drive's other slot
         in the running machine (emu.js putIn) — the same drive a game asks for.
       - ONE CONTROL, only while such a game is in: two sides get one button,
         "Swap to Side B"; more than two get one button per side, so any side is
         still a single click (cycling through the others to reach one would
         show the game sides it never asked for). The side that is in is lit,
         like the port the stick is in.
       - "Now playing: Side A" beside the drive, always, from the machine's answer.
     🚫 Out of scope, his words: noticing that a game wants the other side. */
  function sideName(i) { return "Side " + String.fromCharCode(65 + i); }

  function renderSides(disk) {
    sideSwap.textContent = "";
    var multi = !!(disk && disk.runner === "emulator" && disk.files && disk.files.length > 1 && disk === inserted);
    sideSwap.hidden = !multi;
    driveSide.hidden = !multi;
    if (MACHINE && selected) paintDetailLine(selected);   /* the side in the drive changed */
    if (!multi) { driveSide.textContent = ""; paintMediaHint(); return; }
    var cur = disk.side || 0;
    driveSide.textContent = "Now playing: " + sideLabel(disk, cur);
    var add = function (i, label, lit) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn side-btn" + (lit ? " is-lit" : "");
      b.textContent = label;
      b.dataset.side = String(i);
      b.setAttribute("aria-pressed", String(lit));
      b.disabled = lit;
      b.addEventListener("click", function () { machineSwap(i); });
      sideSwap.appendChild(b);
    };
    if (disk.files.length === 2) { add(cur === 0 ? 1 : 0, "Swap to " + sideLabel(disk, cur === 0 ? 1 : 0), false); paintMediaHint(); return; }
    /* 🔄 2026-10-01 — three or more: ONE button, and the set in a small picker
       (Chat's handoff), rather than a row of buttons that grows with the set */
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn side-btn side-btn--pick";
    b.textContent = "Swap disk…";
    b.setAttribute("aria-haspopup", "true");
    b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", function () { pickDisk(b); });
    sideSwap.appendChild(b);
    paintMediaHint();   /* 🆕 2026-12-09: the buttons are new, so the hint goes back on */
  }

  var swapSentAt = 0;   /* RIG: when the last cat:swap left for the machine */
  function machineSwap(index) {
    var disk = inserted;
    if (busy || !disk || !disk.files || !disk.files[index] || index === (disk.side || 0)) return;
    leverOpen = false; leverPaused = false;   /* 🆕 5a: a Change Disk from the lever starts from the popped disk */
    setBusy(true);
    if (mediumOfDisk(disk) !== "tape") led.classList.add("on");   /* 🔄 5a: the 1541's lamp, not a tape's */
    /* 🆕 2026-10-03 — red SOLID for the swap (it clears a blink, too), and the
       latch comes up, waits, and goes down again around it, as a hand would */
    /* 🔄 2026-10-05 — THE SWAP IS ANIMATED (his ruling, Phase 4b item 4): the
       disk comes OUT (latch up, out downward) and the next one goes IN (rises,
       slides in, latch down), the same sequences and timings as Eject and
       Insert. ⭐ THE MACHINE SWAPS WHEN THE DRIVE IS EMPTY: cat:swap is sent the
       moment the outgoing disk is gone, and the incoming one rises while the
       core changes the image; the latch drops once both are done. Every swap
       in the corner comes through here (there is no automatic one: line ~1200). */
    paintDrive(mediumOfDisk(disk) === "tape" ? null : "loading");   /* 🔄 5a: not for a tape */
    var D = DRIVE.disk;
    var animate = mediumOfDisk(disk) !== "tape" && !isCartridge(disk) && !!D;
    var lever, sent;
    var from = disk.side || 0;
    var send = function () {
      swapSentAt = Date.now();
      return machineCall({ type: "cat:swap", index: index }, ["cat:swapped", "cat:swapnote"], 60000);
    };
    if (animate && sameDisk(disk, from, index)) {
      /* 🆕 2026-10-05 — THE SAME DISK, ITS OTHER SIDE (his rulings): out to the
         slot, TURNED OVER there on its vertical axis, back in. ⭐ cat:swap goes
         the moment it is out of the slot (the drive is empty), BEFORE the flip:
         the flip and the slide back in play while the core swaps the image. */
      var empty;
      var emptyNow = new Promise(function (res) { empty = res; });
      var turned = latchTo("up").then(function () {
        return D.turnOver(disk.displayName, diskWords(disk, from), isSideB(disk, from),
                          diskWords(disk, index), isSideB(disk, index), empty);
      });
      turned.then(empty, empty);   /* never left waiting, whatever the animation did */
      sent = emptyNow.then(send);
      lever = Promise.all([turned, sent.catch(function () {})]).then(function () { return latchTo("down"); });
    } else if (animate) {
      /* a DIFFERENT disk: no flip. The new one goes in the face it is (a Side B
         plain side up, no label). */
      var outWords = diskWords(disk, from), inWords = diskWords(disk, index);
      var emptied = latchTo("up").then(function () { return D.eject(disk.displayName, outWords, isSideB(disk, from)); });
      sent = emptied.then(send);
      var goneIn = emptied.then(function () { return D.insert(disk.displayName, inWords, isSideB(disk, index)); });
      lever = Promise.all([goneIn, sent.catch(function () {})]).then(function () { return latchTo("down"); });
    } else {
      lever = mediumOfDisk(disk) === "tape" ? Promise.resolve() : latchTo("cycle");
      swapSentAt = Date.now();
      sent = machineCall({ type: "cat:swap", index: index }, ["cat:swapped", "cat:swapnote"], 60000);
    }
    sent
      .then(function (m) {
        if (m.type !== "cat:swapped") throw new Error(String(m.note || "no reason given").replace(/^could not swap: /, ""));
        disk.side = Number(m.index) || 0;
        loadMode = "load";   /* 🆕 2026-10-04 — a waiting Run was for the other disk */
        dirMode = "load";    /* 🆕 5a: and so was a waiting List */
        write(sideLabel(disk, disk.side).toLowerCase() + " is in the drive.", "dim");
      })
      .catch(function (err) { if (!err.byPowerOff) write("could not swap sides: " + err.message, "err"); })
      .then(function () { return lever; })
      .then(function () {
        led.classList.remove("on");
        paintDrive(null);
        paintLoad();
        setBusy(false);
        renderSides(inserted);
        focusMachine();
      });
  }


  /* =======================================================================
     🆕 2026-10-05 — PHASE 5a: THE LEVER, THE DATASETTE'S KEYS, HARD RESET.
     Behaviour only (his rulings; layout and art are 5b-5d).
     THE LEVER (the 1541's latch, a disk in): a click OPENS it, and the disk
       springs out about half an inch and stays out. A RUNNING GAME pauses while it
       is open, like Help, and only if the lever did the pausing does shutting
       it resume. Shut again with the disk still in: the disk goes back, the
       latch drops. With a tape, a cartridge or nothing in, it does nothing (the
       tape's EJECT key is the tape's way out).
     THE POPPED-OUT DISK takes a click: Remove (the Eject path: the game ends,
       back to READY), and for a game with more than one file, Change Disk,
       listing every disk and side ("Disk 1, Side B", "Disk 3"), the one in lit.
       ⭐ Change Disk IS machineSwap, the swap button's own path: no second
       mechanism, and the game keeps going (no reset), as a swap always has.
     PLAY on the Datasette, with a tape in, presses Load (whatever Load would
       do: Load, the choice, or Run). EJECT on it takes the tape out (Eject).
     RESET'S ARROW offers Hard Reset: the disk or tape comes out and the machine
       restarts (the Eject path). Reset itself is unchanged: soft, media in.
     ===================================================================== */
  function leverable() {
    return !!(MACHINE && machineStarted && !machineOff && inserted && medium === "disk" &&
              !isCartridge(inserted) && DRIVE.disk && DRIVE.disk.pop);
  }
  function paintLever() {
    if (!leverBtn) return;
    leverBtn.disabled = !leverable();
    leverBtn.classList.toggle("is-open", leverOpen);
    leverBtn.title = !leverable() ? "" : leverOpen ? "Shut the lever: the disk goes back in" : "Open the lever: the disk pops out";
    if (dsPlay) dsPlay.disabled = !(MACHINE && inserted && medium === "tape");
    if (dsEject) dsEject.disabled = !(MACHINE && inserted && medium === "tape");
  }
  function openLever() {
    var D = DRIVE.disk;
    if (leverOpen || busy || !leverable() || D.busy() || driveBay.classList.contains("is-dropping") || driveBay.classList.contains("is-lifting")) return;
    closePick();
    leverOpen = true; leverPaused = false;
    paintLever();
    var disk = inserted, k = disk.side || 0;
    latchTo("up").then(function () {
      if (leverOpen && inserted === disk) return D.pop(disk.displayName, diskWords(disk, k), isSideB(disk, k));
    });
    /* 🔄 2026-10-05 (his ruling) — it pauses only a RUNNING GAME (the hub's
       gameOn), never a machine at READY; one the player paused stays theirs */
    if (!gameOn || paused || pauseAsk) return;
    pauseAsk = true;
    paintPause();
    machineCall({ type: "cat:pause" }, ["cat:paused", "cat:pausefailed"], 5000)
      .then(function (m) { if (m.type === "cat:paused") { paused = true; leverPaused = true; } })
      .catch(function () { /* the lever still opens on a machine that would not stop */ })
      .then(function () {
        pauseAsk = false;
        paintPause();
        /* shut (or the disk taken) before the pause landed: hand the machine back */
        if (!leverOpen && leverPaused) { leverPaused = false; pressPause(); }
      });
  }
  function closeLever() {
    var D = DRIVE.disk;
    if (!leverOpen || D.busy()) return;
    leverOpen = false;
    closePick();
    paintLever();
    D.unpop().then(function () { if (!leverOpen && inserted) return latchTo("down"); });
    if (pauseAsk) return;                      /* openLever's answer will see it shut */
    var owed = leverPaused && paused;
    leverPaused = false;
    if (owed) pressPause(); else focusMachine();
  }
  function leverMenu() {
    if (!leverOpen || !inserted || busy || (DRIVE.disk && DRIVE.disk.busy())) return;
    if (!pickEl.hidden && pickAnchor === leverBtn) { closePick(); return; }
    var disk = inserted;
    var items = [{ label: "Remove", onPick: leverRemove }];
    if (disk.files && disk.files.length > 1) items.push({ label: "Change Disk…", onPick: function () { leverChange(disk); } });
    openPick(leverBtn, disk.displayName + ":", items, true);
  }
  function leverChange(disk) {
    if (disk !== inserted || !leverOpen) return;
    var cur = disk.side || 0;
    openPick(leverBtn, "Put in the drive:", disk.files.map(function (f, i) {
      return { label: sideLabel(disk, i), lit: i === cur, onPick: function () { leverSwap(i); } };
    }), true);
  }
  /* Remove = Eject, End Game (it wakes a paused machine itself) */
  function leverRemove() {
    if (fullView) setFull(false);
    ejectDisk();
  }
  /* Change Disk = the swap button's machineSwap, on a running machine */
  function leverSwap(i) {
    var owed = leverPaused && paused;
    leverPaused = false;
    var go = function () { machineSwap(i); };
    if (!owed) { go(); return; }
    machineCall({ type: "cat:resume" }, ["cat:resumed", "cat:resumefailed"], 5000)
      .then(function (m) { if (m.type === "cat:resumed") { paused = false; paintPause(); } })
      .catch(function () {})
      .then(go);
  }
  function hardReset() {
    if (busy) return;
    if (inserted) { if (fullView) setFull(false); ejectDisk(); }
    else machineReset();
  }


  /* =======================================================================
     🆕 2026-10-07 — THE GAME LIST TAKES THE KEYBOARD (his ruling). Corner only.
     WHO HAS THE KEYBOARD IS WHERE FOCUS IS, nothing else:
       - focus on the list (the list itself or a row): Up / Down move the
         highlight and keep it in view, Enter inserts it (the Insert Disk
         button's own click). Every OTHER key goes on to the C64 through the
         same path as before (the document handler forwards it, and focus
         follows it into the machine), so typing a command still works.
       - focus in the C64's screen: every key is the machine's, exactly as before.
     The list takes the keyboard on FIRST OPEN (the machine says it is ready),
     unless the player has already clicked or typed; and a click on a row keeps
     it there. Insert, Load and the rest hand it to the machine as they always
     have. Moving the highlight scrolls the list, so newly shown rows print. */
  var playerActed = false;   /* a click or a key since the page opened */
  var firstOpenDone = false;
  function focusListRow(disk) {
    if (!MACHINE || !stackLib) return;
    var el = disk && stackLib.querySelector('.crate__pile .disk[data-id="' + cssEsc(disk.id) + '"]');
    try { (el || stackLib).focus({ preventScroll: true }); } catch (e) { (el || stackLib).focus(); }
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
  }
  function firstOpenKeys() {
    if (firstOpenDone || !MACHINE || !stackLib) return;
    firstOpenDone = true;
    var take = function () {
      if (playerActed || machineOff) return;
      var a = document.activeElement;
      if (a && a !== document.body && a !== machineFrame && !stackLib.contains(a)) return;   /* something else has it */
      focusListRow(selected);
    };
    take();
    /* the core settles for a moment after it says ready, and may take focus itself */
    setTimeout(take, 1200);
    setTimeout(take, 3000);
  }
  function listRows() { return stackLib ? stackLib.querySelectorAll(".crate__pile .disk") : []; }
  function moveHighlight(step) {
    var rows = listRows();
    if (!rows.length) return;
    var cur = -1;
    for (var i = 0; i < rows.length; i++) if (selected && rows[i].dataset.id === selected.id) { cur = i; break; }
    var next = cur < 0 ? 0 : Math.max(0, Math.min(rows.length - 1, cur + step));
    var id = rows[next].dataset.id, d = null;
    DISKS.forEach(function (x) { if (x.id === id) d = x; });
    if (!d) return;
    if (d !== selected) select(d, true);
    focusListRow(d);
  }
  function setupListKeys() {
    if (!stackLib) return;
    stackLib.tabIndex = 0;
    stackLib.setAttribute("aria-label", "Game list: Up and Down to choose, Enter to insert");
    stackLib.addEventListener("keydown", function (e) {
      if (!MACHINE || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        moveHighlight(e.key === "ArrowDown" ? 1 : -1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (!busy && selected) insertAndLoad(selected);   /* 🔄 2026-12-10: in, and loading */
      }
    });
    document.addEventListener("mousedown", function () { playerActed = true; }, true);
    document.addEventListener("keydown", function () { playerActed = true; }, true);
  }

  /* 🆕 2026-09-17 — LOAD, AND THEN RUN IF THERE IS ANYTHING TO RUN.
     His ask, built the only way that is safe. The naive version — type RUN after
     a fixed wait — is wrong on a large slice of this library, because a great
     many cracked releases START THEMSELVES the instant the load finishes. On
     those, three keystrokes land inside the running game; on a pure machine-code
     load, RUN prints ?SYNTAX ERROR. So the machine is ASKED whether it is
     genuinely sitting at a BASIC prompt, and RUN is typed only if it says yes.
     ⭐ `ready: false` is a success, not a failure: it is what a self-starting
     crack looks like from out here, and the right response is to do nothing.
     🚫 It must also stay silent on a FAILED load — a failed LOAD"*",8,1 leaves
     READY. on screen, so the drive is asked too, via the lamp state. */
  /* 🆕 2026-12-13 — SAVED SNAPSHOTS (his ask: "the user clicks on the game, and
     we see the game load, but not have to sit there for >3 minutes").
     make-snapshots.mjs loads each game the slow way once, on the laptop, and
     saves the whole machine to roms/_snapshots/<key>.snap (gzip), listing it in
     roms/_snapshots/index.js (window.CAT_SNAPS = { key: bytes }). They live
     under roms/ on purpose: a snapshot holds the game's own code, so it is
     ignored by git exactly as the disk images are, and it ships on the release
     with them ((PCL)\Game\ is on the ship list).
     The key is the title AND the command, so Play and Instructions each have
     their own; only side A / disk 1 (a game starts there). No list, no file, or
     a snapshot the core refuses: the LOAD simply carries on the slow way. */
  var SNAP_DIR = "roms/_snapshots/";
  var SNAP_SHOW_MS = 1400;   /* how long the player sees SEARCHING / LOADING first */
  var snapsOn = true;        /* RIG: make-snapshots.mjs switches them off */
  function snapKey(disk, cmd) {
    return String(disk.id) + "__" + String(cmd).replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  }
  function loadSnapList() {
    if (!MACHINE || window.CAT_SNAPS) return;
    var s = document.createElement("script");
    s.src = SNAP_DIR + "index.js?t=" + Date.now();
    s.onerror = function () { s.remove(); };   /* no snapshots here: every game loads the slow way */
    document.head.appendChild(s);
  }
  /* a promise of the snapshot's bytes, or null when there is none to use */
  function snapFor(disk, cmd) {
    var list = window.CAT_SNAPS;
    if (!snapsOn || !MACHINE || !disk || !list || (disk.side || 0) !== 0) return null;
    var key = snapKey(disk, cmd);
    if (!list[key] || typeof DecompressionStream !== "function") return null;
    return fetch(SNAP_DIR + encodeURIComponent(key) + ".snap")
      .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.blob(); })
      .then(function (b) { return new Response(b.stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); })
      .then(function (ab) { return new Uint8Array(ab); })
      .catch(function () { return null; });
  }

  function loadThenRun(cmd) {
    if (busy) return;
    var disk = inserted;
    var notFound = false;
    var seq = resetSeq;
    learnFor = null; learnWant = null;
    setBusy(true);
    dirMode = "load";          /* 🆕 5a: a LOAD replaces what a List would list */
    /* 🔄 2026-10-05 (Phase 5a) — THE RED LIGHT IS THE 1541's: a TAPE load never
       lights it (it lit on every Load, tapes included); the Datasette's counter
       and hubs are the tape's. The next disk Load clears a blink, too. */
    var onDisk = medium !== "tape";
    paintDrive(onDisk ? "loading" : null);
    /* 🆕 2026-12-13 — A SAVED SNAPSHOT, WHEN THERE IS ONE (snapFor). The LOAD is
       still typed, so the player sees the machine start to load; a moment later
       the whole machine is put back as it was once that game had loaded. No
       snapshot, or one this core refuses, and the LOAD just carries on. */
    var snapBytes = snapFor(disk, cmd);
    var awaitReady = function () { return machineCall({ type: "cat:awaitready", ms: 120000 }, ["cat:atready"], 130000); };
    machineCall({ type: "cat:type", text: String(cmd) + "\n" }, ["cat:typed", "cat:typefailed"], 30000)
      .then(function (m) {
        if (m.type !== "cat:typed") throw new Error(String(m.reason || "no reason given"));
        if (!snapBytes) return awaitReady();
        return Promise.all([snapBytes, new Promise(function (r) { setTimeout(r, SNAP_SHOW_MS); })]).then(function (got) {
          if (!got[0] || seq !== resetSeq) return awaitReady();
          return machineCall({ type: "cat:snaprestore", bytes: got[0] }, ["cat:snaprestored", "cat:snaprestorefailed"], 15000)
            .then(function (x) {
              if (x.type === "cat:snaprestored") return { snap: true };
              write("the saved start would not load (" + String(x.reason || "no reason given") + "), so it is loading the slow way.", "dim");
              return awaitReady();
            });
        });
      })
      .then(function (m) {
        /* 🆕 2026-10-04 — a reset came in while this waited (F12, or the stuck
           drive). The READY. it saw is the boot screen's: no RUN, and the
           reset says its own words. */
        if (seq !== resetSeq) return false;
        if (m.snap) return true;   /* 🆕 2026-12-13: the game is going, from its snapshot */
        /* 🔄 2026-09-25 — NO SILENT FAILURES (his ruling). The machine now says
           WHY it is not at READY., and every "no" but one is said out loud. Only
           "started" is quiet-ish, because it is the right outcome: the game
           started itself and must not be typed into. */
        if (!m.ready) {
          var why = String(m.why || "");
          if (why === "started") { write("it started on its own.", "dim"); return true; }   /* 🚫 never flips to Run */
          if (why === "error") {
            write("the load failed, so run was not typed.", "warn");
            /* 🆕 2026-10-03 — the 1541's DOS error blink, for the one error it
               signals here (his ruling): ?FILE NOT FOUND. */
            notFound = /FILE NOT FOUND/.test(String(m.error || ""));
          }
          else if (why === "noscreen") write("auto-run could not read the c64's screen, so run was not typed. type run yourself.", "warn");
          else if (why === "timeout") write("the load took too long, so run was not typed. type run when it says ready.", "warn");
          else write("run was not typed (" + (why || "no reason given") + "). type run yourself.", "warn");
          return false;
        }
        /* 🆕 2026-10-04 — at READY. with RUN not typed, the button becomes Run */
        if (!autoRun) { loadMode = "run"; write("loaded. press run to start it.", "dim"); return false; }
        return machineCall({ type: "cat:type", text: "RUN\n" }, ["cat:typed", "cat:typefailed"], 30000)
          .then(function (t) {
            if (t.type !== "cat:typed") throw new Error("could not type run: " + String(t.reason || "no reason given"));
            return true;
          }, function (err) {
            if (err.byPowerOff) throw err;
            throw new Error("could not type run: " + err.message);
          })
          .catch(function (err) { if (!err.byPowerOff) loadMode = "run"; throw err; });
      })
      /* 🆕 2026-10-01 — the game is going (it started itself, or RUN was
         typed): hand over to the title's input. Not on a failed load. */
      .then(function (going) { if (going) { gameOn = true; applyInput(disk); } })
      .catch(function (err) {
        if (err.byPowerOff) return;
        write(/^could not type run/.test(err.message) ? err.message + "." : "could not load: " + err.message, "err");
      })
      .then(function () { paintDrive(notFound && onDisk ? "failed" : null); paintLoad(); setBusy(false); focusMachine(); });
  }

  /* 🆕 2026-10-04 — the Run half of the one Load button: types RUN, and the
     button goes back to Load. The game is going, so its input takes over. */
  function runLoaded() {
    if (busy) return;
    var disk = inserted;
    setBusy(true);
    machineCall({ type: "cat:type", text: "RUN\n" }, ["cat:typed", "cat:typefailed"], 30000)
      .then(function (m) {
        if (m.type !== "cat:typed") throw new Error(String(m.reason || "no reason given"));
        loadMode = "load";
        dirMode = "load";
        gameOn = true;
        applyInput(disk);
      })
      .catch(function (err) { if (!err.byPowerOff) write("could not type run: " + err.message + ".", "err"); })
      .then(function () { paintLoad(); setBusy(false); focusMachine(); });
  }

  /* 🆕 2026-10-04 — ONE DIRECTORY BUTTON (his ruling): it types LOAD"$",8, waits
     for READY., then types LIST itself — two things a player would type. A
     failed LOAD"$" (an empty drive) is said, and LIST is not typed after it,
     since LIST would then print whatever program is in memory. Loading "$"
     replaces that program, so a waiting Run goes back to Load too. */
  /* 🔄 2026-10-05 (Phase 5a, his ruling) — TWO PRESSES, like Load and Run: the
     button types LOAD"$",8, and once the directory is in it becomes List
     (bold, lit); List types LIST and it goes back. A tape has no directory, so
     with a tape in it is off (paintDir). Anything that replaces the program in
     memory (a load, a reset, an eject, a swap) puts it back to Load "$",8. */
  function pressDirectory() {
    if (busy) return;
    if (dirMode === "list") { typeList(); return; }
    if (medium === "tape") return;
    setBusy(true);
    var dir = 'LOAD"$",8';
    var seq = resetSeq;
    machineCall({ type: "cat:type", text: dir + "\n" }, ["cat:typed", "cat:typefailed"], 30000)
      .then(function (m) {
        if (m.type !== "cat:typed") throw new Error(String(m.reason || "no reason given"));
        loadMode = "load";
        return machineCall({ type: "cat:awaitready", ms: 60000 }, ["cat:atready"], 70000);
      })
      .then(function (m) {
        if (seq !== resetSeq) return;   /* 🆕 2026-10-04 — a reset came in: no LIST */
        if (!m.ready) {
          write(m.why === "error" ? "no directory: " + String(m.error || "the drive said no").replace(/^\?/, "").toLowerCase() + "." :
                "the directory did not finish, so list was not typed.", "warn");
          return;
        }
        dirMode = "list";
        write("directory loaded. press list to see it.", "dim");
      })
      .catch(function (err) { if (!err.byPowerOff) write("could not read the directory: " + err.message, "err"); })
      .then(function () { paintLoad(); setBusy(false); focusMachine(); });
  }
  function typeList() {
    if (busy) return;
    setBusy(true);
    machineCall({ type: "cat:type", text: "LIST\n" }, ["cat:typed", "cat:typefailed"], 30000)
      .then(function (t) {
        if (t.type !== "cat:typed") throw new Error(String(t.reason || "no reason given"));
        dirMode = "load";
      })
      .catch(function (err) { if (!err.byPowerOff) write("could not type list: " + err.message + ".", "err"); })
      .then(function () { paintLoad(); setBusy(false); focusMachine(); });
  }
  /* the Directory button says what it will type: Load "$",8, or List */
  function paintDir() {
    if (!MACHINE) return;
    var tape = medium === "tape";
    var list = dirMode === "list" && !tape;
    btnList.dataset.cmd = list ? "LIST" : 'LOAD"$",8';
    btnList.textContent = list ? "List" : "Load \"$\",8";
    btnList.classList.toggle("is-next", list);
    btnList.disabled = noCore || tape;
    btnList.title = tape ? "A tape has no directory: this is for a disk in the 1541"
      : list ? "Types LIST: shows the directory that was just loaded"
      : 'Types LOAD"$",8: loads the disk\'s directory. Then the button says List.';
  }

  /* One entry point for every command button and for the tooling surface. */
  function submitCommand(cmd) {
    if (MACHINE && machineStarted) machineType(cmd);
    else execute(cmd);
  }

  /* A key the HUB received while cracked mode was on — the player clicked a
     crate, then typed. Passed on rather than dropped, and focus follows it, so
     the rest of what they type goes straight in. */
  function forwardKey(phase, e) {
    postMachine({ type: "cat:key", phase: phase, code: e.code, key: e.key, keyCode: e.keyCode,
                  shift: e.shiftKey, ctrl: e.ctrlKey, alt: e.altKey });
  }

  /* What a library entry IS, from its first file's name — only so the Insert
     button and the drive animation can say "tape" for a tape. 🚫 Not what the
     machine is told: the machine works that out from the image itself, and
     `medium` above is set from its answer. */
  function mediumOfDisk(disk) {
    var f = disk && disk.files && disk.files[0];
    return f && /\.(t64|tap)$/i.test(String(f.name)) ? "tape" : "disk";
  }

  /* ---- the side panel -----------------------------------------------------
     His addendum: the power rocker with a red light, the two joystick ports,
     and a small keyboard. ONE THING LIT AT A TIME: the keyboard, or the port
     the stick is in; everything else greys.
     🚨 PAINTED FROM THE MACHINE'S REPORTS (cat:inputmode, cat:portmode), never
     from the click — the same rule the play bar's labels have followed since
     2026-09-08: a panel that lights a port the machine did not switch to is a
     panel that lies about why the stick is dead.
     📌 THE PORT SWAP IS REAL, measured 2026-09-16 on the running core: a BASIC
     loop printing PEEK(56320),PEEK(56321) read the stick on port 2 ($DC00 126),
     then after one live switch on port 1 ($DC01 254), then back. */
  /* 🔄 2026-10-02 — {arrows, port}: no input mode any more (his rulings,
     "keyboard and joystick live together"). The keyboard is always live, so
     nothing greys: the live port is lit, and the Arrows switch shows whether
     the arrow keys move the stick or the C64's cursor. */
  var side = { arrows: null, port: null };

  /* THE KEY POSITIONS — his ruling of 2026-09-17, and what is left of the key
     card. The machine types on a real C64's key POSITIONS (emu.js,
     vice_keyboard_keymap), so a PC key's label is not always what appears.

     🔄 RETITLED 2026-09-17, LATER THE SAME DAY, AND THE DIFFERENCE MATTERS. This
     was written as a card that TOLD THE PLAYER where a character had moved to —
     "`"` is Shift+2". It is not that any more. His second ask the same day ("us
     humans need that visual reference") put a translator in the page: emu.js's
     relayKey() reads the character off the PC key the player actually pressed
     and presses the C64 position below for them. So ten of these seventeen rows
     are no longer true as instructions — `"` is Shift+' on the C64 corner now,
     the same as everywhere else, because the page does the moving.
     ⭐ WHAT THE TABLE IS NOW: the RAW POSITIONAL MATRIX, the machine's own
     wiring, and the single source both emu.js's KEYS table and verify-c64 §J
     read so the two can never drift. Read the third column as "where the C64
     keeps this character", not as "what to press".
     📌 EVERY ROW WAS MEASURED on the running core the same day: each PC key
     pressed with real key events, with and without Shift, and the character read
     back out of the C64's screen memory. Anything not listed sits in the same
     place on both keyboards: letters, digits, space, ! # $ % , . / < > ?
     verify-c64 §J presses every row again, as a player would — it types the
     character and checks the machine stored that character.
     Column-first, three to a column: [C64 character, what the card showed, the key] */
  var KEYCARD = [
    ['"', "⇧2", "Shift+2"], ["(", "⇧8", "Shift+8"], [")", "⇧9", "Shift+9"],
    [":", ";", ";"],        [";", "'", "'"],        ["=", "\\", "\\"],
    ["*", "]", "]"],        ["+", "-", "-"],        ["-", "=", "="],
    ["@", "[", "["],        ["&", "⇧6", "Shift+6"], ["'", "⇧7", "Shift+7"],
    ["[", "⇧;", "Shift+;"], ["]", "⇧'", "Shift+'"], ["←", "`", "`"],
    ["£", "Ins", "Insert"], ["↑", "Del", "Delete"]
  ];
  /* 🗑 2026-09-17 — renderKeycard() WAS HERE. The card came off the panel on his
     word ("remove the C64 keys thing ... for now").
     🚨 THE TABLE ABOVE DID NOT GO WITH IT, and must not. Those 17 rows are not a
     design; they are MEASUREMENTS, each one taken off the running core with real
     key events and read back out of screen memory. verify-c64 §J still presses
     every one of them — it just reads them from `__cat.keycard()` now instead of
     off the DOM. Putting the card back is markup; re-measuring is a morning. */

  function paintSide() {
    var lit = function (el, on) {
      el.classList.toggle("is-lit", on);
      el.setAttribute("aria-pressed", String(on));
    };
    lit(sidePort1, side.port === "1");
    lit(sidePort2, side.port === "2");
    lit(arrowsStick, side.arrows === "stick");
    lit(arrowsCursor, side.arrows === "cursor");
    sideArrows.dataset.arrows = side.arrows || "";
    sidePanel.dataset.arrows = side.arrows || "";
    sidePanel.dataset.port = side.port || "";
    sideStatus.textContent = side.port === null ? ""
      : "Joystick in port " + side.port + ". Arrow keys " + (side.arrows === "cursor" ? "are cursor keys." : "move the joystick.");
    paintCable(side.port === "1" ? sidePort1 : side.port === "2" ? sidePort2 : null);
    paintPortLine();
  }

  /* 🆕 2026-10-05 (Phase 5b, his ruling) — THE F9 LINE: the F9 hint sits between
     the two ports, level with their headers, and a solid line joins it to the
     SELECTED port's header, so it moves when the selection does. Measured, so it
     holds at every window size and in full screen. Hidden with no port live. */
  function paintPortLine() {
    var line = document.getElementById("c64-port-line"), hint = document.getElementById("c64-port-hint");
    if (!line || !hint || !MACHINE) return;
    var port = side.port === "1" ? sidePort1 : side.port === "2" ? sidePort2 : null;
    var lab = port && port.querySelector(".c64-part__label");
    hint.style.transform = "";
    if (!lab || sidePanel.hidden || !hint.offsetWidth || !lab.offsetWidth) { line.hidden = true; return; }
    var P = sidePanel.getBoundingClientRect(), h = hint.getBoundingClientRect(), l = lab.getBoundingClientRect();
    /* the hint level with the headers */
    var dy = Math.round((l.top + l.height / 2) - (h.top + h.height / 2));
    hint.style.transform = "translateY(" + dy + "px)";
    var y = l.top + l.height / 2 - P.top;
    var left = port === sidePort1 ? l.right : h.right;
    var right = port === sidePort1 ? h.left : l.left;
    line.hidden = false;
    line.style.left = Math.round(left - P.left + 2) + "px";
    line.style.width = Math.max(0, Math.round(right - left - 4)) + "px";
    line.style.top = Math.round(y - 1) + "px";
    line.dataset.port = side.port;
  }

  /* 🔄 2026-09-17 — A JOYSTICK, NOT A CABLE. This drew a black cable running
     out of the live port and dropping off the bottom of the window; his call
     replaced it with the stick itself, which says the same thing in one glyph
     and costs no geometry at all. The cable had to be position:fixed and
     re-placed on every resize to escape its ancestors' clipping — all of that
     is gone with it.
     ⭐ STILL PAINTED FROM THE MACHINE'S REPORT, never from the click: his ruling
     froze the port labels black, so the stick is the only thing left that says
     which port is live, and it must not be able to disagree with the machine. */
  function paintCable(port) {
    [sidePort1, sidePort2].forEach(function (p) {
      p.classList.toggle("has-stick", p === port);
    });
  }

  /* 🆕 2026-09-17 — THE CARTRIDGE PORT.
     ⚠️ A cartridge is NOT a disk, and this is the one place the corner could
     easily lie about the machine. A real cart auto-starts at power-on: there is
     no LOAD, no drive access, no READY. to type RUN at — and you must switch the
     machine OFF to insert one. So the port fills ONLY for a genuine .CRT, and
     the drive lamps and the auto-RUN below must stay out of its way.
     📌 Empty is the normal state today: the library holds 112 titles and not one
     of them is a .CRT, so nothing has ever been in this slot. That is honest
     rather than broken — library.js already accepts the extension. */
  function isCartridge(disk) {
    if (!disk || disk.runner !== "emulator") return false;
    var f = (disk.files && disk.files[0] && disk.files[0].url) || "";
    return /\.crt$/i.test(String(f));
  }
  /* 🆕 2026-09-17 — THE DRIVE'S TWO LAMPS, and what each one is allowed to say.
     🚨 Green is POWER and is steady; red is ACTIVITY and is SOLID for the length
     of an access; a BLINKING red is the 1541's DOS error signal and belongs to a
     disk that actually failed. The hub used to blink red on every successful
     insert, which to anyone who has used the machine reads as "that disk died".
     🚫 Never call this with "loading" for a cartridge — see isCartridge. */
  /* 🔄 2026-09-17, his ask — THE DECK'S OWN LAMP IS THE SAME DRIVE'S LAMP. The
     little light beside "Drive 8" now follows exactly what the drive bay does,
     because there is only one drive: solid red for the length of an access, dark
     when idle, and the 1 Hz DOS error blink only on a real failure. It used to
     light on an insert and nothing else, so a LOAD — the longest the drive is
     ever busy — left it dark. */
  /* 🆕 2026-10-03 — THE 1541's LATCH (his rulings, the table approved as
     written): no disk in = UP; Insert = DOWN; Swap = UP, a pause, DOWN; Load
     and Reset leave it DOWN; Eject = UP; power off does not move it (a power
     switch moves no lever); a tape leaves it UP, because a tape is in the
     datasette, not the drive. 🚫 It only ever SLIDES (cat.css).
     Every move is queued, so a Swap's lift and drop can never interleave with
     an Insert's. Timings are DRIVE_ART's (driveinsert.js), never copied here. */
  var LATCH = (DRIVE.art && DRIVE.art.latch) || { dropMs: 0, liftMs: 0, swapPauseMs: 0 };
  var latchQueue = Promise.resolve();
  function latchMove(down) {
    return new Promise(function (resolve) {
      if (!driveBay || driveBay.classList.contains("is-latched") === down) { resolve(); return; }
      /* 🆕 2026-10-05 — and the Eject button's latch icon moves with it (item 1) */
      [driveBay, btnEject].forEach(function (el) {
        el.classList.remove("is-dropping", "is-lifting");
        void el.offsetWidth;                /* restart the animation, not resume it */
        el.classList.add(down ? "is-dropping" : "is-lifting");
        el.classList.toggle("is-latched", down);
      });
      setTimeout(function () {
        driveBay.classList.remove(down ? "is-dropping" : "is-lifting");
        btnEject.classList.remove(down ? "is-dropping" : "is-lifting");
        resolve();
      }, down ? LATCH.dropMs : LATCH.liftMs);
    });
  }
  function latchPause() { return new Promise(function (r) { setTimeout(r, LATCH.swapPauseMs); }); }
  /* "down" | "up" | "cycle" (up, pause, down) */
  function latchTo(how) {
    latchQueue = latchQueue.then(function () {
      if (how === "up") return latchMove(false);
      if (how === "down") return latchMove(true);
      return latchMove(false).then(latchPause).then(function () { return latchMove(true); });
    });
    return latchQueue;
  }
  function latchFor(disk) {
    /* a fresh disk into a drive whose latch is already shut has to open it first */
    if (!disk || mediumOfDisk(disk) === "tape") return latchTo("up");
    return latchTo(driveBay && driveBay.classList.contains("is-latched") ? "cycle" : "down");
  }

  function paintDrive(state) {
    if (!driveBay) return;
    driveBay.classList.toggle("is-loading", state === "loading");
    driveBay.classList.toggle("is-failed", state === "failed");
    led.classList.toggle("is-loading", state === "loading");
    led.classList.toggle("is-failed", state === "failed");
  }

  /* 🔄 2026-10-04 — FAST LOAD IS A PLAIN TOGGLE (his ruling, Phase 1). From
     2026-09-17 it was drawn as a cartridge seated in or standing out of the
     port; the port went, so On/Off is said in words on the switch, still
     painted from the machine's answer.
     📌 A .CRT game in the machine still refuses it: a real fast loader WAS a
     cartridge, and the C64 has one expansion port. The library holds none. */
  function paintFast() {
    var taken = isCartridge(inserted);
    btnFast.classList.toggle("is-on", fastLoad && !taken);
    btnFast.setAttribute("aria-pressed", String(fastLoad));
    fastState.textContent = fastLoad && !taken ? "On" : "Off";
    btnFast.disabled = taken;
    btnFast.title = taken
      ? "A cartridge game is in, and a C64 has one expansion port: Fast Load cannot go in with it"
      : (fastLoad ? "Fast Load is on: the drive loads warped. Click to switch it off."
                  : "Fast Load is off: click to switch it on, and the drive loads warped.");
  }
  function paintPower(on) {
    sidePower.setAttribute("aria-pressed", String(on));
    /* 🆕 2026-10-03 — the drive's GREEN lamp is its power, so it goes out with
       the rocker (it used to stay lit with the machine switched off) */
    if (driveBay) driveBay.classList.toggle("is-powered", on);
    if (!on) paintDrive(null);
    sidePower.title = IN_SHELL
      ? "Power off: close the Arcade and go back to the Arcade room"
      : (on ? "Switch the C64 off" : "Switch the C64 on");
  }

  /* THE ROCKER. Inside Fang Rock it is Power Off, his ruling of 2026-09-14:
     it closes the Arcade window, back to the Arcade room — the switch goes
     down and the light goes out first, so the click is seen to land. Outside
     Fang Rock a tab cannot close itself, so it switches the C64 itself off
     (the screen goes dark, the machine and its drive empty) and on again (a
     fresh boot). */
  function pressPower() {
    /* 🚫 NOT blocked while the hub is busy. It is a power switch, and inside
       Fang Rock it is the way out: a load or a reset in flight must never be
       what stops it. Switching off rejects whatever was waiting on the machine,
       and each of those clears `busy` as it settles. */
    if (IN_SHELL) {
      paintPower(false);
      setTimeout(leaveArcade, 320);
      return;
    }
    if (!machineOff) {
      machineOff = true;
      /* what was waiting is cancelled QUIETLY: the player switched it off, and
         "could not type …" landing on the note after "power off." reads as a
         fault (measured — it overwrote the note in verify-cat §L) */
      waiters.splice(0).forEach(function (w) {
        var err = new Error("the c64 is switched off");
        err.byPowerOff = true;
        clearTimeout(w.timer);
        w.reject(err);
      });
      machineFrame.src = "about:blank";
      closePick();
      learnFor = null; learnWant = null;
      if (inserted && inserted.runner === "emulator") setDrive(null);
      medium = null;
      paintLoad();
      renderSwap(null);
      side.arrows = side.port = null;
      paintSide();
      paintPower(false);
      forgetPause();
      write("power off.", "dim");
    } else {
      machineOff = false;
      machineFailed = null;
      machineFrame.src = "emulator/index.html?machine=1&title=CAT";
      paintPower(true);
      forgetPause();
      write("power on.", "dim");
      focusMachine();
    }
    renderBox();
  }

  /* =======================================================================
     🆕 2026-09-25 — PAUSE AND FULL SCREEN (Chat's handoff; his rulings of the
     same day, after the findings were accepted).

     PAUSE. A button on the side panel, MOUSE ONLY — no key, because Esc is
     RUN/STOP and every free key is one a game may want. Click to freeze the
     machine, click again to go on.
       - 🚫 REFUSED while a Load, a typed command or the auto-RUN is still going
         (`busy`), and the button shows it is unavailable for that time. Typing
         and loading are paced in EMULATED frames, so a pause in the middle
         would stall them until they timed out. emu.js also refuses while the
         player's own translated keys are still going in.
       - WHILE PAUSED: the machine takes no key at all, in either document —
         F2, F9 and F12 included. Load, Insert, Reset, the fast loader, the side
         swap and the input/port parts do nothing (one click guard, below).
         Power, Eject and Full Screen still work WITHOUT unpausing, his ruling.
       - RESUME = the machine's play(), then focusMachine(), so the very next
         key goes into BASIC.
       - ⭐ PAINTED FROM THE MACHINE'S ANSWER (cat:paused / cat:resumed), never
         from the click, the same contract the ports keep.

     FULL SCREEN. 🚫 NOT the browser's Fullscreen API, his ruling: it is a
     LAYOUT. The monitor grows to fill the window, and this side panel becomes
     the strip UNDER it (never over it). Inside Fang Rock the window is already
     full screen, so this is the whole of it, and Esc is never at risk.
       - 🚨 THE STRIP IS THE SAME ELEMENTS, MOVED — never copied. The rigs read
         these ids, and paintSide() paints exactly these nodes; a copy would be
         a second panel that can disagree with the first. The cartridge port
         (and so the fast loader), the drive port and Reset stay out of it
         (F12 still resets). His exception: the SIDE SWAP comes along, so a
         two-sided game can be turned over without leaving full screen.
         🔄 2026-10-01, his ruling: LOAD comes along too, so the Load choice
         can be made from the strip (its prompt opens above the strip).
       - Eject in full screen also LEAVES full screen, so the disks show.
       - 🔄 His change after the first build: errors must not be invisible in
         full screen. #deck-note (the hub's one-line voice, write()) stays shown
         as the strip's bottom line — the same element, not a second spot.
     ===================================================================== */
  var paused    = false;   /* what the MACHINE last confirmed */
  /* 🆕 2026-10-04 — PHASE 2 (his rulings). `gameOn`: the hub's own Load got a
     game going (it started itself, or RUN was typed), so Insert resets first and
     Eject is a full stop. 📌 Only what the HUB started: a LOAD and RUN typed by
     hand are not seen, and Insert then goes in without a reset, as before.
     `loadMode`: "run" only when a load came back to READY. with RUN NOT typed
     (never on "started"); Reset, Eject, Swap and Directory put it back. */
  var gameOn    = false;
  var loadMode  = "load";
  var dirMode   = "load";  /* 🆕 5a: "list" once LOAD"$",8 is in and LIST is the next press */
  var leverOpen = false;   /* 🆕 5a: the 1541's lever is open and the disk sticks out */
  var leverPaused = false; /* 🆕 5a: the lever paused the machine and owes it a resume */
  var autoRun   = true;    /* rig-only switch (__cat.autoRun), to reach the "run" state on demand */
  var pauseAsk  = false;   /* a pause or resume is on its way */
  var fullView  = false;
  var ejectHome = document.createComment(" Eject's place in the crates ");
  var swapHome  = document.createComment(" the side swap's place in the crates ");
  /* the parts a paused machine does not take; Power, Eject and Full Screen are
     deliberately not in it */
  var PAUSE_LOCKED = "#deck-top button, #btn-insert, #side-swap button, #btn-fastload, #c64-arrows button, #c64-port1, #c64-port2, #c64-pick button, #btn-load, #datasette-play";

  function setBusy(on) {
    busyOwn = on;
    syncBusy();
  }
  function syncBusy() {
    busy = busyOwn || resetting;
    if (busy) closePick();
    paintPause();
  }

  function paintPause() {
    if (!sidePause) return;
    var can = !!(MACHINE && machineStarted && !machineOff && !machineFailed);
    var held = !paused && (busy || pauseAsk);
    sidePause.classList.toggle("is-lit", paused);
    sidePause.classList.toggle("is-held", can && held);
    sidePause.disabled = !can || held;
    sidePause.setAttribute("aria-pressed", String(paused));
    sidePause.title = paused ? "Resume the C64"
      : held ? "The C64 is busy: wait for the load or the typing to finish"
      : "Pause the C64";
    pausedSign.hidden = !paused;
    catEl.classList.toggle("is-paused", paused);
  }

  function pressPause() {
    if (!MACHINE || !machineStarted || machineOff || pauseAsk) return;
    if (!paused && busy) return;
    var want = !paused;
    pauseAsk = true;
    paintPause();
    machineCall({ type: want ? "cat:pause" : "cat:resume" },
                want ? ["cat:paused", "cat:pausefailed"] : ["cat:resumed", "cat:resumefailed"], 5000)
      .then(function (m) {
        if (m.type === "cat:paused") { paused = true; closePick(); }
        else if (m.type === "cat:resumed") paused = false;
        else write((want ? "could not pause: " : "could not resume: ") + String(m.reason || "no reason given"), "warn");
      })
      .catch(function (err) {
        if (!err.byPowerOff) write((want ? "could not pause: " : "could not resume: ") + err.message, "warn");
      })
      .then(function () {
        pauseAsk = false;
        paintPause();
        if (!paused) focusMachine();
      });
  }

  /* the machine went away (power off, or it failed) — a switched-off C64 is
     not paused, and the next one boots running */
  function forgetPause() {
    gameOn = false;          /* the machine went away, and the game with it */
    loadMode = "load";
    dirMode = "load";
    /* 🆕 5a: and the lever is shut on nothing (a power switch moves no lever) */
    leverOpen = false; leverPaused = false;
    if (DRIVE.disk && DRIVE.disk.clear) DRIVE.disk.clear();
    paused = false;
    pauseAsk = false;
    helpPaused = false;
    paintPause();
  }

  /* =======================================================================
     🆕 2026-10-02 — HELP (Chat's handoff item 7). A label on the side panel,
     drawn like the rating sticker on the back of a breadbin, and so in the
     full-screen strip too (it is the same panel). MOUSE ONLY.
     ⭐ OPENING IT PAUSES THE MACHINE, AND CLOSING IT RESUMES — ONLY IF HELP DID
     THE PAUSING. A machine the player had already paused stays paused; one the
     player resumed while reading stays running. While a load or typing is going
     the machine cannot pause (Pause's own rule), so Help opens without pausing.
     🚨 THE KEYS LIST IS BUILT FROM THE HOTKEY CONSTANTS, not written out in the
     markup, for the reason HOTKEY_INPUT's banner gives: a hint that names a key
     the code no longer uses is believed, and worse than none.
     ===================================================================== */
  var helpPaused = false;   /* Help paused the machine and owes it a resume */

  function openHelp() {
    if (!helpPanel.hidden) return;
    closePick();
    helpPanel.hidden = false;
    sideHelp.classList.add("is-lit");
    sideHelp.setAttribute("aria-expanded", "true");
    helpPaused = false;
    if (!MACHINE || !machineStarted || machineOff || paused || pauseAsk || busy) return;
    pauseAsk = true;
    paintPause();
    machineCall({ type: "cat:pause" }, ["cat:paused", "cat:pausefailed"], 5000)
      .then(function (m) {
        if (m.type !== "cat:paused") return;
        paused = true;
        helpPaused = true;
      })
      .catch(function () { /* help is still worth reading on a machine that would not stop */ })
      .then(function () {
        pauseAsk = false;
        paintPause();
        /* closed before the pause landed: hand the machine straight back */
        if (helpPanel.hidden && helpPaused) { helpPaused = false; pressPause(); }
      });
  }

  function closeHelp() {
    if (helpPanel.hidden) return;
    helpPanel.hidden = true;
    sideHelp.classList.remove("is-lit");
    sideHelp.setAttribute("aria-expanded", "false");
    if (pauseAsk) return;                  /* openHelp's answer will see it closed */
    var owed = helpPaused && paused;
    helpPaused = false;
    if (owed) pressPause(); else focusMachine();
  }

  /* [what you press, what it does] — every key the corner gives a meaning to.
     MEASURED 2026-10-02 on the running core (scratch probe: each key pressed
     for real, the C64's own key code and shift flags read back): see the
     Keyboard-and-joystick entry in docs/decisions.md. */
  function renderHelpKeys() {
    var rows = [
      ["Ctrl (either one)", "Fire."],
      ["Arrow keys", "Move the joystick. Or, with Arrows set to Cursor, move the C64's cursor."],
      [HOTKEY_INPUT, "Switch the arrow keys between Stick and Cursor. Remembered for each game."],
      [HOTKEY_PORT, "Move the joystick to the other port (1 or 2). Remembered for each game."],
      [HOTKEY_EXIT, "Reset the C64, back to the boot screen. The disk stays in."],
      ["Esc", "RUN/STOP."],
      ["Shift + Esc", "Load from tape (Shift + RUN/STOP)."],
      ["Tab", "The C64's CTRL key."],
      ["Left Alt", "The C64's Commodore key (C=)."],
      ["F1, F3 to F8", "The C64's own function keys."],
      ["Every other key", "Types on the C64. Symbols come out as printed on your key."]
    ];
    helpKeys.textContent = "";
    rows.forEach(function (r) {
      var dt = document.createElement("dt");
      dt.textContent = r[0];
      var dd = document.createElement("dd");
      dd.textContent = r[1];
      helpKeys.appendChild(dt);
      helpKeys.appendChild(dd);
    });
  }

  function setFull(on) {
    on = !!on;
    if (!MACHINE || on === fullView) return;
    closePick();
    fullView = on;
    /* 🔄 2026-10-05 (Phase 5b, his ruling: "full screen matches regular") — THE
       WHOLE DECK IS THE STRIP, both rows in the same order as on the page; only
       Eject and the swap, which live by the disks, come into its second row. */
    if (on) {
      sidePanel.insertBefore(btnEject, sideStatus);
      sidePanel.insertBefore(sideSwap, sideStatus);
    } else {
      ejectHome.parentNode.insertBefore(btnEject, ejectHome);
      swapHome.parentNode.insertBefore(sideSwap, swapHome);
    }
    catEl.classList.toggle("is-full", on);
    sideFull.setAttribute("aria-pressed", String(on));
    document.getElementById("c64-full-label").textContent = on ? "Exit Full Screen" : "Full Screen";
    sideFull.title = on ? "Back to the disks and the whole corner" : "Fill the window with the C64's screen";
    paintPortLine();
    focusMachine();
  }

  function setupMachineDeck() {
    loadSnapList();   /* 🆕 2026-12-13: the saved snapshots, if this copy has any */
    /* 🆕 2026-10-04 — THE CORNER'S OWN FLAG (his rulings, Phase 1: every change
       is corner only). cat.css scopes the corner's layout to #cat.is-corner, so
       the ordinary hub, which shares this page, never sees it. */
    catEl.classList.add("is-corner");
    /* the play bar's numbered disk buttons are not used here: the sides have
       their own control beside Insert Disk (renderSides) */
    /* his addendum: Input, Port and Power Off become the side panel. The play
       bar's Input/Port stay where they are, for a cabinet's game (they only
       ever show for an emulator, and none runs in that overlay here). */
    btnPower.hidden = true;
    sidePanel.hidden = false;
    /* his F-key addendum: [F2] at the keyboard, [F9] at the ports, [F12] at
       Reset — each rendered from its constant, like the play bar's hints.
       🔄 2026-09-17: Reset moved F10 -> F12, away from the port key. */
    document.getElementById("c64-arrows-hint").textContent = HOTKEY_INPUT;
    document.getElementById("c64-port-hint").textContent = HOTKEY_PORT;
    document.getElementById("btn-reset-hint").textContent = HOTKEY_EXIT;
    sidePort1.title = "Joystick in port 1 (" + HOTKEY_PORT + " swaps ports)";
    sidePort2.title = "Joystick in port 2 (" + HOTKEY_PORT + " swaps ports)";
    arrowsStick.title = "The arrow keys move the joystick (" + HOTKEY_INPUT + " switches)";
    arrowsCursor.title = "The arrow keys are the C64's cursor keys (" + HOTKEY_INPUT + " switches)";
    /* 🆕 2026-09-17 — the monitor bezel, and ONLY here. See the .is-monitor note
       in cat.css: the ordinary hub's screen is the 1970s PET-era terminal. */
    screenShell.classList.add("is-monitor");
    driveBay.classList.add("is-powered");
    paintPower(true);
    paintSide();
    sidePower.addEventListener("click", pressPower);
    [arrowsStick, arrowsCursor].forEach(function (b) {
      b.addEventListener("click", function () { postMachine({ type: "cat:arrows", arrows: b.dataset.arrows }); focusMachine(); });
    });
    sideHelp.addEventListener("click", function () { if (helpPanel.hidden) openHelp(); else closeHelp(); });
    document.getElementById("c64-help-close").addEventListener("click", closeHelp);
    helpPanel.addEventListener("mousedown", function (e) { if (e.target.closest && e.target.closest("button")) e.preventDefault(); });
    renderHelpKeys();
    deckTop.classList.add("is-grouped");
    setupPrintout();   /* 🆕 5d: the game list is a printout */
    setupListKeys();   /* 🆕 5d: Up / Down / Enter on the list */
    /* 🆕 2026-10-05 (Phase 5b, his ruling) — ONE CONTROL ROW: Pause Game, Full
       Screen and Help join Directory, Start and Reset on the deck's top row, after
       the Reset split. The ports, the Arrows switch, Power and Fast Load stay on
       the side panel under it. */
    (function () {
      var after = document.getElementById("reset-split");
      [sidePause, sideFull, sideHelp].forEach(function (el) { deckTop.insertBefore(el, after.nextSibling); after = el; });
    })();
    window.addEventListener("resize", paintPortLine);
    [sidePort1, sidePort2].forEach(function (p) {
      p.addEventListener("click", function () { postMachine({ type: "cat:joystick", port: p.dataset.port }); focusMachine(); });
    });
    /* his addendum: Insert Disk goes where the disks are, and stands out there.
       🔄 2026-09-17, his ask: EJECT COMES WITH IT. The two are one decision —
       what is in the drive — and having them at opposite ends of the deck made
       you cross the hub to undo the thing you just did.
       🚨 INSERTED AS SIBLINGS, NOT WRAPPED IN A DIV. verify-c64 §A asserts
       btnInsert.parentNode.id === "crates"; a tidy .disk-buttons wrapper would
       fail it, and the fix would be to weaken the assertion, which is backwards. */
    btnInsert.classList.add("btn--insert");
    var cratesEl = document.getElementById("crates");
    cratesEl.insertBefore(btnInsert, sideSwap);   /* the side swap sits right under it */
    cratesEl.insertBefore(btnEject, sideSwap);    /* and Eject right beside it */
    /* 🆕 2026-09-25 — where the two go home to when full screen ends (setFull) */
    cratesEl.insertBefore(ejectHome, sideSwap);
    cratesEl.insertBefore(swapHome, sideSwap.nextSibling);
    btnEject.classList.add("btn--lever");
    sidePause.addEventListener("click", pressPause);
    sideFull.addEventListener("click", function () { setFull(!fullView); });
    paintPause();
    /* 🚨 EJECT MUST BE IN THIS SELECTOR TOO. The #deck guard below does not reach
       it any more, and a button that keeps focus after a click sends the player's
       next keystroke into the button instead of into BASIC — measured in §G, and
       §F's hand-typed LOAD"$",8 is what catches it. Moving a button out of #deck
       without moving it into this list is the regression. */
    cratesEl.addEventListener("mousedown", function (e) {
      if (machineStarted && e.target.closest && e.target.closest("#btn-insert, #btn-eject, #side-swap button")) e.preventDefault();
    });
    /* 🔄 2026-10-04 — PHASE 2 (his rulings): ONE Directory button types
       LOAD"$",8 then LIST itself, and ONE Load button turns into Run when there
       is something to run. List and Run stay in the markup (the ordinary hub's
       markup is shared) but are not shown here. */
    btnListing.hidden = true;
    btnRun.hidden = true;
    /* 🔄 2026-10-05 — TWO CENTRED LINES (his rulings, Phase 4b item 3 and its
       correction): "Eject" in bold, then "End Game" in regular weight, no
       brackets. The space between the two keeps textContent "Eject End Game". */
    (function (w) {
      w.textContent = "";
      var a = document.createElement("span"), b = document.createElement("span");
      a.className = "eject-word__1"; a.textContent = "Eject";
      b.className = "eject-word__2"; b.textContent = "End Game";
      w.appendChild(a); w.appendChild(document.createTextNode(" ")); w.appendChild(b);
    })(btnEject.querySelector(".eject-word"));
    paintEjectIcon();
    btnEject.title = "Eject, End Game: take the disk out, back to READY.";
    btnReset.hidden = false;
    /* 🆕 2026-10-05 (Phase 5a) — the split's arrow, the lever, the Datasette's keys */
    btnResetMore.hidden = false;
    btnResetMore.addEventListener("click", function () {
      if (busy) return;
      if (!pickEl.hidden && pickAnchor === btnResetMore) { closePick(true); return; }
      openPick(btnResetMore, "Hard Reset takes the disk or tape out:", [{ label: "Hard Reset", onPick: hardReset }]);
    });
    leverBtn.addEventListener("click", function () { if (leverOpen) closeLever(); else openLever(); });
    document.getElementById("drive-disk").addEventListener("click", leverMenu);
    dsPlay.addEventListener("click", function () {
      if (!busy && medium === "tape" && inserted) btnLoad.click();
    });
    dsEject.addEventListener("click", function () {
      if (!busy && medium === "tape" && inserted) btnEject.click();
    });
    /* none of them takes the keyboard from the machine (the deck's rule, §G) */
    [btnResetMore, leverBtn, dsPlay, dsEject, document.getElementById("drive-disk")].forEach(function (el) {
      el.addEventListener("mousedown", function (e) { if (machineStarted) e.preventDefault(); });
    });
    /* 🆕 2026-09-17 — the fast loader, off until asked for. It PAINTS FROM THE
       MACHINE'S ANSWER, never from the click: changeSettingOption can land in
       the settings object and reach nothing at all if the core's option table
       failed to build, and a button that says "On" while the core is still slow
       is worse than no button — the same contract the Input and Port controls
       keep. */
    btnFast.hidden = false;
    btnFast.addEventListener("click", function () {
      if (busy) return;
      machineCall({ type: "cat:warp", on: !fastLoad }, ["cat:warped", "cat:warpfailed"], 8000)
        .then(function (m) {
          if (m.type !== "cat:warped") throw new Error(String(m.reason || "no reason given"));
          fastLoad = !!m.on;
          paintFast();
          write(fastLoad ? "fast load on: the drive loads warped."
                         : "fast load off: the drive runs at its own speed.", "dim");
        })
        .catch(function (err) { write("could not change fast load: " + err.message, "warn"); })
        .then(function () { focusMachine(); });
    });
    paintFast();
    paintDir();   /* 🔄 5a: Load "$",8, then List (two presses) */
    btnReset.title = "Reset the C64, back to READY. The disk stays in the drive (" + HOTKEY_EXIT + ")";
    deckNote.hidden = false;
    paintLoad();

    /* 🚨 A DECK BUTTON CLICKED WITH THE MOUSE MUST NOT TAKE THE KEYBOARD.
       Measured in verify-c64 §G: after clicking Load, the button kept focus, and
       the player's next Space or Enter pressed Load AGAIN — a second
       LOAD"*",8,1 typed into the machine in the middle of what they were
       typing. Refusing focus on mousedown keeps the keyboard in the C64 the whole
       time; the click still happens. ⭐ Tab + Enter/Space still work for anyone
       driving the deck from the keyboard. On the deck, so the disk-side buttons
       made later are covered too. */
    document.getElementById("deck").addEventListener("mousedown", function (e) {
      if (machineStarted && e.target.closest && e.target.closest("button")) e.preventDefault();
    });
  }

  /* =======================================================================
     THE READER — the books from the shelf above the C64 (eight since 2026-12-25).

     🆕 2026-09-17, his ruling of 2026-09-16 clarified the same week: the SHELF
     IN THE ROOM is the trigger, and the reader DISPLAYS HERE. His four asks
     were: on top always, reshape-able, page turns or scrolling, and a close
     control — plus the sentence the whole thing is really for: *"Player should
     be able to read the book while the C64 emulator is still active/visible, so
     they can read a page and type it into the emulator."*

     ⭐⭐ THAT SENTENCE IS THE DESIGN, AND FOCUS IS THE WHOLE DIFFICULTY. The
     player reads a line, then types it into the machine. EmulatorJS takes keys
     only while its frame has focus. A mouse click on "Next" that moves focus to
     this panel means the next thing they type goes nowhere — or worse, turns a
     page. So:
       1. every control REFUSES FOCUS on mousedown (the same fix the deck
          buttons needed — see setupMachineDeck, measured in verify-c64 §G), and
       2. every click ENDS IN focusMachine(), which posts cat:focus rather than
          trusting frame.focus() — focusing the iframe alone lands keys on its
          body, which the core does not listen to.
     🚫 AND THE READER TAKES NO KEYS OF ITS OWN. No arrow keys for page turns,
     no Escape to close, however natural they would feel: every one of those is
     a key the player might be typing into BASIC. Page turns are the mouse's
     job here. The ONE exception is the ordinary Tab/Enter path, which only
     reaches these buttons when someone has deliberately tabbed to them.
     📌 The listing block is the deliberate hole in rule 1: mousedown is allowed
     through inside a <pre> so the text can still be selected and copied.

     ⚠️ FULLSCREEN is the one place "on top always" cannot be honoured: only
     children of the fullscreen element paint over it, and that element lives in
     another document. The reader closes and says so — the brief predicted this
     and allowed it ("or say it closes in fullscreen"). A panel that is silently
     invisible would be the worse answer.

     Nothing here knows the title of a single book; books.js is the shelf.
     ===================================================================== */
  var readerEl    = document.getElementById("reader");
  var readerBar   = document.getElementById("reader-bar");
  var readerTitle = document.getElementById("reader-title");
  var readerSpines= document.getElementById("reader-spines");
  var readerBody  = document.getElementById("reader-body");
  var readerPage  = document.getElementById("reader-page");
  var readerFoot  = document.getElementById("reader-foot");
  var readerWhere = document.getElementById("reader-where");
  var readerPrev  = document.getElementById("reader-prev");
  var readerNext  = document.getElementById("reader-next");
  var readerShelfBtn = document.getElementById("reader-shelf");
  var readerCloseBtn = document.getElementById("reader-close");
  var readerResize   = document.getElementById("reader-resize");

  var readerBook = null;    /* the open book object, or null for the shelf */
  var readerPg   = 0;
  var readerPlaced = false; /* has it been given a position yet */

  function bookById(id) {
    var found = null;
    BOOKS.forEach(function (b) { if (!found && b.id === id) found = b; });
    return found;
  }

  /* ---- drawing ---------------------------------------------------------- */
  function renderSpines() {
    readerSpines.textContent = "";
    if (!BOOKS.length) {
      var none = document.createElement("p");
      none.id = "reader-empty";
      none.textContent = "the shelf is empty.";
      readerSpines.appendChild(none);
      return;
    }
    BOOKS.forEach(function (b) {
      var s = document.createElement("button");
      s.type = "button";
      s.className = "reader-spine";
      s.dataset.book = b.id;
      s.style.background = b.tint;
      s.style.color = b.ink;
      /* the spine's OWN lines, so what stands on this shelf reads exactly as
         what stands on the room's shelf (books.js warns about the pairing) */
      (b.spine || [b.title]).forEach(function (l) {
        var i = document.createElement("span");
        i.className = "reader-spine__line";
        i.textContent = l;
        s.appendChild(i);
      });
      s.title = b.title + (b.imprint ? " — " + b.imprint : "");
      s.setAttribute("aria-label", b.title);
      readerSpines.appendChild(s);
    });
  }

  function renderPage() {
    readerPage.textContent = "";
    var page = readerBook.pages[readerPg];
    var h = document.createElement("h3");
    h.textContent = page.title;
    readerPage.appendChild(h);
    (page.blocks || []).forEach(function (blk) {
      if (blk.code) {
        /* what to do with what is already in the machine's memory: the thing a
           reader cannot tell from the listing itself (books.js, `now`/`add`) */
        var tag = document.createElement("div");
        tag.className = "reader-tag";
        tag.textContent = blk.now ? "Type this" : blk.add ? "Add to the program" : "New program: type NEW first";
        readerPage.appendChild(tag);
        var pre = document.createElement("pre");
        /* joined here rather than stored joined, so a listing is a list of
           LINES in books.js — which is what the rig types, one at a time */
        pre.textContent = blk.code.join("\n");
        readerPage.appendChild(pre);
      } else if (blk.table) {
        var table = document.createElement("table");
        blk.table.forEach(function (r) {
          var tr = table.insertRow();
          r.forEach(function (cell) { tr.insertCell().textContent = cell; });
        });
        readerPage.appendChild(table);
      } else if (blk.p) {
        var p = document.createElement("p");
        p.textContent = blk.p;
        readerPage.appendChild(p);
      }
    });
  }

  function renderReader() {
    var onShelf = !readerBook;
    readerSpines.hidden = !onShelf;
    readerPage.hidden = onShelf;
    readerFoot.hidden = onShelf;
    readerShelfBtn.hidden = onShelf;
    if (onShelf) {
      readerTitle.textContent = "The shelf";
      renderSpines();
      return;
    }
    readerTitle.textContent = readerBook.title;
    renderPage();
    readerWhere.textContent = "page " + (readerPg + 1) + " of " + readerBook.pages.length;
    readerPrev.disabled = readerPg === 0;
    readerNext.disabled = readerPg >= readerBook.pages.length - 1;
    /* a page turn starts at the top of the new page, not wherever the last
       one was scrolled to — the listing is usually what they came for */
    readerBody.scrollTop = 0;
  }

  /* ---- where it sits ---------------------------------------------------- */
  /* 🚨 CLAMPED TO THE WINDOW on every move, resize and window resize. A panel
     dragged off the edge cannot be dragged back, and there is no taskbar to
     recover it from — it would simply be gone for the rest of the session. */
  function placeReader(left, top) {
    var w = readerEl.offsetWidth, h = readerEl.offsetHeight;
    var maxL = Math.max(0, window.innerWidth - w);
    var maxT = Math.max(0, window.innerHeight - h);
    readerEl.style.left = Math.min(Math.max(0, left), maxL) + "px";
    readerEl.style.top  = Math.min(Math.max(0, top), maxT) + "px";
  }
  function clampReader() {
    if (readerEl.hidden) return;
    placeReader(readerEl.offsetLeft, readerEl.offsetTop);
  }
  window.addEventListener("resize", clampReader);

  /* ---- opening and closing ---------------------------------------------- */
  function openReader(id) {
    readerBook = id ? bookById(id) : null;
    readerPg = 0;
    readerEl.hidden = false;
    if (!readerPlaced) {
      readerPlaced = true;
      /* centred on first open, and never again: after that it is where the
         player last put it, which is the point of a reshape-able panel */
      placeReader((window.innerWidth - readerEl.offsetWidth) / 2,
                  (window.innerHeight - readerEl.offsetHeight) / 2);
    } else {
      clampReader();
    }
    renderReader();
    focusMachine();
  }
  function closeReader() {
    if (readerEl.hidden) return;
    readerEl.hidden = true;
    readerBook = null;
    focusMachine();
  }
  function openBook(id) {
    var b = bookById(id);
    if (!b) return false;
    readerBook = b;
    readerPg = 0;
    if (readerEl.hidden) { openReader(id); return true; }
    renderReader();
    return true;
  }
  function turnPage(delta) {
    if (!readerBook) return;
    var n = readerBook.pages.length;
    readerPg = Math.min(Math.max(0, readerPg + delta), n - 1);
    renderReader();
  }

  /* ---- the controls ----------------------------------------------------- */
  /* Rule 1: refuse focus, with the <pre> hole so a listing stays selectable. */
  readerEl.addEventListener("mousedown", function (e) {
    if (e.target.closest && e.target.closest("#reader-page pre")) return;
    e.preventDefault();
  });

  /* Rule 2: every click ends in the machine. One handler for the whole panel,
     so a control added later cannot forget to hand the keyboard back. */
  readerEl.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("button");
    if (!btn) return;
    if (btn === readerCloseBtn)      closeReader();
    else if (btn === readerShelfBtn) { readerBook = null; renderReader(); }
    else if (btn === readerPrev)     turnPage(-1);
    else if (btn === readerNext)     turnPage(1);
    else if (btn.dataset.book)       openBook(btn.dataset.book);
    focusMachine();
  });

  /* Dragging and resizing share one shape: remember where the handle went down
     and what the panel was, then track deltas until the button comes up.

     🚨 MOUSE EVENTS, NOT POINTER EVENTS, and that is a measurement rather than a
     preference. The first cut used pointerdown/pointermove with setPointerCapture.
     It works in Chrome — verify-cat drives it there and it resizes correctly —
     but under the Fang Rock shell's Electron the resize did not move at all
     (verify-c64 §L, 2026-09-17: 560x560 in, 560x560 out) while everything else
     on the panel behaved. ⚠️ The shell IS Electron, so that is the engine this
     actually ships to, and a control that only reshapes in a browser is a
     control Andrew cannot use in the room. Mouse events work in both.
     ⭐ The move and up listeners go on the DOCUMENT, not the handle, which is
     what pointer capture was buying: the drag survives the cursor leaving the
     panel, so a fast drag cannot strand it half-moved. */
  function grip(handle, onMove) {
    handle.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest && e.target.closest("button")) return;
      var x0 = e.clientX, y0 = e.clientY;
      var l0 = readerEl.offsetLeft, t0 = readerEl.offsetTop;
      var w0 = readerEl.offsetWidth, h0 = readerEl.offsetHeight;
      readerEl.classList.add("is-dragging");
      function move(ev) { onMove(ev.clientX - x0, ev.clientY - y0, l0, t0, w0, h0); }
      function up() {
        document.removeEventListener("mousemove", move);
        document.removeEventListener("mouseup", up);
        readerEl.classList.remove("is-dragging");
        focusMachine();
      }
      document.addEventListener("mousemove", move);
      document.addEventListener("mouseup", up);
    });
  }
  grip(readerBar, function (dx, dy, l0, t0) { placeReader(l0 + dx, t0 + dy); });
  grip(readerResize, function (dx, dy, l0, t0, w0, h0) {
    /* the minimums are in the stylesheet as well; these are what stops a drag
       from collapsing the panel to nothing before CSS gets a say */
    var w = Math.max(300, Math.min(w0 + dx, window.innerWidth - l0));
    var h = Math.max(220, Math.min(h0 + dy, window.innerHeight - t0));
    readerEl.style.width = w + "px";
    readerEl.style.height = h + "px";
  });

  /* ⚠️ Fullscreen: see the section note. Closed, and said out loud. */
  document.addEventListener("fullscreenchange", function () {
    if (document.fullscreenElement && !readerEl.hidden) {
      closeReader();
      write("the book closes while the screen is full.", "dim");
    }
  });

  /* =======================================================================
     DISK SWAPPING — ruling 4, built now rather than deferred, because Andrew
     hand-picks the library and multi-disk titles are an ordinary near-term
     case rather than a someday one.

     The control lives in the PLAY BAR, next to Exit — the hub's own chrome,
     not the emulator's. The emulator page owns the actual swap; this owns
     saying which side is in and letting the player pick another.
     ===================================================================== */
  function renderSwap(disk) {
    /* on the real C64 the sides have their own control beside Insert Disk */
    if (MACHINE && !running) { swapBar.hidden = true; renderSides(disk); return; }
    swapBar.textContent = "";
    if (!disk || disk.runner !== "emulator" || !disk.files || disk.files.length < 2) {
      swapBar.hidden = true;
      return;
    }
    swapBar.hidden = false;

    var label = document.createElement("span");
    label.className = "swap-label";
    label.textContent = "Disk";
    swapBar.appendChild(label);

    disk.files.forEach(function (f, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn swap";
      b.textContent = String(i + 1);
      b.title = f.name;
      b.setAttribute("aria-pressed", String(i === (disk.side || 0)));
      b.addEventListener("click", function () {
        /* 🚫 The hub does NOT change `disk.side` here. It asks, and waits to
           be told. Marking the button as done before the emulator confirmed
           would make the UI claim a swap that may not have happened — the
           exact class of lie the swapfailed branch below exists to prevent. */
        if (MACHINE && disk === inserted && !running) { postMachine({ type: "cat:swap", index: i }); focusMachine(); }
        else {
          frame.contentWindow.postMessage({ type: "cat:swap", index: i }, "*");
          /* the keyboard goes back to the game, as it does on the machine: a
             game that asked for the other side is waiting for a key next, and a
             focused button would take that key (Space would swap again).
             🚨 BOTH steps: frame.focus() alone puts keys on the frame's body,
             which the core ignores; cat:focus moves them onto the core. */
          frame.focus();
          frame.contentWindow.postMessage({ type: "cat:focus" }, "*");
        }
      });
      swapBar.appendChild(b);
    });
  }

  /* Messages from the emulator page. 🚨 Everything here is validated by SHAPE
     rather than by origin: on file:// the origin is the string "null", so an
     origin check would reject our own child frame. Nothing below acts on
     message content beyond a bounded index into a list the hub itself built,
     and no message can cause a navigation. */
  window.addEventListener("message", function (e) {
    var m = e.data;
    if (!m || typeof m !== "object") return;

    /* 🆕 2026-09-17 — A BOOK OPENED FROM THE ROOM WITHOUT A RELOAD.
       ⚠️ THE HALF THAT IS NOT BUILT YET. A `?cart=book…` token works today, but
       it arrives on a NAVIGATION, and a navigation reboots the C64 — which is
       exactly what his use case cannot afford, because the player wants the book
       beside the machine they are already typing into. This is the door for the
       shell to deliver a spine click to an ALREADY-OPEN arcade window instead.
       🚫 Shell work is not a PLC session's to do (see the Morbius note); this
       side is ready, testable, and costs nothing until something calls it.
       🚨 GATED ON `IN_SHELL`, and it only ever opens a book that books.js
       already lists — so the worst a stray postMessage can do is open a page of
       the hub's own writing, and outside Fang Rock it cannot do even that. */
    if (m.type === "cat:book") {
      if (!IN_SHELL) return;
      if (m.id === null || m.id === undefined) { openReader(null); return; }
      if (!openBook(String(m.id))) write("shelf: no such book", "dim");
      return;
    }

    /* 🆕 2026-09-16 — two frames can talk now: the play overlay's cartridge,
       and the real C64 on the screen. Told apart by WHICH WINDOW sent it, not by
       what it says. `cur` is the disk the message is about. */
    var fromMachine = MACHINE && machineStarted && e.source === machineFrame.contentWindow;
    if (fromMachine) {
      if (machineMessage(m)) return;
    } else if (!running) {
      return;
    }
    var cur = fromMachine ? inserted : running;

    if (m.type === "cat:exit") { exitGame(); return; }

    /* 2026-12-24 — a finished PLC game's score, passed on to the Nerva Beacon window that opened this one: it pays
       Star Pusher coins for it. The run id is made here, one per game over, so Nerva Beacon can pay each only once.
       Sent only when a cabinet link started the game and the page that opened this window is still there. */
    if (m.type === "cat:score") {
      if (fromMachine || !LINKED || e.source !== frame.contentWindow || !window.opener || !(m.score >= 0)) return;
      try { window.opener.postMessage({ type: "plc:score", game: LINKED.id, score: Math.floor(m.score),
        run: Date.now().toString(36) + Math.random().toString(36).slice(2, 8) }, "*"); } catch (err) {}
      return;
    }

    /* INPUT MODE. 🚨 The cartridge is the only thing that knows which mode is
       really live - EmulatorJS owns the setting - so the hub PAINTS this and
       never sets it. The button asks for a flip and waits to be told what
       happened; it does not toggle its own label optimistically, because a
       label that disagrees with the machine is worse than no label at all. */
    /* 🔄 2026-10-02 — the machine has no input mode; it reports its arrows */
    if (m.type === "cat:inputmode" && fromMachine) return;
    if (m.type === "cat:arrowsmode" && fromMachine) {
      side.arrows = m.arrows === "cursor" ? "cursor" : "stick";   /* clamped, like the port */
      paintSide();
      learnInput();
      return;
    }
    if (m.type === "cat:inputmode") {
      btnInput.hidden = false;
      inputLabel.textContent = m.keyboard ? "Input: Keyboard" : "Input: Joystick";
      inputHint.textContent = HOTKEY_INPUT;
      return;
    }

    if (m.type === "cat:inputfailed") {
      write("cannot switch input mode on this build.", "warn");
      write("(" + String(m.reason || "no settings interface") + ")", "dim");
      return;
    }

    /* JOYSTICK PORT. Same contract as the input mode above, deliberately: the
       cartridge owns the value, the hub paints it, and the button asks for a
       flip rather than announcing one. 🚨 The number is CLAMPED to 1 or 2 on
       the way in - it is going straight into a label, and a hub that will print
       whatever a frame sends it is a hub that can be made to say anything. */
    if (m.type === "cat:portmode" && fromMachine) {
      side.port = (String(m.port) === "1") ? "1" : "2";   /* clamped, as below */
      paintSide();
      learnInput();
      return;
    }
    if (m.type === "cat:portmode") {
      var p = (String(m.port) === "1") ? "1" : "2";
      btnPort.hidden = false;
      portLabel.textContent = "Port: " + p;
      portHint.textContent = HOTKEY_PORT;
      return;
    }

    if (m.type === "cat:portfailed") {
      write("cannot switch joystick port on this build.", "warn");
      write("(" + String(m.reason || "no settings interface") + ")", "dim");
      return;
    }

    if (m.type === "cat:swapped") {
      if (!cur || !cur.files) return;
      cur.side = Number(m.index) || 0;
      renderSwap(cur);
      var f = cur.files[cur.side];
      write("disk " + (cur.side + 1) + " in drive: " + (f ? f.name : ""), "dim");
      return;
    }

    if (m.type === "cat:swapfailed") {
      /* ⭐ THE REFUSAL, SURFACED RATHER THAN PAPERED OVER. Reloading the drive
         with the other image would look like a swap and would actually be a
         restart — the game loses everything and lands back on its title
         screen, and the player blames the game. So the restart is offered as
         a thing the player chooses, in words, and never done automatically. */
      write("cannot swap disks while this game is running.", "warn");
      write("(" + String(m.reason || "no disk-control interface") + ")", "dim");
      write("exit and load disk " + (Number(m.index) + 1) + " to start from that side.", "dim");
      return;
    }

    if (m.type === "cat:swapnote") { write(String(m.note), "dim"); return; }
  });

  /* =======================================================================
     THE DISK LIBRARY. Scanned once at boot, appended to the roster, and
     rendered by exactly the same code that renders a cartridge — his ruling
     was "One mixed box, all equal", so there is no separate shelf, no badge
     and no section header distinguishing the two.
     ⭐ THE EMPTY CASE IS THE NORMAL CASE. `Game/C64/roms/*` is gitignored, so a
     fresh clone has none, and the hub says so as information rather than as
     a fault.
     ===================================================================== */
  /* 🆕 2026-09-12 — THE CRACKED CRATE WHEN THE LIST CANNOT BE READ.
     His ruling: Cracked disks are Fang Rock-only, permanently and by design.
     Everywhere else — file://, Pages, a dev server whose listing fails — the
     scan comes back `unlistable`, and the crate used to sit there EMPTY with one
     dim terminal line to explain it. That read as broken rather than as
     elsewhere. So the crate stays on screen, visibly switched off, and says so.

     🚨 INSIDE FANG ROCK THE SAME RESULT IS A FAULT, NOT "FANG ROCK ONLY". His
     answer when asked: "Say it's a fault." The shell can fail the scan too (the
     room's `listable` flag off, a wrong rootPath), and telling him to go where
     he already is would be the wrong message at the worst possible moment.
     ⭐ The two are told apart by ORIGIN: the shell serves this room on its own
     privileged scheme — Morbius/shell/main.js, `SERVED_SCHEME = "arcade"`,
     registered `standard: true` — and nothing else ever puts the hub there.
     📌 Measured 2026-09-12 under the shell's own Electron (32.3.3), not assumed:
     `location.protocol` reads "arcade:" on that origin. If the shell ever renames
     its scheme, this constant is the one line that has to follow it.

     🚫 Only the FAILED scan is touched. A dev server that can list stays exactly
     as it is, and `empty` (the folder answered and held nothing) is a different
     state with its own line. */
  var SHELL_PROTOCOL = "arcade:";

  function renderLibraryState(res) {
    var off   = !!res && res.state === "unlistable";
    var fault = off && location.protocol === SHELL_PROTOCOL;
    crateLib.classList.toggle("is-unavailable", off);
    crateLib.classList.toggle("is-fault", fault);
    noteLib.hidden = !off;
    if (!off) return;
    noteLib.querySelector(".crate__notice-title").textContent = fault
      ? "Fault: disk folder unreadable"
      : "Available in Fang Rock only";
    noteLib.querySelector(".crate__notice-body").textContent = fault
      ? "Fang Rock could not read the game/c64/roms/ folder (" + String(res.detail || "no reason given") + ")."
      : "This crate fills when the arcade is opened from Fang Rock.";
  }

  function loadLibrary() {
    if (!window.CAT_LIBRARY) return Promise.resolve(null);
    return window.CAT_LIBRARY.scan().then(function (res) {
      renderLibraryState(res);
      if (res.state === "present") {
        /* Sorted as one list. A cartridge and a disk are peers here. */
        DISKS = res.disks.concat(DISKS).sort(function (a, b) {
          /* Favourites first, in the order _favourites.txt lists them; then
             everything else alphabetically, cartridges and disks together.
             ⚠️ `favRank` can be 0, so it is tested against undefined and
             never for truthiness — the first favourite in the file would
             otherwise sort as though it had none. */
          var ra = a.favRank, rb = b.favRank;
          if (ra !== undefined && rb !== undefined) return ra - rb;
          if (ra !== undefined) return -1;
          if (rb !== undefined) return 1;
          return a.displayName.localeCompare(b.displayName, undefined, { sensitivity: "base" });
        });
        renderBox();
        blank();
        write("disk library: " + res.disks.length +
              (res.disks.length === 1 ? " disk found." : " disks found."), "dim");
        /* 🆕 2026-10-01 — a manifest fault is HIS file to fix, so it is said
           once, here, and the titles it names fall back to LOAD"*",8,1 */
        if (res.manifest) {
          if (res.manifest.unreadable.length) write("library manifest: could not read " + res.manifest.unreadable.join(", ").toLowerCase() + ".", "warn");
          if (res.manifest.refused.length) write("library manifest: entries refused for " + res.manifest.refused.join(", ").toLowerCase() + ".", "warn");
        }
      } else if (res.state === "empty") {
        blank();
        write("disk library: empty. drop .d64 files into game/c64/roms/.", "dim");
      } else if (location.protocol === SHELL_PROTOCOL) {
        /* inside the shell this is the fault the crate now names, so the
           terminal names it too — "not readable from this origin" would be
           blaming the one origin that is supposed to work. */
        blank();
        write("disk library: fault. the disk folder could not be read.", "err");
        write("(" + String(res.detail || "no reason given") + ")", "dim");
      } else {
        /* 🚨 NOT phrased as an error, and NOT the same line as "empty". This
           origin cannot list a directory — the ordinary state on file:// and
           on a fresh clone served from Pages. Saying "no disks found" here
           would send someone looking for files that are sitting right there.
           ⚠️ No longer the only signal: the Cracked crate says it too (above). */
        /* 🔄 2026-10-02 — SAID TO THE CONSOLE, NOT THE SCREEN (Andrew's ruling:
           the public build shows no error and no internal text). This is the
           public site's ordinary state, and the Cracked crate already says
           "available in Fang Rock only"; a README path on the terminal was a
           note for us, not for a visitor. */
        try { console.info("[cat] disk library: not readable from this origin (" + String(res.detail || "no listing") + "). See Game/C64/roms/README.md."); } catch (e) { /* none */ }
      }
      renderLine();
      /* the art folder is read only once the disk scan says this origin can list
         a directory; a disk already picked by then gets its picture as it lands */
      return loadArt(res).then(function (n) {
        if (n && selected) renderDetail(selected);
        return res;
      });
    });
  }

  /* ---- input ------------------------------------------------------------ */
  function focusTerminal() {
    /* on the real C64 the terminal IS the machine */
    if (MACHINE) { focusMachine(); return; }
    if (document.activeElement && document.activeElement.blur) {
      /* nothing to focus: the terminal is the document. Keeping the caret
         visible is the only affordance, and keydown is bound at document
         level so there is no input to focus in the first place. */
    }
  }

  function submit() {
    var cmd = typed;
    typed = "";
    renderLine();
    execute(cmd);
  }

  document.addEventListener("keydown", function (e) {
    /* While a cartridge is running the keyboard belongs to the cartridge.
       The only thing the hub keeps is the way out. 🔄 2026-09-16: F10, which
       was Shift/Ctrl+Escape — see HOTKEY_EXIT. */
    if (!play.hidden) {
      if (e.key === HOTKEY_EXIT) { e.preventDefault(); exitGame(); }
      return;
    }

    /* 🆕 2026-09-25 — A PAUSED MACHINE TAKES NO KEY, and F2, F9 and F12 do
       nothing (his ruling). The one thing let through is Tab, and Enter/Space
       on a button someone tabbed to, which is how a keyboard user reaches
       Pause again to resume. Key RELEASES still go on (the keyup handler), so
       nothing held when Pause was clicked is left stuck down. */
    if (MACHINE && paused) {
      if (e.key === "Tab") return;
      if (e.target && e.target.tagName === "BUTTON" && (e.key === "Enter" || e.key === " ")) return;
      e.preventDefault();
      return;
    }

    /* 🆕 2026-09-16 — THE REAL C64 OWNS THE KEYBOARD. The hub only sees a key
       when focus is on the hub's side (a crate was clicked); its own hotkeys
       act here exactly as they do inside the frame, and anything else is passed
       to the machine rather than lost. */
    if (MACHINE && machineStarted) {
      if (e.key === HOTKEY_EXIT)  { e.preventDefault(); exitGame(); return; }
      /* 🔄 2026-10-02, his ruling: F2 FLIPS THE ARROWS (stick / cursor keys).
         The keyboard is always live now, so there is no keyboard to select.
         (2026-09-17 it selected the keyboard; before that it toggled modes.) */
      if (e.key === HOTKEY_INPUT) { e.preventDefault(); postMachine({ type: "cat:arrows" }); focusMachine(); return; }
      if (e.key === HOTKEY_PORT)  { e.preventDefault(); postMachine({ type: "cat:port" }); focusMachine(); return; }
    }
    if (busy) return;

    /* Ctrl+Shift+B — the Developer Mode gate (Laws 0.15/0.16). This is the
       ONLY thing that puts the Empty Cartridge in the box. */
    if (e.ctrlKey && e.shiftKey && (e.key === "B" || e.key === "b")) {
      e.preventDefault();
      /* the Empty Cartridge is a cartridge, and this mode has none — saying
         "empty cartridge available" here would be a line with nothing behind it */
      if (CRACKED_ONLY) {
        blank();
        write("cracked disks only - developer mode is not available here.", "warn");
        ready();
        return;
      }
      devUnlocked = !devUnlocked;
      renderBox();
      if (!devUnlocked && selected && selected.dev) select(null);
      blank();
      write(devUnlocked ? "developer mode on - empty cartridge available."
                        : "developer mode off.", "warn");
      ready();
      return;
    }

    if (MACHINE && machineStarted) {
      /* a record's own arrow keys already ran, and a focused button's Enter,
         Space or Tab is the button's, not the machine's */
      if (e.defaultPrevented || e.key === "Tab") return;
      if (e.target && e.target.tagName === "BUTTON" && (e.key === "Enter" || e.key === " ")) return;
      e.preventDefault();
      forwarded[e.code] = true;
      keepTyped = true;
      if (!/^(F\d+|Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) loadHint(false);
      focusMachine();
      forwardKey("keydown", e);
      return;
    }

    /* Shift + Run/Stop — the authentic shortcut, mapped to Shift+Esc because
       a PC keyboard has no Run/Stop. Resolves through rule 3, exactly as if
       LOAD"*",8 had been typed: same path, same on-screen sequence. */
    if (e.key === "Escape" && e.shiftKey) {
      e.preventDefault();
      execute('LOAD"*",8');
      return;
    }
    /* Run/Stop alone clears the line. Real hardware means a soft stop; the
       core spec leaves it undecided for the Hub, so it does the least
       surprising local thing and does not pretend to be more. */
    if (e.key === "Escape") { e.preventDefault(); typed = ""; renderLine(); return; }

    if (e.ctrlKey || e.altKey || e.metaKey) return;

    if (e.key === "Enter")     { e.preventDefault(); submit(); return; }
    if (e.key === "Backspace") { e.preventDefault(); typed = typed.slice(0, -1); renderLine(); return; }
    if (e.key.length === 1) {
      e.preventDefault();
      if (typed.length < 80) { typed += e.key; renderLine(); }
    }
  });

  /* ...and its release follows it, if the hub still has focus to see one.
     ⚠️ Once focus has moved, the release lands in the frame instead, and
     emu.js hands it to the core there — either way the key comes back up. */
  document.addEventListener("keyup", function (e) {
    if (!MACHINE || !forwarded[e.code]) return;
    delete forwarded[e.code];
    forwardKey("keyup", e);
  });

  /* 🚨 Buttons submit COMMAND STRINGS, they do not call the loader. This is
     what keeps the two input surfaces honest — a button cannot drift from its
     typed equivalent, because it *is* its typed equivalent. On the real C64
     the string is typed into the machine instead (submitCommand). */
  Array.prototype.forEach.call(document.querySelectorAll("[data-cmd]"), function (b) {
    b.addEventListener("click", function () {
      if (b === btnLoad || b === btnList) loadHint(false);
      if (busy) return;
      /* 🆕 2026-09-17, his ask: THE LOAD BUTTON RUNS WHAT IT LOADED.
         🚨 THE BUTTON STILL ONLY TYPES THINGS A PLAYER COULD TYPE — it now types
         two commands instead of one, which is exactly what a person does. That
         keeps the single-execution-path rule this file is built on intact; what
         it does NOT keep is parity with the hand-typed line, and verify-c64 §D
         exists to compare those two. The carve-out is Load, and only Load.
         🚫 data-cmd is NOT touched. Two rig assertions pin it to the exact string
         LOAD"*",8,1, and the button must go on saying what it types. */
      if (b === btnLoad && MACHINE && machineStarted) { pressLoad(); return; }
      if (b === btnList && MACHINE && machineStarted) { pressDirectory(); return; }
      submitCommand(b.dataset.cmd);
    });
  });
  /* 🔄 2026-12-14 (his ruling) — Insert is back, and in the corner it does what
     the double-click does: in, and loading. The picture is a second Insert. */
  btnInsert.addEventListener("click", function () {
    if (busy) return;
    if (MACHINE) insertAndLoad(selected); else insertSelected();
  });
  if (dShot) dShot.addEventListener("click", function () {
    if (dShot.dataset.insert && !busy && !paused && !pauseAsk && !btnInsert.disabled) insertAndLoad(selected);
  });
  /* 🔄 2026-09-25 — in full screen, Eject also leaves it, so the disks show */
  btnEject.addEventListener("click", function () {
    if (busy) return;
    if (fullView) setFull(false);
    ejectDisk();
  });
  /* 🆕 2026-09-25 — WHILE PAUSED these parts do nothing (see PAUSE AND FULL
     SCREEN). One guard in CAPTURE, ahead of every one of their own handlers,
     rather than a paused-check threaded through each of them. Their own
     `disabled` states are left alone: renderBox and setDrive own those, and a
     second writer would fight them. */
  document.addEventListener("click", function (e) {
    if (!paused || !e.target.closest) return;
    var b = e.target.closest(PAUSE_LOCKED);
    if (!b || b === btnEject || b === btnPower || b === sidePause || b === sideFull || b === sideHelp) return;
    /* 🆕 5a: the popped-out disk's menu works while the lever holds the pause */
    if (pickEl.classList.contains("is-lever") && b.closest("#c64-pick")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
  /* 🆕 2026-10-01 — THE SMALL PROMPT'S MOUSE RULES (see THE LOAD CHOICE).
     A press outside it closes it and puts the keyboard back in the machine; a
     press on one of its buttons must not take the keyboard (the deck's rule,
     measured in verify-c64 §G), but the text of an inline entry can still be
     selected. It follows its button when the window changes size. */
  document.addEventListener("mousedown", function (e) {
    if (pickEl.hidden || !e.target.closest) return;
    if (e.target.closest("#c64-pick")) {
      if (e.target.closest("button")) e.preventDefault();
      return;
    }
    if (pickAnchor && pickAnchor.contains(e.target)) return;   /* its own button toggles it */
    closePick(true);
  }, true);
  window.addEventListener("resize", placePick);
  btnExit.addEventListener("click", exitGame);
  btnReset.addEventListener("click", exitGame);
  /* Power Off, on the disk screen inside Fang Rock only: a browser tab cannot
     close itself, so outside the shell the button would do nothing. */
  /* 🔄 2026-12-21 — AND IN A BROWSER TOO, his report: "there is no way to power down". It was
     hidden there because "a browser tab cannot close itself", which is wrong for a window a script
     opened (Nerva Beacon's route) and for a tab with nothing behind it. Outside Fang Rock it is
     `leaveToBeacon`: close; else the page that linked here; else a line saying to close the tab. */
  btnPower.hidden = false;
  if (!IN_SHELL) btnPower.title = "Close this window";
  btnPower.addEventListener("click", function () { if (IN_SHELL) leaveArcade(); else leaveToBeacon(); });

  /* Ask the cartridge to FLIP; it answers with what actually took. 🚨 Focus
     goes straight back to the frame - a mode switch that leaves the caret on
     the hub's own button hands the next keystroke to the wrong document, which
     is precisely the confusion this control exists to remove. */
  btnInput.addEventListener("click", function () {
    if (MACHINE && !running) { postMachine({ type: "cat:input" }); focusMachine(); return; }
    if (!running) return;
    try { frame.contentWindow.postMessage({ type: "cat:input" }, "*"); } catch (e) {}
    frame.focus();
  });

  /* Same again for the port, focus included — and here the focus return matters
     MORE than it does for the input switch, not less. You press this because the
     stick is dead; leaving the caret on the hub's own button means your very
     next test press goes to the wrong document and the port you just switched to
     looks just as dead as the one you left. */
  btnPort.addEventListener("click", function () {
    if (MACHINE && !running) { postMachine({ type: "cat:port" }); focusMachine(); return; }
    if (!running) return;
    try { frame.contentWindow.postMessage({ type: "cat:port" }, "*"); } catch (e) {}
    frame.focus();
  });

  /* =======================================================================
     🆕 2026-09-13 — THE LINK, `?cart=<token>`. How the Nerva Beacon corridor's
     Arcade room opens this page. His locked design:
       - a CABINET (Pitstop, Asteroid Command, Aquanaut) goes straight into its
         own game — no hub menu step. The crack intro still plays first (his
         call, 2026-09-13). 🔄 2026-09-14, having played it: Exit Game goes back
         to the Arcade room, not the hub — see `exitGame`.
       - the corner C64 opens the hub CRACKED DISKS ONLY (the roster filter near
         the top of this file does that part, and resolves a cabinet's disk
         before it; nothing further happens here).
     🚨 FANG ROCK KNOWS NONE OF THIS. It passes an opaque token and the meaning
     lives here only — so adding a cabinet is a disks.js entry and a corridor
     row, never a shell change. The corridor's browser fallback is the Pages hub
     with the same query, so nothing here depends on being inside Fang Rock.

     ⭐ The cabinet launch is the END of the ordinary load, not a second one: the
     disk is selected and inserted the ordinary way, then `introThenLaunch()` —
     the same function the load theatre finishes with. Only the menu and the
     theatre in front of it are skipped, because the curtain (index.html) keeps
     them off the glass.

     🚨 A TOKEN THAT MATCHES NOTHING OPENS NOTHING, and says so, on the ordinary
     hub. Substituting another game looks exactly like success from the corridor.
     `?cart=blank` gets the same answer as a name that was never a disk (`LINKED`
     is resolved against the dev-gated roster), so it reveals nothing either.
     Anything that is not `^[a-z]+$` is not echoed: a hub that prints whatever a
     URL says is a hub that can be made to say anything (same reasoning as the
     port clamp above).
     📌 Acted on at boot, synchronously, so the intro is on screen before the
     first paint and there is no window in which a player could start something
     else first. The ids live in disks.js; renaming one breaks that cabinet.
     ===================================================================== */
  var linkState = "none";   /* for the rig: none | launched | cracked | game waiting | game | not found */

  /* a game picked in the Habitat (GAME_LINK, near the top). It waits for two things, in either order: the disk list
     (`res`) and the machine (`up`). It happens once: a later Reset or a re-scan never loads it again.
     🚨 Two titles that spell the same token open NOTHING, and so does a title that is no longer in roms/: the same
     rule as every other link, a wrong game must never look like success. */
  var gameLink = { up: false, res: null, done: false };
  function tryGameLink() {
    if (!GAME_LINK || gameLink.done || !gameLink.res) return;
    var hits = gameLink.res.state !== "present" ? [] : DISKS.filter(function (d) { return d.library && window.CAT_LIBRARY.linkToken(d.id) === GAME_LINK; });
    if (hits.length === 1 && !gameLink.up) return;
    gameLink.done = true;
    if (hits.length === 1) { linkState = "game"; insertAndLoad(hits[0]); return; }
    linkState = "not found";
    blank();
    if (gameLink.res.state === "unlistable") write("games load in fang rock only.", "dim");
    else write(hits.length ? "more than one game answers to that name" : "that game is not in the disk folder", "err");
    ready();
  }

  function followLink(token) {
    if (!LINKED) liftCurtain();   /* the curtain stays up for a launch and nothing else */
    if (token === null) return "none";

    /* 🆕 2026-09-17 — a spine clicked on the room's shelf. Checked before the
       cracked token because a book token is its own thing; it has already
       brought cracked mode with it (see "THE LINK" above).
       🚫 The token is NOT echoed back, unlike a cartridge's: there is nothing
       useful to say beyond "no such book", and a hub that prints whatever the
       URL says is a hub that can be made to say anything. */
    if (BOOK_LINK) {
      if (BOOK_LINK === "none") {
        blank();
        write("shelf: no such book", "dim");
        write("?file not found  error", "err");
        ready();
        return "not found";
      }
      openReader(BOOK_LINK === "shelf" ? null : BOOK_LINK);
      return "book";
    }

    if (token === "cracked") return "cracked";
    if (GAME_LINK) return "game waiting";
    var disk = LINKED;
    if (!disk) {
      blank();
      write("cartridge link: " + (CART_ID.test(token) ? token : "no readable name"), "dim");
      write("?file not found  error", "err");
      ready();
      return "not found";
    }
    blank();
    select(disk);
    insertSelected();
    setBusy(true);
    line.classList.add("idle");
    introThenLaunch(disk).then(function () {
      setBusy(false);
      line.classList.remove("idle");
    });
    return "launched";
  }

  function liftCurtain() { document.documentElement.classList.remove("cat-link"); }

  /* ---- boot -------------------------------------------------------------
     🚫 No literal Commodore banner text. Tommodore/CAT branding instead — the
     look is the tribute, the trademarked words are not reproduced. */
  function boot() {
    renderBox();
    setDrive(null);
    if (MACHINE) setupMachineDeck();

    write("**** tommodore cat  basic ****", "hi");
    write("64k ram system   38911 basic bytes free", "dim");
    blank();
    write("powerline challenge  arcade terminal", "dim");
    if (CRACKED_ONLY) write("cracked disks only.", "dim");
    blank();
    ready();

    linkState = followLink(LINK);

    /* 🆕 2026-09-16 — the real C64 comes on with the hub. ⚠️ NOT behind a
       cabinet's game: that launch covers the hub with the play overlay, and a
       whole C64 would otherwise boot and run unseen behind it. It comes on when
       that game exits to the hub instead (exitToHub). */
    takeKept();
    if (MACHINE && !LINKED) startMachine();

    setTimeout(function () { screen.classList.remove("booting"); }, 700);

    /* 🚨 The library scan is fired AFTER the machine says "ready.", never
       awaited before it. The boot banner is what tells a player the terminal
       is alive; holding it back behind a directory request would make a slow
       or absent disk folder look like a hub that failed to start. The disks
       arrive in the box a moment later, which is exactly what a real machine
       reading a drive looks like. */
    loadLibrary().then(function (res) { gameLink.res = res || { state: "unlistable" }; tryGameLink(); }).catch(function (err) {
      /* scan() is documented never to reject, so reaching here means a fault
         in the hub rather than in the folder. Say which, rather than leaving
         a silent empty box that looks like an empty library. */
      blank();
      write("disk library: scan failed inside the hub.", "err");
      write("(" + String((err && err.message) || err) + ")", "dim");
      renderLine();
    });
  }

  boot();

  /* ---- tooling-only surface --------------------------------------------
     Same idea as NB's `__corr`: a rig can drive the resolver and read state
     without a human at the keyboard. The page itself never uses this.
     🚫 Nothing here may do anything the UI cannot also do. */
  window.__cat = {
    /* the same entry point as the buttons: on the real C64 this TYPES */
    execute: submitCommand,
    /* 🆕 2026-09-16 — the real C64, as the hub sees it */
    machine: function () {
      return { on: MACHINE, started: machineStarted, failed: machineFailed, medium: medium,
               busy: busy, src: machineStarted ? machineFrame.getAttribute("src") : null,
               /* 🆕 2026-09-25 */
               paused: paused, full: fullView, pauseAvailable: !sidePause.disabled,
               pauseHeld: sidePause.classList.contains("is-held"),
               /* 🆕 2026-10-04 — Phase 2 */
               gameOn: gameOn, loadMode: loadMode };
    },
    /* 🆕 2026-10-04 — RIG ONLY: with auto-RUN off, a load that comes back to
       READY. leaves the button on Run, which is the one state the rig cannot
       otherwise reach on demand (it is what a failed RUN leaves). */
    autoRun: function (on) { autoRun = on !== false; return autoRun; },
    note: function () { return deckNote.hidden ? null : deckNote.textContent; },
    /* 🆕 2026-09-17 — the measured key map, which OUTLIVED the card that showed
       it. verify-c64 §J presses every one of these on the real core; it used to
       read them off the DOM, and reads them from here now. 🚫 Do not let this go
       when the card goes: re-measuring 17 key positions is not markup. */
    keycard: function () {
      return KEYCARD.map(function (k) { return { c64: k[0], shows: k[1], key: k[2] }; });
    },
    /* the corner's new hardware, as the panel is actually painting it */
    corner: function () {
      var lit = function (el) { return el.classList.contains("is-lit"); };
      return {
        monitor: screenShell.classList.contains("is-monitor"),
        keycard: !!document.getElementById("c64-keycard"),
        /* 🔄 2026-10-04 — both removed (his ruling, Phase 1): these now say
           whether either is still on the page, and must be false */
        cartPort: !!document.getElementById("c64-cart"),
        drivePort: !!document.getElementById("c64-iec"),
        /* 🔄 2026-09-17 — the drawn cable became a joystick glyph on the live
           port. The keys stay named `cable`/`cablePort` so the rigs that already
           read them keep working; what they report is now the stick. */
        cable: sidePort1.classList.contains("has-stick") || sidePort2.classList.contains("has-stick"),
        cablePort: sidePort1.classList.contains("has-stick") ? "1"
                 : sidePort2.classList.contains("has-stick") ? "2" : null,
        lamps: { power: driveBay.classList.contains("is-powered"),
                 loading: driveBay.classList.contains("is-loading"),
                 failed: driveBay.classList.contains("is-failed") },
        /* 🆕 2026-10-03 — the 1541's latch: true = DOWN, and whether it is mid-move */
        latch: { down: driveBay.classList.contains("is-latched"),
                 moving: driveBay.classList.contains("is-dropping") || driveBay.classList.contains("is-lifting") },
        /* 🆕 2026-10-04 — the Datasette: tape in, lid, EJECT key, spinning, the
           counter (and what its wheels show), and the last sequence's steps */
        tape: DRIVE.tape ? DRIVE.tape.state() : null,
        /* 🆕 2026-10-05 — the disk's insert/eject sequence in the 1541 (Phase 4b):
           shown only while it moves, its phase and steps, the label's name and
           side line, the size it fitted at, whether anything is clipped (must be
           false), the sprite's turn ("180deg"), and the room below the slot */
        disk: DRIVE.disk ? DRIVE.disk.state() : null,
        /* 🆕 2026-10-05 — the Eject button: which icon, latch down, key down, its
           two label lines, and when the last swap went to the machine */
        eject: { icon: btnEject.dataset.icon || null, latched: btnEject.classList.contains("is-latched"),
                 key: btnEject.classList.contains("is-key"),
                 lines: Array.prototype.map.call(btnEject.querySelectorAll(".eject-word > span"), function (s) { return s.textContent; }) },
        swapSentAt: swapSentAt,
        /* 🆕 5a: the lever, and what the Directory button is waiting to do */
        lever: { open: leverOpen, paused: leverPaused, enabled: !!leverBtn && !leverBtn.disabled },
        dirMode: dirMode,
        /* 🆕 5d: the printout: rows, how many are printed, which are printing, the head */
        printout: (function () {
          var rows = stackLib ? stackLib.querySelectorAll(".crate__pile .disk") : [];
          var p = 0, now = 0;
          Array.prototype.forEach.call(rows, function (r) { if (r.classList.contains("is-printed")) p++; if (r.classList.contains("is-printing")) now++; });
          return { rows: rows.length, printed: p, printing: now, head: !!(printHead && printHead.classList.contains("is-printing")),
                   label: (document.getElementById("crate-lib-label") || {}).textContent || "" };
        })(),
        ejectBy: btnEject.parentNode ? btnEject.parentNode.id : null,
        insertBy: btnInsert.parentNode ? btnInsert.parentNode.id : null,
        /* fastLoad is what the MACHINE confirmed; fastOn is what the switch
           actually shows. They must agree — if they ever do not,
           the panel is telling the player something the core did not say. */
        fastLoad: fastLoad,
        fastOn: btnFast.classList.contains("is-on"),
        fastBlocked: btnFast.disabled,
        keys: { arrows: HOTKEY_INPUT, port: HOTKEY_PORT, reset: HOTKEY_EXIT },
        arrows: sideArrows.dataset.arrows || null,
        groups: Array.prototype.map.call(document.querySelectorAll("#deck .deck-group, #c64-side .deck-group"), function (g) {
          return { id: g.id, label: g.querySelector(".deck-group__label").textContent,
                   buttons: Array.prototype.filter.call(g.querySelectorAll("button"), function (b) { return !b.hidden; }).map(function (b) { return b.id; }),
                   inStrip: sidePanel.contains(g) };
        }),
        help: helpPanel.hidden ? null : { paused: helpPaused, text: helpPanel.textContent }
      };
    },
    reset: machineReset,
    /* 🆕 2026-10-01 — the Load choice, the disk picker and the input memory,
       as the player sees them. 🚫 Nothing here does anything the UI cannot. */
    pick: function () {
      return pickEl.hidden ? null : {
        title: pickTitle.textContent,
        anchor: pickAnchor ? (pickAnchor.id || pickAnchor.className) : null,
        options: Array.prototype.map.call(pickBody.querySelectorAll(".c64-pick__opt"), function (b) {
          return { label: b.textContent, lit: b.classList.contains("is-lit") };
        }),
        text: (pickBody.querySelector(".c64-pick__text") || {}).textContent || null,
        rect: (function (r) { return { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) }; })(pickEl.getBoundingClientRect())
      };
    },
    choices: function (id) {
      var d = null;
      DISKS.forEach(function (x) { if (x.id === id) d = x; });
      return d ? choicesOf(d).slice() : null;
    },
    inputs: readInputs,
    learning: function () { return learnFor ? learnFor.id : null; },
    /* 🆕 2026-09-25 — the same entry points as the two buttons */
    pause: pressPause,
    full: setFull,
    disks: function () { return DISKS.slice(); },
    visible: function () { return visibleDisks().map(function (d) { return d.id; }); },
    select: function (id) {
      var d = null;
      DISKS.forEach(function (x) { if (x.id === id) d = x; });
      select(d);
      return !!d;
    },
    insert: insertSelected,
    /* 🆕 2026-12-10 — RIG-ONLY: the sections written before his "double-click
       inserts and loads" ruling switch the auto-load off; §R switches it on */
    autoLoad: function (on) { autoLoadOff = !on; return !autoLoadOff; },
    /* 🆕 2026-12-13 — SAVED SNAPSHOTS. For make-snapshots.mjs and the rig:
       switch them off (to load the slow way and save), the commands the game in
       the drive can be loaded with (the same ones Load types, by choice), load
       one of them, and save the machine as it is now (the core's bytes). */
    snaps: function (on) { snapsOn = !!on; return snapsOn; },
    snapList: function () { return window.CAT_SNAPS || null; },
    snapKey: function (id, cmd) { return snapKey({ id: id }, cmd); },
    loadCmds: function () {
      if (!inserted) return [];
      var ch = choicesOf(inserted).filter(function (e) { return e.file; });
      if (!ch.length) return [{ label: "", cmd: btnLoad.dataset.cmd }];
      return ch.map(function (e) { return { label: e.label, cmd: loadCmdFor(e.file) }; });
    },
    loadCmd: function (cmd) { loadThenRun(cmd); return true; },
    snapSave: function () {
      return machineCall({ type: "cat:snapsave" }, ["cat:snapsaved", "cat:snapfailed"], 15000)
        .then(function (m) { if (m.type !== "cat:snapsaved") throw new Error(String(m.reason || "no reason given")); return m.bytes; });
    },
    eject: ejectDisk,
    inserted: function () { return inserted ? inserted.id : null; },
    devUnlocked: function () { return devUnlocked; },
    setDev: function (v) { devUnlocked = !!v; renderBox(); },
    playing: function () { return !play.hidden; },
    playingSrc: function () { return play.hidden ? null : frame.getAttribute("src"); },
    exit: exitGame,
    link: function () { return linkState; },

    /* The library and the drive, for the rig. `library()` re-runs the real
       scan rather than returning a cache, so a test can drop a fixture in and
       watch the box change. 🚫 Nothing here does anything the UI cannot. */
    library: loadLibrary,
    running: function () { return running ? running.id : null; },
    sides: function () { return running && running.files ? running.files.length : 0; },
    side: function () { return running ? (running.side || 0) : -1; },
    swap: function (i) {
      if (!running || !running.files || !running.files[i]) return false;
      frame.contentWindow.postMessage({ type: "cat:swap", index: i }, "*");
      return true;
    },
    swapVisible: function () { return !swapBar.hidden; },
    crack: function () {
      return window.CAT_CRACK
        ? { group: window.CAT_CRACK.group, appliesTo: window.CAT_CRACK.appliesTo,
            greetz: window.CAT_CRACK.greetz, onScreen: !!document.getElementById("crack") }
        : null;
    },
    /* 🆕 2026-09-17 — the reader. `listings()` is the one the rig leans on: it
       hands back the page's code as LINES, which is what gets typed into the
       real C64 one at a time — the use case his ruling is actually about. */
    books: function () { return BOOKS.map(function (b) { return b.id; }); },
    openBook: function (id) { return id === null ? (openReader(null), true) : openBook(id); },
    closeBook: closeReader,
    turnPage: turnPage,
    book: function () {
      if (readerEl.hidden) return null;
      var r = readerEl.getBoundingClientRect();
      return {
        shelf: !readerBook,
        id: readerBook ? readerBook.id : null,
        title: readerTitle.textContent,
        page: readerBook ? readerPg : -1,
        pages: readerBook ? readerBook.pages.length : 0,
        spines: Array.prototype.map.call(readerSpines.children, function (c) { return c.dataset.book || null; }),
        rect: { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) },
        atStart: readerPrev.disabled, atEnd: readerNext.disabled
      };
    },
    bookText: function () { return readerEl.hidden ? null : readerPage.textContent; },
    listings: function () {
      return Array.prototype.map.call(readerPage.querySelectorAll("pre"), function (pre) {
        return pre.textContent.split("\n");
      });
    },

    text: function () { return out.textContent; },
    lines: function () {
      return Array.prototype.map.call(out.children, function (c) { return c.textContent; });
    }
  };
})();
