// Static game content: notes, shredders, upgrades, achievements.
"use strict";

const NOTE_LIBRARY = [
  { subject: "Math", title: "Quadratic formula", text: "x = (-b ± √(b² - 4ac)) / 2a. The discriminant tells you how many real roots. Do NOT forget the ± again." },
  { subject: "Math", title: "Derivatives cheat sheet", text: "d/dx sin x = cos x, d/dx cos x = -sin x, chain rule: f(g(x))' = f'(g(x))·g'(x). Product rule: (uv)' = u'v + uv'." },
  { subject: "Math", title: "Pythagoras", text: "a² + b² = c². Only for right triangles. Teacher drew a triangle that looked like a pizza slice." },
  { subject: "Math", title: "Integrals", text: "∫ x^n dx = x^(n+1)/(n+1) + C. Never forget the + C. The + C is life." },
  { subject: "Biology", title: "Mitochondria", text: "The mitochondria is the powerhouse of the cell. It makes ATP through cellular respiration. This will be on the test, apparently." },
  { subject: "Biology", title: "Photosynthesis", text: "6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂. Chlorophyll absorbs red and blue light, reflects green." },
  { subject: "Biology", title: "DNA basics", text: "A pairs with T, C pairs with G. Double helix. Watson, Crick, and (do not forget) Rosalind Franklin." },
  { subject: "Biology", title: "Mitosis phases", text: "Prophase, Metaphase, Anaphase, Telophase. PMAT. Pee on the MAT. That is how I remember it. Sorry." },
  { subject: "History", title: "French Revolution", text: "1789. Storming of the Bastille on 14 July. Liberté, égalité, fraternité. Lots of guillotines afterwards." },
  { subject: "History", title: "Roman Empire", text: "27 BC Augustus becomes first emperor. 476 AD Western Empire falls. Aqueducts, roads, concrete, drama." },
  { subject: "History", title: "Industrial Revolution", text: "Started in Britain ~1760. Steam engine, textile factories, coal. Cities grew very fast and very dirty." },
  { subject: "History", title: "Cold War", text: "1947–1991. USA vs USSR. Space race, arms race, Berlin Wall (1961–1989). No direct war, many proxy wars." },
  { subject: "Chemistry", title: "Periodic table", text: "Groups = columns, periods = rows. Noble gases do not react. Alkali metals explode in water (do not try)." },
  { subject: "Chemistry", title: "Moles", text: "1 mol = 6.022 × 10²³ particles. Avogadro. n = m / M. Not the animal. Stop drawing the animal." },
  { subject: "Chemistry", title: "pH scale", text: "pH < 7 acidic, 7 neutral, > 7 basic. pH = -log[H⁺]. Lemon juice ≈ 2, bleach ≈ 13." },
  { subject: "Physics", title: "Newton's laws", text: "1) Inertia. 2) F = m·a. 3) Every action has an equal and opposite reaction. Apple optional." },
  { subject: "Physics", title: "Energy", text: "E_kin = ½mv², E_pot = mgh. Energy is conserved. My motivation is not." },
  { subject: "Physics", title: "Ohm's law", text: "U = R · I. Voltage equals resistance times current. URI, like a web address. Nice." },
  { subject: "Physics", title: "Relativity", text: "E = mc². Time slows down when you move fast. Explains why this lecture feels infinite." },
  { subject: "Language", title: "Irregular verbs", text: "go – went – gone, see – saw – seen, write – wrote – written, eat – ate – eaten. Practice 10 a day." },
  { subject: "Language", title: "Essay structure", text: "Introduction with thesis, three body paragraphs with evidence, conclusion that does not just repeat the intro." },
  { subject: "Language", title: "Shakespeare", text: "Hamlet: to be or not to be. Iambic pentameter = 10 syllables, da-DUM ×5. Everyone dies at the end." },
  { subject: "Geography", title: "Plate tectonics", text: "Convergent, divergent, transform boundaries. Mountains, rifts, earthquakes. Pangaea was one big continent." },
  { subject: "Geography", title: "Climate zones", text: "Tropical, dry, temperate, continental, polar. Köppen classification. The classroom is its own polar zone." },
  { subject: "CS", title: "Big-O", text: "O(1) constant, O(log n) binary search, O(n) loop, O(n²) nested loop. Bubble sort is O(n²), so avoid it." },
  { subject: "CS", title: "Recursion", text: "To understand recursion, first understand recursion. Always have a base case or you get a stack overflow." },
  { subject: "CS", title: "Binary", text: "1010 = 10, 1111 = 15, 1 byte = 8 bits. There are 10 kinds of people: those who know binary and those who do not." },
  { subject: "Economics", title: "Supply & demand", text: "Price goes up → demand goes down, supply goes up. Equilibrium where the curves cross. Draw the X." },
  { subject: "Economics", title: "Inflation", text: "General rise in prices. Measured with CPI. Central banks raise interest rates to fight it." },
  { subject: "Philosophy", title: "Descartes", text: "Cogito, ergo sum. I think, therefore I am. I study, therefore I am tired." },
  { subject: "Music", title: "Circle of fifths", text: "C G D A E B F#. Each step adds one sharp. Going the other way adds flats: F Bb Eb Ab." },
  { subject: "Art", title: "Color theory", text: "Primary: red, yellow, blue. Complementary colors are opposite on the wheel. Warm vs cool colors." },
];

