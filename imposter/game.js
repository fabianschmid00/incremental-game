// Imposter: pass-and-play party game. Only the settings are saved (key: SAVE_KEY).
(() => {
const SAVE_KEY = "imposter:settings-v1";
// Two word lists with the same categories. W = easy words, NORMAL = harder words.
const W={
 "Essen":["Pizza","Sushi","Brezel","Spaghetti","Döner","Pfannkuchen","Weißwurst","Lasagne","Schnitzel","Burger","Croissant","Käsespätzle","Currywurst","Brot","Erdbeere","Popcorn","Suppe","Kartoffelsalat","Eis","Müsli","Gulasch","Maultaschen","Toast","Salat","Pommes","Waffeln","Hotdog","Bratwurst","Kuchen","Spiegelei"],
 "Getränke":["Kaffee","Tee","Cola","Bier","Wein","Sekt","Apfelschorle","Milch","Kakao","Glühwein","Smoothie","Limonade","Energydrink","Eistee","Wasser","Orangensaft","Cocktail","Radler","Espresso","Milchshake","Spezi","Apfelsaft","Whisky","Buttermilch","Punsch","Sprudel","Schnaps","Pfefferminztee","Kirschsaft","Tomatensaft"],
 "Tiere":["Elefant","Pinguin","Giraffe","Hai","Eichhörnchen","Krokodil","Igel","Papagei","Kuh","Delfin","Fledermaus","Schnecke","Löwe","Känguru","Biene","Eule","Pferd","Oktopus","Faultier","Fuchs","Zebra","Nashorn","Wal","Ameise","Spinne","Flamingo","Wolf","Bär","Schildkröte","Qualle"],
 "Orte":["Strand","Krankenhaus","Flughafen","Kino","Schule","Bibliothek","Zoo","Supermarkt","Kirche","Fitnessstudio","Bahnhof","Zahnarztpraxis","Campingplatz","Museum","Freibad","Oktoberfest","Skigebiet","Bäckerei","Gefängnis","U-Bahn","Friedhof","Tankstelle","Rathaus","Bauernhof","Leuchtturm","Wüste","Burg","Waschanlage","Kreuzfahrtschiff","Weihnachtsmarkt"],
 "Länder & Städte":["Italien","Japan","Australien","Ägypten","Brasilien","Kanada","Schweiz","Island","Mexiko","Indien","China","Frankreich","Spanien","Griechenland","Norwegen","Türkei","USA","Paris","New York","London","Rom","Venedig","Berlin","München","Hamburg","Wien","Tokio","Las Vegas","Dubai","Hawaii"],
 "Berufe":["Pilot","Feuerwehrmann","Zahnarzt","Koch","Lehrer","Polizist","Bäcker","Friseur","Astronaut","Programmierer","Gärtner","Tierarzt","Richter","Busfahrer","Fotograf","Elektriker","Krankenpfleger","Briefträger","Schauspieler","Bauer","Detektiv","Zauberer","Müllmann","Tätowierer","Arzt","Maurer","Kapitän","Influencer","Kellner","Metzger"],
 "Sport":["Fußball","Tennis","Skifahren","Schwimmen","Boxen","Golf","Basketball","Klettern","Surfen","Marathon","Yoga","Eishockey","Volleyball","Reiten","Tischtennis","Radfahren","Bowling","Karate","Rudern","Darts","Handball","Badminton","Snowboarden","Turmspringen","Judo","Minigolf","Skateboarden","Turnen","Wasserball","Kegeln"],
 "Freizeit":["Grillen","Wandern","Karaoke","Kinoabend","Picknick","Brettspiel","Zelten","Konzert","Flohmarkt","Shoppen","Angeln","Gaming","Kochen","Tanzen","Joggen","Sauna","Lesen","Festival","Fernsehen","Spazierengehen","Billard","Puzzeln","Malen","Stricken","Gärtnern","Basteln","Kartfahren","Freizeitpark","Fotografieren","Tauchen"],
 "Gegenstände":["Regenschirm","Zahnbürste","Kühlschrank","Schlüssel","Brille","Kerze","Handy","Kopfhörer","Spiegel","Rucksack","Taschenlampe","Uhr","Staubsauger","Bilderrahmen","Schere","Kissen","Koffer","Luftmatratze","Klebeband","Wecker","Föhn","Bügeleisen","Fernbedienung","Feuerzeug","Regal","Toaster","Hammer","Kugelschreiber","Sonnenbrille","Geldbeutel"],
 "Kleidung":["Jeans","Krawatte","Badehose","Bikini","Socken","Mütze","Schal","Handschuhe","Gummistiefel","Lederhose","Dirndl","Pyjama","Anzug","Hoodie","Sneaker","Flip-Flops","Cap","Rock","Bademantel","Gürtel","Regenjacke","Pullover","Jacke","Sandalen","Unterhose","Hut","Helm","Weste","Kleid","Strumpfhose"],
 "Fahrzeuge":["Auto","Fahrrad","Motorrad","Traktor","Hubschrauber","Heißluftballon","Segelboot","U-Boot","Rakete","Panzer","Straßenbahn","Feuerwehrauto","Krankenwagen","Wohnmobil","Roller","Kanu","LKW","Bagger","Müllauto","Taxi","Polizeiauto","Flugzeug","Tretboot","Inliner","Skateboard","Schlitten","Kutsche","Bus","Zug","Schiff"],
 "Natur":["Vulkan","Wasserfall","Gewitter","Regenbogen","Tornado","Wiese","Höhle","Insel","Wald","Sonnenuntergang","Nebel","Lawine","Erdbeben","Sonne","Kaktus","Pilz","Sonnenblume","Berg","Meer","Fluss","Schneeflocke","Hagel","Mond","Stern","Sternschnuppe","See","Wolke","Regen","Wind","Baum"],
 "Musik":["Gitarre","Klavier","Schlagzeug","Geige","Trompete","Blockflöte","Harfe","Dudelsack","Akkordeon","Saxofon","Triangel","Mundharmonika","Radio","Lautsprecher","Xylophon","Orgel","Trommel","Alphorn","Chor","Mikrofon","DJ-Pult","Sänger","Cello","Posaune","Lied","Rassel","Disco","Keyboard","Band","Kirchenglocke"],
 "Fantasy & Märchen":["Drache","Einhorn","Vampir","Werwolf","Hexe","Zwerg","Riese","Meerjungfrau","Zombie","Geist","Fee","Troll","Zauberstab","Rotkäppchen","Schneewittchen","Aschenputtel","Hänsel und Gretel","Rapunzel","Froschkönig","Pirat","Ritter","Prinzessin","Schatzkarte","Fliegender Teppich","Superheld","Weihnachtsmann","Osterhase","Mumie","Alien","Roboter"],
 "Feste":["Weihnachten","Ostern","Silvester","Geburtstag","Hochzeit","Halloween","Karneval","Taufe","Junggesellenabschied","Abiball","Einschulung","Valentinstag","Muttertag","Sankt Martin","Nikolaus","Feuerwerk","Grillparty","Babyparty","Weihnachtsfeier","Einweihungsparty","Kindergeburtstag","Hochzeitstag","Schulfest","Party","Vatertag","Geburtstagskuchen","Dorffest","Ostereier","Sommerfest","Weihnachtsbaum"],
 "Uni & Schule":["Mensa","Hörsaal","Klausur","Hausaufgaben","Pausenhof","Zeugnis","Spickzettel","Referat","Abschlussfeier","Ferien","Tafel","Taschenrechner","Stundenplan","Klassenfahrt","Nachhilfe","Pause","Heft","Wohnheim","WG-Party","Radiergummi","Füller","Professor","Schulranzen","Lehrerzimmer","Elternabend","Sportunterricht","Nachsitzen","Lineal","Schultüte","Prüfung"]
};
const NORMAL={
 "Essen":["Pizza","Sushi","Brezel","Spaghetti","Döner","Pfannkuchen","Weißwurst","Lasagne","Schnitzel","Burger","Croissant","Käsespätzle","Currywurst","Tacos","Apfelstrudel","Popcorn","Ramen","Kartoffelsalat","Eis","Müsli","Gulasch","Maultaschen","Fondue","Raclette","Pommes","Waffeln","Burrito","Falafel","Kaiserschmarrn","Leberkäse"],
 "Getränke":["Kaffee","Tee","Cola","Bier","Wein","Sekt","Apfelschorle","Milch","Kakao","Glühwein","Smoothie","Limonade","Energydrink","Eistee","Wasser","Orangensaft","Cocktail","Radler","Espresso","Milchshake","Spezi","Bubble Tea","Whisky","Sangria","Mojito","Eierlikör","Schnaps","Ayran","Matcha","Tomatensaft"],
 "Tiere":["Elefant","Pinguin","Giraffe","Hai","Eichhörnchen","Krokodil","Igel","Papagei","Kuh","Delfin","Fledermaus","Schnecke","Löwe","Känguru","Biene","Eule","Pferd","Oktopus","Faultier","Fuchs","Zebra","Nashorn","Wal","Ameise","Spinne","Flamingo","Wolf","Bär","Schildkröte","Qualle"],
 "Orte":["Strand","Krankenhaus","Flughafen","Kino","Schule","Bibliothek","Zoo","Supermarkt","Kirche","Fitnessstudio","Bahnhof","Zahnarztpraxis","Campingplatz","Museum","Freibad","Oktoberfest","Skigebiet","Bäckerei","Gefängnis","U-Bahn","Friedhof","Tankstelle","Rathaus","Bauernhof","Leuchtturm","Wüste","Burg","Waschanlage","Kreuzfahrtschiff","Weihnachtsmarkt"],
 "Länder & Städte":["Italien","Japan","Australien","Ägypten","Brasilien","Kanada","Schweiz","Island","Mexiko","Indien","China","Frankreich","Spanien","Griechenland","Norwegen","Kenia","USA","Paris","New York","London","Rom","Venedig","Berlin","München","Hamburg","Wien","Tokio","Las Vegas","Dubai","Hawaii"],
 "Berufe":["Pilot","Feuerwehrmann","Zahnarzt","Koch","Lehrer","Polizist","Bäcker","Friseur","Astronaut","Programmierer","Gärtner","Tierarzt","Richter","Busfahrer","Fotograf","Elektriker","Krankenpfleger","Briefträger","Schauspieler","Bauer","Detektiv","Zauberer","Müllmann","Tätowierer","Hebamme","Dachdecker","Kapitän","Influencer","Bestatter","Imker"],
 "Sport":["Fußball","Tennis","Skifahren","Schwimmen","Boxen","Golf","Basketball","Klettern","Surfen","Marathon","Yoga","Eishockey","Volleyball","Reiten","Tischtennis","Radfahren","Bowling","Fechten","Rudern","Darts","Handball","Badminton","Snowboarden","Turmspringen","Sumo","Minigolf","Skateboarden","Biathlon","Wasserball","Kegeln"],
 "Freizeit":["Grillen","Wandern","Karaoke","Kinoabend","Picknick","Brettspiel","Zelten","Konzert","Flohmarkt","Shoppen","Angeln","Gaming","Kochen","Tanzen","Joggen","Sauna","Lesen","Festival","Bouldern","Escape Room","Billard","Puzzeln","Malen","Stricken","Gärtnern","Klettergarten","Kartfahren","Freizeitpark","Fotografieren","Tauchen"],
 "Gegenstände":["Regenschirm","Zahnbürste","Kühlschrank","Schlüssel","Brille","Kerze","Handy","Kopfhörer","Spiegel","Rucksack","Taschenlampe","Uhr","Staubsauger","Bilderrahmen","Schere","Kissen","Koffer","Luftmatratze","Tesafilm","Wecker","Föhn","Bügeleisen","Fernbedienung","Feuerzeug","Regal","Toaster","Hammer","Kugelschreiber","Sonnenbrille","Geldbeutel"],
 "Kleidung":["Jeans","Krawatte","Badehose","Bikini","Socken","Mütze","Schal","Handschuhe","Gummistiefel","Lederhose","Dirndl","Pyjama","Anzug","Hoodie","Sneaker","Flip-Flops","Cap","Rock","Bademantel","Gürtel","Regenjacke","Kimono","Taucheranzug","Stöckelschuhe","Unterhose","Sombrero","Helm","Weste","Fliege","Strumpfhose"],
 "Fahrzeuge":["Auto","Fahrrad","Motorrad","Traktor","Hubschrauber","Heißluftballon","Segelboot","U-Boot","Rakete","Panzer","Straßenbahn","Feuerwehrauto","Krankenwagen","Wohnmobil","Roller","Kanu","Gondel","Bagger","Müllauto","Taxi","Polizeiauto","Segelflugzeug","Tretboot","Inliner","Skateboard","Schlitten","Kutsche","Zeppelin","Pistenraupe","Jetski"],
 "Natur":["Vulkan","Wasserfall","Gewitter","Regenbogen","Tornado","Gletscher","Höhle","Insel","Wald","Sonnenuntergang","Nebel","Lawine","Erdbeben","Polarlicht","Kaktus","Pilz","Sonnenblume","Moos","Korallenriff","Ebbe","Schneeflocke","Hagel","Mond","Komet","Sternschnuppe","Moor","Düne","Quelle","Tsunami","Eiche"],
 "Musik":["Gitarre","Klavier","Schlagzeug","Geige","Trompete","Blockflöte","Harfe","Dudelsack","Akkordeon","Saxofon","Triangel","Mundharmonika","Kontrabass","Ukulele","Xylophon","Orgel","Tuba","Alphorn","Bongos","Mikrofon","DJ-Pult","Querflöte","Cello","Posaune","Banjo","Tamburin","Kastagnetten","Keyboard","Panflöte","Kirchenglocke"],
 "Fantasy & Märchen":["Drache","Einhorn","Vampir","Werwolf","Hexe","Zwerg","Riese","Meerjungfrau","Zombie","Geist","Fee","Troll","Zauberstab","Rotkäppchen","Schneewittchen","Aschenputtel","Hänsel und Gretel","Rapunzel","Froschkönig","Pirat","Ritter","Prinzessin","Schatzkarte","Fliegender Teppich","Flaschengeist","Kobold","Phönix","Mumie","Alien","Roboter"],
 "Feste":["Weihnachten","Ostern","Silvester","Geburtstag","Hochzeit","Halloween","Karneval","Taufe","Junggesellenabschied","Abiball","Einschulung","Valentinstag","Muttertag","Sankt Martin","Nikolaus","Polterabend","Grillparty","Babyparty","Weihnachtsfeier","Einweihungsparty","Kindergeburtstag","Schützenfest","Tanz in den Mai","Thanksgiving","Chinesisches Neujahr","Silberhochzeit","Dorffest","Public Viewing","Sommerfest","Erntedank"],
 "Uni & Schule":["Mensa","Hörsaal","Klausur","Hausaufgaben","Pausenhof","Zeugnis","Spickzettel","Referat","Abschlussfeier","Semesterferien","Tafel","Taschenrechner","Stundenplan","Klassenfahrt","Nachhilfe","Lerngruppe","Bibliotheksausweis","Wohnheim","WG-Party","Prüfungsangst","Erstsemester","Professor","Schulranzen","Lehrerzimmer","Elternabend","Sportunterricht","Nachsitzen","Diplom","Ersti-Woche","Abschlussarbeit"]
};
const words=()=>S.easy?W:NORMAL;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const eye='<svg class="eye" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
let S;
const def={phase:"setup",players:[],imp:1,mins:3,hint:true,easy:true,cats:Object.keys(W),r:null};
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify({players:S.players,imp:S.imp,mins:S.mins,hint:S.hint,easy:S.easy,cats:S.cats}))}catch(e){}}
function rnd(n){return Math.floor(Math.random()*n)}

