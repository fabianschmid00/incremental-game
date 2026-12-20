// Balance simulation for Notiz-Schredder.
// The game earns 24/7 (also while the app is closed). The simulated player opens the game
// 5 times a day (8:00, 12:30, 17:00, 20:00, 22:30), taps for 2 minutes and buys the item
// with the best payback. The first session is 20 minutes.
//
// Usage:  node notiz-schredder/tools/balance-sim.js [days=30]
// Prints the time until the first unit of each shredder and some total milestones.
// Run it after every change to prices, cps or multipliers. Target pace: see notiz-schredder/AGENTS.md.
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'js');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(dir, 'data.js'), 'utf8') + ';this.SHREDDERS=SHREDDERS;this.UPGRADES=UPGRADES;', ctx);
const SH = ctx.SHREDDERS, UP = ctx.UPGRADES;
const gameSrc = fs.readFileSync(path.join(dir, 'game.js'), 'utf8');
const G = Number(gameSrc.match(/const COST_GROWTH = ([\d.]+)/)[1]);
const DIP = Number(gameSrc.match(/const DIPLOMA_BASE = ([\d.e+]+)/)[1]);
const DAYS = Number(process.argv[2] || 30);
let S = { shreds: 0, all: 0, run: 0, owned: {}, up: {}, dip: 0 };
const mult = () => { let g = 1; for (const u of UP) if (u.type === 'globalMult' && S.up[u.id]) g *= u.value; return g * (1 + 0.1 * S.dip); };
const smult = (id) => { let m = 1; for (const u of UP) if (u.type === 'shredderMult' && u.target === id && S.up[u.id]) m *= u.value; return m; };
const sps = () => SH.reduce((a, s) => a + (S.owned[s.id] || 0) * s.cps * smult(s.id), 0) * mult();
const click = () => { let b = 1, c = 1, f = 0; for (const u of UP) if (S.up[u.id]) { if (u.type === 'click') b += u.value; if (u.type === 'clickMult') c *= u.value; if (u.type === 'clickSps') f += u.value; } return b * c * mult() + sps() * f; };
const cost = (s) => s.baseCost * Math.pow(G, S.owned[s.id] || 0);
const log = []; const seen = {};
function mark(k, t) { if (!seen[k]) { seen[k] = t; log.push([t, k]); } }
function shop(t) {
  for (let guard = 0; guard < 5000; guard++) {
    const cur = sps(); const opts = [];
    for (const s of SH) { const c = cost(s); const add = s.cps * smult(s.id) * mult(); opts.push({ c, pay: c / add, act: () => { S.owned[s.id] = (S.owned[s.id] || 0) + 1; mark('first ' + s.name, t); } }); }
    for (const u of UP) {
      if (S.up[u.id]) continue;
      let gainv = 0;
      if (u.type === 'globalMult') gainv = cur * (u.value - 1);
      else if (u.type === 'shredderMult') { if ((S.owned[u.target] || 0) < u.need) continue; const s = SH.find(x => x.id === u.target); gainv = S.owned[s.id] * s.cps * smult(s.id) * mult() * (u.value - 1); }
      else if (['click', 'clickMult', 'critChance', 'clickSps'].includes(u.type)) gainv = cur * 0.02 + 0.5; // small value, buy when cheap
      else continue;
      if (gainv <= 0) continue;
      opts.push({ c: u.cost, pay: u.cost / gainv, act: () => { S.up[u.id] = 1; } });
    }
    opts.sort((a, b) => a.pay - b.pay);
    const best = opts[0];
    // Buy the best payback item. If it is too expensive, wait unless a cheap item pays back fast.
    let pick = best.c <= S.shreds ? best : opts.find(o => o.c <= S.shreds && o.pay < best.pay * 1.5);
    if (!pick) return;
    S.shreds -= pick.c; pick.act();
  }
}
const H = 3600; let t = 0;
const checkins = [8, 12.5, 17, 20, 22.5]; // hours of the day
function earn(dt) { const e = sps() * dt; S.shreds += e; S.all += e; S.run += e; }
function active(sec, tapsPerS) { for (let i = 0; i < sec; i += 5) { earn(5); const e = click() * tapsPerS * 5; S.shreds += e; S.all += e; S.run += e; shop(t + i); } t += sec; }
active(20 * 60, 4);
const milestones = [1e3, 1e6, 1e9, 1e12, 1e15];
while (t < DAYS * 24 * H) {
  const hod = (t / H) % 24; const day = Math.floor(t / H / 24);
  let next = checkins.map(h => day * 24 * H + h * H).find(x => x > t + 1) ?? (day + 1) * 24 * H + checkins[0] * H;
  earn(next - t); t = next; active(120, 4); shop(t);
  for (const m of milestones) if (S.all >= m) mark('total ' + m.toExponential(0), t);
}
const fmtT = (s) => { const d = s / H / 24; return d < 1 ? (s / H).toFixed(1) + ' h' : d.toFixed(1) + ' d'; };
for (const [tt, k] of log) console.log(fmtT(tt).padStart(8), k);
console.log('upgrades bought', Object.keys(S.up).length, '/', UP.length, 'sps', sps().toExponential(2), 'diplomas possible', Math.floor(Math.sqrt(S.all / DIP)));
