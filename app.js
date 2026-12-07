/* Enlaces (desde config.js), navegación, previsualizaciones, ampliación y viento. */
(() => {
  const $$ = s => [...document.querySelectorAll(s)];

  /* enlaces: si uno está vacío en config.js, ese botón simplemente no enlaza */
  $$("[data-link]").forEach(a => {
    const [id, type] = a.dataset.link.split(".");
    const url = type ? CONFIG.projects[id][type] : id === "mail" ? "mailto:" + CONFIG.email : CONFIG[id];
    if (!url) return;
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.title = id === "mail" ? CONFIG.email : id === "whatsapp" ? CONFIG.phone : "";
  });

  /* navegación: inicio (portada + ventanillas) o un solo proyecto */
  const home = document.getElementById("inicio");
  function route(id) {
    const project = document.getElementById("p-" + id);
    $$(".proyecto").forEach(p => p.hidden = p !== project);
    home.hidden = !!project;
    const narrow = matchMedia("(max-width: 760px)").matches;
    if (!project && (id === "work" || (id === "about" && narrow))) document.getElementById(id).scrollIntoView();
    else scrollTo({ top: 0, behavior: "instant" });
  }
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    const id = a.getAttribute("href").slice(1);
    try { history.pushState(null, "", "#" + id); } catch (_) {}
    route(id);
  });
  addEventListener("popstate", () => route(location.hash.slice(1)));
  if (location.hash) route(location.hash.slice(1));

  /* contáctame */
  $$("#datos a").forEach(a => a.textContent = a.dataset.link === "mail" ? CONFIG.email : CONFIG.phone);
  const button = document.querySelector(".contactame");
  button.addEventListener("click", () => {
    const data = document.getElementById("datos");
    data.hidden = !data.hidden;
    button.setAttribute("aria-expanded", !data.hidden);
  });

  /* ventanillas */
  const canHover = matchMedia("(hover: hover)").matches;
  $$(".win").forEach(w => {
    const frames = [...w.querySelectorAll("img")];
    let timer, i = 0;
    const play = () => {
      if (timer) return;
      w.classList.add("live"); frames[i].classList.add("on");
      timer = setInterval(() => { frames[i].classList.remove("on"); i = (i + 1) % frames.length; frames[i].classList.add("on"); }, 1300);
    };
    const stop = () => {
      clearInterval(timer); timer = 0; w.classList.remove("live");
      frames.forEach(f => f.classList.remove("on")); i = 0;
    };
    if (canHover) {
      w.addEventListener("pointerenter", play); w.addEventListener("pointerleave", stop);
      w.addEventListener("focus", play); w.addEventListener("blur", stop);
    }
  });

  /* imagen ampliada */
  const box = document.querySelector(".lightbox"), big = box.querySelector("img");
  let opener;
  const close = () => { box.hidden = true; document.body.style.overflow = ""; opener && opener.focus({ preventScroll: true }); };
  $$("[data-zoom]").forEach(b => b.addEventListener("click", () => {
    opener = b; big.src = b.dataset.zoom; big.alt = b.getAttribute("aria-label");
    box.hidden = false; document.body.style.overflow = "hidden"; box.querySelector("button").focus();
  }));
  box.addEventListener("click", close);
  addEventListener("keydown", e => e.key === "Escape" && !box.hidden && close());

  /* viento: el cursor es el normal del sistema; solo deja ráfagas suaves */
  const canvas = document.getElementById("viento"), ctx = canvas.getContext("2d");
  const gusts = [];
  let last = null, running = false;
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * r; canvas.height = innerHeight * r; ctx.setTransform(r, 0, 0, r, 0, 0);
  };
  size(); addEventListener("resize", size);
  function frame() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = "round";
    for (let n = gusts.length - 1; n >= 0; n--) {
      const g = gusts[n];
      g.life -= .03; g.x += g.ux * .9; g.y += g.uy * .9;
      if (g.life <= 0) { gusts.splice(n, 1); continue; }
      const ex = g.x + g.ux * g.len, ey = g.y + g.uy * g.len;
      const cx = (g.x + ex) / 2 - g.uy * g.bend, cy = (g.y + ey) / 2 + g.ux * g.bend;
      for (const [color, width] of [[`rgba(90,115,135,${g.life * .28})`, 3.2], [`rgba(255,255,255,${g.life * .9})`, 1.4]]) {
        ctx.strokeStyle = color; ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
      }
    }
    running = gusts.length > 0;
    if (running) requestAnimationFrame(frame);
  }
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    if (!last) { last = [e.clientX, e.clientY]; return; }
    const dx = e.clientX - last[0], dy = e.clientY - last[1], d = Math.hypot(dx, dy);
    if (d < 14) return;
    last = [e.clientX, e.clientY];
    if (gusts.length > 60) return;
    const ux = -dx / d, uy = -dy / d, off = (Math.random() - .5) * 22;   // sopla hacia atrás
    gusts.push({ x: e.clientX + ux * 12 - uy * off, y: e.clientY + uy * 12 + ux * off, ux, uy,
      len: 16 + Math.min(d, 40), bend: (Math.random() - .5) * 14, life: 1 });
    if (!running) { running = true; requestAnimationFrame(frame); }
  }, { passive: true });
})();
