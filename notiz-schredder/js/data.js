// Spielinhalte: Notizen, Schredder, Upgrades, Trophäen, Sprüche.
"use strict";

const NOTE_LIBRARY = [
  { subject: "Mathe", title: "Mitternachtsformel", text: "x = (-b ± √(b² - 4ac)) / 2a. Heißt so, weil man sie um Mitternacht noch können muss. Ich kann sie um 14 Uhr nicht." },
  { subject: "Mathe", title: "Ableitungen", text: "Kettenregel: äußere mal innere Ableitung. Produktregel: u'v + uv'. Meine Regel: Banknachbar fragen." },
  { subject: "Mathe", title: "Pythagoras", text: "a² + b² = c². Nur im rechtwinkligen Dreieck! Herr Müller hat ein Dreieck gemalt, das aussah wie ein Döner." },
  { subject: "Mathe", title: "Integrale", text: "∫ xⁿ dx = xⁿ⁺¹/(n+1) + C. NIEMALS das + C vergessen. Das + C hat Familie." },
  { subject: "Mathe", title: "Wahrscheinlichkeit", text: "Die Wahrscheinlichkeit, dass ich diese Notiz noch mal lese, liegt bei exakt 0. Q.e.d." },
  { subject: "Bio", title: "Mitochondrien", text: "Das Mitochondrium ist das Kraftwerk der Zelle. Mehr weiß niemand. Mehr muss auch niemand wissen." },
  { subject: "Bio", title: "Fotosynthese", text: "6 CO₂ + 6 H₂O + Licht → Traubenzucker + 6 O₂. Pflanzen essen also Sonne. Ich esse Toast." },
  { subject: "Bio", title: "DNA", text: "A mit T, C mit G. Doppelhelix. Watson, Crick und (bitte nicht vergessen!) Rosalind Franklin." },
  { subject: "Bio", title: "Mitose", text: "Prophase, Metaphase, Anaphase, Telophase. Eselsbrücke: Pro Meter Anna Tanzen. Fragt nicht." },
  { subject: "Bio", title: "Evolution", text: "Survival of the fittest. Ich bin nicht fit. Ich überlebe trotzdem. Darwin ist verwirrt." },
  { subject: "Geschichte", title: "Französische Revolution", text: "1789, Sturm auf die Bastille. Freiheit, Gleichheit, Brüderlichkeit. Danach: sehr viele Köpfe weniger." },
  { subject: "Geschichte", title: "Römisches Reich", text: "753 v. Chr. Gründung Roms. Aquädukte, Straßen, Beton, Drama. Die Römer haben auch nie gelernt, die hatten Sklaven." },
  { subject: "Geschichte", title: "Industrialisierung", text: "Ab ca. 1760 in England. Dampfmaschine, Fabriken, Kohle. Die Luft war so dreckig wie mein Zimmer." },
  { subject: "Geschichte", title: "Mauerfall", text: "9. November 1989. Schabowski: „Das tritt nach meiner Kenntnis … ist das sofort, unverzüglich.“ Legendär." },
  { subject: "Chemie", title: "Periodensystem", text: "Gruppen = Spalten, Perioden = Zeilen. Edelgase reagieren nicht. Wie ich auf meinen Wecker." },
  { subject: "Chemie", title: "Das Mol", text: "1 mol = 6,022 · 10²³ Teilchen. Avogadro. Nicht das Tier. HÖR AUF, DAS TIER ZU MALEN." },
  { subject: "Chemie", title: "pH-Wert", text: "Unter 7 sauer, 7 neutral, über 7 basisch. Zitrone ≈ 2. Meine Laune vor der Klausur ≈ 1." },
  { subject: "Chemie", title: "Sicherheit", text: "Erst das Wasser, dann die Säure, sonst geschieht das Ungeheure. Kevin hat es andersrum gemacht. RIP Kevins Augenbrauen." },
  { subject: "Physik", title: "Newtonsche Gesetze", text: "1) Trägheit (mein Lieblingsgesetz). 2) F = m · a. 3) Actio = Reactio. Apfel optional." },
  { subject: "Physik", title: "Energie", text: "E_kin = ½mv², E_pot = mgh. Energie bleibt erhalten. Meine Motivation leider nicht." },
  { subject: "Physik", title: "Ohmsches Gesetz", text: "U = R · I. Eselsbrücke: URI. Wie der Typ aus der 9b. Hallo Uri." },
  { subject: "Physik", title: "Relativitätstheorie", text: "E = mc². Zeit vergeht langsamer, je schneller man ist. Erklärt, warum die Doppelstunde ewig dauert." },
  { subject: "Deutsch", title: "Erörterung", text: "Einleitung, These, Argumente (stärkstes zuletzt!), Fazit. Fazit: Ich hätte früher anfangen sollen." },
  { subject: "Deutsch", title: "Faust", text: "„Da steh ich nun, ich armer Tor, und bin so klug als wie zuvor.“ Goethe hat meine Lernsession perfekt beschrieben." },
  { subject: "Deutsch", title: "Kommas", text: "Vor „dass“ kommt ein Komma. Vor „und“ meistens nicht. Ich setze sie, nach Gefühl, überall, hin." },
  { subject: "Englisch", title: "Irregular verbs", text: "go – went – gone, see – saw – seen, eat – ate – eaten. Learn – learned – forgotten." },
  { subject: "Englisch", title: "Shakespeare", text: "To be or not to be. Jambischer Pentameter = 5× da-DUM. Am Ende sterben einfach alle. Spoiler." },
  { subject: "Erdkunde", title: "Plattentektonik", text: "Konvergent, divergent, Transform. Pangaea war ein Superkontinent. Wie mein Schreibtisch: alles auf einem Haufen." },
  { subject: "Erdkunde", title: "Klimazonen", text: "Tropen, Subtropen, gemäßigte Zone, Polarzone. Und der Physikraum, der hat ein eigenes Klima." },
  { subject: "Informatik", title: "O-Notation", text: "O(1) konstant, O(log n) binäre Suche, O(n²) Bubblesort. Mein Lernaufwand: O(n!)." },
  { subject: "Informatik", title: "Rekursion", text: "Um Rekursion zu verstehen, muss man zuerst Rekursion verstehen. Siehe: Rekursion." },
  { subject: "Informatik", title: "Binär", text: "Es gibt 10 Arten von Menschen: die, die Binär verstehen, und die anderen. 1 Byte = 8 Bit. 1 Bit = sehr klein." },
  { subject: "Wirtschaft", title: "Angebot & Nachfrage", text: "Preis hoch → Nachfrage runter. Gleichgewicht, wo sich die Kurven schneiden. Mal das X." },
  { subject: "Philosophie", title: "Descartes", text: "Cogito, ergo sum. Ich denke, also bin ich. Ich lerne, also bin ich müde." },
  { subject: "Philosophie", title: "Sokrates", text: "„Ich weiß, dass ich nichts weiß.“ Endlich mal ein Philosoph, der mich versteht." },
  { subject: "Musik", title: "Quintenzirkel", text: "Geh Du Alter Esel, Hole Fische. Im Ernst, wer hat sich diese Eselsbrücken ausgedacht?" },
  { subject: "Kunst", title: "Farbenlehre", text: "Grundfarben: Rot, Gelb, Blau. Komplementärfarben liegen gegenüber. Mein Hefter ist nur noch Kaffeebraun." },
  { subject: "Latein", title: "a-Deklination", text: "puella, puellae, puellae, puellam, puella. Latein ist tot. Und es nimmt mich mit." },
];

