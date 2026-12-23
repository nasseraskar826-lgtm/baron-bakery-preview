/* Baron Kitchen — page: menu and motion. */
(function () {
  const D = window.BARON;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");

  const goTo = (el) => el.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });

  /* ---------- nav ---------- */
  const nav = $("#nav");
  let lastY = 0;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 30);
    nav.classList.toggle("hide", y > lastY && y > 400 && !document.body.classList.contains("is-dragging"));
    lastY = y;
  }, { passive: true });

  /* on phones the pizza sticks to the top while you build it: keep the bar out of its way */
  new IntersectionObserver((e) => document.body.classList.toggle("in-lab", e[0].isIntersecting), { rootMargin: "0px 0px -80% 0px" }).observe($(".lab-grid"));

  /* ---------- menu ---------- */
  const cats = Object.entries(D.menu);
  const tabs = $("#menu-tabs"), body = $("#menu-body");
  tabs.innerHTML = cats.map(([k, c], i) => `<button type="button" role="tab" class="tab${i ? "" : " on"}" data-cat="${k}" aria-selected="${!i}">${c.title}</button>`).join("") + `<span class="tab-ind" aria-hidden="true"></span>`;

  const img = (name, cls = "") => name ? `<img class="${cls}" src="assets/img/${name}.webp" alt="" loading="lazy" decoding="async" onerror="this.closest('.card')?.classList.add('noimg');this.remove()">` : "";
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
    const ind = $(".tab-ind", tabs), p = { x: btn.offsetLeft, width: btn.offsetWidth };
    if (anim && !RM) gsap.to(ind, { ...p, duration: 0.3, ease: "power3.out" }); else gsap.set(ind, p);
  }
  function animateCards(panel) {
    if (RM) return;
    gsap.fromTo(panel, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out", clearProps: "transform,opacity" });
  }
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest(".tab"); if (!b) return;
    $$(".tab", tabs).forEach((t) => { t.classList.toggle("on", t === b); t.setAttribute("aria-selected", t === b); });
    moveInd(b);
    $$(".cat", body).forEach((p) => { const on = p.dataset.cat === b.dataset.cat; p.hidden = !on; if (on) animateCards(p); });
  });
  if (window.hscroll) hscroll(tabs);
  requestAnimationFrame(() => moveInd($(".tab.on", tabs), false));
  window.addEventListener("resize", () => moveInd($(".tab.on", tabs), false));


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
    if (c) window.LAB.loadPreset(c.dataset.custom, cardSize(c.closest(".card")));
    if (a) window.LAB.addItem(a.dataset.add, null);
    goTo($("#lab"));
  });

  /* ---------- oven strip: swipe, drag or use the arrows ---------- */
  if (window.hscroll) hscroll($(".oven-track"), { wheel: false });

  /* ---------- motion is plain CSS: this only starts it on screen and stops it off screen ---------- */
  const seen = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".sec-head, .soon").forEach((el) => { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("rv"); seen.observe(el); } });
  const live = new IntersectionObserver((ents) => ents.forEach((e) => e.target.classList.toggle("off", !e.isIntersecting)));
  $$(".hero, .marquee, .soon").forEach((el) => live.observe(el));
})();