function show(p){S.phase=p;for(const id of["setup","reveal","play","result"])$(id).classList.toggle("hide",id!==p);scrollTo(0,0)}

function drawSetup(){
 $("players").innerHTML=S.players.map((p,i)=>`<span class="chip">${esc(p)}<button data-del="${i}" aria-label="${esc(p)} entfernen">×</button></span>`).join("");
 $("cats").innerHTML=Object.keys(W).map(c=>`<button class="cat" data-cat="${esc(c)}" aria-pressed="${S.cats.includes(c)}">${esc(c)}</button>`).join("");
 const maxImp=Math.max(1,Math.floor((S.players.length-1)/2));
 if(S.imp>maxImp)S.imp=maxImp;
 $("impV").textContent=S.imp;$("minsV").textContent=S.mins;$("hint").checked=S.hint;$("easy").checked=S.easy;
 const n=S.players.length;
 const count=S.cats.reduce((a,c)=>a+words()[c].length,0);
 $("cNote").textContent=S.cats.length?`${S.cats.length} von ${Object.keys(W).length} Kategorien, ${count} ${S.easy?"einfache":"normale"} Begriffe.`:"Wähl mindestens eine Kategorie.";
 $("pNote").textContent=n<3?`Noch ${3-n} Spieler nötig.`:`${n} Spieler bereit.`;
 $("startBtn").disabled=n<3||!S.cats.length;$("startBtn").style.opacity=$("startBtn").disabled?.4:1;
 save();
}

