// Game content: slopes, tools, groomers, lifts, upgrades, trophies, jokes.
// Most balance and humour changes go here. Never change an `id`: saves use it.
"use strict";

// Slopes are the levels. `haerte` divides all grooming power (tool and staff).
// `ticket` is the price per skier, `wear` is the wear in quality units per second.
const PISTEN = [
  { id: "idiot",     name: "Idiotenhügel",                     farbe: "#3fae49", marke: "grün",    ticket: 1,     wear: 0.22, haerte: 1, preis: 1, cost: 0,
    desc: "Drei Meter Gefälle. Trotzdem fahren hier jeden Tag zwölf Leute in den Zaun." },
  { id: "familie",   name: "Familienabfahrt „Bambini“",        farbe: "#2f7fe0", marke: "blau",    ticket: 3,    wear: 0.32, haerte: 8, preis: 1.5, cost: 1000,
    desc: "Kinder in Pizza-Stellung, Eltern mit Glühwein. Beide Gruppen sind gefährlich." },
  { id: "rot",       name: "Rote Piste „Oberschenkelbrenner“", farbe: "#e03b3b", marke: "rot",     ticket: 9,   wear: 0.45, haerte: 64, preis: 2.25, cost: 5000000,
    desc: "Nach der Hälfte brennen die Oberschenkel. Nach der zweiten Hälfte der Rest." },
  { id: "schwarz",   name: "Schwarze Piste „Der Abgrund“",     farbe: "#1b1b1f", marke: "schwarz", ticket: 27,  wear: 0.6,  haerte: 510, preis: 3.4, cost: 30000000000,
    desc: "Steiler als die Treppe zur Hütte. Mit Fangnetz. Meistens." },
  { id: "buckel",    name: "Buckelpiste „Meniskus“",           farbe: "#7a3fd0", marke: "lila",    ticket: 81, wear: 0.8,  haerte: 4100, preis: 5, cost: 60000000000000,
    desc: "Die Buckel sind Absicht. Sagt der Chef. Der Orthopäde im Tal sagt Danke." },
  { id: "gletscher", name: "Gletscher „Ewiges Eis (Stand: heute)“", farbe: "#38b6c9", marke: "türkis", ticket: 240, wear: 1.0, haerte: 3.3e4, preis: 7.6, cost: 5000000000000000,
    desc: "Schrumpft jedes Jahr um einen Parkplatz. Bitte zügig präparieren." },
  { id: "weltcup",   name: "Weltcup-Abfahrt „Die Todeswand“",  farbe: "#f0a020", marke: "gold",    ticket: 730, wear: 1.3,  haerte: 2.6e5, preis: 11, cost: 200000000000000000,
    desc: "Die Jury misst die Kord-Rillen mit dem Lineal. Ein Millimeter zu viel, und alle buhen." },
];