// DHBW Stuttgart, Mechatronik (Jahrgang 2019). Module nach dem typischen Studienplan.
// Die Dozierenden sind erfunden. Echte Namen kannst du hier selbst eintragen.
const DHBW_NOTES = [
  { subject: "Technische Mechanik", lecturer: "Prof. Dr.-Ing. Freischnitt", title: "Statik: Freischneiden", text: "Erst freischneiden, dann Gleichgewicht: ΣF = 0, ΣM = 0. Wer nicht freischneidet, wird freigeschnitten. Zitat aus der ersten Vorlesung." },
  { subject: "Technische Mechanik", lecturer: "Prof. Dr.-Ing. Freischnitt", title: "Kinetik", text: "Impulssatz, Drallsatz, Energiesatz. Wenn nichts geht: Lagrange. Wenn Lagrange nicht geht: Exmatrikulation." },
  { subject: "Technische Mechanik", lecturer: "Prof. Dr.-Ing. Freischnitt", title: "Festigkeitslehre", text: "σ = F/A. Biegung: σ = M/W. Mein Nervenkostüm hat ein Widerstandsmoment von ungefähr null." },
  { subject: "Mathematik", lecturer: "Dr. Epsilon Delta", title: "Laplace-Transformation", text: "Zeitbereich → Bildbereich. Dort ist alles einfacher. Ich will auch in den Bildbereich ziehen." },
  { subject: "Mathematik", lecturer: "Dr. Epsilon Delta", title: "Differentialgleichungen", text: "Homogene Lösung + partikuläre Lösung. Ansatz vom Typ der rechten Seite. Mein Ansatz vom Typ: Raten." },
  { subject: "Mathematik", lecturer: "Dr. Epsilon Delta", title: "Fourier-Reihen", text: "Jede periodische Funktion = Summe aus Sinus und Kosinus. Mein Wochenplan = Summe aus Mensa und Netflix." },
  { subject: "Elektrotechnik", lecturer: "Prof. Kirchhoff-Knoten", title: "Kirchhoffsche Regeln", text: "Knotenregel: Was reinfließt, fließt raus. Maschenregel: ΣU = 0. Gilt auch für mein Gehalt aus der Praxisphase." },
  { subject: "Elektrotechnik", lecturer: "Prof. Kirchhoff-Knoten", title: "Wechselstrom", text: "Komplexe Wechselstromrechnung: Z = R + jωL. Warum j und nicht i? Weil i schon der Strom ist. Elektrotechniker eben." },
  { subject: "Elektronik", lecturer: "Dr. Halbleiter-Hans", title: "OPV-Grundschaltungen", text: "Invertierer: V = -R2/R1. Goldene Regeln: kein Strom rein, keine Spannung zwischen den Eingängen. Kein Plan, warum das geht." },
  { subject: "Elektronik", lecturer: "Dr. Halbleiter-Hans", title: "Transistor", text: "Basis, Emitter, Kollektor. Kleiner Strom steuert großen Strom. Wie ein Erstsemester, der den Kurssprecher steuert." },
  { subject: "Regelungstechnik", lecturer: "Prof. Dr. PID-Peter", title: "PID-Regler", text: "P: schnell, I: genau, D: nervös. Ziegler-Nichols ausprobieren. Danach schwingt alles, inklusive mir." },
  { subject: "Regelungstechnik", lecturer: "Prof. Dr. PID-Peter", title: "Bode-Diagramm", text: "Amplitudengang in dB, Phasengang in Grad. Phasenreserve > 45°. Meine Lernreserve: -180°. Instabil." },
  { subject: "Regelungstechnik", lecturer: "Prof. Dr. PID-Peter", title: "Stabilität", text: "Alle Pole in der linken Halbebene = stabil. Ein Pol rechts = Klausur. Ohne Pole = Matlab-Absturz." },
  { subject: "Messtechnik", lecturer: "Dr. Messfehler-Maier", title: "Messabweichungen", text: "Systematisch vs. zufällig. Fehlerfortpflanzung nach Gauß. Mein Fehler hat sich fortgepflanzt bis in Kapitel 7." },
  { subject: "Digitaltechnik", lecturer: "Prof. Flip-Flop", title: "KV-Diagramm", text: "Einsen zusammenfassen, Päckchen in 2er-Potenzen. Kein Päckchen über Eck vergessen. Ich vergesse alle Päckchen." },
  { subject: "Informatik", lecturer: "Dr. Segfault", title: "Programmieren in C", text: "Pointer zeigen auf Speicher. Mein Pointer zeigt ins Nichts. Segmentation fault (core dumped). Schon wieder." },
  { subject: "Mikrocontroller", lecturer: "Dr. Segfault", title: "Interrupts", text: "ISR kurz halten! Flag setzen, raus. Kein printf in der ISR. Ich habe printf in die ISR geschrieben. Das Board raucht." },
  { subject: "Konstruktion", lecturer: "Prof. Passung-Paulsen", title: "Technisches Zeichnen", text: "Bemaßung nie doppelt. Toleranzen, Passungen H7/g6. Schraffur 45°. Mein CATIA ist 12 Mal abgestürzt." },
  { subject: "Konstruktion", lecturer: "Prof. Passung-Paulsen", title: "Maschinenelemente", text: "Schrauben, Lager, Wellen, Zahnräder. Roloff/Matek ist die Bibel. 1.200 Seiten. Und ich bin kein gläubiger Mensch." },
  { subject: "Werkstoffkunde", lecturer: "Dr. Härte-Hartmann", title: "Eisen-Kohlenstoff-Diagramm", text: "Austenit, Ferrit, Perlit, Zementit, Ledeburit. Klingt wie eine Metal-Band. Ist leider Prüfungsstoff." },
  { subject: "Fertigungstechnik", lecturer: "Dr. Span-Spanner", title: "Spanende Fertigung", text: "Drehen, Fräsen, Bohren. Schnittgeschwindigkeit v_c = π · d · n. Späne fliegen. Meine Hoffnung auch." },
  { subject: "Fluidtechnik", lecturer: "Prof. Druckluft", title: "Pneumatik", text: "5/2-Wegeventil, doppeltwirkender Zylinder. Druckluft ist teuer. Sagt der Ausbilder, während es überall zischt." },
  { subject: "Antriebstechnik", lecturer: "Prof. Drehmoment", title: "Gleichstrommaschine", text: "M = k · Φ · I. Bürsten verschleißen. Wie meine Nerven nach dem dritten Labor." },
  { subject: "Systemtheorie", lecturer: "Dr. Epsilon Delta", title: "Faltung", text: "Ausgang = Eingang gefaltet mit Impulsantwort. Ich falte meine Notizen lieber zu Papierfliegern." },
  { subject: "Robotik", lecturer: "Prof. Denavit-Hartenberg", title: "DH-Parameter", text: "θ, d, a, α pro Gelenk. Vorwärtskinematik leicht, inverse Kinematik Albtraum. Der Roboter winkt mir trotzdem." },
  { subject: "Projektmanagement", lecturer: "Frau Gantt-Diagramm", title: "Meilensteine", text: "SMART-Ziele, Gantt-Diagramm, kritischer Pfad. Unser kritischer Pfad: alles am Vorabend." },
  { subject: "Wissenschaftliches Arbeiten", lecturer: "Dr. Fußnote", title: "Zitieren", text: "Jede fremde Idee zitieren. Wikipedia ist keine Quelle. Die Quelle von Wikipedia schon. Hehe." },
  { subject: "BWL", lecturer: "Herr Deckungsbeitrag", title: "Kostenrechnung", text: "Fixkosten, variable Kosten, Deckungsbeitrag. Meine Fixkosten: Miete. Meine variablen Kosten: Döner." },
  { subject: "Praxisphase", lecturer: "Betreuer aus der Firma", title: "T3000-Projektarbeit", text: "Abgabe in 2 Wochen. Stand: Deckblatt fertig. Inhaltsverzeichnis generiert sich hoffentlich selbst." },
  { subject: "Praxisphase", lecturer: "Betreuer aus der Firma", title: "Theorie vs. Praxis", text: "Theorie: alles ist exakt berechnet. Praxis: Kabelbinder und Panzertape. Beides benotet." },
  // Nach echten Mitschriften aus TMT19 Gr. 3:
  { subject: "Digitaltechnik", lecturer: "Prof. Flip-Flop", title: "Kern-Primimplikanten", text: "Kern-Primimplikanten enthalten ein Feld, das kein anderer Primimplikant hat. Ich bin der Kern-Primimplikant der Prokrastination." },
  { subject: "Digitaltechnik", lecturer: "Prof. Flip-Flop", title: "Monostabile Kippstufe", text: "Nur ein stabiler Zustand. Anwendung: Treppenhauslicht. Geht immer genau dann aus, wenn man im 3. Stock ist." },
  { subject: "Digitaltechnik", lecturer: "Prof. Flip-Flop", title: "KDNF vs. KKNF", text: "KDNF und KKNF sind logisch gleichwertig. Meine Note in beiden: auch gleichwertig." },
  { subject: "Mikrocontroller", lecturer: "Dr. Segfault", title: "Von Neumann vs. Harvard", text: "Von Neumann: ein Speicher für alles. Harvard: getrennt. Mein Gehirn: Von Neumann, und der Speicher ist voll." },
  { subject: "Mikrocontroller", lecturer: "Dr. Segfault", title: "NOR vs. NAND Flash", text: "NOR: schnell lesbar, teuer, BIOS. NAND: billig, dicht, USB-Stick. Mein USB-Stick: verloren in der Mensa." },
  { subject: "Mikrocontroller", lecturer: "Dr. Segfault", title: "EEPROM", text: "Nur begrenzt oft beschreibbar (bis 10⁶ Mal). Genau wie meine Motivation, nur mit mehr Zyklen." },
  { subject: "Messtechnik", lecturer: "Dr. Messfehler-Maier", title: "Spannungsrichtig messen", text: "Spannung richtig, Strom falsch. Stromrichtig: andersrum. Irgendwas ist immer falsch. Wie bei mir." },
  { subject: "Messtechnik", lecturer: "Dr. Messfehler-Maier", title: "Quantisierungsfehler", text: "Einem Digitalwert ist ein ganzer Bereich von Analogwerten zugeordnet. Meinem Notendurchschnitt auch." },
  { subject: "Elektronik", lecturer: "Dr. Halbleiter-Hans", title: "R/2R-Netzwerk", text: "Immer derselbe Widerstand verbaut: das „Widerstandsgrab“. Spannung halbiert sich an jedem Knoten. Meine Laune auch." },
  { subject: "Elektronik", lecturer: "Dr. Halbleiter-Hans", title: "Sukzessive Approximation", text: "Vergleichsspannung erzeugen, Bit für Bit raten. Einfach, genau, langsam. So löse ich auch Klausuren." },
  { subject: "Elektronik", lecturer: "Dr. Halbleiter-Hans", title: "Dual-Slope-Wandler", text: "Kondensator laden, entladen, Zeit messen. Günstig, genau, langsam. Wie Bahnfahren nach Stuttgart." },
  { subject: "Elektrotechnik", lecturer: "Prof. Kirchhoff-Knoten", title: "Spulen", text: "Ringkernspule: fast kein Streufluss. Kern geschichtet gegen Wirbelströme. Randnotiz: „Kostenrechnung macht Spaß und hält gesund.“ Lüge." },
  { subject: "Konstruktion", lecturer: "Prof. Passung-Paulsen", title: "Selbsthemmung", text: "Selbsthemmung, wenn Reibungswinkel > Steigungswinkel (ρ > α). Ich habe Selbsthemmung beim Lernen. Ganz ohne Gewinde." },
  { subject: "Konstruktion", lecturer: "Prof. Passung-Paulsen", title: "Festigkeitsklasse 10.9", text: "Erste Zahl × 100 = Zugfestigkeit, Produkt × 10 = Streckgrenze. Eine Schraube hat mehr Festigkeit als mein Lernplan." },
  { subject: "Konstruktion", lecturer: "Prof. Passung-Paulsen", title: "Setzen und Kriechen", text: "Rauheiten werden eingeebnet, die Vorspannkraft sinkt, die Schraube lockert sich. Bei mir nach dem 2. Semester auch." },
  { subject: "Sensorik", lecturer: "Prof. Coriolis-Klaus", title: "Sagnac-Effekt", text: "Licht im Kreisel braucht bei Rotation länger für einen Umlauf. Ich drehe mich im Kreis und brauche auch länger." },
  { subject: "Sensorik", lecturer: "Prof. Coriolis-Klaus", title: "Lambda-Sonde", text: "Sauerstoffionen diffundieren durch Oxid → Nernstspannung. Breitbandsonde = Lambda-Sonde mit schöner Kennlinie. Neid." },
  { subject: "Sensorik", lecturer: "Prof. Coriolis-Klaus", title: "Messsystemanalyse", text: "Die 5 M: Mensch, Messobjekt, Methode, Mitwelt, Messgerät. Fehlerquelle Nr. 1 laut Erfahrung: Mensch." },
  { subject: "Sensorik", lecturer: "Prof. Coriolis-Klaus", title: "Schwebekörper", text: "Konisches Rohr, Körper schwebt je nach Strömung höher. Wie ich nach dem dritten Kaffee." },
  { subject: "Modellierung & Simulation", lecturer: "Dr. Simulink-Simon", title: "HIL vs. RCP", text: "HIL: echtes Steuergerät, simulierte Strecke. RCP: andersrum. Klausurtipp: 5–7 Sätze, immer mit Beispiel. Mein Beispiel: Panik." },
  { subject: "Modellierung & Simulation", lecturer: "Dr. Simulink-Simon", title: "Schrittweite", text: "Je kleiner die Schrittweite, desto genauer. Bis zu einem Punkt, dann Rundungsfehler. Gilt auch für Lernpausen." },
  { subject: "Modellierung & Simulation", lecturer: "Dr. Simulink-Simon", title: "Stateflow-Heizung", text: "Zustände: Neutral (0), Halb (50), Voll (50?!). Copy-Paste-Fehler in der eigenen Mitschrift. Klassiker." },
  { subject: "Wärmemanagement", lecturer: "Prof. Wärmestrom-Wolfgang", title: "Wärmemanagement", text: "Drei Zusammenfassungen, zwei Übungsblätter, null Erinnerung. Wärme fließt von warm nach kalt. Wissen von Kopf nach Klausurbogen. Nicht." },
  { subject: "Philosophie", lecturer: "Kornfuzius", title: "Weisheit des Kornfuzius", text: "„Entweder Korn ist Basis für das Müsli oder das Müsli ist Basis für den Korn.“ — Kornfuzius. Nicht prüfungsrelevant. Leider." },
  // Insider aus dem Klassenchat TMT19Gr3
  { subject: "Klassenchat", title: "Medienordner-Anleitung, Teil 1", text: "Schlüssel im Sekretariat holen: Raum 503, 5. Stock. Dann 4. Stock, Schließfach. Koffer raus. Stativ per Saugnapf auf die Acrylplatte. Dann merken: Das iPad hat keinen Akku." },
  { subject: "Klassenchat", title: "Skriptenabo", text: "Option 1: wöchentliche Lieferung. Option 2: alles als Paket am Ende. Ergebnis: 4 große Kartons im Sekretariat. Ungeöffnet. Bis heute." },
  { subject: "Klassenchat", title: "Umfrage: Wie lang war die Klausur?", text: "20 min. 35 min. 60 min. > 75 min. 61 min (theoretisch). 46,9 min (praktisch). Die Wahrheit liegt irgendwo dazwischen." },
  { subject: "Klassenchat", title: "Java-Umfrage", text: "Antwortoption „nicht meine Welt“. Zum ersten Mal im ganzen Studium verstanden gefühlt. 😂😂😂" },
  { subject: "Klassenchat", title: "Klausur_Formelhilfe2017-12.pdf", text: "1 Seite. Seit 2017 im Umlauf. „Bisschen Platz ist in der Mitte noch.“ Heiliger als jedes Skript." },
  { subject: "Klassenchat", title: "Online-Vorlesung, Minute 3", text: "„Höre nur ich nichts?“ – „Ich höre auch nichts.“ – „Das iPad hat keinen Akku mehr.“ – „ufff“" },
  { subject: "Klassenchat", title: "Kamera-Regie", text: "Kannst du das iPad nach rechts drehen? … Auf den rechten Tafelflügel? … Nochmal bisschen nach rechts? … Danke, reicht 👍🏿" },
  { subject: "Klassenchat", title: "Diese Nachricht wurde gelöscht.", text: "32 Mal im Klassenchat. Niemand weiß, was drinstand. Gleich weiß auch niemand mehr, was auf diesem Zettel stand." },
  { subject: "Klassenchat", title: "Medienordner gesucht", text: "Bitte alle die Anfahrtszeit eintragen. Ist es so schwer, einen Punkt reinzuschreiben? Ja. Ja, ist es." },
  { subject: "Klassenchat", title: "Das Schließfach", text: "„Hat jemand ein Zahlenschloss?“ – Foto vom Zahlenschloss. – Foto vom Zahlenschloss am Spind. Code: steht vermutlich auf dieser Notiz." },
  { subject: "Klassenchat", title: "ET 1 Ergebnisse sind raus", text: "„Lasst gute Nachrichten hören!“ – Stille. – „Aua aua aua“" },
  { subject: "Klassenchat", title: "Abstimmung", text: "True. True. True. True. „True, 33 Leute sind es schon.“ Demokratie in ihrer reinsten Form." },
];
NOTE_LIBRARY.push(...DHBW_NOTES, ...DHBW_NOTES.slice(0, 15)); // häufiger als die Schulnotizen

