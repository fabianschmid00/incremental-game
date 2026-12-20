// Installation on the home screen (PWA) and the first-visit install guide.
"use strict";
(() => {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  const $ = (id) => document.getElementById(id);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);

  // Chrome, Edge, Android: real install prompt.
  let deferred = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
    $("install").classList.remove("hidden");
    $("w-install").classList.remove("hidden");
  });
  async function install() {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    $("install").classList.add("hidden");
    $("w-install").classList.add("hidden");
    closeWelcome();
  }
  $("install").addEventListener("click", install);
  $("w-install").addEventListener("click", install);
  window.addEventListener("appinstalled", () => { $("install").classList.add("hidden"); $("w-install").classList.add("hidden"); });

  // Install guide: shown once on the first visit, and again from the settings tab.
  function openWelcome() {
    $("w-ios").classList.toggle("hidden", !ios);
    $("w-android").classList.toggle("hidden", !android);
    $("w-desktop").classList.toggle("hidden", ios || android);
    $("welcome").classList.remove("hidden");
    $("w-close").focus();
  }
  function closeWelcome() {
    $("welcome").classList.add("hidden");
    try { localStorage.setItem("welcome-seen", "1"); } catch (e) { /* ignore */ }
  }
  $("w-close").addEventListener("click", closeWelcome);
  $("welcome").addEventListener("click", (e) => { if (e.target === $("welcome")) closeWelcome(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeWelcome(); });
  $("show-welcome").addEventListener("click", () => {
    // Show all guides, so the player can help a friend on another device.
    openWelcome();
    ["w-ios", "w-android", "w-desktop"].forEach((id) => $(id).classList.remove("hidden"));
  });

  let seen = false;
  try { seen = !!localStorage.getItem("welcome-seen"); } catch (e) { /* ignore */ }
  if (!standalone && !seen) openWelcome();
})();
