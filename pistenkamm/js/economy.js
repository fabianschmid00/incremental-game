// Economy formulas. Used by js/game.js (browser) and tools/balance-sim.js (Node).
// Keep all money and quality maths here, so the simulation always matches the game.
"use strict";
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory;
  else root.makeEconomy = factory;
})(typeof self !== "undefined" ? self : this, function makeEconomy(D) {
  const { PISTEN, WERKZEUGE, PERSONAL, LIFTE, UPGRADES } = D;
  const COST_GROWTH = 1.18;      // price factor per unit (lifts and staff)
  const BASE_CAP = 0.15;         // skiers per second who walk up without a lift
  const GROOM_PAY = 0.5;         // money per quality unit groomed, × ticket
  const BAHN_PAY = 2;            // whole-run bonus, × ticket
  const BAHN_MIN = 0.3;          // a whole run must groom at least this much quality
  const BAHN_SECONDS = 2;        // whole-run bonus is at least this many seconds of idle income
  const BAHN_COOLDOWN = 3;       // seconds between two whole-run bonuses
  const GROOM_SECONDS = 0.4;     // one groomed quality unit pays at least this many seconds of idle income
  const SWIPE_CELLS = 20;        // cells per second a busy thumb covers (for the simulation)
  const FLAKE_BASE = 1e14;       // golden snowflakes = floor(sqrt(allTotal / FLAKE_BASE))
  const FLAKE_BONUS = 0.1;       // +10 % ticket price per golden snowflake
  const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
  const UP = byId(UPGRADES);

  function mult(S, type) {
    let m = 1;
    for (const id of S.upgrades) { const u = UP[id]; if (u && u.type === type) m *= u.value; }
    return m;
  }
  function sum(S, type) {
    let m = 0;
    for (const id of S.upgrades) { const u = UP[id]; if (u && u.type === type) m += u.value; }
    return m;
  }
  const piste = (S) => PISTEN[S.piste];
  const tool = (S) => WERKZEUGE[S.tool];
  const toolPower = (S, boost = 1) => tool(S).power * mult(S, "toolMult") * boost;          // per cell, before haerte
  const toolRadius = (S) => tool(S).radius + sum(S, "toolRadius");
  const helperRaw = (S) => PERSONAL.reduce((a, p) => a + (S.personal[p.id] || 0) * p.power, 0) * mult(S, "helperMult");
  const helperEff = (S) => helperRaw(S) / piste(S).haerte;                                  // quality per second
  const liftUnits = (S) => LIFTE.reduce((a, l) => a + (S.lifte[l.id] || 0), 0);
  const capacity = (S) => (BASE_CAP + LIFTE.reduce((a, l) => a + (S.lifte[l.id] || 0) * l.cap, 0)) * mult(S, "liftMult");
  const crowd = (S) => 1 + 0.22 * Math.sqrt(liftUnits(S));
  const wear = (S, boost = 1) => piste(S).wear * crowd(S) * mult(S, "wearMult") * boost;   // quality per second
  // Steady quality for staff power P and wear W: dq/dt = P(1-q) - Wq.
  const steadyQ = (P, W) => (P + W > 0 ? P / (P + W) : 0);
  const quality = (S) => steadyQ(helperEff(S), wear(S));
  // Ages one slope for `sec` seconds: staff grooms, skiers wear. Exact solution per cell of
  // dq/dt = (P/n)(1 - q) - (W/n) q, so a slope that is not shown changes exactly as fast as one that is.
  // `V` is a view of one slope (see view()). `cells` (array of q values) is changed in place.
  function ageSlope(V, cells, sec) {
    const P = helperEff(V), W = wear(V);
    if (!(sec > 0) || P + W <= 0) return cells;
    const target = P / (P + W), k = 1 - Math.exp(-((P + W) / cells.length) * sec);
    for (let i = 0; i < cells.length; i++) cells[i] += (target - cells[i]) * k;
    return cells;
  }
  const ticket = (S, boost = 1) => piste(S).ticket * mult(S, "ticketMult") * (1 + FLAKE_BONUS * (S.flakes || 0)) * boost;
  const ratingFactor = (rating) => 0.3 + 0.7 * Math.max(0, Math.min(1, (rating - 1) / 4));
  const skierRate = (S, rating, boost = 1) => capacity(S) * ratingFactor(rating) * boost;  // skiers per second
  const payFactor = (q) => 0.2 + 0.8 * Math.max(0, q);
  const skierIncome = (S, q) => skierRate(S, 1 + 4 * q) * ticket(S) * payFactor(q);
  const idleIncome = (S) => skierIncome(S, quality(S));
  // Active rewards are worth at least a few seconds of idle income, so swiping matters all game long.
  // `idle` is the idle income of all slopes together (totalIdle).
  const bahnBonus = (S, idle) => Math.max(ticket(S) * BAHN_PAY, idle * BAHN_SECONDS) * mult(S, "bahnMult");
  const groomValue = (S, idle) => Math.max(ticket(S) * GROOM_PAY, idle * GROOM_SECONDS) * mult(S, "groomPay"); // per quality unit
  // Income per second while a player swipes all the time (for the simulation).
  function activeIncome(S, idle) {
    const P = helperEff(S), W = wear(S);
    const toolRate = (toolPower(S) / piste(S).haerte) * SWIPE_CELLS;
    const q = steadyQ(P + toolRate, W);
    const groomed = Math.min(toolRate, Math.max(0, W * q - P * (1 - q)));
    // One whole run every BAHN_COOLDOWN seconds, if the tool can groom BAHN_MIN in a run.
    const bahnen = (toolRate / SWIPE_CELLS) * 14 >= BAHN_MIN ? 1 / BAHN_COOLDOWN : 0;
    return skierIncome(S, q) + groomed * groomValue(S, idle) + bahnen * bahnBonus(S, idle);
  }
  // Lifts and staff are bought per slope. A lift on a dearer slope costs `preis` times more.
  // Staff has the same price everywhere, but a hard slope (haerte) needs more of it.
  const unitBase = (S, kind, item) => item.baseCost * (kind === "lifte" ? piste(S).preis : 1);
  const liftCost = (S, l, n = 1) => geo(unitBase(S, "lifte", l), S.lifte[l.id] || 0, n);
  const personalCost = (S, p, n = 1) => geo(unitBase(S, "personal", p), S.personal[p.id] || 0, n);
  function geo(base, owned, n) {
    // Price of n units when `owned` are already bought.
    return base * Math.pow(COST_GROWTH, owned) * (Math.pow(COST_GROWTH, n) - 1) / (COST_GROWTH - 1);
  }
  function maxAffordable(base, owned, money) {
    const first = base * Math.pow(COST_GROWTH, owned);
    if (money < first) return 0;
    return Math.floor(Math.log(1 + (money * (COST_GROWTH - 1)) / first) / Math.log(COST_GROWTH));
  }
  function upgradeAvailable(S, u) {
    if (u.req && u.req.tool && S.tool < WERKZEUGE.findIndex((w) => w.id === u.req.tool)) return false;
    if (u.req && u.req.piste && S.maxPiste < PISTEN.findIndex((p) => p.id === u.req.piste)) return false;
    return true;
  }
  const flakesTotal = (allTotal) => Math.floor(Math.sqrt(allTotal / FLAKE_BASE));
  // Every opened slope has its own lifts, staff and rating: S.pisten[id] = { lifte, personal, rating }.
  // Most functions here take a "view" of one slope: S with piste, lifte, personal and rating of that slope.
  const freshSlope = () => ({ lifte: {}, personal: {}, rating: 3 });
  function freshEconomyState() {
    return { money: 0, piste: 0, maxPiste: 0, tool: 0, upgrades: [], flakes: 0, pisten: { [PISTEN[0].id]: freshSlope() } };
  }
  function view(S, i) {
    const st = S.pisten[PISTEN[i].id] || freshSlope();
    return { piste: i, maxPiste: S.maxPiste, tool: S.tool, upgrades: S.upgrades, flakes: S.flakes, lifte: st.lifte, personal: st.personal, rating: st.rating };
  }
  // Steady income of all opened slopes together (no player, no boosts).
  function totalIdle(S) {
    let sum = 0;
    for (let i = 0; i <= S.maxPiste; i++) if (S.pisten[PISTEN[i].id]) sum += idleIncome(view(S, i));
    return sum;
  }
  function fmt(n) {
    if (!isFinite(n)) return "∞";
    const neg = n < 0; n = Math.abs(n);
    let s;
    if (n === 0) s = "0";
    else if (n < 1) s = n.toLocaleString("de-DE", { maximumSignificantDigits: 2 });
    else if (n < 10) s = (Math.floor(n * 10) / 10).toLocaleString("de-DE", { maximumFractionDigits: 1 });
    else if (n < 1e6) s = Math.floor(n).toLocaleString("de-DE");
    else {
      const names = ["Mio.", "Mrd.", "Bio.", "Brd.", "Trio.", "Trd.", "Quadr.", "Quadrd."];
      const e = Math.floor(Math.log10(n) / 3) - 2;
      if (e >= names.length) s = n.toExponential(2).replace(".", ",");
      else s = (n / Math.pow(1000, e + 2)).toLocaleString("de-DE", { maximumFractionDigits: 2, minimumFractionDigits: 2 }) + " " + names[e];
    }
    return (neg ? "−" : "") + s;
  }
  return {
    COST_GROWTH, BASE_CAP, GROOM_PAY, BAHN_PAY, BAHN_MIN, BAHN_COOLDOWN, bahnBonus, groomValue, FLAKE_BASE, FLAKE_BONUS,
    mult, sum, piste, tool, toolPower, toolRadius, helperRaw, helperEff, liftUnits, capacity, crowd, wear, steadyQ, quality, ageSlope,
    ticket, ratingFactor, skierRate, payFactor, skierIncome, idleIncome, activeIncome, unitBase, liftCost, personalCost, maxAffordable,
    upgradeAvailable, flakesTotal, freshEconomyState, freshSlope, view, totalIdle, fmt,
  };
});