// Seltene Notizen aus dem Master, nach den Notability-Notizen in deinem Master-Ordner.
const MASTER_CHANCE = 0.08;
const MASTER_BONUS = 4;
const MASTER_NOTES = [
  // Nach deinen Notability-Notizen aus dem Master (TUM):
  { subject: "Machine Learning", lecturer: "Prof. Günnemann", title: "Retake, 10. April 2024", text: "20 Seiten, 9 Aufgaben, 120 Minuten. Erster Satz: „Place student sticker here.“ Das war die einzige Aufgabe, die ich sicher konnte." },
  { subject: "Machine Learning", lecturer: "Prof. Günnemann", title: "Altklausuren 2019–2023", text: "exam_2019, repeat_2019, exam_2020, exam_2023, repeat_2023. Mein Gehirn ist jetzt ein Lookup-Table. Generalisiert null." },
  { subject: "Machine Learning", lecturer: "Prof. Günnemann", title: "Bias-Variance-Tradeoff", text: "Zu einfach: Underfitting. Zu komplex: Overfitting. Ich habe mich auf die Altklausuren overfittet. Die neue Klausur war anders." },
  { subject: "Machine Learning", lecturer: "Prof. Günnemann", title: "Gradient Descent", text: "Schritt in Richtung negativer Gradient. Lernrate zu groß: divergiert. Zu klein: Abgabe verpasst." },
  { subject: "Computer Vision", lecturer: "Prof. Cremers", title: "Lucas-Kanade (Blatt 5)", text: "Minimierer v̂ = −M⁻¹q. „Beweisen Sie.“ Ich habe bewiesen, dass ich am Mittwoch um 16:15 Uhr lieber schlafe." },
  { subject: "Computer Vision", lecturer: "Prof. Cremers", title: "Lineare Algebra (Kapitel 1)", text: "Vektorräume, lineare Abbildungen, SVD: A = UΣVᵀ. Steht auf der Folie „Mathematical Background“. Background. Haha. Das ist alles." },
  { subject: "Computer Vision", lecturer: "Prof. Cremers", title: "Epipolargeometrie", text: "x₂ᵀ E x₁ = 0 mit E = [t]× R. Zwei Kameras sehen mehr als eine. Zwei Leute in der Lerngruppe lernen weniger als einer." },
  { subject: "Computer Vision", lecturer: "Prof. Cremers", title: "Perspective Projection", text: "Das ist der komplette handschriftliche Inhalt meiner „CV2 Summary“. Seite 1: „Perspective Projection“. Sonst nichts. Effizient." },
  { subject: "Computer Vision", lecturer: "Prof. Cremers", title: "Geschwärzte Altklausur", text: "ss22-blacked, ss24-blacked. Lösungen geschwärzt. Ich habe 20 Minuten versucht, durch den Balken zu lesen. Sehr Computer Vision." },
  { subject: "Roboterdynamik", lecturer: "Lehrstuhl für Angewandte Mechanik", title: "Formelhilfe v1.5", text: "d/dt (k□) = k□̇ + kω̃k k□. Die Formelhilfe hat 4 Seiten. Ich brauche eine Formelhilfe für die Formelhilfe." },
  { subject: "Roboterdynamik", lecturer: "Lehrstuhl für Angewandte Mechanik", title: "Inverse Jacobi (Übung 5)", text: "Blockschaltbild zeichnen, mit „so vielen positiv definiten Konstanten K, wie nötig“. Ich nehme 47. Sicher ist sicher." },
  { subject: "Roboterdynamik", lecturer: "Lehrstuhl für Angewandte Mechanik", title: "Komfortpose", text: "Nullraumprojektion: Der redundante Roboter soll möglichst nah an der Komfortpose q = 0 bleiben. Meine Komfortpose: Sofa, q = 0." },
  { subject: "Roboterdynamik", lecturer: "Lehrstuhl für Angewandte Mechanik", title: "Projektiver Newton-Euler (Übung 7)", text: "„Wir gehen davon aus, dass dies bereits für alle Körper bis auf Körper 3 geschehen ist.“ Körper 3 bin ich. Ich bin nie fertig." },
  { subject: "Roboterdynamik", lecturer: "Lehrstuhl für Angewandte Mechanik", title: "Newton-Raphson", text: "q_{k+1} = q_k + J⁻¹(w_d − w_k). Konvergiert schnell, wenn man nah dran startet. Ich starte nie nah dran." },
  { subject: "Roboterdynamik", lecturer: "Lehrstuhl für Angewandte Mechanik", title: "Good to know", text: "„Matrix dimensions: rows × columns!“ Mit Ausrufezeichen. Diese Lektion hat mich 3 Punkte gekostet." },
  { subject: "Roboterdynamik", lecturer: "Lehrstuhl für Angewandte Mechanik", title: "Automatic Supervisory Control", text: "Darunter auf meiner Notiz: 😐😐🙂🙁😐🙂. Das ist kein Regelkreis. Das ist mein Gefühlsverlauf in der Vorlesung." },
  { subject: "Deep Learning", title: "Tutorial 2: Math Recap", text: "Kettenregel, Jacobi-Matrix, Matrixableitungen. „Recap“ heißt: Das hättest du schon können sollen." },
  { subject: "Artificial Intelligence", title: "Introduction", text: "Agenten, Umgebungen, rationale Entscheidungen. Ein rationaler Agent hätte früher angefangen zu lernen." },
  { subject: "3D Scanning", title: "Rigid Reconstruction", text: "ICP: nächsten Punkt finden, ausrichten, wiederholen. Konvergiert nur lokal. Wie meine Motivation." },
  { subject: "3D Scanning", title: "Faces & Bodies", text: "Parametrische Modelle für Gesicht und Körper. Mein Gesicht in der Klausur: ein neuer Blendshape." },
  { subject: "Seminar", title: "Gaze Estimation", text: "Blickrichtung schätzen, mit Unsicherheit. Das Modell sagt: Ich schaue aufs Paper. Realität: aufs Handy." },
  { subject: "Autonomous Truck", title: "Trailer-Konzepte", text: "Handschriftlicher Inhalt: „13,06“ und „76,94“. Keine Einheit. Kein Kontext. Ergibt zusammen 90. Zufall? Ja." },
  { subject: "Makeathon", title: "Reply Challenge", text: "1) Bilder lesen ✓ 2) Karte ✓ 3) Objekte erkennen ✗ 4) 3D-Posen ✗ 5) Drohnen-Ziel ✓ 6) KMZ-Datei ✓. Die Drohne fliegt zielsicher zu nichts." },
  { subject: "Autonome Systeme", title: "Kalman-Filter", text: "Vorhersage, dann Korrektur mit Messung. Ich mache nur Vorhersagen. Keine Korrektur. Daher die Noten." },
];

