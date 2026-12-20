// Drawn icons for things that have no fitting emoji (there is no emoji for a snow groomer).
// ICONS[id] is an SVG (viewBox 0 0 64 64, front of vehicles points left). Items without an entry use their emoji.
"use strict";
const ICONS = (() => {
  // A later attribute wins over an earlier one with the same name (so `${L} stroke="red"` works).
  const dedupe = (tag) => tag.replace(/^<(\w+)([^>]*?)(\/?)>$/, (m, name, attrs, close) => {
    const map = new Map();
    for (const [, k, v] of attrs.matchAll(/([\w:-]+)="([^"]*)"/g)) { map.delete(k); map.set(k, v); }
    return `<${name}${[...map].map(([k, v]) => ` ${k}="${v}"`).join("")}${close}>`;
  });
  const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body.replace(/<[^/!][^>]*>/g, dedupe)}</svg>`;
  const L = 'stroke="#18202e" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  const STEEL = "#c9d1dc", DARK = "#2b2f38", WOOD = "#b5835a", GLASS = "#9fd3f5";

  // Snow groomer, side view, blade at the front (left), tiller at the back (right).
  function raupe(o = {}) {
    const body = o.body || "#e63946", win = o.window || GLASS;
    let s = "";
    if (o.behind) s += o.behind;
    // Corduroy behind the tiller.
    s += `<path d="M52 56 H63" ${L} stroke="#ffffff" stroke-width="3"/>`;
    s += `<rect x="52" y="38" width="${o.bigTiller ? 11 : 9}" height="${o.bigTiller ? 14 : 11}" rx="2" fill="${STEEL}" ${L}/>`;
    if (o.bigTiller) for (let x = 54; x <= 61; x += 2.5) s += `<path d="M${x} 52 v4" ${L} stroke-width="1.5"/>`;
    s += `<path d="M48 42 L53 42" ${L}/>`;
    // Blade.
    s += `<path d="M3 30 Q1 41 5 51 L12 49 L12 32 Z" fill="${o.blade || STEEL}" ${L}/><path d="M11 38 H16" ${L}/>`;
    // Track and wheels.
    s += `<rect x="12" y="42" width="40" height="14" rx="7" fill="${DARK}" ${L}/>`;
    for (const x of [19, 27.5, 36, 44.5]) s += `<circle cx="${x}" cy="49" r="3.6" fill="#8a919c"/>`;
    // Hull and cab.
    s += `<rect x="14" y="30" width="36" height="13" rx="3" fill="${body}" ${L}/>`;
    s += `<path d="M21 30 L25 15 H42 L47 30 Z" fill="${body}" ${L}/>`;
    s += `<path d="M26 28 L28.5 18.5 H40 L43.5 28 Z" fill="${win}" ${L} stroke-width="1.5"/>`;
    s += `<rect x="31" y="11" width="5" height="4" rx="1" fill="#ffb703" ${L} stroke-width="1.5"/>`;
    if (o.extra) s += o.extra;
    return svg(s);
  }
  const puff = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#9aa3ad" opacity=".85"/>`;
  const spark = (x, y, r = 3, c = "#ffe066") => `<path d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="${c}"/>`;

  const I = {};
  // ---------- tools ----------
  I.kamm = svg(`<g transform="rotate(-20 32 32)"><path d="M8 26 H56 V34 H8 Z" fill="#3d2b1f" ${L}/>` +
    Array.from({ length: 11 }, (_, i) => `<rect x="${9.5 + i * 4.3}" y="33" width="2.4" height="${i % 2 ? 13 : 16}" rx="1" fill="#3d2b1f"/>`).join("") + `</g>`);
  I.buerste = svg(`<g transform="rotate(-30 32 32)"><rect x="2" y="28" width="30" height="7" rx="3.5" fill="#6d597a" ${L}/>` +
    `<rect x="30" y="20" width="28" height="23" rx="11" fill="#f4a261" ${L}/>` +
    Array.from({ length: 12 }, (_, i) => `<circle cx="${35 + (i % 4) * 6}" cy="${25 + Math.floor(i / 4) * 6.5}" r="1.4" fill="#8c4f1f"/>`).join("") + `</g>`);
  I.gabel = svg(`<g transform="rotate(-40 32 32)"><rect x="2" y="28" width="22" height="8" rx="3" fill="${WOOD}" ${L}/>` +
    `<path d="M24 32 H40" ${L} stroke="#8a919c" stroke-width="3"/><path d="M40 27 V37 M40 27 H60 M40 37 H60" ${L} stroke="#c9d1dc" stroke-width="3"/>` +
    `<path d="M40 27 V37 M40 27 H60 M40 37 H60" fill="none" stroke="#18202e" stroke-width="0.8"/>` + `</g>`);
  I.rechen = svg(`<path d="M32 2 V36" ${L} stroke="${WOOD}" stroke-width="4"/><path d="M32 2 V36" fill="none" stroke="#18202e" stroke-width="0.8"/>` +
    Array.from({ length: 9 }, (_, i) => `<path d="M32 36 L${8 + i * 6} 61" fill="none" stroke="#e9c46a" stroke-width="2.6" stroke-linecap="round"/>`).join("") +
    `<path d="M14 50 Q32 44 50 50" fill="none" stroke="#e9c46a" stroke-width="2.5"/><path d="M27 33 H37 V39 H27 Z" fill="#7b5a3c" ${L} stroke-width="1.5"/>`);
  I.schieber = svg(`<path d="M44 6 L28 38" ${L} stroke="${WOOD}" stroke-width="4.5"/><path d="M38 4 H52 L50 10 H40 Z" fill="${DARK}" ${L}/>` +
    `<path d="M10 36 L42 36 L46 56 L6 56 Z" fill="#2a9df4" ${L}/><path d="M12 42 H42 M10 49 H44" stroke="#1c6fb0" stroke-width="2"/>`);
  I.teppich = svg(`<path d="M58 4 L34 38" ${L} stroke="#8a919c" stroke-width="3.5"/><rect x="52" y="2" width="9" height="6" rx="2" fill="${DARK}" ${L}/>` +
    `<rect x="8" y="34" width="44" height="16" rx="5" fill="#8d99ae" ${L}/><rect x="12" y="38" width="36" height="5" rx="2" fill="#bfc7d5"/>` +
    `<rect x="10" y="50" width="40" height="5" fill="#ffd166" ${L} stroke-width="1.5"/><circle cx="13" cy="56" r="4" fill="${DARK}"/><circle cx="47" cy="56" r="4" fill="${DARK}"/>`);
  I.maeher = svg(`<path d="M44 32 L60 6 M54 6 H62" ${L} stroke="#8a919c" stroke-width="3.5"/>` +
    `<path d="M6 46 Q8 28 30 28 Q48 28 50 46 Z" fill="#e63946" ${L}/><rect x="22" y="22" width="10" height="7" rx="2" fill="${DARK}" ${L}/>` +
    [[14, 49], [42, 49]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${DARK}" ${L}/><circle cx="${x}" cy="${y}" r="8" fill="none" stroke="#e0e4ea" stroke-width="2.4" stroke-dasharray="3 2.5"/><circle cx="${x}" cy="${y}" r="2.5" fill="#8a919c"/>`).join(""));
  I.aufsitz = svg(`<path d="M10 38 Q12 28 26 28 H50 Q56 28 56 38 Z" fill="#2a9d47" ${L}/><path d="M16 34 l6 -3 l-1 4 l7 -3" fill="none" stroke="#ffb703" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M40 28 L42 16 H52 L50 28" fill="${DARK}" ${L}/><path d="M28 28 L30 18" ${L}/><ellipse cx="30" cy="17" rx="6" ry="2" fill="${DARK}" ${L} stroke-width="1.5"/>` +
    `<circle cx="18" cy="48" r="7" fill="${DARK}" ${L}/><circle cx="18" cy="48" r="2.4" fill="#ffd166"/><circle cx="47" cy="46" r="10" fill="${DARK}" ${L}/><circle cx="47" cy="46" r="3.5" fill="#ffd166"/>` +
    `<rect x="22" y="38" width="16" height="6" fill="#1e6f35" ${L} stroke-width="1.5"/>`);
  I.quad = svg(
    // bed frame dragged behind
    `<path d="M40 44 L62 44 M40 52 L62 52 M44 40 V56 M60 40 V56" fill="none" stroke="${WOOD}" stroke-width="3" stroke-linecap="round"/><rect x="44" y="41" width="16" height="5" rx="2" fill="#f1f1f1" ${L} stroke-width="1.2"/><path d="M36 44 H44" ${L}/>` +
    `<path d="M4 40 Q6 28 18 28 L26 22 H32 L38 30 Q42 32 40 40 Z" fill="#e63946" ${L}/><path d="M22 22 L18 14 M14 14 H22" ${L} stroke-width="2.5"/>` +
    `<rect x="24" y="24" width="10" height="5" rx="2" fill="${DARK}"/>` +
    `<circle cx="11" cy="46" r="8" fill="${DARK}" ${L}/><circle cx="11" cy="46" r="2.5" fill="#8a919c"/><circle cx="33" cy="46" r="8" fill="${DARK}" ${L}/><circle cx="33" cy="46" r="2.5" fill="#8a919c"/>`);
  I.traktor = svg(`<rect x="40" y="8" width="3.5" height="14" fill="${DARK}" ${L} stroke-width="1.5"/>` + puff(44, 5, 3) +
    `<path d="M6 44 V30 H30 V44 Z" fill="#2a9d47" ${L}/><path d="M28 44 V14 H52 L54 44 Z" fill="#2a9d47" ${L}/><path d="M32 18 H49 L50 32 H32 Z" fill="${GLASS}" ${L} stroke-width="1.5"/>` +
    `<circle cx="14" cy="48" r="8" fill="${DARK}" ${L}/><circle cx="14" cy="48" r="3" fill="#ffd166"/><circle cx="44" cy="44" r="15" fill="${DARK}" ${L}/><circle cx="44" cy="44" r="5.5" fill="#ffd166" ${L} stroke-width="1.5"/>`);
  I.altraupe = raupe({ body: "#b8693e", window: "#bcd3dc",
    extra: `<path d="M30 19 L34 24 L32 27" fill="none" stroke="#18202e" stroke-width="1.2"/><rect x="16" y="33" width="7" height="6" fill="#8d4e2c" ${L} stroke-width="1.2"/><circle cx="40" cy="37" r="2" fill="#7a3f20"/>` +
      `<rect x="44" y="20" width="3" height="10" fill="${DARK}"/>` + puff(47, 15, 3.5) + puff(52, 9, 4.5) + puff(58, 4, 3.5) });
  I.winde = raupe({ body: "#e63946",
    extra: `<path d="M36 15 L54 4" ${L} stroke="#ffb703" stroke-width="3.5"/><circle cx="36" cy="15" r="3.5" fill="${DARK}"/><path d="M54 4 L63 1" fill="none" stroke="#18202e" stroke-width="1.5"/><circle cx="54" cy="4" r="2" fill="${DARK}"/>` });
  I.finisher = raupe({ body: "#f77f00", bigTiller: true, extra: spark(58, 30, 4, "#ffffff") + spark(48, 6, 3) });
  I.kiraupe = raupe({ body: "#3a86ff", window: "#1b2333",
    extra: `<circle cx="32" cy="23" r="2.6" fill="#4cc9f0"/><circle cx="38.5" cy="23" r="2.6" fill="#4cc9f0"/><path d="M33.5 6 V11 M33.5 5 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0" fill="#ff4d6d" ${L} stroke-width="1.5"/>` });
  I.laser = svg(`<path d="M30 34 L18 62 H46 L34 34 Z" fill="#ff4d6d" opacity=".55"/><path d="M32 34 V62" stroke="#ff4d6d" stroke-width="3"/>` +
    `<rect x="2" y="12" width="18" height="12" fill="#3a5ba0" ${L}/><path d="M8 12 V24 M14 12 V24" stroke="#9fb7e6" stroke-width="1.2"/>` +
    `<rect x="44" y="12" width="18" height="12" fill="#3a5ba0" ${L}/><path d="M50 12 V24 M56 12 V24" stroke="#9fb7e6" stroke-width="1.2"/>` +
    `<path d="M20 18 H24 M40 18 H44" ${L}/><rect x="24" y="8" width="16" height="20" rx="3" fill="${STEEL}" ${L}/><path d="M27 28 L32 35 L37 28 Z" fill="#8a919c" ${L}/>` + spark(32, 46, 4, "#ffffff"));

  // ---------- staff ----------
  I.kanone = svg(`<path d="M20 58 L28 34 L36 58" fill="none" ${L} stroke="#8a919c" stroke-width="3.5"/>` +
    `<g transform="rotate(-25 30 30)"><rect x="18" y="20" width="26" height="20" rx="3" fill="#f1f1f1" ${L}/><circle cx="44" cy="30" r="11" fill="#e0e4ea" ${L}/><circle cx="44" cy="30" r="7" fill="${DARK}"/>` +
    `<path d="M44 23 L44 37 M37 30 L51 30 M39 25 L49 35 M49 25 L39 35" stroke="#8a919c" stroke-width="1.5"/></g>` +
    `<circle cx="24" cy="29" r="1.6" fill="#18202e"/><circle cx="30" cy="26" r="1.6" fill="#18202e"/><path d="M24 34 Q28 36 32 31" fill="none" stroke="#18202e" stroke-width="1.5"/>` +
    [[56, 10, 2.5], [60, 20, 2], [50, 4, 2], [62, 8, 1.6], [54, 16, 1.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="#9fd3f5" stroke-width="1"/>`).join(""));
  I.hausmeister = svg(`<rect x="34" y="26" width="22" height="20" rx="4" fill="#ff8c42" ${L}/><rect x="38" y="20" width="12" height="7" rx="2" fill="${DARK}" ${L}/>` +
    `<circle cx="45" cy="36" r="5" fill="${DARK}"/><path d="M34 40 L12 48" ${L} stroke="#8a919c" stroke-width="5"/><path d="M34 40 L12 48" fill="none" stroke="#c9d1dc" stroke-width="2"/>` +
    `<path d="M9 44 Q4 40 2 34 M9 50 Q3 52 1 58 M8 47 H1" fill="none" stroke="#9fd3f5" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M18 22 q4 -6 8 0 q-4 4 -8 0 Z" fill="#7fb069" ${L} stroke-width="1"/><path d="M6 24 q3 -5 7 0 q-3 4 -7 0 Z" fill="#e9c46a" ${L} stroke-width="1"/>`);
  I.berta = raupe({ body: "#ff6fae", window: "#ffd6ea",
    extra: `<path d="M27 15 L33.5 11 L40 15 L33.5 13 Z" fill="#e63946"/><path d="M28 9 L33.5 13 L28 17 Z M39 9 L33.5 13 L39 17 Z" fill="#e63946" ${L} stroke-width="1.2"/>` +
      `<circle cx="17" cy="35" r="3" fill="#fff8c4" ${L} stroke-width="1.2"/><path d="M14 31 l1 1.5 M16.5 30.3 l0.3 1.7 M19 31 l-1 1.5" stroke="#18202e" stroke-width="1.2"/>` });
  const small = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${raupe({ body }).replace(/<\/?svg[^>]*>/g, "")}</g>`;
  I.flotte = svg(small(22, 0, 0.62, "#3a86ff") + small(0, 12, 0.62, "#e63946") + small(24, 26, 0.62, "#f77f00"));
  const drone = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M8 8 L32 32 M56 8 L32 32 M8 56 L32 32 M56 56 L32 32" ${L} stroke="#5c6672" stroke-width="5"/>` +
    [[8, 8], [56, 8], [8, 56], [56, 56]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="9" ry="3" fill="#c9d1dc" ${L} stroke-width="1.5"/>`).join("") +
    `<rect x="22" y="24" width="20" height="16" rx="5" fill="#3a86ff" ${L}/><circle cx="32" cy="32" r="3" fill="#4cc9f0"/></g>`;
  I.drohnen = svg(drone(2, 22, 0.55) + drone(28, 2, 0.55) + drone(30, 32, 0.5));
  I.yeti = svg(`<path d="M14 60 Q8 40 14 26 Q16 10 32 8 Q48 10 50 26 Q56 40 50 60 Z" fill="#f1f5f9" ${L}/>` +
    `<path d="M14 34 L4 46 M50 34 L60 46" ${L} stroke="#f1f5f9" stroke-width="7"/><path d="M14 34 L4 46 M50 34 L60 46" fill="none" stroke="#18202e" stroke-width="0.8"/>` +
    `<path d="M20 22 Q32 14 44 22 Q46 34 32 38 Q18 34 20 22 Z" fill="#a9c1d9" ${L} stroke-width="1.5"/>` +
    `<circle cx="27" cy="25" r="2.3" fill="#18202e"/><circle cx="37" cy="25" r="2.3" fill="#18202e"/><path d="M26 31 Q32 35 38 31" fill="#fff" ${L} stroke-width="1.5"/>` +
    `<path d="M20 50 l2 -3 l2 3 M40 50 l2 -3 l2 3 M30 44 l2 -3 l2 3" fill="none" stroke="#c3ccd6" stroke-width="1.5"/>`);

  // ---------- lifts ----------
  const cable = `<path d="M0 8 L64 18" stroke="#18202e" stroke-width="2"/>`;
  I.leine = svg(`<path d="M6 10 V60 M58 10 V60" ${L} stroke="${WOOD}" stroke-width="4"/><path d="M6 14 Q32 30 58 14" fill="none" stroke="#f1f1f1" stroke-width="2"/>` +
    `<path d="M6 14 Q32 30 58 14" fill="none" stroke="#18202e" stroke-width="0.6"/>` +
    `<path d="M22 21 L24 27 L28 26 L26 20" fill="none" stroke="#ff6fae" stroke-width="2.5"/><path d="M40 21 l-1 5 M43 20 l1 5" stroke="#4cc9f0" stroke-width="2.5"/>` +
    `<path d="M30 23 V36 Q30 42 36 42 H40 V37 H35 V23" fill="#ffd166" ${L} stroke-width="1.5"/>`);
  I.teller = svg(cable + `<path d="M30 12.7 V44" ${L} stroke="#8a919c" stroke-width="3"/><circle cx="30" cy="12.7" r="3" fill="${DARK}"/>` +
    `<ellipse cx="30" cy="50" rx="12" ry="5" fill="#e63946" ${L}/><ellipse cx="30" cy="48.5" rx="7" ry="2.5" fill="#ff7b86"/>`);
  I.anker = svg(cable + `<path d="M32 13 V40" ${L} stroke="#8a919c" stroke-width="3"/><circle cx="32" cy="13" r="3" fill="${DARK}"/>` +
    `<path d="M12 40 H52" ${L} stroke="#ffb703" stroke-width="5"/><path d="M12 40 H52" fill="none" stroke="#18202e" stroke-width="0.8"/><path d="M12 40 V46 M52 40 V46" ${L} stroke-width="3"/>`);
  const chair = (w, seats, extra = "") => {
    const x0 = 32 - w / 2;
    let s = cable + `<path d="M32 13 V30" ${L} stroke="#8a919c" stroke-width="3"/><circle cx="32" cy="13" r="3" fill="${DARK}"/>`;
    s += `<path d="M${x0} 30 H${x0 + w} M${x0} 30 V52 M${x0 + w} 30 V52" fill="none" ${L} stroke="#8a919c" stroke-width="2.5"/>`;
    s += `<rect x="${x0}" y="34" width="${w}" height="10" rx="2" fill="#3a86ff" ${L}/><rect x="${x0 - 2}" y="44" width="${w + 4}" height="6" rx="2" fill="#2a63c4" ${L}/>`;
    for (let i = 1; i < seats; i++) s += `<path d="M${x0 + (w * i) / seats} 35 V49" stroke="#1d3f7a" stroke-width="1.5"/>`;
    return svg(s + extra);
  };
  I.sessel2 = chair(26, 2, `<path d="M8 58 L14 52 M50 52 L56 58" stroke="#ef5b5b" stroke-width="2.5" stroke-linecap="round"/>`);
  I.sessel6 = chair(52, 6, [14, 26, 38, 50].map((x) => `<path d="M${x} 33 q-3 -4 0 -8 q3 -4 0 -8" fill="none" stroke="#ff8c42" stroke-width="2" stroke-linecap="round"/>`).join(""));
  I.katapult = svg(`<path d="M8 56 H48 M14 56 L26 36 L38 56" fill="none" ${L} stroke="${WOOD}" stroke-width="4"/><circle cx="12" cy="56" r="4" fill="${DARK}"/><circle cx="44" cy="56" r="4" fill="${DARK}"/>` +
    `<path d="M26 38 L52 12" ${L} stroke="${WOOD}" stroke-width="4"/><path d="M46 8 Q54 2 60 10 L54 16 Z" fill="#7b5a3c" ${L}/>` +
    `<circle cx="56" cy="5" r="3.2" fill="#ffd8b0" ${L} stroke-width="1.2"/>` + spark(40, 6, 3) + spark(60, 22, 2.5));
  I.teleport = svg(`<ellipse cx="32" cy="34" rx="20" ry="26" fill="#3c096c" ${L}/><ellipse cx="32" cy="34" rx="14" ry="20" fill="#7b2cbf"/><ellipse cx="32" cy="34" rx="8" ry="12" fill="#c77dff"/>` +
    `<ellipse cx="32" cy="60" rx="22" ry="3" fill="#8a919c"/>` + spark(10, 12, 3.5, "#e0aaff") + spark(54, 10, 3, "#e0aaff") + spark(56, 44, 2.5, "#e0aaff") +
    `<rect x="40" y="50" width="20" height="9" rx="2" fill="#ffd166" ${L} stroke-width="1.2"/><path d="M43 55 H57" stroke="#18202e" stroke-width="1.2"/>`);
  I.wurmloch = svg(`<circle cx="32" cy="32" r="28" fill="#10002b" ${L}/>` +
    `<path d="M32 32 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 8 a12 12 0 1 1 -12 -12 a16 16 0 1 1 16 16 a20 20 0 1 1 -20 -20" fill="none" stroke="#9d4edd" stroke-width="2.5" stroke-linecap="round"/>` +
    spark(12, 14, 2, "#ffffff") + spark(52, 50, 2, "#ffffff") + spark(50, 12, 1.6, "#ffffff"));

  for (const k of Object.keys(I)) I[k] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(I[k]);
  return I;
})();
