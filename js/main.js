const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const params = new URLSearchParams(location.search);
const skillById = id => SKILLS.find(s => s.id === id);
if ($("#skill-diagram")) document.documentElement.classList.add("has-wheel"); // reserves a right gutter for the docked wheel

// row colour: orange = mechanical, green = electrical, both = split
const typeOf = p => {
  if (p.type) return p.type;
  const g = [...new Set(p.skills.map(id => (skillById(id) || {}).group).filter(Boolean))];
  return g.length > 1 ? "both" : g[0] || "mechanical";
};

// newest projects first (sort is stable, so same-year projects keep their order)
PROJECTS.sort((a, b) => String(b.date || b.year).localeCompare(String(a.date || a.year)));

/* ---------- header, footer, contact ---------- */
function renderChrome() {
  const h = $("#site-header");
  if (h) h.innerHTML = `
    <a class="brand" href="index.html">${esc(SITE.name)} <span>/ ${SITE.year}</span></a>
    <nav><a href="index.html">Home</a><a href="projects.html">Projects</a><a href="about.html">About</a><a href="#contact">Contact</a></nav>`;
  const c = $("#contact");
  if (c) c.innerHTML = `
    <h2 class="slogan" aria-label="Practice makes perfect, crossed out, continuous improvement">PRACTICE<br>MAKES <span class="struck">PERFECT</span><span class="hand">continuous improvement</span></h2>
    <div class="links">
      <a href="mailto:${esc(SITE.email)}">Email</a>
      <a href="${esc(SITE.linkedin)}">LinkedIn</a>
      <a href="${esc(SITE.github)}">GitHub</a>
      <a href="index.html">&larr; Back Home</a>
    </div>`;
  const f = $("#site-footer");
  if (f) f.innerHTML = `<span>${esc(SITE.name)}</span><span>ELECTRICAL / MECHANICAL / DESIGN</span><span>&copy; ${SITE.year}</span>`;
}

/* ---------- project list (home + projects page) ---------- */
function renderList() {
  const el = $("#project-list");
  if (!el) return;
  const skill = params.get("skill");
  let items = PROJECTS.map((p, i) => ({ p, n: i + 1 }));
  const note = $("#filter-note");
  if (skill && skillById(skill)) {
    items = items.filter(x => x.p.skills.includes(skill));
    if (note) note.innerHTML = `Showing projects for <strong>${esc(skillById(skill).label)}</strong> &middot; <a href="projects.html">Clear filter</a>`;
  }
  const limit = parseInt(el.dataset.limit || "0", 10);
  if (limit) items = items.slice(0, limit);
  el.innerHTML = items.length
    ? items.map(({ p, n }) => `
      <a class="project t-${typeOf(p)}" href="project.html?p=${p.slug}">
        <div class="p-num">${String(n).padStart(3, "0")}</div>
        <div class="p-main">
          <div class="p-head">
            <div class="p-cat">${esc(p.category)}</div>
            <h3>${esc(p.title)} <span class="arrow">&#8599;</span></h3>
          </div>
          <div class="p-detail">
            <p>${esc(p.description)}</p>
            <ul class="tags">${p.tags.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
          </div>
        </div>
        <div class="p-year">${esc(p.year)}</div>
      </a>`).join("")
    : `<p class="empty">No projects are tagged with this skill yet.</p>`;
  const head = el.closest(".section") && el.closest(".section").querySelector(".section-head");
  if (head && !head.querySelector(".legend")) head.querySelector("h2").insertAdjacentHTML("afterend", `<span class="legend"><span><i class="m"></i>Mechanical</span><span><i class="e"></i>Electrical</span></span>`);
  const count = $("#count");
  if (count) count.textContent = `${PROJECTS.length} PROJECTS / MORE COMING`;
}

