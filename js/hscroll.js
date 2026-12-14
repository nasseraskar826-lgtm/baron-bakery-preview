/* Horizontal pill rows: scroll with mouse drag, trackpad, mouse wheel, arrow buttons or touch.
   Usage: hscroll(element). Wraps the element in .hs and adds prev/next buttons that show
   only when there is more to see on that side. */
(function () {
  const ARROW = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  window.hscroll = function (el) {
    if (!el || el.dataset.hs) return;
    el.dataset.hs = "1";
    const wrap = document.createElement("div");
    wrap.className = "hs";
    el.parentNode.insertBefore(wrap, el);
    wrap.appendChild(el);
    const mk = (dir) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "hs-btn hs-" + dir; b.tabIndex = -1;
      b.setAttribute("aria-label", dir === "prev" ? "Scroll left" : "Scroll right");
      b.innerHTML = ARROW;
      b.addEventListener("click", () => el.scrollBy({ left: (dir === "prev" ? -1 : 1) * el.clientWidth * 0.7, behavior: "smooth" }));
      wrap.appendChild(b);
      return b;
    };
    mk("prev"); mk("next");

    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      wrap.classList.toggle("can-prev", el.scrollLeft > 4);
      wrap.classList.toggle("can-next", el.scrollLeft < max - 4);
    };
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    new ResizeObserver(update).observe(el);
    update();

    // mouse wheel: vertical wheel moves the row while it still has room in that direction
    el.addEventListener("wheel", (e) => {
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) { if (max > 0) e.stopPropagation(); return; }
      const d = e.deltaY;
      if ((d > 0 && el.scrollLeft >= max - 1) || (d < 0 && el.scrollLeft <= 0)) return; // let the page scroll
      e.preventDefault(); e.stopPropagation();
      el.scrollLeft += d;
    }, { passive: false });

    // mouse drag (touch already scrolls natively)
    let down = null, moved = false;
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || el.scrollWidth <= el.clientWidth) return;
      down = { x: e.clientX, left: el.scrollLeft }; moved = false;
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (!moved && Math.abs(dx) > 5) { moved = true; wrap.classList.add("dragging"); }
      if (moved) el.scrollLeft = down.left - dx;
    });
    window.addEventListener("pointerup", () => {
      if (!down) return;
      down = null; wrap.classList.remove("dragging");
      if (moved) { // swallow the click that ends a drag
        const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
        el.addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => el.removeEventListener("click", stop, { capture: true }), 0);
      }
    });
    el.addEventListener("dragstart", (e) => e.preventDefault());

    // keep the selected pill in view
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || el.scrollWidth <= el.clientWidth) return;
      const l = b.offsetLeft, r = l + b.offsetWidth;
      if (l < el.scrollLeft + 40 || r > el.scrollLeft + el.clientWidth - 40)
        el.scrollTo({ left: l - (el.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
    });
  };
})();