const SUBJECT_COLORS = {
  Mathe: "#fff6a8", Bio: "#c9f5c0", Geschichte: "#ffd9a8", Chemie: "#c8e9ff",
  Physik: "#e3d4ff", Deutsch: "#ffd1dc", Englisch: "#d6e4ff", Erdkunde: "#d4f1e6", Informatik: "#e6e6e6",
  Wirtschaft: "#f7e2c0", Philosophie: "#f0e0ff", Musik: "#ffe4f2", Kunst: "#fff0cc", Latein: "#eadfc8",
  Eigene: "#fffdf5", Geschenk: "#ffe9b0",
  "Technische Mechanik": "#ffe0c2", Mathematik: "#fff6a8", Elektrotechnik: "#fff1a0", Elektronik: "#d8f0ff",
  Regelungstechnik: "#e8dcff", Messtechnik: "#dff7e6", Digitaltechnik: "#e2ecf5", Mikrocontroller: "#d7f4ee",
  Konstruktion: "#dbe8ff", Werkstoffkunde: "#ece4da", Fertigungstechnik: "#f1e6d6", Fluidtechnik: "#d6f2ff",
  Antriebstechnik: "#ffe5d6", Sensorik: "#d9f3f7", "Modellierung & Simulation": "#e7e0ff", Wärmemanagement: "#ffd8cc", Systemtheorie: "#efe2ff", Robotik: "#e4f5d9", Projektmanagement: "#ffe8ef",
  "Wissenschaftliches Arbeiten": "#f5f0e6", "Machine Learning": "#fff3c4", "Deep Learning": "#ffeab0",
  "Artificial Intelligence": "#fff0d0", "Computer Vision": "#e0f0ff", Roboterdynamik: "#ffe6cc", "3D Scanning": "#e8ffe0",
  Seminar: "#f4e8ff", "Autonomous Truck": "#e4ecf4", Makeathon: "#ffe0e8", "Autonome Systeme": "#e0f7f0", BWL: "#f7e2c0", Praxisphase: "#e9f7ce", Klassenchat: "#dcf8c6",
};

