/* Pizza Lab — build a Baron pizza from real, photographed ingredients.
   Layers (bottom → top): raw dough / baked crust photo → sauce → cheese (shredded raw photo layer,
   melted texture once baked) → topping pieces → guides.
   Tap a chip: its pieces fly from the chip onto the pizza one by one and land in the free gaps.
   Each topping: Light / Regular / Extra, and Whole / Left / Right / Quarter. Cheese under or on top.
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
     melt: photo layers cheese-raw-<melt>.webp / cheese-baked-<melt>.webp · piece: photo pieces in assets/lab/p/<key>-<n>.webp
     size = % of the topping area's diameter · n = pieces on a regular whole portion · z = stacking layer */
  const PIECES = {mushroom:  4,  tomato:  4,  manchego:  7,  emmental:  7,  roquefort:  7,  pepperoni:  9,  salami:  9,  jambon:  9,  turkey:  9,  bacon:  9,  sejouk:  9,  mortadella:  9,  bresaola:  9,  olives:  12,  pepper:  9,  onion:  9,  rocca:  9,  basil:  9,  chicken:  9,  oregano:  6,  corn:  20,  telyeni:  9,  halloumi:  9,  bufala:  9,  goudacumin:  12,  smokedcheddar:  12};
  const LOOK = {
    mozzarella: { melt: "mozzarella" }, cheddar: { melt: "cheddar" },
    kashkaval: { melt: "pale" }, akkawi: { melt: "white" },
    provolone: { melt: "pale" }, edam: { melt: "cheddar" },
    halloumi: { size: 10, n: 10, z: 1 }, bufala: { size: 13, n: 9, z: 1 },
    manchego: { size: 8, n: 13, z: 1 }, emmental: { size: 8, n: 13, z: 1 }, goudacumin: { size: 5.5, n: 16, z: 1 },
    smokedcheddar: { size: 5.5, n: 16, z: 1 }, roquefort: { size: 7, n: 14, z: 1 },
    pepperoni: { size: 14, n: 12, z: 2 }, salami: { size: 13, n: 11, z: 2 }, mortadella: { size: 16, n: 8, z: 2 },
    jambon: { size: 14, n: 11, z: 2 }, turkey: { size: 14, n: 11, z: 2 }, bacon: { size: 14, n: 11, z: 2 },
    telyeni: { size: 13, n: 11, z: 2 }, bresaola: { size: 15, n: 10, z: 2 }, sejouk: { size: 8.5, n: 16, z: 2 },
    chicken: { size: 9, n: 14, z: 2 }, mushroom: { size: 10, n: 14, z: 2 }, corn: { size: 3, n: 46, z: 2 },
    olives: { size: 6, n: 18, z: 3 }, pepper: { size: 11, n: 12, z: 3 }, tomato: { size: 12, n: 9, z: 2 },
    onion: { size: 11, n: 11, z: 3 }, rocca: { size: 13, n: 16, z: 4 }, basil: { size: 10, n: 9, z: 4 },
    oregano: { size: 6, n: 14, z: 5 },
  };
  /* crust photos (raw + baked): radius of the topping area inside the crust, as a fraction of the image */
  const DOUGH_R = { traditional: 0.418, pan: 0.414, stuffed: 0.401 };
  const AMT = { light: 0.6, regular: 1, extra: 1.6 };
  const AMT_LABEL = { light: "Light", regular: "Regular", extra: "Extra" };
  const REGIONS = ["whole", "left", "right", "q0", "q1", "q2", "q3"];
  const REG_LABEL = { whole: "whole pizza", left: "left half", right: "right half", q0: "top-left quarter", q1: "top-right quarter", q2: "bottom-right quarter", q3: "bottom-left quarter" };
  const REG_FRAC = { whole: 1, left: 0.5, right: 0.5, q0: 0.25, q1: 0.25, q2: 0.25, q3: 0.25 };
  const CLIP = { whole: "none", left: "inset(0 50% 0 0)", right: "inset(0 0 0 50%)", q0: "inset(0 50% 50% 0)", q1: "inset(0 0 50% 50%)", q2: "inset(50% 0 0 50%)", q3: "inset(50% 50% 0 0)" };
  function inRegion(reg, x, y, m) {
    switch (reg) {
      case "left": return x < 50 - m;
      case "right": return x > 50 + m;
      case "q0": return x < 50 - m && y < 50 - m;
      case "q1": return x > 50 + m && y < 50 - m;
      case "q2": return x > 50 + m && y > 50 + m;
      case "q3": return x < 50 - m && y > 50 + m;
      default: return true;
    }
  }

  /* ---------- ingredient catalogue ---------- */
  const ING = {};
  L.sauces.forEach((s) => (ING[s.id] = { ...s, group: "sauce", chip: "sauce-" + s.id }));
  L.cheeses.forEach((c) => (ING[c.id] = { ...c, group: "cheese", chip: c.id }));
  D.menu.charcuterie.items.forEach((c) => (ING[c.id] = { id: c.id, name: c.name, add: c.price, group: "charcuterie", kind: c.kind, chip: c.id }));
  L.veggies.forEach((v) => (ING[v.id] = { ...v, group: "veggie", chip: v.id }));
  Object.values(ING).forEach((i) => Object.assign(i, LOOK[i.id] || {}));
  const MENU_PIZZA = Object.fromEntries(D.menu.pizza.items.map((p) => [p.id, p]));
  const pieceSrc = (key, k, baked = state.baked) => `${A}p/${key}-${k % (PIECES[key] || 1)}${baked ? "-b" : ""}.webp`;
  // every piece has a cooked twin (<key>-<n>-b.webp): crossfade to it when the pizza bakes
  function bakePieces(animate) {
    topEl.querySelectorAll(".pz-grp").forEach((g) => {
      const id = g.dataset.id;
      g.querySelectorAll("img.pc:not(.pc-ghost)").forEach((img) => {
        const next = pieceSrc(id, img._t.k);
        if (img.src.endsWith(next.split("/").pop())) return;
        if (!animate || RM) { img.src = next; return; }
        const ghost = img.cloneNode(); ghost.classList.add("pc-ghost"); ghost._t = img._t;
        img.after(ghost);
        const pre = new Image(); pre.src = next;
        const go = () => { img.src = next; gsap.to(ghost, { opacity: 0, duration: 0.9, delay: 0.15 + Math.random() * 0.25, ease: "power1.inOut", onComplete: () => ghost.remove() }); };
        if (pre.complete) go(); else { pre.onload = go; pre.onerror = go; }
      });
    });
  }
  const chipSrc = (ing) => `${A}chip/${ing.chip}.webp?v=3`;

  /* ---------- state ---------- */
  const state = { dough: "traditional", sauce: "red", sauceAmt: "regular", items: [], amt: {}, reg: {}, cheeseTop: false, baked: false, active: null, preset: "margherita", size: "m", qty: 1, editing: null };
  const SIZE = Object.fromEntries(L.sizes.map((x) => [x.id, x]));

  /* ---------- scaffold ---------- */
  const stage = $("#lab-stage");
  if (!stage) return;
  const wrap = stage.parentElement;
  stage.innerHTML = `
  <div class="pz" role="img" aria-label="Your pizza">
    <div class="pz-shadow"></div>
    ${L.doughs.map((d) => `<img class="pz-base raw" data-d="${d.id}" data-src="${A}raw-${d.id}.webp" alt="" draggable="false">`).join("")}
    ${L.doughs.map((d) => `<img class="pz-base baked" data-d="${d.id}" data-src="${A}bake-${d.id}.webp" alt="" draggable="false">`).join("")}
    <div class="pz-in">
      <div class="pz-dough"></div>
      <div class="pz-sauce-old"></div><div class="pz-sauce"></div>
      <div class="pz-melt"></div>
      <div class="pz-top"></div>
      <div class="pz-guide" aria-hidden="true"><i class="gv"></i><i class="gh"></i></div>
    </div>
    <div class="pz-heat" aria-hidden="true"></div>
  </div>
  <div class="lab-drop-hint" aria-hidden="true">Drop it here</div>
  <div class="lab-toast" aria-live="polite"></div>`;
  const view = document.createElement("div");
  view.className = "lab-view";
  view.innerHTML = `<button type="button" data-view="raw" class="on">Raw</button><button type="button" data-view="baked">Baked</button><span class="lab-view-ind" aria-hidden="true"></span>`;
  view.setAttribute("role", "group"); view.setAttribute("aria-label", "Preview");
  wrap.insertBefore(view, stage);
  const ctl = document.createElement("div");
  ctl.className = "lab-ctl"; ctl.setAttribute("aria-live", "polite");
  wrap.appendChild(ctl);

  const pz = $(".pz", stage), pin = $(".pz-in", stage);
  const sauceEl = $(".pz-sauce", stage), sauceOld = $(".pz-sauce-old", stage);
  const meltEl = $(".pz-melt", stage), topEl = $(".pz-top", stage), guide = $(".pz-guide", stage);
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
  function showBases(animate) {
    stage.querySelectorAll(".pz-base").forEach((img) => {
      const on = img.dataset.d === state.dough && img.classList.contains("baked") === state.baked;
      if (animate && !RM) gsap.to(img, { opacity: on ? 1 : 0, scale: on ? 1 : 0.97, duration: 0.6, ease: "power2.out" });
      else gsap.set(img, { opacity: on ? 1 : 0, scale: 1 });
    });
  }
  function setDough(type, animate = true) {
    if (!L.doughs.find((d) => d.id === type)) return;
    const changed = state.dough !== type;
    state.dough = type;
    showBases(animate);
    if (animate && !RM) {
      gsap.to(pin, { ...inBox(type), duration: 0.6, ease: "back.out(1.6)" });
      if (changed) gsap.fromTo(pz, { scale: 0.96 }, { scale: 1, duration: 0.7, ease: "elastic.out(1, .5)" });
    } else gsap.set(pin, inBox(type));
    syncUI();
  }

  /* ---------- raw / baked ---------- */
  function setBaked(on, animate = true) {
    if (state.baked === on) return;
    state.baked = on;
    pz.classList.toggle("is-baked", on);
    showBases(animate);
    meltEl.querySelectorAll(".pz-cheese").forEach((g) => {
      const raw = g.querySelectorAll(".c-raw"), bk = g.querySelector(".c-bk");
      if (animate && !RM) { gsap.to(bk, { opacity: on ? 1 : 0, duration: 0.9, delay: on ? 0.2 : 0 }); gsap.to(raw, { opacity: on ? 0 : 1, duration: 0.8, delay: on ? 0.35 : 0 }); }
      else { gsap.set(bk, { opacity: on ? 1 : 0 }); gsap.set(raw, { opacity: on ? 0 : 1 }); }
    });
    swapSauce(animate);
    bakePieces(animate);
    if (animate && !RM && on) {
      const heat = $(".pz-heat", stage);
      gsap.timeline().fromTo(heat, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1.04, duration: 0.45, ease: "power2.out" })
        .to(heat, { opacity: 0, scale: 1.1, duration: 0.9, ease: "power2.in" });
      gsap.fromTo(pz, { scale: 1 }, { scale: 1.025, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" });
    }
    view.querySelectorAll("button").forEach((b) => b.classList.toggle("on", (b.dataset.view === "baked") === on));
    moveViewInd(animate);
    updateGuide();
  }
  function moveViewInd(anim = true) {
    const b = view.querySelector("button.on"), ind = $(".lab-view-ind", view);
    if (!b) return;
    const p = { x: b.offsetLeft, width: b.offsetWidth };
    if (anim && !RM) gsap.to(ind, { ...p, duration: 0.5, ease: "elastic.out(1, .75)" }); else gsap.set(ind, p);
  }

  /* ---------- sauce ---------- */
  function sauceLook() {
    const a = state.sauceAmt;
    sauceEl.style.opacity = a === "light" ? 0.78 : 1;
    sauceEl.style.filter = a === "extra" ? "saturate(1.15) contrast(1.06)" : "";
  }
  const sauceUrl = (id) => (id ? `url(${A}sauce-${state.baked ? "baked" : "raw"}-${id}.webp)` : "");
  function swapSauce(animate) { // raw <-> baked look of the same sauce
    if (!state.sauce) return;
    sauceOld.style.backgroundImage = sauceEl.style.backgroundImage; gsap.set(sauceOld, { opacity: 1 });
    sauceEl.style.backgroundImage = sauceUrl(state.sauce);
    if (animate && !RM) gsap.fromTo(sauceEl, { opacity: 0 }, { opacity: state.sauceAmt === "light" ? 0.78 : 1, duration: 0.9, onComplete: () => gsap.set(sauceOld, { opacity: 0 }) });
    else { gsap.set(sauceOld, { opacity: 0 }); sauceLook(); }
  }
  function setSauce(id, dropPt, animate = true) {
    state.sauce = id;
    gsap.killTweensOf(sauceEl, "opacity");
    sauceOld.style.backgroundImage = sauceEl.style.backgroundImage;
    sauceOld.style.opacity = sauceEl.style.backgroundImage ? 1 : 0;
    sauceEl.style.backgroundImage = sauceUrl(id);
    sauceLook();
    if (id && animate && !RM) {
      const p = toIn(dropPt);
      const o = { r: 0 };
      gsap.to(o, { r: 150, duration: 1.1, ease: "power2.inOut",
        onUpdate: () => (sauceEl.style.clipPath = `circle(${o.r}% at ${p.x}% ${p.y}%)`),
        onComplete: () => { sauceEl.style.clipPath = ""; sauceOld.style.opacity = 0; } });
      gsap.fromTo(sauceEl, { rotate: -25 }, { rotate: 0, duration: 1.1, ease: "power2.out" });
    } else { sauceEl.style.clipPath = ""; sauceOld.style.opacity = 0; }
    syncUI();
  }

  /* ---------- cheese: real photographed layers (shredded raw / melted baked), sauce shows through ---------- */
  const groups = {}; // id -> element
  function drawMelt(id, animate) {
    const ing = ING[id];
    const idx = Math.max(0, state.items.filter((x) => ING[x].melt).indexOf(id));
    const reg = state.reg[id] || "whole", amt = state.amt[id] || "regular";
    let g = groups[id];
    if (!g) {
      g = div("pz-cheese"); g.dataset.id = id;
      g.innerHTML = `<div class="c-in"><img class="c-raw" alt=""><img class="c-raw c-x" alt=""><img class="c-bk" alt="" loading="lazy"></div>`;
      meltEl.appendChild(g); groups[id] = g;
    }
    g.style.clipPath = CLIP[reg];
    const inn = g.querySelector(".c-in");
    g.querySelectorAll(".c-raw").forEach((im) => (im.src = `${A}cheese-raw-${ing.melt}.webp`));
    g.querySelector(".c-bk").src = `${A}cheese-baked-${ing.melt}.webp`;
    // a second cheese only covers part of the pizza; "light" thins it out; "extra" adds a second sprinkle
    const thin = idx > 0 || amt === "light";
    const m = thin ? `url(${A}blotch-${"abc"[(idx + (amt === "light" ? 1 : 0)) % 3]}.png)` : "none";
    inn.style.webkitMaskImage = inn.style.maskImage = m;
    inn.style.transform = `rotate(${idx * 97}deg)`;
    g.querySelector(".c-x").style.display = amt === "extra" ? "" : "none";
    g.querySelectorAll(".c-raw").forEach((im) => gsap.set(im, { opacity: state.baked ? 0 : 1 }));
    gsap.set(g.querySelector(".c-bk"), { opacity: state.baked ? 1 : 0 });
    if (amt === "extra") g.querySelector(".c-bk").style.filter = "brightness(1.03) saturate(1.05)"; else g.querySelector(".c-bk").style.filter = "";
    if (animate && !RM) { // spreads from the centre outwards
      const o = { r: 0 };
      gsap.to(o, { r: 75, duration: 0.9, ease: "power2.out", onUpdate: () => (inn.style.clipPath = `circle(${o.r}% at 50% 50%)`), onComplete: () => (inn.style.clipPath = "") });
      gsap.fromTo(inn, { scale: 0.92 }, { scale: 1, duration: 0.9, ease: "power2.out" });
    }
  }

  /* ---------- pieces: ordered layout into the free gaps ---------- */
  function placedPoints(except) {
    const pts = [];
    Object.entries(groups).forEach(([id, g]) => {
      if (id === except || ING[id].melt) return;
      (g._pts || []).forEach((p) => pts.push({ x: p.x, y: p.y, r: (ING[id].size || 10) * 0.42 * (p.s || 1) }));
    });
    return pts;
  }
  function layout(id) {
    const ing = ING[id], reg = state.reg[id] || "whole", amt = state.amt[id] || "regular";
    const size = ing.size || 10, me = size * 0.42;
    const count = Math.max(1, Math.round((ing.n || 10) * AMT[amt] * REG_FRAC[reg]));
    const maxD = 47 - size * 0.5;
    const rnd = seeded("pos" + id + reg);
    // dense, even candidate field (sunflower spiral)
    const K = 700, cand = [];
    for (let i = 0; i < K; i++) {
      const d = Math.sqrt((i + 0.5) / K) * maxD, a = i * 2.39996 + rnd() * 0.25;
      const x = 50 + Math.cos(a) * d, y = 50 + Math.sin(a) * d;
      if (inRegion(reg, x, y, me * 0.75)) cand.push({ x, y });
    }
    const others = placedPoints(id), chosen = [];
    for (let k = 0; k < count && cand.length; k++) {
      let best = -1, bi = 0;
      for (let i = 0; i < cand.length; i++) {
        const c = cand[i];
        let dmin = 1e9;
        for (const o of others) { const v = Math.hypot(c.x - o.x, c.y - o.y) - o.r * 0.9; if (v < dmin) dmin = v; }
        for (const o of chosen) { const v = Math.hypot(c.x - o.x, c.y - o.y) - me; if (v < dmin) dmin = v; }
        const score = dmin + rnd() * 0.6;
        if (score > best) { best = score; bi = i; }
      }
      const c = cand.splice(bi, 1)[0];
      chosen.push({ x: c.x, y: c.y, rot: rnd() * 360, s: 0.88 + rnd() * 0.24, k: Math.floor(rnd() * 997), flip: rnd() > 0.5 });
    }
    return chosen;
  }
  function drawPieces(id, opts = {}) {
    const ing = ING[id];
    const old = groups[id];
    if (old) { const kids = old.querySelectorAll(".pc"); if (!RM && kids.length && opts.animate !== false) gsap.to(kids, { scale: 0, opacity: 0, duration: 0.25, stagger: 0.008, onComplete: () => old.remove() }); else old.remove(); }
    const pts = layout(id);
    const g = div("pz-grp", { zIndex: ing.z || 2 });
    g.dataset.id = id; g._pts = pts;
    pts.forEach((pt) => {
      const img = document.createElement("img");
      img.className = "pc"; img.alt = ""; img.draggable = false; img.decoding = "async";
      img.src = pieceSrc(id, pt.k);
      Object.assign(img.style, { left: pt.x + "%", top: pt.y + "%", width: (ing.size || 10) + "%" });
      img._t = pt;
      g.appendChild(img);
      gsap.set(img, { xPercent: -50, yPercent: -50, rotation: pt.rot, scaleX: pt.flip ? -pt.s : pt.s, scaleY: pt.s });
    });
    topEl.appendChild(g);
    groups[id] = g;
    if (opts.animate === false || RM) return;
    const kids = [...g.querySelectorAll(".pc")];
    if (opts.from) { // fly from the chip / drop point, one by one, in an arc
      const f = toIn(opts.from);
      const pr = pin.getBoundingClientRect();
      kids.forEach((img, i) => {
        const t = img._t, sx = t.flip ? -t.s : t.s, d = 0.62 + Math.min(0.25, Math.hypot(t.x - f.x, t.y - f.y) / 400);
        const arc = Math.min(140, pr.height * 0.28);
        const tl = gsap.timeline({ delay: i * 0.05 });
        tl.fromTo(img, { left: f.x + "%", top: f.y + "%", opacity: 0, scaleX: sx * 1.5, scaleY: t.s * 1.5, rotation: t.rot - 200 },
          { left: t.x + "%", top: t.y + "%", opacity: 1, scaleX: sx, scaleY: t.s, rotation: t.rot, duration: d, ease: "power2.inOut" }, 0)
          .fromTo(img, { y: 0 }, { y: -arc, duration: d / 2, ease: "power2.out" }, 0)
          .to(img, { y: 0, duration: d / 2, ease: "power2.in" }, d / 2)
          .to(img, { scaleY: t.s * 0.86, scaleX: sx * 1.1, duration: 0.08, ease: "power2.out" }, d)
          .to(img, { scaleY: t.s, scaleX: sx, duration: 0.4, ease: "elastic.out(1.2, .4)" }, d + 0.08);
      });
      gsap.delayedCall(kids.length * 0.05 + 0.7, settle);
    } else {
      kids.forEach((img, i) => {
        const t = img._t, sx = t.flip ? -t.s : t.s;
        gsap.fromTo(img, { opacity: 0, scaleX: 0, scaleY: 0, y: -18 }, { opacity: 1, scaleX: sx, scaleY: t.s, y: 0, duration: 0.55, delay: i * 0.03, ease: "back.out(2.2)" });
      });
    }
  }
  function settle() { if (!RM) gsap.fromTo(pz, { scale: 1 }, { scale: 1.035, duration: 0.18, yoyo: true, repeat: 1, ease: "power1.inOut" }); }
  function drawItem(id, opts = {}) {
    if (ING[id].melt) drawMelt(id, opts.animate !== false);
    else drawPieces(id, opts);
  }
  function redrawMelts() { state.items.filter((x) => ING[x].melt).forEach((id) => drawMelt(id, false)); }

  /* ---------- add / remove / options ---------- */
  function addItem(id, from, opts = {}) {
    const ing = ING[id];
    if (!ing) return;
    if (ing.group === "sauce") {
      if (state.sauce === id) { setActive("sauce"); return; }
      setSauce(id, from && from.drop ? from : null, opts.animate !== false);
      if (!opts.quiet) { toast(`${ing.name} sauce`); setActive("sauce"); }
      return;
    }
    if (state.amt[id]) { setActive(id); bump(); return; } // already on: show its options
    state.amt[id] = opts.amt || "regular";
    state.reg[id] = opts.reg || "whole";
    state.items.push(id);
    drawItem(id, { animate: opts.animate, from: from && !opts.quiet ? from : null });
    if (!opts.quiet) { toast(`+ ${ing.name}`); setActive(id); }
    syncUI();
  }
  function removeItem(id) {
    if (id === "sauce") {
      state.sauce = null;
      if (!RM) gsap.to(sauceEl, { opacity: 0, duration: 0.4, onComplete: () => { sauceEl.style.backgroundImage = ""; gsap.set(sauceEl, { opacity: 1 }); } });
      else sauceEl.style.backgroundImage = "";
      if (state.active === "sauce") setActive(null);
      syncUI(); return;
    }
    const g = groups[id], wasMelt = !!ING[id].melt;
    delete groups[id];
    state.items = state.items.filter((x) => x !== id);
    delete state.amt[id]; delete state.reg[id];
    if (g) {
      const kids = g.querySelectorAll(".pc");
      if (RM) g.remove();
      else if (kids.length) gsap.to(kids, { scale: 0, opacity: 0, y: -20, duration: 0.35, stagger: 0.012, ease: "back.in(2)", onComplete: () => g.remove() });
      else gsap.to(g, { opacity: 0, duration: 0.45, onComplete: () => { g.remove(); if (wasMelt) redrawMelts(); } });
    }
    if (RM && wasMelt) redrawMelts();
    if (state.active === id) setActive(null);
    toast(`− ${ING[id].name}`);
    syncUI();
  }
  function setAmt(id, amt) {
    if (id === "sauce") { state.sauceAmt = amt; sauceLook(); syncUI(); renderCtl(); return; }
    if (!state.amt[id] || state.amt[id] === amt) return;
    state.amt[id] = amt;
    drawItem(id, { animate: true });
    syncUI(); renderCtl();
  }
  function setReg(id, reg) {
    if (!state.amt[id]) return;
    state.reg[id] = reg;
    drawItem(id, { animate: true });
    syncUI(); renderCtl(); updateGuide();
  }
  function setCheeseTop(on) {
    state.cheeseTop = on;
    pz.classList.toggle("cheese-top", on);
    redrawMelts(); renderCtl(); syncUI();
  }
  function clearAll() {
    Object.values(groups).forEach((g) => g.remove());
    for (const k in groups) delete groups[k];
    state.items = []; state.amt = {}; state.reg = {}; state.active = null; state.sauceAmt = "regular";
    state.cheeseTop = false; pz.classList.remove("cheese-top");
    renderCtl(); updateGuide();
  }
  let loadTok = 0;
  // the dough photos only download once the lab is about to be used
  function primeImgs() { stage.querySelectorAll("img[data-src]").forEach((i) => { i.src = i.dataset.src; i.removeAttribute("data-src"); }); }
  function loadPreset(pid, animate = true, thenBake = false) {
    primeImgs();
    const tok = ++loadTok;
    clearAll();
    setBaked(false, animate);
    const pr = pid ? L.presets[pid] : null;
    state.preset = pid;
    setSauce(pr ? pr.sauce : null, null, animate); // blank = dough only
    const list = pr ? pr.items : [];
    list.forEach((id, i) => {
      if (animate && !RM) setTimeout(() => { if (tok === loadTok) addItem(id, null, { quiet: true }); }, 450 + i * 320);
      else addItem(id, null, { animate: false, quiet: true });
    });
    if (thenBake) setTimeout(() => { if (tok === loadTok) setBaked(true); }, animate && !RM ? 900 + list.length * 320 : 0);
    syncUI();
    if (animate) toast(pr ? `${MENU_PIZZA[pid].name} — now make it yours` : "Just the dough — build it");
  }

  // back to nothing but plain dough
  function startOver() {
    state.qty = 1; state.size = "m";
    loadPreset(null);
    setDough("traditional");
    showTab("dough");
  }

  /* ---------- per-item controls under the pizza ---------- */
  const ICON = {
    whole: '<circle cx="11" cy="11" r="9" class="f"/>',
    left: '<circle cx="11" cy="11" r="9"/><path class="f" d="M11 2A9 9 0 0 0 11 20Z"/>',
    right: '<circle cx="11" cy="11" r="9"/><path class="f" d="M11 2A9 9 0 0 1 11 20Z"/>',
    q0: '<circle cx="11" cy="11" r="9"/><path class="f" d="M11 11L11 2A9 9 0 0 0 2 11Z"/>',
    q1: '<circle cx="11" cy="11" r="9"/><path class="f" d="M11 11L11 2A9 9 0 0 1 20 11Z"/>',
    q2: '<circle cx="11" cy="11" r="9"/><path class="f" d="M11 11L20 11A9 9 0 0 1 11 20Z"/>',
    q3: '<circle cx="11" cy="11" r="9"/><path class="f" d="M11 11L11 20A9 9 0 0 1 2 11Z"/>',
  };
  const svg = (k) => `<svg viewBox="0 0 22 22" aria-hidden="true">${ICON[k]}</svg>`;
  function setActive(id) { state.active = id; renderCtl(true); updateGuide(); }
  function renderCtl(pop = false) {
    const id = state.active;
    if (!id || (id !== "sauce" && !state.amt[id]) || (id === "sauce" && !state.sauce)) {
      ctl.classList.add("on", "idle");
      ctl.innerHTML = `<span class="ctl-hint">Tap an ingredient to add it · tap it again for amount and half / quarter</span>`;
      gsap.set(ctl, { opacity: 1, y: 0 });
      return;
    }
    const wasIdle = ctl.classList.contains("idle");
    ctl.classList.remove("idle");
    const isSauce = id === "sauce", ing = isSauce ? ING[state.sauce] : ING[id];
    const amt = isSauce ? state.sauceAmt : state.amt[id], reg = state.reg[id] || "whole";
    const q = /^q\d$/.test(reg) ? reg : "q0";
    let h = `<span class="ctl-name"><img src="${chipSrc(ing)}" alt="">${ing.name}</span>
      <span class="ctl-grp" role="group" aria-label="Amount">${["light", "regular", "extra"].map((a) => `<button type="button" class="ctl-amt${a === amt ? " on" : ""}" data-amt="${a}">${AMT_LABEL[a]}</button>`).join("")}</span>`;
    if (!isSauce) {
      h += `<span class="ctl-sep"></span><span class="ctl-grp" role="group" aria-label="Where">
        <button type="button" class="ctl-reg${reg === "whole" ? " on" : ""}" data-reg="whole" aria-label="Whole pizza" title="Whole pizza">${svg("whole")}</button>
        <button type="button" class="ctl-reg${reg === "left" ? " on" : ""}" data-reg="left" aria-label="Left half" title="Left half">${svg("left")}</button>
        <button type="button" class="ctl-reg${reg === "right" ? " on" : ""}" data-reg="right" aria-label="Right half" title="Right half">${svg("right")}</button>
        <button type="button" class="ctl-reg${/^q/.test(reg) ? " on" : ""}" data-reg="quarter" aria-label="${REG_LABEL[q]} — tap again for the next quarter" title="Quarter (tap again to move it)">${svg(q)}</button></span>`;
      if (ing.melt) h += `<span class="ctl-sep"></span><span class="ctl-grp" role="group" aria-label="Cheese layer">
        <button type="button" class="ctl-top${!state.cheeseTop ? " on" : ""}" data-top="0">Under</button><button type="button" class="ctl-top${state.cheeseTop ? " on" : ""}" data-top="1">On top</button></span>`;
    }
    h += `<button type="button" class="ctl-rm" data-rm="${isSauce ? "sauce" : id}" aria-label="Remove ${ing.name}">×</button>`;
    ctl.innerHTML = h;
    if (wasIdle || !ctl.classList.contains("on")) { ctl.classList.add("on"); if (!RM) gsap.fromTo(ctl, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(2)" }); else gsap.set(ctl, { opacity: 1, y: 0 }); }
    else if (pop && !RM) gsap.fromTo(ctl.children, { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, stagger: 0.02 });
  }
  ctl.addEventListener("click", (e) => {
    const id = state.active; if (!id) return;
    const a = e.target.closest("[data-amt]"), r = e.target.closest("[data-reg]"), t = e.target.closest("[data-top]"), rm = e.target.closest("[data-rm]");
    if (a) setAmt(id, a.dataset.amt);
    else if (r) {
      let reg = r.dataset.reg;
      if (reg === "quarter") { const cur = state.reg[id] || ""; reg = /^q\d$/.test(cur) ? "q" + ((+cur[1] + 1) % 4) : "q0"; }
      setReg(id, reg);
    } else if (t) setCheeseTop(t.dataset.top === "1");
    else if (rm) removeItem(rm.dataset.rm);
  });
  function updateGuide() {
    const reg = state.active && state.active !== "sauce" ? state.reg[state.active] || "whole" : "whole";
    const v = reg !== "whole" && !state.baked, hz = /^q/.test(reg) && !state.baked;
    guide.classList.toggle("v", v); guide.classList.toggle("h", hz);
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
    { id: "charcuterie", label: "Meats" },
    { id: "veggie", label: "Veggies" },
  ];
  const tabOf = (id) => { const g = ING[id].group; return g === "charcuterie" && ING[id].kind === "cheese" && false ? "cheese" : g; };
  function chip(ing) {
    return `<button class="ing" type="button" data-id="${ing.id}" aria-label="Add ${ing.name}">
      <span class="ing-ico"><img src="${chipSrc(ing)}" alt="" loading="lazy" draggable="false"></span><span class="ing-name">${ing.name}</span>
      <span class="ing-price">${ing.add ? "+" + money(ing.add) : "free"}</span><span class="ing-qty" aria-hidden="true"></span></button>`;
  }
  function renderTray() {
    $(".lab-tabs", tray).innerHTML = TABS.map((t, i) => `<button type="button" role="tab" class="lab-tab${i === 0 ? " on" : ""}" data-tab="${t.id}" aria-selected="${i === 0}">${t.label}<b class="tab-n"></b></button>`).join("") + `<span class="lab-tab-ind" aria-hidden="true"></span>`;
    const panes = {
      dough: L.doughs.map((d) => `<button class="ing dough-opt" type="button" data-dough="${d.id}" aria-label="${d.name} dough">
        <span class="ing-ico"><img src="${A}chip-${d.id}.webp" alt="" draggable="false"></span><span class="ing-name">${d.name}</span>
        <span class="ing-price">${d.sub}${d.add ? " · +" + money(d.add) : ""}</span><span class="ing-qty" aria-hidden="true"></span></button>`).join(""),
      sauce: L.sauces.map((s) => chip(ING[s.id])).join(""),
      cheese: L.cheeses.map((c) => chip(ING[c.id])).join("") + D.menu.charcuterie.items.filter((c) => c.kind === "cheese").map((c) => chip(ING[c.id])).join(""),
      charcuterie: D.menu.charcuterie.items.filter((c) => c.kind !== "cheese").map((c) => chip(ING[c.id])).join(""),
      veggie: L.veggies.map((v) => chip(ING[v.id])).join(""),
    };
    $(".lab-panes", tray).innerHTML = TABS.map((t, i) => `<div class="lab-pane${t.id === "dough" ? " is-dough" : ""}" role="tabpanel" data-pane="${t.id}" ${i === 0 ? "" : "hidden"}>${panes[t.id]}</div>`).join("");
    requestAnimationFrame(() => moveInd($(".lab-tab.on", tray), false));
  }
  function moveInd(btn, anim = true) {
    const ind = $(".lab-tab-ind", tray); if (!btn || !ind) return;
    const p = { x: btn.offsetLeft, width: btn.offsetWidth };
    if (anim && !RM) gsap.to(ind, { ...p, duration: 0.5, ease: "elastic.out(1, .7)" }); else gsap.set(ind, p);
    const tabs = $(".lab-tabs", tray);
    if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: btn.offsetLeft - 30, behavior: anim ? "smooth" : "auto" });
  }
  function showTab(id) {
    tray.querySelectorAll(".lab-tab").forEach((b) => { const on = b.dataset.tab === id; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); if (on) moveInd(b); });
    tray.querySelectorAll(".lab-pane").forEach((p) => {
      const on = p.dataset.pane === id; p.hidden = !on;
      if (on && !RM) gsap.fromTo(p.children, { y: 14, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, stagger: 0.022, ease: "back.out(1.8)" });
    });
  }
  function pressChip(btn) { if (!RM) gsap.timeline().to(btn.querySelector(".ing-ico"), { scale: 0.86, duration: 0.1, ease: "power2.out" }).to(btn.querySelector(".ing-ico"), { scale: 1, duration: 0.5, ease: "elastic.out(1.2, .4)" }); }

  /* ---------- presets row ---------- */
  function renderPresets() {
    const row = $("#lab-presets");
    row.innerHTML = `<button type="button" class="preset" data-preset="">Blank dough</button>` +
      D.menu.pizza.items.map((p) => `<button type="button" class="preset" data-preset="${p.id}">${p.name}</button>`).join("");
    row.addEventListener("click", (e) => { const b = e.target.closest(".preset"); if (b) loadPreset(b.dataset.preset || null); });
  }

  /* ---------- summary + price ---------- */
  const units = (id) => (state.amt[id] === "extra" ? 2 : state.amt[id] ? 1 : 0);
  function price() {
    const pr = state.preset ? L.presets[state.preset] : null;
    let total = pr ? MENU_PIZZA[state.preset].price : L.blankPrice;
    total += L.doughs.find((d) => d.id === state.dough).add;
    if (state.sauce && (!pr || pr.sauce !== state.sauce)) total += ING[state.sauce].add;
    state.items.forEach((id) => {
      const base = pr && pr.items.includes(id) ? 1 : 0;
      total += Math.max(0, units(id) - base) * ING[id].add;
    });
    return Math.max(1, total + SIZE[state.size].add);
  }
  function pizzaName() {
    const pr = state.preset ? L.presets[state.preset] : null;
    if (!pr) return "Your own pizza";
    const changed = state.items.some((id) => !pr.items.includes(id) || state.amt[id] !== "regular" || state.reg[id] !== "whole");
    const removed = pr.items.some((id) => !state.amt[id]) || state.sauce !== pr.sauce;
    const nm = MENU_PIZZA[state.preset].name;
    return changed || removed ? `${nm}, your way` : nm;
  }
  function detail(id) {
    const bits = [];
    if (state.amt[id] && state.amt[id] !== "regular") bits.push(AMT_LABEL[state.amt[id]].toLowerCase());
    if (state.reg[id] && state.reg[id] !== "whole") bits.push(REG_LABEL[state.reg[id]]);
    return bits.join(", ");
  }
  function syncUI() {
    const sum = $("#lab-summary");
    if (!sum) return;
    const dough = L.doughs.find((d) => d.id === state.dough);
    const rows = [];
    rows.push(`<li class="row fixed"><span>${dough.name} dough</span><em>${dough.add ? "+" + money(dough.add) : ""}</em></li>`);
    if (state.sauce) rows.push(`<li class="row"><span><i style="background:${ING[state.sauce].color}"></i>${ING[state.sauce].name} sauce${state.sauceAmt !== "regular" ? ` <small>${state.sauceAmt}</small>` : ""}</span><button type="button" class="rm" data-rm="sauce" aria-label="Remove sauce">×</button></li>`);
    state.items.forEach((id) => {
      const ing = ING[id], d = detail(id);
      rows.push(`<li class="row"><span><img class="row-ico" src="${chipSrc(ing)}" alt="">${ing.name}${d ? ` <small>${d}</small>` : ""}</span><button type="button" class="rm" data-rm="${id}" aria-label="Remove ${ing.name}">×</button></li>`);
    });
    if (state.cheeseTop && state.items.some((id) => ING[id].melt)) rows.push(`<li class="row fixed"><span>Cheese on top</span><em></em></li>`);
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
    const counts = { dough: 1, sauce: state.sauce ? 1 : 0, cheese: 0, charcuterie: 0, veggie: 0 };
    tray.querySelectorAll(".lab-pane:not([data-pane=dough]) .ing").forEach((b) => {
      const id = b.dataset.id, on = id === state.sauce || !!state.amt[id];
      b.classList.toggle("on", on);
      b.querySelector(".ing-qty").textContent = on ? (state.amt[id] === "extra" ? "×2" : "✓") : "";
      if (on && id !== state.sauce) counts[b.closest(".lab-pane").dataset.pane]++;
    });
    tray.querySelectorAll(".dough-opt").forEach((b) => { const on = b.dataset.dough === state.dough; b.classList.toggle("on", on); b.querySelector(".ing-qty").textContent = on ? "✓" : ""; });
    tray.querySelectorAll(".lab-tab").forEach((b) => { const n = counts[b.dataset.tab]; b.querySelector(".tab-n").textContent = n && b.dataset.tab !== "dough" && b.dataset.tab !== "sauce" ? n : ""; });
    document.querySelectorAll(".preset").forEach((b) => b.classList.toggle("on", (b.dataset.preset || null) === state.preset));
    // size, quantity, add / save button
    sum.querySelectorAll("[data-size]").forEach((b) => { const on = b.dataset.size === state.size; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $(".sum-qty span", sum).textContent = state.qty;
    const editing = state.editing && window.CART && CART.has(state.editing);
    if (!editing) state.editing = null;
    $("#lab-add", sum).innerHTML = editing ? `Save changes · ${money(t * state.qty)}` : `Add ${state.qty > 1 ? state.qty + " " : ""}to cart · ${money(t * state.qty)}`;
    sum.classList.toggle("is-editing", !!editing);
    stage.style.setProperty("--sz", SIZE[state.size].scale);
  }

  /* ---------- cart ---------- */
  function orderLines() {
    const dough = L.doughs.find((d) => d.id === state.dough), out = [`Dough: ${dough.name}`];
    if (state.sauce) out.push(`Sauce: ${ING[state.sauce].name}${state.sauceAmt !== "regular" ? ` (${state.sauceAmt})` : ""}`);
    if (state.items.length) out.push(`Toppings: ${state.items.map((id) => ING[id].name + (detail(id) ? ` (${detail(id)})` : "")).join(", ")}`);
    if (state.cheeseTop) out.push("Cheese on top of the toppings");
    return out;
  }
  function snapshot() {
    return { dough: state.dough, sauce: state.sauce, sauceAmt: state.sauceAmt, items: [...state.items], amt: { ...state.amt }, reg: { ...state.reg }, cheeseTop: state.cheeseTop, preset: state.preset };
  }
  function addToCart() {
    if (!window.CART) return;
    const lines = orderLines(), pr = state.preset && MENU_PIZZA[state.preset];
    const wasEditing = state.editing && CART.has(state.editing);
    CART.addCustom({ uid: wasEditing ? state.editing : null, name: pizzaName(), size: state.size, qty: state.qty, unit: price(),
      img: `assets/img/${pr ? pr.img : "pizza-margherita"}.webp`, details: lines.join(" · "), lines, config: snapshot() });
    toast(wasEditing ? "Pizza updated in your cart" : `Added to cart${state.qty > 1 ? ` × ${state.qty}` : ""}`);
    state.editing = null; state.qty = 1;
    syncUI();
    if (wasEditing) setTimeout(() => CART.open(), 500);
  }
  function loadConfig(c, animate = false) {
    primeImgs();
    ++loadTok;
    clearAll();
    setBaked(false, false);
    state.preset = c.preset || null;
    setDough(c.dough, false);
    setSauce(c.sauce, null, false);
    state.sauceAmt = c.sauceAmt || "regular"; sauceLook();
    c.items.forEach((id) => addItem(id, null, { animate, quiet: true, amt: c.amt[id], reg: c.reg[id] }));
    if (c.cheeseTop) setCheeseTop(true);
    syncUI();
  }
  function editCart(it) {
    played = true;
    const lab = $("#lab");
    lab.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
    loadConfig(it.config, true);
    state.size = it.size; state.qty = it.qty; state.editing = it.uid;
    syncUI();
    toast(`Editing: ${it.name}`);
  }

  /* ---------- drag & drop ---------- */
  let drag = null;
  function overStage(x, y) {
    const r = pz.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    return Math.hypot(x - cx, y - cy) < r.width * 0.48;
  }
  function makeGhost(btn) {
    const g = document.createElement("div");
    g.className = "lab-ghost";
    g.innerHTML = btn.querySelector(".ing-ico").innerHTML;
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
      if (d.dough) pickDough(d.dough); else pick(d.id, { x, y, drop: true });
    } else {
      gsap.to(d.ghost, { x: d.home.x, y: d.home.y, scale: 0.4, opacity: 0, rotation: 0, duration: 0.45, ease: "back.in(1.4)", onComplete: () => d.ghost.remove() });
    }
  }
  /* a chip was chosen by the user (tap or drop) */
  function pickDough(type) {
    setDough(type);
    toast(`${L.doughs.find((d) => d.id === type).name} dough`);
  }
  function pick(id, from) {
    addItem(id, from);
  }
  function bindDrag(root) {
    let pend = null;
    root.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest(".ing");
      if (!btn || e.button > 0) return;
      pressChip(btn);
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
    window.addEventListener("pointercancel", () => { if (pend && pend.started) endDrag(-999, -999); clearTimeout(pend && pend.timer); pend = null; });
    document.addEventListener("touchmove", (e) => { if (drag) e.preventDefault(); }, { passive: false });
    root.addEventListener("click", (e) => {
      const btn = e.target.closest(".ing");
      if (!btn || btn._skipClick) return;
      if (btn.dataset.dough) return pickDough(btn.dataset.dough);
      const r = btn.querySelector(".ing-ico").getBoundingClientRect();
      pick(btn.dataset.id, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    });
    root.addEventListener("contextmenu", (e) => { if (e.target.closest(".ing")) e.preventDefault(); });
  }

  /* ---------- init ---------- */
  renderTray();
  renderPresets();
  if (window.hscroll) { hscroll($("#lab-presets")); hscroll($(".lab-tabs", tray)); }
  if (window.vscroll) vscroll($(".lab-panes", tray));
  tray.addEventListener("click", (e) => { const t = e.target.closest(".lab-tab"); if (t) showTab(t.dataset.tab); });
  bindDrag(tray);
  view.addEventListener("click", (e) => { const b = e.target.closest("[data-view]"); if (b) setBaked(b.dataset.view === "baked"); });
  $("#lab-summary").addEventListener("click", (e) => {
    const b = e.target.closest("[data-rm]"); if (b) removeItem(b.dataset.rm);
    if (e.target.closest("#lab-reset")) startOver();
  });
  window.addEventListener("resize", () => { moveInd($(".lab-tab.on", tray), false); moveViewInd(false); });
  setDough("traditional", false);
  showBases(false);
  requestAnimationFrame(() => moveViewInd(false));
  $("#lab-summary").addEventListener("click", (e) => {
    const z = e.target.closest("[data-size]"); if (z) { state.size = z.dataset.size; syncUI(); bump(); }
    const q = e.target.closest("[data-qty]"); if (q) { state.qty = Math.max(1, Math.min(50, state.qty + +q.dataset.qty)); syncUI(); }
    if (e.target.closest("#lab-add")) addToCart();
    if (e.target.closest("#lab-cancel")) { state.editing = null; state.qty = 1; syncUI(); toast("Edit cancelled"); }
  });

  /* nothing heavy loads until the lab gets close: then lay the margherita down quietly,
     and the first time it is really on screen, build it and bake it */
  let played = false, primed = false;
  const prime = () => { if (primed) return; primed = true; if (!played) loadPreset("margherita", false); };
  new IntersectionObserver((ents, io) => { if (ents[0].isIntersecting) { io.disconnect(); prime(); } }, { rootMargin: "900px 0px" }).observe(stage);
  new IntersectionObserver((ents, io) => {
    if (ents[0].isIntersecting && !played) { played = true; io.disconnect(); primed = true; loadPreset(state.preset || "margherita", true, true); }
  }, { threshold: 0.35 }).observe(stage);
  syncUI();

  window.LAB = {
    loadPreset: (id, size) => { played = primed = true; if (size) state.size = size; loadPreset(id); },
    editCart, getConfig: snapshot,
    state, addItem: (id, from, o) => addItem(id, from, o), removeItem, setDough, setBaked, setAmt, setReg, setCheeseTop, setActive,
  };
})();
