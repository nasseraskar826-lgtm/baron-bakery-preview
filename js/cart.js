/* Cart: menu pizzas and custom Pizza Lab pizzas, each with a size and a quantity.
   Saved in localStorage so it survives a reload. Ordered as one WhatsApp message.
   Custom pizzas keep their full recipe so they can be opened again in the lab and edited. */
(function () {
  const D = window.BARON, L = D.lab;
  const KEY = "baron-cart-v1";
  const $ = (s, r = document) => r.querySelector(s);
  const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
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
  fab.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h2l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h7.6a1.5 1.5 0 0 0 1.5-1.1L20.5 9H7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="20" r="1.4" fill="currentColor"/><circle cx="17" cy="20" r="1.4" fill="currentColor"/></svg><span class="cart-fab-n">0</span><span class="cart-fab-t"></span>`;
  document.body.appendChild(fab);

  const drawer = document.createElement("div");
  drawer.className = "cart"; drawer.hidden = true;
  drawer.innerHTML = `
    <div class="cart-scrim" data-close></div>
    <aside class="cart-panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <header class="cart-head"><div><p class="eyebrow">Your order</p><h2 id="cart-title">Cart</h2></div>
        <button type="button" class="cart-x" data-close aria-label="Close">×</button></header>
      <ul class="cart-list"></ul>
      <div class="cart-empty"><p>Your cart is empty.</p><a class="btn btn-ghost" href="#menu" data-close>See the pizzas</a></div>
      <footer class="cart-foot">
        <label class="sum-branch">Bake it at <select class="cart-branch"></select></label>
        <div class="sum-total"><span>Total</span><b class="cart-total">$0</b></div>
        <a class="btn btn-block cart-order" href="#" target="_blank" rel="noopener">Order on WhatsApp</a>
        <p class="sum-note">Final price confirmed by the branch.</p>
      </footer>
    </aside>`;
  document.body.appendChild(drawer);
  const list = $(".cart-list", drawer), branchSel = $(".cart-branch", drawer);
  branchSel.innerHTML = D.branches.filter((b) => !b.soon).map((b) => `<option value="${b.id}">${b.name}</option>`).join("");
  try { const b = localStorage.getItem(KEY + "-branch"); if (b) branchSel.value = b; } catch (e) {}

  /* ---------- render ---------- */
  const count = () => items.reduce((n, it) => n + it.qty, 0);
  const total = () => items.reduce((n, it) => n + it.unit * it.qty, 0);
  function row(it) {
    const s = SIZE[it.size];
    return `<li class="ci" data-uid="${it.uid}">
      <img class="ci-img" src="${it.img}" alt="" loading="lazy">
      <div class="ci-body">
        <b class="ci-name">${it.name}</b>
        <span class="ci-size">${s.name} · ${s.cm}${it.type === "custom" ? " · custom" : ""}</span>
        ${it.details ? `<small class="ci-det">${it.details}</small>` : ""}
        <div class="ci-ctl">
          <div class="qty"><button type="button" data-q="-1" aria-label="One less">−</button><span>${it.qty}</span><button type="button" data-q="1" aria-label="One more">+</button></div>
          ${it.type === "custom" ? `<button type="button" class="ci-edit" data-edit>Edit</button>` : ""}
          <button type="button" class="ci-rm" data-rm aria-label="Remove ${it.name}">Remove</button>
        </div>
      </div>
      <b class="ci-price">${money(it.unit * it.qty)}</b>
    </li>`;
  }
  function render() {
    list.innerHTML = items.map(row).join("");
    drawer.classList.toggle("is-empty", !items.length);
    $(".cart-total", drawer).textContent = money(total());
    const n = count();
    $(".cart-fab-n", fab).textContent = n;
    $(".cart-fab-t", fab).textContent = money(total());
    fab.classList.toggle("show", n > 0);
    document.querySelectorAll("[data-cart-count]").forEach((el) => (el.textContent = n || ""));
    // whatsapp message
    const br = D.branches.find((b) => b.id === branchSel.value) || D.branches[0];
    const lines = [`Hi Baron Kitchen! I'd like to order from ${br.name}:`, ""];
    items.forEach((it, i) => {
      const s = SIZE[it.size];
      lines.push(`${i + 1}. ${it.qty} × ${it.name} (${s.name}) — ${money(it.unit * it.qty)}`);
      (it.lines || []).forEach((l) => lines.push(`   ${l}`));
    });
    lines.push("", `Total on the website: ${money(total())}`);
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
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !drawer.hidden) close(); });
  branchSel.addEventListener("change", () => { try { localStorage.setItem(KEY + "-branch", branchSel.value); } catch (e) {} render(); });

  drawer.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) { close(); return; }
    const li = e.target.closest(".ci"); if (!li) return;
    const it = items.find((x) => x.uid === li.dataset.uid); if (!it) return;
    const q = e.target.closest("[data-q]");
    if (q) { it.qty = Math.max(1, Math.min(99, it.qty + +q.dataset.q)); save(); render(); return; }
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
