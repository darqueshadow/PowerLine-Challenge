/* ========================================================
   ASTEROID COMMAND — DATA MODULE
   CSV-driven data pipeline (replaces hardcoded arrays)
   ======================================================== */

// ============================================
// DATASETS (populated by loadGameData)
// ============================================

let DATA_ACTIONS = [];
let DATA_UNITS_FULL = [];
let DATA_LOCATIONS_FULL = [];
let DATA_SHORTHAND = [];
let BASE_LOOKUP = {};
let DATA_UNITS_SAMPLE = [
    { id: "2100", weight: 10 }, { id: "2101", weight: 10 }, { id: "2105", weight: 10 },
    { id: "2115", weight: 10 }, { id: "2120", weight: 10 }, { id: "2202", weight: 10 }
];
let DATA_LOCATIONS_SAMPLE = [];

// ============================================
// CSV PARSER (manual — no external libraries)
// ============================================

function parseCSV(text) {
    const lines = text.replace(/\r/g, '').split('\n').filter(l => l.trim());
    if (lines.length === 0) return [];

    const headers = parseCSVLine(lines[0]);
    const rows = [];

    for (let i = 1; i < lines.length; i++) {
        const vals = parseCSVLine(lines[i]);
        const row = {};
        headers.forEach((h, j) => { row[h.trim()] = (vals[j] || '').trim(); });
        rows.push(row);
    }
    return rows;
}

function parseCSVLine(line) {
    const vals = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            inQuotes = !inQuotes;
        } else if (ch === ',' && !inQuotes) {
            vals.push(current);
            current = '';
        } else {
            current += ch;
        }
    }
    vals.push(current);
    return vals;
}

// ── scoring.csv → rows, skipping the decorative banner ────────────────────────
// scoring.csv opens with a "SCORING SYSTEM" title row and a blank line before its
// real header ("Scoring Event,Value / Multiplier,..."). parseCSV() takes line 0 as
// the header, so parsing the raw text named every column after the banner, which
// left r['Scoring Event'] undefined on every row — and the "skip headers" guard
// then dropped the entire sheet. All 57 rows were silently discarded and none of
// the tuning in that file had ever reached the game.
// The banner stays in the file: it is Andrew's sheet and it reads better with it.
// Falls back to the raw text if the header is not found, so a re-exported file
// that happens to be header-first still parses exactly as before.
function parseScoringCSV(text) {
    if (!text) return [];
    const lines = text.replace(/\r/g, '').split('\n');
    const headerAt = lines.findIndex(l => (l.split(',')[0] || '').trim().toLowerCase() === 'scoring event');
    return parseCSV(headerAt > 0 ? lines.slice(headerAt).join('\n') : text);
}

// ── Shorthand rows → banner records ───────────────────────────────────────────
// The satellite tows the expanded text; the player types the shorthand.
// Two header styles are accepted so the CAD export drops straight in:
//   SH, Expanded              ← as exported from the CAD shorthand list
//   Command, Challenge        ← matching commands.csv's vocabulary
// Weight, Points, Audience and Hint are optional in both. The leading '/' is
// optional too — the CAD list stores bare codes ("PDN"), and it is normalised in here.
//   Audience — only SSC rows load; a blank (or no column) counts as SSC.
//   Hint     — the expansion with [brackets] round the letters or words each
//              code letter comes from: "[Police] have been [n]otified", plus
//              optional {extra} text that is not in the expansion at all:
//              "...& [r]eferred {Non-Emergent}". Shown, in red, only while a
//              drill banner is held with the Trainer's HINTS on.
function parseShorthandRows(text) {
    if (!text) return [];
    const rows = parseCSV(text);
    if (rows.length === 0) return [];

    const has = name => name in rows[0];
    const codeCol   = has('SH') ? 'SH' : 'Command';
    const bannerCol = has('Expanded') ? 'Expanded' : 'Challenge';
    const hasWeight = has('Weight');
    const hasPoints = has('Points');

    return rows.filter(r => {
        const audience = (r['Audience'] || '').trim().toUpperCase();
        return audience === '' || audience === 'SSC';
    }).map(r => {
        const code = (r[codeCol] || '').trim().toUpperCase();
        const banner = (r[bannerCol] || '').trim();
        return {
            banner,
            code: code.startsWith('/') ? code : '/' + code,
            weight: hasWeight ? (parseInt(r['Weight'], 10) || 5) : 5,
            points: hasPoints
                ? (parseInt(r['Points'], 10) || SATELLITE.defaultPoints)
                : SATELLITE.defaultPoints,
            hint: parseShorthandHint(r['Hint'], banner, code)
        };
    }).filter(s => s.banner && s.code.length > 1);
}