function startRound(){
 const cat=S.cats[rnd(S.cats.length)],list=words()[cat];
 let word=list[rnd(list.length)];
 if(S.r&&S.r.word===word)word=list[(list.indexOf(word)+1)%list.length];
 const idx=S.players.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,S.imp);
 S.r={word,cat,imps:idx,i:0,open:false,start:rnd(S.players.length),left:S.mins*60,endAt:0,paused:true};
 show("reveal");drawReveal();
}

function drawReveal(){
 const r=S.r,n=S.players.length;
 $("dots").innerHTML=S.players.map((_,i)=>`<i class="${i<r.i?"on":""}"></i>`).join("");
 $("rName").textContent=S.players[r.i];
 const c=$("rCard");
 c.className="card";
 if(!r.open){c.innerHTML=eye+'<div class="tap">Tippen zum Aufdecken</div><div class="sub">Nur du darfst hinschauen</div>'}
 else if(r.imps.includes(r.i)){c.classList.add("imp");c.innerHTML='<div class="lbl">Du bist</div><div class="big">Imposter</div>'+(S.hint?`<div class="sub" style="color:#fff">Kategorie: ${esc(r.cat)}</div>`:'')}
 else{c.classList.add("word");c.innerHTML=`<div class="lbl">${esc(r.cat)}</div><div class="big">${esc(r.word)}</div>`}
 $("nextBtn").classList.toggle("hide",!r.open);
 $("nextBtn").textContent=r.i===n-1?"Verbergen & Spiel starten":"Verbergen & weitergeben";
}

