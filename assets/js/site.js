/* Lagos Waste Forum site behaviour. Vanilla JS, no dependencies. */
document.documentElement.classList.add("js");

/* Mobile navigation */
(function(){
  const btn = document.getElementById("navToggle");
  const nav = document.getElementById("siteNav");
  if (!btn || !nav) return;
  const set = open => { nav.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); btn.querySelector("span").textContent = open ? "Close" : "Menu"; };
  btn.addEventListener("click", () => set(!nav.classList.contains("open")));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")){ set(false); btn.focus(); } });
  nav.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
})();

/* Reveal on scroll */
(function(){
  const els = document.querySelectorAll(".rv");
  if (!("IntersectionObserver" in window)){ els.forEach(e => e.classList.add("in")); return; }
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } }), {rootMargin:"0px 0px -8% 0px", threshold:.05});
  els.forEach(e => io.observe(e));
})();

/* Lightbox for any [data-lightbox] group: links wrapping images */
(function(){
  const links = Array.from(document.querySelectorAll("[data-lightbox] a[href]"));
  if (!links.length || !window.HTMLDialogElement) return;
  const dlg = document.createElement("dialog");
  dlg.className = "lb"; dlg.setAttribute("aria-label", "Photo viewer");
  dlg.innerHTML =
    '<div class="lb-top"><p class="lb-cap" id="lbCap" aria-live="polite"></p>' +
    '<button type="button" id="lbClose" aria-label="Close photo viewer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<figure class="lb-stage" id="lbStage"><img id="lbImg" alt="" decoding="async"></figure>' +
    '<div class="lb-nav"><button type="button" id="lbPrev" aria-label="Previous photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<button type="button" id="lbNext" aria-label="Next photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button></div>';
  document.body.appendChild(dlg);
  const big = dlg.querySelector("#lbImg"), cap = dlg.querySelector("#lbCap");
  let cur = 0, startX = null, opener = null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const items = links.map(a => ({ src: a.getAttribute("href"), alt: (a.querySelector("img") || {}).alt || "" }));
  function show(i){
    cur = (i + items.length) % items.length;
    const it = items[cur];
    big.classList.add("fade");
    setTimeout(() => {
      big.src = it.src; big.alt = it.alt;
      cap.textContent = "Photo " + (cur + 1) + " of " + items.length;
      requestAnimationFrame(() => big.classList.remove("fade"));
    }, reduce ? 0 : 120);
    [cur + 1, cur - 1].forEach(j => { new Image().src = items[(j + items.length) % items.length].src; });
  }
  links.forEach((a, i) => a.addEventListener("click", e => { e.preventDefault(); opener = a; big.classList.remove("fade"); show(i); dlg.showModal(); document.documentElement.classList.add("lock"); }));
  const go = d => show(cur + d);
  dlg.querySelector("#lbPrev").addEventListener("click", () => go(-1));
  dlg.querySelector("#lbNext").addEventListener("click", () => go(1));
  dlg.querySelector("#lbClose").addEventListener("click", () => dlg.close());
  dlg.querySelector("#lbStage").addEventListener("click", e => { if (e.target !== big) dlg.close(); });
  dlg.addEventListener("close", () => { document.documentElement.classList.remove("lock"); if (opener) opener.focus(); });
  dlg.addEventListener("keydown", e => {
    if (e.key === "ArrowRight"){ e.preventDefault(); go(1); }
    else if (e.key === "ArrowLeft"){ e.preventDefault(); go(-1); }
  });
  dlg.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, {passive:true});
  dlg.addEventListener("touchend", e => { if (startX === null) return; const dx = e.changedTouches[0].clientX - startX; startX = null; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); }, {passive:true});
})();

/* Copy account number */
(function(){
  const btn = document.getElementById("copyAcct");
  if (!btn) return;
  const label = document.getElementById("copyLabel"), note = document.getElementById("copyNote"), numEl = document.getElementById("acctNo");
  let timer = null;
  function selectNumber(){ const r = document.createRange(); r.selectNodeContents(numEl); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  function fallback(text){
    const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    let ok = false; try { ok = document.execCommand("copy"); } catch(e){}
    ta.remove(); return ok;
  }
  function feedback(ok){
    clearTimeout(timer);
    if (ok){ label.textContent = "Copied"; btn.classList.add("done"); note.textContent = "Account number copied."; }
    else { selectNumber(); note.textContent = "The number is selected. Press and hold, then choose Copy."; }
    timer = setTimeout(() => { label.textContent = "Copy number"; btn.classList.remove("done"); note.textContent = ""; }, 3000);
  }
  btn.addEventListener("click", async () => {
    const text = numEl.textContent.trim();
    try { if (navigator.clipboard && isSecureContext){ await navigator.clipboard.writeText(text); feedback(true); return; } } catch(e){}
    feedback(fallback(text));
  });
})();

/* Table of contents highlight (Governor's Brief reader) */
(function(){
  const toc = document.querySelector(".toc");
  if (!toc || !("IntersectionObserver" in window)) return;
  const map = new Map();
  toc.querySelectorAll("a[href^='#']").forEach(a => { const t = document.getElementById(a.getAttribute("href").slice(1)); if (t) map.set(t, a); });
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting){ toc.querySelectorAll("a.on").forEach(x => x.classList.remove("on")); map.get(en.target).classList.add("on"); }
  }), {rootMargin:"-20% 0px -70% 0px"});
  map.forEach((a, t) => io.observe(t));
})();