// Hint column → { text, red } or null.
//   text — what a held drill banner shows: the Hint with its [ ] and { } marks
//          taken out (so {extra} text is included).
//   red  — one true/false per character of text: true inside [ ] or { }.
// A Hint is valid when, with the brackets taken out and each { } part removed
// (with one space next to it), it matches the Expanded text exactly.
// Returns null — the held banner shows its code instead — when the Hint is
// blank or has no marks; a broken Hint (unbalanced or nested marks, or not
// matching Expanded) is also ignored, with a console warning.
function parseShorthandHint(hint, banner, code) {
    hint = (hint || '').trim();
    if (!hint || !/[\[\]{}]/.test(hint)) return null;
    const red = [];
    let text = '', plain = '';
    let inBracket = false, inBrace = false, skipSpace = false;
    for (const ch of hint) {
        if (ch === '[' || ch === '{') {
            if (inBracket || inBrace) return warnHint(code, `nested ${ch}`);
            if (ch === '{') {
                // The extra goes with the space before it, or after it at the start.
                if (plain.endsWith(' ')) plain = plain.slice(0, -1);
                else if (plain === '') skipSpace = true;
                inBrace = true;
            } else {
                inBracket = true;
            }
            continue;
        }
        if (ch === ']') { if (!inBracket) return warnHint(code, 'stray ]'); inBracket = false; continue; }
        if (ch === '}') { if (!inBrace) return warnHint(code, 'stray }'); inBrace = false; continue; }
        text += ch;
        red.push(inBracket || inBrace);
        if (inBrace) continue;
        if (skipSpace && ch === ' ') { skipSpace = false; continue; }
        skipSpace = false;
        plain += ch;
    }
    if (inBracket) return warnHint(code, 'unclosed [');
    if (inBrace) return warnHint(code, 'unclosed {');
    if (plain !== banner) return warnHint(code, 'does not match the Expanded text');
    return { text, red };
}
function warnHint(code, why) {
    console.warn(`shorthand.csv: Hint for ${code} ignored (${why})`);
    return null;
}

// Fetch a dataset that the game can run without. Returns '' instead of throwing.
async function fetchOptional(url, init) {
    try {
        const r = await fetch(url, init);
        if (!r.ok) throw new Error(String(r.status));
        return await r.text();
    } catch (e) {
        console.warn(`[DATA] Optional dataset unavailable: ${url} (${e.message})`);
        return '';
    }
}

// ============================================
// ASYNC DATA LOADER
// ============================================