let tick;
function fmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function remaining(){const r=S.r;return r.paused?r.left:(r.endAt-Date.now())/1000}
function drawPlay(){
 const r=S.r,s=remaining();
 $("starter").textContent=S.players[r.start];
 $("timer").textContent=fmt(s);
 $("timer").classList.toggle("low",s<=30);
 $("barI").style.width=Math.max(0,Math.min(100,s/(S.mins*60)*100))+"%";
 $("pauseBtn").textContent=r.paused?"Weiter":"Pause";
 if(s<=0&&!r.paused){r.paused=true;r.left=0;try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}$("timer").textContent="Zeit!";}
}
function runTimer(){clearInterval(tick);tick=setInterval(()=>{if(S.phase==="play")drawPlay()},250)}

function drawResult(){
 const r=S.r;
 $("impLbl").textContent=r.imps.length>1?"Die Imposter waren":"Der Imposter war";
 $("impNames").innerHTML=r.imps.map(i=>esc(S.players[i])).join("<br>");
 $("catLbl").textContent="Das Wort ("+r.cat+")";
 $("wordOut").textContent=r.word;
}

$("addForm").addEventListener("submit",e=>{e.preventDefault();const v=$("nameIn").value.trim();if(v&&S.players.length<20){S.players.push(v);$("nameIn").value="";drawSetup()}$("nameIn").focus()});
$("players").addEventListener("click",e=>{const b=e.target.closest("[data-del]");if(b){S.players.splice(+b.dataset.del,1);drawSetup()}});
$("cats").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(!b)return;const c=b.dataset.cat;S.cats=S.cats.includes(c)?S.cats.filter(x=>x!==c):[...S.cats,c];drawSetup()});
document.querySelectorAll("[data-s]").forEach(b=>b.addEventListener("click",()=>{const k=b.dataset.s,d=+b.dataset.d;
 if(k==="imp")S.imp=Math.max(1,Math.min(Math.max(1,Math.floor((S.players.length-1)/2)),S.imp+d));
 else S.mins=Math.max(1,Math.min(15,S.mins+d));drawSetup()}));