// Automatische Schredder. cps = Schnipsel pro Sekunde für eine Einheit.
const SHREDDERS = [
  { id: "cat",       name: "Gelangweilte Katze",      icon: "🐈", baseCost: 20,     cps: 0.1,    desc: "Wirft deine Notizen vom Tisch und schaut dir dabei in die Augen." },
  { id: "sibling",   name: "Kleiner Bruder",          icon: "🧒", baseCost: 300,    cps: 1,      desc: "Zerreißt alles mit Schrift drauf. Auch Verträge. Auch Geldscheine." },
  { id: "dog",       name: "Hausaufgaben-Hund",       icon: "🐕", baseCost: 7000,   cps: 8,      desc: "„Der Hund hat sie gefressen.“ Jetzt endlich keine Lüge mehr." },
  { id: "office",    name: "Büroschredder",           icon: "🗄️", baseCost: 95000,  cps: 47,     desc: "Klassischer Streifenschnitt. Hat schon mal eine Krawatte gefressen." },
  { id: "crosscut",  name: "Partikelschnitt-Schredder", icon: "✂️", baseCost: 2.1e06, cps: 260,  desc: "Macht Konfetti. Deine Kritzeleien sind nun für immer sicher." },
  { id: "chipper",   name: "Häcksler vom Hausmeister", icon: "🌲", baseCost: 4.2e07,  cps: 1400,  desc: "Der Hausmeister fragt nicht. Der Hausmeister häckselt." },
  { id: "furnace",   name: "Klausur-Verbrennungsofen", icon: "🔥", baseCost: 7.8e08,    cps: 7800,   desc: "Verbrennt Notizen bei 451 °F. Riecht nach Freiheit und Textmarker." },
  { id: "teacher",   name: "Erschöpfte Lehrkraft",    icon: "🧑‍🏫", baseCost: 1.45e10, cps: 44000,  desc: "Sammelt Zettel ein, die im Unterricht rumgehen. Liest sie laut vor. Vernichtet sie." },
  { id: "blackhole", name: "Papier-Schwarzes-Loch",   icon: "🕳️", baseCost: 2.6e11,  cps: 260000, desc: "Spaghettifiziert ganze Ordner. Auch die Spaghetti von gestern." },
  { id: "forget",    name: "Sommerferien",            icon: "🏖️", baseCost: 4.2e12, cps: 1.6e6,  desc: "Löscht sämtliches Wissen aus dem Universum. In nur 6 Wochen." },
];

