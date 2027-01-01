// Home folio season line (12-31-2026). Seasons run by quarter and are named the way the Times names an issue:
// Winter is December, January, and February (named for January's year), Spring March to May, Summer June to August,
// Fall September to November. Dates are read in Pacific time. The page ships the season as text, so it reads right
// with no script; this only swaps the words when a new quarter starts. Only elements marked data-season change, so
// the Times keeps its issue season.
(function () {
  function seasonFor(y, m) { // m is 1 to 12
    if (m === 12) return "Winter " + (y + 1);
    if (m <= 2) return "Winter " + y;
    if (m <= 5) return "Spring " + y;
    if (m <= 8) return "Summer " + y;
    return "Fall " + y;
  }
  function pacificNow(now) {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", year: "numeric", month: "numeric" }).formatToParts(now);
      var y = 0, m = 0;
      for (var i = 0; i < parts.length; i++) { if (parts[i].type === "year") y = +parts[i].value; if (parts[i].type === "month") m = +parts[i].value; }
      if (y && m) return { y: y, m: m };
    } catch (e) {}
    return { y: now.getFullYear(), m: now.getMonth() + 1 };
  }
  function current(now) { var p = pacificNow(now || new Date()); return seasonFor(p.y, p.m); }
  if (typeof module === "object" && module.exports) { module.exports = { seasonFor: seasonFor, current: current }; return; }
  var s = current();
  var els = document.querySelectorAll("[data-season]");
  for (var i = 0; i < els.length; i++) if (els[i].textContent !== s) els[i].textContent = s;
})();
