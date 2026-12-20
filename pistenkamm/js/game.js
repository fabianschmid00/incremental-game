// Pistenkamm: logic, slope simulation, canvas drawing and UI. One IIFE.
// State S is saved. Derived values G are not saved (see recompute()).
"use strict";
(() => {
  const ID = "pistenkamm";
  const SAVE_KEY = `${ID}:save-v1`;
  const E = makeEconomy({ PISTEN, WERKZEUGE, PERSONAL, LIFTE, UPGRADES });
  const COLS = 9, ROWS = 15, N = COLS * ROWS;
  const MAX_SPRITES_PER_S = 1.4;      // visible skiers per second (more skiers ride as a group)
  const RESCUE_SHARE = 0.3;           // rescue tip = this share of the ticket (× rescueMult, max 1,5)
  const CRASH_Q = 0.15;               // skiers can fall on cells below this quality
  const MAX_AWAY = 30 * 86400;        // time away counts up to 30 days
  const $ = (id) => document.getElementById(id);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const fmt = E.fmt;
  // Tools, staff and lifts with a drawn icon (js/icons.js) show it; everything else shows its emoji.
  const iconHtml = (item) => (ICONS[item.id] ? `<img class="ico" src="${ICONS[item.id]}" alt="">` : item.icon);
  const iconImgs = {};
  function iconImg(item) {
    if (!ICONS[item.id]) return null;
    let im = iconImgs[item.id];
    if (!im) { im = iconImgs[item.id] = new Image(); im.src = ICONS[item.id]; }
    return im.complete && im.naturalWidth ? im : null;
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // ---------- state ----------
  function freshStats() {
    return { groomed: 0, bahnen: 0, skier: 0, crashes: 0, rescues: 0, hindernisse: 0, flocken: 0, kontrollen: 0,
      ereignisse: 0, saisons: 0, longestAway: 0, wischMeter: 0, spielzeit: 0, maxIncome: 0 };
  }
  function freshState() {
    return Object.assign(E.freshEconomyState(), {
      seasonTotal: 0, allTotal: 0, achievements: [], stats: freshStats(),
      lastSave: Date.now(), welcome: false, buyMode: "1", settings: { vibrate: true, funk: true },
    });
  }
  // Fills fields that old saves do not have. Add a default here for every new field.
  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  function mergeSave(o) {
    const f = freshState();
    if (!isObj(o)) return f;
    const oldFormat = !isObj(o.pisten);
    for (const k of Object.keys(f)) if (o[k] === undefined || o[k] === null) o[k] = f[k];
    o.stats = Object.assign(freshStats(), o.stats || {});
    o.settings = Object.assign(f.settings, o.settings || {});
    if (!Array.isArray(o.upgrades)) o.upgrades = [];
    if (!Array.isArray(o.achievements)) o.achievements = [];
    o.piste = clamp(o.piste | 0, 0, PISTEN.length - 1);
    o.maxPiste = clamp(Math.max(o.maxPiste | 0, o.piste), 0, PISTEN.length - 1);
    o.tool = clamp(o.tool | 0, 0, WERKZEUGE.length - 1);
    for (const k of ["money", "seasonTotal", "allTotal", "flakes", "lastSave"]) if (!isFinite(o[k])) o[k] = f[k];
    if (oldFormat) {
      // Saves before version 6: all slopes shared one set of lifts and staff. They go to the current slope.
      // Other opened slopes keep their saved snow (o.grids) and start without lifts and staff.
      o.pisten = {};
      const grids = isObj(o.grids) ? o.grids : {};
      for (let i = 0; i <= o.maxPiste; i++) {
        const id = PISTEN[i].id, st = E.freshSlope();
        if (i === o.piste) {
          if (isObj(o.lifte)) st.lifte = o.lifte;
          if (isObj(o.personal)) st.personal = o.personal;
          if (isFinite(o.rating)) st.rating = o.rating;
          if (Array.isArray(o.grid)) st.q = o.grid;
        } else {
          const g = grids[id];
          if (Array.isArray(g)) st.q = g;
          else if (isObj(g) && Array.isArray(g.q)) { st.q = g.q; if (isFinite(g.t)) st.t = g.t; }
        }
        o.pisten[id] = st;
      }
    }
    for (const k of ["lifte", "personal", "rating", "grid", "grids"]) delete o[k];
    // Every opened slope has a valid entry; no entry for a closed slope.
    const valid = {};
    for (let i = 0; i <= o.maxPiste; i++) {
      const id = PISTEN[i].id, st = isObj(o.pisten[id]) ? o.pisten[id] : E.freshSlope();
      for (const k of ["lifte", "personal"]) if (!isObj(st[k])) st[k] = {};
      st.rating = isFinite(st.rating) ? clamp(st.rating, 1, 5) : 3;
      if (!Array.isArray(st.q) || st.q.length !== N) delete st.q;
      if (!isFinite(st.t)) delete st.t;
      valid[id] = st;
    }
    o.pisten = valid;
    return o;
  }
  let S;
  try { S = mergeSave(JSON.parse(localStorage.getItem(SAVE_KEY))); } catch (e) { S = freshState(); }

  // Every opened slope has its own lifts, staff, rating and snow: S.pisten[id].
  // Snow is quality per cell, -1 (grass) .. 1 (perfect corduroy). `grid` is the snow of the shown slope.
  // The other opened slopes keep their snow in cells[id] and run in the background (stepSlope()).
  const grid = new Float32Array(N);
  const cells = {};
  const curSt = () => S.pisten[PISTEN[S.piste].id];
  const cellsOf = (i) => (i === S.piste ? grid : cells[PISTEN[i].id]);
  const openSlopes = () => PISTEN.slice(0, S.maxPiste + 1).map((p, i) => i);
  function roughCells(c) { for (let i = 0; i < N; i++) c[i] = rand(0.02, 0.28); return c; }
  function roughSlope() { roughCells(grid); }
  function loadCells() {
    for (const k of Object.keys(cells)) delete cells[k];
    for (const i of openSlopes()) {
      const st = S.pisten[PISTEN[i].id];
      const c = i === S.piste ? grid : (cells[PISTEN[i].id] = new Float32Array(N));
      if (st.q) st.q.forEach((v, k) => { c[k] = clamp(v / 100, -1, 1); }); else roughCells(c);
      // Old saves: a slope that was left before the last save ages up to that save first.
      if (isFinite(st.t) && st.t < S.lastSave) E.ageSlope(E.view(S, i), c, Math.min(MAX_AWAY, (S.lastSave - st.t) / 1000));
      delete st.t;
    }
  }
  loadCells();
  const obstacles = new Map();        // cell index -> obstacle
  const seed = Array.from({ length: N }, () => Math.random());

  function save() {
    S.lastSave = Date.now();
    for (const i of openSlopes()) S.pisten[PISTEN[i].id].q = Array.from(cellsOf(i), (v) => Math.round(v * 100));
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ }
  }

  // ---------- derived values ----------
  const boosts = [];                  // { id, name, until, ticket, skier, tool, wear }
  const boostMult = (k) => boosts.reduce((m, b) => m * (b[k] || 1), 1);
  const G = { quality: 0, income: 0, live: 0, bg: 0, slopeInc: {} };
  const meanQ = (c) => { let sum = 0; for (let i = 0; i < c.length; i++) sum += Math.max(0, c[i]); return sum / c.length; };
  // Boosts and events act only on the shown slope. Everything below is for the shown slope,
  // except G.idle (idle income of all slopes) and G.income (live income of all slopes).
  function recompute() {
    const V = E.view(S, S.piste), p = E.piste(V);
    G.V = V;
    G.piste = p;
    G.tool = E.tool(S);
    G.toolPower = E.toolPower(S, boostMult("tool")) / p.haerte;   // quality per cell swiped
    G.radius = E.toolRadius(S);
    G.P = E.helperEff(V);
    G.W = E.wear(V, boostMult("wear"));
    G.T = E.ticket(V, boostMult("ticket"));
    G.R = E.skierRate(V, curSt().rating, boostMult("skier"));
    G.qEq = E.steadyQ(G.P, E.wear(V));
    G.idle = E.totalIdle(S);
    G.quality = meanQ(grid);
    G.live = G.R * G.T * E.payFactor(G.quality);
    G.slopeInc[p.id] = G.live;
    G.income = G.live + G.bg;
    G.bahn = E.bahnBonus(V, G.idle);
    G.groomValue = E.groomValue(V, G.idle);
  }

  // ---------- money ----------
  function gain(n) {
    if (!(n > 0)) return;
    S.money += n; S.seasonTotal += n; S.allTotal += n;
  }
  // Rewards worth at least `sec` seconds of idle income, or `tickets` tickets.
  const reward = (tickets, sec) => Math.max(G.T * tickets, G.idle * sec);

  // ---------- canvas and layout ----------
  const cv = $("slope"), ctx = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1, X0 = 0, SW = 0, CW = 0, CH = 0;
  let trees = [], tiles = null;
  function resize() {
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.round(r.width * DPR); H = Math.round(r.height * DPR);
    cv.width = W; cv.height = H;
    const margin = Math.max(W * 0.08, 18 * DPR);
    X0 = margin; SW = W - 2 * margin; CW = SW / COLS; CH = H / ROWS;
    trees = [];
    for (let side = 0; side < 2; side++) {
      for (let y = -CH * 0.5; y < H + CH; y += CH * 0.55) {
        const x = side ? X0 + SW + rand(0.1, 0.9) * margin : rand(0.1, 0.9) * margin;
        trees.push({ x, y: y + rand(-6, 6) * DPR, s: rand(0.7, 1.1) * Math.min(margin * 0.75, CH * 0.8) });
      }
    }
    trees.sort((a, b) => a.y - b.y);
    tiles = makeTiles();
  }
  // Pre-drawn textures for one cell: bumps (3 kinds), corduroy and grass.
  function makeTiles() {
    const w = Math.ceil(CW), h = Math.ceil(CH);
    const mk = (fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h); return c; };
    // Bump tiles are 1.5x the cell, so bumps overlap the cell borders and the grid does not show.
    const mkBig = (fn) => { const c = document.createElement("canvas"); c.width = Math.ceil(w * 1.5); c.height = Math.ceil(h * 1.5); fn(c.getContext("2d"), c.width, c.height); return c; };
    const bumps = [0, 1, 2].map(() => mkBig((g, w, h) => {
      for (let k = 0; k < 3; k++) {
        const x = rand(0.3, 0.7) * w, y = rand(0.3, 0.7) * h, rx = rand(0.16, 0.24) * w, ry = rx * rand(0.55, 0.75);
        let gr = g.createRadialGradient(x + rx * 0.3, y + ry * 0.4, 0, x + rx * 0.3, y + ry * 0.4, rx * 1.1);
        gr.addColorStop(0, "rgba(60,85,125,.55)"); gr.addColorStop(1, "rgba(60,85,125,0)");
        g.fillStyle = gr; g.beginPath(); g.ellipse(x + rx * 0.3, y + ry * 0.4, rx * 1.1, ry * 1.1, 0, 0, 7); g.fill();
        gr = g.createRadialGradient(x - rx * 0.25, y - ry * 0.3, 0, x - rx * 0.25, y - ry * 0.3, rx);
        gr.addColorStop(0, "rgba(255,255,255,.95)"); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = gr; g.beginPath(); g.ellipse(x - rx * 0.25, y - ry * 0.3, rx, ry, 0, 0, 7); g.fill();
      }
      g.strokeStyle = "rgba(80,100,135,.3)"; g.lineWidth = Math.max(1, w / 70);
      for (let k = 0; k < 2; k++) { g.beginPath(); const x = rand(0.2, 0.8) * w; g.moveTo(x, 0); g.bezierCurveTo(x + rand(-w, w) / 3, h / 3, x + rand(-w, w) / 3, h * 2 / 3, x + rand(-w, w) / 4, h); g.stroke(); }
    }));
    const kord = mk((g, w, h) => {
      const step = Math.max(3, w / 10);
      for (let x = step * 0.3; x < w; x += step) { g.fillStyle = "rgba(135,160,195,.6)"; g.fillRect(x, 0, Math.max(1, step * 0.3), h); g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(x + step * 0.3, 0, Math.max(1, step * 0.2), h); }
    });
    const gras = mk((g, w, h) => {
      g.fillStyle = "#7a8f45"; g.fillRect(0, 0, w, h);
      g.strokeStyle = "#4f6b2a"; g.lineWidth = Math.max(1, w / 40);
      for (let k = 0; k < 18; k++) { const x = rand(0, w), y = rand(0, h); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rand(-3, 3), y - h * 0.12); g.stroke(); }
      g.fillStyle = "rgba(120,90,50,.6)";
      for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(rand(0, w), rand(0, h), w * 0.12, h * 0.07, 0, 0, 7); g.fill(); }
    });
    return { bumps, kord, gras };
  }
  const cellX = (c) => X0 + c * CW, cellY = (r) => r * CH;
  // Canvas pixel -> cell coordinates (float).
  function toCell(px, py) { return { x: (px - X0) / CW, y: py / CH }; }

  // ---------- sprites ----------
  const skiers = [], floats = [], flakesFx = [], workers = [];
  let flake = null;                   // the golden snowflake, when one is falling
  let spawnAcc = 0;
  function spawnSkier() {
    const rate = Math.min(MAX_SPRITES_PER_S, G.R);
    const n = G.R / Math.max(rate, 1e-9);
    const board = Math.random() < 0.25;
    skiers.push({
      x: rand(1, COLS - 1), y: -0.4, x0: rand(1.2, COLS - 1.2), amp: rand(0.6, 2.2), freq: rand(0.6, 1.4), ph: rand(0, 6.28),
      vy: board ? rand(1.6, 2.4) : rand(2.2, 3.4), t: 0, n, icon: board ? "🏂" : "⛷️", lastCell: -1, qSum: 0, qCount: 0, crashed: 0, dir: 1,
      wearPerPass: G.W / (Math.max(rate, 0.05) * ROWS),
    });
  }
  function crash(s) {
    s.crashed = 10; s.icon = "🤕";
    S.stats.crashes++;
    curSt().rating += (1 - curSt().rating) * 0.06;
    if (S.settings.funk && Math.random() < 0.3) toast(`${stars(1)} „${pick(BEWERTUNGEN.sturz)}“<span class="who">– ${esc(pick(BEWERTER))}</span>`, "review bad", true);
  }
  function updateSkiers(dt) {
    for (let i = skiers.length - 1; i >= 0; i--) {
      const s = skiers[i];
      if (s.crashed > 0) {
        s.crashed -= dt;
        if (s.crashed <= 0) { skiers.splice(i, 1); if (Math.random() < 0.35) toast("🚁 Bergwacht: „Gestürzten abgeholt. Er hat nach dem Weg zur Hütte gefragt.“", "funk"); }
        continue;
      }
      s.t += dt;
      s.y += s.vy * dt;
      const nx = clamp(s.x0 + s.amp * Math.sin(s.t * s.freq * 2 + s.ph), 0.2, COLS - 0.2);
      s.dir = nx >= s.x ? 1 : -1;
      s.x = nx;
      if (s.y >= ROWS) {
        const q = s.qCount ? s.qSum / s.qCount : 0;
        const pay = s.n * G.T * E.payFactor(q);
        gain(pay);
        S.stats.skier += s.n;
        curSt().rating += (1 + 4 * q - curSt().rating) * 0.06;
        if (Math.random() < 0.5) addFloat(cellX(s.x), H - CH * 0.6, `+${fmt(pay)} €`, "#1d6b3d", 0.9);
        skiers.splice(i, 1);
        continue;
      }
      if (s.y < 0) continue;
      const c = Math.floor(s.x), r = Math.floor(s.y), idx = r * COLS + c;
      if (idx !== s.lastCell) {
        s.lastCell = idx;
        const q = grid[idx];
        s.qSum += Math.max(0, q); s.qCount++;
        // Wear: rough snow cannot get much rougher.
        grid[idx] -= s.wearPerPass * Math.max(0.05, q);
        if (grid[idx] < -1) grid[idx] = -1;
        const ob = obstacles.get(idx);
        if (ob && Math.random() < 0.5) { crash(s); continue; }
        if (q < CRASH_Q && Math.random() < 0.12 * (CRASH_Q - q) / CRASH_Q + (q < 0 ? 0.08 : 0)) crash(s);
      }
    }
  }
  function updateWorkers(dt) {
    // Staff sprites are only for show: the staff grooms the whole slope evenly (see simulate()).
    const owned = PERSONAL.filter((p) => (curSt().personal[p.id] || 0) > 0).slice(-5);
    while (workers.length > owned.length) workers.pop();
    owned.forEach((p, i) => {
      let w = workers[i];
      if (!w) { w = workers[i] = { x: rand(0, COLS), y: rand(0, ROWS), dx: Math.random() < 0.5 ? 1 : -1, row: 0 }; }
      w.item = p;
      w.x += w.dx * dt * 1.6;
      if (w.x > COLS - 0.4 || w.x < 0.4) { w.dx *= -1; w.x = clamp(w.x, 0.4, COLS - 0.4); w.y = (w.y + 1.3) % ROWS; }
    });
  }
  function addFloat(x, y, text, color = "#14213d", size = 1, life = 1.3) {
    if (floats.length > 40) floats.shift();
    floats.push({ x, y, text, color, size, t: 0, life });
  }

  // ---------- simulation ----------
  function simulate(dt) {
    // Staff: dq/dt = P (1 - q) per cell. Together with wear Wq this gives the steady quality P / (P + W).
    // Skier sprites take away W * q per second in total (see spawnSkier), so the slope settles at P / (P + W).
    // Exact step (not g * dt), so very strong staff on an easy slope cannot overshoot past q = 1.
    const k = 1 - Math.exp(-(G.P / N) * dt);
    for (let i = 0; i < N; i++) if (!obstacles.has(i)) grid[i] += (1 - grid[i]) * k;
    spawnAcc += Math.min(MAX_SPRITES_PER_S, G.R) * dt;
    while (spawnAcc >= 1) { spawnAcc -= 1; if (skiers.length < 40) spawnSkier(); }
    updateSkiers(dt);
    updateWorkers(dt);
    curSt().rating = clamp(curSt().rating, 1, 5);
  }

  // A slope that is not shown: staff and skiers change its snow exactly as on the shown slope (E.ageSlope),
  // and its skiers pay by the mean quality. Returns income and skiers per second over the step.
  function stepSlope(i, sec) {
    const st = S.pisten[PISTEN[i].id], c = cellsOf(i), V = E.view(S, i);
    const q0 = meanQ(c);
    E.ageSlope(V, c, sec);
    const q = (q0 + meanQ(c)) / 2;
    st.rating = clamp(st.rating + (1 + 4 * q - st.rating) * (1 - Math.exp(-sec / 300)), 1, 5);
    V.rating = st.rating;
    const rate = E.skierRate(V, st.rating);
    return { inc: rate * E.ticket(V) * E.payFactor(q), rate };
  }
  let bgAcc = 0;
  function stepBackground(dt) {
    bgAcc += dt;
    if (bgAcc < 1) return;
    let bg = 0;
    for (const i of openSlopes()) {
      if (i === S.piste) continue;
      const r = stepSlope(i, bgAcc);
      gain(r.inc * bgAcc);
      S.stats.skier += r.rate * bgAcc;
      G.slopeInc[PISTEN[i].id] = r.inc;
      bg += r.inc;
    }
    G.bg = bg;
    bgAcc = 0;
  }

  // Time away: no sprites, just the steady state of the economy.
  function catchUp(sec, show) {
    sec = Math.min(sec, MAX_AWAY);
    if (!(sec > 1)) return;
    S.stats.longestAway = Math.max(S.stats.longestAway, sec);
    const q = E.quality(E.view(S, S.piste));
    // All opened slopes run, the shown one too. Steps grow with time, because the snow changes most at the start.
    let t = 0, earned = 0, skierCount = 0;
    while (t < sec) {
      const dt = Math.min(sec - t, Math.max(1, t * 0.05));
      for (const i of openSlopes()) { const r = stepSlope(i, dt); earned += r.inc * dt; skierCount += r.rate * dt; }
      t += dt;
    }
    for (let i = 0; i < N; i++) grid[i] = clamp(grid[i], -1, 1);
    gain(earned);
    S.stats.skier += skierCount;
    recompute();
    if (show && sec > 60) {
      const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
      const away = h ? `${h} Std. ${m} Min.` : `${m} Min.`;
      const stupid = Math.max(1, Math.round(skierCount * 0.003));
      modal("⛷️ Willkommen zurück!", `<p>Du warst ${away} weg. In der Zeit sind <b>${fmt(skierCount)}</b> Leute ${S.maxPiste ? "deine Pisten" : "deine Piste"} runtergefahren. ${fmt(stupid)} davon absichtlich rückwärts.</p>
        <p class="big-number">+${fmt(earned)} €</p>
        <p class="muted small">${esc(G.piste.name)} ohne dich: ${Math.round(q * 100)} %. ${q < 0.5 ? "Das Personal braucht Verstärkung. Oder einen Kamm." : q < 0.85 ? "Geht so. Wische mal drüber." : "Sauber. Das Personal hat dich nicht vermisst."}</p>`,
      [{ text: "Weiter präparieren", primary: true }]);
    }
  }

  // ---------- grooming input ----------
  let stroke = null, lastBahn = 0, payAcc = 0, payTimer = 0, soundTimer = 0, stuckMsg = 0;
  function brush(cx, cy, amount) {
    const r = G.radius;
    let got = 0;
    const c0 = Math.floor(cx - r), c1 = Math.floor(cx + r), r0 = Math.floor(cy - r), r1 = Math.floor(cy + r);
    for (let rr = Math.max(0, r0); rr <= Math.min(ROWS - 1, r1); rr++) {
      for (let cc = Math.max(0, c0); cc <= Math.min(COLS - 1, c1); cc++) {
        const dx = clamp(cx, cc, cc + 1) - cx, dy = clamp(cy, rr, rr + 1) - cy;
        if (dx * dx + dy * dy > r * r) continue;
        const i = rr * COLS + cc;
        stroke.rows.add(rr);
        if (obstacles.has(i)) {
          if (performance.now() - stuckMsg > 2500) { stuckMsg = performance.now(); addFloat(cellX(cc + 0.5), cellY(rr), `Hängt fest! Tipp auf ${obstacles.get(i).icon}`, "#a4161a", 0.9); }
          continue;
        }
        const before = grid[i];
        if (before >= 1) continue;
        grid[i] = Math.min(1, before + amount * (before < 0 ? 0.5 : 1));
        got += grid[i] - before;
      }
    }
    return got;
  }
  function pointerPos(e) {
    const r = cv.getBoundingClientRect();
    return { px: (e.clientX - r.left) * DPR, py: (e.clientY - r.top) * DPR };
  }
  cv.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* old browser */ }
    const p = pointerPos(e);
    stroke = { id: e.pointerId, px: p.px, py: p.py, sx: p.px, sy: p.py, t0: performance.now(), moved: 0, rows: new Set(), dq: 0, bahn: false };
    const c = toCell(p.px, p.py);
    stroke.dq += brush(c.x, c.y, G.toolPower * 0.3);
  });
  cv.addEventListener("pointermove", (e) => {
    if (!stroke || e.pointerId !== stroke.id) return;
    const p = pointerPos(e);
    const a = toCell(stroke.px, stroke.py), b = toCell(p.px, p.py);
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    stroke.moved += Math.hypot(p.px - stroke.px, p.py - stroke.py);
    const steps = Math.max(1, Math.ceil(dist / 0.25));
    const per = G.toolPower * (dist / steps);    // tool power is per cell swiped
    let got = 0;
    for (let k = 1; k <= steps; k++) got += brush(a.x + (b.x - a.x) * k / steps, a.y + (b.y - a.y) * k / steps, per);
    stroke.px = p.px; stroke.py = p.py;
    stroke.dq += got;
    S.stats.groomed += got;
    S.stats.wischMeter += dist * 10;           // one cell = 10 m
    const pay = got * G.groomValue;
    gain(pay); payAcc += pay;
    soundTimer += dist;
    if (soundTimer > 4 && got > 0) { soundTimer = 0; addFloat(p.px, p.py - CH * 0.5, pick(G.tool.laut), "#33507f", 0.85, 0.9); }
    if (!stroke.bahn && stroke.rows.size >= ROWS - 1 && stroke.dq >= E.BAHN_MIN && performance.now() - lastBahn > E.BAHN_COOLDOWN * 1000) {
      stroke.bahn = true; lastBahn = performance.now();
      const bonus = G.bahn;
      gain(bonus);
      S.stats.bahnen++;
      addFloat(p.px, p.py - CH, `Ganze Bahn! +${fmt(bonus)} €`, "#b5179e", 1.25, 1.6);
      buzz(25);
    }
  });
  function endStroke(e) {
    if (!stroke || e.pointerId !== stroke.id) return;
    const tap = stroke.moved < 12 * DPR && performance.now() - stroke.t0 < 450;
    if (tap) handleTap(stroke.sx, stroke.sy);
    if (G.tool.id === "kamm" && stroke.moved > 200 * DPR && Math.random() < 0.06) toast(`🪮 ${pick(KAMM_SPRUECHE)}`, "funk");
    stroke = null;
  }
  cv.addEventListener("pointerup", endStroke);
  cv.addEventListener("pointercancel", endStroke);

  function handleTap(px, py) {
    const c = toCell(px, py);
    // Golden snowflake first: it is rare.
    if (flake && Math.hypot(c.x - flake.x, (c.y - flake.y) * CH / CW) < 1.1) { catchFlake(); return; }
    for (let i = 0; i < skiers.length; i++) {
      const s = skiers[i];
      if (s.crashed > 0 && Math.hypot(c.x - s.x, (c.y - s.y) * CH / CW) < 1) { rescue(i); return; }
    }
    const idx = Math.floor(c.y) * COLS + Math.floor(c.x);
    let best = null, bd = 1.2;
    for (const [i, ob] of obstacles) {
      const d = Math.hypot(c.x - (i % COLS + 0.5), (c.y - (Math.floor(i / COLS) + 0.5)) * CH / CW);
      if (d < bd) { bd = d; best = i; }
    }
    if (best !== null) removeObstacle(best);
    else if (idx >= 0 && idx < N && G.tool.id === "kamm" && Math.random() < 0.08) addFloat(px, py, "*tipp*", "#33507f", 0.8);
  }
  function rescue(i) {
    const s = skiers[i];
    // A tip is a part of the ticket these skiers did not pay. It must stay below what a good run pays,
    // or a bumpy slope full of falls would earn more than a groomed one.
    const tip = RESCUE_SHARE * s.n * G.T * E.mult(S, "rescueMult");
    gain(tip);
    S.stats.rescues++;
    skiers.splice(i, 1);
    addFloat(cellX(s.x), cellY(s.y), `Gerettet! +${fmt(tip)} €`, "#1d6b3d", 1.1, 1.6);
    toast(`🤕 ${esc(pick(RETTUNG))}`, "funk");
    buzz(15);
  }

  // ---------- obstacles, flakes, events ----------
  let tObstacle = rand(25, 45), tFlake = rand(90, 150), tEvent = rand(170, 260), tFunk = rand(40, 80), tReview = rand(30, 60);
  let event = null;                   // { id, until, dur, ... }
  function spawnObstacle() {
    if (obstacles.size >= 3) return;
    for (let k = 0; k < 10; k++) {
      const i = (Math.random() * N) | 0;
      if (i < COLS * 2 || obstacles.has(i)) continue;
      obstacles.set(i, pick(HINDERNISSE));
      return;
    }
  }
  function removeObstacle(i) {
    const ob = obstacles.get(i);
    obstacles.delete(i);
    const r = reward(ob.reward, ob.reward * 1.5);
    gain(r);
    S.stats.hindernisse++;
    addFloat(cellX(i % COLS + 0.5), cellY(Math.floor(i / COLS)), `+${fmt(r)} €`, "#1d6b3d", 1.1);
    toast(`${ob.icon} <b>${esc(ob.name)}</b>: ${esc(pick(ob.text))}`, "funk", true);
    buzz(10);
  }
  function spawnFlake() { flake = { x: rand(1.5, COLS - 1.5), y: -0.5, t: 0, x0: 0 }; flake.x0 = flake.x; }
  function catchFlake() {
    flake = null;
    S.stats.flocken++;
    const b = pick(FLOCKEN_BONI);
    if (b.id === "geld") {
      const r = reward(300, 600);
      gain(r);
      addFloat(W / 2, H / 2, `+${fmt(r)} €`, "#b07d00", 1.5, 2);
    } else {
      const fx = { pulver: { ticket: 4 }, turbo: { tool: 10 }, ansturm: { skier: 5 } }[b.id];
      addBoost(Object.assign({ id: b.id, name: b.name, dur: b.dauer }, fx));
    }
    toast(`✨ <b>${esc(b.name)}</b> ${esc(b.text)}`, "trophy", true);
    buzz(40);
  }
  function addBoost(b) {
    const old = boosts.findIndex((x) => x.id === b.id);
    if (old >= 0) boosts.splice(old, 1);
    b.until = performance.now() + b.dur * 1000;
    boosts.push(b);
    recompute();
  }
  function startEvent() {
    const ids = ["neuschnee", "foehn", "bus", "kontrolle"].filter((id) => id !== "kontrolle" || G.quality < 0.8);
    const id = pick(ids);
    const ev = EREIGNISSE[id];
    S.stats.ereignisse++;
    toast(`<b>${ev.name}</b> ${esc(ev.text)}`, "review", true);
    if (id === "neuschnee") {
      for (let i = 0; i < N; i++) if (grid[i] > 0) grid[i] *= 0.35;
      for (let k = 0; k < 120; k++) flakesFx.push(newSnowflake(true));
      addBoost({ id: "neuschnee", name: "❄️ Frischer Schnee: Tickets ×2", dur: 90, ticket: 2 });
      event = { id, name: ev.name, dur: 90, until: performance.now() + 90000 };
    } else if (id === "foehn") {
      for (let k = 0; k < 16; k++) { const i = (Math.random() * N) | 0; grid[i] = rand(-0.9, -0.4); }
      event = { id, name: ev.name, dur: 20, until: performance.now() + 20000 };
    } else if (id === "bus") {
      addBoost({ id: "bus", name: "🚌 Holländer: Skifahrer ×4", dur: 45, skier: 4, wear: 2 });
      event = { id, name: ev.name, dur: 45, until: performance.now() + 45000 };
    } else {
      event = { id, name: ev.name, dur: 60, until: performance.now() + 60000, kontrolle: true };
    }
    recompute();
  }
  function updateEvent() {
    if (!event) return;
    const left = (event.until - performance.now()) / 1000;
    if (event.kontrolle && G.quality >= 0.85) {
      const r = reward(150, 180);
      gain(r);
      S.stats.kontrollen++;
      toast(`📋 <b>Kontrolle bestanden!</b> Der Prüfer ist beeindruckt und rutscht aus. +${fmt(r)} €`, "trophy", true);
      buzz(40);
      event = null; return;
    }
    if (left <= 0) {
      if (event.kontrolle) {
        curSt().rating = Math.max(1, curSt().rating - 0.4);
        toast("📋 <b>Kontrolle nicht bestanden.</b> Bußgeld: ein Kasten Bier für das Landratsamt. Die Bewertung leidet.", "bad", true);
      }
      event = null;
    }
  }
  function newSnowflake(heavy) {
    return { x: Math.random() * W, y: heavy ? -Math.random() * H : Math.random() * H, v: rand(20, 50) * DPR, r: rand(1, heavy ? 3 : 2.2) * DPR, s: rand(0, 6) };
  }

  // ---------- drawing ----------
  function shade(q) {
    // Snow colour: grey-blue when rough, white when groomed.
    const t = clamp(q, 0, 1);
    const r = Math.round(176 + 76 * t), g = Math.round(190 + 63 * t), b = Math.round(210 + 45 * t);
    return `rgb(${r},${g},${b})`;
  }
  function draw(now) {
    if (!W) return;
    ctx.clearRect(0, 0, W, H);
    // Forest at the sides.
    ctx.fillStyle = "#e7eef6"; ctx.fillRect(0, 0, W, H);
    for (const t of trees) {
      ctx.fillStyle = "#1f5d3a";
      ctx.beginPath(); ctx.moveTo(t.x, t.y - t.s); ctx.lineTo(t.x - t.s * 0.45, t.y + t.s * 0.35); ctx.lineTo(t.x + t.s * 0.45, t.y + t.s * 0.35); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.moveTo(t.x, t.y - t.s); ctx.lineTo(t.x - t.s * 0.18, t.y - t.s * 0.55); ctx.lineTo(t.x + t.s * 0.18, t.y - t.s * 0.55); ctx.fill();
    }
    // Cells in three passes: snow colour, then bumps (they overlap the borders), then corduroy.
    for (let i = 0; i < N; i++) {
      const q = grid[i], x = cellX(i % COLS), y = cellY((i / COLS) | 0);
      ctx.fillStyle = shade(q); ctx.fillRect(x, y, CW + 1, CH + 1);
      if (q < 0) { ctx.globalAlpha = clamp(-q * 1.4, 0, 1); ctx.drawImage(tiles.gras, x, y, CW + 1, CH + 1); ctx.globalAlpha = 1; }
    }
    for (let i = 0; i < N; i++) {
      const q = grid[i];
      if (q >= 0.7 || q < 0) continue;
      ctx.globalAlpha = clamp((0.7 - q) / 0.55, 0, 1);
      ctx.drawImage(tiles.bumps[(seed[i] * 3) | 0], cellX(i % COLS) - CW * 0.25, cellY((i / COLS) | 0) - CH * 0.25, CW * 1.5, CH * 1.5);
    }
    ctx.globalAlpha = 1;
    ctx.save(); ctx.beginPath(); ctx.rect(X0, 0, SW, H); ctx.clip();
    for (let i = 0; i < N; i++) {
      const q = grid[i];
      if (q <= 0.5) continue;
      ctx.globalAlpha = clamp((q - 0.5) / 0.45, 0, 1);
      ctx.drawImage(tiles.kord, cellX(i % COLS), cellY((i / COLS) | 0), CW + 1, CH + 1);
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    // Slope markers in the colour of the slope.
    ctx.fillStyle = G.piste.farbe;
    for (let r = 0; r < ROWS; r += 2) {
      const y = cellY(r + 0.3), h = CH * 0.6, w = Math.max(3 * DPR, CW * 0.07);
      ctx.fillRect(X0 - w * 1.5, y, w, h); ctx.fillRect(X0 + SW + w * 0.5, y, w, h);
    }
    // Obstacles.
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const em = Math.min(CW, CH);
    ctx.font = `${em * 0.62}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    for (const [i, ob] of obstacles) {
      const x = cellX(i % COLS + 0.5), y = cellY(Math.floor(i / COLS) + 0.5);
      ctx.fillStyle = "rgba(255,183,3,.35)";
      ctx.beginPath(); ctx.arc(x, y, em * (0.45 + 0.05 * Math.sin(now / 200)), 0, 7); ctx.fill();
      ctx.fillText(ob.icon, x, y);
    }
    // Staff (for show).
    ctx.font = `${em * 0.55}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    for (const w of workers) {
      ctx.save(); ctx.translate(cellX(w.x), cellY(w.y + 0.5)); if (w.dx > 0) ctx.scale(-1, 1);
      const im = iconImg(w.item), sz = em * 0.8;
      if (im) ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); else ctx.fillText(w.item.icon, 0, 0);
      ctx.restore();
    }
    // Skiers.
    ctx.font = `${em * 0.75}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    for (const s of skiers) {
      const x = cellX(s.x), y = cellY(s.y);
      if (s.crashed > 0) {
        ctx.fillStyle = "rgba(239,91,91,.3)";
        ctx.beginPath(); ctx.arc(x, y, em * (0.5 + 0.08 * Math.sin(now / 150)), 0, 7); ctx.fill();
        ctx.fillText(s.icon, x, y);
        ctx.save(); ctx.font = `${em * 0.35}px sans-serif`; ctx.fillText("💫", x + Math.cos(now / 200) * em * 0.3, y - em * 0.45); ctx.restore();
        continue;
      }
      ctx.save(); ctx.translate(x, y); if (s.dir > 0) ctx.scale(-1, 1); ctx.fillText(s.icon, 0, 0); ctx.restore();
      if (s.n >= 2) {
        ctx.save(); ctx.font = `bold ${em * 0.24}px system-ui, sans-serif`; ctx.fillStyle = "#14213d";
        ctx.fillText(`×${fmt(s.n)}`, x, y + em * 0.42); ctx.restore();
      }
    }
    // Golden snowflake.
    if (flake) {
      const x = cellX(flake.x), y = cellY(flake.y);
      ctx.save();
      ctx.shadowColor = "#ffb703"; ctx.shadowBlur = 20 * DPR;
      ctx.fillStyle = "rgba(255,200,40,.55)";
      ctx.beginPath(); ctx.arc(x, y, em * (0.42 + 0.06 * Math.sin(now / 120)), 0, 7); ctx.fill();
      ctx.restore();
      ctx.save(); ctx.translate(x, y); ctx.rotate(now / 900); ctx.font = `${em * 0.62}px sans-serif`; ctx.fillText("❄️", 0, 0); ctx.restore();
    }
    // Falling snow.
    ctx.fillStyle = "rgba(255,255,255,.9)";
    for (const f of flakesFx) { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); }
    // Tool under the finger.
    if (stroke) {
      const r = G.radius;
      ctx.strokeStyle = "rgba(20,33,61,.55)"; ctx.lineWidth = 2 * DPR;
      ctx.beginPath(); ctx.ellipse(stroke.px, stroke.py, Math.max(r, 0.35) * CW, Math.max(r, 0.35) * CH, 0, 0, 7); ctx.stroke();
      ctx.font = `${em * 0.7}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      const ty = stroke.py - Math.max(CH * 0.9, 40 * DPR), im = iconImg(G.tool), sz = em * 0.95;
      if (im) ctx.drawImage(im, stroke.px - sz / 2, ty - sz / 2, sz, sz); else ctx.fillText(G.tool.icon, stroke.px, ty);
    }
    // Floating texts.
    for (const f of floats) {
      const a = 1 - f.t / f.life;
      ctx.globalAlpha = clamp(a * 1.5, 0, 1);
      ctx.font = `800 ${Math.round(13 * DPR * f.size)}px system-ui, sans-serif`;
      ctx.lineWidth = 3 * DPR; ctx.strokeStyle = "rgba(255,255,255,.85)";
      const y = f.y - f.t * 40 * DPR;
      ctx.strokeText(f.text, f.x, y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, y);
    }
    ctx.globalAlpha = 1;
  }
  function updateFx(dt) {
    for (let i = floats.length - 1; i >= 0; i--) { floats[i].t += dt; if (floats[i].t > floats[i].life) floats.splice(i, 1); }
    while (flakesFx.length < 30) flakesFx.push(newSnowflake(false));
    for (let i = flakesFx.length - 1; i >= 0; i--) {
      const f = flakesFx[i];
      f.y += f.v * dt; f.s += dt; f.x += Math.sin(f.s) * 10 * DPR * dt;
      if (f.y > H + 5) { if (flakesFx.length > 30) flakesFx.splice(i, 1); else { f.y = -5; f.x = Math.random() * W; } }
    }
    if (flake) {
      flake.t += dt; flake.y += dt * 1.1; flake.x = clamp(flake.x0 + Math.sin(flake.t * 1.3) * 1.2, 0.5, COLS - 0.5);
      if (flake.y > ROWS + 0.5) flake = null;
    }
  }

  // ---------- toasts and modal ----------
  const toastQueue = [];
  let toastBusy = 0;
  function toast(html, cls = "", important = false) {
    if (!important && !S.settings.funk) return;
    if (toastQueue.length > 4) toastQueue.shift();
    toastQueue.push({ html, cls });
  }
  // Messages show one at a time in the strip under the slope, so they never cover it.
  const TIPS = [
    "Tipp: Zieh eine ganze Bahn von oben bis unten.", "Tipp: Tipp gestürzte Skifahrer an. Sie geben Trinkgeld.",
    "Tipp: Mehr Lifte = mehr Geld, aber auch mehr Buckel.", "Tipp: Personal präpariert auch, wenn die App zu ist.",
    "Tipp: Fang die goldene Schneeflocke ✨.", "Tipp: Alle offenen Pisten verdienen gleichzeitig. Auch die, die du gerade nicht siehst.", "Tipp: Tipp Müll und Murmeltiere von der Piste.",
  ];
  let tipShown = false;
  function updateToasts(dt) {
    toastBusy -= dt;
    const box = $("toasts");
    if (toastBusy > 0) return;
    if (!toastQueue.length) {
      if (!tipShown) { tipShown = true; box.innerHTML = `<div class="tip">${esc(pick(TIPS))}</div>`; }
      return;
    }
    tipShown = false;
    const t = toastQueue.shift();
    const el = document.createElement("div");
    el.className = "toast " + t.cls;
    el.innerHTML = t.html;
    box.innerHTML = "";
    box.appendChild(el);
    toastBusy = toastQueue.length ? 3.5 : 6;
  }
  function modal(title, html, buttons) {
    $("modal-title").textContent = title;
    $("modal-body").innerHTML = html;
    const box = $("modal-buttons");
    box.innerHTML = "";
    for (const b of buttons) {
      const el = document.createElement("button");
      el.type = "button"; el.className = "btn" + (b.primary ? " primary" : "") + (b.danger ? " danger" : "");
      el.textContent = b.text;
      el.addEventListener("click", () => { $("modal").classList.add("hidden"); if (b.fn) b.fn(); });
      box.appendChild(el);
    }
    $("modal").classList.remove("hidden");
  }
  function buzz(ms) { if (S.settings.vibrate && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* not allowed */ } }
  const stars = (n) => "★".repeat(clamp(Math.round(n), 1, 5)) + "☆".repeat(5 - clamp(Math.round(n), 1, 5));

  function randomTalk() {
    if (!S.settings.funk) return;
    toast(`📻 ${esc(pick(FUNK))}`, "funk");
  }
  function randomReview() {
    if (!S.settings.funk) return;
    const q = G.quality;
    const bucket = q < 0.35 ? "schlecht" : q < 0.7 ? "mittel" : q < 0.9 ? "gut" : "perfekt";
    const n = { schlecht: rand(1, 2.4), mittel: rand(2.5, 3.4), gut: rand(3.6, 4.4), perfekt: 5 }[bucket];
    toast(`${stars(n)} „${esc(pick(BEWERTUNGEN[bucket]))}“<span class="who">– ${esc(pick(BEWERTER))}</span>`, "review");
  }

  // ---------- shop ----------
  let buyMode = S.buyMode || "1";
  function buyCount(base, owned) {
    if (buyMode === "max") return Math.max(1, E.maxAffordable(base, owned, S.money));
    return Number(buyMode);
  }
  // Lifts and staff belong to the shown slope.
  function buyUnit(kind, item) {
    const st = curSt(), owned = st[kind][item.id] || 0;
    const n = buyCount(E.unitBase(G.V, kind, item), owned);
    const cost = kind === "lifte" ? E.liftCost(G.V, item, n) : E.personalCost(G.V, item, n);
    if (S.money < cost) return;
    S.money -= cost;
    st[kind][item.id] = owned + n;
    recompute(); renderShop(); save();
  }
  function buyTool() {
    const next = WERKZEUGE[S.tool + 1];
    if (!next || S.money < next.cost) return;
    S.money -= next.cost; S.tool++;
    recompute(); renderShop(); save();
    toast(`${iconHtml(next)} <b>${esc(next.name)}</b>: ${esc(next.desc)}`, "trophy", true);
  }
  function buyUpgrade(u) {
    if (S.upgrades.includes(u.id) || S.money < u.cost) return;
    S.money -= u.cost; S.upgrades.push(u.id);
    recompute(); renderShop(); save();
  }
  function setPiste(i) {
    if (i === S.piste) return;
    const p = PISTEN[i];
    if (i > S.maxPiste) {
      if (i !== S.maxPiste + 1 || S.money < p.cost) return;
      S.money -= p.cost; S.maxPiste = i;
      S.pisten[p.id] = E.freshSlope();
      cells[p.id] = roughCells(new Float32Array(N));
      toast(`🎉 <b>${esc(p.name)}</b> eröffnet! ${esc(p.desc)} Sie braucht eigene Lifte und eigenes Personal.`, "trophy", true);
    }
    // Every slope runs all the time (stepSlope()), so switching only changes which one you see.
    cells[PISTEN[S.piste].id] = Float32Array.from(grid);
    S.piste = i;
    grid.set(cells[p.id]);
    delete cells[p.id];            // the shown slope lives in `grid`
    obstacles.clear(); skiers.length = 0;
    recompute(); renderShop(); save();
    showPage("piste");
  }

  // Lists are built once; update() only changes text and buttons.
  const rows = { personal: [], lifte: [], upgrades: [], pisten: [] };
  function itemHtml(icon, name, desc) {
    return `<span class="item-icon">${icon}</span><div class="item-main"><div class="item-name">${esc(name)}<span class="count"></span></div>
      <div class="item-desc">${esc(desc)}</div><div class="item-info"></div></div><button class="buy" type="button"></button>`;
  }
  function buildLists() {
    for (const [kind, list] of [["personal", PERSONAL], ["lifte", LIFTE]]) {
      const ul = $(kind); ul.innerHTML = ""; rows[kind] = [];
      for (const item of list) {
        const li = document.createElement("li"); li.className = "item"; li.innerHTML = itemHtml(iconHtml(item), item.name, item.desc);
        li.querySelector(".buy").addEventListener("click", () => buyUnit(kind, item));
        ul.appendChild(li); rows[kind].push({ li, item });
      }
    }
    const ul = $("upgrades"); ul.innerHTML = ""; rows.upgrades = [];
    for (const u of UPGRADES) {
      const li = document.createElement("li"); li.className = "item"; li.innerHTML = itemHtml(u.icon, u.name, u.desc);
      li.querySelector(".buy").addEventListener("click", () => buyUpgrade(u));
      ul.appendChild(li); rows.upgrades.push({ li, item: u });
    }
    const pl = $("pisten"); pl.innerHTML = ""; rows.pisten = [];
    PISTEN.forEach((p, i) => {
      const li = document.createElement("li"); li.className = "item";
      li.innerHTML = itemHtml(`<span style="color:${p.farbe}">⬤</span>`, p.name, p.desc);
      li.querySelector(".buy").addEventListener("click", () => setPiste(i));
      pl.appendChild(li); rows.pisten.push({ li, item: p, i });
    });
  }
  const setText = (el, t) => { if (el.textContent !== t) el.textContent = t; };
  const setHtml = (el, t) => { if (el.innerHTML !== t) el.innerHTML = t; };
  function renderShop() {
    const page = currentPage;
    if (page === "personal" || page === "lifte") {
      const st = curSt();
      for (const { li, item } of rows[page]) {
        const owned = st[page][item.id] || 0;
        const visible = owned > 0 || S.allTotal >= E.unitBase(G.V, page, item) * 0.4 || item === (page === "lifte" ? LIFTE : PERSONAL)[0];
        li.classList.toggle("hidden", !visible);
        if (!visible) continue;
        const n = buyCount(E.unitBase(G.V, page, item), owned);
        const cost = page === "lifte" ? E.liftCost(G.V, item, n) : E.personalCost(G.V, item, n);
        setText(li.querySelector(".count"), owned ? `×${owned}` : "");
        const info = page === "lifte"
          ? `+${fmt(item.cap * E.mult(S, "liftMult"))} Skifahrer/s pro Lift`
          : `+${fmt(item.power * E.mult(S, "helperMult") / G.piste.haerte)} Felder/s Pflege pro Stück (hier)`;
        setText(li.querySelector(".item-info"), info);
        const btn = li.querySelector(".buy");
        setHtml(btn, `${n > 1 ? `×${n} ` : ""}Kaufen<small>${fmt(cost)} €</small>`);
        btn.disabled = S.money < cost;
        li.classList.toggle("can", S.money >= cost);
      }
      const q = G.qEq;
      const html = `<div class="row"><b style="color:${G.piste.farbe}">⬤ ${esc(G.piste.name)}</b><span class="muted small">nur für diese Piste</span></div>
        <div class="row"><span>Pflege durch Personal</span><b>${fmt(G.P)} Felder/s</b></div>
        <div class="row"><span>Abnutzung durch Skifahrer</span><b>${fmt(E.wear(G.V))} Felder/s</b></div>
        <div class="qbar"><div style="width:${Math.round(q * 100)}%"></div></div>
        <div class="row muted small"><span>Qualität ohne dich</span><span>${Math.round(q * 100)} %</span></div>
        <div class="row muted small"><span>Skifahrer</span><span>${fmt(G.R)} pro Sekunde</span></div>`;
      setHtml($("balance-" + page), html);
    }
    if (page === "geraete") {
      const t = G.tool;
      setHtml($("tool-current"), `<b>${iconHtml(t)} ${esc(t.name)}</b> <span class="muted">(dein Werkzeug)</span>
        <p class="muted small">${esc(t.desc)}</p>
        <p class="small">Kraft: ${fmt(G.toolPower * 100)} % pro Feld · Breite: ${fmt(G.radius * 2)} Felder</p>`);
      const next = WERKZEUGE[S.tool + 1];
      const ul = $("tool-next");
      if (!next) setHtml(ul, `<li class="item current"><span class="item-icon">🏁</span><div class="item-main"><div class="item-name">Kein besseres Werkzeug</div><div class="item-desc">Du präparierst aus dem Weltall. Mehr geht nicht. Oder doch: Saisonende.</div></div></li>`);
      else {
        const key = `${next.id}|${S.money >= next.cost}`;
        if (ul.dataset.key !== key) {
          ul.dataset.key = key;
          ul.innerHTML = `<li class="item ${S.money >= next.cost ? "can" : ""}">${itemHtml(iconHtml(next), next.name, next.desc)}</li>`;
          ul.querySelector(".item-info").textContent = `Kraft ×${fmt(next.power / t.power)} · Breite ${fmt((next.radius + E.sum(S, "toolRadius")) * 2)} Felder`;
          const btn = ul.querySelector(".buy");
          btn.innerHTML = `Kaufen<small>${fmt(next.cost)} €</small>`;
          btn.disabled = S.money < next.cost;
          btn.addEventListener("click", buyTool);
        }
      }
      let shown = 0;
      for (const { li, item } of rows.upgrades) {
        const have = S.upgrades.includes(item.id);
        const visible = !have && E.upgradeAvailable(S, item) && S.allTotal >= item.cost * 0.4;
        li.classList.toggle("hidden", !visible);
        if (!visible) continue;
        shown++;
        const btn = li.querySelector(".buy");
        setHtml(btn, `Kaufen<small>${fmt(item.cost)} €</small>`);
        btn.disabled = S.money < item.cost;
        li.classList.toggle("can", S.money >= item.cost);
      }
      $("no-upgrades").classList.toggle("hidden", shown > 0);
    }
    if (page === "gebiet") {
      for (const { li, item, i } of rows.pisten) {
        const btn = li.querySelector(".buy");
        const open = i <= S.maxPiste, next = i === S.maxPiste + 1;
        li.classList.toggle("current", i === S.piste);
        li.classList.toggle("locked", !open && !next);
        li.classList.toggle("can", next && S.money >= item.cost);
        let info = "Erst die Piste davor eröffnen.";
        if (open) {
          const lifts = E.liftUnits(E.view(S, i)), q = meanQ(cellsOf(i));
          info = `Qualität ${Math.round(q * 100)} % · ${fmt(G.slopeInc[item.id] || 0)} €/s · ${lifts} ${lifts === 1 ? "Lift" : "Lifte"}`;
        } else if (next) info = `Ticket ${fmt(item.ticket)} € · Härte ×${fmt(item.haerte)} · Lifte kosten ×${fmt(item.preis)}`;
        setText(li.querySelector(".item-info"), info);
        setText(li.querySelector(".item-name").firstChild, open || next ? item.name : "??? (noch zugeschneit)");
        if (i === S.piste) { setHtml(btn, "Hier bist du"); btn.disabled = true; btn.className = "buy alt"; }
        else if (open) { setHtml(btn, "Wechseln"); btn.disabled = false; btn.className = "buy alt"; }
        else if (next) { setHtml(btn, `Eröffnen<small>${fmt(item.cost)} €</small>`); btn.disabled = S.money < item.cost; btn.className = "buy"; }
        else { setHtml(btn, "Gesperrt"); btn.disabled = true; btn.className = "buy"; }
      }
      const total = E.flakesTotal(S.allTotal), newF = Math.max(0, total - S.flakes);
      setText($("flakes-have"), fmt(S.flakes));
      setText($("flakes-new"), fmt(newF));
      const needNext = Math.pow(total + 1, 2) * E.FLAKE_BASE;
      setText($("flakes-next"), `Nächste Flocke bei ${fmt(needNext)} € insgesamt verdient (jetzt: ${fmt(S.allTotal)} €).`);
      $("season").disabled = newF < 1;
    }
  }
  function updateDots() {
    const canTool = WERKZEUGE[S.tool + 1] && S.money >= WERKZEUGE[S.tool + 1].cost;
    const canUp = UPGRADES.some((u) => !S.upgrades.includes(u.id) && E.upgradeAvailable(S, u) && S.money >= u.cost);
    $("dot-geraete").classList.toggle("hidden", !(canTool || canUp));
    const st = curSt();
    $("dot-personal").classList.toggle("hidden", !PERSONAL.some((p, k) => S.money >= E.personalCost(G.V, p) && (!k || st.personal[p.id] || S.allTotal >= p.baseCost * 0.4)));
    $("dot-lifte").classList.toggle("hidden", !LIFTE.some((l, k) => S.money >= E.liftCost(G.V, l) && (!k || st.lifte[l.id] || S.allTotal >= E.unitBase(G.V, "lifte", l) * 0.4)));
    const np = PISTEN[S.maxPiste + 1];
    const season = S.maxPiste >= 3 && E.flakesTotal(S.allTotal) - S.flakes >= Math.max(1, S.flakes * 0.5);
    $("dot-gebiet").classList.toggle("hidden", !(np && S.money >= np.cost) && !season);
  }

  // ---------- pages ----------
  let currentPage = "piste";
  function showPage(p) {
    currentPage = p;
    document.querySelectorAll(".page").forEach((el) => el.classList.toggle("active", el.id === "page-" + p));
    document.querySelectorAll(".nav").forEach((el) => el.classList.toggle("active", el.dataset.page === p));
    if (p === "piste") requestAnimationFrame(resize);
    if (p === "mehr") { renderAchievements(); renderStats(); }
    renderShop();
  }
  document.querySelectorAll(".nav").forEach((el) => el.addEventListener("click", () => showPage(el.dataset.page)));
  document.querySelectorAll("[data-buy]").forEach((el) => el.addEventListener("click", () => {
    buyMode = S.buyMode = el.dataset.buy;
    document.querySelectorAll("[data-buy]").forEach((b) => b.classList.toggle("active", b.dataset.buy === buyMode));
    renderShop();
  }));
  document.querySelectorAll("[data-buy]").forEach((b) => b.classList.toggle("active", b.dataset.buy === buyMode));
  document.querySelectorAll(".tab").forEach((el) => el.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t === el));
    document.querySelectorAll(".tab-body").forEach((b) => b.classList.toggle("hidden", b.id !== "tab-" + el.dataset.tab));
    renderAchievements(); renderStats();
  }));

  function renderAchievements() {
    $("ach-count").textContent = S.achievements.length;
    $("ach-total").textContent = ACHIEVEMENTS.length;
    $("achievements").innerHTML = ACHIEVEMENTS.map((a) => {
      const ok = S.achievements.includes(a.id);
      return `<li class="${ok ? "" : "no"}"><span class="ic">${ok ? "🏆" : "🔒"}</span><div><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></div></li>`;
    }).join("");
  }
  function renderStats() {
    const st = S.stats;
    const h = Math.floor(st.spielzeit / 3600), m = Math.floor((st.spielzeit % 3600) / 60);
    const list = [
      ["Geld insgesamt verdient", `${fmt(S.allTotal)} €`], ["Geld in dieser Saison", `${fmt(S.seasonTotal)} €`],
      ["Bestes Einkommen", `${fmt(st.maxIncome)} €/s`], ["Skifahrer", fmt(st.skier)], ["Stürze", fmt(st.crashes)],
      ["Gerettet", fmt(st.rescues)], ["Präpariert (Felder)", fmt(st.groomed)], ["Ganze Bahnen", fmt(st.bahnen)],
      ["Gewischt", st.wischMeter >= 1000 ? `${fmt(st.wischMeter / 1000)} km` : `${fmt(st.wischMeter)} m`],
      ["Dinge von der Piste geräumt", fmt(st.hindernisse)], ["Goldene Flocken gefangen", fmt(st.flocken)],
      ["Ereignisse", fmt(st.ereignisse)], ["Kontrollen bestanden", fmt(st.kontrollen)], ["Saisons beendet", fmt(st.saisons)],
      ["Längste Abwesenheit", `${fmt(st.longestAway / 3600)} Std.`], ["Aktive Spielzeit", `${h} Std. ${m} Min.`],
    ];
    $("stats").innerHTML = list.map(([k, v]) => `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join("");
  }
  function checkAchievements() {
    // Achievements count lifts and staff of all slopes together.
    G.lifte = {}; G.personal = {};
    for (const st of Object.values(S.pisten)) {
      for (const k of ["lifte", "personal"]) for (const [id, n] of Object.entries(st[k])) G[k][id] = (G[k][id] || 0) + n;
    }
    G.rating = curSt().rating;
    for (const a of ACHIEVEMENTS) {
      if (S.achievements.includes(a.id)) continue;
      let ok = false;
      try { ok = a.check(S, G); } catch (e) { ok = false; }
      if (ok) { S.achievements.push(a.id); toast(`🏆 <b>Trophäe: ${esc(a.name)}</b><span class="who">${esc(a.desc)}</span>`, "trophy", true); }
    }
  }

  // ---------- season end (prestige) ----------
  $("season").addEventListener("click", () => {
    const newF = E.flakesTotal(S.allTotal) - S.flakes;
    if (newF < 1) return;
    modal("🏁 Saison beenden?", `<p>${esc(pick(SAISON_SPRUECHE))}</p><p>Du bekommst <b>${fmt(newF)}</b> goldene Schneeflocken (+${fmt(newF * 10)} % Ticketpreis, für immer).</p>
      <p class="muted small">Geld, Pisten, Werkzeug, Personal, Lifte und Verbesserungen gehen weg. Du fängst wieder mit dem Kamm an. Opa wäre stolz.</p>`,
    [{ text: "Abbrechen" }, { text: "Saison beenden", danger: true, fn: () => {
      const keep = { allTotal: S.allTotal, achievements: S.achievements, stats: S.stats, flakes: S.flakes + newF, welcome: true, settings: S.settings, buyMode: S.buyMode };
      S = Object.assign(freshState(), keep);
      S.stats.saisons++;
      loadCells(); obstacles.clear(); skiers.length = 0; boosts.length = 0; event = null; G.bg = 0; G.slopeInc = {};
      recompute(); buildLists(); save(); showPage("piste");
      toast("❄️ <b>Neue Saison!</b> Hier ist dein Kamm. Er hat dich vermisst.", "trophy", true);
    } }]);
  });
  $("reset").addEventListener("click", () => {
    modal("🗑️ Wirklich alles löschen?", "<p>Alles weg: Geld, Pisten, Trophäen, Flocken. Der Kamm bleibt. Der Kamm bleibt immer.</p>",
      [{ text: "Abbrechen" }, { text: "Löschen", danger: true, fn: () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } location.reload(); } }]);
  });
  $("opt-vibrate").checked = S.settings.vibrate;
  $("opt-funk").checked = S.settings.funk;
  $("opt-vibrate").addEventListener("change", (e) => { S.settings.vibrate = e.target.checked; save(); });
  $("opt-funk").addEventListener("change", (e) => { S.settings.funk = e.target.checked; save(); });
  function help() {
    modal("🏔️ Pistenkamm", `<p>Herzlichen Glückwunsch! Du bist der neue Pistenchef. Das Skigebiet hat kein Geld. Du hast einen <b>Kamm</b>.</p>
      <ul><li><b>Wische</b> über die Piste, um sie zu präparieren. Eine glatte Piste bringt Geld.</li>
      <li>Zieh eine <b>ganze Bahn</b> von oben bis unten: Bonus!</li>
      <li>Skifahrer zahlen unten an der Kasse. Je glatter die Piste, desto mehr. Auf Buckeln <b>stürzen</b> sie: tipp drauf und hilf ihnen auf.</li>
      <li><b>Tippe</b> Müll und Murmeltiere weg. Fang die <b>goldene Schneeflocke</b> ✨.</li>
      <li>Kauf <b>Lifte</b> (mehr Skifahrer) und <b>Personal</b> (präpariert, auch wenn die App zu ist). Mehr Skifahrer machen aber auch mehr Buckel.</li>
      <li>Jede <b>Piste</b> hat eigene Lifte und eigenes Personal. Alle offenen Pisten verdienen gleichzeitig Geld.</li>
      <li>Irgendwann kaufst du eine echte Pistenraupe. Irgendwann.</li></ul>`,
    [{ text: "Los, kämmen!", primary: true, fn: () => { S.welcome = true; save(); } }]);
  }
  $("show-help").addEventListener("click", help);

  // ---------- main loop ----------
  let lastFrame = performance.now(), lastWall = Date.now(), uiTimer = 0, slowTimer = 0, saveTimer = 0;
  function frame(now) {
    const wall = Date.now();
    const wallDt = (wall - lastWall) / 1000;
    lastWall = wall;
    let dt = (now - lastFrame) / 1000;
    lastFrame = now;
    if (wallDt > 5) { catchUp(wallDt, true); dt = 0; }   // the page was hidden or the phone slept
    dt = clamp(dt, 0, 0.1);
    S.stats.spielzeit += dt;
    // Boosts run out.
    for (let i = boosts.length - 1; i >= 0; i--) if (now > boosts[i].until) { boosts.splice(i, 1); recompute(); }
    simulate(dt);
    stepBackground(dt);
    updateFx(dt);
    updateToasts(dt);
    // Timers for random things. They only run while the slope page is open (no events in the background).
    if (currentPage === "piste" && $("modal").classList.contains("hidden")) {
      if ((tObstacle -= dt) < 0) { tObstacle = rand(35, 80); spawnObstacle(); }
      if ((tFlake -= dt) < 0) { tFlake = rand(150, 300) / E.mult(S, "flakeRate"); if (!flake) spawnFlake(); }
      if ((tEvent -= dt) < 0) { tEvent = rand(240, 480); if (!event) startEvent(); }
    }
    if ((tFunk -= dt) < 0) { tFunk = rand(70, 160); randomTalk(); }
    if ((tReview -= dt) < 0) { tReview = rand(50, 110); randomReview(); }
    uiTimer -= dt; slowTimer -= dt; saveTimer -= dt;
    if (uiTimer <= 0) { uiTimer = 0.25; recompute(); updateEvent(); updateHud(); renderShop(); }
    if (slowTimer <= 0) { slowTimer = 2; checkAchievements(); updateDots(); S.stats.maxIncome = Math.max(S.stats.maxIncome, G.income); }
    if (saveTimer <= 0) { saveTimer = 10; save(); }
    if (currentPage === "piste") draw(now);
    requestAnimationFrame(frame);
  }
  function updateHud() {
    setText($("money"), fmt(S.money));
    setText($("income"), fmt(G.income));
    setText($("stars"), stars(curSt().rating));
    setText($("rating"), curSt().rating.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
    setText($("quality"), `${Math.round(G.quality * 100)} %`);
    $("quality").style.color = G.quality < 0.35 ? "#ef5b5b" : G.quality < 0.75 ? "#ffb703" : "#4cc38a";
    setText($("slope-name"), `${G.piste.name} · ${fmt(G.T)} € pro Fahrt`);
    setHtml($("tool-icon"), iconHtml(G.tool));
    setText($("tool-name"), G.tool.name);
    const hint = G.quality < 0.35 ? "Viele Buckel. Wische!" : G.quality < 0.75 ? "Geht besser. Wische!" : G.quality < 0.95 ? "Fast Kord. Weiter!" : "Perfekter Kord ✨";
    setText($("tool-hint"), hint);
    const evEl = $("event");
    if (event) {
      evEl.classList.remove("hidden");
      const left = Math.max(0, (event.until - performance.now()) / 1000);
      setText($("event-name"), event.kontrolle ? `${event.name} Ziel: 85 % (jetzt ${Math.round(G.quality * 100)} %)` : event.name);
      setText($("event-time"), `${Math.ceil(left)} s`);
      $("event-bar").style.width = `${event.kontrolle ? clamp(G.quality / 0.85, 0, 1) * 100 : (left / event.dur) * 100}%`;
    } else evEl.classList.add("hidden");
    const bHtml = boosts.map((b) => `<div class="boost">${esc(b.name)} ${Math.ceil((b.until - performance.now()) / 1000)} s</div>`).join("");
    setHtml($("boosts"), bHtml);
  }

  // ---------- start ----------
  // Second guard against zoom on iOS: pinch gestures and a fast second tap on the same spot.
  document.addEventListener("gesturestart", (e) => e.preventDefault());
  document.addEventListener("dblclick", (e) => e.preventDefault(), { passive: false });
  let lastTouchEnd = 0;
  document.addEventListener("touchend", (e) => {
    const now = Date.now();
    if (now - lastTouchEnd < 350 && !e.target.closest("button, a, input, textarea, select, label")) e.preventDefault();
    lastTouchEnd = now;
  }, { passive: false });
  window.addEventListener("resize", resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe($("slope-wrap"));
  window.addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
  recompute();
  buildLists();
  catchUp((Date.now() - S.lastSave) / 1000, true);
  lastWall = Date.now();
  resize();
  updateHud();
  if (!S.welcome) help();
  requestAnimationFrame(frame);
  // For tests in the browser console.
  window.__pistenkamm = { S: () => S, G, grid, cells, save, startEvent, spawnFlake, spawnObstacle, catchUp, obstacles, skiers, crash, setPiste };
})();
