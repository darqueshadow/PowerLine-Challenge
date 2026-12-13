/* =========================================================================
   make-snapshots.mjs — SAVED SNAPSHOTS for the C64 corner (🆕 2026-12-13)

   His ask: "the user clicks on the game, and we see the game load, but not
   have to sit there for >3 minutes waiting." This loads every game in the
   library the slow way ONCE, here on the laptop, and saves the whole machine
   (the core's own savestate, the 1541 included) the moment the game has
   finished loading. cat.js then puts the machine back from that file in a
   fraction of a second (snapFor / loadThenRun), after a short LOADING.

   Run (from the (PCL) repo root's server, as verify-c64 is):
     1.  python -m http.server 8899          (from the (PCL) repo root)
     2.  node Game/C64/make-snapshots.mjs                 every title not yet done
         node Game/C64/make-snapshots.mjs --only "Aliens|Blue Max"
         node Game/C64/make-snapshots.mjs --redo          make every one again
   It runs unattended (hours for the whole library). Each title is written as
   soon as it is done, so stopping it and starting again carries on.

   WHERE THEY GO: Game/C64/roms/_snapshots/<key>.snap (gzip) and index.js, the
   list cat.js reads. 🚨 UNDER roms/ ON PURPOSE: a snapshot holds the game's
   own code, so git ignores it exactly as it ignores the disk images (this repo
   is public), and the release copies it to M: with them ((PCL)\Game\ ships).
   shots/<key>.png is the screen at the moment it was saved, to look over.

   WHEN IS A GAME "LOADED"? The core tells JS nothing about the drive, and the
   clock cannot say either: MEASURED 2026-12-13, this laptop runs the core at
   about 45 frames a second, BELOW the C64's own 50, so Fast Load's warp never
   shows (and gains little). So it is saved AFTER_S seconds after RUN, a fixed
   wait, and every snapshot's screen goes in shots/ to be looked over.
   ⭐ ANY MOMENT IS A VALID SNAPSHOT: the disk is in the drive when it is put
   back, so one saved while a game's own loader was still reading simply
   carries on reading from there. Too early only means less time saved. A game
   whose shot shows it still loading gets a longer wait: --only "Name" --redo
   --after 180.
   ⚠️ A snapshot is only good for THIS core build: cat.js/emu.js refuse one
   whose size is not what the core writes now, and load the slow way. If the
   emulator is ever updated, run this again with --redo.
   ========================================================================= */

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync, appendFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const SHELL_DIR = fileURLToPath(new URL("../../../+Nerva Beacon/The Lantern Room/Morbius/shell/", import.meta.url));
const ELECTRON = join(SHELL_DIR, "node_modules/electron/dist/electron.exe");
const PRELOAD = join(SHELL_DIR, "preload.js");
const URL_HUB = (process.env.CAT_RIG_BASE || "http://localhost:8899") + "/Game/C64/index.html";
const OUT = fileURLToPath(new URL("./roms/_snapshots/", import.meta.url));
const SHOTS = join(OUT, "shots");

const AFTER_S_DEFAULT = 60;   /* seconds after RUN; --after N for a slow one */

if (!process.versions.electron) {
  const child = spawn(ELECTRON, [fileURLToPath(import.meta.url), ...process.argv.slice(2)], { stdio: "inherit" });
  child.on("exit", (c) => process.exit(c ?? 1));
} else {
  run().catch((e) => { console.log("THREW", (e && e.stack) || e); process.exit(1); });
}

