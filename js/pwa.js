// Installation on the home screen (PWA).
"use strict";
(() => {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (standalone) return;

  // Chrome, Edge, Android: real install button.
  let deferred = null;
  const btn = document.getElementById("install");
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
    btn.classList.remove("hidden");
  });
  btn.addEventListener("click", async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    btn.classList.add("hidden");
  });
  window.addEventListener("appinstalled", () => btn.classList.add("hidden"));

  // iPhone and iPad: Safari has no install prompt, so show a short hint.
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios && !localStorage.getItem("ios-hint-closed")) {
    const hint = document.getElementById("ios-hint");
    hint.classList.remove("hidden");
    hint.addEventListener("click", () => { hint.classList.add("hidden"); localStorage.setItem("ios-hint-closed", "1"); });
  }
})();
