/* Cart: everything on the menu. Pizzas (from the menu or the Pizza Lab) have a size, other items may have
   a choice (Regular / Large, 3 cheeses…), and charcuterie has a weight from 200 g to 2 kg.
   Saved in localStorage so it survives a reload. Ordered as one WhatsApp message.
   Custom pizzas keep their full recipe so they can be opened again in the lab and edited. */
(function () {
  const D = window.BARON, L = D.lab;
  const KEY = "baron-cart-v1";
  const $ = (s, r = document) => r.querySelector(s);
  const money = D.money, W = D.weight;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SIZE = Object.fromEntries(L.sizes.map((s) => [s.id, s]));
  const pizzas = Object.fromEntries(D.menu.pizza.items.map((p) => [p.id, p]));

  let items = [];
  try { items = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { items = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} };
  const uid = () => Math.random().toString(36).slice(2, 9);

  /* ---------- markup ---------- */
  const fab = document.createElement("button");
  fab.type = "button"; fab.className = "cart-fab"; fab.setAttribute("aria-label", "Open your order");
  fab.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 4H6l2.4 11h10.2l2-8H6.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="19.5" r="1.5" fill="currentColor"/><circle cx="17" cy="19.5" r="1.5" fill="currentColor"/></svg><span class="cart-fab-n">0</span><span class="cart-fab-t"></span>`;
  document.body.appendChild(fab);

  const drawer = document.createElement("div");
  drawer.className = "cart"; drawer.hidden = true;
  drawer.innerHTML = `
    <div class="cart-scrim" data-close></div>
    <aside class="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <header class="cart-head"><div><p class="eyebrow">Your order</p><h2 id="cart-title">Cart</h2></div>
        <button type="button" class="cart-x" data-close aria-label="Close">×</button></header>
      <ul class="cart-list"></ul>
      <div class="cart-empty"><p>Your cart is empty.</p><a class="btn btn-ghost" href="#menu" data-close>See the menu</a></div>
      <footer class="cart-foot">
        <label class="sum-branch">Order from <select class="cart-branch"></select></label>
        <div class="sum-total"><span>Total</span><b class="cart-total">$0</b></div>
        <a class="btn btn-block cart-order" href="#" target="_blank" rel="noopener">Order on WhatsApp</a>
        <p class="sum-note cart-note"></p>
      </footer>
    </aside>`;
  document.body.appendChild(drawer);
  const list = $(".cart-list", drawer), branchSel = $(".cart-branch", drawer);
  branchSel.innerHTML = D.branches.filter((b) => !b.soon).map((b) => `<option value="${b.id}">${b.name}</option>`).join("");
  try { const b = localStorage.getItem(KEY + "-branch"); if (b) branchSel.value = b; } catch (e) {}

  /* ---------- render ---------- */
  const count = () => items.reduce((n, it) => n + it.qty, 0);
  const cost = (it) => (it.type === "weight" ? (it.kg ? (it.kg * it.grams) / 1000 : null) : it.unit * it.qty); // null = the branch weighs it and gives the price
  const total = () => items.reduce((n, it) => n + (cost(it) || 0), 0);
  const unpriced = () => items.some((it) => cost(it) === null);
  const priced = (it) => (cost(it) === null ? "by weight" : money(cost(it)));
  /* the small line under the name, and the words in brackets in the WhatsApp message */
  function sub(it) {
    if (it.type === "weight") return "Cut to your weight";
    const s = SIZE[it.size];
    return s ? `${s.name} · ${s.cm}${it.type === "custom" ? " · custom" : ""}` : it.variant || "";
  }
  function row(it) {
    const w = it.type === "weight";
    return `<li class="ci" data-uid="${it.uid}">
      <img class="ci-img" src="${it.img}" alt="" loading="lazy">
      <div class="ci-body">
        <b class="ci-name">${it.name}</b>
        ${sub(it) ? `<span class="ci-size">${sub(it)}</span>` : ""}
        ${it.details ? `<small class="ci-det">${it.details}</small>` : ""}
        <div class="ci-ctl">
          <div class="qty${w ? " is-w" : ""}"><button type="button" data-q="-1" aria-label="${w ? "100 grams less" : "One less"}">−</button><span>${w ? D.grams(it.grams) : it.qty}</span><button type="button" data-q="1" aria-label="${w ? "100 grams more" : "One more"}">+</button></div>
          ${it.type === "custom" ? `<button type="button" class="ci-edit" data-edit>Edit</button>` : ""}
          <button type="button" class="ci-rm" data-rm aria-label="Remove ${it.name}">Remove</button>
        </div>
      </div>
      <b class="ci-price${cost(it) === null ? " soft" : ""}">${priced(it)}</b>
    </li>`;
  }
  function render() {
    list.innerHTML = items.map(row).join("");
    drawer.classList.toggle("is-empty", !items.length);
    const later = unpriced();
    $(".cart-total", drawer).textContent = money(total());
    $(".cart-note", drawer).textContent = later ? "Plus the items sold by weight: the branch confirms their price." : "Final price confirmed by the branch.";
    const n = count();
    $(".cart-fab-n", fab).textContent = n;
    $(".cart-fab-t", fab).textContent = total() ? money(total()) : "Order";
    fab.classList.toggle("show", n > 0);
    document.querySelectorAll("[data-cart-count]").forEach((el) => (el.textContent = n || ""));
    // whatsapp message
    const br = D.branches.find((b) => b.id === branchSel.value) || D.branches[0];
    const lines = [`Hi Baron Bakery! I'd like to order from ${br.name}:`, ""];
    items.forEach((it, i) => {
      const v = SIZE[it.size] ? SIZE[it.size].name : it.variant;
      lines.push(it.type === "weight" ? `${i + 1}. ${D.grams(it.grams)} ${it.name} — ${cost(it) === null ? "price by weight" : priced(it)}`
        : `${i + 1}. ${it.qty} × ${it.name}${v ? ` (${v})` : ""} — ${priced(it)}`);
      (it.lines || []).forEach((l) => lines.push(`   ${l}`));
    });
    lines.push("", `Total on the website: ${money(total())}${later ? " + the items by weight" : ""}`);
    $(".cart-order", drawer).href = `https://wa.me/${br.wa}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  /* ---------- open / close ---------- */
  let lastFocus = null;
  function open() {
    lastFocus = document.activeElement;
    drawer.hidden = false;
    document.documentElement.classList.add("cart-open");
    requestAnimationFrame(() => drawer.classList.add("on"));
    $(".cart-x", drawer).focus({ preventScroll: true });
  }
  function close() {
    drawer.classList.remove("on");
    document.documentElement.classList.remove("cart-open");
    setTimeout(() => { if (!drawer.classList.contains("on")) drawer.hidden = true; }, RM ? 0 : 380);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  fab.addEventListener("click", open);
  document.addEventListener("click", (e) => { if (e.target.closest("[data-open-cart]")) { e.preventDefault(); open(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !drawer.hidden) { e.preventDefault(); close(); } });
  branchSel.addEventListener("change", () => { try { localStorage.setItem(KEY + "-branch", branchSel.value); } catch (e) {} render(); });

  drawer.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) { close(); return; }
    const li = e.target.closest(".ci"); if (!li) return;
    const it = items.find((x) => x.uid === li.dataset.uid); if (!it) return;
    const q = e.target.closest("[data-q]");
    if (q) {
      if (it.type === "weight") it.grams = Math.max(W.min, Math.min(W.max, it.grams + W.step * +q.dataset.q));
      else it.qty = Math.max(1, Math.min(99, it.qty + +q.dataset.q));
      save(); render(); return;
    }
    if (e.target.closest("[data-rm]")) { items = items.filter((x) => x !== it); save(); render(); return; }
    if (e.target.closest("[data-edit]")) { close(); if (window.LAB) window.LAB.editCart(it); }
  });

  function bump() {
    if (RM) return;
    fab.classList.remove("pop"); void fab.offsetWidth; fab.classList.add("pop");
  }

  /* ---------- api ---------- */
  window.CART = {
    sizes: L.sizes,
    /* a pizza straight from the menu */
    addMenu(id, size = "m", qty = 1) {
      const p = pizzas[id]; if (!p) return;
      const unit = Math.max(1, p.price + SIZE[size].add);
      const same = items.find((x) => x.type === "menu" && x.pid === id && x.size === size);
      if (same) same.qty += qty;
      else items.push({ uid: uid(), type: "menu", pid: id, name: p.name, size, qty, unit, img: `assets/img/${p.img}.webp`, details: p.desc, lines: [] });
      save(); render(); bump();
    },
    /* anything else on the menu; opt = which choice of the item */
    addItem(cat, id, opt = 0, qty = 1) {
      const p = D.find(cat, id); if (!p) return;
      const o = (D.opts(p) || [])[opt], variant = o ? o.name : "", pid = `${cat}/${id}`;
      const same = items.find((x) => x.type === "item" && x.pid === pid && x.variant === variant);
      if (same) same.qty += qty;
      else items.push({ uid: uid(), type: "item", pid, name: p.name, variant, qty, unit: o ? o.price : p.price, img: `assets/img/${(o && o.img) || p.img}.webp`, lines: [] });
      save(); render(); bump();
    },
    /* charcuterie, in grams */
    addWeight(id, grams = W.min) {
      const p = D.find("charcuterie", id); if (!p) return;
      const same = items.find((x) => x.type === "weight" && x.pid === id && x.grams + grams <= W.max);
      if (same) same.grams += grams;
      else items.push({ uid: uid(), type: "weight", pid: id, name: p.name, grams, kg: p.kg || null, qty: 1, img: `assets/img/${p.img}.webp`, lines: [] });
      save(); render(); bump();
    },
    /* a pizza built in the lab; uid given = replace that cart line (editing) */
    addCustom(entry) {
      const old = entry.uid && items.find((x) => x.uid === entry.uid);
      if (old) Object.assign(old, entry, { type: "custom" });
      else items.push({ ...entry, uid: uid(), type: "custom" });
      save(); render(); bump();
    },
    has: (u) => items.some((x) => x.uid === u),
    open, close, count, money,
  };
  render();
})();
