/* Shared helpers, routing, theme, data loading */
const A = {};
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtN = d3.format(",");
const fmtD = d => d ? new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
const pct = v => Math.round(v * 100) + "%";
// Refresh date: set from data_meta.json ("refreshed", written by scripts/prep.py) once the data loads.
let TODAY = "", TODAY_LONG = "";
const STN = { AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming" };
const SRC_FT = `<a href="https://www.fractracker.org/data-centers/" target="_blank" rel="noopener">FracTracker Alliance</a>`;
const SRC_PD = `<a href="https://www.datacenterpolicy.com/" target="_blank" rel="noopener">The Data Center Policy Database</a>`;

A.ready = Promise.all(["counties.json", "states-albers-10m.json", "policies.json", "facilities.json", "backlash.json", "data_meta.json"].map(f => fetch(f).then(r => r.json())))
  .then(([counties, states, pols, fac, back, meta]) => {
    TODAY = meta.refreshed;
    TODAY_LONG = new Date(TODAY + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    Object.assign(A, { counties, states, pols, fac, back, meta });
  });

/* sortable tables with "?" definitions */
const qtip = document.createElement("div"); qtip.className = "qtip"; qtip.hidden = true; document.body.appendChild(qtip);
function makeSortable(table, col, dir, onSort) {
  const ths = [...table.tHead.rows[0].cells];
  ths.forEach((th, i) => {
    const lab = th.innerHTML, tip = th.dataset.tip;
    th.innerHTML = `<button type="button" class="sortbtn">${lab}<span class="arr"></span></button>` + (tip ? `<span class="qi" tabindex="0" role="button" aria-label="What this means">?</span>` : "");
    th.querySelector("button").onclick = () => { if (col === i) dir = -dir; else { col = i; dir = th.classList.contains("n") ? -1 : 1; } apply(); };
    const q = th.querySelector(".qi");
    if (q) {
      const show = () => { qtip.innerHTML = tip; qtip.hidden = false; const r = q.getBoundingClientRect(); qtip.style.left = Math.max(8, Math.min(innerWidth - 262, r.left - 100)) + "px"; qtip.style.top = r.bottom + 8 + "px"; };
      q.onmouseenter = q.onfocus = show; q.onmouseleave = q.onblur = () => qtip.hidden = true;
    }
  });
  const key = td => { const v = td.dataset.sort ?? td.textContent.trim(); const n = parseFloat(String(v).replace(/[,%]/g, "")); return isNaN(n) ? (v === "–" || v === "" ? null : v.toLowerCase()) : n; };
  function apply() {
    const tb = table.tBodies[0], rows = [...tb.rows];
    rows.sort((a, b) => { const x = key(a.cells[col]), y = key(b.cells[col]); if (x === null && y === null) return 0; if (x === null) return 1; if (y === null) return -1; return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * dir; });
    rows.forEach(r => tb.appendChild(r));
    ths.forEach((th, i) => { th.setAttribute("aria-sort", i === col ? (dir > 0 ? "ascending" : "descending") : "none"); th.querySelector(".arr").textContent = i === col ? (dir > 0 ? " ▲" : " ▼") : ""; });
  }
  return apply;
}
addEventListener("scroll", () => qtip.hidden = true, { passive: true });

function tipper(box, tip) {
  return { show(e, html) { const r = box.getBoundingClientRect(); tip.innerHTML = html; tip.hidden = false; let x = e.clientX - r.left + 12; if (x > r.width - 270) x -= 280; tip.style.left = x + "px"; tip.style.top = e.clientY - r.top + 12 + "px"; }, hide() { tip.hidden = true; } };
}
function player(btn, slider, n, onFrame, speed = 650) {
  slider.max = n - 1; slider.value = n - 1; let timer = null;
  const stop = () => { clearInterval(timer); timer = null; btn.innerHTML = "&#9654;"; btn.setAttribute("aria-label", "Play"); };
  btn.onclick = () => {
    if (timer) { stop(); return; }
    if (+slider.value >= n - 1) slider.value = 0;
    onFrame(+slider.value, true); btn.innerHTML = "&#10074;&#10074;"; btn.setAttribute("aria-label", "Pause");
    timer = setInterval(() => { if (+slider.value >= n - 1) { stop(); return; } slider.value = +slider.value + 1; onFrame(+slider.value, true); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 250 : speed);
  };
  slider.oninput = () => { stop(); onFrame(+slider.value, false); };
  onFrame(n - 1, false);
}

/* router */
const VIEWS = ["operating", "restrictions", "backlash", "howto"];
function route() {
  const h = location.hash.slice(1); const v = VIEWS.includes(h) ? h : "restrictions";
  VIEWS.forEach(x => document.getElementById("view-" + x).hidden = x !== v);
  document.querySelectorAll(".tabs a[data-v]").forEach(a => { if (a.dataset.v === v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  scrollTo(0, 0); document.dispatchEvent(new CustomEvent("viewchange", { detail: v }));
}
addEventListener("hashchange", route);
document.addEventListener("click", e => { const a = e.target.closest("[data-jump]"); if (a) { e.preventDefault(); const el = document.getElementById(a.dataset.jump); if (el) el.scrollIntoView({ behavior: "smooth" }); } });

/* theme */
const themeEv = () => document.dispatchEvent(new CustomEvent("themechange"));
document.getElementById("themebtn").onclick = () => {
  const dark = document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme:dark)").matches);
  document.documentElement.dataset.theme = dark ? "light" : "dark"; try { localStorage.setItem("atlas-theme", document.documentElement.dataset.theme); } catch (e) { } themeEv();
};
let savedTheme = null; try { savedTheme = localStorage.getItem("atlas-theme"); } catch (e) { }
if (savedTheme === "light" || savedTheme === "dark") document.documentElement.dataset.theme = savedTheme;
else if (matchMedia("(prefers-color-scheme:dark)").matches) document.documentElement.dataset.theme = "dark";
A.ready.then(route);

/* bottom-of-page navigation: operating -> restrictions -> backlash -> operating */
(() => {
  const ORDER = [["operating", "Operating data centers", "Where the industry’s installed base sits, and where neighbors have pushed back."], ["restrictions", "Local restrictions", "Where communities are saying no: local moratoria, bans and zoning rules."], ["backlash", "Backlash next door", "What sparks a restriction: the next proposal, not the data center already there."]];
  const FOOT = { operating: "o-foot", restrictions: "m-foot", backlash: "b-foot" };
  ORDER.forEach(([k], i) => {
    const prev = ORDER[(i + 2) % 3], next = ORDER[(i + 1) % 3], loop = i === 2, nav = document.createElement("nav");
    nav.className = "pagenav"; nav.setAttribute("aria-label", "Page navigation");
    nav.innerHTML = `<a class="pn-prev" href="#${prev[0]}"><span aria-hidden="true">←</span> Previous: ${prev[1]}</a><a class="pn-next" href="#${next[0]}"><span class="pn-eye">${loop ? "Back to the start" : "Next"} · ${i === 2 ? 1 : i + 2} of 3</span><span class="pn-title">${next[1]} →</span><span class="pn-sub">${next[2]}</span></a>`;
    const f = document.getElementById(FOOT[k]); if (f) f.parentNode.insertBefore(nav, f);
  });
})();