// The tool you swipe with. Bought in order; each one replaces the last.
// `power`: quality per cell you swipe over (before `haerte`). `radius`: in cells.
const WERKZEUGE = [
  { id: "kamm",      name: "Taschenkamm",                 icon: "🪮", cost: 0,      power: 0.07,  radius: 0.3,  laut: ["kämm", "kämm kämm", "*kämm*"],
    desc: "Von Opa geerbt. Fehlen drei Zinken. Riecht nach Pomade." },
  { id: "buerste",   name: "Rundbürste",                  icon: "🪥", cost: 40,     power: 0.4,   radius: 0.4,  laut: ["bürst", "föhn föhn", "*bürst*"],
    desc: "Gibt der Piste Volumen. Die Piste wollte kein Volumen." },
  { id: "gabel",     name: "Grillgabel",                  icon: "🍴", cost: 560,    power: 1.31,   radius: 0.5,  laut: ["pieks", "kratz", "*schab*"],
    desc: "Wurde nie zurückgegeben. Hat noch Soße vom Mittwoch dran." },
  { id: "rechen",    name: "Laubrechen",                  icon: "🍂", cost: 7840,   power: 4.31,     radius: 0.7,  laut: ["rech", "rech rech", "*raschel*"],
    desc: "Eigentlich fürs Laub. Der Hausmeister sucht ihn schon." },
  { id: "schieber",  name: "Schneeschieber",              icon: "🧹", cost: 1.1e5,    power: 14,   radius: 0.9,  laut: ["schieb", "*schrapp*", "uff"],
    desc: "Endlich ein Werkzeug, das für Schnee gedacht ist. Zufall." },
  { id: "teppich",   name: "Teppichkehrer",               icon: "🧽", cost: 1.5e6,    power: 47,    radius: 1.0,  laut: ["rattert", "*klacker*", "kehr kehr"],
    desc: "Macht perfekte Kord-Optik. Funktioniert auch im Wohnzimmer. Leider." },
  { id: "maeher",    name: "Rasenmäher mit Schneeketten", icon: "🌀", cost: 2.2e7,  power: 150,    radius: 1.1,  laut: ["BRRRM", "*knatter*", "RASEN!"],
    desc: "Mäht den Schnee auf 3 cm. Der Nachbar ruft schon die Polizei." },
  { id: "aufsitz",   name: "Aufsitzmäher „Turbo-Toni“",   icon: "🚜", cost: 3e8,  power: 510,   radius: 1.3,  laut: ["TÖFF TÖFF", "*brumm*", "Vollgas!"],
    desc: "Mit Getränkehalter und Flammen-Aufklebern. 7 km/h Spitze." },
  { id: "quad",      name: "Quad mit Bettgestell",        icon: "🏍️", cost: 4.2e9,  power: 1690,   radius: 1.5,  laut: ["WRUMM", "*klapper*", "Lattenrost!"],
    desc: "Hinten hängt ein Lattenrost als Egge. IKEA-Modell „SNÖPIST“." },
  { id: "traktor",   name: "Traktor vom Nachbarbauern",   icon: "🚜", cost: 5.9e10,   power: 5570,  radius: 1.7,  laut: ["TUCKER", "*Muh*", "Diesel!"],
    desc: "Bauer Huber leiht ihn gern. Gegen 3 Kisten Bier und dein Erstgeborenes." },
  { id: "altraupe",  name: "Pistenraupe, Baujahr 1987",   icon: "❄️", cost: 8.3e11,   power: 1.8e4,  radius: 1.9,  laut: ["RATTER", "*Modern Talking*", "Kassette!"],
    desc: "Kassettenradio inklusive. Es läuft nur Modern Talking. Für immer." },
  { id: "winde",     name: "Raupe mit Seilwinde",         icon: "⛓️", cost: 1.2e13, power: 6.1e4, radius: 2.1,  laut: ["ZIIIEH", "*Seil spannt*", "Hält!"],
    desc: "Hängt an einem Seil am Gipfel. Das Seil hat einen Riss. Egal." },
  { id: "finisher",  name: "Raupe mit Fräse und Finisher", icon: "⚙️", cost: 1.6e14, power: 2e5, radius: 2.3,  laut: ["FRÄÄÄS", "*Kord!*", "Perfekt."],
    desc: "Mit GPS-Schneehöhenmessung. Das GPS zeigt dich in Paderborn." },
  { id: "kiraupe",   name: "Autonome KI-Raupe",           icon: "🤖", cost: 2.3e15,   power: 6.6e5,   radius: 2.5,  laut: ["beep", "*berechnet*", "Ich bin Kord."],
    desc: "Hat ein Bewusstsein entwickelt. Will jetzt Urlaub. Am Strand." },
  { id: "laser",     name: "Orbitaler Pistenlaser",       icon: "🛰️", cost: 3.2e16, power: 2.2e6,   radius: 3.0,  laut: ["PEW", "*ZZZAP*", "PEW PEW"],
    desc: "Präpariert aus 400 km Höhe. Die NASA hat Fragen. Wir haben Kord." },
];

// Staff: groom the slope by themselves (also while the app is closed).
// `power` is quality per second for the whole slope, before `haerte`.
const PERSONAL = [
  { id: "rentner",    name: "Rentner mit Rechen",         icon: "👴", baseCost: 18,     power: 0.05,  desc: "Hat Zeit. Hat Meinungen. Hat einen Rechen von 1962." },
  { id: "praktikant", name: "450er",                      icon: "🧑", baseCost: 430, power: 0.25,  desc: "Minijob, 450 € im Monat. Arbeitet genau so viel, wie 450 € im Monat wert sind." },
  { id: "pinguin",    name: "Pinguin-Kolonne",            icon: "🐧", baseCost: 1.1e4,   power: 1.25,   desc: "Watscheln die Piste platt. Wollen dafür nur Fisch. Und Respekt." },
  { id: "kanone",     name: "Schneekanone „Lars“",        icon: "❄️", baseCost: 3.1e5,    power: 6.25,    desc: "Schießt Kunstschnee. Hat auch schon mal einen Snowboarder getroffen. Absichtlich." },
  { id: "hausmeister",name: "Hausmeister mit Laubbläser", icon: "🍃", baseCost: 9.5e6,    power: 31,   desc: "Bläst um 6 Uhr früh. Immer. Auch wenn kein Schnee liegt." },
  { id: "berta",      name: "Pistenraupe „Berta“",        icon: "❄️", baseCost: 3.1e8,  power: 160,   desc: "Fährt seit 1994. Hat mehr Stunden als der Fahrer. Hat auch mehr Charme." },
  { id: "flotte",     name: "Raupen-Flotte mit Fahrern",  icon: "❄️", baseCost: 1.1e10,  power: 780,  desc: "Zwölf Raupen, ein Funkkanal, null Disziplin. „Berta, du hast Vorfahrt.“" },
  { id: "drohnen",    name: "Drohnenschwarm",             icon: "🛸", baseCost: 4.2e11,  power: 3910, desc: "Präpariert im Formationsflug. Zeigt nachts „SKI HEIL“ am Himmel." },
  { id: "yeti",       name: "Yeti (Minijob)",             icon: "👣", baseCost: 1.7e13,   power: 2e4, desc: "520 € im Monat, keine Fragen. Nur Fotos verboten. Im Ernst, keine Fotos." },
  { id: "wettergott", name: "Wettergott (verbeamtet)",    icon: "⛈️", baseCost: 7.6e14,   power: 9.8e4, desc: "Macht Schnee auf Antrag. Bearbeitungszeit: 6 bis 8 Wochen." },
  { id: "ingenieure", name: "Tüftler-Club aus dem Dorf",    icon: "🧑‍🔧", baseCost: 3.6e16, power: 4.9e5, desc: "Bauen in der Garage eine Raupe aus Kabelbindern und Panzertape. Sie läuft. Keiner weiß, warum." },
  { id: "schneemann", name: "Schneemann-Gewerkschaft",    icon: "⛄", baseCost: 1.9e18,   power: 2.4e6, desc: "Streikt bei über 0 °C. Fordert mehr Karotten. Bekommt mehr Karotten." },
];

