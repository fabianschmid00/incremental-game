// VORLAGE: a tiny idle game that shows the rules of the collection.
// 1. Every localStorage key starts with the folder name (ID), because all games share one origin.
// 2. Progress continues while the app is closed: on start and on return, add the missed time.
// 3. Save on pagehide and when the page goes hidden. Android often skips beforeunload.
(() => {
  const ID = "vorlage";              // VORLAGE: set to the folder name of the game.
  const SAVE_KEY = `${ID}:save-v1`;
  const $ = (id) => document.getElementById(id);

  let S = { punkte: 0, helfer: 0, lastSave: Date.now() };
  try { Object.assign(S, JSON.parse(localStorage.getItem(SAVE_KEY)) || {}); } catch (e) { /* bad save: start new */ }

  const pps = () => S.helfer * 1;
  const preis = () => Math.ceil(10 * Math.pow(1.15, S.helfer));
  function save() { S.lastSave = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage full */ } }

  // Time away (app closed or in the background).
  S.punkte += pps() * Math.max(0, (Date.now() - S.lastSave) / 1000);
  let lastWall = Date.now();

  $("tippen").addEventListener("click", () => { S.punkte += 1; });
  $("kaufen").addEventListener("click", () => { if (S.punkte >= preis()) { S.punkte -= preis(); S.helfer++; } });

  setInterval(() => {
    const now = Date.now();
    S.punkte += pps() * (now - lastWall) / 1000;
    lastWall = now;
    $("punkte").textContent = Math.floor(S.punkte);
    $("pps").textContent = pps();
    $("preis").textContent = preis();
    $("kaufen").disabled = S.punkte < preis();
  }, 100);

  setInterval(save, 10000);
  window.addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
})();
