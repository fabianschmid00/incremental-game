// Spion: pass-and-play party game. Only the settings are saved (key: SAVE_KEY).
(() => {
const SAVE_KEY = "spion:settings-v1";
const L={
 "Bank":["Kassierer","Filialleiter","Sicherheitsmann","Kunde","Bankräuber","Berater","Geldtransporter-Fahrer","Azubi"],
 "Bauernhof":["Bauer","Bäuerin","Traktorfahrer","Tierarzt","Erntehelfer","Hofladen-Verkäufer","Stadtkind im Urlaub","Melker"],
 "Baustelle":["Bauleiter","Kranführer","Maurer","Architekt","Elektriker","Praktikant","Baggerfahrer","Statiker"],
 "Bibliothek":["Bibliothekar","Leseratte","Schüler mit Referat","Kopierer-Blockierer","Vorleserin","Ruhestörer","Aushilfe","Autor bei der Lesung"],
 "Burg":["König","Königin","Ritter","Hofnarr","Burgwache","Burgkoch","Tourist","Burggespenst"],
 "Campingplatz":["Platzwart","Camper","Wanderer","Kind","Wohnmobilfahrer","Grillmeister","Kioskbesitzer","Zeltnachbar"],
 "Casino":["Croupier","Spieler","Türsteher","Barkeeper","Glückspilz","Pechvogel","Casino-Chef","Falschspieler"],
 "Escape Room":["Spielleiter","Rätselprofi","Klaustrophobiker","Teamleiter","Zuspätkommer","Geburtstagskind","Planloser","Schauspieler im Kostüm"],
 "Feuerwache":["Feuerwehrmann","Einsatzleiter","Neuling","Gerätewart","Notrufannahme","Brandschutzprüfer","Besuchergruppe","Feuerwehrhund"],
 "Fitnessstudio":["Trainer","Bodybuilder","Anfänger","Empfang","Yogalehrerin","Reinigungskraft","Crossfitter","Physiotherapeut"],
 "Flughafen":["Sicherheitskontrolle","Zollbeamter","Reisender","Gepäckabfertiger","Fluglotse","Duty-Free-Verkäufer","Abholer mit Schild","Verspäteter Passagier"],
 "Flugzeug":["Pilot","Flugbegleiter","Passagier 1. Klasse","Passagier Economy","Mechaniker","Flugsicherheitsbegleiter","Kind am Fenster","Passagier mit Flugangst"],
 "Freizeitpark":["Fahrgast","Mitarbeiter am Fahrgeschäft","Maskottchen","Eisverkäufer","Sanitäter","Kind","Parkdirektor","Fotoverkäufer"],
 "Friseursalon":["Friseur","Kunde","Azubi","Inhaber","Kosmetikerin","Wartende Person","Barbier","Lieferant"],
 "Fußballstadion":["Schiedsrichter","Stürmer","Torwart","Fan","Trainer","Würstchenverkäufer","Stadionsprecher","Balljunge"],
 "Gefängnis":["Wärter","Häftling","Gefängnisdirektor","Anwalt","Besucher","Gefängniskoch","Psychologe","Ausbrecher"],
 "Hochzeit":["Braut","Bräutigam","Trauzeuge","DJ","Fotograf","Schwiegermutter","Pfarrer","Blumenkind"],
 "Hotel":["Rezeptionist","Gast","Zimmermädchen","Portier","Hoteldirektor","Barkeeper","Koch","Hochzeitspaar"],
 "Kino":["Kartenverkäufer","Zuschauer","Filmvorführer","Popcornverkäufer","Pärchen beim Date","Filmkritiker","Platzanweiser","Zuspätkommer"],
 "Kirche":["Pfarrer","Organist","Messdiener","Brautpaar","Tourist","Chorsänger","Küster","Gemeindemitglied"],
 "Krankenhaus":["Chirurg","Krankenpfleger","Patient","Besucher","Pathologe","Notarzt","Anästhesist","Hebamme"],
 "Kreuzfahrtschiff":["Kapitän","Animateur","Kellner","Rentnerpaar","Bordarzt","Entertainer","Passagier","Steward"],
 "Museum":["Kurator","Besucher","Museumswächter","Kunstdieb","Führer","Restaurator","Lehrer mit Schulklasse","Audioguide-Nutzer"],
 "Oktoberfest":["Bedienung","Besucher","Blaskapelle","Schausteller","Security","Brezenverkäufer","Karussellbetreiber","Sanitäter"],
 "Piratenschiff":["Kapitän","Matrose","Koch","Gefangener","Steuermann","Schatzsucher","Papagei","Schiffsjunge"],
 "Polarstation":["Forscher","Koch","Arzt","Expeditionsleiter","Hundeschlitten-Führer","Funker","Gletscherforscher","Pinguinforscher"],
 "Polizeiwache":["Kommissar","Verdächtiger","Anwalt","Streifenpolizist","Zeuge","Journalist","Hundeführer","Taschendieb"],
 "Raumstation":["Kommandant","Ingenieur","Wissenschaftler","Arzt","Weltraumtourist","Funker","Pilot","Biologe"],
 "Restaurant":["Koch","Kellner","Gast","Restaurantkritiker","Spüler","Sommelier","Geburtstagskind","Lieferfahrer"],
 "Schule":["Lehrer","Schüler","Hausmeister","Rektor","Sportlehrer","Elternvertreter","Klassensprecher","Schulsekretärin"],
 "Skigebiet":["Skilehrer","Liftwart","Snowboarder","Hüttenwirt","Bergretter","Anfänger","Pistenraupenfahrer","Après-Ski-Gast"],
 "Strand":["Rettungsschwimmer","Surfer","Eisverkäufer","Tourist","Fotograf","Kind mit Sandburg","Muschelsammler","Beachvolleyballer"],
 "Supermarkt":["Kassierer","Kunde","Filialleiter","Regalauffüller","Metzger","Ladendetektiv","Quengelndes Kind","Bäckereiverkäufer"],
 "Tankstelle":["Kassierer","LKW-Fahrer","Motorradfahrer","Nachtschicht-Kunde","Mechaniker","Tankwart","Reisebusfahrer","Waschanlagen-Kunde"],
 "U-Boot":["Kapitän","Sonar-Techniker","Koch","Maschinist","Funker","Matrose","Torpedo-Offizier","Schiffsarzt"],
 "Universität":["Professor","Student","Doktorand","Mensakoch","Hausmeister","Erstsemester","Tutor","Gasthörer"],
 "Weihnachtsmarkt":["Glühweinverkäufer","Besucher","Weihnachtsmann","Schausteller","Taschendieb","Kind","Chor","Bratwurstverkäufer"],
 "Wellness-Spa":["Masseur","Gast","Saunameister","Bademeister","Kosmetikerin","Rezeption","Yogalehrer","Pärchen"],
 "Zirkus":["Clown","Akrobat","Dompteur","Zuschauer","Zauberer","Zirkusdirektor","Jongleur","Feuerspucker"],
 "Zoo":["Tierpfleger","Tierarzt","Besucher","Kind","Kassierer","Fotograf","Zoodirektor","Futterlieferant"],
 "Zug":["Zugbegleiter","Lokführer","Pendler","Tourist","Schwarzfahrer","Imbisswagen-Verkäufer","Familie mit Kindern","Radfahrer mit Fahrrad"]
};
// EASY: fewer, well-known locations with simple roles. L: all locations (normal).
const EASY={
 "Bank":["Kassierer","Filialleiter","Sicherheitsmann","Kunde","Bankräuber","Berater","Azubi","Rentner"],
 "Bauernhof":["Bauer","Bäuerin","Traktorfahrer","Tierarzt","Erntehelfer","Hofladen-Verkäufer","Stadtkind im Urlaub","Hofhund"],
 "Campingplatz":["Platzwart","Camper","Wanderer","Kind","Wohnmobilfahrer","Grillmeister","Kioskbesitzer","Zeltnachbar"],
 "Feuerwache":["Feuerwehrmann","Einsatzleiter","Neuling","Notrufannahme","Besuchergruppe","Feuerwehrhund","Koch der Wache","Kind beim Tag der offenen Tür"],
 "Fitnessstudio":["Trainer","Bodybuilder","Anfänger","Empfang","Yogalehrerin","Reinigungskraft","Läufer auf dem Laufband","Physiotherapeut"],
 "Flugzeug":["Pilot","Flugbegleiter","Passagier","Kind am Fenster","Passagier mit Flugangst","Urlauber","Geschäftsmann","Baby"],
 "Freizeitpark":["Fahrgast","Mitarbeiter am Fahrgeschäft","Maskottchen","Eisverkäufer","Sanitäter","Kind","Parkdirektor","Fotoverkäufer"],
 "Friseursalon":["Friseur","Kunde","Azubi","Inhaber","Wartende Person","Kind beim ersten Haarschnitt","Barbier","Lieferant"],
 "Fußballstadion":["Schiedsrichter","Stürmer","Torwart","Fan","Trainer","Würstchenverkäufer","Stadionsprecher","Balljunge"],
 "Hochzeit":["Braut","Bräutigam","Trauzeuge","DJ","Fotograf","Schwiegermutter","Pfarrer","Blumenkind"],
 "Hotel":["Rezeptionist","Gast","Zimmermädchen","Koch","Barkeeper","Hochzeitspaar","Kofferträger","Hoteldirektor"],
 "Kino":["Kartenverkäufer","Zuschauer","Popcornverkäufer","Pärchen beim Date","Zuspätkommer","Platzanweiser","Kind","Putzkraft"],
 "Krankenhaus":["Arzt","Krankenpfleger","Patient","Besucher","Notarzt","Chirurg","Hebamme","Putzkraft"],
 "Polizeiwache":["Kommissar","Verdächtiger","Anwalt","Streifenpolizist","Zeuge","Polizeihund","Taschendieb","Praktikant"],
 "Restaurant":["Koch","Kellner","Gast","Geburtstagskind","Lieferfahrer","Spüler","Familie mit Kindern","Chef"],
 "Schule":["Lehrer","Schüler","Hausmeister","Rektor","Sportlehrer","Klassensprecher","Sekretärin","Mutter beim Elternabend"],
 "Strand":["Rettungsschwimmer","Surfer","Eisverkäufer","Tourist","Kind mit Sandburg","Sonnenbader","Muschelsammler","Fotograf"],
 "Supermarkt":["Kassierer","Kunde","Filialleiter","Regalauffüller","Metzger","Bäcker","Quengelndes Kind","Ladendetektiv"],
 "Weihnachtsmarkt":["Glühweinverkäufer","Besucher","Weihnachtsmann","Schausteller","Taschendieb","Kind","Chor","Bratwurstverkäufer"],
 "Zirkus":["Clown","Akrobat","Dompteur","Zuschauer","Zauberer","Zirkusdirektor","Jongleur","Feuerspucker"],
 "Zoo":["Tierpfleger","Tierarzt","Besucher","Kind","Kassierer","Fotograf","Zoodirektor","Eisverkäufer"],
 "Zug":["Zugbegleiter","Lokführer","Pendler","Tourist","Schwarzfahrer","Familie mit Kindern","Radfahrer mit Fahrrad","Schläfer"]
};
const set=()=>S.easy?EASY:L;
const names=()=>Object.keys(set());
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const eye='<svg class="eye" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const def={phase:"setup",players:[],spy:1,mins:8,easy:true,r:null};
let S,tick;
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const maxSpy=()=>Math.max(1,Math.floor((S.players.length-1)/2));
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify({players:S.players,spy:S.spy,mins:S.mins,easy:S.easy}))}catch(e){}}
function show(p){S.phase=p;for(const id of["setup","reveal","play","result"])$(id).classList.toggle("hide",id!==p);scrollTo(0,0)}