async function run() {
  const argv = process.argv.slice(2);
  const arg = (n) => { const i = argv.indexOf(n); return i < 0 ? null : (argv[i + 1] || ""); };
  const ONLY = arg("--only") ? arg("--only").split("|").map((s) => s.trim().toLowerCase()) : null;
  const REDO = argv.includes("--redo");
  const AFTER_S = Number(arg("--after")) || AFTER_S_DEFAULT;
  mkdirSync(SHOTS, { recursive: true });
  const LOG = join(OUT, "make-log.txt");
  const log = (s) => { console.log(s); appendFileSync(LOG, new Date().toISOString() + "  " + s + "\n"); };

  const { app, BrowserWindow } = createRequire(SHELL_DIR + "x.js")("electron");
  app.setPath("userData", mkdtempSync(join(tmpdir(), "cat-snaps-")));
  await app.whenReady();
  const win = new BrowserWindow({ width: 1280, height: 860, show: false,
    webPreferences: { offscreen: true, contextIsolation: true, nodeIntegration: false, preload: PRELOAD } });
  const wc = win.webContents;
  wc.setFrameRate(60);
  const ev = (c) => wc.executeJavaScript(c, true);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const FRAME = "document.getElementById('machine-frame').contentWindow";
  const frameNow = () => ev(`(function(){try{return ${FRAME}.EJS_emulator.gameManager.getFrameNum()}catch(e){return -1}})()`);
  async function until(code, ms) {
    const t0 = Date.now();
    for (;;) { if (await ev(code).catch(() => false)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await wait(200); }
  }
  async function boot() {
    await wc.loadURL(URL_HUB + "?t=" + Date.now());
    if (await until(`(function(){try{return ${FRAME}.CAT_EMU.machine().started && !__cat.machine().busy}catch(e){return false}})()`, 120000) < 0)
      throw new Error("the C64 did not start");
    await wait(1500);
    await ev("__cat.snaps(false); __cat.autoLoad(false); 1");
    /* Fast Load on: what little it gains, the long run gains too */
    if (!(await ev("document.getElementById('btn-fastload').classList.contains('is-on')"))) {
      await ev("document.getElementById('btn-fastload').click()");
      if (await until("document.getElementById('btn-fastload').classList.contains('is-on')", 10000) < 0) throw new Error("Fast Load would not switch on");
    }
  }
  async function insert(id) {
    await ev(`__cat.select(${JSON.stringify(id)}); __cat.insert(); 1`);
    if (await until(`__cat.inserted() === ${JSON.stringify(id)} && !__cat.machine().busy`, 90000) < 0) throw new Error("it would not go in");
  }

  const manifest = {};
  for (const f of readdirSync(OUT)) if (f.endsWith(".snap")) manifest[f.slice(0, -5)] = statSync(join(OUT, f)).size;
  const writeIndex = () => writeFileSync(join(OUT, "index.js"),
    "/* GENERATED by Game/C64/make-snapshots.mjs. Never edit by hand. */\nwindow.CAT_SNAPS = " + JSON.stringify(manifest, null, 0) + ";\n");

  await boot();
  const all = await ev(`__cat.disks().filter(function (d) { return d.runner === "emulator" && (d.files || []).length && !/^zz CAT rig /.test(d.displayName); })
    .map(function (d) { return { id: d.id, name: d.displayName }; })`);
  const titles = all.filter((t) => !ONLY || ONLY.includes(t.name.toLowerCase()));
  log(`=== ${titles.length} title(s) of ${all.length}${REDO ? ", redoing all" : ""}`);
  let made = 0, skipped = 0, failed = 0, n = 0;

  for (const t of titles) {
    n++;
    let cmds;
    try { await boot(); await insert(t.id); cmds = await ev("__cat.loadCmds()"); }
    catch (e) { log(`FAIL  ${t.name}: ${e.message}`); failed++; await boot().catch(() => {}); continue; }
    for (let ci = 0; ci < cmds.length; ci++) {
      const c = cmds[ci];
      const key = await ev(`__cat.snapKey(${JSON.stringify(t.id)}, ${JSON.stringify(c.cmd)})`);
      const label = `[${n}/${titles.length}] ${t.name}${c.label ? " (" + c.label + ")" : ""}`;
      if (!REDO && manifest[key]) { log(`have  ${label}`); skipped++; continue; }
      try {
        /* every load starts from a freshly booted machine, so a snapshot never
           carries anything of the game before it */
        if (ci > 0) { await boot(); await insert(t.id); }
        const tape = (await ev("__cat.machine().medium")) === "tape";
        const t0 = Date.now();
        await ev(`__cat.loadCmd(${JSON.stringify(c.cmd)})`);
        await wait(500);
        if (await until("!__cat.machine().busy", 360000) < 0) throw new Error("the load never finished");
        if (!(await ev("__cat.machine().gameOn"))) throw new Error("it did not start (the load failed, or stopped at READY.)");
        const tRun = Date.now();
        await wait(AFTER_S * 1000);
        const b64 = await ev(`__cat.snapSave().then(function (u) { var o = ""; for (var i = 0; i < u.length; i += 32768) o += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(o); })`);
        const raw = Buffer.from(b64, "base64");
        const gz = gzipSync(raw, { level: 9 });
        writeFileSync(join(OUT, key + ".snap"), gz);
        writeFileSync(join(SHOTS, key + ".png"), (await wc.capturePage()).toPNG());
        manifest[key] = gz.length;
        writeIndex();
        made++;
        log(`made  ${label}  ${Math.round((tRun - t0) / 1000)}s to RUN, saved ${Math.round((Date.now() - tRun) / 1000)}s after, ${Math.round(gz.length / 1024)} KB${tape ? ", tape" : ""}`);
      } catch (e) {
        failed++;
        log(`FAIL  ${label}: ${e.message}`);
      }
    }
  }
  writeIndex();
  log(`=== made ${made}, already had ${skipped}, failed ${failed}`);
  process.exit(0);
}
