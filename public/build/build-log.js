// Build Log live feed (sleek rebuild, 12-26-2026).
// The page ships with every entry already in the HTML. This only checks the
// canonical feed (/api/build-log) and the Next Edge file, and redraws the
// daily entries when the feed has something the page does not, so new
// entries Lucius publishes show up without a rebuild.
(() => {
  const log = document.getElementById("buildlog");
  if (!log) return;
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));
  const usDate = (s) => {
    s = String(s || "");
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return `${m[2]}-${m[3]}-${m[1]}`;
    const d = new Date(s);
    if (isNaN(d)) return s;
    return `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}-${d.getFullYear()}`;
  };
  const waitHtml = (e) => {
    const w = e && e.waitAMinute;
    if (!w || typeof w.summary !== "string" || !w.summary.trim() || !Array.isArray(w.evidence) || !w.evidence.length) return "";
    return `<aside class="waitaminute"><strong>Wait a minute…</strong><p>${esc(w.summary)}</p><small>Evidence · ${w.evidence.map((i) => `<code>${esc(i)}</code>`).join(" · ")}</small></aside>`;
  };
  const imgHtml = (e) => Array.isArray(e.images) ? e.images.filter((i) => i && typeof i.src === "string").map((i) => `<img class="buildimg" src="${esc(i.src)}" alt="${esc(i.alt || "")}" loading="lazy">`).join("") : "";
  const entryHtml = (e) => `<div class="stage${e.breakthrough ? " breakthrough-entry" : ""}"${e.id ? ` id="${esc(e.id)}"` : ""}><span class="date">${esc(usDate(e.date))}</span>${e.breakthrough ? '<span class="breakthrough">Breakthrough</span>' : ""}<strong${e.done ? ' class="done"' : ""}>${e.done ? "✓ " : "→ "}${esc(e.title)}</strong>${imgHtml(e)}${String(e.body).split("\n\n").map((p) => `<p>${esc(p)}</p>`).join("")}${waitHtml(e)}</div>`;
  const edgeHtml = (n) => {
    const pp = Array.isArray(n.possible_possibles) ? n.possible_possibles.slice(0, 3) : [];
    const ppHtml = pp.length ? `<div class="edgepossibles"><span>possible possibles</span>${pp.map((p) => `<em>${esc(p)}</em>`).join("")}</div>` : "";
    return `<div class="stage nextedge" id="next-edge"><span class="date">Next Edge · ${esc(n.updated_at ? usDate(n.updated_at) : "open")}</span><strong>✦ ${esc(n.title || "What is tugging next?")}</strong><p class="edgequestion">${esc(n.question || "What is tugging next?")}</p><p class="edgewhy">${esc(n.why_now || "")}</p>${ppHtml}<div class="edgex">X factor · ${esc(n.x_factor || "whoooo knooooowwwssssssssssss")}</div></div>`;
  };
  const swap = (el, html) => { const t = document.createElement("template"); t.innerHTML = html; el.replaceWith(t.content.firstElementChild); };

  fetch("/data/next-edge.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((n) => {
    const old = document.getElementById("next-edge");
    if (old && n && typeof n.title === "string" && typeof n.question === "string") swap(old, edgeHtml(n));
  }).catch(() => {});

  fetch("/api/build-log", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((data) => {
    if (!data || !Array.isArray(data.entries) || !data.entries.length) return;
    const fresh = data.entries.filter((e) => e && e.id && !document.getElementById(e.id));
    if (!fresh.length) return;
    // Daily entries carry ids; the lead entry sits above Next Edge, the rest below it.
    const ordered = [...data.entries].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
    const daily = [...log.querySelectorAll(".stage[id]:not(#next-edge)")];
    const edge = document.getElementById("next-edge");
    if (!edge || !daily.length) return;
    const anchor = daily[0];
    const lead = document.createElement("template"); lead.innerHTML = entryHtml(ordered[0]);
    const rest = document.createElement("template"); rest.innerHTML = ordered.slice(1).map(entryHtml).join("");
    anchor.before(lead.content);
    const after = daily[daily.length - 1];
    after.after(rest.content);
    daily.forEach((d) => d.remove());
    log.querySelector(".stage[id]:not(#next-edge)").after(edge);
  }).catch(() => {});
})();