const SUBJECT_COLORS = {
  Math: "#fff6a8", Biology: "#c9f5c0", History: "#ffd9a8", Chemistry: "#c8e9ff",
  Physics: "#e3d4ff", Language: "#ffd1dc", Geography: "#d4f1e6", CS: "#e6e6e6",
  Economics: "#f7e2c0", Philosophy: "#f0e0ff", Music: "#ffe4f2", Art: "#fff0cc",
  Personal: "#fffdf5", Gift: "#ffe9b0", Boss: "#ffb3b3",
};

// Auto shredders. cps = shreds per second for one unit.
const SHREDDERS = [
  { id: "cat",       name: "Bored Cat",            icon: "🐈", baseCost: 15,     cps: 0.1,    desc: "Knocks notes off the desk and chews them." },
  { id: "sibling",   name: "Little Sibling",       icon: "🧒", baseCost: 100,    cps: 1,      desc: "Tears up anything with writing on it." },
  { id: "dog",       name: "Homework-Eating Dog",  icon: "🐕", baseCost: 1100,   cps: 8,      desc: "The excuse is now real." },
  { id: "office",    name: "Office Shredder",      icon: "🗄️", baseCost: 12000,  cps: 47,     desc: "Classic strip-cut. Jams sometimes." },
  { id: "crosscut",  name: "Cross-Cut Shredder",   icon: "✂️", baseCost: 130000, cps: 260,    desc: "Tiny confetti. Nobody can read your doodles now." },
  { id: "chipper",   name: "Wood Chipper",         icon: "🌲", baseCost: 1.4e6,  cps: 1400,   desc: "Overkill? Never." },
  { id: "furnace",   name: "Exam Incinerator",     icon: "🔥", baseCost: 2e7,    cps: 7800,   desc: "Burns notes at 451 °F." },
  { id: "teacher",   name: "Tired Teacher",        icon: "🧑‍🏫", baseCost: 3.3e8, cps: 44000, desc: "Confiscates and destroys notes passed in class." },
  { id: "blackhole", name: "Paper Black Hole",     icon: "🕳️", baseCost: 5.1e9,  cps: 260000, desc: "Spaghettifies entire binders." },
  { id: "forget",    name: "Summer Break",         icon: "🏖️", baseCost: 7.5e10, cps: 1.6e6, desc: "Erases all knowledge from existence." },
];