// Lifts bring skiers. More lifts = more money, but also more wear.
// `cap` is skiers per second.
const LIFTE = [
  { id: "leine",    name: "Schlepplift aus Wäscheleine", icon: "🪢", baseCost: 12,     cap: 0.12,   desc: "Mit Wäscheklammern. Bitte keine Socken mitnehmen." },
  { id: "teller",   name: "Tellerlift",                  icon: "🍽️", baseCost: 220,    cap: 0.72,    desc: "Klemm dir den Teller zwischen die Beine und bete." },
  { id: "anker",    name: "Ankerlift",                   icon: "⚓", baseCost: 4200,   cap: 4.32,    desc: "Zu zweit. Immer mit dem größten Menschen der Welt. Du hängst in der Luft." },
  { id: "sessel2",  name: "Zweier-Sessellift ohne Bügel", icon: "💺", baseCost: 8.8e4,   cap: 26,     desc: "Bügel kostet extra. Festhalten ist kostenlos." },
  { id: "sessel6",  name: "Sechser-Sessel mit Sitzheizung", icon: "🛋️", baseCost: 2e6, cap: 160,  desc: "Die Sitzheizung ist so gut, dass keiner mehr aussteigen will." },
  { id: "gondel",   name: "Gondelbahn",                  icon: "🚡", baseCost: 4.9e7,    cap: 930,   desc: "Mit WLAN. Das Passwort steht nur in der Gipfelstation. Auf Ladinisch." },
  { id: "pendel",   name: "Pendelbahn mit Après-Ski-Bar", icon: "🚠", baseCost: 1.3e9, cap: 5600,  desc: "Unten steigen 80 Leute ein. Oben steigen 80 Leute aus. Andere Leute." },
  { id: "katapult", name: "Menschenkatapult",            icon: "💥", baseCost: 3.7e10,  cap: 3.4e4,  desc: "Schneller als jeder Lift. Die Landung ist nicht im Ticketpreis enthalten." },
  { id: "teleport", name: "Teleporter (TÜV ausstehend)", icon: "🌀", baseCost: 1.1e12,   cap: 2e5, desc: "Kommt meistens oben an. Ein Holländer ist seit Dienstag in Bielefeld." },
  { id: "wurmloch", name: "Wurmloch-Lift",               icon: "🕳️", baseCost: 3.8e13,   cap: 1.2e6,  desc: "Du kommst oben an, bevor du unten eingestiegen bist. Die Kasse auch." },
  { id: "rakete",   name: "Raketen-Shuttle",             icon: "🚀", baseCost: 1.4e15, cap: 7.3e6,  desc: "Startet vom Parkplatz. Landet auf dem Gipfel. Die Kühe haben Angst." },
];

