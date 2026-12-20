// Note Shredder — main game logic and UI.
"use strict";

(() => {
  const SAVE_KEY = "noteshredder-save-v1";
  const COST_GROWTH = 1.18;
  const DIPLOMA_BASE = 1e11;
  const OWN_BONUS = 5;
  const GIFT_BONUS = 3;
  const MAX_INBOX = 20;
  const MAX_PILE = 200;

  const $ = (id) => document.getElementById(id);

  // ---------- state ----------
  function freshRun() {
    return { shreds: 0, runTotal: 0, owned: {}, upgrades: {} };
  }
  function freshState() {
    return {
      v: 1, ...freshRun(), allTotal: 0, diplomas: 0, name: "",
      stats: { memesShredded: 0, masterShredded: 0, ipads: 0, notesShredded: 0, ownShredded: 0, giftsShredded: 0, giftsSent: 0, bossesBeaten: 0, crits: 0, clicks: 0, graduations: 0 },
      achievements: {}, memes: {}, myNotes: [], inbox: [], lastSave: Date.now(),
    };
  }
  let S = freshState();
  const G = { sps: 0, click: 1, mult: 1, friendsOnline: 0, crit: 0, players: [], boss: null };
  let buyMode = "1";
  let current = null; // current note on the desk
  let invite = null;  // room code and broker from an invite link

  // ---------- formatting ----------
  const SUFFIX = ["", "Tsd.", "Mio.", "Mrd.", "Bio.", "Brd.", "Trio.", "Trd.", "Quadr.", "Quadrd.", "Quint.", "Quintd."];
  function fmt(n) {
    if (!isFinite(n)) return "∞";
    if (n < 1000) return n < 10 && n % 1 !== 0 ? n.toFixed(1).replace(".", ",") : Math.floor(n).toString();
    const e = Math.floor(Math.log10(n) / 3);
    if (e < SUFFIX.length) return (n / Math.pow(1000, e)).toFixed(2).replace(".", ",") + " " + SUFFIX[e];
    return n.toExponential(2).replace(".", ",");
  }

  // ---------- derived values ----------
  function shredderMult(id) {
    let m = 1;
    for (const u of UPGRADES) if (u.type === "shredderMult" && u.target === id && S.upgrades[u.id]) m *= u.value;
    return m;
  }
  function friendBonusPer() {
    let b = 0.10;
    for (const u of UPGRADES) if (u.type === "friendBonus" && S.upgrades[u.id]) b += u.value;
    return b;
  }
  function recompute() {
    let global = 1;
    for (const u of UPGRADES) if (u.type === "globalMult" && S.upgrades[u.id]) global *= u.value;
    global *= 1 + 0.1 * S.diplomas;
    global *= 1 + friendBonusPer() * G.friendsOnline;
    G.mult = global;

    let sps = 0;
    for (const s of SHREDDERS) sps += (S.owned[s.id] || 0) * s.cps * shredderMult(s.id);
    G.sps = sps * global;

    let base = 1, cm = 1, fromSps = 0, crit = 0;
    for (const u of UPGRADES) {
      if (!S.upgrades[u.id]) continue;
      if (u.type === "click") base += u.value;
      else if (u.type === "clickMult") cm *= u.value;
      else if (u.type === "clickSps") fromSps += u.value;
      else if (u.type === "critChance") crit += u.value;
    }
    G.click = base * cm * global + G.sps * fromSps;
    G.crit = crit;
  }

  function costOf(s, n) {
    const owned = S.owned[s.id] || 0;
    const first = s.baseCost * Math.pow(COST_GROWTH, owned);
    return first * (Math.pow(COST_GROWTH, n) - 1) / (COST_GROWTH - 1);
  }
  function maxAffordable(s) {
    const owned = S.owned[s.id] || 0;
    const first = s.baseCost * Math.pow(COST_GROWTH, owned);
    return Math.max(0, Math.floor(Math.log(S.shreds * (COST_GROWTH - 1) / first + 1) / Math.log(COST_GROWTH)));
  }

  function gain(n) { S.shreds += n; S.runTotal += n; S.allTotal += n; }

  // ---------- notes ----------
  function pickNote() {
    let n;
    if (S.inbox.length) {
      const g = S.inbox.shift();
      n = { ...g, subject: "Geschenk", kind: "gift" };
    } else if (S.stats.notesShredded >= 5 && Math.random() < IPAD_CHANCE) {
      const ip = IPAD_NOTES[Math.floor(Math.random() * IPAD_NOTES.length)];
      n = { ...ip, subject: "Tablet", kind: "ipad" };
    } else if (MEMES.length && S.stats.notesShredded >= 3 && Math.random() < MEME_CHANCE) {
      // Prefer memes you have not shredded yet, so the trophy is reachable.
      const fresh = MEMES.filter((m) => !S.memes[m.file]);
      const pool = fresh.length && Math.random() < 0.7 ? fresh : MEMES;
      const m = pool[Math.floor(Math.random() * pool.length)];
      n = { title: m.title, text: "", img: m.file, subject: "Klassenchat-Meme", kind: "meme" };
    } else if (Math.random() < MASTER_CHANCE) {
      const mn = MASTER_NOTES[Math.floor(Math.random() * MASTER_NOTES.length)];
      n = { ...mn, kind: "master" };
    } else if (S.myNotes.length && Math.random() < 0.5) {
      const idx = Math.floor(Math.random() * S.myNotes.length);
      const m = S.myNotes.splice(idx, 1)[0];
      n = { ...m, subject: "Eigene", kind: "own" };
      renderMyNotes();
    } else {
      const l = NOTE_LIBRARY[Math.floor(Math.random() * NOTE_LIBRARY.length)];
      n = { ...l, kind: "lib" };
    }
    return makeNote(n);
  }

  function makeNote(n) {
    // Longer notes take more tears but pay more.
    const tears = 6 + Math.min(24, n.text.length / 20);
    n.maxHp = n.hp = Math.max(1, G.click) * tears;
    n.tilt = (Math.random() * 6 - 3).toFixed(1) + "deg";
    return n;
  }

  function showNote(n) {
    current = n;
    const el = $("note");
    $("note-subject").textContent = n.subject;
    $("note-title").textContent = n.title;
    $("note-text").textContent = n.text;
    const img = $("note-img");
    img.classList.toggle("hidden", !n.img);
    if (n.img) img.src = n.img; else img.removeAttribute("src");
    el.classList.toggle("meme", n.kind === "meme");
    $("note-from").textContent = n.kind === "gift" ? `✈️ geworfen von ${n.from} · ${GIFT_BONUS}× Bonus` :
      n.kind === "own" ? `✍️ deine Notiz · ${OWN_BONUS}× Bonus` :
      n.kind === "ipad" ? `🍏 Das ist kein Papier. ${IPAD_BONUS}× Bonus. Egal, weiter!` :
      n.kind === "master" ? `⭐ Seltene Master-Notiz · ${MASTER_BONUS}× Bonus` :
      n.kind === "meme" ? `😂 Meme ${memeProgress()} · ${MEME_BONUS}× Bonus` :
      n.lecturer ? `🎓 Vorlesung bei ${n.lecturer}` : "";
    el.classList.toggle("master", n.kind === "master");
    el.classList.toggle("ipad", n.kind === "ipad");
    const color = n.kind === "ipad" ? "#4a4d57" : SUBJECT_COLORS[n.subject] || "#fff6a8";
    if (n.kind === "ipad") toast("😳 Moment … das ist doch kein Papier?!");
    $("desk").style.setProperty("--note-color", color);
    el.style.setProperty("--tilt", n.tilt);
    el.style.setProperty("--progress", 0);
    $("strips").style.height = "0px";
    el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
    renderQueue();
    updateNoteBar();
  }

  function updateNoteBar() {
    if (!current) return;
    const p = 1 - current.hp / current.maxHp;
    $("note").style.setProperty("--progress", (p * 0.85).toFixed(3));
    $("strips").style.height = Math.round(p * 90) + "px";
    $("note-bar").style.width = (100 - p * 100) + "%";
    $("note-hp").textContent = `${fmt(current.hp)} / ${fmt(current.maxHp)}`;
  }

  function tear(evt) {
    if (!current) return;
    S.stats.clicks++;
    let dmg = G.click;
    const crit = Math.random() < G.crit;
    if (crit) { dmg *= 10; S.stats.crits++; }
    gain(dmg);
    current.hp -= dmg;
    const rect = $("desk").getBoundingClientRect();
    const x = evt && evt.clientX ? evt.clientX - rect.left : rect.width / 2 + (Math.random() * 80 - 40);
    const y = evt && evt.clientY ? evt.clientY - rect.top : 120;
    const ipad = current.kind === "ipad";
    floatText(ipad && Math.random() < 0.5 ? IPAD_TEARS[Math.floor(Math.random() * IPAD_TEARS.length)] : `+${fmt(dmg)}`, x, y, crit || ipad);
    burst(x, Math.min(y + 20, 240), 6 + (crit ? 14 : 0));
    const el = $("note");
    el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
    if (current.hp <= 0) finishNote(); else updateNoteBar();
  }

  function finishNote() {
    const n = current;
    let bonus = n.maxHp * 0.5;
    if (n.kind === "own") bonus *= OWN_BONUS;
    if (n.kind === "gift") bonus *= GIFT_BONUS;
    if (n.kind === "ipad") bonus *= IPAD_BONUS;
    if (n.kind === "master") { bonus *= MASTER_BONUS; S.stats.masterShredded++; }
    if (n.kind === "meme") {
      bonus *= MEME_BONUS;
      S.stats.memesShredded++;
      const isNew = !S.memes[n.img];
      S.memes[n.img] = true;
      toast(`😂 ${MEME_QUIPS[Math.floor(Math.random() * MEME_QUIPS.length)]}${isNew ? ` (${memeProgress()} Memes)` : ""}`);
    }
    gain(bonus);
    S.stats.notesShredded++;
    if (n.kind === "own") { S.stats.ownShredded++; Net.connected && Net.send({ t: "feed", text: `hat eine eigene Notiz geschreddert: „${n.title}“ ✍️` }); }
    if (n.kind === "gift") { S.stats.giftsShredded++; Net.connected && Net.send({ t: "feed", text: `hat „${n.title}“ von ${n.from} geschreddert 💥` }); }
    if (n.kind === "ipad") {
      S.stats.ipads++;
      Net.connected && Net.send({ t: "feed", text: `hat aus Versehen ein iPad geschreddert 📱💥 („${n.title}“)` });
      toast(IPAD_QUIPS[Math.floor(Math.random() * IPAD_QUIPS.length)]);
      burst(rectCenterX(), 300, 120);
    } else burst(rectCenterX(), 300, 40);
    floatText(`Geschreddert! +${fmt(bonus)}`, rectCenterX() - 60, 280, true);
    const quips = n.kind === "own" ? OWN_QUIPS : QUIPS;
    if (n.kind !== "ipad" && Math.random() < 0.6) floatText(quips[Math.floor(Math.random() * quips.length)], 20, 300, false, "quip");
    showNote(pickNote());
  }
  function memeProgress() {
    return `${MEMES.filter((m) => S.memes[m.file]).length}/${MEMES.length}`;
  }
  function rectCenterX() { return $("desk").clientWidth / 2; }

  // ---------- my notes ----------
  function addNotes() {
    const title = $("w-title").value.trim() || "Meine Notiz";
    const text = $("w-text").value.trim();
    if (!text) { toast("Schreib zuerst einen Text."); return; }
    const parts = $("w-split").checked ? text.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean) : [text];
    let added = 0;
    parts.forEach((t, i) => {
      if (S.myNotes.length >= MAX_PILE) return;
      S.myNotes.push({ title: (parts.length > 1 ? `${title} #${i + 1}` : title).slice(0, 40), text: t.slice(0, 400) });
      added++;
    });
    $("w-text").value = "";
    toast(added ? `${added} Notiz${added > 1 ? "en" : ""} zu deinem Stapel hinzugefügt.` : "Dein Stapel ist voll.");
    renderMyNotes();
  }

  function renderMyNotes() {
    const ul = $("my-notes");
    ul.textContent = "";
    $("my-count").textContent = S.myNotes.length;
    const canThrow = Net.connected && G.players.some((p) => !p.me);
    S.myNotes.forEach((n, i) => {
      const li = document.createElement("li");
      const span = document.createElement("span");
      span.textContent = n.title + " — " + n.text;
      span.title = n.text;
      const shred = btn("✂️", "Jetzt schreddern", () => {
        const m = S.myNotes.splice(i, 1)[0];
        if (current && current.kind === "own") S.myNotes.push({ title: current.title, text: current.text });
        if (current && current.kind === "gift") S.inbox.unshift({ title: current.title, text: current.text, from: current.from });
        showNote(makeNote({ ...m, subject: "Eigene", kind: "own" }));
        renderMyNotes();
      });
      const throwB = btn("✈️", "Auf Freund:in werfen", () => throwNote(i));
      throwB.disabled = !canThrow;
      const del = btn("🗑", "Löschen", () => { S.myNotes.splice(i, 1); renderMyNotes(); });
      li.append(span, shred, throwB, del);
      ul.append(li);
    });
  }

  function btn(label, title, fn) {
    const b = document.createElement("button");
    b.className = "mini"; b.type = "button"; b.textContent = label; b.title = title;
    b.addEventListener("click", fn);
    return b;
  }

  function throwNote(i) {
    const to = $("throw-target").value;
    if (!to) { toast("Wähle eine Person, auf die du werfen willst."); return; }
    const n = S.myNotes.splice(i, 1)[0];
    Net.send({ t: "gift", to, note: { title: n.title, text: n.text } });
    S.stats.giftsSent++;
    renderMyNotes();
  }

  function renderQueue() {
    const q = $("queue");
    q.textContent = "";
    if (S.inbox.length) {
      const c = document.createElement("span");
      c.className = "chip";
      c.textContent = `✈️ ${S.inbox.length} geworfene Notiz${S.inbox.length > 1 ? "en warten" : " wartet"}`;
      q.append(c);
    }
  }

  // ---------- shop ----------
  const shopEls = {};
  function buildShop() {
    const ul = $("shop");
    ul.textContent = "";
    for (const s of SHREDDERS) {
      const li = document.createElement("li");
      li.innerHTML = `<div class="ico"></div><div><div class="nm"></div><div class="ds"></div><div class="ds cps"></div></div><div><div class="own"></div><div class="ct"></div></div>`;
      li.querySelector(".ico").textContent = s.icon;
      li.querySelector(".nm").textContent = s.name;
      li.querySelector(".ds").textContent = s.desc;
      li.addEventListener("click", () => buyShredder(s));
      ul.append(li);
      shopEls[s.id] = { li, own: li.querySelector(".own"), ct: li.querySelector(".ct"), cps: li.querySelector(".cps") };
    }
  }

  function buyCount(s) {
    if (buyMode === "max") return Math.max(1, maxAffordable(s));
    return Number(buyMode);
  }

  function buyShredder(s) {
    const n = buyCount(s);
    const c = costOf(s, n);
    if (S.shreds < c) return;
    S.shreds -= c;
    S.owned[s.id] = (S.owned[s.id] || 0) + n;
    recompute();
  }

  function updateShop() {
    let prevOwned = true;
    let canBuy = false;
    for (const s of SHREDDERS) {
      const e = shopEls[s.id];
      const n = buyCount(s);
      const c = costOf(s, n);
      const owned = S.owned[s.id] || 0;
      const visible = owned > 0 || prevOwned || S.allTotal >= s.baseCost * 0.5;
      e.li.classList.toggle("hidden", !visible);
      e.li.classList.toggle("can", S.shreds >= c);
      e.li.classList.toggle("cannot", S.shreds < c);
      if (visible && S.shreds >= c) canBuy = true;
      e.own.textContent = owned;
      e.ct.textContent = `${n > 1 ? "×" + n + " " : ""}${fmt(c)}`;
      e.cps.textContent = `${fmt(s.cps * shredderMult(s.id) * G.mult)}/s pro Stück`;
      prevOwned = owned > 0;
    }
    $("shop-count").classList.toggle("hidden", !canBuy);
  }

  function upgradeVisible(u) {
    if (S.upgrades[u.id]) return false;
    if (u.need) return (S.owned[u.target] || 0) >= u.need;
    return S.allTotal >= u.cost * 0.4;
  }

  let upgradeKey = "";
  function updateUpgrades() {
    const list = UPGRADES.filter(upgradeVisible).sort((a, b) => a.cost - b.cost);
    const key = list.map((u) => u.id).join(",");
    const ul = $("upgrades");
    if (key !== upgradeKey) {
      upgradeKey = key;
      ul.textContent = "";
      for (const u of list) {
        const li = document.createElement("li");
        li.dataset.id = u.id;
        li.innerHTML = `<div class="ico"></div><div><div class="nm"></div><div class="ds"></div></div><div class="ct"></div>`;
        li.querySelector(".ico").textContent = u.icon;
        li.querySelector(".nm").textContent = u.name;
        li.querySelector(".ds").textContent = u.desc;
        li.querySelector(".ct").textContent = fmt(u.cost);
        li.addEventListener("click", () => {
          if (S.shreds < u.cost || S.upgrades[u.id]) return;
          S.shreds -= u.cost; S.upgrades[u.id] = true; recompute();
          toast(`${u.icon} ${u.name} gekauft!`);
        });
        ul.append(li);
      }
      $("no-upgrades").classList.toggle("hidden", list.length > 0);
    }
    let affordable = 0;
    for (const li of ul.children) {
      const u = UPGRADES.find((x) => x.id === li.dataset.id);
      const can = S.shreds >= u.cost;
      if (can) affordable++;
      li.classList.toggle("can", can);
      li.classList.toggle("cannot", !can);
    }
    const pill = $("up-count");
    pill.textContent = affordable;
    pill.classList.toggle("hidden", affordable === 0);
  }

  // ---------- graduation ----------
  function diplomasFor(total) { return Math.floor(Math.sqrt(total / DIPLOMA_BASE)); }
  function pendingDiplomas() { return Math.max(0, diplomasFor(S.allTotal) - S.diplomas); }
  function updateGraduate() {
    const p = pendingDiplomas();
    $("dip-now").textContent = S.diplomas;
    $("dip-gain").textContent = p;
    const next = Math.pow(diplomasFor(S.allTotal) + 1, 2) * DIPLOMA_BASE;
    $("dip-next").textContent = fmt(next);
    $("dip-total").textContent = fmt(S.allTotal);
    $("graduate").disabled = p <= 0;
  }
  function graduate() {
    const p = pendingDiplomas();
    if (p <= 0) return;
    if (!confirm(`Jetzt den Abschluss machen und ${p} Diplom${p > 1 ? "e" : ""} bekommen? Deine Schnipsel, Schredder und Upgrades werden zurückgesetzt.`)) return;
    S.diplomas += p;
    S.stats.graduations++;
    Object.assign(S, freshRun());
    recompute();
    showNote(pickNote());
    upgradeKey = "";
    Net.connected && Net.send({ t: "feed", text: `hat den Abschluss gemacht 🎓 und hat jetzt ${S.diplomas} Diplome!` });
    toast(`🎓 Glückwunsch! Du hast jetzt ${S.diplomas} Diplome.`);
    save();
  }

  // ---------- achievements ----------
  function buildAchievements() {
    const ul = $("achievements");
    ul.textContent = "";
    for (const a of ACHIEVEMENTS) {
      const li = document.createElement("li");
      li.id = "ach-" + a.id;
      const b = document.createElement("b"); b.textContent = (S.achievements[a.id] ? "🏆 " : "🔒 ") + a.name;
      li.append(b, document.createTextNode(a.desc));
      li.classList.toggle("got", !!S.achievements[a.id]);
      ul.append(li);
    }
  }
  function checkAchievements() {
    let changed = false;
    for (const a of ACHIEVEMENTS) {
      if (!S.achievements[a.id] && a.check(S, G)) {
        S.achievements[a.id] = Date.now();
        changed = true;
        toast(`🏆 Trophäe: ${a.name}`);
        Net.connected && Net.send({ t: "feed", text: `hat die Trophäe „${a.name}“ bekommen 🏆` });
      }
    }
    if (changed) buildAchievements();
  }

  // ---------- stats tab ----------
  function updateStats() {
    const rows = [
      ["Schnipsel insgesamt", fmt(S.allTotal)], ["Schnipsel in diesem Durchgang", fmt(S.runTotal)],
      ["Notizen geschreddert", S.stats.notesShredded], ["Eigene Notizen geschreddert", S.stats.ownShredded],
      ["Geworfene Notizen geschreddert", S.stats.giftsShredded], ["Notizen geworfen", S.stats.giftsSent],
      ["Abschlussprüfungen zerstört", S.stats.bossesBeaten], ["Risse", S.stats.clicks],
      ["Kritische Risse", S.stats.crits], ["Geschredderte iPads", S.stats.ipads], ["Master-Notizen geschreddert", S.stats.masterShredded], ["Abschlüsse", S.stats.graduations],
    ];
    const ul = $("stats");
    ul.textContent = "";
    for (const [k, v] of rows) {
      const li = document.createElement("li");
      const a = document.createElement("span"); a.textContent = k;
      const b = document.createElement("b"); b.textContent = v;
      li.append(a, b); ul.append(li);
    }
  }

  // ---------- multiplayer ----------
  let bossDmgBuffer = 0;
  function setupNet() {
    Net.setInfoProvider(() => ({
      name: S.name || "Gast", total: S.allTotal, sps: G.sps, click: G.click,
      diplomas: S.diplomas, notes: S.stats.notesShredded,
    }));
    Net.on("status", (st) => {
      const badge = $("net-badge");
      badge.className = "badge " + (st.state === "online" ? "online" : st.state === "connecting" ? "connecting" : st.state === "error" ? "error" : "offline");
      badge.textContent = st.state === "online" ? `Raum ${st.code}` : st.state === "connecting" ? "Verbinde…" : st.state === "error" ? "Fehler" : "Solo";
      const on = st.state === "online";
      $("mp-offline").classList.toggle("hidden", on || st.state === "connecting");
      $("mp-online").classList.toggle("hidden", !on);
      $("room-code").textContent = st.code || "";
      $("mp-status").textContent = on ? (st.isHost ? "Du bist der Host. Lass diesen Tab offen, damit deine Freunde verbunden bleiben." : "Mit dem Host verbunden.") : st.text;
      $("chat").disabled = !on; $("chat-send").disabled = !on;
      if (on && st.isHost) history.replaceState(null, "", "#room=" + st.code + "&b=" + st.broker);
      if (!on) history.replaceState(null, "", location.pathname + location.search);
    });
    Net.on("players", (list) => {
      G.players = list;
      G.friendsOnline = Math.max(0, list.length - 1);
      recompute();
      renderPlayers();
    });
    Net.on("feed", (text) => addFeed(text));
    Net.on("chat", ({ from, text }) => addFeed(text, from));
    Net.on("gift", ({ from, note }) => {
      if (S.inbox.length >= MAX_INBOX) return;
      S.inbox.push({ title: note.title, text: note.text, from });
      toast(`✈️ ${from} hat „${note.title}“ auf dich geworfen!`);
      renderQueue();
    });
    Net.on("boss", (b) => {
      if (b && (!G.boss || G.boss.id !== b.id)) toast(`🚨 ${b.name} ist aufgetaucht!`);
      G.boss = b;
      renderBoss();
      $("desk-dot").classList.toggle("hidden", !b || $("page-desk").classList.contains("active"));
    });
    Net.on("bossEnd", (e) => {
      G.boss = null;
      renderBoss();
      if (e.win && e.helped) {
        const reward = Math.max(G.sps * 180, G.click * 300, 200);
        gain(reward);
        S.stats.bossesBeaten++;
        toast(`🏆 Prüfung zerstört! Du bekommst ${fmt(reward)} Schnipsel. MVP: ${e.mvp}`);
        burst(rectCenterX(), 100, 80);
      }
    });
    setInterval(() => {
      if (G.boss && bossDmgBuffer > 0) { Net.send({ t: "bossHit", dmg: bossDmgBuffer }); bossDmgBuffer = 0; }
    }, 300);
  }

  function renderPlayers() {
    const ul = $("players");
    ul.textContent = "";
    const sorted = [...G.players].sort((a, b) => b.total - a.total);
    for (const p of sorted) {
      const li = document.createElement("li");
      if (p.me) li.className = "me";
      const n = document.createElement("div"); n.className = "pn";
      n.textContent = `${p.host ? "👑 " : ""}${p.name}${p.me ? " (du)" : ""}${p.diplomas ? " · 🎓" + p.diplomas : ""}`;
      const d = document.createElement("div"); d.className = "pd";
      d.textContent = `${fmt(p.total)} Schnipsel · ${fmt(p.sps)}/s · ${fmt(p.notes)} Notizen`;
      li.append(n, d);
      ul.append(li);
    }
    // throw target select
    const sel = $("throw-target");
    const prev = sel.value;
    sel.textContent = "";
    const friends = G.players.filter((p) => !p.me);
    if (!friends.length) { const o = new Option("— niemand online —", ""); sel.append(o); }
    for (const f of friends) sel.append(new Option(f.name, f.id));
    if (friends.some((f) => f.id === prev)) sel.value = prev;
    $("friend-bonus").textContent = `+${Math.round(friendBonusPer() * G.friendsOnline * 100)}%`;
    renderMyNotes();
  }

  function addFeed(text, from) {
    const ul = $("feed");
    const li = document.createElement("li");
    if (from) {
      li.className = "chat";
      const b = document.createElement("b"); b.textContent = from + ": ";
      li.append(b, document.createTextNode(text));
    } else li.textContent = text;
    ul.prepend(li);
    while (ul.children.length > 80) ul.lastChild.remove();
    if (!$("page-party").classList.contains("active")) $("party-dot").classList.remove("hidden");
  }

  function renderBoss() {
    const b = G.boss;
    $("boss").classList.toggle("hidden", !b);
    if (!b) return;
    $("boss-name").textContent = "🚨 " + b.name;
    $("boss-bar").style.width = (100 * b.hp / b.maxHp) + "%";
    $("boss-hp").textContent = `${fmt(b.hp)} / ${fmt(b.maxHp)} — deine Schredder helfen automatisch mit`;
  }

  // ---------- effects ----------
  const fx = { canvas: null, ctx: null, parts: [] };
  function setupFx() {
    fx.canvas = $("fx");
    fx.ctx = fx.canvas.getContext("2d");
    const resize = () => { fx.canvas.width = fx.canvas.clientWidth; fx.canvas.height = fx.canvas.clientHeight; };
    resize();
    window.addEventListener("resize", resize);
  }
  function burst(x, y, count) {
    const color = getComputedStyle($("desk")).getPropertyValue("--note-color").trim() || "#fff6a8";
    for (let i = 0; i < count && fx.parts.length < 400; i++) {
      fx.parts.push({
        x, y, vx: Math.random() * 6 - 3, vy: Math.random() * -5 - 1, w: 3 + Math.random() * 4, h: 8 + Math.random() * 14,
        r: Math.random() * Math.PI, vr: Math.random() * 0.4 - 0.2, life: 1, color,
      });
    }
  }
  function drawFx(dt) {
    const { ctx, canvas, parts } = fx;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += 12 * dt; p.x += p.vx * 60 * dt; p.y += p.vy * 60 * dt; p.r += p.vr; p.life -= dt * 0.7;
      if (p.life <= 0 || p.y > canvas.height + 20) { parts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.5);
      ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.strokeStyle = "rgba(0,0,0,.15)"; ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
  }
  function floatText(text, x, y, crit, extra) {
    const d = document.createElement("div");
    d.className = "float" + (crit ? " crit" : "") + (extra ? " " + extra : "");
    d.textContent = text;
    d.style.left = x + "px"; d.style.top = y + "px";
    $("desk").append(d);
    setTimeout(() => d.remove(), extra ? 2200 : 800);
  }
  function toast(text) {
    const t = document.createElement("div");
    t.className = "toast"; t.textContent = text;
    $("toasts").append(t);
    setTimeout(() => t.remove(), 4000);
    while ($("toasts").children.length > 5) $("toasts").firstChild.remove();
  }

  // ---------- save / load ----------
  function save() {
    S.lastSave = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ }
  }
  function mergeSave(data) {
    const base = freshState();
    const out = { ...base, ...data, stats: { ...base.stats, ...(data.stats || {}) } };
    for (const k of ["shreds", "runTotal", "allTotal", "diplomas"]) if (typeof out[k] !== "number" || !isFinite(out[k])) out[k] = 0;
    if (!Array.isArray(out.myNotes)) out.myNotes = [];
    if (!Array.isArray(out.inbox)) out.inbox = [];
    if (typeof out.owned !== "object" || !out.owned) out.owned = {};
    if (typeof out.upgrades !== "object" || !out.upgrades) out.upgrades = {};
    if (typeof out.achievements !== "object" || !out.achievements) out.achievements = {};
    if (typeof out.memes !== "object" || !out.memes) out.memes = {};
    return out;
  }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) S = mergeSave(JSON.parse(raw));
    } catch (e) { S = freshState(); }
  }
  // The game keeps running while the app is closed: on return, add the missed time.
  function awayText(sec) {
    const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60);
    return d ? `${d} T ${h} h` : h ? `${h} h ${m} min` : `${m} min`;
  }
  function catchUp(sec) {
    recompute();
    if (sec < 1 || G.sps <= 0) return;
    const earned = G.sps * sec;
    gain(earned);
    S.stats.longestAway = Math.max(S.stats.longestAway || 0, sec);
    if (sec >= 60) toast(`💤 Du warst ${awayText(sec)} weg. Deine Schredder haben ${fmt(earned)} Schnipsel gemacht.`);
  }
  function offlineProgress() {
    catchUp(Math.max(0, (Date.now() - S.lastSave) / 1000));
  }

  // ---------- main loop ----------
  let last = performance.now();
  let lastWall = Date.now();
  let uiTimer = 0;
  function frame(now) {
    let dt = Math.min(1, (now - last) / 1000);
    last = now;
    // Browsers pause hidden pages. Add the paused time from the wall clock.
    const wall = Date.now(), wallDt = (wall - lastWall) / 1000;
    lastWall = wall;
    if (wallDt > 2) { catchUp(wallDt); dt = 0; }
    gain(G.sps * dt);
    if (G.boss) bossDmgBuffer += G.sps * 0.25 * dt;
    drawFx(dt);
    uiTimer += dt;
    if (uiTimer > 0.1) {
      uiTimer = 0;
      $("shreds").textContent = fmt(S.shreds);
      $("sps").textContent = fmt(G.sps);
      $("click").textContent = fmt(G.click);
      const parts = [];
      if (S.diplomas) parts.push(`🎓 +${S.diplomas * 10}%`);
      if (G.friendsOnline) parts.push(`👥 +${Math.round(friendBonusPer() * G.friendsOnline * 100)}%`);
      $("mult").textContent = parts.length ? `Boni: ${parts.join(" · ")} · gesamt ×${G.mult.toFixed(2).replace(".", ",")}` : "";
      updateShop();
      updateUpgrades();
      updateGraduate();
      if (G.boss) {
        const left = Math.max(0, Math.ceil((G.boss.endsAt - Date.now()) / 1000));
        $("boss-time").textContent = left + "s";
      }
    }
    requestAnimationFrame(frame);
  }

  // ---------- wiring ----------
  function wire() {
    // Pointerdown reacts at once on touch screens, and fast taps do not become a zoom.
    $("note").addEventListener("pointerdown", (e) => { e.preventDefault(); tear(e); });
    $("note").addEventListener("click", (e) => { if (e.detail === 0) tear(null); }); // keyboard
    $("desk").addEventListener("dblclick", (e) => e.preventDefault());
    document.addEventListener("gesturestart", (e) => e.preventDefault());
    let lastTouch = 0;
    document.addEventListener("touchend", (e) => {
      const now = Date.now();
      // A fast second tap zooms on iOS. Block it everywhere except on form fields and buttons
      // (buttons have touch-action: manipulation, and they must take fast taps).
      if (now - lastTouch < 350 && e.target.closest && !e.target.closest("button, a, input, textarea, select, label")) e.preventDefault();
      lastTouch = now;
    }, { passive: false });
    document.addEventListener("keydown", (e) => {
      if (e.code !== "Space" || e.repeat) return;
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(tag)) return;
      e.preventDefault();
      tear(null);
    });
    $("boss-card").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (!G.boss) return;
      let dmg = G.click;
      if (Math.random() < G.crit) dmg *= 10;
      bossDmgBuffer += dmg;
      G.boss.hp = Math.max(0, G.boss.hp - dmg); // optimistic, the host sends the real value
      renderBoss();
    });
    $("w-add").addEventListener("click", addNotes);
    // Bottom navigation: one page at a time. On wide screens the desk stays visible on the left.
    const wide = window.matchMedia("(min-width: 1000px)");
    const showPage = (name) => {
      if (name === "desk" && wide.matches) name = "shop";
      document.querySelectorAll(".page").forEach((p) => p.classList.toggle("active", p.id === "page-" + name));
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.page === name));
      if (name === "party") $("party-dot").classList.add("hidden");
      if (name === "desk") $("desk-dot").classList.add("hidden");
      if (name === "more" && !$("tab-settings").classList.contains("hidden")) updateStats();
    };
    document.querySelectorAll(".nav-btn").forEach((b) => b.addEventListener("click", () => showPage(b.dataset.page)));
    if (wide.matches) showPage("shop");
    wide.addEventListener("change", () => {
      const active = document.querySelector(".nav-btn.active");
      showPage(active ? active.dataset.page : "desk");
    });
    document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x === t));
      document.querySelectorAll(".tab-body").forEach((b) => b.classList.toggle("hidden", b.id !== "tab-" + t.dataset.tab));
      if (t.dataset.tab === "settings") updateStats();
    }));
    document.querySelectorAll("[data-buy]").forEach((b) => b.addEventListener("click", () => {
      buyMode = b.dataset.buy;
      document.querySelectorAll("[data-buy]").forEach((x) => x.classList.toggle("active", x === b));
    }));
    $("graduate").addEventListener("click", graduate);
    $("save-now").addEventListener("click", () => { save(); toast("Gespeichert."); });
    $("export").addEventListener("click", () => {
      $("save-box").value = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
      $("save-box").select();
      toast("Der Speichercode steht im Feld. Kopiere ihn an einen sicheren Ort.");
    });
    $("import").addEventListener("click", () => {
      try {
        const data = JSON.parse(decodeURIComponent(escape(atob($("save-box").value.trim()))));
        S = mergeSave(data);
        recompute(); buildAchievements(); renderMyNotes(); showNote(pickNote()); upgradeKey = "";
        $("name").value = S.name;
        save();
        toast("Spielstand importiert.");
      } catch (e) { toast("Dieser Speichercode ist ungültig."); }
    });
    $("hard-reset").addEventListener("click", () => {
      if (!confirm("Spielstand komplett löschen? Das kann man nicht rückgängig machen.")) return;
      localStorage.removeItem(SAVE_KEY);
      S = freshState();
      recompute(); buildAchievements(); renderMyNotes(); showNote(pickNote()); upgradeKey = "";
      toast("Spielstand gelöscht.");
    });

    $("name").value = S.name;
    $("name").addEventListener("input", () => { S.name = $("name").value.trim().slice(0, 20); });
    $("host").addEventListener("click", () => Net.host());
    const joinNow = () => {
      const code = $("join-code").value.trim().toUpperCase();
      Net.join(code, invite && invite.code === code ? invite.broker : undefined);
    };
    $("join").addEventListener("click", joinNow);
    $("join-code").addEventListener("keydown", (e) => { if (e.key === "Enter") joinNow(); });
    $("leave").addEventListener("click", () => Net.leave());
    $("copy-link").addEventListener("click", () => {
      const url = location.origin + location.pathname + "#room=" + Net.code + "&b=" + Net.broker;
      navigator.clipboard.writeText(url).then(() => toast("Einladungslink kopiert!"), () => toast(url));
    });
    $("chat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = $("chat").value.trim();
      if (!text) return;
      Net.send({ t: "chat", text });
      $("chat").value = "";
    });
    window.addEventListener("beforeunload", save);
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
    setInterval(save, 10000);
    setInterval(checkAchievements, 1000);
    // Now and then a fake message from the class chat pops up.
    (function chatLoop() {
      setTimeout(() => {
        if (!document.hidden) toast(`💬 TMT19Gr3: ${CHAT_LINES[Math.floor(Math.random() * CHAT_LINES.length)]}`);
        chatLoop();
      }, 70000 + Math.random() * 110000);
    })();
  }

  function init() {
    load();
    offlineProgress();
    buildShop();
    buildAchievements();
    setupFx();
    setupNet();
    wire();
    recompute();
    renderMyNotes();
    showNote(pickNote());
    requestAnimationFrame(frame);
    // Auto-join from invite link
    const m = location.hash.match(/room=([A-Za-z0-9]+)/);
    if (m) {
      const b = location.hash.match(/b=(\d)/);
      invite = { code: m[1].toUpperCase(), broker: b ? Number(b[1]) : undefined };
      $("join-code").value = invite.code;
      if (!S.name) toast("Gib deinen Namen ein und klicke dann auf Beitreten.");
      else Net.join(invite.code, invite.broker);
    }
  }

  init();
})();