async function loadGameData() {
    const base = 'datasets/';
    const files = ['bases.csv', 'commands.csv', 'units.csv', 'progression.csv', 'scoring.csv'];

    let results;
    let pack = null;
    try {
        // no-store: the browser will otherwise serve a stale CSV from its own
        // cache after a dataset edit, silently dropping new columns. The
        // Holodeck reload path already did this — the initial load must too.
        results = await Promise.all(files.map(f => fetch(base + f, { cache: 'no-store' }).then(r => {
            if (!r.ok) throw new Error(`Failed to fetch ${f}: ${r.status}`);
            return r.text();
        })));
    } catch (e) {
        // Opened straight off the disk: file:// pages are not allowed to fetch,
        // so take the CSV text from the offline pack instead. It is the same text,
        // parsed by the same code below — the only difference is how it arrived.
        pack = (window.OFFLINE_DATASETS && window.OFFLINE_DATASETS.files) || null;
        if (!pack) {
            console.warn('CSV fetch failed and no offline pack found, using embedded fallback data. (' + e.message + ')');
            loadFallbackData();
            return;
        }
        console.info(`[DATA] Offline data pack, built ${window.OFFLINE_DATASETS.built}. ` +
                     'Run "Rebuild Offline Data.bat" after editing a CSV to refresh it.');
        results = files.map(f => pack[f] || '');
    }

    // Shorthand is optional — a missing shorthand.csv only disables the satellite
    // bonus, it must not knock the five core datasets back to fallback data.
    results.push(pack ? (pack['shorthand.csv'] || '') : await fetchOptional(base + 'shorthand.csv'));

    const [basesText, commandsText, unitsText, progressionText, scoringText, shorthandText] = results;

    // --- Units ---
    const unitRows = parseCSV(unitsText);
    const unitHeader = Object.keys(unitRows[0] || {})[0] || 'Units';
    const hasUnitWeight = unitRows.length > 0 && ('Weight' in unitRows[0]);
    DATA_UNITS_FULL = unitRows.map(r => {
        const obj = { id: r[unitHeader] };
        obj.weight = hasUnitWeight ? (parseInt(r['Weight'], 10) || 5) : 5;
        return obj;
    }).filter(u => u.id);

    // --- Bases ---
    const basesRows = parseCSV(basesText);
    const hasBaseWeight = basesRows.length > 0 && ('Weight' in basesRows[0]);
    DATA_LOCATIONS_FULL = basesRows.map(r => ({
        c: r['Challenge Base'].replace(/ Base$/, ''),
        m: r['Command Base'],
        weight: hasBaseWeight ? (parseInt(r['Weight'], 10) || 5) : 5
    }));

    // --- BASE_LOOKUP: Challenge Name → Command Code ---
    Object.keys(BASE_LOOKUP).forEach(k => delete BASE_LOOKUP[k]);
    DATA_LOCATIONS_FULL.forEach(loc => { BASE_LOOKUP[loc.c] = loc.m; });

    // --- Commands ---
    const cmdRows = parseCSV(commandsText);
    const hasCmdWeight = cmdRows.length > 0 && ('Weight' in cmdRows[0]);
    DATA_ACTIONS = cmdRows.map(r => ({
        c: r['Challenge'],
        m: r['Command'],
        type: r['Type'],
        weight: hasCmdWeight ? (parseInt(r['Weight'], 10) || 5) : 5
    }));

    // --- Shorthand (satellite banner bonus) ---
    DATA_SHORTHAND = parseShorthandRows(shorthandText);

    // --- Holodeck samples (first 6 units from the loaded dataset) ---
    DATA_UNITS_SAMPLE = DATA_UNITS_FULL.slice(0, 6);
    DATA_LOCATIONS_SAMPLE = DATA_LOCATIONS_FULL.slice(0, 5);

    // --- Progression → rebuild TIERS ---
    buildTiersFromProgression(progressionText);

    // --- Scoring → update SCORING multipliers from scoring.csv v2 ---
    const scoreRows = parseScoringCSV(scoringText);
    scoreRows.forEach(r => {
        const event = (r['Scoring Event'] || '').trim();
        const rawVal = (r['Value / Multiplier'] || '').trim();
        if (!event || event.startsWith('──') || event.startsWith('??')) return; // Skip headers

        // Multiplier bonuses (values ending in 'x')
        if (event.includes('Perfect Shot') && rawVal.endsWith('x')) {
            const v = parseFloat(rawVal.replace('x', ''));
            if (!isNaN(v)) SCORING.perfectMult = v;
        } else if (event.includes('Early Intercept') && rawVal.endsWith('x')) {
            const v = parseFloat(rawVal.replace('x', ''));
            if (!isNaN(v)) SCORING.earlyMult = v;
        } else if (event.includes('Speed Demon') && rawVal.endsWith('x')) {
            const v = parseFloat(rawVal.replace('x', ''));
            if (!isNaN(v)) SCORING.speedDemonMult = v;
        }
        // Typing penalties — tiered
        else if (event.includes('Key Dust') && rawVal.endsWith('x')) {
            const v = Math.abs(parseFloat(rawVal.replace('x', '').replace('-', '')));
            if (!isNaN(v)) SCORING.keyDustMult = v;
        } else if (event.includes('3-4 Backspaces') && rawVal.endsWith('x')) {
            const v = Math.abs(parseFloat(rawVal.replace('x', '').replace('-', '')));
            if (!isNaN(v)) SCORING.signalNoiseMult = v;
        } else if (event.includes('Comms Drift')) {
            const v = parseInt(rawVal, 10);
            if (!isNaN(v)) SCORING.commsDriftFlat = v;
        } else if (event.includes('7+ Backspaces') || (event.includes('Static Jam') && !rawVal.endsWith('x'))) {
            const v = parseInt(rawVal, 10);
            if (!isNaN(v)) SCORING.staticJamFlat = v;
        }
        // Streak milestones — match on the leading number, not a substring.
        // These were four includes() branches ordered 5x, 8x, 15x, 25x, and
        // "15x Perfect".includes("5x Perfect") is TRUE — so the 15x and 25x rows
        // both fell into the 5x branch and overwrote the 5-streak bonus with
        // 400 and then 1000, while 15 and 25 never loaded at all. Harmless only
        // for as long as scoring.csv was being discarded wholesale; the moment
        // the sheet actually parses, that collision becomes a live scoring bug.
        else if (/^\d+x Perfect/.test(event)) {
            const threshold = parseInt(event, 10);
            const v = parseInt(rawVal, 10);
            if (!isNaN(v)) { const ms = SCORING.streakMilestones.find(m => m.threshold === threshold); if (ms) ms.bonus = v; }
        }
        // Micro-rewards
        else if (event.includes('Calibration')) {
            const v = parseInt(rawVal, 10);
            if (!isNaN(v)) SCORING.calibrationFlat = v;
        } else if (event.includes('Comeback')) {
            const v = parseInt(rawVal, 10);
            if (!isNaN(v)) SCORING.comebackFlat = v;
        } else if (event.includes('First Blood')) {
            const v = parseInt(rawVal, 10);
            if (!isNaN(v)) SCORING.firstBloodFlat = v;
        } else if (event.includes('Near-Miss')) {
            const v = parseInt(rawVal, 10);
            if (!isNaN(v)) SCORING.nearMissFlat = v;
        }
    });
}

// ============================================
// FALLBACK DATA (used when CSV fetch fails, e.g. file:// protocol)
// ============================================