// type: click, clickMult, clickSps, critChance, friendBonus, globalMult, shredderMult
const UPGRADES = [
  { id: "nails",     name: "Lange Fingernägel",      icon: "💅", cost: 50,     type: "click", value: 1,   desc: "+1 Reißkraft. Slay." },
  { id: "ruler",     name: "Geschärftes Lineal",     icon: "📏", cost: 400,    type: "click", value: 4,   desc: "+4 Reißkraft. Eigentlich verboten." },
  { id: "coffee",    name: "Dreifacher Espresso",    icon: "☕", cost: 2500,   type: "clickMult", value: 2, desc: "Reißkraft ×2. Dein Herz klingt jetzt wie Techno." },
  { id: "scissors",  name: "Kinderschere",           icon: "✂️", cost: 30000,  type: "click", value: 40,  desc: "+40 Reißkraft. Abgerundete Spitze, unbegrenzte Wut." },
  { id: "rage",      name: "Klausurwut",             icon: "😤", cost: 300000,    type: "clickMult", value: 2, desc: "Reißkraft ×2. Wer hat diese Aufgabe 3c erfunden?!" },
  { id: "pct",       name: "Gehirn-Synapsen",        icon: "🔗", cost: 3e06,    type: "clickSps", value: 0.01, desc: "Jeder Riss bringt zusätzlich 1 % deiner Schnipsel/s." },
  { id: "katana",    name: "Bleistift-Katana",       icon: "🗡️", cost: 3e07,    type: "clickMult", value: 3, desc: "Reißkraft ×3. Nur echt mit HB-Klinge." },
  { id: "pct2",      name: "Spickzettel-Synergie",   icon: "🧠", cost: 1e09,    type: "clickSps", value: 0.02, desc: "Jeder Riss bringt weitere 2 % deiner Schnipsel/s." },
  { id: "lucky",     name: "Glücks-Radiergummi",     icon: "🍀", cost: 8000,   type: "critChance", value: 0.05, desc: "5 % Chance auf einen kritischen Riss (10× Schaden)." },
  { id: "lucky2",    name: "Goldener Radiergummi",   icon: "✨", cost: 1e08,    type: "critChance", value: 0.07, desc: "+7 % kritische Risse. Riecht nach Erdbeere." },
  { id: "group1",    name: "Klassenchat",            icon: "💬", cost: 5000,   type: "friendBonus", value: 0.05, desc: "+5 % Freundesbonus pro Person online. 847 ungelesene Nachrichten." },
  { id: "group2",    name: "Geteiltes Google Doc",   icon: "📄", cost: 1e08,    type: "friendBonus", value: 0.10, desc: "+10 % Freundesbonus pro Person online. Einer schreibt, fünf gucken." },
  { id: "highlight", name: "Textmarker-Überdosis",   icon: "🖍️", cost: 3e06,    type: "globalMult", value: 1.5, desc: "Alle Produktion ×1,5. Wenn alles markiert ist, ist nichts markiert." },
  { id: "allnight",  name: "Nachtschicht",           icon: "🌙", cost: 5e09,    type: "globalMult", value: 2,  desc: "Alle Produktion ×2. Schlaf ist was für Leute ohne Klausur." },
  { id: "finals",    name: "Prüfungsphase",          icon: "📚", cost: 2e12,   type: "globalMult", value: 2,  desc: "Alle Produktion ×2. Du lebst jetzt in der Bibliothek." },
  { id: "energy",    name: "Energydrink-Pyramide",   icon: "🥫", cost: 5e14,   type: "globalMult", value: 3,  desc: "Alle Produktion ×3. Du kannst jetzt Farben hören." },
  { id: "lock",      name: "Zahlenschloss",          icon: "🔒", cost: 1.5e4,  type: "critChance", value: 0.03, desc: "+3 % kritische Risse. Fürs Schließfach in der Jägerstraße. Code: 0000. Wie immer." },
  { id: "mic",       name: "Funkmikrofon",           icon: "🎙️", cost: 2e6,    type: "friendBonus", value: 0.05, desc: "+5 % Freundesbonus pro Person online. „Höre nur ich nichts?“ – Ja." },
  { id: "abo",       name: "Skriptenabo: Option 2",  icon: "📦", cost: 5e8,    type: "globalMult", value: 1.25, desc: "Alle Produktion ×1,25. Alle Skripte als Paket am Ende. Ungelesen. Perfektes Schreddergut." },
  { id: "formel",    name: "Klausur_Formelhilfe2017-12.pdf", icon: "📄", cost: 3e9, type: "clickMult", value: 2, desc: "Reißkraft ×2. 1 Seite. Seit 2017 unverändert. In der Mitte ist noch Platz." },
  { id: "koffer",    name: "Der Technik-Koffer",     icon: "🧳", cost: 1e12,   type: "globalMult", value: 1.5, desc: "Alle Produktion ×1,5. iPad, Funkmikrofon, Stativ, Adapter und eine Acrylplatte mit Saugnapf." },
];

