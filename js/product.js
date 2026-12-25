/* Product page: tap any item in the menu and it opens full screen with a big picture, what is on it,
   its sizes, choices or weight, and Add to cart. Each page has its own address (#item/<category>/<id>),
   so the phone's Back button closes it and a link can be shared. Needs data.js and cart.js. */
(function () {
  const D = window.BARON, L = D.lab, W = D.weight, money = D.money;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const small = (n) => `assets/img/${n}.webp`;
  const large = (n) => (n.startsWith("..") ? null : `assets/img/l/${n}.webp`);

  /* ingredient names and icons, for "On it" */
  const ING = {};
  L.sauces.forEach((s) => (ING[s.id] = { name: `${s.name} sauce`, icon: `sauce-${s.id}` }));
  [...L.cheeses, ...L.meats, ...L.veggies, ...D.menu.charcuterie.items].forEach((i) => (ING[i.id] = { name: i.name, icon: i.id }));

  const page = document.createElement("div");
  page.className = "pp"; page.hidden = true;
  page.setAttribute("role", "dialog"); page.setAttribute("aria-modal", "true"); page.setAttribute("aria-labelledby", "pp-title");
  page.innerHTML = `<div class="pp-bar"><button type="button" class="pp-back" data-pp-close><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Menu</button>
    <button type="button" class="nav-cart" data-open-cart aria-label="Open your order">${$(".nav-cart svg").outerHTML}<b data-cart-count></b></button></div><div class="pp-in"></div>`;
  document.body.appendChild(page);
  const box = $(".pp-in", page), behind = ["#nav", "#main", ".foot", ".cart-fab"].map((s) => $(s));

  let cur = null;      // { cat, it, size | opt | grams, qty }
  let inside = false;  // opened from the menu, so closing is one step back
  let flyFrom = null, focusBack = null;

  /* ---------- price ---------- */
  const unit = () => {
    const { cat, it } = cur;
    if (cat === "pizza") return Math.max(1, it.price + L.sizes.find((s) => s.id === cur.size).add);
    if (cat === "charcuterie") return it.kg ? (it.kg * cur.grams) / 1000 : null;
    const o = D.opts(it);
    return o ? o[cur.opt].price : it.price;
  };

  /* ---------- parts ---------- */
  const oz = (g) => { const n = g / W.min; return `${n === 1 ? "" : n.toString().replace(".5", "½").replace(/^0/, "") + " "}<bdi lang="ar">وقية</bdi>`; };
  function onIt(it) {
    const p = L.presets[it.id]; if (!p) return "";
    return `<h3 class="pp-h">On it</h3><ul class="pp-ing">${[p.sauce, ...p.items].map((id) => `<li><img src="assets/lab/chip/s/${ING[id].icon}.webp" alt="" width="54" height="54" decoding="async"><span>${ING[id].name}</span></li>`).join("")}</ul>`;
  }
  function choices({ cat, it }) {
    if (cat === "pizza") return `<h3 class="pp-h">Size</h3><div class="pp-sizes" role="group" aria-label="Size">${L.sizes.map((s) => `<button type="button" data-pp-size="${s.id}"><b>${s.name}</b><span>${s.cm}</span><span>${s.people}</span><em>${money(Math.max(1, it.price + s.add))}</em></button>`).join("")}</div>`;
    if (cat === "charcuterie") return `<h3 class="pp-h">Weight</h3>
      <div class="pp-w"><p class="pp-w-now"><b></b><span></span></p>
        <input type="range" class="pp-range" min="${W.min}" max="${W.max}" step="${W.step}" aria-label="Weight in grams">
        <div class="pp-w-ends"><span>${D.grams(W.min)}</span><span>${D.grams(W.max)}</span></div>
        <div class="pp-w-quick" role="group" aria-label="Quick weights">${[200, 400, 500, 1000, 2000].map((g) => `<button type="button" data-pp-g="${g}">${g % 1000 && g !== 500 ? `<span>${oz(g)}</span><small>${g} g</small>` : g === 500 ? "½ kg" : D.grams(g)}</button>`).join("")}</div></div>`;
    const o = D.opts(it);
    return o ? `<h3 class="pp-h">${it.l ? "Size" : "Choose"}</h3><div class="pp-opts" role="group" aria-label="Choices">${o.map((x, i) => `<button type="button" data-pp-opt="${i}"><span>${x.name}</span><em>${money(x.price)}</em></button>`).join("")}</div>` : "";
  }
  function more({ cat, it }) {
    const all = D.menu[cat].items.filter((x) => !it.g || x.g === it.g), i = all.indexOf(it);
    const next = Array.from({ length: Math.min(8, all.length - 1) }, (_, k) => all[(i + 1 + k) % all.length]);
    const title = it.g ? D.menu.drinks.groups.find((g) => g.id === it.g).name : D.menu[cat].title;
    return `<section class="pp-more"><h3 class="pp-h">More from ${title}</h3><div class="pp-row">${next.map((x) => `<a class="pp-mini${cat === "charcuterie" ? " plate" : ""}" href="#item/${cat}/${x.id}"><span><img src="${small(x.img)}" alt="" loading="lazy" decoding="async"></span>${x.name}</a>`).join("")}</div></section>`;
  }

  function render() {
    const { cat, it } = cur;
    const ground = it.g === "frappe" ? "choc" : it.g === "iced" ? "kraft" : "sand";
    box.innerHTML = `<div class="pp-grid">
        <div class="pp-art on-${ground}${cat === "charcuterie" ? " plate" : ""}"><img class="pp-img" src="${small(it.img)}" alt="${it.name}"></div>
        <div class="pp-info">
          <p class="eyebrow">${D.menu[cat].title}</p>
          <h2 id="pp-title">${it.name}</h2>
          ${it.desc ? `<p class="pp-desc">${it.desc}</p>` : ""}
          ${choices(cur)}
          ${cat === "pizza" ? onIt(it) : ""}
          ${cat === "charcuterie" && !it.kg ? `<p class="pp-note">Sold by weight. The branch confirms the price with you on WhatsApp.</p>` : ""}
          <div class="pp-buy">
            ${cat === "charcuterie" ? "" : `<div class="qty" role="group" aria-label="How many"><button type="button" data-pp-q="-1" aria-label="One less">−</button><span>1</span><button type="button" data-pp-q="1" aria-label="One more">+</button></div>`}
            <button type="button" class="btn pp-add"></button>
          </div>
          ${cat === "pizza" ? `<button type="button" class="btn btn-ghost pp-custom">Customize it in the Pizza Lab <span class="arr">→</span></button>` : ""}
        </div>
      </div>${more(cur)}`;
    if (window.hscroll) hscroll($(".pp-row", box), { wheel: false, pick: false });
    sharpen(it.img);
    update();
  }
  /* the card's picture shows at once; the large one replaces it when it has arrived */
  function sharpen(name) {
    const src = large(name), img = $(".pp-img", box);
    img.src = small(name);
    if (!src) return;
    const big = new Image();
    big.onload = () => { if (img.isConnected && img.getAttribute("src") === small(name)) img.src = src; };
    big.src = src;
  }
  function update() {
    const { cat, it } = cur, u = unit(), img = $(".pp-img", box);
    let scale = 1;
    if (cat === "pizza") {
      scale = L.sizes.find((s) => s.id === cur.size).scale;
      box.querySelectorAll("[data-pp-size]").forEach((b) => { const on = b.dataset.ppSize === cur.size; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    } else if (cat === "charcuterie") {
      const f = (cur.grams - W.min) / (W.max - W.min);
      scale = 0.86 + 0.24 * f;
      $(".pp-w-now b", box).textContent = D.grams(cur.grams);
      $(".pp-w-now span", box).innerHTML = oz(cur.grams);
      const r = $(".pp-range", box); r.value = cur.grams; r.style.setProperty("--f", f * 100 + "%"); r.setAttribute("aria-valuetext", D.grams(cur.grams));
      box.querySelectorAll("[data-pp-g]").forEach((b) => { const on = +b.dataset.ppG === cur.grams; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    } else box.querySelectorAll("[data-pp-opt]").forEach((b) => { const on = +b.dataset.ppOpt === cur.opt; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    if (it.l) scale = cur.opt ? 1 : 0.9;
    img.style.setProperty("--k", scale);
    const q = $(".pp-buy .qty span", box); if (q) q.textContent = cur.qty;
    const add = $(".pp-add", box); clearTimeout(add._t);
    add.textContent = cat === "charcuterie" ? `Add ${D.grams(cur.grams)} to cart${u ? ` · ${money(u)}` : ""}` : `Add to cart · ${money(u * cur.qty)}`;
  }
  function addNow() {
    const { cat, it } = cur;
    if (cat === "pizza") CART.addMenu(it.id, cur.size, cur.qty);
    else if (cat === "charcuterie") CART.addWeight(it.id, cur.grams);
    else CART.addItem(cat, it.id, cur.opt, cur.qty);
    cur.qty = 1; update();
    const add = $(".pp-add", box);
    add.textContent = "Added to your cart ✓"; add._t = setTimeout(update, 1500);
    const cart = $(".pp-bar .nav-cart", page); cart.classList.remove("pop"); void cart.offsetWidth; cart.classList.add("pop");
  }

  /* ---------- open / close ---------- */
  function open(cat, it) {
    const was = !page.hidden;
    cur = { cat, it, size: "m", opt: 0, grams: W.min, qty: 1 };
    if (!was) focusBack = document.activeElement;
    page.hidden = false; page.scrollTop = 0;
    document.documentElement.classList.add("pp-open");
    behind.forEach((el) => el && (el.inert = true));
    render();
    $(".pp-back", page).focus({ preventScroll: true });
    if (!RM && window.gsap) {
      const img = $(".pp-img", box), a = flyFrom, b = img.getBoundingClientRect();
      gsap.fromTo(page, { opacity: was ? 1 : 0 }, { opacity: 1, duration: 0.2, clearProps: "opacity" });
      gsap.from($(".pp-art", box), a && a.width && b.width
        ? { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), scale: Math.min(1, a.width / b.width), duration: 0.45, ease: "power3.out", clearProps: "transform" }
        : { y: 24, opacity: 0, duration: 0.35, ease: "power2.out", clearProps: "transform,opacity" });
      gsap.from($(".pp-info", box).children, { y: 16, opacity: 0, duration: 0.35, stagger: 0.03, delay: 0.08, ease: "power2.out", clearProps: "transform,opacity" });
    }
    flyFrom = null;
  }
  function hide() {
    if (page.hidden) return;
    page.hidden = true; inside = false; cur = null;
    document.documentElement.classList.remove("pp-open");
    behind.forEach((el) => el && (el.inert = false));
    if (focusBack && focusBack.isConnected) focusBack.focus({ preventScroll: true });
  }
  const clean = () => history.replaceState(null, "", location.pathname + location.search);
  function route() {
    const m = location.hash.match(/^#item\/([\w-]+)\/([\w-]+)$/), it = m && D.find(m[1], m[2]);
    if (it) open(m[1], it); else hide();
  }
  function close() { if (inside) history.back(); else { clean(); hide(); } }
  function leave() { if (!page.hidden) { clean(); hide(); } }

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#item/"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const pic = a.closest(".card, .drink, .pp-mini"), im = pic && pic.querySelector("img");
    flyFrom = im ? im.getBoundingClientRect() : null;
    if (page.hidden) { inside = true; return; } // the browser follows the link; route() opens the page
    e.preventDefault(); history.replaceState(null, "", a.getAttribute("href")); route(); // from one item to the next: Back still returns to the menu
  });
  window.addEventListener("hashchange", route);
  page.addEventListener("click", (e) => {
    if (e.target.closest("[data-pp-close]")) return close();
    const t = (s) => e.target.closest(s); let b;
    if ((b = t("[data-pp-size]"))) cur.size = b.dataset.ppSize;
    else if ((b = t("[data-pp-opt]"))) { cur.opt = +b.dataset.ppOpt; const im = cur.it.opts && cur.it.opts[cur.opt].img; if (im) sharpen(im); }
    else if ((b = t("[data-pp-g]"))) cur.grams = +b.dataset.ppG;
    else if ((b = t("[data-pp-q]"))) cur.qty = Math.max(1, Math.min(50, cur.qty + +b.dataset.ppQ));
    else if (t(".pp-add")) return addNow();
    else if (t(".pp-custom")) { const { it, size } = cur; leave(); LAB.loadPreset(it.id, size); $("#lab").scrollIntoView({ behavior: RM ? "auto" : "smooth" }); return; }
    else return;
    update();
  });
  page.addEventListener("input", (e) => { if (e.target.matches(".pp-range")) { cur.grams = +e.target.value; update(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !page.hidden && !e.defaultPrevented) close(); });

  window.PP = { leave, close };
  route(); // a shared link opens straight on its item
})();
