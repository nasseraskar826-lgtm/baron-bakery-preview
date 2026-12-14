/* Baron Bakery — page: menu, branches, motion. */
(function () {
  const D = window.BARON;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!RM && window.Lenis) {
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const t = $(id);
    if (!t) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(t, { offset: -70, duration: 1.2 }); else t.scrollIntoView({ behavior: RM ? "auto" : "smooth" });
  });

  /* ---------- nav ---------- */
  const nav = $("#nav");
  let lastY = 0;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 30);
    nav.classList.toggle("hide", y > lastY && y > 400 && !document.body.classList.contains("is-dragging"));
    lastY = y;
  }, { passive: true });

  /* ---------- menu ---------- */
  const cats = Object.entries(D.menu);
  const tabs = $("#menu-tabs"), body = $("#menu-body");
  tabs.innerHTML = cats.map(([k, c], i) => `<button type="button" role="tab" class="tab${i ? "" : " on"}" data-cat="${k}" aria-selected="${!i}">${c.title}</button>`).join("") + `<span class="tab-ind" aria-hidden="true"></span>`;

  const img = (name, cls = "") => name ? `<img class="${cls}" src="assets/img/${name}.webp${name.includes("/chip/") ? "?v=3" : ""}" alt="" loading="lazy" onerror="this.closest('.card')?.classList.add('noimg');this.remove()">` : "";
  function catHTML(key, c) {
    const withImg = c.items.filter((i) => i.img), plain = c.items.filter((i) => !i.img);
    let h = `<p class="cat-intro">${c.intro}</p>`;
    if (key === "drinks") {
      h += `<div class="drinks"><div class="drinks-head"><span></span><span>R</span><span>L</span></div>${c.items.map((d) => `<div class="drink"><span>${d.name}</span><b>${money(d.price)}</b><b>${d.l ? money(d.l) : "—"}</b></div>`).join("")}</div>`;
      return h;
    }
    if (withImg.length) {
      h += `<div class="cards ${key}">` + withImg.map((it) => `
        <article class="card">
          <div class="card-img">${img(it.img)}</div>
          <div class="card-body">
            <h3>${it.name}</h3>
            ${it.desc ? `<p>${it.desc}</p>` : ""}
            ${key === "pizza" ? `
            <div class="card-size" role="group" aria-label="Size">${D.lab.sizes.map((z) => `<button type="button" data-sz="${z.id}"${z.id === "m" ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"'}>${z.id.toUpperCase()}</button>`).join("")}</div>
            <div class="card-foot"><span class="price" data-base="${it.price}">${money(it.price)}</span>
              <button type="button" class="chip chip-add" data-cart="${it.id}">Add <span>+</span></button></div>
            <button type="button" class="card-custom" data-custom="${it.id}">Customize it <span>→</span></button>` : `
            <div class="card-foot"><span class="price">${it.from ? "from " : ""}${money(it.price)}</span>
            ${key === "charcuterie" ? `<button type="button" class="chip" data-add="${it.id}">Add to pizza <span>+</span></button>` : ""}</div>`}
          </div>
        </article>`).join("") + `</div>`;
    }
    if (plain.length) h += `<ul class="rows">${plain.map((it) => `<li><span class="r-name">${it.name}${it.desc ? `<small>${it.desc}</small>` : ""}</span><span class="r-dots"></span><span class="price">${it.from ? "from " : ""}${money(it.price)}</span></li>`).join("")}</ul>`;
    return h;
  }
  body.innerHTML = cats.map(([k, c], i) => `<div class="cat" role="tabpanel" data-cat="${k}" ${i ? "hidden" : ""}>${catHTML(k, c)}</div>`).join("");

  function moveInd(btn, anim = true) {
    const ind = $(".tab-ind", tabs);
    const p = { x: btn.offsetLeft, width: btn.offsetWidth };
    if (anim && !RM) gsap.to(ind, { ...p, duration: 0.55, ease: "elastic.out(1, .75)" }); else gsap.set(ind, p);
  }
  function animateCards(panel) {
    if (RM) return;
    const cards = $$(".card", panel), rows = $$(".rows li, .drink", panel);
    gsap.fromTo(cards, { y: 60, rotation: (i) => (i % 2 ? 6 : -6), opacity: 0, scale: 0.92 },
      { y: 0, rotation: 0, opacity: 1, scale: 1, duration: 0.8, stagger: 0.05, ease: "back.out(1.5)" });
    gsap.fromTo($$(".card-img img", panel), { rotation: -40, scale: 0.7 }, { rotation: 0, scale: 1, duration: 1.1, stagger: 0.05, ease: "power3.out" });
    gsap.fromTo(rows, { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, stagger: 0.02, ease: "power2.out" });
  }
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest(".tab"); if (!b) return;
    $$(".tab", tabs).forEach((t) => { t.classList.toggle("on", t === b); t.setAttribute("aria-selected", t === b); });
    moveInd(b);
    $$(".cat", body).forEach((p) => { const on = p.dataset.cat === b.dataset.cat; p.hidden = !on; if (on) animateCards(p); });
    ScrollTrigger.refresh();
  });
  if (window.hscroll) hscroll(tabs);
  requestAnimationFrame(() => moveInd($(".tab.on", tabs), false));
  window.addEventListener("resize", () => moveInd($(".tab.on", tabs), false));
  if (!RM) ScrollTrigger.create({ trigger: body, start: "top 80%", once: true, onEnter: () => animateCards($(".cat:not([hidden])", body)) });

  /* customize / add buttons jump to the lab */
  const cardSize = (card) => (card.querySelector(".card-size .on") || {}).dataset?.sz || "m";
  body.addEventListener("click", (e) => {
    const z = e.target.closest("[data-sz]");
    if (z) {
      const card = z.closest(".card");
      card.querySelectorAll("[data-sz]").forEach((b) => { b.classList.toggle("on", b === z); b.setAttribute("aria-pressed", b === z); });
      const pr = card.querySelector(".price"), sz = D.lab.sizes.find((x) => x.id === z.dataset.sz);
      pr.textContent = money(Math.max(1, +pr.dataset.base + sz.add));
      return;
    }
    const k = e.target.closest("[data-cart]");
    if (k) {
      window.CART && CART.addMenu(k.dataset.cart, cardSize(k.closest(".card")));
      k.classList.remove("added"); void k.offsetWidth; k.classList.add("added");
      k.innerHTML = `Added <span>✓</span>`; clearTimeout(k._t); k._t = setTimeout(() => (k.innerHTML = `Add <span>+</span>`), 1400);
      return;
    }
    const c = e.target.closest("[data-custom]"), a = e.target.closest("[data-add]");
    if (!c && !a) return;
    const lab = $("#lab");
    const go = () => {
      if (c) window.LAB.loadPreset(c.dataset.custom, cardSize(c.closest(".card")));
      if (a) setTimeout(() => window.LAB.addItem(a.dataset.add, null), 200);
    };
    if (lenis) lenis.scrollTo(lab, { offset: -60, duration: 1.1, onComplete: go }); else { lab.scrollIntoView(); go(); }
  });

  /* ---------- branches ---------- */
  $("#br-grid").innerHTML = D.branches.map((b, i) => `
    <article class="br${b.soon ? " soon" : ""}">
      <span class="br-num">0${i + 1}</span>
      <h3>${b.name}</h3>
      <p>${b.area}</p>
      <p class="br-hours">${b.soon ? '<span class="soon-tag">Coming soon</span>' : b.hours}</p>
      ${b.phones.length ? `<div class="br-links">${b.phones.map((p) => `<a href="tel:+961${p.replace(/\s/g, "")}">${p}</a>`).join("")}</div>` : ""}
      <div class="br-actions">
        ${b.wa ? `<a class="chip" href="https://wa.me/${b.wa}" target="_blank" rel="noopener">WhatsApp <span>→</span></a>` : ""}
        <a class="chip ghost" href="https://www.google.com/maps/dir/?api=1&destination=${b.geo}" target="_blank" rel="noopener">Directions <span>↗</span></a>
      </div>
    </article>`).join("");

  if (RM) return;

  /* ---------- hero motion ---------- */
  const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
  tl.from(".hero .eyebrow", { y: 20, opacity: 0, duration: 0.6 })
    .from(".hero-title .w", { yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.07 }, "-=.3")
    .from(".hero-title .o-img", { scale: 0, rotation: -200, duration: 1.1, stagger: 0.12, ease: "back.out(2)" }, "<.15")
    .from(".hero-sub, .hero-cta", { y: 24, opacity: 0, duration: 0.7, stagger: 0.1 }, "-=.6")
    .from(".hero-plate", { scale: 0.6, rotation: -90, opacity: 0, duration: 1.4, ease: "expo.out" }, 0.2)
    .from(".hero-art .pill", { scale: 0, opacity: 0, duration: 0.7, stagger: 0.12, ease: "back.out(2.6)" }, 0.9);
  gsap.to(".hero-pizza", { rotation: 360, duration: 60, repeat: -1, ease: "none" });
  gsap.to(".o-img img", { rotation: 360, duration: 14, repeat: -1, ease: "none" });
  $$(".hero-art .pill").forEach((p, i) => gsap.to(p, { y: i % 2 ? 10 : -10, duration: 2.4 + i * 0.3, yoyo: true, repeat: -1, ease: "sine.inOut" }));
  /* mouse parallax */
  const art = $(".hero-art");
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    gsap.to(".hero-plate", { x: x * 24, y: y * 18, duration: 1, ease: "power3.out" });
    $$(".pill", art).forEach((p, i) => gsap.to(p, { x: x * (40 + i * 14), duration: 1.2, ease: "power3.out" }));
  });
  gsap.to(".hero-art", { yPercent: 18, scale: 0.92, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  /* ---------- marquee ---------- */
  gsap.to(".marquee-track", { xPercent: -50, duration: 28, repeat: -1, ease: "none" });
  /* story + oven strip */
  gsap.from(".quote, .story-copy > p, .pillars li", { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".story", start: "top 75%" } });
  const ovenT = document.querySelector(".oven-track");
  if (ovenT) gsap.fromTo(ovenT, { x: 0 }, { x: () => -(ovenT.scrollWidth - innerWidth) * 0.6, ease: "none", scrollTrigger: { trigger: ".oven", start: "top bottom", end: "bottom top", scrub: 0.6, invalidateOnRefresh: true } });
  gsap.from(".oven figure", { y: 60, opacity: 0, rotation: (i) => (i % 2 ? 4 : -4), duration: 1, stagger: 0.05, ease: "back.out(1.4)", scrollTrigger: { trigger: ".oven", start: "top 85%" } });

  /* ---------- statement: words light up while scrolling ---------- */
  const st = $("#statement");
  st.innerHTML = st.textContent.split(" ").map((w) => `<span class="sw-word">${w}</span>`).join(" ");
  gsap.fromTo(".sw-word", { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".statement", start: "top 75%", end: "bottom 55%", scrub: true } });

  /* ---------- section heads ---------- */
  $$(".sec-head").forEach((h) => gsap.from(h.children, { y: 40, opacity: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: h, start: "top 85%" } }));
  gsap.from(".lab-grid > *", { y: 60, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".lab-grid", start: "top 80%" } });
  gsap.from(".next-art .cr", { y: 120, rotation: (i) => [-30, 20, -10][i], opacity: 0, duration: 1.2, stagger: 0.12, ease: "back.out(1.4)", scrollTrigger: { trigger: ".next", start: "top 75%" } });
  $$(".next-art .cr").forEach((c, i) => gsap.to(c, { y: -14 - i * 4, rotation: "+=4", duration: 2.6 + i * 0.4, yoyo: true, repeat: -1, ease: "sine.inOut" }));
  gsap.from(".br", { y: 50, opacity: 0, rotation: (i) => (i - 1) * 4, duration: 0.9, stagger: 0.1, ease: "back.out(1.6)", scrollTrigger: { trigger: "#br-grid", start: "top 85%" } });
})();
