/* Baron Bakery — page: menu and motion. */
(function () {
  const D = window.BARON, L = D.lab, W = D.weight, money = D.money;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const goTo = (el) => el.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });

  /* ---------- nav ---------- */
  const nav = $("#nav");
  let lastY = 0, jumping = 0; // jumping: the page is moving to a category by itself
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 30);
    const hide = !!jumping || (y > lastY && y > 400 && !document.body.classList.contains("is-dragging"));
    nav.classList.toggle("hide", hide);
    document.body.classList.toggle("nav-on", !hide); // the menu tabs stick below the bar while it shows
    lastY = y;
  }, { passive: true });

  /* on phones the pizza sticks to the top while you build it: keep the bar out of its way */
  new IntersectionObserver((e) => document.body.classList.toggle("in-lab", e[0].isIntersecting), { rootMargin: "0px 0px -80% 0px" }).observe($(".lab-grid"));

  /* ---------- menu: every category one after the other, so scrolling goes on to the next one ---------- */
  const cats = Object.entries(D.menu);
  const tabs = $("#menu-tabs"), body = $("#menu-body");
  tabs.innerHTML = cats.map(([k, c], i) => `<button type="button" class="tab${i ? "" : " on"}" data-cat="${k}"${i ? "" : ' aria-current="true"'}>${c.title}</button>`).join("") +
    `<a class="tab tab-lab" href="#lab">Build your own</a><span class="tab-ind" aria-hidden="true"></span>`;

  const img = (name) => `<img src="assets/img/${name}.webp" alt="" loading="lazy" decoding="async">`;
  const link = (cat, it) => `<a class="card-link" href="#item/${cat}/${it.id}">${it.name}</a>`; // covers the whole card
  const add = `<button type="button" class="chip chip-add" data-cart>Add <span>+</span></button>`;
  const pick = (list, on) => `<div class="card-size" role="group" aria-label="Size">${list.map((z) => `<button type="button" data-pick="${z.key}" data-price="${z.price}" aria-label="${z.name}" aria-pressed="${z.key === on}"${z.key === on ? ' class="on"' : ""}>${z.short}</button>`).join("")}</div>`;

  function cardHTML(cat, it) {
    let foot, size = "";
    if (cat === "pizza") {
      size = pick(L.sizes.map((s) => ({ key: s.id, name: `${s.name}, ${s.cm}, ${s.people}`, short: s.id.toUpperCase(), price: Math.max(1, it.price + s.add) })), "m");
      foot = `<span class="price">${money(it.price)}</span>${add}`;
    } else if (cat === "charcuterie") {
      size = `<div class="qty card-w" role="group" aria-label="Weight"><button type="button" data-w="-1" aria-label="100 grams less">−</button><span data-g="${W.min}">${D.grams(W.min)}</span><button type="button" data-w="1" aria-label="100 grams more">+</button></div>`;
      foot = `${it.kg ? `<span class="price">${money((it.kg * W.min) / 1000)}</span>` : ""}${add}`;
    } else if (it.opts) {
      foot = `<span class="price"><small>from</small> ${money(Math.min(...it.opts.map((o) => o.price)))}</span><a class="chip" href="#item/${cat}/${it.id}" aria-label="Choose your ${it.name}">Choose</a>`;
    } else {
      const o = D.opts(it);
      if (o) size = pick(o.map((x, i) => ({ key: i, name: x.name, short: x.name, price: x.price })), 0);
      foot = `<span class="price">${money(it.price)}</span>${add}`;
    }
    return `<article class="card" data-cat="${cat}" data-id="${it.id}">
        <div class="card-img">${img(it.img)}</div>
        <div class="card-body">
          <h4>${link(cat, it)}</h4>
          ${it.desc && cat !== "drinks" ? `<p>${it.desc}</p>` : ""}
          ${it.kg ? `<p>${money(it.kg)} per kilo</p>` : ""}
          ${size}
          <div class="card-foot">${foot}</div>
          ${cat === "pizza" ? `<button type="button" class="card-custom" data-custom>Customize it <span>→</span></button>` : ""}
        </div>
      </article>`;
  }
  const own = `<a class="card card-own" href="#lab"><div class="card-img"><img src="assets/lab/raw-traditional.webp" alt="" loading="lazy" decoding="async"></div>
      <div class="card-body"><h4>Build your own</h4><p>Start from plain dough and add what you like.</p><div class="card-foot"><span class="price"><small>from</small> ${money(L.blankPrice + L.sizes[0].add)}</span><span class="chip">Start <span>→</span></span></div></div></a>`;

  function catHTML(key, c) {
    const cards = (list) => list.map((it) => cardHTML(key, it)).join("");
    const inner = c.groups
      ? c.groups.map((g) => `<div class="dr-panel dr-${g.id}"><h4 class="dr-title">${g.name}</h4><div class="cards ${key}">${cards(c.items.filter((i) => i.g === g.id))}</div></div>`).join("")
      : `<div class="cards ${key}">${key === "pizza" ? own : ""}${cards(c.items)}</div>`;
    return `<section class="cat" data-cat="${key}" aria-labelledby="cat-${key}"><header class="cat-head"><h3 id="cat-${key}">${c.title}</h3><p>${c.intro}</p></header>${inner}</section>`;
  }
  body.innerHTML = cats.map(([k, c]) => catHTML(k, c)).join("");
  const sections = $$(".cat", body);

  /* ---------- tabs follow the scroll, and a tap jumps to the category ---------- */
  function moveInd(btn, anim = true) {
    const ind = $(".tab-ind", tabs), p = { x: btn.offsetLeft, width: btn.offsetWidth };
    if (anim && !RM) gsap.to(ind, { ...p, duration: 0.3, ease: "power3.out", overwrite: true }); else gsap.set(ind, p);
  }
  function setTab(key) {
    const b = $(`.tab[data-cat="${key}"]`, tabs); if (!b || b.classList.contains("on")) return;
    $$(".tab[data-cat]", tabs).forEach((t) => { t.classList.toggle("on", t === b); if (t === b) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); });
    moveInd(b);
    if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: b.offsetLeft - (tabs.clientWidth - b.offsetWidth) / 2, behavior: RM ? "auto" : "smooth" });
  }
  const spy = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting && !jumping) setTab(e.target.dataset.cat); }), { rootMargin: "-30% 0px -69% 0px" });
  sections.forEach((s) => spy.observe(s));

  function jump(key) {
    const s = sections.find((x) => x.dataset.cat === key);
    setTab(key);
    clearTimeout(jumping); jumping = setTimeout(() => (jumping = 0), 700);
    // far away: go there at once, so the phone does not download every picture on the way
    const near = Math.abs(s.getBoundingClientRect().top) < innerHeight * 1.2;
    s.scrollIntoView({ behavior: near && !RM ? "smooth" : "instant", block: "start" });
    if (!near && !RM) gsap.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out", clearProps: "opacity" });
  }
  tabs.addEventListener("click", (e) => { const b = e.target.closest(".tab[data-cat]"); if (b) jump(b.dataset.cat); });
  if (window.hscroll) hscroll(tabs, { wheel: false, pick: false });
  requestAnimationFrame(() => moveInd($(".tab.on", tabs), false));
  window.addEventListener("resize", () => moveInd($(".tab.on", tabs), false));

  /* ---------- buttons on the cards ---------- */
  const picked = (card) => ($(".card-size .on", card) || { dataset: {} }).dataset.pick;
  body.addEventListener("click", (e) => {
    const card = e.target.closest(".card[data-id]"); if (!card) return;
    const { cat, id } = card.dataset;
    const p = e.target.closest("[data-pick]");
    if (p) {
      $$("[data-pick]", card).forEach((b) => { b.classList.toggle("on", b === p); b.setAttribute("aria-pressed", b === p); });
      $(".price", card).textContent = money(+p.dataset.price);
      return;
    }
    const w = e.target.closest("[data-w]");
    if (w) {
      const s = $("[data-g]", card), it = D.find(cat, id), g = Math.max(W.min, Math.min(W.max, +s.dataset.g + W.step * +w.dataset.w));
      s.dataset.g = g; s.textContent = D.grams(g);
      if (it.kg) $(".price", card).textContent = money((it.kg * g) / 1000);
      return;
    }
    const k = e.target.closest("[data-cart]");
    if (k) {
      if (cat === "pizza") CART.addMenu(id, picked(card) || "m");
      else if (cat === "charcuterie") CART.addWeight(id, +$("[data-g]", card).dataset.g);
      else CART.addItem(cat, id, +(picked(card) || 0));
      k.classList.remove("added"); void k.offsetWidth; k.classList.add("added");
      k.innerHTML = `Added <span>✓</span>`; clearTimeout(k._t); k._t = setTimeout(() => { k.classList.remove("added"); k.innerHTML = `Add <span>+</span>`; }, 1400);
      return;
    }
    if (e.target.closest("[data-custom]")) { LAB.loadPreset(id, picked(card) || "m"); goTo($("#lab")); }
  });
  /* "Build your own" opens on plain dough, never on a ready pizza left there from before */
  document.addEventListener("click", (e) => { if (e.target.closest('a[href="#lab"]') && window.LAB) LAB.blank(); });

  /* ---------- oven strip: swipe, drag or use the arrows ---------- */
  if (window.hscroll) hscroll($(".oven-track"), { wheel: false });

  /* ---------- motion is plain CSS: this only starts it on screen and stops it off screen ---------- */
  const seen = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".sec-head, .soon").forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("rv"); seen.observe(el); } });
  const live = new IntersectionObserver((ents) => ents.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting)));
  $$(".hero, .marquee, .soon").forEach((el) => live.observe(el));
})();