// One-time upgrades. Types:
//   toolMult (tool power ×), toolRadius (+cells), helperMult (staff power ×), ticketMult (ticket ×),
//   liftMult (skiers ×), wearMult (wear ×, below 1 = less), groomPay (pay for grooming ×),
//   rescueMult (rescue tips ×), bahnMult (whole-run bonus ×), flakeRate (golden flakes more often ×)
// `req`: optional { tool: id } or { piste: id } that must be reached first.
const UPGRADES = [
  { id: "zinken",     name: "Zinken nachschleifen",        icon: "🔧", cost: 60,     type: "toolMult",   value: 2,    desc: "Opas Kamm, frisch geschärft. Werkzeug ×2." },
  { id: "pomade",     name: "Haarpomade auf der Piste",    icon: "💈", cost: 250,    type: "groomPay",   value: 2,    desc: "Glänzt wie ein Schlagersänger. Geld fürs Präparieren ×2." },
  { id: "kaffee",     name: "Filterkaffee für alle",       icon: "☕", cost: 900,    type: "helperMult", value: 1.5,    desc: "Aus der Thermoskanne von 1979. Personal ×1,5." },
  { id: "schild",     name: "Schild „Bitte nicht stürzen“", icon: "🪧", cost: 1500,  type: "wearMult",   value: 0.85, desc: "Hat genau nichts gebracht. Trotzdem 15 % weniger Abnutzung. Placebo." },
  { id: "gluehwein",  name: "Glühwein-Stand",              icon: "🍷", cost: 4000,   type: "ticketMult", value: 1.5,  desc: "Ab 10 Uhr morgens. Ticketpreis ×1,5. Fahrstil ×0,5." },
  { id: "schlager",   name: "Schlager in Dauerschleife",   icon: "🎶", cost: 9000,   type: "liftMult",   value: 1.5,  desc: "„Layla“ auf 110 dB. Es kommen mehr Leute. Warum, weiß niemand." },
  { id: "bahn",       name: "Kord-Diplom (IHK)",           icon: "📜", cost: 15000,  type: "bahnMult",   value: 3,    desc: "Offiziell geprüfte Bahn-Präparation. Bonus für ganze Bahnen ×3." },
  { id: "bergwacht",  name: "Bergwacht mit Schnaps",       icon: "🚑", cost: 30000,  type: "rescueMult", value: 1.5,  desc: "Gestürzte geben 50 % mehr Trinkgeld. Liegt am Schnaps." },
  { id: "handschuh",  name: "Beheizte Arbeitshandschuhe",  icon: "🧤", cost: 6e4,    type: "toolMult",   value: 2,    req: { tool: "rechen" }, desc: "Endlich spürst du deine Finger wieder. Werkzeug ×2." },
  { id: "gewerkschaft", name: "Tarifvertrag fürs Personal", icon: "🤝", cost: 2.5e5, type: "helperMult", value: 1.5,   desc: "Jetzt mit Weihnachtsgeld (ein Lebkuchen). Personal ×1,5." },
  { id: "huette",     name: "Après-Ski-Hütte „Zur Schneeflocke“", icon: "🛖", cost: 8e5, type: "ticketMult", value: 2, req: { piste: "familie" }, desc: "Mit Schlager-DJ auf Kassette. Ticketpreis ×2." },
  { id: "flocken",    name: "Wetter-App mit Premium-Abo",  icon: "📱", cost: 2e6,    type: "flakeRate",  value: 1.6,  desc: "Goldene Schneeflocken kommen öfter. 4,99 € im Monat. Gekündigt wird nie." },
  { id: "sitzheiz",   name: "Sitzheizung im Sessellift",   icon: "🔥", cost: 6e6,    type: "liftMult",   value: 1.5,  req: { piste: "rot" }, desc: "Keiner will mehr aussteigen. Also fahren alle zweimal. Skifahrer ×1,5." },
  { id: "wachs",      name: "Skiwachs für alle (gratis)",  icon: "🕯️", cost: 2e7,   type: "wearMult",   value: 0.8,  desc: "Gewachste Ski gleiten, statt zu kratzen. 20 % weniger Abnutzung." },
  { id: "dieselduft", name: "Diesel-Duftbaum",             icon: "🌲", cost: 6e7,    type: "toolMult",   value: 3,    req: { tool: "aufsitz" }, desc: "Motivation durch Abgase. Werkzeug ×3." },
  { id: "schnitzel",  name: "Schnitzel so groß wie ein Ski", icon: "🍖", cost: 2e8,  type: "helperMult", value: 2,    req: { piste: "rot" }, desc: "Personal isst, Personal arbeitet. Personal ×2." },
  { id: "influencer", name: "Ski-Influencerin @powderprinzessin", icon: "🤳", cost: 9e8, type: "ticketMult", value: 2, req: { piste: "schwarz" }, desc: "„Link in Bio“. Ticketpreis ×2. Ihr Hund hat mehr Follower als das Skigebiet." },
  { id: "kunstschnee", name: "Kunstschnee mit Glitzer",    icon: "✨", cost: 4e9,    type: "groomPay",   value: 4,    desc: "Glitzert wie ein Einhorn. Kostet wie ein Einhorn. Geld fürs Präparieren ×4." },
  { id: "funk",       name: "Funkgeräte, die funktionieren", icon: "📻", cost: 1.5e10, type: "helperMult", value: 1.5,  desc: "Endlich weiß Berta, wo die anderen Raupen sind. Personal ×1,5." },
  { id: "pid",        name: "Schneehöhen-Sensor mit Bluetooth", icon: "📈", cost: 6e10, type: "wearMult",   value: 0.75, req: { piste: "buckel" }, desc: "Meldet jede Delle ans Handy. Das Handy meldet sie an niemanden. Abnutzung −25 %." },
  { id: "laserlinie", name: "Laser-Linien für den Kord",   icon: "📐", cost: 2.5e11, type: "toolMult",   value: 4,    req: { tool: "winde" }, desc: "Jede Rille exakt 2,5 cm. Werkzeug ×4." },
  { id: "dj",         name: "DJ auf dem Gipfel",           icon: "🎧", cost: 9e11,   type: "liftMult",   value: 2,    req: { piste: "buckel" }, desc: "Bass-Drop bei jeder Abfahrt. Skifahrer ×2. Lawinengefahr ×10." },
  { id: "goldkord",   name: "Goldener Kord",               icon: "🏅", cost: 5e12,   type: "ticketMult", value: 2.5,  req: { piste: "gletscher" }, desc: "Eingetragenes Markenzeichen. Ticketpreis ×2,5." },
  { id: "yetiversicherung", name: "Yeti-Haftpflicht",      icon: "📋", cost: 3e13,   type: "helperMult", value: 2,    req: { piste: "gletscher" }, desc: "Deckt jetzt auch „Biss“. Personal ×2." },
  { id: "quanten",    name: "Quanten-Kamm",                icon: "🪮", cost: 2e15,   type: "toolMult",   value: 10,   req: { tool: "kiraupe" }, desc: "Kämmt alle Pisten gleichzeitig. Bis jemand hinschaut. Werkzeug ×10." },
  { id: "olympia",    name: "Olympia-Bewerbung",           icon: "🥇", cost: 3e16,   type: "liftMult",   value: 2.5,  req: { piste: "weltcup" }, desc: "Abgelehnt. Aber die Presse war gut. Skifahrer ×2,5." },
  // Bigger tool width.
  { id: "breit1",     name: "Verlängerungsstiel",          icon: "📏", cost: 3500,   type: "toolRadius", value: 0.25, desc: "Ein Besenstiel, mit Tape dran. Werkzeug ist breiter." },
  { id: "breit2",     name: "Ausleger aus Dachlatten",     icon: "🪵", cost: 4e7,    type: "toolRadius", value: 0.35, desc: "TÜV hat gelacht, dann genickt. Werkzeug ist breiter." },
  { id: "breit3",     name: "Hydraulischer Seitenflügel",  icon: "🦾", cost: 8e11,   type: "toolRadius", value: 0.5,  desc: "Wie ein Flugzeug, nur am Boden. Werkzeug ist viel breiter." },
];

