// Note Shredder — main game logic and UI.
"use strict";

(() => {
  const SAVE_KEY = "noteshredder-save-v1";
  const COST_GROWTH = 1.15;
  const OFFLINE_CAP_S = 8 * 3600;
  const DIPLOMA_BASE = 1e6;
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
      stats: { notesShredded: 0, ownShredded: 0, giftsShredded: 0, giftsSent: 0, bossesBeaten: 0, crits: 0, clicks: 0, graduations: 0 },
      achievements: {}, myNotes: [], inbox: [], lastSave: Date.now(),
    };
  }
  let S = freshState();
  const G = { sps: 0, click: 1, mult: 1, friendsOnline: 0, crit: 0, players: [], boss: null };
  let buyMode = "1";
  let current = null; // current note on the desk

  // ---------- formatting ----------
  const SUFFIX = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
  function fmt(n) {
    if (!isFinite(n)) return "∞";
    if (n < 1000) return n < 10 && n % 1 !== 0 ? n.toFixed(1) : Math.floor(n).toString();
    const e = Math.floor(Math.log10(n) / 3);
    if (e < SUFFIX.length) return (n / Math.pow(1000, e)).toFixed(2) + " " + SUFFIX[e];
    return n.toExponential(2);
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
      n = { ...g, subject: "Gift", kind: "gift" };
    } else if (S.myNotes.length && Math.random() < 0.5) {
      const idx = Math.floor(Math.random() * S.myNotes.length);
      const m = S.myNotes.splice(idx, 1)[0];
      n = { ...m, subject: "Personal", kind: "own" };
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
    $("note-from").textContent = n.kind === "gift" ? `✈️ thrown by ${n.from} · ${GIFT_BONUS}× bonus` :
      n.kind === "own" ? `✍️ your note · ${OWN_BONUS}× bonus` : "";
    const color = SUBJECT_COLORS[n.subject] || "#fff6a8";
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
    floatText(`+${fmt(dmg)}`, x, y, crit);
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
    gain(bonus);
    S.stats.notesShredded++;
    if (n.kind === "own") { S.stats.ownShredded++; Net.connected && Net.send({ t: "feed", text: `shredded their own note “${n.title}” ✍️` }); }
    if (n.kind === "gift") { S.stats.giftsShredded++; Net.connected && Net.send({ t: "feed", text: `shredded “${n.title}” from ${n.from} 💥` }); }
    burst(rectCenterX(), 300, 40);
    floatText(`Shredded! +${fmt(bonus)}`, rectCenterX() - 60, 280, true);
    showNote(pickNote());
  }
  function rectCenterX() { return $("desk").clientWidth / 2; }

  // ---------- my notes ----------
  function addNotes() {
    const title = $("w-title").value.trim() || "My note";
    const text = $("w-text").value.trim();
    if (!text) { toast("Write some text first."); return; }
    const parts = $("w-split").checked ? text.split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean) : [text];
    let added = 0;
    parts.forEach((t, i) => {
      if (S.myNotes.length >= MAX_PILE) return;
      S.myNotes.push({ title: (parts.length > 1 ? `${title} #${i + 1}` : title).slice(0, 40), text: t.slice(0, 400) });
      added++;
    });
    $("w-text").value = "";
    toast(added ? `Added ${added} note${added > 1 ? "s" : ""} to your pile.` : "Your pile is full.");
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
      const shred = btn("✂️", "Shred now", () => {
        const m = S.myNotes.splice(i, 1)[0];
        if (current && current.kind === "own") S.myNotes.push({ title: current.title, text: current.text });
        if (current && current.kind === "gift") S.inbox.unshift({ title: current.title, text: current.text, from: current.from });
        showNote(makeNote({ ...m, subject: "Personal", kind: "own" }));
        renderMyNotes();
      });
      const throwB = btn("✈️", "Throw at friend", () => throwNote(i));
      throwB.disabled = !canThrow;
      const del = btn("🗑", "Delete", () => { S.myNotes.splice(i, 1); renderMyNotes(); });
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
    if (!to) { toast("Pick a friend to throw at."); return; }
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
      c.textContent = `✈️ ${S.inbox.length} thrown note${S.inbox.length > 1 ? "s" : ""} waiting`;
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
    for (const s of SHREDDERS) {
      const e = shopEls[s.id];
      const n = buyCount(s);
      const c = costOf(s, n);
      const owned = S.owned[s.id] || 0;
      const visible = owned > 0 || prevOwned || S.allTotal >= s.baseCost * 0.5;
      e.li.classList.toggle("hidden", !visible);
      e.li.classList.toggle("can", S.shreds >= c);
      e.li.classList.toggle("cannot", S.shreds < c);
      e.own.textContent = owned;
      e.ct.textContent = `${n > 1 ? "×" + n + " " : ""}${fmt(c)}`;
      e.cps.textContent = `${fmt(s.cps * shredderMult(s.id) * G.mult)}/s each`;
      prevOwned = owned > 0;
    }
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
          toast(`${u.icon} ${u.name} bought!`);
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
    $("graduate").disabled = p <= 0;
  }
  function graduate() {
    const p = pendingDiplomas();
    if (p <= 0) return;
    if (!confirm(`Graduate now and earn ${p} diploma${p > 1 ? "s" : ""}? Your shreds, shredders and upgrades reset.`)) return;
    S.diplomas += p;
    S.stats.graduations++;
    Object.assign(S, freshRun());
    recompute();
    showNote(pickNote());
    upgradeKey = "";
    Net.connected && Net.send({ t: "feed", text: `graduated 🎓 and now has ${S.diplomas} diplomas!` });
    toast(`🎓 Congratulations! You now have ${S.diplomas} diplomas.`);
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
        toast(`🏆 Trophy: ${a.name}`);
        Net.connected && Net.send({ t: "feed", text: `earned the trophy “${a.name}” 🏆` });
      }
    }
    if (changed) buildAchievements();
  }

  // ---------- stats tab ----------
  function updateStats() {
    const rows = [
      ["Lifetime shreds", fmt(S.allTotal)], ["Shreds this run", fmt(S.runTotal)],
      ["Notes shredded", S.stats.notesShredded], ["Own notes shredded", S.stats.ownShredded],
      ["Thrown notes shredded", S.stats.giftsShredded], ["Notes thrown", S.stats.giftsSent],
      ["Final Exams destroyed", S.stats.bossesBeaten], ["Tears", S.stats.clicks],
      ["Critical tears", S.stats.crits], ["Graduations", S.stats.graduations],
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
      name: S.name || "Student", total: S.allTotal, sps: G.sps, click: G.click,
      diplomas: S.diplomas, notes: S.stats.notesShredded,
    }));
    Net.on("status", (st) => {
      const badge = $("net-badge");
      badge.className = "badge " + (st.state === "online" ? "online" : st.state === "connecting" ? "connecting" : st.state === "error" ? "error" : "offline");
      badge.textContent = st.state === "online" ? `Room ${st.code}` : st.state === "connecting" ? "Connecting…" : st.state === "error" ? "Error" : "Solo";
      const on = st.state === "online";
      $("mp-offline").classList.toggle("hidden", on || st.state === "connecting");
      $("mp-online").classList.toggle("hidden", !on);
      $("room-code").textContent = st.code || "";
      $("mp-status").textContent = on ? (st.isHost ? "You are the host. Keep this tab open so friends stay connected." : "Connected to the host.") : st.text;
      $("chat").disabled = !on; $("chat-send").disabled = !on;
      if (on && st.isHost) history.replaceState(null, "", "#room=" + st.code);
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
      toast(`✈️ ${from} threw “${note.title}” at you!`);
      renderQueue();
    });
    Net.on("boss", (b) => {
      if (b && (!G.boss || G.boss.id !== b.id)) toast(`🚨 ${b.name} appeared!`);
      G.boss = b;
      renderBoss();
    });
    Net.on("bossEnd", (e) => {
      G.boss = null;
      renderBoss();
      if (e.win && e.helped) {
        const reward = Math.max(G.sps * 180, G.click * 300, 200);
        gain(reward);
        S.stats.bossesBeaten++;
        toast(`🏆 Final Exam destroyed! You earned ${fmt(reward)} shreds. MVP: ${e.mvp}`);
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
      n.textContent = `${p.host ? "👑 " : ""}${p.name}${p.me ? " (you)" : ""}${p.diplomas ? " · 🎓" + p.diplomas : ""}`;
      const d = document.createElement("div"); d.className = "pd";
      d.textContent = `${fmt(p.total)} shreds · ${fmt(p.sps)}/s · ${fmt(p.notes)} notes`;
      li.append(n, d);
      ul.append(li);
    }
    // throw target select
    const sel = $("throw-target");
    const prev = sel.value;
    sel.textContent = "";
    const friends = G.players.filter((p) => !p.me);
    if (!friends.length) { const o = new Option("— no friends online —", ""); sel.append(o); }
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
  }

  function renderBoss() {
    const b = G.boss;
    $("boss").classList.toggle("hidden", !b);
    if (!b) return;
    $("boss-name").textContent = "🚨 " + b.name;
    $("boss-bar").style.width = (100 * b.hp / b.maxHp) + "%";
    $("boss-hp").textContent = `${fmt(b.hp)} / ${fmt(b.maxHp)} — your shredders also help automatically`;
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
  function floatText(text, x, y, crit) {
    const d = document.createElement("div");
    d.className = "float" + (crit ? " crit" : "");
    d.textContent = text;
    d.style.left = x + "px"; d.style.top = y + "px";
    $("desk").append(d);
    setTimeout(() => d.remove(), 800);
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
    return out;
  }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) S = mergeSave(JSON.parse(raw));
    } catch (e) { S = freshState(); }
  }
  function offlineProgress() {
    recompute();
    const dt = Math.min(OFFLINE_CAP_S, (Date.now() - S.lastSave) / 1000);
    if (dt > 30 && G.sps > 0) {
      const earned = G.sps * dt;
      gain(earned);
      toast(`💤 While you were away, your shredders made ${fmt(earned)} shreds.`);
    }
  }

  // ---------- main loop ----------
  let last = performance.now();
  let uiTimer = 0;
  function frame(now) {
    const dt = Math.min(1, (now - last) / 1000);
    last = now;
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
      $("mult").textContent = parts.length ? `Bonuses: ${parts.join(" · ")} · total ×${G.mult.toFixed(2)}` : "";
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
    $("note").addEventListener("click", (e) => tear(e.detail === 0 ? null : e));
    document.addEventListener("keydown", (e) => {
      if (e.code !== "Space" || e.repeat) return;
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(tag)) return;
      e.preventDefault();
      tear(null);
    });
    $("boss-card").addEventListener("click", (e) => {
      if (!G.boss) return;
      let dmg = G.click;
      if (Math.random() < G.crit) dmg *= 10;
      bossDmgBuffer += dmg;
      G.boss.hp = Math.max(0, G.boss.hp - dmg); // optimistic, the host sends the real value
      renderBoss();
    });
    $("w-add").addEventListener("click", addNotes);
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
    $("save-now").addEventListener("click", () => { save(); toast("Saved."); });
    $("export").addEventListener("click", () => {
      $("save-box").value = btoa(unescape(encodeURIComponent(JSON.stringify(S))));
      $("save-box").select();
      toast("Save code is in the box. Copy it somewhere safe.");
    });
    $("import").addEventListener("click", () => {
      try {
        const data = JSON.parse(decodeURIComponent(escape(atob($("save-box").value.trim()))));
        S = mergeSave(data);
        recompute(); buildAchievements(); renderMyNotes(); showNote(pickNote()); upgradeKey = "";
        $("name").value = S.name;
        save();
        toast("Save imported.");
      } catch (e) { toast("That save code is not valid."); }
    });
    $("hard-reset").addEventListener("click", () => {
      if (!confirm("Delete your save completely? This cannot be undone.")) return;
      localStorage.removeItem(SAVE_KEY);
      S = freshState();
      recompute(); buildAchievements(); renderMyNotes(); showNote(pickNote()); upgradeKey = "";
      toast("Save deleted.");
    });

    $("name").value = S.name;
    $("name").addEventListener("input", () => { S.name = $("name").value.trim().slice(0, 20); });
    $("host").addEventListener("click", () => Net.host());
    $("join").addEventListener("click", () => Net.join($("join-code").value));
    $("join-code").addEventListener("keydown", (e) => { if (e.key === "Enter") Net.join($("join-code").value); });
    $("leave").addEventListener("click", () => Net.leave());
    $("copy-link").addEventListener("click", () => {
      const url = location.origin + location.pathname + "#room=" + Net.code;
      navigator.clipboard.writeText(url).then(() => toast("Invite link copied!"), () => toast(url));
    });
    $("chat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = $("chat").value.trim();
      if (!text) return;
      Net.send({ t: "chat", text });
      $("chat").value = "";
    });
    window.addEventListener("beforeunload", save);
    setInterval(save, 10000);
    setInterval(checkAchievements, 1000);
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
      $("join-code").value = m[1].toUpperCase();
      if (!S.name) toast("Enter your name, then press Join.");
      else Net.join(m[1]);
    }
  }

  init();
})();