function loadFallbackData() {
    DATA_ACTIONS = [
        { c: "Post to", m: "AP", type: "direction", weight: 5 },
        { c: "Assign to", m: "AP", type: "direction", weight: 5 },
        { c: "Required at", m: "AP", type: "direction", weight: 5 },
        { c: "Needed at", m: "AP", type: "direction", weight: 5 },
        { c: "Enroute to", m: "ENP", type: "radio", weight: 5 },
        { c: "Mobile to", m: "ENP", type: "radio", weight: 5 },
        { c: "On our way to", m: "ENP", type: "radio", weight: 5 },
        { c: "Heading to", m: "ENP", type: "radio", weight: 5 },
        { c: "Arriving", m: "BSE", type: "radio", weight: 5 },
        { c: "Arriving at", m: "BSE", type: "radio", weight: 5 },
        { c: "Made it to", m: "BSE", type: "radio", weight: 5 },
        { c: "At", m: "BSE", type: "radio", weight: 5 },
        { c: "Mobile around", m: "LA", type: "radio", weight: 5 },
        { c: "On the air by", m: "LA", type: "radio", weight: 5 },
        { c: "Area of", m: "LA", type: "radio", weight: 5 },
        { c: "Staying local at", m: "LA", type: "radio", weight: 5 }
    ];

    // Synced with units.csv — the trimmed roster: ambulances plus the handful of
    // named units. The 23xx/27xx special-event blocks are no longer carried.
    const fullUnitIds = [
        "2040","2041","2042","2043","2044","2045","2046",
        "2095","2096","2097","2098","2099",
        "2100","2101","2102","2103","2104","2105","2106","2107","2108","2109",
        "2110","2111","2112","2113","2114","2115","2116","2117","2118","2119",
        "2120","2121","2122","2123","2124","2125","2126",
        "2130","2133","2134","2135","2136","2137","2138","2139","2150",
        "2200","2201","2202","2203","2205","2208",
        "2520","2521","2522","2523"
    ];
    // Weight 1 against the ambulances' 10 — these turn up, but rarely.
    const namedUnits = ["MRHT","FIT","CARE1","CARE2","CARE3","CARE4","CARE5","CARE6","2B01"];
    DATA_UNITS_FULL = [
        ...fullUnitIds.map(id => ({ id, weight: 10 })),
        ...namedUnits.map(id => ({ id, weight: 1 }))
    ];

    // Synced with bases.csv — includes custom weights
    DATA_LOCATIONS_FULL = [
        { c: "Niagara Falls", m: "72100", weight: 10 },
        { c: "Ontario St", m: "72101", weight: 10 },
        { c: "Linwell", m: "72102", weight: 10 },
        { c: "Thorold", m: "72103", weight: 10 },
        { c: "NOTL", m: "72104", weight: 10 },
        { c: "Grimsby", m: "72105", weight: 10 },
        { c: "Port Colborne", m: "72107", weight: 10 },
        { c: "King St", m: "72108", weight: 10 },
        { c: "Smithville", m: "72109", weight: 10 },
        { c: "Vineland", m: "72110", weight: 8 },
        { c: "Pelham", m: "72111", weight: 10 },
        { c: "Ridgeway", m: "72113", weight: 8 },
        { c: "Glendale", m: "72115", weight: 10 },
        { c: "St Paul", m: "72116", weight: 8 },
        { c: "Fort Erie", m: "72117", weight: 10 },
        { c: "Merittville", m: "72118", weight: 8 },
        { c: "HQ", m: "72120", weight: 5 },
        { c: "Fitch St", m: "72121", weight: 3 },
        { c: "Westwood", m: "72122", weight: 5 },
        { c: "Fleet", m: "72123", weight: 5 },
        { c: "Fallsview", m: "72124", weight: 2 },
        { c: "Prince Charles", m: "72125", weight: 10 }
    ];

    DATA_LOCATIONS_SAMPLE = DATA_LOCATIONS_FULL.slice(0, 5);

    // Synced with shorthand.csv — satellite banner bonuses: code, banner, Weight,
    // Hint. Flat-rated for points (that file has no Points column, so the parser
    // hands everything SATELLITE.defaultPoints). Only the SSC rows are copied here,
    // the same rows the parser loads; regenerate this list after editing the CSV.
    const shorthandRows = [
        ["PDN",   "Police have been notified", 10, "[Police] have been [n]otified"],
        ["PDE",   "Police are enroute", 10, "[Police] are [e]nroute"],
        ["PDNE",  "Police are not yet enroute", 10, "[Police] are [n]ot yet [e]nroute"],
        ["PDO",   "Police on scene", 10, "[Police] [o]n scene"],
        ["PDC",   "Police have cancelled the call", 10, "[Police] have [c]ancelled the call"],
        ["FDN",   "Fire Department Notified", 10, "[F]ire [D]epartment [N]otified"],
        ["HCA",   "Hot / Cold Weather Advisory - Call Upgraded", 10, "[H]ot / [C]old Weather [A]dvisory - Call Upgraded"],
        ["ERP",   "Emergency Room Patch", 10, "[E]mergency [R]oom [P]atch"],
        ["ERN",   "Emergency Room Notified", 10, "[E]mergency [R]oom [N]otified"],
        ["EVENT", "SpecialEvent923", 10, "Special[Event]923"],
        ["UCWA",  "Use Caution When Approaching", 10, "[U]se [C]aution [W]hen [A]pproaching"],
        ["DELAY", "Crew Delayed, completing admin duty", 10, "Crew [Delay]ed, completing admin duty"],
        ["3PTY",  "Call received from 3rd/4th party (PD/FD) caller", 10, "Call received from [3]rd/4th [party] (PD/FD) caller"],
        ["ACK",   "Shift Log Acknowledged", 10, "Shift Log [Ack]nowledged"],
        ["BHP",   "Base Hospital Patch", 10, "[B]ase [H]ospital [P]atch"],
        ["CCC",   "Call Cancelled by Caller", 10, "[C]all [C]ancelled by [C]aller"],
        ["DD",    "Double Dispatch", 10, "[D]ouble [D]ispatch"],
        ["ED",    "Emergency Disconnect", 10, "[E]mergency [D]isconnect"],
        ["GIS",   "Address Information for GIS", 10, "Address Information for [GIS]"],
        ["HOLD",  "Alert Status - Call being held due to vehicle count", 10, "Alert Status - Call being [held] {(HOLD)} due to vehicle count"],
        ["ORNGE", "Air Ambulance Notified", 10, "Air Ambulance Notified {aka ORNGE notified}"],
        ["PS",    "Paramedic Supervisor Notified", 10, "[P]aramedic [S]upervisor Notified"],
        ["PSR",   "Paramedic Supervisor responding to call", 10, "[P]aramedic [S]upervisor [r]esponding to call"],
        ["RC",    "Road Closure", 10, "[R]oad [C]losure"],
        ["RHP",   "Call from Registered Health Professional (Dr's or NH)", 10, "Call from [R]egistered [H]ealth [P]rofessional (Dr's or NH)"],
        ["UD",    "Urgent Disconnect", 10, "[U]rgent [D]isconnect"],
        ["RNE",   "Patient treated & referred - Non-emergent", 10, "Patient treated & [r]eferred - [N]on-[e]mergent"],
        ["DNE",   "Patient treated & discharged - Non-emergent", 10, "Patient treated & [d]ischarged - [N]on-[e]mergent"],
        ["LAM0",  "Los Angeles Motor Scale - 0", 3, "[L]os [A]ngeles [M]otor Scale - [0]"],
        ["LAM1",  "Los Angeles Motor Scale - 1", 4, "[L]os [A]ngeles [M]otor Scale - [1]"],
        ["LAM2",  "Los Angeles Motor Scale - 2", 5, "[L]os [A]ngeles [M]otor Scale - [2]"],
        ["LAM3",  "Los Angeles Motor Scale - 3", 6, "[L]os [A]ngeles [M]otor Scale - [3]"],
        ["LAM4",  "Los Angeles Motor Scale - 4", 10, "[L]os [A]ngeles [M]otor Scale - [4]"],
        ["LAM5",  "Los Angeles Motor Scale - 5", 10, "[L]os [A]ngeles [M]otor Scale - [5]"]
    ];
    DATA_SHORTHAND = shorthandRows.map(([code, banner, weight, hint]) => ({
        banner,
        code: '/' + code,
        weight,
        points: SATELLITE.defaultPoints,
        hint: parseShorthandHint(hint, banner, '/' + code)
    }));

    // --- BASE_LOOKUP: Challenge Name → Command Code ---
    Object.keys(BASE_LOOKUP).forEach(k => delete BASE_LOOKUP[k]);
    DATA_LOCATIONS_FULL.forEach(loc => { BASE_LOOKUP[loc.c] = loc.m; });

    // Rebuild TIERS from fallback progression data (synced with progression.csv)
    Object.keys(TIERS).forEach(k => delete TIERS[k]);
    Object.assign(TIERS, {
        trainee:        { label: "TRAINEE",          difficulty: "NOVICE", order: 0, fallMin: 30, fallMax: 34, spawnMin: 12500, spawnMax: 14500, maxTargets: 4, satelliteMult: 0.7, baseHit: 100, impactPenalty: -50, asteroidRadius: 20, projectileSpeed: 800 },
        mentoring:      { label: "MENTORING",        difficulty: "BEGINNER", order: 1, fallMin: 26, fallMax: 30, spawnMin: 9800, spawnMax: 11200, maxTargets: 4, satelliteMult: 0.8, baseHit: 125, impactPenalty: -60, asteroidRadius: 19, projectileSpeed: 850 },
        signedoff:      { label: "SIGNED OFF",       difficulty: "APPRENTICE", order: 2, fallMin: 22, fallMax: 26, spawnMin: 7800, spawnMax: 8800, maxTargets: 5, satelliteMult: 0.9, baseHit: 200, impactPenalty: -100, asteroidRadius: 18, projectileSpeed: 900 },
        outofprobation: { label: "OUT OF PROBATION", difficulty: "COMPETENT", order: 3, fallMin: 19, fallMax: 22, spawnMin: 6200, spawnMax: 7000, maxTargets: 5, satelliteMult: 1.0, baseHit: 300, impactPenalty: -150, asteroidRadius: 17, projectileSpeed: 1000 },
        "2yearsin":     { label: "2 YEARS IN",       difficulty: "PROFICIENT", order: 4, fallMin: 16, fallMax: 18.5, spawnMin: 4900, spawnMax: 5600, maxTargets: 6, satelliteMult: 1.15, baseHit: 450, impactPenalty: -225, asteroidRadius: 16, projectileSpeed: 1100 },
        fulltime:       { label: "FULL TIME",        difficulty: "ADVANCED", order: 5, fallMin: 13.5, fallMax: 15.5, spawnMin: 3900, spawnMax: 4500, maxTargets: 6, satelliteMult: 1.3, baseHit: 600, impactPenalty: -300, asteroidRadius: 15, projectileSpeed: 1200 },
        veteran:        { label: "VETERAN",          difficulty: "ELITE", order: 6, fallMin: 11.5, fallMax: 13, spawnMin: 3100, spawnMax: 3600, maxTargets: 7, satelliteMult: 1.45, baseHit: 850, impactPenalty: -500, asteroidRadius: 14, projectileSpeed: 1300 },
        oas:            { label: "O.A.S",            difficulty: "EXPERT", order: 7, fallMin: 9.5, fallMax: 11, spawnMin: 2500, spawnMax: 2900, maxTargets: 7, satelliteMult: 1.6, baseHit: 1200, impactPenalty: -600, asteroidRadius: 13, projectileSpeed: 1400 }
    });
}

