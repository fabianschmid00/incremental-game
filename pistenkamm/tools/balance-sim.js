#!/usr/bin/env node
// Balance simulation for Pistenkamm. It uses the same formulas as js/game.js (section "economy").
// Model: an idle player who opens the game VISITS times a day, plays ACTIVE_MIN minutes per visit
// (swiping keeps the quality near 1 and earns grooming money), and buys greedily.
// Usage: node tools/balance-sim.js [days]
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "../js/data.js"), "utf8") + "\nthis.D = { PISTEN, WERKZEUGE, PERSONAL, LIFTE, UPGRADES };", ctx);
const { PISTEN, WERKZEUGE, PERSONAL, LIFTE, UPGRADES } = ctx.D;
const E = require("../js/economy.js")(ctx.D);

const DAYS = Number(process.argv[2] || 21);
const VISITS = 5, ACTIVE_MIN = 4;
const S = E.freshEconomyState();
const log = [];
const seen = new Set();
const mark = (t, what) => { if (!seen.has(what)) { seen.add(what); log.push([t, what]); } };

function options() {
  const o = [];
  for (const l of LIFTE) o.push({ kind: "lift", id: l.id, cost: E.liftCost(S, l), name: l.name });
  for (const p of PERSONAL) o.push({ kind: "personal", id: p.id, cost: E.personalCost(S, p), name: p.name });
  const nt = WERKZEUGE[S.tool + 1];
  if (nt) o.push({ kind: "tool", cost: nt.cost, name: nt.name });
  for (const u of UPGRADES) if (!S.upgrades.includes(u.id) && E.upgradeAvailable(S, u)) o.push({ kind: "upgrade", id: u.id, cost: u.cost, name: u.name });
  const np = PISTEN[S.piste + 1];
  if (np) o.push({ kind: "piste", cost: np.cost, name: np.name });
  return o;
}
function apply(op) {
  S.money -= op.cost;
  if (op.kind === "lift") S.lifte[op.id] = (S.lifte[op.id] || 0) + 1;
  else if (op.kind === "personal") S.personal[op.id] = (S.personal[op.id] || 0) + 1;
  else if (op.kind === "tool") S.tool++;
  else if (op.kind === "upgrade") S.upgrades.push(op.id);
  else if (op.kind === "piste") { S.piste++; S.maxPiste = Math.max(S.maxPiste, S.piste); }
}
// Value of an option: idle income gain per cost. Tools are valued by active income.
function score(op) {
  const before = E.idleIncome(S) + activeShare() * E.activeIncome(S);
  const copy = JSON.parse(JSON.stringify(S));
  apply(op);
  const after = E.idleIncome(S) + activeShare() * E.activeIncome(S);
  Object.assign(S, copy);
  // A new slope also needs staff, so only take it when it does not drop income.
  return (after - before) / op.cost;
}
const activeShare = () => (VISITS * ACTIVE_MIN) / (24 * 60);
// Buy the option with the best "time to afford + time to pay back". Save money when that option is too expensive.
function shop(t) {
  for (let i = 0; i < 400; i++) {
    const inc = Math.max(1e-9, E.idleIncome(S) + activeShare() * E.activeIncome(S));
    let best = null, bt = Infinity;
    for (const o of options()) {
      const gain = score(o) * o.cost;
      if (gain <= 0) continue;
      const tt = Math.max(0, o.cost - S.money) / inc + o.cost / gain;
      if (tt < bt) { bt = tt; best = o; }
    }
    if (!best || best.cost > S.money) return;
    apply(best);
    if (best.kind === "piste") mark(t, `Piste: ${best.name}`);
    if (best.kind === "tool") mark(t, `Werkzeug: ${best.name}`);
    if (best.kind === "personal" || best.kind === "lift") mark(t, `${best.kind === "lift" ? "Lift" : "Personal"}: ${best.name}`);
  }
}
const day = 86400;
let t = 0;
const daily = [];
const visitEvery = day / VISITS;
while (t < DAYS * day) {
  // Active part of the visit.
  const act = ACTIVE_MIN * 60;
  for (let k = 0; k < act; k += 30) { S.money += E.activeIncome(S) * 30; shop(t + k); }
  t += act;
  // Idle until next visit.
  const idle = visitEvery - act;
  S.money += E.idleIncome(S) * idle;
  t += idle;
  shop(t);
  if (Math.round(t / visitEvery) % VISITS === 0) daily.push(`Tag ${Math.round(t / day)}: Piste ${S.piste + 1}, Werkzeug ${S.tool + 1}, Qualität ${(E.quality(S) * 100).toFixed(0)} %, ${E.fmt(E.idleIncome(S))} €/s, Lifte ${E.liftUnits(S)}, P ${E.fmt(E.helperEff(S))} W ${E.fmt(E.wear(S))}`);
}
if (process.argv.includes("--tage")) console.log(daily.join("\n") + "\n");
const fmtT = (s) => `Tag ${(s / day).toFixed(2)}`;
for (const [tt, w] of log) console.log(fmtT(tt).padEnd(11), w);
console.log(`\nNach ${DAYS} Tagen: Piste ${S.piste + 1}/${PISTEN.length}, Werkzeug ${S.tool + 1}/${WERKZEUGE.length},`,
  `Qualität idle ${(E.quality(S) * 100).toFixed(0)} %, idle ${E.fmt(E.idleIncome(S))} €/s`);
