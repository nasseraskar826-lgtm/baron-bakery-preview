/* Pizza Lab — drag real, photographed ingredients onto a real Baron pizza.
   Layers: crust photo (per dough) → dough → sauce → melted cheeses → pieces.
   Needs data.js and GSAP. Assets live in assets/lab/. */
(function () {
  const D = window.BARON, L = D.lab;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
  const A = "assets/lab/";

  /* ---------- seeded random ---------- */
  function seeded(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  }

  /* ---------- how each ingredient looks on the pizza ----------
     melt: texture file (spreads as a layer) · piece: photo pieces in assets/lab/p/<key>-<n>.webp
     size = % of the topping area's diameter · n = pieces on a normal portion · z = stacking layer */
  const PIECES = { pepperoni: 10, olives: 8, pepper: 15, basil: 3, bufala: 7, tomato: 4, mushroom: 4, rocca: 17, corn: 7, bresaola: 8, salami: 7, mortadella: 6, jambon: 7, turkey: 7, bacon: 8, telyeni: 7, sejouk: 7, manchego: 7, emmental: 7, goudacumin: 7, smokedcheddar: 7, roquefort: 7, halloumi: 7, chicken: 8, onion: 8, oregano: 5 };
  const LOOK = {
    mozzarella: { melt: "mozzarella" }, cheddar: { melt: "cheddar" }, kashkaval: { melt: "pale" }, akkawi: { melt: "white" },
    provolone: { melt: "pale" }, edam: { melt: "cheddar" },
    halloumi: { size: 10, n: 10, z: 1 }, bufala: { size: 15, n: 8, z: 1 },
    manchego: { size: 8, n: 13, z: 1 }, emmental: { size: 8, n: 13, z: 1 }, goudacumin: { size: 6.5, n: 16, z: 1 },
    smokedcheddar: { size: 7, n: 14, z: 1 }, roquefort: { size: 7, n: 14, z: 1 },
    pepperoni: { size: 14, n: 16, z: 2 }, salami: { size: 13, n: 12, z: 2 }, mortadella: { size: 16, n: 8, z: 2 },
    jambon: { size: 14, n: 12, z: 2 }, turkey: { size: 14, n: 12, z: 2 }, bacon: { size: 14, n: 12, z: 2 },
    telyeni: { size: 12, n: 12, z: 2 }, bresaola: { size: 17, n: 9, z: 2 }, sejouk: { size: 7, n: 20, z: 2 },
    chicken: { size: 11, n: 14, z: 2 }, mushroom: { size: 10, n: 14, z: 2 }, corn: { size: 3.4, n: 44, z: 2 },
    olives: { size: 6.5, n: 16, z: 3 }, pepper: { size: 12, n: 12, z: 3 }, tomato: { size: 12, n: 9, z: 2 },
    onion: { size: 11, n: 12, z: 3 }, rocca: { size: 12.5, n: 18, z: 4 }, basil: { size: 11, n: 8, z: 4 },
    oregano: { size: 26, n: 7, z: 5 },
  };
  /* crust photos: radius of the topping area inside the crust, as a fraction of the image (centre is 50%/50%) */
  const DOUGH_R = { traditional: 0.418, pan: 0.414, stuffed: 0.401 };

  /* ---------- ingredient catalogue ---------- */
  const ING = {};
  L.sauces.forEach((s) => (ING[s.id] = { ...s, group: "sauce" }));
  L.cheeses.forEach((c) => (ING[c.id] = { ...c, group: "cheese" }));
  D.menu.charcuterie.items.forEach((c) => (ING[c.id] = { id: c.id, name: c.name, add: c.price, img: c.img, group: "charcuterie", kind: c.kind }));
  L.veggies.forEach((v) => (ING[v.id] = { ...v, group: "veggie" }));
  Object.values(ING).forEach((i) => Object.assign(i, LOOK[i.id] || {}));
  const MENU_PIZZA = Object.fromEntries(D.menu.pizza.items.map((p) => [p.id, p]));
  const pieceSrc = (key, k) => `${A}p/${key}-${k % (PIECES[key] || 1)}.webp`;

  /* ---------- state ---------- */
  const state = { dough: "traditional", sauce: "red", items: [], qty: {}, preset: "margherita" };

  /* ---------- scaffold ---------- */
  const stage = $("#lab-stage");
  if (!stage) return;
  stage.innerHTML = `
  <div class="pz" role="img" aria-label="Your pizza">
    <div class="pz-shadow"></div>
    ${L.doughs.map((d) => `<img class="pz-base" data-d="${d.id}" src="${A}base-${d.id}.webp" alt="" draggable="false">`).join("")}
    <div class="pz-in">
      <div class="pz-dough"></div>
      <div class="pz-sauce-old"></div><div class="pz-sauce"></div>
      <div class="pz-melt"></div>
      <div class="pz-top"></div>
    </div>
    <div class="pz-heat" aria-hidden="true"></div>
  </div>
  <div class="lab-drop-hint" aria-hidden="true">Drop it here</div>
  <div class="lab-toast" aria-live="polite"></div>`;
  const pz = $(".pz", stage), pin = $(".pz-in", stage);
  const sauceEl = $(".pz-sauce", stage), sauceOld = $(".pz-sauce-old", stage);
  const meltEl = $(".pz-melt", stage), topEl = $(".pz-top", stage);
  const div = (cls, css = {}) => { const n = document.createElement("div"); n.className = cls; Object.assign(n.style, css); return n; };

  /* point on screen → % inside the topping area */
  function toIn(pt) {
    if (!pt) return { x: 50, y: 50 };
    const r = pin.getBoundingClientRect();
    return { x: ((pt.x - r.left) / r.width) * 100, y: ((pt.y - r.top) / r.height) * 100 };
  }

  /* ---------- dough ---------- */
  function inBox(type) {
    const r = DOUGH_R[type] + 0.006;
    return { left: (50 - r * 100) + "%", top: (50 - r * 100) + "%", width: r * 200 + "%", height: r * 200 + "%" };
  }
  function setDough(type, animate = true) {
    if (!L.doughs.find((d) => d.id === type)) return;
    const changed = state.dough !== type;
    state.dough = type;
    stage.querySelectorAll(".pz-base").forEach((img) => {
      const on = img.dataset.d === type;
      if (animate && !RM) gsap.to(img, { opacity: on ? 1 : 0, scale: on ? 1 : 0.96, duration: 0.55, ease: "power2.out" });
      else gsap.set(img, { opacity: on ? 1 : 0, scale: 1 });
    });
    if (animate && !RM) {
      gsap.to(pin, { ...inBox(type), duration: 0.6, ease: "back.out(1.6)" });
      if (changed) gsap.fromTo(pz, { rotate: 0 }, { rotate: 6, duration: 0.22, yoyo: true, repeat: 1, ease: "power2.out" });
    } else gsap.set(pin, inBox(type));
    syncUI();
  }

  /* ---------- sauce ---------- */
  function setSauce(id, dropPt, animate = true) {
    state.sauce = id;
    sauceOld.style.backgroundImage = sauceEl.style.backgroundImage;
    sauceOld.style.opacity = sauceEl.style.backgroundImage ? 1 : 0;
    sauceEl.style.backgroundImage = id ? `url(${A}tex-sauce-${id}.webp)` : "";
    if (id && animate && !RM) {
      const p = toIn(dropPt);
      const o = { r: 0 };
      gsap.to(o, { r: 150, duration: 1, ease: "power2.out",
        onUpdate: () => (sauceEl.style.clipPath = `circle(${o.r}% at ${p.x}% ${p.y}%)`),
        onComplete: () => { sauceEl.style.clipPath = ""; sauceOld.style.opacity = 0; } });
    } else { sauceEl.style.clipPath = ""; sauceOld.style.opacity = 0; }
    syncUI();
  }

  /* ---------- toppings ---------- */
  const groups = {}; // id -> element
  function positions(id, count, size) {
    const r = seeded("pos" + id), pts = [];
    const maxD = 50 - size * 0.42; // keep pieces inside the crust
    const minD = Math.max(size * 0.55, 80 / Math.sqrt(count + 4));
    let tries = 0;
    while (pts.length < count && tries < count * 80) {
      tries++;
      const a = r() * 6.283, d = Math.sqrt(r()) * maxD;
      const x = 50 + Math.cos(a) * d, y = 50 + Math.sin(a) * d;
      const md = tries < count * 40 ? minD : minD * 0.5;
      if (pts.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 > md * md)) pts.push({ x, y, rot: r() * 360, s: 0.85 + r() * 0.3, k: Math.floor(r() * 997), flip: r() > 0.5 });
    }
    return pts;
  }
  function meltLayer(id, qty, idx, dropPt, animate) {
    const ing = ING[id];
    const g = div("pz-cheese");
    g.dataset.id = id;
    g.style.backgroundImage = `url(${A}tex-cheese-${ing.melt}.webp)`;
    if (idx > 0) { // second cheese and up: patches over the first
      const m = `url(${A}blotch-${"abc"[idx % 3]}.png)`;
      g.style.webkitMaskImage = g.style.maskImage = m;
      g.style.transform = `rotate(${idx * 97}deg)`;
    }
    g.style.opacity = idx > 0 ? (qty > 1 ? 0.95 : 0.85) : 1;
    meltEl.appendChild(g);
    if (animate && !RM) {
      const p = toIn(dropPt);
      const o = { r: 0 };
      gsap.to(o, { r: 150, duration: 1.1, ease: "power2.out", onUpdate: () => (g.style.clipPath = `circle(${o.r}% at ${p.x}% ${p.y}%)`), onComplete: () => (g.style.clipPath = "") });
      gsap.fromTo(g, { filter: "brightness(1.25) saturate(.6)" }, { filter: "brightness(1) saturate(1)", duration: 1.4, ease: "power1.out" });
    }
    return g;
  }
  function drawItem(id, dropPt, animate) {
    const ing = ING[id], qty = state.qty[id] || 1;
    if (groups[id]) groups[id].remove();
    if (ing.melt) {
      const idx = state.items.filter((x) => ING[x].melt).indexOf(id);
      groups[id] = meltLayer(id, qty, Math.max(idx, 0), dropPt, animate);
      return;
    }
    const key = id;
    const n = Math.round((ing.n || 10) * (qty > 1 ? 1.6 : 1));
    const pts = positions(id, n, ing.size || 10);
    const g = div("pz-grp", { zIndex: ing.z || 2 });
    g.dataset.id = id;
    pts.forEach((pt) => {
      const img = document.createElement("img");
      img.className = "pc"; img.alt = ""; img.draggable = false; img.decoding = "async";
      img.src = pieceSrc(key, pt.k);
      Object.assign(img.style, { left: pt.x + "%", top: pt.y + "%", width: (ing.size || 10) + "%" });
      img._t = pt;
      g.appendChild(img);
      gsap.set(img, { xPercent: -50, yPercent: -50, rotation: pt.rot, scale: pt.s, scaleX: pt.flip ? -pt.s : pt.s });
    });
    topEl.appendChild(g);
    groups[id] = g;
    if (animate && !RM) {
      const p = toIn(dropPt);
      g.querySelectorAll(".pc").forEach((img, i) => {
        const t = img._t, sx = t.flip ? -t.s : t.s;
        gsap.fromTo(img,
          { left: p.x + (Math.random() - 0.5) * 8 + "%", top: p.y + (Math.random() - 0.5) * 8 + "%", scale: 0.2, scaleX: 0.2, opacity: 0, rotation: t.rot - 140, y: -30 },
          { left: t.x + "%", top: t.y + "%", scale: t.s, scaleX: sx, opacity: 1, rotation: t.rot, y: 0, duration: 0.8, delay: i * 0.022, ease: "back.out(1.5)" });
      });
    }
  }
  function redrawMelts() { // keep the first cheese as the full layer when cheeses are removed
    state.items.filter((x) => ING[x].melt).forEach((id) => drawItem(id, null, false));
  }

  function addItem(id, dropPt, opts = {}) {
    const ing = ING[id];
    if (!ing) return;
    if (ing.group === "sauce") { if (state.sauce === id) return toast(`${ing.name} is already on`); setSauce(id, dropPt, opts.animate !== false); return opts.quiet || toast(`${ing.name} sauce`); }
    const q = state.qty[id] || 0;
    if (q >= 2) { toast(`Max extra ${ing.name}`); bump(); return; }
    state.qty[id] = q + 1;
    if (!q) state.items.push(id);
    drawItem(id, dropPt, opts.animate !== false);
    if (opts.animate !== false && !opts.quiet) { toast(q ? `Extra ${ing.name}` : `+ ${ing.name}`); bump(); }
    syncUI();
  }
  function removeItem(id) {
    if (id === "sauce") {
      state.sauce = null;
      if (!RM) gsap.to(sauceEl, { opacity: 0, duration: 0.4, onComplete: () => { sauceEl.style.backgroundImage = ""; gsap.set(sauceEl, { opacity: 1 }); } });
      else sauceEl.style.backgroundImage = "";
      syncUI(); return;
    }
    const g = groups[id], wasMelt = !!ING[id].melt;
    delete groups[id];
    state.items = state.items.filter((x) => x !== id);
    delete state.qty[id];
    if (g) {
      if (RM) g.remove();
      else {
        const kids = g.querySelectorAll(".pc");
        if (kids.length) gsap.to(kids, { scale: 0, opacity: 0, y: -20, duration: 0.35, stagger: 0.012, ease: "back.in(2)", onComplete: () => g.remove() });
        else gsap.to(g, { opacity: 0, duration: 0.45, onComplete: () => { g.remove(); if (wasMelt) redrawMelts(); } });
      }
    }
    if (RM && wasMelt) redrawMelts();
    toast(`− ${ING[id].name}`);
    syncUI();
  }
  function clearAll() {
    Object.values(groups).forEach((g) => g.remove());
    for (const k in groups) delete groups[k];
    state.items = []; state.qty = {};
  }
  let loadTok = 0;
  function loadPreset(pid, animate = true) {
    const tok = ++loadTok;
    clearAll();
    const pr = pid ? L.presets[pid] : null;
    state.preset = pid;
    setSauce(pr ? pr.sauce : "red", null, animate);
    const list = pr ? pr.items : [];
    list.forEach((id, i) => {
      if (animate && !RM) setTimeout(() => { if (tok === loadTok) addItem(id, null, { animate: true, quiet: true }); }, 300 + i * 200);
      else addItem(id, null, { animate: false });
    });
    syncUI();
    if (animate) toast(pr ? `${MENU_PIZZA[pid].name} — now make it yours` : "Dough + red sauce — build it");
  }

  /* ---------- feedback ---------- */
  let toastT;
  function toast(msg) {
    const t = $(".lab-toast", stage);
    t.textContent = msg;
    t.classList.add("on");
    if (!RM) gsap.fromTo(t, { y: 16, scale: 0.9, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.45, ease: "back.out(2)" });
    clearTimeout(toastT);
    toastT = setTimeout(() => { if (!RM) gsap.to(t, { opacity: 0, y: 8, duration: 0.3 }); t.classList.remove("on"); }, 1500);
    return true;
  }
  function bump() { if (!RM) gsap.fromTo(pz, { scale: 0.985 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, .45)" }); }

  /* ---------- tray ---------- */
  const tray = $("#lab-tray");
  const TABS = [
    { id: "dough", label: "Dough" },
    { id: "sauce", label: "Sauce" },
    { id: "cheese", label: "Cheese" },
    { id: "charcuterie", label: "Charcuterie" },
    { id: "veggie", label: "Veggies & more" },
  ];
  function iconFor(ing) {
    if (ing.img) return `<img src="assets/img/${ing.img}.webp" alt="" loading="lazy" draggable="false">`;
    if (ing.group === "sauce") return `<span class="swatch" style="background-image:url(${A}tex-sauce-${ing.id}.webp)"></span>`;
    if (ing.melt) return `<span class="swatch cheese" style="background-image:url(${A}tex-cheese-${ing.melt}.webp)"></span>`;
    const r = seeded("ico" + ing.id), k = (i) => Math.floor(r() * 99) + i;
    if (ing.id === "corn" || ing.id === "oregano") return `<span class="pile">${[0, 1, 2, 3, 4].map((i) => `<img src="${pieceSrc(ing.id, k(i))}" alt="" draggable="false" style="--x:${18 + r() * 52}%;--y:${18 + r() * 52}%;--r:${r() * 360}deg;--w:${ing.id === "corn" ? 28 : 90}%">`).join("")}</span>`;
    return `<span class="pile">${[0, 1].map((i) => `<img src="${pieceSrc(ing.id, k(i))}" alt="" draggable="false" style="--x:${i ? 62 : 38}%;--y:${i ? 60 : 42}%;--r:${r() * 80 - 40}deg;--w:66%">`).join("")}</span>`;
  }
  function card(ing) {
    return `<button class="ing" type="button" data-id="${ing.id}" aria-label="Add ${ing.name}">
      <span class="ing-ico">${iconFor(ing)}</span><span class="ing-name">${ing.name}</span>
      <span class="ing-price">${ing.add ? "+" + money(ing.add) : "free"}</span><span class="ing-qty" aria-hidden="true"></span></button>`;
  }
  function renderTray() {
    $(".lab-tabs", tray).innerHTML = TABS.map((t, i) => `<button type="button" role="tab" class="lab-tab${i === 1 ? " on" : ""}" data-tab="${t.id}" aria-selected="${i === 1}">${t.label}</button>`).join("") + `<span class="lab-tab-ind" aria-hidden="true"></span>`;
    const panes = {
      dough: L.doughs.map((d) => `<button class="dough-opt" type="button" data-dough="${d.id}"><span class="ing-ico"><img src="${A}base-${d.id}.webp" alt="" draggable="false"></span><b>${d.name}</b><small>${d.sub}${d.add ? " · +" + money(d.add) : ""}</small></button>`).join(""),
      sauce: L.sauces.map((s) => card(ING[s.id])).join(""),
      cheese: L.cheeses.map((c) => card(ING[c.id])).join("") + D.menu.charcuterie.items.filter((c) => c.kind === "cheese").map((c) => card(ING[c.id])).join(""),
      charcuterie: D.menu.charcuterie.items.map((c) => card(ING[c.id])).join(""),
      veggie: L.veggies.map((v) => card(ING[v.id])).join(""),
    };
    $(".lab-panes", tray).innerHTML = TABS.map((t, i) => `<div class="lab-pane${t.id === "dough" ? " is-dough" : ""}" role="tabpanel" data-pane="${t.id}" ${i === 1 ? "" : "hidden"}>${panes[t.id]}</div>`).join("");
    requestAnimationFrame(() => moveInd($(".lab-tab.on", tray), false));
  }
  function moveInd(btn, anim = true) {
    const ind = $(".lab-tab-ind", tray); if (!btn || !ind) return;
    const p = { x: btn.offsetLeft, width: btn.offsetWidth };
    if (anim && !RM) gsap.to(ind, { ...p, duration: 0.5, ease: "elastic.out(1, .7)" }); else gsap.set(ind, p);
  }
  function showTab(id) {
    tray.querySelectorAll(".lab-tab").forEach((b) => { const on = b.dataset.tab === id; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); if (on) moveInd(b); });
    tray.querySelectorAll(".lab-pane").forEach((p) => {
      const on = p.dataset.pane === id; p.hidden = !on;
      if (on && !RM) gsap.from(p.children, { y: 16, opacity: 0, duration: 0.45, stagger: 0.025, ease: "power3.out" });
    });
  }

  /* ---------- presets row ---------- */
  function renderPresets() {
    const row = $("#lab-presets");
    row.innerHTML = `<button type="button" class="preset" data-preset="">Blank dough</button>` +
      D.menu.pizza.items.map((p) => `<button type="button" class="preset" data-preset="${p.id}">${p.name}</button>`).join("");
    row.addEventListener("click", (e) => { const b = e.target.closest(".preset"); if (b) loadPreset(b.dataset.preset || null); });
  }

  /* ---------- summary + price ---------- */
  function price() {
    const pr = state.preset ? L.presets[state.preset] : null;
    let total = pr ? MENU_PIZZA[state.preset].price : L.blankPrice;
    total += L.doughs.find((d) => d.id === state.dough).add;
    if (state.sauce && (!pr || pr.sauce !== state.sauce)) total += ING[state.sauce].add;
    state.items.forEach((id) => {
      const base = pr && pr.items.includes(id) ? 1 : 0;
      total += Math.max(0, (state.qty[id] || 0) - base) * ING[id].add;
    });
    return total;
  }
  function pizzaName() {
    const pr = state.preset ? L.presets[state.preset] : null;
    if (!pr) return "Your own pizza";
    const added = state.items.filter((id) => !pr.items.includes(id) || state.qty[id] > 1).length;
    const removed = pr.items.filter((id) => !state.qty[id]).length + (state.sauce !== pr.sauce ? 1 : 0);
    const nm = MENU_PIZZA[state.preset].name;
    return added || removed ? `${nm}, your way` : nm;
  }
  function syncUI() {
    const sum = $("#lab-summary");
    if (!sum) return;
    const dough = L.doughs.find((d) => d.id === state.dough);
    const rows = [];
    rows.push(`<li class="row fixed"><span>${dough.name} dough</span><em>${dough.add ? "+" + money(dough.add) : ""}</em></li>`);
    if (state.sauce) rows.push(`<li class="row"><span><i style="background:${ING[state.sauce].color}"></i>${ING[state.sauce].name} sauce</span><button type="button" class="rm" data-rm="sauce" aria-label="Remove sauce">×</button></li>`);
    state.items.forEach((id) => {
      const ing = ING[id];
      rows.push(`<li class="row"><span>${ing.name}${state.qty[id] > 1 ? ' <b class="x2">extra</b>' : ""}</span><button type="button" class="rm" data-rm="${id}" aria-label="Remove ${ing.name}">×</button></li>`);
    });
    $(".sum-name", sum).textContent = pizzaName();
    const ul = $(".sum-list", sum), grew = rows.length > ul.children.length;
    ul.innerHTML = rows.join("");
    if (grew) ul.scrollTop = ul.scrollHeight;
    const tEl = $(".sum-total b", sum), t = price();
    if (tEl.dataset.v !== String(t)) {
      const from = parseFloat(tEl.dataset.v || t); tEl.dataset.v = t;
      if (RM) tEl.textContent = money(t);
      else { const o = { v: from }; gsap.to(o, { v: t, duration: 0.5, ease: "power2.out", onUpdate: () => (tEl.textContent = money(o.v)) }); gsap.fromTo(tEl, { scale: 1.25 }, { scale: 1, duration: 0.5, ease: "back.out(3)" }); }
    }
    // tray state
    tray.querySelectorAll(".ing").forEach((b) => {
      const id = b.dataset.id, q = id === state.sauce ? 1 : state.qty[id] || 0;
      b.classList.toggle("on", q > 0);
      b.querySelector(".ing-qty").textContent = q > 1 ? "×2" : q ? "✓" : "";
    });
    tray.querySelectorAll(".dough-opt").forEach((b) => b.classList.toggle("on", b.dataset.dough === state.dough));
    document.querySelectorAll(".preset").forEach((b) => b.classList.toggle("on", (b.dataset.preset || null) === state.preset));
    // whatsapp
    const br = D.branches.find((b) => b.id === ($("#lab-branch") || {}).value) || D.branches[0];
    const lines = [`Hi Baron! I'd like to order a pizza from ${br.name}:`, `• ${pizzaName()}`, `• Dough: ${dough.name}`];
    if (state.sauce) lines.push(`• Sauce: ${ING[state.sauce].name}`);
    if (state.items.length) lines.push(`• Toppings: ${state.items.map((id) => ING[id].name + (state.qty[id] > 1 ? " (extra)" : "")).join(", ")}`);
    lines.push(`Website price: ${money(t)}`);
    $("#lab-order").href = `https://wa.me/${br.wa}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  /* ---------- drag & drop ---------- */
  let drag = null;
  function overStage(x, y) {
    const r = pz.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    return Math.hypot(x - cx, y - cy) < r.width * 0.46;
  }
  function makeGhost(btn) {
    const ico = btn.querySelector(".ing-ico");
    const g = document.createElement("div");
    g.className = "lab-ghost";
    g.innerHTML = ico.innerHTML || ico.outerHTML;
    document.body.appendChild(g);
    return g;
  }
  function startDrag(btn, x, y) {
    const ghost = makeGhost(btn);
    const rect = btn.getBoundingClientRect();
    drag = { btn, ghost, id: btn.dataset.id, dough: btn.dataset.dough, lastX: x, home: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } };
    btn.classList.add("lifting");
    document.body.classList.add("is-dragging");
    gsap.set(ghost, { x: x, y: y, xPercent: -50, yPercent: -50 });
    if (!RM) gsap.fromTo(ghost, { scale: 0.6 }, { scale: 1.15, duration: 0.35, ease: "back.out(3)" });
    if (navigator.vibrate) navigator.vibrate(8);
  }
  function moveDrag(x, y) {
    if (!drag) return;
    const vx = x - drag.lastX; drag.lastX = x;
    gsap.to(drag.ghost, { x, y, rotation: Math.max(-25, Math.min(25, vx * 1.5)), duration: 0.15, ease: "power3.out", overwrite: "auto" });
    stage.classList.toggle("is-over", overStage(x, y));
  }
  function endDrag(x, y) {
    if (!drag) return;
    const d = drag; drag = null;
    stage.classList.remove("is-over");
    document.body.classList.remove("is-dragging");
    d.btn.classList.remove("lifting");
    if (overStage(x, y)) {
      gsap.to(d.ghost, { scale: 0.3, opacity: 0, rotation: 0, duration: 0.3, ease: "power2.in", onComplete: () => d.ghost.remove() });
      if (d.dough) setDough(d.dough); else addItem(d.id, { x, y });
    } else {
      gsap.to(d.ghost, { x: d.home.x, y: d.home.y, scale: 0.4, opacity: 0, rotation: 0, duration: 0.45, ease: "back.in(1.4)", onComplete: () => d.ghost.remove() });
    }
  }
  function flyAndAdd(btn) {
    const r = btn.getBoundingClientRect(), s = pz.getBoundingClientRect();
    const to = { x: s.left + s.width / 2 + (Math.random() - 0.5) * s.width * 0.3, y: s.top + s.height / 2 + (Math.random() - 0.5) * s.height * 0.3 };
    const fire = () => (btn.dataset.dough ? setDough(btn.dataset.dough) : addItem(btn.dataset.id, to));
    if (RM) return fire();
    const g = makeGhost(btn);
    gsap.set(g, { x: r.left + r.width / 2, y: r.top + r.height / 2, xPercent: -50, yPercent: -50, scale: 0.8 });
    const tl = gsap.timeline({ onComplete: () => { g.remove(); fire(); } });
    tl.to(g, { x: to.x, duration: 0.55, ease: "power1.inOut" }, 0)
      .to(g, { y: Math.min(r.top, to.y) - 80, duration: 0.25, ease: "power2.out" }, 0)
      .to(g, { y: to.y, duration: 0.3, ease: "power2.in" }, 0.25)
      .to(g, { scale: 0.4, rotation: 180, duration: 0.55 }, 0);
  }

  function bindDrag(root) {
    let pend = null;
    root.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest(".ing, .dough-opt");
      if (!btn || e.button > 0) return;
      pend = { btn, x: e.clientX, y: e.clientY, type: e.pointerType, t: performance.now(), started: false, id: e.pointerId };
      if (e.pointerType !== "mouse") {
        pend.timer = setTimeout(() => { if (pend && !pend.started) { pend.started = true; startDrag(btn, pend.x, pend.y); } }, 170);
      }
    });
    window.addEventListener("pointermove", (e) => {
      if (!pend) return;
      if (!pend.started) {
        const dist = Math.hypot(e.clientX - pend.x, e.clientY - pend.y);
        if (pend.type === "mouse" && dist > 5) { pend.started = true; startDrag(pend.btn, e.clientX, e.clientY); }
        else if (pend.type !== "mouse" && dist > 10) { clearTimeout(pend.timer); pend = null; return; }
        else return;
      }
      pend.x = e.clientX; pend.y = e.clientY;
      moveDrag(e.clientX, e.clientY);
    });
    const up = (e) => {
      if (!pend) return;
      clearTimeout(pend.timer);
      const p = pend; pend = null;
      if (p.started) { endDrag(e.clientX ?? p.x, e.clientY ?? p.y); p.btn._skipClick = true; setTimeout(() => (p.btn._skipClick = false), 50); }
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", (e) => { if (pend && pend.started) endDrag(-999, -999); clearTimeout(pend && pend.timer); pend = null; });
    document.addEventListener("touchmove", (e) => { if (drag) e.preventDefault(); }, { passive: false });
    root.addEventListener("click", (e) => {
      const btn = e.target.closest(".ing, .dough-opt");
      if (!btn || btn._skipClick) return;
      flyAndAdd(btn);
    });
    root.addEventListener("contextmenu", (e) => { if (e.target.closest(".ing")) e.preventDefault(); });
  }

  /* ---------- init ---------- */
  renderTray();
  renderPresets();
  tray.addEventListener("click", (e) => { const t = e.target.closest(".lab-tab"); if (t) showTab(t.dataset.tab); });
  bindDrag(tray);
  $("#lab-summary").addEventListener("click", (e) => {
    const b = e.target.closest("[data-rm]"); if (b) removeItem(b.dataset.rm);
    if (e.target.closest("#lab-reset")) loadPreset(state.preset);
  });
  $("#lab-branch").innerHTML = D.branches.filter((b) => !b.soon).map((b) => `<option value="${b.id}">${b.name}</option>`).join("");
  $("#lab-branch").addEventListener("change", syncUI);
  window.addEventListener("resize", () => moveInd($(".lab-tab.on", tray), false));
  setDough("traditional", false);
  loadPreset("margherita", false);

  /* build animation the first time the lab scrolls into view */
  let played = false;
  new IntersectionObserver((ents, io) => {
    if (ents[0].isIntersecting && !played) { played = true; io.disconnect(); loadPreset(state.preset || "margherita", true); }
  }, { threshold: 0.35 }).observe(stage);

  window.LAB = {
    loadPreset: (id) => { played = true; loadPreset(id); },
    state, addItem, removeItem, setDough,
  };
})();