// Jeder Schredder bekommt ×2-Upgrades bei 10, 25, 50 und 100 Stück.
const SHREDDER_UPGRADE_TIERS = [
  { need: 10,  costMult: 10,   label: "Geschärfte(r)" },
  { need: 25,  costMult: 100,  label: "Turbo-" },
  { need: 50,  costMult: 2000, label: "Übertaktete(r)" },
  { need: 100, costMult: 1e5,  label: "Legendäre(r)" },
];
for (const s of SHREDDERS) {
  SHREDDER_UPGRADE_TIERS.forEach((tier, i) => {
    const name = tier.label.endsWith("-") ? tier.label + s.name : `${tier.label} ${s.name}`;
    UPGRADES.push({
      id: `${s.id}_t${i}`, name, icon: s.icon,
      cost: s.baseCost * tier.costMult, type: "shredderMult", target: s.id, value: 2, need: tier.need,
      desc: `${s.name}: Produktion ×2. Braucht ${tier.need} Stück.`,
    });
  });
}

const ACHIEVEMENTS = [
  { id: "first",    name: "Der erste Riss",        desc: "Schreddere deine erste Notiz.",              check: (s) => s.stats.notesShredded >= 1 },
  { id: "n100",     name: "Papierspur",            desc: "Schreddere 100 Notizen.",                    check: (s) => s.stats.notesShredded >= 100 },
  { id: "n1000",    name: "Marie Kondo",           desc: "Schreddere 1.000 Notizen. Sie machten keine Freude.", check: (s) => s.stats.notesShredded >= 1000 },
  { id: "own",      name: "Selbstzerstörung",      desc: "Schreddere eine Notiz, die du selbst geschrieben hast.", check: (s) => s.stats.ownShredded >= 1 },
  { id: "gift",     name: "Zurück an Absender",    desc: "Schreddere eine Notiz, die jemand auf dich geworfen hat.", check: (s) => s.stats.giftsShredded >= 1 },
  { id: "throw",    name: "Papierflieger",         desc: "Wirf eine Notiz auf jemanden.",               check: (s) => s.stats.giftsSent >= 1 },
  { id: "boss",     name: "Knapp bestanden",       desc: "Hilf, eine Prüfung zu zerstören.",           check: (s) => s.stats.bossesBeaten >= 1 },
  { id: "boss10",   name: "Einser-Abi",            desc: "Hilf, 10 Prüfungen zu zerstören.",           check: (s) => s.stats.bossesBeaten >= 10 },
  { id: "sps100",   name: "Schreddermaschine",     desc: "Erreiche 100 Schnipsel pro Sekunde.",        check: (s, g) => g.sps >= 100 },
  { id: "sps1e4",   name: "Papier-Tornado",        desc: "Erreiche 10.000 Schnipsel pro Sekunde.",     check: (s, g) => g.sps >= 1e4 },
  { id: "sps1e6",   name: "Bibliotheks-Apokalypse", desc: "Erreiche 1.000.000 Schnipsel pro Sekunde.", check: (s, g) => g.sps >= 1e6 },
  { id: "grad",     name: "Abschluss in der Tasche", desc: "Mach zum ersten Mal deinen Abschluss.",    check: (s) => s.diplomas > 0 },
  { id: "friends",  name: "Lerngruppe (gelernt wird nicht)", desc: "Spiele mit mindestens 2 Freunden gleichzeitig.", check: (s, g) => g.friendsOnline >= 2 },
  { id: "crit",     name: "Kritischer Treffer",    desc: "Lande einen kritischen Riss.",               check: (s) => s.stats.crits >= 1 },
  { id: "ipad",     name: "Ups, 800 €",            desc: "Schreddere aus Versehen ein iPad.",          check: (s) => s.stats.ipads >= 1 },
  { id: "ipad5",    name: "Apple hasst diesen Trick", desc: "Schreddere 5 iPads.",                      check: (s) => s.stats.ipads >= 5 },
  { id: "master",   name: "Master of Desaster",    desc: "Schreddere eine seltene Master-Notiz.",      check: (s) => s.stats.masterShredded >= 1 },
  { id: "clicks",   name: "Sehnenscheiden­entzündung", desc: "Reiße 5.000 Mal.",                        check: (s) => s.stats.clicks >= 5000 },
  { id: "true",     name: "True",                  desc: "Erreiche 33 Schnipsel pro Sekunde. „True, 33 Leute sind es schon.“", check: (s, g) => g.sps >= 33 },
  { id: "option2",  name: "Option 2",              desc: "Kaufe das Skriptenabo. Natürlich Option 2.", check: (s) => !!s.upgrades.abo },
  { id: "koffer",   name: "Medienordner des Monats", desc: "Hol dir den Technik-Koffer aus dem Schließfach.", check: (s) => !!s.upgrades.koffer },
  { id: "akku",     name: "Höre nur ich nichts?",  desc: "Lass die App 8 Stunden zu. Das iPad hatte eh keinen Akku.", check: (s) => (s.stats.longestAway || 0) >= 8 * 3600 },
  { id: "deleted",  name: "Diese Nachricht wurde gelöscht.", desc: "Schreddere 500 Notizen.", check: (s) => s.stats.notesShredded >= 500 },
  { id: "aua",      name: "Aua aua aua",           desc: "Lande 100 kritische Risse.", check: (s) => s.stats.crits >= 100 },
];

