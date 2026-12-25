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
  const A = new URL("assets/lab/", document.baseURI).href;

  /* ---------- seeded random ---------- */
  function seeded(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  }

  /* ---------- how each ingredient looks on the pizza ----------
     melt: photo layers cheese-raw-<melt>.webp / cheese-baked-<melt>.webp · piece: one strip per topping, assets/lab/p/<key>.webp and <key>-b.webp (cooked)
     size = % of the topping area's diameter · n = pieces on a regular whole portion · z = stacking layer */
  /* topping strips: [pieces in the strip, cell size / piece width] (from optimize_images.py) */
  const PIECES = {bacon: [6, 1.0], basil: [6, 1.621], bresaola: [6, 1.026], bufala: [6, 1.026], chicken: [6, 1.948], corn: [6, 1.406], emmental: [6, 1.733], goudacumin: [6, 1.06], halloumi: [6, 1.0], jambon: [6, 1.034], manchego: [6, 1.474], mortadella: [6, 1.0], mushroom: [4, 1.207], olives: [6, 1.052], onion: [6, 1.664], oregano: [6, 1.069], pepper: [6, 2.181], pepperoni: [6, 1.009], rocca: [6, 2.276], roquefort: [6, 1.491], salami: [6, 1.009], sejouk: [6, 1.026], smokedcheddar: [6, 1.112], telyeni: [6, 1.078], tomato: [4, 1.009], turkey: [6, 1.0]};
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
  const DOUGH_R = { traditional: 0.418, italian: 0.392, pan: 0.414, stuffed: 0.401 };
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
  L.meats.forEach((m) => (ING[m.id] = { ...m, group: "charcuterie", kind: "meat", chip: m.id }));
  L.veggies.forEach((v) => (ING[v.id] = { ...v, group: "veggie", chip: v.id }));
  Object.values(ING).forEach((i) => Object.assign(i, LOOK[i.id] || {}));
  const MENU_PIZZA = Object.fromEntries(D.menu.pizza.items.map((p) => [p.id, p]));
  const stripSrc = (key, baked = state.baked) => `${A}p/${key}${baked ? "-b" : ""}.webp`;

  /* ---------- image loading ----------
     load(src) resolves when the photo is ready to show (retries on a weak connection), so nothing animates empty.
     warm([...]) downloads quietly in the background, one at a time, and waits while the visitor needs something now. */
  const cache = new Map(), ready = new Set();
  let urgent = 0;
  function load(src, quiet = false) {
    if (cache.has(src)) return cache.get(src);
    const p = new Promise((done) => {
      let tries = 0;
      const go = () => {
        const im = new Image();
        im.onload = () => { p._im = im; ready.add(src); done(true); };
        im.onerror = () => { if (++tries < 4) setTimeout(go, tries * 700); else { cache.delete(src); done(false); } };
        if (quiet && "fetchPriority" in im) im.fetchPriority = "low";
        im.src = src;
      };
      go();
    });
    cache.set(src, p);
    if (!quiet) { urgent++; p.then(() => { urgent--; pump(); }); }
    return p;
  }
  const net = navigator.connection || {};
  const SAVE = !!net.saveData || /2g/.test(net.effectiveType || "");
  let queue = [], busy = false;
  function warm(list, first = false) {
    list = list.filter((s) => !cache.has(s) && !queue.includes(s));
    queue = first ? [...list, ...queue] : [...queue, ...list];
    pump();
  }
  function pump() {
    if (busy || urgent > 0 || !queue.length) return;
    busy = true;
    load(queue.shift(), true).then(() => { busy = false; pump(); });
  }
  // the cooked twin of everything on the pizza, so "Baked" is instant
  function warmBaked() {
    if (SAVE) return;
    warm([`${A}bake-${state.dough}.webp`, ...(state.sauce ? [`${A}sauce-baked-${state.sauce}.webp`] : []),
      ...state.items.map((id) => (ING[id].melt ? `${A}cheese-baked-${ING[id].melt}.webp` : stripSrc(id, true)))]);
  }

  // crossfade every topping to its raw / cooked strip
  function bakePieces(animate) {
    Object.entries(groups).forEach(([id, g]) => {
      if (ING[id].melt) return;
      const src = stripSrc(id), want = state.baked;
      load(src).then(() => {
        if (groups[id] !== g || state.baked !== want || g._src === src) return;
        if (animate && !RM && g._shown) {
          const ghost = g.cloneNode(true); ghost.classList.add("pz-ghost"); g.after(ghost);
          gsap.to(ghost, { opacity: 0, duration: 0.6, ease: "power1.inOut", onComplete: () => ghost.remove() });
        }
        setStrip(g, src);
      });
    });
  }
  function setStrip(g, src) { g._src = src; g.style.setProperty("--strip", `url("${src}")`); }
  const chipSrc = (ing) => `${A}chip/s/${ing.chip}.webp`;

  /* ---------- state ---------- */
  const state = { dough: "traditional", sauce: null, sauceAmt: "regular", items: [], amt: {}, reg: {}, cheeseTop: false, baked: false, active: null, preset: null, size: "m", qty: 1, editing: null };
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
    const want = stage.querySelector(`.pz-base.${state.baked ? "baked" : "raw"}[data-d="${state.dough}"]`), src = want.dataset.src;
    if (!primed) return;
    load(src).then(() => {
      if (want.dataset.d !== state.dough || want.classList.contains("baked") !== state.baked) return; // changed meanwhile
      if (!want.src) want.src = src;
      stage.querySelectorAll(".pz-base").forEach((img) => {
        const on = img === want;
        gsap.killTweensOf(img);
        if (animate && !RM) gsap.to(img, { opacity: on ? 1 : 0, duration: 0.4, ease: "power2.out" });
        else gsap.set(img, { opacity: on ? 1 : 0 });
      });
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
    Object.keys(groups).forEach((id) => { if (ING[id].melt) meltLook(id, animate); });
    swapSauce(animate);
    bakePieces(animate);
    if (animate && !RM && on) {
      const heat = $(".pz-heat", stage);
      gsap.timeline().fromTo(heat, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1.04, duration: 0.3, ease: "power2.out" })
        .to(heat, { opacity: 0, scale: 1.1, duration: 0.5, ease: "power2.in" });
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

  /* ---------- sauce ----------
     The sauce colour is painted straight away and the photo fills in on top of it, so a tap always shows something. */
  const SAUCE_BG = {
    raw: { red: "#aa321d", lebanese: "#9b4322", pesto: "#757a27", bbq: "#622a1e", truffle: "#cab99d" },
    baked: { red: "#932612", lebanese: "#913514", pesto: "#6b5d15", bbq: "#672817", truffle: "#c59857" },
  };
  let sauceTw = null, peekTw = null;
  const sauceOp = () => (state.sauceAmt === "light" ? 0.78 : 1);
  function sauceLook() {
    sauceEl.style.opacity = state.sauce ? sauceOp() : 0;
    sauceEl.style.filter = state.sauceAmt === "extra" ? "saturate(1.15) contrast(1.06)" : "";
  }
  function paintSauce(id) {
    const look = state.baked ? "baked" : "raw";
    sauceEl.style.backgroundColor = id ? SAUCE_BG[look][id] : "transparent";
    sauceEl.style.backgroundImage = id ? `url("${A}sauce-${look}-${id}.webp"), url("${A}lo/sauce-${look}-${id}.webp")` : "none"; // tiny copy underneath, until the full photo lands
    if (id) load(`${A}sauce-${look}-${id}.webp`);
  }
  // stop whatever the sauce was doing and keep its last look underneath
  function holdSauce() {
    if (sauceTw) sauceTw.kill();
    sauceTw = null;
    gsap.killTweensOf(sauceEl);
    sauceOld.style.backgroundColor = sauceEl.style.backgroundColor;
    sauceOld.style.backgroundImage = sauceEl.style.backgroundImage;
    sauceOld.style.opacity = sauceEl.style.opacity || 0;
    gsap.set(sauceEl, { rotation: 0 });
    sauceEl.style.clipPath = "";
  }
  function swapSauce(animate) { // raw <-> baked look of the same sauce
    if (!state.sauce) return;
    holdSauce(); paintSauce(state.sauce); sauceLook();
    if (animate && !RM) sauceTw = gsap.fromTo(sauceEl, { opacity: 0 }, { opacity: sauceOp(), duration: 0.6, onComplete: () => { sauceOld.style.opacity = 0; } });
    else sauceOld.style.opacity = 0;
  }
  function setSauce(id, dropPt, animate = true) {
    state.sauce = id;
    holdSauce(); paintSauce(id); sauceLook();
    if (id && animate && !RM) {
      const p = toIn(dropPt), o = { r: 22 };
      const draw = () => { sauceEl.style.clipPath = `circle(${o.r}% at ${p.x}% ${p.y}%)`; };
      draw();
      sauceTw = gsap.to(o, { r: 145, duration: 0.55, ease: "power2.out", onUpdate: draw, onComplete: () => { sauceEl.style.clipPath = ""; sauceOld.style.opacity = 0; } });
    } else sauceOld.style.opacity = 0;
    syncUI();
  }
  /* cheese and toppings cover the sauce: lift them for a moment so the new sauce is seen */
  function peekSauce() {
    if (!state.items.length) return;
    const els = [meltEl, topEl];
    if (peekTw) peekTw.kill();
    peekTw = gsap.timeline({ onComplete: () => (peekTw = null) })
      .to(els, { opacity: 0.1, duration: RM ? 0 : 0.18 }).to(els, { opacity: 1, duration: RM ? 0 : 0.35 }, "+=0.85");
  }
  function endPeek() { if (peekTw) peekTw.kill(); peekTw = null; gsap.set([meltEl, topEl], { opacity: 1 }); }

  /* ---------- cheese: real photographed layers (shredded raw / melted baked), sauce shows through ---------- */
  const groups = {}; // id -> element
  function drawMelt(id, animate) {
    const idx = Math.max(0, state.items.filter((x) => ING[x].melt).indexOf(id));
    const reg = state.reg[id] || "whole", amt = state.amt[id] || "regular";
    let g = groups[id];
    if (!g) {
      g = div("pz-cheese"); g.dataset.id = id;
      g.innerHTML = '<div class="c-in"><img class="c-raw" alt=""><img class="c-raw c-x" alt=""><img class="c-bk" alt=""></div>';
      meltEl.appendChild(g); groups[id] = g;
    }
    g.style.clipPath = CLIP[reg];
    const inn = g.querySelector(".c-in");
    // a second cheese only covers part of the pizza; "light" thins it out; "extra" adds a second sprinkle
    const thin = idx > 0 || amt === "light";
    inn.style.webkitMaskImage = inn.style.maskImage = thin ? `url("${A}blotch-${"abc"[(idx + (amt === "light" ? 1 : 0)) % 3]}.webp")` : "none";
    gsap.killTweensOf(inn);
    if (g._tw) g._tw.kill();
    inn.style.clipPath = "";
    gsap.set(inn, { rotation: idx * 97, scale: 1 });
    g.querySelector(".c-x").style.display = amt === "extra" ? "" : "none";
    g.querySelector(".c-bk").style.filter = amt === "extra" ? "brightness(1.03) saturate(1.05)" : "";
    meltLook(id, false);
    if (animate && !RM) { // spreads from the centre outwards
      const o = { r: 12 }, draw = () => { inn.style.clipPath = `circle(${o.r}% at 50% 50%)`; };
      draw();
      g._tw = gsap.to(o, { r: 75, duration: 0.55, ease: "power2.out", onUpdate: draw, onComplete: () => (inn.style.clipPath = "") });
    }
  }
  // show the raw or melted photo; a tiny copy stands in until the full one is there
  function meltLook(id, animate) {
    const g = groups[id], on = state.baked, src = `${A}cheese-${on ? "baked" : "raw"}-${ING[id].melt}.webp`;
    const inn = g.querySelector(".c-in"), raws = [...g.querySelectorAll(".c-raw")], bk = g.querySelector(".c-bk");
    if (!g._shown) inn.style.backgroundImage = `url("${A}lo/cheese-raw-${ING[id].melt}.webp")`;
    load(src).then(() => {
      if (groups[id] !== g || state.baked !== on) return;
      (on ? [bk] : raws).forEach((im) => { if (im.src !== src) im.src = src; });
      inn.style.backgroundImage = "none"; g._shown = true;
      gsap.killTweensOf([bk, ...raws]);
      if (animate && !RM) { gsap.to(bk, { opacity: on ? 1 : 0, duration: 0.6 }); gsap.to(raws, { opacity: on ? 0 : 1, duration: 0.5, delay: on ? 0.2 : 0 }); }
      else { gsap.set(bk, { opacity: on ? 1 : 0 }); gsap.set(raws, { opacity: on ? 0 : 1 }); }
    });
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
    const K = 420, cand = [];
    for (let i = 0; i < K; i++) {
      const d = Math.sqrt((i + 0.5) / K) * maxD, a = i * 2.39996 + rnd() * 0.25;
      const x = 50 + Math.cos(a) * d, y = 50 + Math.sin(a) * d;
      if (inRegion(reg, x, y, me * 0.75)) cand.push({ x, y, d: 1e9 });
    }
    const others = placedPoints(id), chosen = [];
    cand.forEach((c) => others.forEach((o) => { c.d = Math.min(c.d, Math.hypot(c.x - o.x, c.y - o.y) - o.r * 0.9); }));
    for (let k = 0; k < count && cand.length; k++) {
      let best = -1e9, bi = 0;
      for (let i = 0; i < cand.length; i++) { const score = cand[i].d + rnd() * 0.6; if (score > best) { best = score; bi = i; } }
      const c = cand.splice(bi, 1)[0];
      chosen.push({ x: c.x, y: c.y, rot: rnd() * 360, s: 0.88 + rnd() * 0.24, k: Math.floor(rnd() * 997), flip: rnd() > 0.5 });
      cand.forEach((o) => { o.d = Math.min(o.d, Math.hypot(o.x - c.x, o.y - c.y) - me); });
    }
    return chosen;
  }
  function dropPieces(g, animate) {
    const kids = g.querySelectorAll(".pc");
    gsap.killTweensOf(kids);
    if (!animate || RM || !g._shown) { g.remove(); return; }
    g.classList.add("fly");
    gsap.to(kids, { scale: 0, opacity: 0, duration: 0.2, onComplete: () => g.remove() });
  }
  function drawPieces(id, opts = {}) {
    const ing = ING[id], [n, cell] = PIECES[id] || [1, 1];
    if (groups[id]) dropPieces(groups[id], opts.animate !== false);
    const pts = layout(id), g = div("pz-grp wait", { zIndex: ing.z || 2 }), src = stripSrc(id);
    g.dataset.id = id; g._pts = pts; g.style.setProperty("--n", n * 100 + "%");
    setStrip(g, src);
    const kids = pts.map((pt) => {
      const el = div("pc", { left: pt.x + "%", top: pt.y + "%", width: (ing.size || 10) * cell + "%", backgroundPositionX: (n > 1 ? ((pt.k % n) / (n - 1)) * 100 : 0) + "%" });
      el._t = pt; g.appendChild(el);
      gsap.set(el, { xPercent: -50, yPercent: -50, rotation: pt.rot, scaleX: pt.flip ? -pt.s : pt.s, scaleY: pt.s });
      return el;
    });
    topEl.appendChild(g);
    groups[id] = g;
    const btn = tray.querySelector(`.ing[data-id="${id}"]`);
    if (!ready.has(src) && btn) btn.classList.add("loading");
    load(src).then(() => {
      if (btn) btn.classList.remove("loading");
      if (groups[id] !== g) return;
      g.classList.remove("wait"); g._shown = true;
      if (opts.animate === false || RM) return;
      land(g, kids, opts.from);
    });
  }
  /* pieces arrive together in about half a second, whatever their number */
  function land(g, kids, from) {
    const gap = Math.min(0.035, 0.3 / kids.length);
    g.classList.add("fly"); // no shadows while moving
    gsap.delayedCall(kids.length * gap + 0.5, () => g.classList.remove("fly"));
    if (from) { // fly from the chip / drop point in an arc
      const f = toIn(from), w = pin.offsetWidth, h = pin.offsetHeight, arc = Math.min(110, h * 0.24);
      kids.forEach((el, i) => {
        const t = el._t, sx = t.flip ? -t.s : t.s, dx = ((f.x - t.x) / 100) * w, dy = ((f.y - t.y) / 100) * h, delay = i * gap;
        gsap.fromTo(el, { x: dx, opacity: 0, scaleX: sx * 1.4, scaleY: t.s * 1.4, rotation: t.rot - 120 }, { x: 0, opacity: 1, scaleX: sx, scaleY: t.s, rotation: t.rot, duration: 0.45, delay, ease: "power1.inOut" });
        gsap.fromTo(el, { y: dy }, { keyframes: [{ y: dy / 2 - arc, duration: 0.22, ease: "power2.out" }, { y: 0, duration: 0.23, ease: "power2.in" }], delay });
      });
      gsap.delayedCall(kids.length * gap + 0.45, settle);
    } else {
      kids.forEach((el, i) => {
        const t = el._t, sx = t.flip ? -t.s : t.s;
        gsap.fromTo(el, { opacity: 0, scaleX: 0, scaleY: 0 }, { opacity: 1, scaleX: sx, scaleY: t.s, duration: 0.35, delay: i * gap, ease: "back.out(2)" });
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
      const same = state.sauce === id;
      if (!same) setSauce(id, from && from.drop ? from : null, opts.animate !== false);
      if (!opts.quiet) { peekSauce(); setActive("sauce"); if (same) bump(); else { toast(`${ing.name} sauce`); warmBaked(); } }
      return;
    }
    if (state.amt[id]) { if (!opts.quiet) { setActive(id); bump(); } return; } // already on: show its options
    state.amt[id] = opts.amt || "regular";
    state.reg[id] = opts.reg || "whole";
    state.items.push(id);
    drawItem(id, { animate: opts.animate, from: from && !opts.quiet ? from : null });
    if (!opts.quiet) { toast(`+ ${ing.name}`); setActive(id); warmBaked(); }
    syncUI();
  }
  function removeItem(id) {
    if (id === "sauce") {
      state.sauce = null;
      holdSauce(); paintSauce(null); sauceLook();
      if (RM) sauceOld.style.opacity = 0; else sauceTw = gsap.to(sauceOld, { opacity: 0, duration: 0.3 });
      if (state.active === "sauce") setActive(null);
      syncUI(); return;
    }
    const g = groups[id], wasMelt = !!ING[id].melt;
    delete groups[id];
    state.items = state.items.filter((x) => x !== id);
    delete state.amt[id]; delete state.reg[id];
    if (g) {
      if (!wasMelt) dropPieces(g, true);
      else if (RM) g.remove();
      else gsap.to(g, { opacity: 0, duration: 0.25, onComplete: () => { g.remove(); redrawMelts(); } });
    }
    if (RM && wasMelt) redrawMelts();
    if (state.active === id) setActive(null);
    toast(`− ${ING[id].name}`);
    syncUI();
  }
  function setAmt(id, amt) {
    if (id === "sauce") { state.sauceAmt = amt; if (!sauceTw || !sauceTw.isActive()) sauceLook(); else sauceTw.eventCallback("onComplete", () => { sauceEl.style.clipPath = ""; sauceOld.style.opacity = 0; sauceLook(); }); peekSauce(); syncUI(); renderCtl(); return; }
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
    Object.values(groups).forEach((g) => { gsap.killTweensOf(g.querySelectorAll(".pc")); g.remove(); });
    meltEl.textContent = ""; topEl.textContent = ""; endPeek();
    for (const k in groups) delete groups[k];
    state.items = []; state.amt = {}; state.reg = {}; state.active = null; state.sauceAmt = "regular";
    state.cheeseTop = false; pz.classList.remove("cheese-top");
    renderCtl(); updateGuide();
  }
  let loadTok = 0, primed = false;
  // nothing in the lab downloads until it is about to be used
  function prime() {
    if (primed) return;
    primed = true;
    showBases(false);
    const melts = ["mozzarella", "cheddar", "pale", "white"];
    warm([...L.sauces.flatMap((s) => [`${A}lo/sauce-raw-${s.id}.webp`, `${A}lo/sauce-baked-${s.id}.webp`]), ...melts.map((m) => `${A}lo/cheese-raw-${m}.webp`)]); // a few KB each: every tap has something to show
    if (SAVE) return;
    warm([...L.sauces.map((s) => `${A}sauce-raw-${s.id}.webp`), ...melts.map((m) => `${A}cheese-raw-${m}.webp`),
      ...L.doughs.map((d) => `${A}raw-${d.id}.webp`)]);
  }
  function loadPreset(pid, animate = true) {
    prime();
    const tok = ++loadTok;
    clearAll();
    setBaked(false, animate);
    const pr = pid ? L.presets[pid] : null;
    state.preset = pid;
    setSauce(pr ? pr.sauce : null, null, animate); // blank = dough only
    const list = pr ? pr.items : [];
    list.forEach((id, i) => {
      if (animate && !RM) setTimeout(() => { if (tok === loadTok) addItem(id, null, { quiet: true }); }, 150 + i * 110);
      else addItem(id, null, { animate: false, quiet: true });
    });
    setTimeout(() => { if (tok === loadTok) warmBaked(); }, 200 + list.length * 110);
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
      charcuterie: L.meats.map((m) => chip(ING[m.id])).join("") + D.menu.charcuterie.items.filter((c) => c.kind !== "cheese").map((c) => chip(ING[c.id])).join(""),
      veggie: L.veggies.map((v) => chip(ING[v.id])).join(""),
    };
    $(".lab-panes", tray).innerHTML = TABS.map((t, i) => `<div class="lab-pane${t.id === "dough" ? " is-dough" : ""}" role="tabpanel" data-pane="${t.id}" ${i === 0 ? "" : "hidden"}>${panes[t.id]}</div>`).join("");
    requestAnimationFrame(() => moveInd($(".lab-tab.on", tray), false));
  }
  function moveInd(btn, anim = true) {
    const ind = $(".lab-tab-ind", tray); if (!btn || !ind) return;
    const p = { x: btn.offsetLeft, width: btn.offsetWidth };
    if (anim && !RM) gsap.to(ind, { ...p, duration: 0.25, ease: "power3.out", overwrite: true, onComplete: () => moveInd($(".lab-tab.on", tray), false) }); else gsap.set(ind, p);
    const tabs = $(".lab-tabs", tray);
    if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: btn.offsetLeft - 30, behavior: anim ? "smooth" : "auto" });
  }
  function showTab(id) {
    tray.querySelectorAll(".lab-tab").forEach((b) => { const on = b.dataset.tab === id; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); if (on) moveInd(b); });
    tray.querySelectorAll(".lab-pane").forEach((p) => {
      const on = p.dataset.pane === id; p.hidden = !on;
      if (on && !RM) gsap.fromTo(p.children, { y: 14, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.25, stagger: 0.008, ease: "power2.out", overwrite: true });
    });
    warmTab(id);
  }
  function warmTab(id) {
    if (SAVE || !primed) return;
    warm([...tray.querySelectorAll(`.lab-pane[data-pane="${id}"] .ing[data-id]`)].map((b) => ING[b.dataset.id]).filter((g) => g.group !== "sauce" && !g.melt).map((g) => stripSrc(g.id, false)), true);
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
    const cur = tray.querySelector(".lab-tab.on"); // the counters change the tab widths: keep the highlight on its tab
    if (cur && !gsap.isTweening(tray.querySelector(".lab-tab-ind"))) moveInd(cur, false);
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
    prime();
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
    const lab = $("#lab");
    if (window.PP) PP.leave();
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
    drag = { btn, ghost, sx: x, sy: y, id: btn.dataset.id, dough: btn.dataset.dough, lastX: x, home: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } };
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
    const tap = Math.hypot(x - d.sx, y - d.sy) < 24;
    if (tap && x > -900) { // held, not dragged
      d.ghost.remove();
      if (d.dough) pickDough(d.dough); else pick(d.id, d.home);
    } else if (overStage(x, y)) {
      gsap.to(d.ghost, { scale: 0.3, opacity: 0, rotation: 0, duration: 0.3, ease: "power2.in", onComplete: () => d.ghost.remove() });
      if (d.dough) pickDough(d.dough); else pick(d.id, { x, y, drop: true });
    } else {
      gsap.to(d.ghost, { x: d.home.x, y: d.home.y, scale: 0.4, opacity: 0, rotation: 0, duration: 0.45, ease: "back.in(1.4)", onComplete: () => d.ghost.remove() });
    }
  }
  /* a chip was chosen by the user (tap or drop) */
  function pickDough(type) {
    setDough(type); warmBaked();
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
      if (btn.dataset.dough) load(`${A}${state.baked ? "bake" : "raw"}-${btn.dataset.dough}.webp`);
    if (btn.dataset.id) { const g = ING[btn.dataset.id]; load(g.group === "sauce" ? `${A}sauce-${state.baked ? "baked" : "raw"}-${g.id}.webp` : g.melt ? `${A}cheese-${state.baked ? "baked" : "raw"}-${g.melt}.webp` : stripSrc(g.id)); }
    pend = { btn, x: e.clientX, y: e.clientY, type: e.pointerType, t: performance.now(), started: false, id: e.pointerId };
      if (e.pointerType !== "mouse") {
        pend.timer = setTimeout(() => { if (pend && !pend.started) { pend.started = true; startDrag(btn, pend.x, pend.y); } }, 260);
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
      if (p.started) { endDrag(e.clientX ?? p.x, e.clientY ?? p.y); p.btn._skipClick = true; setTimeout(() => (p.btn._skipClick = false), 350); }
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
  view.addEventListener("pointerdown", () => warmBaked());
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

  /* the lab wakes up when it gets close, with plain dough only: the pizza is built from nothing */
  const wake = () => { if (!primed) loadPreset(null, false); };
  new IntersectionObserver((ents, io) => { if (ents[0].isIntersecting) { io.disconnect(); wake(); } }, { rootMargin: "700px 0px" }).observe(stage);
  syncUI();

  /* "Build your own": plain dough. A pizza the visitor is already changing, or editing from the cart, stays. */
  function blank() {
    const pr = state.preset && L.presets[state.preset];
    if (!primed || !pr || state.editing) return;
    const same = state.sauce === pr.sauce && state.items.length === pr.items.length && pr.items.every((id) => state.items.includes(id))
      && !Object.values(state.amt).some((a) => a !== "regular") && !Object.values(state.reg).some((x) => x !== "whole") && state.dough === "traditional";
    if (same) { loadPreset(null); showTab("dough"); }
  }

  window.LAB = {
    blank,
    loadPreset: (id, size) => { if (size) state.size = size; loadPreset(id); },
    editCart, getConfig: snapshot,
    state, addItem: (id, from, o) => { wake(); addItem(id, from, o); }, removeItem, setDough, setBaked, setAmt, setReg, setCheeseTop, setActive,
  };
})();