/* ---------- single project page ---------- */
function renderProject() {
  const el = $("#project");
  if (!el) return;
  const i = PROJECTS.findIndex(p => p.slug === params.get("p"));
  if (i < 0) { el.innerHTML = `<section class="hero"><h1>NOT FOUND.</h1><p class="lead"><a href="projects.html">&larr; All projects</a></p></section>`; return; }
  const p = PROJECTS[i], prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length], next = PROJECTS[(i + 1) % PROJECTS.length];
  document.title = `${p.title} — ${SITE.name}`;
  el.innerHTML = `
    <section class="hero t-${typeOf(p)}">
      <div class="eyebrow">${String(i + 1).padStart(3, "0")} / ${esc(p.category)} / ${esc(p.year)}</div>
      <h1>${esc(p.title.toUpperCase())}.</h1>
      <p class="lead">${esc(p.description)}</p>
      <ul class="tags">${p.skills.map(id => skillById(id)).filter(Boolean).map(s => `<li><a href="projects.html?skill=${s.id}">${esc(s.label)}</a></li>`).join("")}</ul>
    </section>
    <section class="section">
      <div class="gallery">${p.images.map(f => `<figure><img src="images/projects/${esc(f)}" alt="${esc(p.title)}" loading="lazy" onerror="this.parentElement.remove()"></figure>`).join("")}</div>
      <div class="prose"><h2>OVERVIEW.</h2><p>${esc(p.body)}</p></div>
      <div class="pager"><a href="project.html?p=${prev.slug}">&larr; Previous</a><a href="projects.html">All Projects</a><a href="project.html?p=${next.slug}">Next &rarr;</a></div>
    </section>`;
}