function drawSetup(){
 $("players").innerHTML=S.players.map((p,i)=>`<span class="chip">${esc(p)}<button data-del="${i}" aria-label="${esc(p)} entfernen">×</button></span>`).join("");
 if(S.spy>maxSpy())S.spy=maxSpy();
 $("spyV").textContent=S.spy;$("minsV").textContent=S.mins;
 const n=S.players.length;
 $("pNote").textContent=n<3?`Noch ${3-n} Spieler nötig.`:`${n} Spieler bereit.`;
 $("locNote").textContent=`${names().length} ${S.easy?"einfache":"normale"} Orte mit je ${set()[names()[0]].length} Rollen.`;$("easy").checked=S.easy;
 $("startBtn").disabled=n<3;$("startBtn").style.opacity=n<3?.4:1;
 save();
}

function startRound(){
 const NAMES=names();let loc=NAMES[rnd(NAMES.length)];
 if(S.r&&S.r.loc===loc)loc=NAMES[(NAMES.indexOf(loc)+1)%NAMES.length];
 const n=S.players.length,spies=shuffle([...Array(n).keys()]).slice(0,S.spy);
 let pool=shuffle(set()[loc]);const roles=[];
 for(let i=0;i<n;i++){if(spies.includes(i)){roles.push(null);continue}if(!pool.length)pool=shuffle(set()[loc]);roles.push(pool.pop())}
 S.r={loc,spies,roles,i:0,open:false,start:rnd(n),left:S.mins*60,endAt:0,paused:true,x:[],end:null};
 show("reveal");drawReveal();
}

