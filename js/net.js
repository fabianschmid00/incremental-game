// Peer-to-peer multiplayer with WebRTC (PeerJS).
// Topology: the room creator is the host. Friends connect to the host, the host relays.
// PeerJS uses a free public signaling server only to set up the connection.
// After that, all game data goes directly between the browsers.
"use strict";

const Net = (() => {
  const PREFIX = "noteshredder-v1-";
  const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  let peer = null;
  let hostConn = null;          // client side: connection to host
  const clients = new Map();    // host side: peerId -> { conn, info }
  let myId = null;
  let isHost = false;
  let roomCode = null;
  let handlers = {};
  let infoProvider = () => ({});
  let statsTimer = null;
  let boss = null;              // host side boss state
  let bossTimer = null;
  let nextBossAt = 0;

  function makeCode() {
    let c = "";
    for (let i = 0; i < 5; i++) c += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return c;
  }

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

  // ---------- shared ----------
  function setStatus(state, text) { emit("status", { state, text, code: roomCode, isHost }); }

  function createPeer(id) {
    // eslint-disable-next-line no-undef
    return new Peer(id, { debug: 1 });
  }

  function leave() {
    clearInterval(statsTimer); statsTimer = null;
    clearInterval(bossTimer); bossTimer = null;
    boss = null;
    if (hostConn) { try { hostConn.close(); } catch (e) {} }
    hostConn = null;
    for (const c of clients.values()) { try { c.conn.close(); } catch (e) {} }
    clients.clear();
    if (peer) { try { peer.destroy(); } catch (e) {} }
    peer = null; isHost = false; roomCode = null; myId = null;
    emit("players", []);
    emit("boss", null);
    setStatus("offline", "Nicht verbunden");
  }

  // ---------- host ----------
  function host() {
    leave();
    roomCode = makeCode();
    isHost = true;
    setStatus("connecting", "Raum wird erstellt…");
    peer = createPeer(PREFIX + roomCode);
    peer.on("open", (id) => {
      myId = id;
      setStatus("online", "Du hostest den Raum");
      broadcastPlayers();
      statsTimer = setInterval(broadcastPlayers, 2000);
      nextBossAt = Date.now() + 90 * 1000;
      bossTimer = setInterval(hostBossTick, 500);
    });
    peer.on("connection", (conn) => {
      if (clients.size >= 15) { conn.on("open", () => conn.close()); return; }
      clients.set(conn.peer, { conn, info: cleanInfo({}) });
      conn.on("data", (msg) => hostHandle(conn.peer, msg));
      conn.on("close", () => {
        const c = clients.get(conn.peer);
        clients.delete(conn.peer);
        if (c) hostFeed(`👋 ${c.info.name} hat den Raum verlassen.`);
        broadcastPlayers();
      });
      conn.on("error", () => {});
    });
    peer.on("error", (err) => {
      if (err.type === "unavailable-id") { host(); return; } // code collision, retry
      setStatus("error", "Fehler: " + err.type);
    });
    peer.on("disconnected", () => { if (peer && !peer.destroyed) peer.reconnect(); });
  }

  function allPlayers() {
    const list = [{ id: myId, ...cleanInfo(infoProvider()), host: true }];
    for (const [id, c] of clients) list.push({ id, ...c.info, host: false });
    return list;
  }

  function sendTo(id, msg) {
    if (id === myId) { clientHandle(msg); return; }
    const c = clients.get(id);
    if (c && c.conn.open) c.conn.send(msg);
  }

  function broadcast(msg) {
    clientHandle(msg);
    for (const c of clients.values()) if (c.conn.open) c.conn.send(msg);
  }

  function broadcastPlayers() { broadcast({ t: "players", list: allPlayers() }); }

  function hostFeed(text) { broadcast({ t: "feed", text }); }

  function nameOf(id) {
    if (id === myId) return cleanInfo(infoProvider()).name;
    const c = clients.get(id);
    return c ? c.info.name : "Jemand";
  }

  function hostHandle(from, msg) {
    if (!msg || typeof msg !== "object") return;
    switch (msg.t) {
      case "hello": {
        const c = clients.get(from);
        if (c) { c.info = cleanInfo(msg.info); hostFeed(`🎉 ${c.info.name} ist dem Raum beigetreten!`); }
        broadcastPlayers();
        if (boss) sendTo(from, { t: "boss", boss: publicBoss() });
        break;
      }
      case "info": {
        const c = clients.get(from);
        if (c) c.info = cleanInfo(msg.info);
        break;
      }
      case "feed":
        hostFeed(`${nameOf(from)} ${cleanStr(msg.text, 120)}`);
        break;
      case "chat":
        broadcast({ t: "chat", from: nameOf(from), text: cleanStr(msg.text, 200) });
        break;
      case "gift": {
        const note = cleanNote(msg.note);
        const target = cleanStr(msg.to, 80);
        sendTo(target, { t: "gift", from: nameOf(from), note });
        hostFeed(`✈️ ${nameOf(from)} hat „${note.title}“ auf ${nameOf(target)} geworfen!`);
        break;
      }
      case "bossHit":
        hostBossHit(from, cleanNum(msg.dmg));
        break;
    }
  }

  // ---------- host: co-op boss "Final Exam" ----------
  const BOSS_NAMES = ["Klausur: Technische Mechanik 2", "Klausur: Regelungstechnik", "Klausur: Mathe 3 (Laplace!)",
    "Klausur: Elektrotechnik", "Der T3000-Bericht (40 Seiten)", "Labor-Testat: Mikrocontroller",
    "Klausur: Werkstoffkunde", "Die Bachelorarbeit", "Überraschungstest", "Gruppenreferat: Projektmanagement",
    "Klausur: Modellierung & Simulation", "Klausur: Sensorik 2", "Klausur: Wärmemanagement",
    "Die Studienarbeit", "TMT19 Gr. 3 Sammelklausur", "Master-Klausur: Roboterdynamik",
    "Master-Klausur: Machine Learning", "Master-Klausur: Multiple View Geometry"];
  const BOSS_DURATION = 45; // seconds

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
      } else if (boss.dirty) {
        boss.dirty = false;
        broadcast({ t: "boss", boss: publicBoss() });
      }
    }
  }

  function spawnBoss() {
    const players = allPlayers();
    // HP sized so the group needs about 20 s of full effort (about 4 clicks per second each).
    let power = 0;
    for (const p of players) power += p.sps * 0.25 + p.click * 4;
    const maxHp = Math.max(50, power * 20);
    boss = {
      id: Math.random().toString(36).slice(2),
      name: BOSS_NAMES[Math.floor(Math.random() * BOSS_NAMES.length)],
      hp: maxHp, maxHp, endsAt: Date.now() + BOSS_DURATION * 1000, dmg: new Map(), dirty: false,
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
      broadcast({ t: "bossEnd", id: boss.id, win: true, helpers, mvp: nameOf(mvp), players: helpers.length });
      hostFeed(`🏆 ${boss.name} zerstört! MVP: ${nameOf(mvp)}.`);
      boss = null;
      nextBossAt = Date.now() + (150 + Math.random() * 120) * 1000;
    }
  }

  // ---------- client ----------
  function join(code) {
    leave();
    code = (code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length < 4) { setStatus("error", "Ungültiger Raumcode"); return; }
    roomCode = code;
    isHost = false;
    setStatus("connecting", "Trete " + code + " bei…");
    peer = createPeer();
    peer.on("open", (id) => {
      myId = id;
      hostConn = peer.connect(PREFIX + code, { reliable: true });
      hostConn.on("open", () => {
        setStatus("online", "Im Raum");
        hostConn.send({ t: "hello", info: infoProvider() });
        statsTimer = setInterval(() => { if (hostConn && hostConn.open) hostConn.send({ t: "info", info: infoProvider() }); }, 2000);
      });
      hostConn.on("data", clientHandle);
      hostConn.on("close", () => {
        const wasCode = roomCode;
        leave();
        setStatus("error", `Der Host hat den Raum ${wasCode || ""} geschlossen`.trim());
      });
      hostConn.on("error", () => {});
    });
    peer.on("error", (err) => {
      if (err.type === "peer-unavailable") { leave(); setStatus("error", "Raum " + code + " nicht gefunden"); return; }
      setStatus("error", "Fehler: " + err.type);
    });
  }

  function clientHandle(msg) {
    if (!msg || typeof msg !== "object") return;
    switch (msg.t) {
      case "players":
        if (Array.isArray(msg.list)) {
          emit("players", msg.list.slice(0, 32).map((p) => ({
            id: cleanStr(p.id, 80), host: !!p.host, me: p.id === myId, ...cleanInfo(p),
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
    else if (hostConn && hostConn.open) hostConn.send(msg);
  }

  return {
    on(type, fn) { handlers[type] = fn; },
    setInfoProvider(fn) { infoProvider = fn; },
    host, join, leave, send,
    get connected() { return !!myId && (isHost || (hostConn && hostConn.open)); },
    get isHost() { return isHost; },
    get code() { return roomCode; },
    get myId() { return myId; },
  };
})();