// Things that appear on the slope. Tap them away for money. Skiers crash into them.
const HINDERNISSE = [
  { icon: "🧤", name: "Verlorener Handschuh", reward: 8,  text: ["Ein Handschuh. Der andere ist im Lift-Häuschen. Mit einer Notiz: „Hilfe“.", "Ein Handschuh, rechts. Linke Handschuhe gibt es in diesem Skigebiet nicht."] },
  { icon: "🎿", name: "Einzelner Ski",        reward: 12, text: ["Ein Ski ohne Besitzer. Der Besitzer ist im Tal. Mit einem Ski.", "Herrenloser Ski. Er fährt ab jetzt alleine."] },
  { icon: "🪨", name: "Stein",                reward: 6,  text: ["Ein Stein. Den hat der Gletscher vergessen.", "Stein entfernt. Er war älter als das Skigebiet. Und netter."] },
  { icon: "🍺", name: "Bierdose",             reward: 10, text: ["Leere Dose vom Après-Ski. Die Hütte macht um 10 Uhr auf. Morgens.", "Dose eingesammelt. 25 Cent Pfand. Reich!"] },
  { icon: "😴", name: "Schlafender Tourist",  reward: 25, text: ["Er wollte „nur kurz liegen“. Seit 1998.", "Geweckt. Er fragt, wer Kanzler ist. Wir sagen nichts."] },
  { icon: "🐿️", name: "Murmeltier",           reward: 18, text: ["Ein Murmeltier. Es hat dich gesehen. Es pfeift. Alle wissen jetzt Bescheid.", "Das Murmeltier wurde umgesiedelt. Es hat eine Beschwerde eingereicht."] },
  { icon: "🥕", name: "Schneemann-Nase",      reward: 9,  text: ["Eine Karotte. Irgendwo steht ein Schneemann ohne Gesicht.", "Karotte gefunden. Die Schneemann-Gewerkschaft ist informiert."] },
  { icon: "📱", name: "Handy im Schnee",      reward: 30, text: ["Ein Handy. 14 % Akku. 38 verpasste Anrufe von „Mama“.", "Handy gefunden. Die Story ist noch nicht gepostet. Glück gehabt."] },
  { icon: "🧣", name: "Schal von Oma",        reward: 11, text: ["Selbst gestrickt. Er kratzt sogar durch den Schnee.", "Ein Schal, 4 Meter lang. Er hing am Sessellift. Der Besitzer auch."] },
  { icon: "🦆", name: "Verirrte Ente",        reward: 20, text: ["Eine Ente auf 2.000 Metern. Sie weiß auch nicht, warum.", "Die Ente wurde ins Tal gebracht. Sie hat gequakt. Es klang wie „danke“."] },
];