// ============================================
// LIVE DATASET RELOAD (called from Holodeck)
// ============================================

async function reloadAllCSVs() {
    const statusEl = document.getElementById('dataset-status');
    const btn = document.getElementById('update-datasets-btn');

    if (statusEl) { statusEl.textContent = 'LOADING...'; statusEl.className = 'dataset-status loading'; }
    if (btn) btn.disabled = true;

    // Try fetch first (works when served via HTTP). Fall back to file picker (for file:// protocol).
    let results;
    try {
        const base = 'datasets/';
        const files = ['bases.csv', 'commands.csv', 'units.csv', 'progression.csv', 'scoring.csv'];
        results = await Promise.all(files.map(f =>
            fetch(base + f, { cache: 'no-store' }).then(r => {
                if (!r.ok) throw new Error(`${f}: ${r.status}`);
                return r.text();
            })
        ));
        results.push(await fetchOptional(base + 'shorthand.csv', { cache: 'no-store' }));
    } catch (fetchErr) {
        // Fetch failed (likely file:// protocol) — use file picker
        console.warn('[UPDATE DATASETS] Fetch failed, opening file picker...', fetchErr.message);
        if (statusEl) { statusEl.textContent = 'SELECT YOUR CSV FILES...'; statusEl.className = 'dataset-status loading'; }
        try {
            results = await pickCSVFiles();
        } catch (pickErr) {
            console.error('[UPDATE DATASETS] File picker failed:', pickErr);
            if (statusEl) { statusEl.textContent = '✗ ' + pickErr.message; statusEl.className = 'dataset-status error'; }
            if (btn) btn.disabled = false;
            return;
        }
    }

    try {
        applyCSVData(results);
    } catch (e) {
        console.error('[UPDATE DATASETS] Parse error:', e);
        if (statusEl) { statusEl.textContent = '✗ Parse error: ' + e.message; statusEl.className = 'dataset-status error'; }
    } finally {
        if (btn) btn.disabled = false;
    }
}