function drawReveal(){
 const r=S.r,n=S.players.length,c=$("rCard");
 $("dots").innerHTML=S.players.map((_,i)=>`<i class="${i<r.i?"on":""}"></i>`).join("");
 $("rName").textContent=S.players[r.i];
 c.className="card";
 if(!r.open)c.innerHTML=eye+'<div class="tap">Tippen zum Aufdecken</div><div class="sub">Nur du darfst hinschauen</div>';
 else if(r.spies.includes(r.i)){c.classList.add("spy");c.innerHTML='<div class="lbl">Du bist der</div><div class="big">Spion</div><div class="sub">Finde den Ort heraus, ohne aufzufallen.'+(r.spies.length>1?' Es gibt noch einen weiteren Spion.':'')+'</div>'}
 else{c.classList.add("loc");c.innerHTML=`<div class="lbl">Ort</div><div class="big">${esc(r.loc)}</div><div class="role">Rolle: ${esc(r.roles[r.i])}</div><div class="sub">Verrate den Ort nicht zu deutlich.</div>`}
 $("nextBtn").classList.toggle("hide",!r.open);
 $("nextBtn").textContent=r.i===n-1?"Verbergen & Spiel starten":"Verbergen & weitergeben";
}

const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const remaining=()=>S.r.paused?S.r.left:(S.r.endAt-Date.now())/1000;
function drawLocs(){$("locs").innerHTML=names().map(l=>`<button data-l="${esc(l)}" class="${S.r.x.includes(l)?"x":""}">${esc(l)}</button>`).join("")}
function drawPlay(){
 const r=S.r,s=remaining();
 $("starter").textContent=S.players[r.start];
 $("timer").textContent=s<=0?"Zeit!":fmt(s);
 $("timer").classList.toggle("low",s<=60);
 $("barI").style.width=Math.max(0,Math.min(100,s/(S.mins*60)*100))+"%";
 $("pauseBtn").textContent=r.paused?"Weiter":"Pause";
 if(s<=0&&!r.paused){r.paused=true;r.left=0;try{navigator.vibrate&&navigator.vibrate([300,150,300])}catch(e){}$("pauseBtn").textContent="Weiter"}
}
function runTimer(){clearInterval(tick);tick=setInterval(()=>{if(S.phase==="play")drawPlay()},250)}