// Comments when a fallen skier gets help.
const RETTUNG = [
  "„Ich bin nicht gestürzt, ich habe den Schnee umarmt.“",
  "„Alles gut, das war Absicht. Für Instagram.“",
  "„Welches Jahr haben wir?“",
  "„Der Buckel war vorher nicht da!“ Doch. Wegen dir.",
  "„Mein Skilehrer hat gesagt, ich bin ein Naturtalent.“",
  "„Ich hab den Kamm-Abdruck im Gesicht. Wer kämmt eine Piste?!“",
  "„Danke. Kannst du meine Würde auch noch suchen?“",
  "„Ich wollte nur kurz ein Foto machen.“",
  "„Der Schnee war rutschiger als erwartet.“ Es ist Schnee.",
  "„Bitte nicht meiner Mutter erzählen.“",
];

// Reviews by slope quality. {name} is a random reviewer.
const BEWERTUNGEN = {
  schlecht: [
    "Jemand hat die Piste mit einem Kamm gemacht. Man sieht noch den Scheitel.",
    "Mein Sohn ist in einem Buckel verschwunden. Wir suchen noch. Sonst nett.",
    "Mehr Löcher als in meinen Socken.",
    "Bin über einen Buckel gesprungen und in Österreich gelandet.",
    "Die Piste sieht aus wie mein Bett am Sonntagmorgen.",
    "Ich habe einen Kammzinken im Ski gefunden. Ernsthaft?",
    "Das ist keine Piste, das ist eine Mondlandschaft mit Liftkasse.",
    "Der Stoßdämpfer meiner Knie hat gekündigt.",
  ],
  mittel: [
    "Ganz okay. Wie lauwarmer Kakao: Man trinkt ihn trotzdem.",
    "Teilweise Kord, teilweise Kartoffelacker. Abwechslungsreich.",
    "Die Buckel haben Charakter. Leider einen schlechten.",
    "Für den Preis okay. Für die Knie nicht.",
    "Man sieht, dass sich jemand bemüht hat. Mit einer Gabel.",
    "Oben super, unten Krater. Wie meine Laune nach dem Après-Ski.",
    "Hab nur einmal geweint. Fortschritt!",
  ],
  gut: [
    "Schöner Kord! Fast so glatt wie der Kopf von unserem Skilehrer.",
    "Die Piste ist besser gebügelt als mein Hemd.",
    "Super präpariert. Ich bin nur zweimal gestürzt, beide Male wegen Glühwein.",
    "Habe meine Oma mitgenommen. Sie fährt jetzt schneller als ich.",
    "So gerade Rillen. Meine Oma hat ihre Cordhose wiedererkannt.",
    "Endlich eine Piste ohne Kammspuren. Gut, fast ohne.",
  ],
  perfekt: [
    "PERFEKTER KORD. Ich habe geweint. Ich habe ein Foto gemacht. Dann wieder geweint.",
    "Kein einziger Buckel. Mein Orthopäde ist arbeitslos.",
    "So glatt, dass sich die Wolken darin spiegeln.",
    "Bester Kord seit Erfindung der Cordhose.",
    "Habe die Piste geheiratet. Hochzeit ist im März, falls es noch Schnee gibt.",
    "Ich war Skilehrer in Kitz. Das hier ist besser. Sagt es niemandem.",
  ],
  sturz: [
    "Bin gestürzt. Keiner hat geholfen. Ein Murmeltier hat gelacht.",
    "Lag 10 Minuten im Schnee. Die Bergwacht kam mit dem Heli und hat ein Selfie gemacht.",
    "Habe einen Abdruck im Schnee hinterlassen. Der ist jetzt eine Sehenswürdigkeit.",
  ],
};
const BEWERTER = [
  "Jürgen aus Wanne-Eickel", "Familie Brömmelkamp", "Ein Holländer (zufrieden)", "Skilehrer Toni", "@powderprinzessin",
  "Gerda, 81", "Kevin (Snowboarder)", "Ein Murmeltier", "Herr Dr. Schuss", "Der Bürgermeister", "Bus-Reisegruppe „Fidele Senioren“",
  "Ein Mann mit Schnurrbart-Mütze", "Anonym (Ski-Hasserin)", "Sven, der nur Après-Ski macht", "Ein verwirrter Pinguin",
];

