// Multiplayer over a public MQTT broker (WebSocket, port 443).
// No own backend: the broker only forwards small JSON messages between the players of a room.
// Topology: one player is the host and keeps the shared state (player list, Final Exam boss).
// If the host leaves, the player who joined next takes over automatically.
"use strict";

const Net = (() => {
  // Brokers in order of preference. All players of a room must use the same one.
  const BROKERS = [
    { url: "wss://public.cloud.shiftr.io", username: "public", password: "public" },
    { url: "wss://broker.emqx.io:8084/mqtt" },
    { url: "wss://broker.hivemq.com:8884/mqtt" },
  ];
  const TOPIC_ROOT = "notiz-schredder/v2/";
  const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const BEAT_MS = 2000;          // player list / info interval
  const HOST_TIMEOUT_MS = 8000;  // host is gone after this silence
  const CLIENT_TIMEOUT_MS = 10000;
  const FIND_TIMEOUT_MS = 7000;  // how long to look for a room on one broker

  let client = null;
  let brokerIndex = 0;
  let myId = null;
  let joinedAt = 0;
  let isHost = false;
  let online = false;
  let roomCode = null;
  let base = "";
  let hostId = null;
  let lastHostMsg = 0;
  let lastList = [];            // client side: last player list from the host
  const players = new Map();    // host side: id -> { info, joinedAt, lastSeen }
  let handlers = {};
  let infoProvider = () => ({});
  let beatTimer = null;
  let bossTimer = null;
  let findTimer = null;
  let boss = null;
  let nextBossAt = 0;
  let session = 0;              // ignores events from an old connection

  function makeCode() {
    let c = "";
    for (let i = 0; i < 6; i++) c += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return c;
  }
  function makeId() { return Math.random().toString(36).slice(2, 12); }

  function emit(type, payload) { if (handlers[type]) handlers[type](payload); }
  function cleanStr(v, max) { return typeof v === "string" ? v.slice(0, max) : ""; }
  function cleanNum(v) { return typeof v === "number" && isFinite(v) && v >= 0 ? v : 0; }
  function cleanInfo(i) {
    i = i || {};
    return {
      name: cleanStr(i.name, 20) || "Gast",
      total: cleanNum(i.total), sps: cleanNum(i.sps), click: cleanNum(i.click),
      diplomas: cleanNum(i.diplomas), notes: cleanNum(i.notes),
    };
  }
  function cleanNote(n) {
    n = n || {};
    return { title: cleanStr(n.title, 40) || "Ohne Titel", text: cleanStr(n.text, 400) };
  }

  function setStatus(state, text) { emit("status", { state, text, code: roomCode, isHost, broker: brokerIndex }); }

  function publish(topic, msg) {
    if (client && client.connected) client.publish(topic, JSON.stringify({ ...msg, src: myId }));
  }

  // ---------- connection ----------
  function connect(index, onConnect, onFail) {
    const my = session;
    const b = BROKERS[index];
    // eslint-disable-next-line no-undef
    const c = mqtt.connect(b.url, {
      clientId: "ns_" + myId + "_" + Math.random().toString(36).slice(2, 6),
      username: b.username, password: b.password,
      clean: true, connectTimeout: 6000, reconnectPeriod: 3000, keepalive: 30,
      will: { topic: base + "/all", payload: JSON.stringify({ t: "gone", id: myId, src: myId }), qos: 0, retain: false },
    });
    let opened = false;
    const failTimer = setTimeout(() => { if (!opened && my === session) { c.end(true); onFail(); } }, 7000);
    c.on("connect", () => {
      if (my !== session) { c.end(true); return; }
      c.subscribe([base + "/all", base + "/host", base + "/to/" + myId], { qos: 0 });
      if (!opened) { opened = true; clearTimeout(failTimer); client = c; onConnect(); }
    });
    c.on("message", (topic, payload) => {
      if (my !== session) return;
      let msg;
      try { msg = JSON.parse(payload.toString()); } catch (e) { return; }
      if (!msg || typeof msg !== "object" || msg.src === myId) return;
      route(topic, msg);
    });
    c.on("offline", () => { if (my === session && opened) setStatus("connecting", "Verbindung weg, verbinde neu…"); });
    c.on("reconnect", () => {});
    c.on("error", () => {});
  }

  function route(topic, msg) {
    const kind = topic.slice(base.length + 1);
    if (kind === "host") { if (isHost) hostHandle(cleanStr(msg.src, 20), msg); return; }
    // "all" and "to/<me>"
    if (msg.t === "gone") { onGone(cleanStr(msg.id, 20)); return; }
    if (msg.t === "players") {
      if (isHost) {
        // Two hosts: the one who joined earlier wins.
        const other = cleanNum(msg.joinedAt);
        if (other < joinedAt || (other === joinedAt && msg.src < myId)) becomeClient(cleanStr(msg.src, 20));
        else return;
      }
      hostId = cleanStr(msg.src, 20);
      lastHostMsg = Date.now();
      if (!online) { online = true; clearTimeout(findTimer); setStatus("online", "Im Raum"); }
      if (Array.isArray(msg.list)) lastList = msg.list.slice(0, 32);
    }
    if (!isHost && msg.src === hostId) lastHostMsg = Date.now();
    if (!isHost || kind !== "all") clientHandle(msg);
  }

  function stopTimers() {
    clearInterval(beatTimer); beatTimer = null;
    clearInterval(bossTimer); bossTimer = null;
    clearTimeout(findTimer); findTimer = null;
  }

  function leave(silent) {
    session++;
    stopTimers();
    if (client) {
      try { client.publish(base + "/all", JSON.stringify({ t: "gone", id: myId, src: myId })); } catch (e) { /* ignore */ }
      const c = client;
      setTimeout(() => { try { c.end(true); } catch (e) { /* ignore */ } }, 200);
    }
    client = null; boss = null; players.clear(); lastList = [];
    isHost = false; online = false; roomCode = null; hostId = null;
    emit("players", []);
    emit("boss", null);
    if (!silent) setStatus("offline", "Nicht verbunden");
  }

  function start(code) {
    leave(true);
    roomCode = code;
    base = TOPIC_ROOT + code;
    myId = makeId();
    joinedAt = Date.now();
  }

  // ---------- host ----------
  function host() {
    start(makeCode());
    setStatus("connecting", "Raum wird erstellt…");
    const tryBroker = (i) => {
      if (i >= BROKERS.length) { leave(true); setStatus("error", "Kein Server erreichbar. Prüfe deine Internetverbindung."); return; }
      brokerIndex = i;
      connect(i, () => becomeHost([]), () => tryBroker(i + 1));
    };
    tryBroker(0);
  }

  function becomeHost(keep) {
    isHost = true;
    online = true;
    hostId = myId;
    stopTimers();
    players.clear();
    const now = Date.now();
    for (const p of keep) {
      if (p.id && p.id !== myId) players.set(p.id, { info: cleanInfo(p), joinedAt: cleanNum(p.joinedAt), lastSeen: now });
    }
    setStatus("online", "Du hostest den Raum");
    hostBeat();
    beatTimer = setInterval(hostBeat, BEAT_MS);
    nextBossAt = now + 90 * 1000;
    bossTimer = setInterval(hostBossTick, 500);
  }

  function becomeClient(newHost) {
    isHost = false;
    hostId = newHost;
    stopTimers();
    boss = null;
    players.clear();
    lastHostMsg = Date.now();
    beatTimer = setInterval(clientBeat, BEAT_MS);
    setStatus("online", "Im Raum");
  }

  function hostBeat() {
    const now = Date.now();
    for (const [id, p] of players) {
      if (now - p.lastSeen > CLIENT_TIMEOUT_MS) { players.delete(id); hostFeed(`👋 ${p.info.name} hat den Raum verlassen.`); }
    }
    broadcastPlayers();
  }

  function allPlayers() {
    const list = [{ id: myId, ...cleanInfo(infoProvider()), joinedAt, host: true }];
    for (const [id, p] of players) list.push({ id, ...p.info, joinedAt: p.joinedAt, host: false });
    return list;
  }

  function broadcast(msg) {
    clientHandle(msg);
    publish(base + "/all", msg);
  }
  function broadcastPlayers() {
    const list = allPlayers();
    lastList = list;
    broadcast({ t: "players", list, joinedAt });
  }
  function sendTo(id, msg) {
    if (id === myId) clientHandle(msg);
    else publish(base + "/to/" + id, msg);
  }
  function hostFeed(text) { broadcast({ t: "feed", text }); }

  function nameOf(id) {
    if (id === myId) return cleanInfo(infoProvider()).name;
    const p = players.get(id);
    return p ? p.info.name : "Jemand";
  }

  function hostHandle(from, msg) {
    if (!from) return;
    const known = players.get(from);
    if (known) known.lastSeen = Date.now();
    switch (msg.t) {
      case "hello": {
        const isNew = !known;
        if (players.size >= 15 && isNew) return;
        players.set(from, { info: cleanInfo(msg.info), joinedAt: cleanNum(msg.joinedAt) || Date.now(), lastSeen: Date.now() });
        if (isNew) {
          hostFeed(`🎉 ${nameOf(from)} ist dem Raum beigetreten!`);
          broadcastPlayers();
          if (boss) sendTo(from, { t: "boss", boss: publicBoss() });
        }
        break;
      }
      case "info":
        if (known) known.info = cleanInfo(msg.info);
        else hostHandle(from, { ...msg, t: "hello" });
        break;
      case "feed":
        hostFeed(`${nameOf(from)} ${cleanStr(msg.text, 120)}`);
        break;
      case "chat":
        broadcast({ t: "chat", from: nameOf(from), text: cleanStr(msg.text, 200) });
        break;
      case "gift": {
        const note = cleanNote(msg.note);
        const target = cleanStr(msg.to, 20);
        sendTo(target, { t: "gift", from: nameOf(from), note });
        hostFeed(`✈️ ${nameOf(from)} hat „${note.title}“ auf ${nameOf(target)} geworfen!`);
        break;
      }
      case "bossHit":
        hostBossHit(from, cleanNum(msg.dmg));
        break;
    }
  }

  function onGone(id) {
    if (!id) return;
    if (isHost) {
      const p = players.get(id);
      if (p) { players.delete(id); hostFeed(`👋 ${p.info.name} hat den Raum verlassen.`); broadcastPlayers(); }
    } else if (id === hostId) {
      migrate();
    }
  }

  // ---------- co-op boss "Final Exam" (host only) ----------
  const BOSS_NAMES = ["Klausur: Technische Mechanik 2", "Klausur: Regelungstechnik", "Klausur: Mathe 3 (Laplace!)",
    "Klausur: Elektrotechnik", "Der T3000-Bericht (40 Seiten)", "Labor-Testat: Mikrocontroller",
    "Klausur: Werkstoffkunde", "Die Bachelorarbeit", "Überraschungstest", "Gruppenreferat: Projektmanagement",
    "Klausur: Modellierung & Simulation", "Klausur: Sensorik 2", "Klausur: Wärmemanagement",
    "Die Studienarbeit", "TMT19 Gr. 3 Sammelklausur", "Master-Klausur: Roboterdynamik",
    "Master-Klausur: Machine Learning", "Master-Klausur: Multiple View Geometry"];
  const BOSS_DURATION = 45;

  function publicBoss() {
    if (!boss) return null;
    return { id: boss.id, name: boss.name, hp: boss.hp, maxHp: boss.maxHp, left: Math.max(0, (boss.endsAt - Date.now()) / 1000) };
  }

  function hostBossTick() {
    const now = Date.now();
    if (!boss && now >= nextBossAt) spawnBoss();
    if (boss) {
      if (now >= boss.endsAt) {
        broadcast({ t: "bossEnd", id: boss.id, win: false });
        hostFeed(`📝 ${boss.name} ist entkommen. Alle durchgefallen. Nächstes Mal klappt es!`);
        boss = null;
        nextBossAt = now + (150 + Math.random() * 120) * 1000;
      } else if (boss.dirty && now - boss.sentAt > 400) {
        boss.dirty = false;
        boss.sentAt = now;
        broadcast({ t: "boss", boss: publicBoss() });
      }
    }
  }

  function spawnBoss() {
    // HP sized so the group needs about 20 s of full effort (about 4 clicks per second each).
    let power = 0;
    for (const p of allPlayers()) power += p.sps * 0.25 + p.click * 4;
    const maxHp = Math.max(50, power * 20);
    boss = {
      id: Math.random().toString(36).slice(2),
      name: BOSS_NAMES[Math.floor(Math.random() * BOSS_NAMES.length)],
      hp: maxHp, maxHp, endsAt: Date.now() + BOSS_DURATION * 1000, dmg: new Map(), dirty: false, sentAt: 0,
    };
    broadcast({ t: "boss", boss: publicBoss() });
    hostFeed(`🚨 ${boss.name} ist aufgetaucht! Schreddert sie zusammen!`);
  }

  function hostBossHit(from, dmg) {
    if (!boss || dmg <= 0) return;
    dmg = Math.min(dmg, boss.maxHp);
    boss.hp = Math.max(0, boss.hp - dmg);
    boss.dmg.set(from, (boss.dmg.get(from) || 0) + dmg);
    boss.dirty = true;
    if (boss.hp <= 0) {
      let mvp = null, best = -1;
      for (const [id, d] of boss.dmg) if (d > best) { best = d; mvp = id; }
      const helpers = [...boss.dmg.keys()];
      broadcast({ t: "bossEnd", id: boss.id, win: true, helpers, mvp: nameOf(mvp) });
      hostFeed(`🏆 ${boss.name} zerstört! MVP: ${nameOf(mvp)}.`);
      boss = null;
      nextBossAt = Date.now() + (150 + Math.random() * 120) * 1000;
    }
  }

  // ---------- client ----------
  function join(code, broker) {
    code = (code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length < 4) { setStatus("error", "Ungültiger Raumcode"); return; }
    start(code);
    setStatus("connecting", "Suche Raum " + code + "…");
    const order = [];
    if (typeof broker === "number" && BROKERS[broker]) order.push(broker);
    for (let i = 0; i < BROKERS.length; i++) if (!order.includes(i)) order.push(i);
    const tryNext = (k) => {
      if (k >= order.length) { leave(true); setStatus("error", "Raum " + code + " nicht gefunden"); return; }
      const i = order[k];
      brokerIndex = i;
      if (client) { const c = client; client = null; try { c.end(true); } catch (e) { /* ignore */ } }
      session++;
      const mine = session;
      connect(i, () => {
        clientBeat();
        beatTimer = setInterval(clientBeat, BEAT_MS);
        findTimer = setTimeout(() => {
          if (mine !== session || online) return;
          clearInterval(beatTimer);
          tryNext(k + 1);
        }, FIND_TIMEOUT_MS);
      }, () => tryNext(k + 1));
    };
    tryNext(0);
  }

  function clientBeat() {
    if (isHost) return;
    publish(base + "/host", { t: online ? "info" : "hello", info: infoProvider(), joinedAt });
    if (online && Date.now() - lastHostMsg > HOST_TIMEOUT_MS) migrate();
  }

  // The host is gone: the player who joined earliest after the host takes over.
  function migrate() {
    lastList = lastList.filter((p) => p.id !== hostId);
    const next = [...lastList].sort((a, b) => cleanNum(a.joinedAt) - cleanNum(b.joinedAt) || (a.id < b.id ? -1 : 1))[0];
    if (!next) return;
    if (next.id === myId) {
      becomeHost(lastList);
      hostFeed(`👑 Der Host ist weg. ${nameOf(myId)} übernimmt den Raum.`);
    } else {
      hostId = next.id;
      lastHostMsg = Date.now();
    }
  }

  function clientHandle(msg) {
    switch (msg.t) {
      case "players":
        if (Array.isArray(msg.list)) {
          emit("players", msg.list.slice(0, 32).map((p) => ({
            ...cleanInfo(p), id: cleanStr(p.id, 20), host: !!p.host, me: p.id === myId,
          })));
        }
        break;
      case "feed": emit("feed", cleanStr(msg.text, 200)); break;
      case "chat": emit("chat", { from: cleanStr(msg.from, 20), text: cleanStr(msg.text, 200) }); break;
      case "gift": emit("gift", { from: cleanStr(msg.from, 20), note: cleanNote(msg.note) }); break;
      case "boss": {
        const b = msg.boss;
        if (!b) { emit("boss", null); break; }
        emit("boss", { id: cleanStr(b.id, 20), name: cleanStr(b.name, 60), hp: cleanNum(b.hp), maxHp: cleanNum(b.maxHp) || 1, endsAt: Date.now() + Math.min(cleanNum(b.left), 120) * 1000 });
        break;
      }
      case "bossEnd":
        emit("bossEnd", {
          id: cleanStr(msg.id, 20), win: !!msg.win, mvp: cleanStr(msg.mvp, 20),
          helped: Array.isArray(msg.helpers) && msg.helpers.includes(myId),
        });
        break;
    }
  }

  // ---------- public api ----------
  function send(msg) {
    if (isHost) hostHandle(myId, msg);
    else publish(base + "/host", msg);
  }

  window.addEventListener("pagehide", () => { if (client) leave(true); });

  return {
    on(type, fn) { handlers[type] = fn; },
    setInfoProvider(fn) { infoProvider = fn; },
    host, join, send,
    leave: () => leave(false),
    get connected() { return online; },
    get isHost() { return isHost; },
    get code() { return roomCode; },
    get broker() { return brokerIndex; },
    get myId() { return myId; },
  };
})();