// Click power upgrades and multiplier upgrades. Effects are applied in game.js.
// type: click (adds base click damage), clickMult, shredderMult (target id), globalMult, friendBonus, critChance
const UPGRADES = [
  { id: "nails",     name: "Long Fingernails",    icon: "💅", cost: 50,     type: "click", value: 1,   desc: "+1 tear power." },
  { id: "ruler",     name: "Sharp Ruler",          icon: "📏", cost: 400,    type: "click", value: 4,   desc: "+4 tear power." },
  { id: "coffee",    name: "Triple Espresso",      icon: "☕", cost: 2500,   type: "clickMult", value: 2, desc: "Tear power ×2." },
  { id: "scissors",  name: "Safety Scissors",      icon: "✂️", cost: 15000,  type: "click", value: 40,  desc: "+40 tear power." },
  { id: "rage",      name: "Exam Rage",            icon: "😤", cost: 1e5,    type: "clickMult", value: 2, desc: "Tear power ×2." },
  { id: "pct",       name: "Tear Power +1% of SPS", icon: "🔗", cost: 5e5,   type: "clickSps", value: 0.01, desc: "Each tear also adds 1% of your shreds/sec." },
  { id: "katana",    name: "Pencil Katana",        icon: "🗡️", cost: 3e6,    type: "clickMult", value: 3, desc: "Tear power ×3." },
  { id: "pct2",      name: "Synergy Notes",        icon: "🧠", cost: 5e7,    type: "clickSps", value: 0.02, desc: "Each tear adds another 2% of shreds/sec." },
  { id: "lucky",     name: "Lucky Eraser",         icon: "🍀", cost: 8000,   type: "critChance", value: 0.05, desc: "5% chance per tear to deal 10× damage." },
  { id: "lucky2",    name: "Golden Eraser",        icon: "✨", cost: 8e6,    type: "critChance", value: 0.07, desc: "+7% critical tear chance." },
  { id: "group1",    name: "Study Group Chat",     icon: "💬", cost: 5000,   type: "friendBonus", value: 0.05, desc: "+5% friend bonus per online friend." },
  { id: "group2",    name: "Shared Google Doc",    icon: "📄", cost: 5e6,    type: "friendBonus", value: 0.10, desc: "+10% friend bonus per online friend." },
  { id: "highlight", name: "Highlighter Overdose", icon: "🖍️", cost: 2e5,    type: "globalMult", value: 1.5, desc: "All production ×1.5." },
  { id: "allnight",  name: "All-Nighter",          icon: "🌙", cost: 2e8,    type: "globalMult", value: 2,  desc: "All production ×2." },
  { id: "finals",    name: "Finals Week",          icon: "📚", cost: 2e10,   type: "globalMult", value: 2,  desc: "All production ×2." },
];

// Each shredder gets ×2 upgrades at 10, 25, 50, 100 owned.
const SHREDDER_UPGRADE_TIERS = [
  { need: 10,  costMult: 10,   label: "Sharpened" },
  { need: 25,  costMult: 100,  label: "Turbo" },
  { need: 50,  costMult: 2000, label: "Overclocked" },
  { need: 100, costMult: 1e5,  label: "Legendary" },
];
for (const s of SHREDDERS) {
  SHREDDER_UPGRADE_TIERS.forEach((tier, i) => {
    UPGRADES.push({
      id: `${s.id}_t${i}`, name: `${tier.label} ${s.name}`, icon: s.icon,
      cost: s.baseCost * tier.costMult, type: "shredderMult", target: s.id, value: 2, need: tier.need,
      desc: `${s.name} production ×2. Requires ${tier.need} owned.`,
    });
  });
}

const ACHIEVEMENTS = [
  { id: "first",    name: "First Tear",          desc: "Shred your first note.",                 check: (s) => s.stats.notesShredded >= 1 },
  { id: "n100",     name: "Paper Trail",         desc: "Shred 100 notes.",                       check: (s) => s.stats.notesShredded >= 100 },
  { id: "n1000",    name: "Clean Desk Policy",   desc: "Shred 1,000 notes.",                     check: (s) => s.stats.notesShredded >= 1000 },
  { id: "own",      name: "Personal Touch",      desc: "Shred a note you wrote yourself.",       check: (s) => s.stats.ownShredded >= 1 },
  { id: "gift",     name: "Return to Sender",    desc: "Shred a note a friend threw at you.",    check: (s) => s.stats.giftsShredded >= 1 },
  { id: "throw",    name: "Paper Airplane",      desc: "Throw a note at a friend.",              check: (s) => s.stats.giftsSent >= 1 },
  { id: "boss",     name: "Exam Survivor",       desc: "Help destroy a Final Exam.",             check: (s) => s.stats.bossesBeaten >= 1 },
  { id: "boss10",   name: "Dean's List",         desc: "Help destroy 10 Final Exams.",           check: (s) => s.stats.bossesBeaten >= 10 },
  { id: "sps100",   name: "Shredding Machine",   desc: "Reach 100 shreds per second.",           check: (s, g) => g.sps >= 100 },
  { id: "sps1e4",   name: "Paper Tornado",       desc: "Reach 10,000 shreds per second.",        check: (s, g) => g.sps >= 1e4 },
  { id: "sps1e6",   name: "Library Destroyer",   desc: "Reach 1,000,000 shreds per second.",     check: (s, g) => g.sps >= 1e6 },
  { id: "grad",     name: "Graduated",           desc: "Graduate for the first time.",           check: (s) => s.diplomas > 0 },
  { id: "friends",  name: "Study Group",         desc: "Play with at least 2 friends at once.",  check: (s, g) => g.friendsOnline >= 2 },
  { id: "crit",     name: "Critical Hit",        desc: "Land a critical tear.",                  check: (s) => s.stats.crits >= 1 },
];