function drawResult(){
 const r=S.r;
 $("verdict").textContent=r.end==="win"?`Richtig geraten: ${r.loc}. Der Spion gewinnt!`:r.end==="lose"?`Falsch geraten: ${r.guess}. Die Spieler gewinnen!`:"Hattet ihr den richtigen Verdacht?";
 $("verdict").style.color=r.end==="win"?"var(--red)":r.end==="lose"?"var(--acc)":"var(--ink)";
 $("spyLbl").textContent=r.spies.length>1?"Die Spione waren":"Der Spion war";
 $("spyNames").innerHTML=r.spies.map(i=>esc(S.players[i])).join("<br>");
 $("locOut").textContent=r.loc;
 $("roles").innerHTML=S.players.map((p,i)=>`<div><span>${esc(p)}</span><span>${r.roles[i]?esc(r.roles[i]):"Spion"}</span></div>`).join("");
}
function finish(end,guess){clearInterval(tick);const r=S.r;if(!r.paused){r.left=remaining();r.paused=true}r.end=end;r.guess=guess||null;show("result");drawResult()}

$("addForm").addEventListener("submit",e=>{e.preventDefault();const v=$("nameIn").value.trim();if(v&&S.players.length<20){S.players.push(v);$("nameIn").value="";drawSetup()}$("nameIn").focus()});
$("players").addEventListener("click",e=>{const b=e.target.closest("[data-del]");if(b){S.players.splice(+b.dataset.del,1);drawSetup()}});
document.querySelectorAll("[data-s]").forEach(b=>b.addEventListener("click",()=>{const d=+b.dataset.d;
 if(b.dataset.s==="spy")S.spy=Math.max(1,Math.min(maxSpy(),S.spy+d));else S.mins=Math.max(2,Math.min(20,S.mins+d));drawSetup()}));