/* ---------- skill wheel (auto-spins gently, drag to spin) ---------- */
let wheelRot = 0, wheelRaf = 0;
function renderSkills() {
  const host = $("#skill-diagram");
  if (!host) return;
  cancelAnimationFrame(wheelRaf);
  const small = matchMedia("(max-width:700px)").matches;
  const W = 900, H = 760, VBX = small ? 20 : -40, VBW = small ? 860 : 980, VBY = 95, VBH = 570, cx = 450, cy = 380, R = 200, LEVELS = 5, RING_IN = 216, RING_OUT = 246, LABEL_R = 268;
  const AUTO_SPEED = 4; // degrees per second
  const pt = (r, deg) => { const a = deg * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
  const str = pts => pts.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const arc = (r, a1, a2) => { const out = []; for (let a = a1; a <= a2; a += 2) out.push(pt(r, a)); out.push(pt(r, a2)); return out; };
  const sector = (r1, r2, a1, a2) => str(arc(r2, a1, a2).concat(arc(r1, a1, a2).reverse()));
  const skills = SKILLS.slice().sort((a, b) => a.angle - b.angle);

  // parts that rotate with the wheel
  let w = `<circle class="backdrop" cx="${cx}" cy="${cy}" r="${RING_OUT + 8}"/>`;
  for (let l = LEVELS; l >= 1; l--) w += `<polygon class="grid g${l % 2}" points="${str(skills.map(k => pt(R * l / LEVELS, k.angle)))}"/>`;
  skills.forEach(k => { const [x, y] = pt(R, k.angle); w += `<line class="axis" x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; });
  w += `<polygon class="ring ring-e" points="${sector(RING_IN, RING_OUT, 1, 179)}"/><polygon class="ring ring-m" points="${sector(RING_IN, RING_OUT, 181, 359)}"/>`;
  w += `<text class="ring-text"><textPath href="#ring-e" startOffset="50%" text-anchor="middle">ELECTRICAL</textPath></text>`;
  w += `<text class="ring-text"><textPath href="#ring-m" startOffset="50%" text-anchor="middle">MECHANICAL</textPath></text>`;
  const shape = str(skills.map(k => pt(R * k.value / LEVELS, k.angle)));
  w += `<polygon class="shape shape-m" points="${shape}" clip-path="url(#clip-left)"/><polygon class="shape shape-e" points="${shape}" clip-path="url(#clip-right)"/>`;
  skills.forEach(k => { const [x, y] = pt(R * k.value / LEVELS, k.angle); w += `<circle class="dot dot-${k.group}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`; });

  // clickable wedges (rotate) + labels (stay upright, repositioned every frame)
  let links = "";
  skills.forEach(k => {
    links += `<a class="skill ${k.group}" href="projects.html?skill=${k.id}">
      <title>${esc(k.label)} (${k.value}/5) — view projects</title>
      <g class="wedge-g"><polygon class="wedge" points="${sector(0, RING_IN, k.angle - 30, k.angle + 30)}"/></g>
      <text class="skill-label" dominant-baseline="middle">${esc((small ? k.short || k.label : k.label).toUpperCase())}</text>
    </a>`;
  });

  host.innerHTML = `<svg viewBox="${VBX} ${VBY} ${VBW} ${VBH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Skill wheel">
    <defs>
      <clipPath id="clip-left"><rect x="0" y="0" width="${cx}" height="${H}"/></clipPath>
      <clipPath id="clip-right"><rect x="${cx}" y="0" width="${W - cx}" height="${H}"/></clipPath>
      <path id="ring-e" d="M ${arc((RING_IN + RING_OUT) / 2, 8, 172).map(p => p.join(",")).join(" L ")}"/>
      <path id="ring-m" d="M ${arc((RING_IN + RING_OUT) / 2, 188, 352).map(p => p.join(",")).join(" L ")}"/>
    </defs>
    <g id="wheel">${w}</g>${links}</svg>`;

  host.dataset.ringFrac = (2 * RING_OUT / VBW).toFixed(4);
  const svg = $("svg", host), wheelG = $("#wheel", host);
  const wedgeGs = [...host.querySelectorAll(".wedge-g")], labels = [...host.querySelectorAll(".skill-label")];
  const apply = () => {
    const t = `rotate(${wheelRot.toFixed(2)} ${cx} ${cy})`;
    wheelG.setAttribute("transform", t);
    wedgeGs.forEach(g => g.setAttribute("transform", t));
    labels.forEach((el, i) => {
      const th = skills[i].angle + wheelRot, [x, y] = pt(LABEL_R, th), sx = Math.sin(th * Math.PI / 180);
      el.setAttribute("x", x.toFixed(1)); el.setAttribute("y", y.toFixed(1));
      el.setAttribute("text-anchor", sx > 0.3 ? "start" : sx < -0.3 ? "end" : "middle");
    });
  };

  // spinning + dragging
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let vel = 0, dragging = false, hovering = false, moved = false, sx0 = 0, sy0 = 0, lastAng = 0, lastT = 0;
  const angleAt = e => { const r = svg.getBoundingClientRect(), k = r.width / VBW; return Math.atan2(e.clientY - (r.top + (cy - VBY) * k), e.clientX - (r.left + (cx - VBX) * k)) * 180 / Math.PI; };
  svg.addEventListener("pointerdown", e => { dragging = true; moved = false; sx0 = e.clientX; sy0 = e.clientY; lastAng = angleAt(e); lastT = performance.now(); vel = 0; });
  svg.addEventListener("pointermove", e => {
    if (!dragging) return;
    if (!moved) { if (Math.hypot(e.clientX - sx0, e.clientY - sy0) < 6) return; moved = true; svg.setPointerCapture(e.pointerId); svg.classList.add("grabbing"); lastAng = angleAt(e); }
    const a = angleAt(e), now = performance.now(); let d = a - lastAng;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    wheelRot += d; lastAng = a;
    vel = 0.7 * vel + 0.3 * (d / Math.max((now - lastT) / 1000, 0.008)); lastT = now;
    vel = Math.max(-500, Math.min(500, vel));
  });
  const stop = () => { dragging = false; svg.classList.remove("grabbing"); };
  svg.addEventListener("pointerup", stop); svg.addEventListener("pointercancel", stop);
  svg.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  svg.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hovering = true; });
  svg.addEventListener("pointerleave", () => { hovering = false; });

  let prev = performance.now();
  const tick = now => {
    const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    if (!dragging) { vel *= Math.pow(0.08, dt); if (Math.abs(vel) < 0.2) vel = 0; wheelRot += (vel + (hovering || reduced ? 0 : AUTO_SPEED)) * dt; }
    apply(); wheelRaf = requestAnimationFrame(tick);
  };
  apply(); wheelRaf = requestAnimationFrame(tick);
}
matchMedia("(max-width:700px)").addEventListener("change", renderSkills);

/* ---------- PCB traces + vias behind the hero ---------- */
function renderPCB() {
  const hero = $(".hero-wrap");
  if (!hero) return;
  const K = 0.414; // keeps parallel traces evenly spaced around 45-degree bends
  let tr = "", vias = "";
  const via = (x, y) => { vias += `<circle class="via" cx="${x}" cy="${y}" r="9"/><circle class="hole" cx="${x}" cy="${y}" r="3.5"/>`; };
  const pad = (x, y) => { vias += `<rect class="pad" x="${x - 9}" y="${y - 6}" width="18" height="12" rx="3"/>`; };
  const bus = (y0, n, sp, x0, xb, dy, xe, end) => {
    for (let i = 0; i < n; i++) {
      const y = y0 + i * sp, cxr = xb + (dy > 0 ? -K : K) * sp * i;
      tr += `<path class="tr" d="M${x0},${y}H${cxr.toFixed(1)}l${Math.abs(dy)},${dy}H${xe}"/>`;
      (end === "pad" ? pad : via)(xe, y + dy);
    }
  };
  bus(60, 4, 22, -20, 300, 60, 640);
  bus(700, 3, 22, -20, 170, 60, 430, "pad");
  tr += `<path class="tr" d="M-20,830H300l60,-60H560"/>`; via(560, 770);
  tr += `<path class="tr" d="M760,-10V70l60,60H980"/>`; via(980, 130);
  hero.insertAdjacentHTML("afterbegin", `<div class="pcb" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMinYMid slice" xmlns="http://www.w3.org/2000/svg">${tr}${vias}</svg></div>`);
}

/* ---------- motion: hero parallax + fade, drawn divider, staggered rows ---------- */
function countUp(el, target, delay) {
  const start = performance.now() + delay, dur = 700;
  const step = now => {
    const t = Math.min(1, Math.max(0, (now - start) / dur));
    el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3)))).padStart(3, "0");
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function setupMotion() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $(".hero-wrap");

  if (hero) {
    // divider: label + line that draws itself left to right
    const h2 = $("main .section-head h2");
    const div = document.createElement("div");
    div.className = "divider";
    div.innerHTML = `<span class="divider-label">&darr; ${esc((h2 ? h2.textContent : "Work").replace(/\.$/, ""))}</span><span class="divider-line"></span>`;
    hero.after(div);
    if (reduced) div.classList.add("in");
    else {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { div.classList.add("in"); io.disconnect(); } }), { threshold: 0.6 });
      io.observe(div);
    }

    // hero handoff: text fades away, the wheel shrinks and docks in the top-right corner,
    // and the page flips from cream to dark brown (with cream text) as you arrive at the projects
    const text = $(".hero-text", hero), wheel = $(".wheel", hero), root = document.documentElement, header = $("#site-header");
    root.classList.toggle("rm", reduced);
    // [cream value, dark-brown value] for every colour that changes
    const COL = {
      "--bg": [[246, 239, 223], [43, 31, 22]], "--ink": [[74, 52, 37], [246, 239, 223]], "--ink-soft": [[122, 101, 82], [201, 186, 160]],
      "--cream-2": [[236, 227, 204], [60, 44, 33]], "--cream-3": [[227, 216, 188], [74, 55, 41]], "--line": [[216, 204, 176], [82, 62, 47]],
      "--c-elec": [[79, 122, 74], [134, 185, 124]], "--c-mech": [[168, 93, 47], [226, 137, 77]], "--hl": [[169, 207, 159], [55, 89, 58]]
    };
    const ease = t => t * t * (3 - 2 * t), clamp01 = t => Math.min(1, Math.max(0, t));
    const desk = matchMedia("(min-width:861px)");
    let base = null, ticking = false;
    const measure = () => {
      if (!wheel || !desk.matches || reduced) { base = null; return; }
      const old = wheel.style.transform; wheel.style.transform = "none";
      const r = wheel.getBoundingClientRect(); wheel.style.transform = old;
      const vw = document.documentElement.clientWidth, D = Math.min(150, Math.max(110, vw * 0.09));
      const mainEl = $("main"), contentRight = mainEl ? mainEl.getBoundingClientRect().right - (parseFloat(getComputedStyle(mainEl).paddingRight) || 0) : vw;
      const gutter = vw - contentRight;   // blank space to the right of the content: dock in the middle of it
      base = { cx: r.left + scrollX + r.width / 2, cy: r.top + scrollY + r.height / 2, ring: (Number(wheel.dataset.ringFrac) || 0.5) * r.width,
               D, tx: gutter >= D + 16 ? contentRight + gutter / 2 : vw - 24 - D / 2 };
    };
    const update = () => {
      ticking = false;
      const y = window.scrollY, p = clamp01(y / (hero.offsetHeight * 0.85)), e = ease(p);
      if (!reduced && text) { text.style.transform = `translateY(${(y * 0.2).toFixed(1)}px)`; text.style.opacity = Math.max(0, 1 - p * 1.25).toFixed(2); }
      if (wheel) {
        if (base) {
          const ty = header.offsetHeight + 16 + base.D / 2;
          wheel.style.transform = `translate(${(e * (base.tx - base.cx)).toFixed(1)}px,${(e * (ty - (base.cy - y))).toFixed(1)}px) scale(${(1 + e * (base.D / base.ring - 1)).toFixed(3)})`;
          wheel.style.setProperty("--label-o", Math.max(0, 1 - e * 1.6).toFixed(2));
          wheel.classList.toggle("docked", e > 0.6);
        } else { wheel.style.transform = ""; wheel.style.removeProperty("--label-o"); wheel.classList.remove("docked"); }
      }
      const t = reduced ? (p > 0.8 ? 1 : 0) : ease(clamp01((p - 0.35) / 0.55));
      for (const k in COL) root.style.setProperty(k, `rgb(${COL[k][0].map((v, i) => Math.round(v + (COL[k][1][i] - v) * t)).join(",")})`);
    };
    const refresh = () => { measure(); update(); };
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", refresh); addEventListener("load", refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    refresh();
  }

  // slogan: strike-through draws, then the handwritten words appear
  const slogan = $(".slogan");
  if (slogan) {
    if (reduced) slogan.classList.add("in");
    else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { slogan.classList.add("in"); io.disconnect(); } }), { threshold: 0.6 }); io.observe(slogan); }
  }

  // project rows: fade up one after another, numbers count up
  const rows = [...document.querySelectorAll(".project")];
  if (!reduced && rows.length) {
    rows.forEach(r => { const n = $(".p-num", r); r.dataset.n = n.textContent; n.textContent = "000"; r.classList.add("rise"); });
    const io = new IntersectionObserver(es => {
      let i = 0;
      es.forEach(e => {
        if (!e.isIntersecting) return;
        const r = e.target, delay = i++ * 90;
        io.unobserve(r);
        r.style.transitionDelay = delay + "ms";
        r.classList.add("in");
        setTimeout(() => { r.style.transitionDelay = ""; }, delay + 900);
        countUp($(".p-num", r), Number(r.dataset.n), delay);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    rows.forEach(r => io.observe(r));
  }
}

renderChrome(); renderList(); renderProject(); renderSkills(); renderPCB(); setupMotion();