// File picker fallback — opens a multi-file dialog for the 5 CSVs
function pickCSVFiles() {
    return new Promise((resolve, reject) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = '.csv';

        input.addEventListener('change', () => {
            const fileMap = {};
            for (const file of input.files) {
                const name = file.name.toLowerCase();
                // 'shorthand' is tested before 'command' so a file named
                // e.g. shorthand_commands.csv can't be mistaken for commands.csv
                if (name.includes('shorthand'))    fileMap.shorthand = file;
                else if (name.includes('bases'))   fileMap.bases = file;
                else if (name.includes('command')) fileMap.commands = file;
                else if (name.includes('unit'))    fileMap.units = file;
                else if (name.includes('progress'))fileMap.progression = file;
                else if (name.includes('scor'))    fileMap.scoring = file;
            }

            const required = ['bases', 'commands', 'units', 'progression', 'scoring'];
            const missing = required.filter(k => !fileMap[k]);
            if (missing.length > 0) {
                reject(new Error('Missing: ' + missing.join(', ') + '.csv'));
                return;
            }

            // shorthand.csv is optional — skipping it just disables the satellite bonus
            Promise.all([
                ...required.map(k => fileMap[k].text()),
                fileMap.shorthand ? fileMap.shorthand.text() : Promise.resolve('')
            ]).then(resolve).catch(reject);
        });

        input.addEventListener('cancel', () => {
            reject(new Error('Cancelled'));
        });

        input.click();
    });
}

