// Starts Control inside the browser (service worker + database), then loads the screen, and adds the demo's badge and footer.
(() => {
  const C = window.CCC_DEMO, BASE = C.base;

  /* the demo badge and footer, on every page */
  const foot = document.createElement("div");
  foot.className = "ccd-foot";
  foot.innerHTML = `<span class="ccd-badge">Demo</span><span>Unofficial demo with sample data.</span><nav><a href="${BASE}about/">About this demo</a><a href="${BASE}">Console</a><a href="${BASE}portal/">Customer portal</a><button type="button" class="ccd-reset">Reset demo data</button></nav>`;
  document.body.appendChild(foot);
  document.body.classList.add("ccd-has-foot");

  /* the start-up screen */
  const cover = document.createElement("div");
  cover.className = "ccd-cover";
  cover.innerHTML = `<div class="ccd-card"><img src="${BASE}icon.svg" alt="" width="56" height="56"><h1></h1><p class="ccd-stage">Starting…</p><div class="ccd-bar"><i></i></div><p class="ccd-small">This demo runs the whole of Campus Connect Control inside your browser, with invented sample data. Nothing you do here leaves this computer, and no e-mail or payment is ever sent.</p></div>`;
  cover.querySelector("h1").textContent = C.title;
  document.body.appendChild(cover);
  const say = (t) => { cover.querySelector(".ccd-stage").textContent = t; };
  const fail = (t) => { say(t); cover.classList.add("ccd-failed"); };
  foot.querySelector(".ccd-reset").onclick = () => {
    if (!navigator.serviceWorker.controller || !confirm("Put back the original sample data? Everything you changed in this browser is lost.")) return;
    say("Resetting…"); cover.classList.remove("ccd-done"); document.body.appendChild(cover);
    navigator.serviceWorker.controller.postMessage({ type: "cc-reset" });
  };
  if (!("serviceWorker" in navigator)) return fail("This browser cannot run the demo. Please use a recent Edge, Chrome, Firefox or Safari, not a private window.");

  let started = false;
  const start = () => {
    if (started) return; started = true;
    const s = document.createElement("script"); s.type = "module"; s.crossOrigin = ""; s.src = C.app; document.head.appendChild(s);
    cover.classList.add("ccd-done"); setTimeout(() => cover.remove(), 600);
  };
  navigator.serviceWorker.addEventListener("message", (e) => {
    const d = e.data || {};
    if (d.type !== "cc-demo") return;
    if (d.stage === "ready") start();
    else if (d.stage === "reset") { sessionStorage.clear(); location.hash = ""; location.reload(); }
    else if (String(d.stage).startsWith("failed")) fail("The demo could not start: " + d.stage.slice(8) + ". Try reloading the page.");
    else if (!started && d.stage && d.stage !== "idle") say(d.stage + "…");
  });
  const kick = () => navigator.serviceWorker.controller.postMessage({ type: "cc-boot" });
  navigator.serviceWorker.register(BASE + "sw.js", { scope: BASE, type: "module" }).then(() => {
    if (navigator.serviceWorker.controller) return kick();
    say("Installing the demo…");
    navigator.serviceWorker.addEventListener("controllerchange", kick, { once: true });
  }, (e) => fail("The demo could not install: " + e.message));
})();