// Radio messages from the slope crew (toasts every 70–160 s).
const FUNK = [
  "Liftwart Sepp: „Oben ist ein Tourist am Bügel festgefroren. Ich hol den Föhn.“",
  "Liftwart Sepp: „Hat jemand meinen Kamm gesehen? Ach so. Du.“",
  "Bergwacht: „Wir haben einen Snowboarder im Baum. Wieder Kevin.“",
  "Hütte: „Der Glühwein ist alle. Wiederhole: DER GLÜHWEIN IST ALLE.“",
  "Liftwart Sepp: „Die Wäscheleine ist gerissen. Ich nehm jetzt die von meiner Frau.“",
  "Berta (Pistenraupe): „…“ Berta redet nicht. Berta arbeitet.",
  "Skischule: „Wir haben ein Kind verloren. Ach nein, es ist ein Schneemann.“",
  "Kasse: „Ein Mann will mit Bitcoin zahlen. Ich hab ihm einen Teller gegeben.“",
  "Wetterdienst: „Morgen 50 cm Neuschnee. Oder Regen. Oder beides. Wir wissen es nicht.“",
  "Liftwart Sepp: „Der Yeti will Urlaub. Ich hab gesagt, im Sommer.“",
  "Hütte: „DJ fragt, ob er „Layla“ noch mal spielen darf. Zum 40. Mal.“",
  "Bergwacht: „Murmeltier hat einen Handschuh geklaut. Verfolgung läuft.“",
  "Liftwart Sepp: „Kurze Durchsage: Bitte nicht den Teller mitnehmen. Der ist vom Lift.“",
  "450er: „Wo soll ich den Rechen hinlegen?“ – „In den Schnee.“ – „Okay.“",
  "Kasse: „Holländer-Bus ist da. Ich wiederhole: HOLLÄNDER-BUS IST DA.“",
  "Liftwart Sepp: „Hat jemand das Ladekabel vom Teleporter?“",
  "Skischule: „Pizza! PIZZA! Nicht Pommes! PIZZA!“",
  "Bergwacht: „Gestürzter fragt nach WLAN. Ist stabil.“",
  "Liftwart Sepp: „Ist das Funkgerät an? Hallo? HALLO? Ah, ja.“",
  "Hütte: „Jemand hat „Skifoan“ gewünscht. Wir haben ihn rausgeworfen. Dann wieder reingelassen.“",
];

// Short lines while you groom (sometimes).
const KAMM_SPRUECHE = [
  "Der Kamm ist an einem Buckel hängen geblieben.", "Ein Zinken ist abgebrochen. Egal, waren eh zu viele.",
  "Ein Skifahrer fragt, ob du okay bist.", "Der Bürgermeister macht ein Foto. Für die Zeitung. Rubrik „Kurioses“.",
  "Ein Kind zeigt auf dich und lacht.", "Kord in Kammstärke: 0,3 mm. Fast unsichtbar. Fast.",
];

// Random events. Handled in game.js by `id`.
const EREIGNISSE = {
  neuschnee: { name: "❄️ Neuschnee!", text: "40 cm über Nacht. Alles ist weich, alles ist uneben. Präparieren, schnell! Tickets ×2, solange es frisch ist." },
  foehn:     { name: "🌬️ Föhnsturm!", text: "Der Föhn frisst den Schnee. Grüne Flecken überall. Die Kühe freuen sich." },
  bus:       { name: "🚌 Holländer-Bus!", text: "Drei Busse aus Utrecht. Alle in Orange. Viermal so viele Skifahrer, doppelte Abnutzung." },
  kontrolle: { name: "📋 Pistenkontrolle!", text: "Das Landratsamt prüft. Bring die Piste auf 85 % Qualität, bevor die Zeit um ist." },
};

// Golden snowflake bonuses.
const FLOCKEN_BONI = [
  { id: "pulver",  name: "Pulvertag!",          text: "Tickets ×4 für 30 s. Alle reden vom „Powder“, keiner weiß, was es heißt.", dauer: 30 },
  { id: "turbo",   name: "Turbo-Kamm!",         text: "Dein Werkzeug ×10 für 20 s. Hoffentlich hält der Griff.", dauer: 20 },
  { id: "ansturm", name: "Après-Ski-Ansturm!",  text: "Skifahrer ×5 für 25 s. Alle singen. Keiner trifft den Ton.", dauer: 25 },
  { id: "geld",    name: "Lotto-Gewinn der Kasse!", text: "Jemand hat mit einem 500er bezahlt. Und das Wechselgeld vergessen.", dauer: 0 },
];