// Sprüche, die nach einer geschredderten Notiz erscheinen.
const QUIPS = [
  "Tschüss, Wissen! 👋", "Das kommt eh nicht dran.", "Bildung: zerstört.", "Ich hab's gelernt. Glaube ich.",
  "Lehrkraft weint irgendwo.", "Ab in die Tonne!", "Klausur? Welche Klausur?", "Mein Gehirn ist jetzt leer. Wie geplant.",
  "Das war Stoff für die Abi-Prüfung. Egal.", "Konfetti > Kenntnisse", "Spickzettel-Recycling!", "Wiederholung ist überbewertet.",
  "Ich lerne lieber auf Lücke.", "Wissen ist Macht. Schnipsel sind mehr Macht.", "Mitochondrien wären stolz.",
  "Das zählt als Lernen, oder?", "Notiz hat das Zeitliche gesegnet.", "Bulimielernen, Phase 2: abgeschlossen.",
  "Mama denkt, ich lerne gerade.", "Wer braucht schon Noten?",
  "True.", "Option 2.", "Aua aua aua.", "Ehrenmann.", "ufff", "Okay Chef.", "<Bild weggelassen>", "Diese Notiz wurde gelöscht.",
  "Höre nur ich nichts?", "Ab in den Technik-Koffer.", "Das kommt nicht in die Formelhilfe.",
];

// Das seltene iPad-Ereignis.
const IPAD_CHANCE = 0.03;
const IPAD_BONUS = 25;
const IPAD_NOTES = [
  { title: "Moment … ist das ein iPad?!", text: "Jemand hat seine Notizen digital gemacht. Der Schredder macht da keinen Unterschied." },
  { title: "Das iPad von Lukas", text: "Mit Hülle, Pencil und 47 offenen Tabs. Lukas weiß noch nichts davon." },
  { title: "Papas Dienst-iPad", text: "Da sind die Präsentationen für Montag drauf. Waren." },
  { title: "iPad Pro (1 TB)", text: "„Pro“ heißt: Es schreddert sich professionell." },
  { title: "Das Klassen-iPad", text: "Inventarnummer 0815. Der Hausmeister wird Fragen stellen." },
  { title: "Das Medienordner-iPad", text: "Aus dem Technik-Koffer. Akku: 3 %. Ton: stumm. Kamera zeigt auf den falschen Tafelflügel." },
  { title: "iPad im Stativ mit Saugnapf", text: "Der Saugnapf hat aufgegeben. Der Schredder nicht." },
];
const IPAD_TEARS = ["*knirsch*", "*KNACK*", "*splitter*", "Garantie weg!", "*bzzzt*", "AppleCare?!"];
const IPAD_QUIPS = [
  "📱💥 Du hast ein iPad geschreddert. Der Schredder hat jetzt Retina-Display.",
  "📱💥 Das iPad ist Konfetti. Die Wolke hat aber noch ein Backup. Vielleicht.",
  "📱💥 Siri sagt: „Das habe ich leider nicht verstanden.“ Dann Stille.",
  "📱💥 800 € in 0,3 Sekunden. Persönlicher Rekord!",
  "📱💥 Der Schredder hat sich ein Update gezogen: iShred 17.",
];

// Memes aus dem Klassenchat. Jedes Meme: Bild in memes/ und ein Eintrag hier.
// Beispiel: { file: "memes/kornfuzius.jpg", title: "Kornfuzius spricht" }
const MEMES = [
];
const MEME_CHANCE = 0.06;
const MEME_BONUS = 3;
const MEME_QUIPS = ["Meme geschreddert. Der Humor bleibt.", "Das war ein Klassiker. War.", "Screenshot gemacht? Zu spät.",
  "Dieses Meme ist jetzt Konfetti-Kunst.", "RIP, du wunderschönes Meme."];

// Sprüche für eigene Notizen.
// Fake-Nachrichten aus dem Klassenchat, die ab und zu oben aufploppen.
const CHAT_LINES = [
  "True", "Option 2", "Option 1", "True", "Aua aua aua 😂", "Höre nur ich nichts?", "Ich höre auch nichts",
  "Das iPad hat keinen Akku mehr, wir müssen warten", "Kannst du das iPad nochmal nach rechts drehen?", "Danke, reicht 👍🏿",
  "Diese Nachricht wurde gelöscht.", "<Bild weggelassen>", "<Sticker weggelassen>", "Hat jemand die Formelsammlung?",
  "Hat jemand Frau Merkel wegen der Skripte geschrieben?", "Skripte sind bei Merkel, 4 große Kartons", "Okay Chef",
  "Ehre 🫡", "Ehrenmann", "Ehrenlos", "ufff", "Same", "Dito", "Ist es so schwer, nen Punkt reinzuschreiben?",
  "Hat jemand nen Zahlenschloss?", "Noten sind online. Lasst gute Nachrichten hören!", "Wer macht morgen Medienordner?",
  "Ist das iPad auf stumm?", "Steht alles in Teams", "Wo steht das?", "😂😂😂", "Brav 🦮", "Gebt mir nen Moment",
];

const OWN_QUIPS = [
  "Stunden an Arbeit. Sekunden an Zerstörung.", "Dein früheres Ich ist enttäuscht.", "Die Schrift war eh unleserlich.",
  "Das war deine einzige Kopie, oder?", "Emotionaler Schaden: kritisch.",
];