// Shared parsing logic — takes [basesText, commandsText, unitsText, progressionText, scoringText]
function applyCSVData(results) {
    const statusEl = document.getElementById('dataset-status');
    const [basesText, commandsText, unitsText, progressionText, scoringText, shorthandText] = results;

    // --- Re-parse Units ---
    const unitRows = parseCSV(unitsText);
    const unitHeader = Object.keys(unitRows[0] || {})[0] || 'Units';
    const hasUnitWeight = unitRows.length > 0 && ('Weight' in unitRows[0]);
    DATA_UNITS_FULL = unitRows.map(r => {
        const obj = { id: r[unitHeader] };
        obj.weight = hasUnitWeight ? (parseInt(r['Weight'], 10) || 5) : 5;
        return obj;
    }).filter(u => u.id);

    // --- Re-parse Bases ---
    const basesRows = parseCSV(basesText);
    const hasBaseWeight = basesRows.length > 0 && ('Weight' in basesRows[0]);
    DATA_LOCATIONS_FULL = basesRows.map(r => ({
        c: r['Challenge Base'].replace(/ Base$/, ''),
        m: r['Command Base'],
        weight: hasBaseWeight ? (parseInt(r['Weight'], 10) || 5) : 5
    }));

    // --- BASE_LOOKUP: Challenge Name → Command Code ---
    Object.keys(BASE_LOOKUP).forEach(k => delete BASE_LOOKUP[k]);
    DATA_LOCATIONS_FULL.forEach(loc => { BASE_LOOKUP[loc.c] = loc.m; });

    // --- Re-parse Commands ---
    const cmdRows = parseCSV(commandsText);
    const hasCmdWeight = cmdRows.length > 0 && ('Weight' in cmdRows[0]);
    DATA_ACTIONS = cmdRows.map(r => ({
        c: r['Challenge'],
        m: r['Command'],
        type: r['Type'],
        weight: hasCmdWeight ? (parseInt(r['Weight'], 10) || 5) : 5
    }));

    // --- Re-parse Shorthand (keep the existing set if none was supplied) ---
    const reloadedShorthand = parseShorthandRows(shorthandText);
    if (reloadedShorthand.length > 0) DATA_SHORTHAND = reloadedShorthand;

    // --- Re-compute holodeck samples ---
    DATA_UNITS_SAMPLE = DATA_UNITS_FULL.slice(0, 6);
    DATA_LOCATIONS_SAMPLE = DATA_LOCATIONS_FULL.slice(0, 5);

    // --- Re-parse Progression ---
    buildTiersFromProgression(progressionText);

    // --- Re-parse Scoring ---
    const scoreRows = parseScoringCSV(scoringText);
    scoreRows.forEach(r => {
        const event = (r['Scoring Event'] || '').trim();
        const rawVal = (r['Value / Multiplier'] || '').trim();
        if (!event || event.startsWith('──') || event.startsWith('??')) return;
        if (event.includes('Perfect Shot') && rawVal.endsWith('x')) { const v = parseFloat(rawVal.replace('x', '')); if (!isNaN(v)) SCORING.perfectMult = v; }
        else if (event.includes('Early Intercept') && rawVal.endsWith('x')) { const v = parseFloat(rawVal.replace('x', '')); if (!isNaN(v)) SCORING.earlyMult = v; }
        else if (event.includes('Speed Demon') && rawVal.endsWith('x')) { const v = parseFloat(rawVal.replace('x', '')); if (!isNaN(v)) SCORING.speedDemonMult = v; }
        else if (event.includes('Key Dust') && rawVal.endsWith('x')) { const v = Math.abs(parseFloat(rawVal.replace('x', '').replace('-', ''))); if (!isNaN(v)) SCORING.keyDustMult = v; }
        else if (event.includes('3-4 Backspaces') && rawVal.endsWith('x')) { const v = Math.abs(parseFloat(rawVal.replace('x', '').replace('-', ''))); if (!isNaN(v)) SCORING.signalNoiseMult = v; }
        else if (event.includes('Comms Drift')) { const v = parseInt(rawVal, 10); if (!isNaN(v)) SCORING.commsDriftFlat = v; }
        else if (event.includes('7+ Backspaces') || (event.includes('Static Jam') && !rawVal.endsWith('x'))) { const v = parseInt(rawVal, 10); if (!isNaN(v)) SCORING.staticJamFlat = v; }
        // Leading-number match, not substring — see the note on the same block in
        // the initial loader above: "15x Perfect".includes("5x Perfect") is true.
        else if (/^\d+x Perfect/.test(event)) { const threshold = parseInt(event, 10); const v = parseInt(rawVal, 10); if (!isNaN(v)) { const ms = SCORING.streakMilestones.find(m => m.threshold === threshold); if (ms) ms.bonus = v; } }
        else if (event.includes('Calibration')) { const v = parseInt(rawVal, 10); if (!isNaN(v)) SCORING.calibrationFlat = v; }
        else if (event.includes('Comeback')) { const v = parseInt(rawVal, 10); if (!isNaN(v)) SCORING.comebackFlat = v; }
        else if (event.includes('First Blood')) { const v = parseInt(rawVal, 10); if (!isNaN(v)) SCORING.firstBloodFlat = v; }
        else if (event.includes('Near-Miss')) { const v = parseInt(rawVal, 10); if (!isNaN(v)) SCORING.nearMissFlat = v; }
    });

    // --- Rebuild God Mode menu if open ---
    if (typeof buildGodModeMenu === 'function') buildGodModeMenu();

    // --- Show success ---
    const summary = `LOADED: ${DATA_UNITS_FULL.length} units, ${DATA_LOCATIONS_FULL.length} bases, ${DATA_ACTIONS.length} commands, ${DATA_SHORTHAND.length} shorthand, ${Object.keys(TIERS).length} ranks`;
    console.log('[UPDATE DATASETS] ' + summary);
    if (statusEl) { statusEl.textContent = '✓ ' + summary; statusEl.className = 'dataset-status success'; }
    if (typeof showStatus === 'function') showStatus('DATASETS UPDATED', 'bonus');

    // Clear status after 8 seconds
    setTimeout(() => { if (statusEl) { statusEl.textContent = ''; statusEl.className = 'dataset-status'; } }, 8000);
}

// ============================================
// PROGRESSION → TIERS
// One parser for both loaders (initial load and UPDATE DATASETS), so the two
// can never drift. Every rank's fall time, spawn interval, target cap and
// satellite speed comes straight from progression.csv — no defaults for those
// live in the engine. Ladder order is the CSV's row order (`order`), since
// ranks no longer carry a points threshold to sort by.
// ============================================
function parseMultiplier(v) {
    return parseFloat(String(v || '').replace(/x/i, ''));
}