$("hint").addEventListener("change",e=>{S.hint=e.target.checked;save()});
$("easy").addEventListener("change",e=>{S.easy=e.target.checked;drawSetup()});
$("startBtn").addEventListener("click",()=>{if(S.players.length>=3&&S.cats.length)startRound()});
const flip=()=>{if(!S.r.open){S.r.open=true;drawReveal()}};
$("rCard").addEventListener("click",flip);
$("rCard").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();flip()}});
$("nextBtn").addEventListener("click",()=>{const r=S.r;r.open=false;
 if(r.i<S.players.length-1){r.i++;drawReveal()}
 else{r.paused=false;r.endAt=Date.now()+r.left*1000;show("play");drawPlay();runTimer()}});
$("pauseBtn").addEventListener("click",()=>{const r=S.r;if(r.paused){if(r.left<=0)return;r.paused=false;r.endAt=Date.now()+r.left*1000}else{r.left=remaining();r.paused=true}drawPlay()});
$("plusBtn").addEventListener("click",()=>{const r=S.r;if(r.paused)r.left=Math.max(0,r.left)+60;else r.endAt+=60000;drawPlay()});
$("solveBtn").addEventListener("click",()=>{clearInterval(tick);show("result");drawResult()});
$("againBtn").addEventListener("click",startRound);
$("setupBtn").addEventListener("click",()=>{show("setup");drawSetup()});
$("rulesBtn").addEventListener("click",()=>{try{$("rules").showModal()}catch(e){$("rules").setAttribute("open","")}});
$("closeRules").addEventListener("click",()=>$("rules").close());

function start(){
 let saved={};try{saved=JSON.parse(localStorage.getItem(SAVE_KEY)||"{}")}catch(e){}
 S=Object.assign({},def,saved,{phase:"setup",r:null});
 if(!Array.isArray(S.players))S.players=[];
 if(!Array.isArray(S.cats))S.cats=Object.keys(W);
 S.cats=S.cats.filter(c=>W[c]);
 if(S.phase!=="setup"&&!S.r)S.phase="setup";
 drawSetup();show("setup");
}
start();

// Second guard against zoom on iOS: a fast second tap outside of buttons and inputs.
document.addEventListener("dblclick",e=>e.preventDefault(),{passive:false});
let lastTouchEnd=0;
document.addEventListener("touchend",e=>{const now=Date.now();if(now-lastTouchEnd<350&&!e.target.closest("button, a, input, label"))e.preventDefault();lastTouchEnd=now},{passive:false});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).catch(()=>{});
})();
