// TurtleBlock AI site menu (sleek rebuild, 12-26-2026).
// Every page is a real page, so links just load. This file only opens and
// closes the one menu sheet. Any element with data-sx-menu toggles it,
// including the Menu button inside the Turtle Room on / and /try/.
(() => {
  const sheet = document.getElementById("sx-menu");
  if (!sheet) return;
  const scrim = document.getElementById("sx-scrim");
  let opener = null;
  const buttons = () => [...document.querySelectorAll("[data-sx-menu]")];
  const isOpen = () => !sheet.hidden;
  const set = (open, from) => {
    sheet.hidden = !open;
    if (scrim) scrim.hidden = !open;
    document.documentElement.classList.toggle("sx-open", open);
    buttons().forEach((b) => b.setAttribute("aria-expanded", String(open)));
    if (open) {
      opener = from || opener;
      const first = sheet.querySelector('a[aria-current="page"]') || sheet.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    } else if (opener && document.contains(opener)) {
      opener.focus({ preventScroll: true });
    }
  };
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sx-menu]");
    if (btn) { e.preventDefault(); set(!isOpen(), btn); return; }
    if (isOpen() && (e.target === scrim || e.target.closest("#sx-menu a"))) set(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) { e.preventDefault(); set(false); }
    if (e.key === "Tab" && isOpen()) {
      const items = [...sheet.querySelectorAll("a")];
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // Coming back through the back/forward cache must never show a stale open menu.
  addEventListener("pageshow", () => { if (isOpen()) set(false); });
})();
