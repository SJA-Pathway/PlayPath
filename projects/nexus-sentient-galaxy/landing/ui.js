// Page chrome: theme toggle, scroll reveals, nav state, the starfield hero, challenge counter and copy buttons.
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  // Theme: system by default, toggle saves a choice.
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  const themeBtn = document.getElementById("theme");
  const label = () => themeBtn.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
  label();
  themeBtn.addEventListener("click", () => {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("sja-theme", root.dataset.theme); } catch (e) { /* storage blocked: still works this visit */ }
    label();
  });

  // Nav gets a surface once you scroll.
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 12);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });

  // Reveal on scroll, with a small stagger for siblings.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const sibs = [...e.target.parentElement.children].filter((c) => c.classList.contains("reveal"));
      e.target.style.transitionDelay = `${Math.min(sibs.indexOf(e.target), 6) * 70}ms`;
      e.target.classList.add("in"); io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Challenge counter counts up to 50 when it comes into view.
  const count = document.getElementById("count");
  if (count) new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    if (reduce) { count.textContent = "50"; return; }
    const t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 1600); count.textContent = Math.round(50 * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, { threshold: .5 }).observe(count);

  // Copy buttons.
  document.querySelectorAll(".copy").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(document.querySelector(b.dataset.copy).innerText); b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1600); } catch (e) { /* clipboard blocked: text stays selectable */ }
  }));

  // Hero: a slowly drifting starfield, and the game window tilts toward the pointer.
  const cv = document.getElementById("stars"), tilt = document.querySelector("#tilt .window");
  if (tilt && !reduce) {
    const wrap = document.getElementById("tilt");
    wrap.addEventListener("pointermove", (e) => { const r = wrap.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; tilt.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`; });
    wrap.addEventListener("pointerleave", () => { tilt.style.transform = ""; });
  }
  if (!cv) return;
  const ctx = cv.getContext("2d");
  let W = 0, H = 0;
  const stars = Array.from({ length: 160 }, (_, i) => ({ x: Math.random(), y: Math.random(), z: .2 + Math.random() * .8, tw: Math.random() * 6.28 }));
  const resize = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); if (reduce) draw(0); };
  const css = (v) => getComputedStyle(root).getPropertyValue(v).trim();
  function draw(now) {
    const t = now / 1000; ctx.clearRect(0, 0, W, H);
    const c = css("--node") || "#e2b658";
    stars.forEach((s) => {
      const x = ((s.x + (reduce ? 0 : t * .004 * s.z)) % 1) * W, y = s.y * H;
      ctx.globalAlpha = (.25 + .55 * s.z) * (.6 + .4 * Math.sin(t * 1.5 + s.tw));
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, .6 + s.z * 1.6, 0, 7); ctx.fill();
    });
    ctx.globalAlpha = 1;
    if (!reduce) requestAnimationFrame(draw);
  }
  new ResizeObserver(resize).observe(cv);
  if (reduce) { new MutationObserver(() => draw(0)).observe(root, { attributes: true, attributeFilter: ["data-theme"] }); }
  else requestAnimationFrame(draw);
})();