// Trophies. `check(s, g)` gets the save S and derived values G. Never reuse a removed id.
const ACHIEVEMENTS = [
  { id: "erster",     name: "Erster Strich",          desc: "Kämme die Piste zum ersten Mal.",                 check: (s) => s.stats.groomed >= 1 },
  { id: "bahn",       name: "Durchgezogen",           desc: "Ziehe eine ganze Bahn von oben bis unten.",       check: (s) => s.stats.bahnen >= 1 },
  { id: "bahn100",    name: "Kord-Künstler",          desc: "Ziehe 100 ganze Bahnen.",                         check: (s) => s.stats.bahnen >= 100 },
  { id: "gabel",      name: "Besteck-Profi",          desc: "Präpariere mit einer Grillgabel.",               check: (s) => s.tool >= 2 },
  { id: "raupe",      name: "Endlich eine Raupe",     desc: "Kaufe eine echte Pistenraupe.",                   check: (s) => s.tool >= 10 },
  { id: "laser",      name: "Pew Pew",                desc: "Kaufe den Orbitalen Pistenlaser.",                check: (s) => s.tool >= 14 },
  { id: "rentner",    name: "Rentenkasse",            desc: "Stelle 10 Rentner ein.",                          check: (s, g) => (g.personal.rentner || 0) >= 10 },
  { id: "pinguin",    name: "Frack-Pflicht",          desc: "Besitze 25 Pinguin-Kolonnen.",                    check: (s, g) => (g.personal.pinguin || 0) >= 25 },
  { id: "yeti",       name: "Keine Fotos!",           desc: "Stelle einen Yeti ein.",                          check: (s, g) => (g.personal.yeti || 0) >= 1 },
  { id: "lift",       name: "Wäscheleinen-Imperium",  desc: "Besitze 20 Wäscheleinen-Lifte.",                  check: (s, g) => (g.lifte.leine || 0) >= 20 },
  { id: "gondel",     name: "Hoch hinaus",            desc: "Baue eine Gondelbahn.",                           check: (s, g) => (g.lifte.gondel || 0) >= 1 },
  { id: "skier100",   name: "Kleiner Andrang",        desc: "100 Skifahrer sind deine Piste gefahren.",        check: (s) => s.stats.skier >= 100 },
  { id: "skier1m",    name: "Massentourismus",        desc: "1 Million Skifahrer sind deine Piste gefahren.",  check: (s) => s.stats.skier >= 1e6 },
  { id: "skier1b",    name: "Ganz Holland",           desc: "1 Milliarde Skifahrer. Das sind mehr Holländer, als es gibt.", check: (s) => s.stats.skier >= 1e9 },
  { id: "sturz",      name: "Erste Hilfe",            desc: "Hilf einem gestürzten Skifahrer auf.",            check: (s) => s.stats.rescues >= 1 },
  { id: "sturz50",    name: "Bergwacht-Ehrenmitglied", desc: "Hilf 50 Gestürzten auf.",                        check: (s) => s.stats.rescues >= 50 },
  { id: "muell",      name: "Pistenputz",             desc: "Räume 25 Dinge von der Piste.",                   check: (s) => s.stats.hindernisse >= 25 },
  { id: "flocke",     name: "Goldrausch",             desc: "Fange eine goldene Schneeflocke.",                check: (s) => s.stats.flocken >= 1 },
  { id: "flocke25",   name: "Flockenfänger",          desc: "Fange 25 goldene Schneeflocken.",                 check: (s) => s.stats.flocken >= 25 },
  { id: "kontrolle",  name: "Amtlich glatt",          desc: "Bestehe eine Pistenkontrolle.",                   check: (s) => s.stats.kontrollen >= 1 },
  { id: "perfekt",    name: "Spiegelglatt",           desc: "Bringe die ganze Piste auf 98 % Qualität.",       check: (s, g) => g.quality >= 0.98 },
  { id: "fuenf",      name: "Fünf Sterne",            desc: "Erreiche eine Bewertung von 4,8 Sternen.",        check: (s, g) => g.rating >= 4.8 },
  { id: "einstern",   name: "Ein Stern ist auch ein Stern", desc: "Rutsche unter 1,5 Sterne.",                 check: (s, g) => g.rating < 1.5 },
  { id: "familie",    name: "Bambini-Alarm",          desc: "Eröffne die Familienabfahrt.",                    check: (s) => s.maxPiste >= 1 },
  { id: "schwarz",    name: "Schwarz wie Kaffee",     desc: "Eröffne die Schwarze Piste.",                     check: (s) => s.maxPiste >= 3 },
  { id: "weltcup",    name: "Weltcup-Gastgeber",      desc: "Eröffne die Weltcup-Abfahrt.",                    check: (s) => s.maxPiste >= 6 },
  { id: "mio",        name: "Pistenmillionär",        desc: "Verdiene insgesamt 1 Mio. €.",                    check: (s) => s.allTotal >= 1e6 },
  { id: "mrd",        name: "Schnee-Milliardär",      desc: "Verdiene insgesamt 1 Mrd. €.",                    check: (s) => s.allTotal >= 1e9 },
  { id: "saison",     name: "Saisonende",             desc: "Beende eine Saison.",                             check: (s) => s.stats.saisons >= 1 },
  { id: "weg",        name: "Urlaub vom Urlaub",      desc: "Sei 8 Stunden weg. Die Piste lief trotzdem.",     check: (s) => s.stats.longestAway >= 8 * 3600 },
  { id: "wischen",    name: "Daumen aus Stahl",       desc: "Wische 10 km über die Piste.",                    check: (s) => s.stats.wischMeter >= 10000 },
];

// Shown on the end-of-season dialog.
const SAISON_SPRUECHE = [
  "Der Schnee schmilzt. Die Kühe kommen. Du bekommst goldene Schneeflocken.",
  "Saisonende! Berta geht in Rente. Bis nächste Woche.",
  "Die Lifte stehen still. Der Glühwein ist leer. Die Knie sind kaputt. Gute Saison!",
];