function buildTiersFromProgression(progressionText) {
    const progRows = parseCSV(progressionText);
    Object.keys(TIERS).forEach(k => delete TIERS[k]);
    progRows.forEach((r, order) => {
        const name = r['Rank / Tier'];
        if (!name) return;
        const key = name.toLowerCase().replace(/[^a-z0-9]/g, '');
        TIERS[key] = {
            label: name.toUpperCase(),
            // Plain-English skill label shown beside the rank on the DIFFICULTY
            // screen (Novice → Expert). Falls back to the rank name if the
            // Difficulty column is missing from progression.csv.
            difficulty: (r['Difficulty'] || name).toUpperCase(),
            order: order,
            fallMin: parseFloat(r['Fall Time (Min sec)']),
            fallMax: parseFloat(r['Fall Time (Max sec)']),
            spawnMin: parseFloat(r['Spawn (Min sec)']) * 1000,
            spawnMax: parseFloat(r['Spawn (Max sec)']) * 1000,
            maxTargets: parseInt(r['Max Targets'], 10),
            satelliteMult: parseMultiplier(r['Satellite Speed']),
            baseHit: parseInt(r['Base Hit (Clear)'], 10) || 100,
            impactPenalty: parseInt(r['Target Impact (Penalty)'], 10) || -50,
            asteroidRadius: parseInt(r['Asteroid Radius'], 10) || CONFIG.asteroidRadius,
            projectileSpeed: parseInt(r['Projectile Speed'], 10) || CONFIG.projectileSpeed
        };
    });
}

// ============================================
// WEIGHTED RANDOM SELECTION
// ============================================

function weightedRandom(items) {
    const totalWeight = items.reduce((sum, item) => sum + (item.weight || 5), 0);
    let roll = Math.random() * totalWeight;
    for (let i = 0; i < items.length; i++) {
        roll -= (items[i].weight || 5);
        if (roll <= 0) return items[i];
    }
    return items[items.length - 1]; // safety fallback
}

// ============================================
// TIERED DIFFICULTY — setTier()
// Applies a rank's target cap, radius and projectile speed. Fall time and
// spawn interval are read from TIERS[state.tier] at each spawn.
// ============================================

function setTier(tierKey) {
    const data = TIERS[tierKey];
    if (!data) {
        console.warn('[setTier] Unknown tier:', tierKey);
        return false;
    }
    state.tier = tierKey;
    state.maxTargets = data.maxTargets;
    CONFIG.asteroidRadius = data.asteroidRadius;
    CONFIG.projectileSpeed = data.projectileSpeed;
    return true;
}

// Rank keys in ladder order (progression.csv row order), Trainee first.
function tierKeysInOrder() {
    return Object.keys(TIERS).sort((a, b) => TIERS[a].order - TIERS[b].order);
}

// The rank `step` places above (+1) or below (-1) `tierKey`, or null at either end.
function tierStep(tierKey, step) {
    const keys = tierKeysInOrder();
    const i = keys.indexOf(tierKey);
    if (i === -1) return null;
    return keys[i + step] || null;
}

// ============================================
// CHALLENGE GENERATION (Non-Recursive)
// ============================================

function getTargetSpecs() {
    let baseUnits = CONFIG.isHolodeck ? DATA_UNITS_SAMPLE : DATA_UNITS_FULL;
    let baseLocs  = CONFIG.isHolodeck ? DATA_LOCATIONS_SAMPLE : DATA_LOCATIONS_FULL;
    let baseActions = DATA_ACTIONS;

    // God Mode filters (holodeck only)
    if (CONFIG.isHolodeck) {
        if (godMode.activeCommands && godMode.activeCommands.size > 0) {
            baseActions = DATA_ACTIONS.filter(a => godMode.activeCommands.has(a.m));
        }
        if (godMode.activeUnits && godMode.activeUnits.size > 0) {
            baseUnits = baseUnits.filter(u => godMode.activeUnits.has(u.id));
        }
        if (godMode.activeBases && godMode.activeBases.size > 0) {
            baseLocs = baseLocs.filter(l => godMode.activeBases.has(l.m));
        }
        // Fallback if user deselected everything
        if (baseActions.length === 0) baseActions = DATA_ACTIONS;
        if (baseUnits.length === 0) baseUnits = CONFIG.isHolodeck ? DATA_UNITS_SAMPLE : DATA_UNITS_FULL;
        if (baseLocs.length === 0) baseLocs = CONFIG.isHolodeck ? DATA_LOCATIONS_SAMPLE : DATA_LOCATIONS_FULL;
    }

    // Trainer DRILL: only the drilled command, every phrasing, every base.
    if (state.drill && state.drill.command) {
        const only = DATA_ACTIONS.filter(a => a.m === state.drill.command);
        if (only.length) baseActions = only;
    }

    const units = baseUnits;
    const locs = baseLocs;

    let action, unit, loc, unitID, key;
    let attempts = 0;

    do {
        action = weightedRandom(baseActions);
        unit = weightedRandom(units);
        loc = weightedRandom(locs);
        unitID = typeof unit === 'string' ? unit : unit.id;
        key = `${action.m}-${unitID}-${loc.m}`;
        attempts++;
    } while (state.usedChallenges.has(key) && attempts < 25);

    if (attempts >= 25 || state.usedChallenges.size >= 400) {
        state.usedChallenges.clear();
    }

    state.usedChallenges.add(key);

    return {
        unitID: unitID,
        challenge: `${action.c} ${loc.c}`,
        command: `${action.m} ${unitID} ${loc.m}`,
        type: action.type,
        // Trainer DRILL summary groups misses by base ("Thorold → 72103")
        baseName: loc.c,
        baseCode: loc.m
    };
}
