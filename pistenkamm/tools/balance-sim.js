#!/usr/bin/env node
// Balance simulation for Pistenkamm. It uses the same formulas as js/game.js (js/economy.js).
// Model: a player who opens the game VISITS times a day, plays ACTIVE_MIN minutes per visit on the newest
// slope (swiping keeps its quality near 1 and earns grooming money), and buys greedily.
// Every opened slope has its own lifts and staff, and all opened slopes earn money all the time.
// Usage: node tools/balance-sim.js [days] [--tage]
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "../js/data.js"), "utf8") + "\nthis.D = { PISTEN, WERKZEUGE, PERSONAL, LIFTE, UPGRADES };", ctx);
const { PISTEN, WERKZEUGE, PERSONAL, LIFTE, UPGRADES } = ctx.D;
// PK_SET='{"ticket":[..],"preis":[..],"haerte":[..],"cost":[..],"wear":[..]}' overrides slope values (for tuning).
if (process.env.PK_SET) { const o = JSON.parse(process.env.PK_SET); for (const k of Object.keys(o)) o[k].forEach((v, i) => { PISTEN[i][k] = v; }); }
const E = require("../js/economy.js")(ctx.D);

const DAYS = Number(process.argv[2] || 21);
const VISITS = 5, ACTIVE_MIN = 4;
const S = E.freshEconomyState();
const log = [];
const seen = new Set();
const mark = (t, what) => { if (!seen.has(what)) { seen.add(what); log.push([t, what]); } };
const activeShare = () => (VISITS * ACTIVE_MIN) / (24 * 60);
const open = () => PISTEN.slice(0, S.maxPiste + 1).map((p, i) => i);
// Income while the player swipes on the shown slope; the other slopes run idle.
function activeTotal() {
  const idle = E.totalIdle(S), V = E.view(S, S.piste);
  return idle - E.idleIncome(V) + E.activeIncome(V, idle);
}
const value = () => E.totalIdle(S) * (1 - activeShare()) + activeShare() * activeTotal();

function options() {
  const o = [];
  for (const i of open()) {
    const V = E.view(S, i);
    for (const l of LIFTE) o.push({ kind: "lifte", i, id: l.id, cost: E.liftCost(V, l), name: l.name });
    for (const p of PERSONAL) o.push({ kind: "personal", i, id: p.id, cost: E.personalCost(V, p), name: p.name });
  }
  const nt = WERKZEUGE[S.tool + 1];
  if (nt) o.push({ kind: "tool", cost: nt.cost, name: nt.name });
  for (const u of UPGRADES) if (!S.upgrades.includes(u.id) && E.upgradeAvailable(S, u)) o.push({ kind: "upgrade", id: u.id, cost: u.cost, name: u.name });
  const np = PISTEN[S.maxPiste + 1];
  if (np) o.push({ kind: "piste", cost: np.cost, name: np.name });
  return o;
}
// Applies an option and returns a function that undoes it.
function apply(op) {
  if (op.kind === "lifte" || op.kind === "personal") {
    const m = S.pisten[PISTEN[op.i].id][op.kind];
    m[op.id] = (m[op.id] || 0) + 1;
    return () => { m[op.id]--; };
  }
  if (op.kind === "tool") { S.tool++; return () => { S.tool--; }; }
  if (op.kind === "upgrade") { S.upgrades.push(op.id); return () => { S.upgrades.pop(); }; }
  const old = S.piste;
  S.maxPiste++; S.piste = S.maxPiste;
  S.pisten[PISTEN[S.piste].id] = E.freshSlope();
  return () => { delete S.pisten[PISTEN[S.piste].id]; S.maxPiste--; S.piste = old; };
}
// Buy the option with the best "time to afford + time to pay back". Save money when that option is too expensive.
// A new slope earns nothing at first, so it is valued by what its first lift and staff would bring.
function gainOf(o, base) {
  const undo = apply(o);
  let after = value();
  if (o.kind === "piste") {
    let best = 0;
    for (const p of options()) if (p.kind === "lifte" || p.kind === "personal") {
      if (p.i !== S.piste) continue;
      const u2 = apply(p); best = Math.max(best, (value() - after) / p.cost * o.cost); u2();
    }
    after += best;
  }
  undo();
  return after - base;
}
function shop(t) {
  for (let k = 0; k < 400; k++) {
    const base = value();
    const inc = Math.max(1e-9, base);
    let best = null, bt = Infinity;
    for (const o of options()) {
      const gain = gainOf(o, base);
      if (gain <= 0) continue;
      const tt = Math.max(0, o.cost - S.money) / inc + o.cost / gain;
      if (tt < bt) { bt = tt; best = o; }
    }
    if (!best || best.cost > S.money) return;
    S.money -= best.cost;
    apply(best);
    if (best.kind === "piste") mark(t, `Piste: ${best.name}`);
    if (best.kind === "tool") mark(t, `Werkzeug: ${best.name}`);
    if (best.kind === "personal" || best.kind === "lifte") mark(t, `${best.kind === "lifte" ? "Lift" : "Personal"}: ${best.name}`);
  }
}
const day = 86400;
let t = 0;
const daily = [];
const visitEvery = day / VISITS;
while (t < DAYS * day) {
  const act = ACTIVE_MIN * 60;
  for (let k = 0; k < act; k += 30) { S.money += activeTotal() * 30; shop(t + k); }
  t += act;
  const idle = visitEvery - act;
  S.money += E.totalIdle(S) * idle;
  t += idle;
  shop(t);
  if (Math.round(t / visitEvery) % VISITS === 0) {
    const per = open().map((i) => { const V = E.view(S, i); return `${i + 1}:${(E.quality(V) * 100).toFixed(0)}%/${E.liftUnits(V)}L/${E.fmt(E.idleIncome(V))}`; }).join(" ");
    daily.push(`Tag ${Math.round(t / day)}: Werkzeug ${S.tool + 1}, ${E.fmt(E.totalIdle(S))} €/s | ${per}`);
  }
}
if (process.argv.includes("--tage")) console.log(daily.join("\n") + "\n");
const fmtT = (s) => `Tag ${(s / day).toFixed(2)}`;
for (const [tt, w] of log) console.log(fmtT(tt).padEnd(11), w);
console.log(`\nNach ${DAYS} Tagen: Piste ${S.maxPiste + 1}/${PISTEN.length}, Werkzeug ${S.tool + 1}/${WERKZEUGE.length},`,
  `idle ${E.fmt(E.totalIdle(S))} €/s, Flocken ${E.flakesTotal(0)}`);