$("easy").addEventListener("change",e=>{S.easy=e.target.checked;drawSetup()});
$("startBtn").addEventListener("click",()=>{if(S.players.length>=3)startRound()});
const flip=()=>{if(!S.r.open){S.r.open=true;drawReveal()}};
$("rCard").addEventListener("click",flip);
$("rCard").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();flip()}});
$("nextBtn").addEventListener("click",()=>{const r=S.r;r.open=false;
 if(r.i<S.players.length-1){r.i++;drawReveal()}
 else{r.paused=false;r.endAt=Date.now()+r.left*1000;show("play");drawLocs();drawPlay();runTimer()}});
$("pauseBtn").addEventListener("click",()=>{const r=S.r;if(r.paused){if(r.left<=0)return;r.paused=false;r.endAt=Date.now()+r.left*1000}else{r.left=remaining();r.paused=true}drawPlay()});
$("plusBtn").addEventListener("click",()=>{const r=S.r;if(r.paused)r.left=Math.max(0,r.left)+60;else r.endAt+=60000;drawPlay()});
$("locs").addEventListener("click",e=>{const b=e.target.closest("[data-l]");if(!b)return;const l=b.dataset.l,x=S.r.x;S.r.x=x.includes(l)?x.filter(y=>y!==l):[...x,l];b.classList.toggle("x")});
$("guessBtn").addEventListener("click",()=>{$("gLocs").innerHTML=names().map(l=>`<button data-g="${esc(l)}">${esc(l)}</button>`).join("");try{$("guessDlg").showModal()}catch(e){$("guessDlg").setAttribute("open","")}});
$("gLocs").addEventListener("click",e=>{const b=e.target.closest("[data-g]");if(!b)return;$("guessDlg").close();finish(b.dataset.g===S.r.loc?"win":"lose",b.dataset.g)});
$("closeGuess").addEventListener("click",()=>$("guessDlg").close());
$("solveBtn").addEventListener("click",()=>finish(null));
$("againBtn").addEventListener("click",startRound);
$("setupBtn").addEventListener("click",()=>{show("setup");drawSetup()});
$("rulesBtn").addEventListener("click",()=>{try{$("rules").showModal()}catch(e){$("rules").setAttribute("open","")}});
$("closeRules").addEventListener("click",()=>$("rules").close());

function start(){
 let saved={};try{saved=JSON.parse(localStorage.getItem(SAVE_KEY)||"{}")}catch(e){}
 S=Object.assign({},def,saved,{phase:"setup",r:null});
 if(!Array.isArray(S.players))S.players=[];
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
