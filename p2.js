/* Page 2: local restrictions */
A.ready.then(() => {
  const pols = A.pols, topo = A.counties;
  const counties = topojson.feature(topo, topo.objects.counties).features;
  const statesMesh = topojson.mesh(topo, topo.objects.states, (a, b) => a !== b), nation = topojson.mesh(topo, topo.objects.states, (a, b) => a === b);
  const stateNames = {}; topo.objects.states.geometries.forEach(g => stateNames[g.id] = g.properties.name);
  const cname = {}; counties.forEach(f => cname[f.id] = f.properties.name);
  const path = d3.geoPath(), svg = d3.select("#m-map");
  const cls = { "Moratorium": "mor", "Ban": "ban", "Zoning & siting rules": "zone" }, TYPES = Object.keys(cls);
  const state = { types: new Set(TYPES), activeOnly: false, st: "", sel: null, until: null, lk: null };
  const latest = d3.max(pols, p => p.date); A.polLatest = latest;
  const asOf = () => state.until || TODAY;
  const isExp = p => !!p.end && p.end < asOf();
  const countyPaths = svg.append("g").selectAll("path").data(counties).join("path").attr("d", path).attr("class", "county empty");
  svg.append("path").attr("class", "states").attr("d", path(statesMesh));
  svg.append("path").attr("class", "states").attr("d", path(nation)).style("stroke", "var(--muted)").style("stroke-width", ".6");
  const ringG = svg.append("g").attr("pointer-events", "none");
  let M = new Map();
  const visibleList = () => pols.filter(p => state.types.has(p.type) && (!state.until || p.date <= state.until) && (!state.activeOnly || !isExp(p)) && (!state.st || p.state === state.st));
  const byCounty = list => { const m = new Map(); list.forEach(p => p.fips.forEach(f => { if (!m.has(f)) m.set(f, []); m.get(f).push(p); })); return m; };
  const catFor = list => { if (list.some(p => p.type === "Ban")) return "ban"; const mo = list.filter(p => p.type === "Moratorium"); if (mo.length) return mo.some(p => !isExp(p)) ? "mor" : "exp"; return "zone"; };
  const COLV = { ban: "--ban", mor: "--mor", exp: "--exp", zone: "--zone" };
  const polHTML = p => {
    const exp = p.type === "Moratorium" ? (isExp(p) ? `<span class="tag exp">Expired ${fmtD(p.end)}</span>` : p.end ? `<span class="tag exp">Until ${fmtD(p.end)}</span>` : "") : "";
    return `<article class="pol ${cls[p.type]}" data-fips="${p.fips.join(",")}"><div><time>${fmtD(p.date)}</time> <span class="meta">${/sign|enact/i.test(p.status) ? "ENACTED" : "PASSED"}</span></div><h3>${esc(p.locality)}, ${esc(p.state)}</h3><div><span class="tag ${cls[p.type]}">${esc(p.type)}</span>${exp}</div>${p.name ? `<div class="meta">${esc(p.name)}</div>` : ""}${p.desc ? `<p>${esc(p.desc)}${p.desc.length >= 400 ? "…" : ""}</p>` : ""}${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">Source</a>` : ""}</article>`;
  };
  const STEP = 10; let feedN = STEP, feedSig = "";
  function feedHTML(full) {
    const list = full.slice(0, feedN); let last = null; const out = [];
    list.forEach(p => { const m = p.date.slice(0, 7); if (m !== last) { last = m; out.push(`<div class="feedmonth">${new Date(p.date + "T00:00:00").toLocaleDateString("en-US", { month: "long", year: "numeric" })}</div>`); } out.push(polHTML(p)); });
    const left = full.length - list.length;
    return out.join("") + (left > 0 ? `<button type="button" class="loadmore" id="m-more">Load ${Math.min(STEP, left)} more · ${left} older</button>` : full.length > STEP ? `<p class="sub" style="text-align:center">You’ve reached the oldest action.</p>` : "");
  }
  function renderPanel() {
    const panel = document.getElementById("m-panel");
    const sig = [state.sel, [...state.types].join(), state.lk, state.activeOnly, state.until, state.st].join("|"); if (sig !== feedSig) { feedSig = sig; feedN = STEP; }
    if (state.sel && M.has(state.sel)) {
      const list = M.get(state.sel).slice().sort((a, b) => b.date.localeCompare(a.date)), nm = cname[state.sel];
      panel.innerHTML = `<h2>${esc(nm)}${/city$/i.test(nm) ? "" : " County"}, ${esc(stateNames[state.sel.slice(0, 2)])}</h2><p class="sub">${list.length} polic${list.length > 1 ? "ies" : "y"} passed here</p>` + feedHTML(list);
    } else {
      const LKN = { ban: "Ban", mor: "Moratorium in effect", exp: "Moratorium expired", zone: "Zoning & siting rules only" };
      const f = []; if (state.types.size < 3) f.push([...state.types].join(", ")); if (state.lk) f.push("Map: " + LKN[state.lk]); if (state.activeOnly) f.push("Expired moratoria hidden");
      const all = [...new Set([...M.values()].flat())].sort((a, b) => b.date.localeCompare(a.date));
      panel.innerHTML = f.length ? `<h2>${all.length} matching polic${all.length === 1 ? "y" : "ies"}</h2><p class="sub">${f.map(x => `<span class="tag" style="border:1px solid var(--line);color:var(--ink)">${esc(x)}</span>`).join("")} <button class="chip" id="m-pclear" style="font-size:11px;padding:2px 9px">Clear</button></p><p class="sub">${M.size} counties, newest first. Click a county on the map for its full list.</p>` + (all.length ? feedHTML(all) : `<p class="sub">Nothing matches these filters.</p>`)
        : `<h2>Most recent actions</h2><p class="sub">Click a shaded county for its full list, or a filter button or legend item to list only those.</p>` + feedHTML(all);
      const pc = document.getElementById("m-pclear"); if (pc) pc.onclick = () => { state.types = new Set(TYPES); state.lk = null; state.activeOnly = false; document.getElementById("m-f-active").checked = false; document.querySelectorAll("[data-type]").forEach(c => c.setAttribute("aria-pressed", "true")); render(); };
    }
    const mb = document.getElementById("m-more"); if (mb) mb.onclick = () => { const y = panel.scrollTop; feedN += STEP; renderPanel(); panel.scrollTop = y; };
  }
  const stSel = document.getElementById("m-f-state");
  function renderLedger(list) {
    const g = d3.rollups(list, v => ({ n: v.length, c: new Set(v.flatMap(p => p.fips)).size, mor: v.filter(p => p.type === "Moratorium").length, ban: v.filter(p => p.type === "Ban").length, zone: v.filter(p => p.type === "Zoning & siting rules").length }), p => p.state).sort((a, b) => b[1].c - a[1].c || b[1].n - a[1].n);
    const max = d3.max(g, d => d[1].n) || 1;
    document.querySelector("#m-ledger tbody").innerHTML = g.map(([s, d]) => `<tr class="row" data-state="${esc(s)}" tabindex="0"><td>${esc(s)}</td><td class="n">${d.c}</td><td class="n">${d.n}</td><td class="n">${d.mor}</td><td class="n">${d.ban}</td><td class="n">${d.zone}</td><td data-sort="${(d.mor / d.n).toFixed(4)}"><div class="bar" style="width:${Math.max(12, d.n / max * 100)}%"><i style="width:${d.mor / d.n * 100}%;background:var(--mor)"></i><i style="width:${d.ban / d.n * 100}%;background:var(--ban)"></i><i style="width:${d.zone / d.n * 100}%;background:var(--zone)"></i></div></td></tr>`).join("");
    document.querySelectorAll("#m-ledger tr.row").forEach(tr => { const go = () => { state.st = tr.dataset.state; state.sel = null; render(); document.getElementById("m-mapbox").scrollIntoView({ behavior: "smooth", block: "start" }); }; tr.onclick = go; tr.onkeydown = e => { if (e.key === "Enter") go(); }; });
    sortLedger();
  }
  const sortLedger = makeSortable(document.getElementById("m-ledger"), 1, -1);
  const mlegend = document.getElementById("m-legend"); let lrKey = null;
  function lrHL() { countyPaths.attr("fill-opacity", d => !lrKey || !M.has(d.id) || catFor(M.get(d.id)) === lrKey ? 1 : .12); mlegend.querySelectorAll("[data-lr]").forEach(el => el.classList.toggle("pick", el.dataset.lr === state.lk)); }
  mlegend.querySelectorAll("[data-lr]").forEach(el => {
    const on = () => { lrKey = el.dataset.lr; lrHL(); }, off = () => { lrKey = null; lrHL(); };
    el.tabIndex = 0; el.title = "Click to show only these counties; click again to clear";
    el.onmouseenter = on; el.onmouseleave = off; el.onfocus = on; el.onblur = off;
    const pick = () => { state.lk = state.lk === el.dataset.lr ? null : el.dataset.lr; state.sel = null; lrKey = null; render(); };
    el.onclick = pick; el.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } };
  });
  function render() {
    stSel.hidden = !state.st; if (state.st) stSel.innerHTML = `State: <b>${esc(state.st)}</b> &times;`;
    let list = visibleList(); M = byCounty(list);
    if (state.lk) { M = new Map([...M].filter(([f, l]) => catFor(l) === state.lk)); const keep = new Set([...M.values()].flat()); list = list.filter(p => keep.has(p)); }
    countyPaths.attr("class", d => "county " + (M.has(d.id) ? "hit" : "empty") + (d.id === state.sel ? " sel" : "")).style("fill", d => M.has(d.id) ? css(COLV[catFor(M.get(d.id))]) : null);
    countyPaths.filter(d => d.id === state.sel).raise(); lrHL();
    const stN = new Set(list.map(p => p.state)).size, activeMor = list.filter(p => p.type === "Moratorium" && !isExp(p)).length;
    document.getElementById("m-facts").innerHTML = [[M.size, "counties"], [list.length, "local policies"], [stN, "states"], [activeMor, "moratoria still in effect"]].map(([n, l]) => `<div class="fact"><b>${n}</b><span>${l}</span></div>`).join("");
    renderPanel(); renderLedger(list);
    if (state.tlk) document.getElementById("m-status").innerHTML = `<b>${list.length}</b> local actions in <b>${M.size}</b> counties` + (state.tlk !== "all" && state.tlk !== "pre" ? ` · <b>${list.filter(p => p.date.slice(0, 7) === state.tlk).length}</b> passed this month` : "");
    const all = pols.filter(p => (!state.until || p.date <= state.until) && (!state.activeOnly || !isExp(p)) && (!state.st || p.state === state.st));
    document.getElementById("m-c-mor").textContent = all.filter(p => p.type === "Moratorium").length; document.getElementById("m-c-ban").textContent = all.filter(p => p.type === "Ban").length; document.getElementById("m-c-zone").textContent = all.filter(p => p.type === "Zoning & siting rules").length;
  }
  const tip = document.getElementById("m-tip"), tp = tipper(document.getElementById("m-mapbox"), tip);
  countyPaths.on("mousemove", (e, d) => { if (!M.has(d.id)) { tp.hide(); return; } const l = M.get(d.id); tp.show(e, `<b>${esc(cname[d.id])}, ${esc(stateNames[d.id.slice(0, 2)])}</b><br>${l.length} polic${l.length > 1 ? "ies" : "y"} · ${esc([...new Set(l.map(p => p.type))].join(", "))}`); })
    .on("mouseleave", tp.hide).on("click", (e, d) => { if (!M.has(d.id)) return; state.sel = state.sel === d.id ? null : d.id; render(); });
  document.querySelectorAll("[data-type]").forEach(b => b.onclick = () => { const t = b.dataset.type, on = b.getAttribute("aria-pressed") === "true"; b.setAttribute("aria-pressed", String(!on)); on ? state.types.delete(t) : state.types.add(t); render(); });
  document.getElementById("m-f-active").onchange = e => { state.activeOnly = e.target.checked; render(); };
  stSel.onclick = () => { state.st = ""; state.sel = null; render(); };
  // hover a policy card -> ring its county on the map
  const panel = document.getElementById("m-panel"); let cur = "";
  const setHL = f => { if (f === cur) return; cur = f; ringG.selectAll("*").remove(); if (!f) return; const ids = new Set(f.split(",")); ringG.selectAll("circle").data(counties.filter(d => ids.has(d.id))).join("circle").attr("cx", d => path.centroid(d)[0]).attr("cy", d => path.centroid(d)[1]).attr("r", 16).attr("fill", "none").attr("stroke", "var(--focus)").attr("stroke-width", 2); };
  panel.addEventListener("mouseover", e => { const el = e.target.closest && e.target.closest(".pol[data-fips]"); setHL(el ? el.dataset.fips : ""); }); panel.addEventListener("mouseleave", () => setHL(""));
  /* timeline */
  const lastM = latest.slice(0, 7), months = []; for (let y = 2025, m = 1; `${y}-${String(m).padStart(2, "0")}` <= lastM; m++) { if (m > 12) { m = 1; y++; } months.push(`${y}-${String(m).padStart(2, "0")}`); }
  const TL = ["pre", ...months, "all"];
  const tlFrame = i => { const k = TL[i]; state.until = k === "pre" ? "2024-12-31" : k === "all" ? null : k + "-31"; state.tlk = k; document.getElementById("m-when").textContent = k === "pre" ? "Before 2025" : k === "all" ? "Through " + new Date(lastM + "-01T00:00:00").toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "Through " + new Date(k + "-01T00:00:00").toLocaleDateString("en-US", { month: "short", year: "numeric" }); render(); };
  player(document.getElementById("m-play"), document.getElementById("m-slider"), TL.length, tlFrame, 700);
  /* trend line chart */
  function trend() {
    const el = d3.select("#m-trend"); el.selectAll("*").remove();
    const W = 900, H = 300, m = { t: 28, r: 110, b: 34, l: 48 }, years = d3.range(2019, 2027);
    const series = [{ key: "All local actions", c: "--ink", f: () => true, w: 2.6 }, { key: "Moratorium", c: "--mor", f: p => p.type === "Moratorium", w: 2 }, { key: "Zoning & siting rules", c: "--zone", f: p => p.type === "Zoning & siting rules", w: 2 }, { key: "Ban", c: "--ban", f: p => p.type === "Ban", w: 2 }];
    series.forEach(s => s.vals = years.map(y => ({ y, n: pols.filter(p => s.f(p) && +p.date.slice(0, 4) === y).length })));
    const max = d3.max(series[0].vals, d => d.n), x = d3.scalePoint(years, [m.l, W - m.r]).padding(.2), y = d3.scaleSymlog().constant(2).domain([0, max]).range([H - m.b, m.t]);
    const ticks = [0, 1, 5, 10, 50, 100, 250, 500].filter(v => v <= max * 1.05);
    el.append("g").attr("class", "grid").selectAll("line").data(ticks).join("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y).attr("y2", y);
    ticks.forEach(v => el.append("text").attr("x", m.l - 8).attr("y", y(v) + 4).attr("text-anchor", "end").text(v));
    years.forEach(v => el.append("text").attr("x", x(v)).attr("y", H - m.b + 18).attr("text-anchor", "middle").text(v === 2026 ? "2026*" : v));
    const line = d3.line().x(d => x(d.y)).y(d => y(d.n));
    series.slice().reverse().forEach(s => {
      const col = css(s.c);
      el.append("path").attr("d", line(s.vals.slice(0, -1))).attr("fill", "none").attr("stroke", col).attr("stroke-width", s.w);
      el.append("path").attr("d", line(s.vals.slice(-2))).attr("fill", "none").attr("stroke", col).attr("stroke-width", s.w).attr("stroke-dasharray", "5 4");
      el.append("g").selectAll("circle").data(s.vals).join("circle").attr("cx", d => x(d.y)).attr("cy", d => y(d.n)).attr("r", s.w + 1.2).attr("fill", d => d.y === 2026 ? css("--surface") : col).attr("stroke", col).attr("stroke-width", 1.6).append("title").text(d => `${s.key}, ${d.y}${d.y === 2026 ? " (partial year)" : ""}: ${d.n}`);
    });
    const ends = series.map(s => ({ s, yy: y(s.vals.at(-1).n) })).sort((a, b) => a.yy - b.yy); for (let i = 1; i < ends.length; i++) if (ends[i].yy - ends[i - 1].yy < 14) ends[i].yy = ends[i - 1].yy + 14;
    ends.forEach(e => el.append("text").attr("x", x(2026) + 10).attr("y", e.yy + 4).style("fill", css(e.s.c)).style("font-weight", 600).text(`${e.s.vals.at(-1).n}${e.s.key === "All local actions" ? " total" : ""}`));
    const tv = series[0].vals; tv.forEach((d, i) => { if (!i) return; const p = tv[i - 1].n; if (!d.n && !p) return; el.append("text").attr("class", "v").attr("text-anchor", "middle").attr("x", x(d.y)).attr("y", y(d.n) - 12).text(p ? `${d.n >= p ? "+" : "−"}${Math.abs(Math.round((d.n - p) / p * 100))}%` : "new"); });
    const n25 = tv.find(d => d.y === 2025).n, n26 = tv.find(d => d.y === 2026).n;
    document.getElementById("m-trend-sub").textContent = `Labels show the change in the total from the year before (log-scaled axis). 2026 runs through ${fmtD(latest)}. So far 2026 has ${(n26 / n25).toFixed(1)}× as many local actions as all of 2025. It shows all states and policy types; the map filters above don’t change it.`;
    document.getElementById("m-trend-key").innerHTML = series.map(s => `<span><i style="width:16px;height:3px;background:var(${s.c});display:inline-block"></i>${esc(s.key)}</span>`).join("") + `<span>Dashed segment, open dot: 2026 is a partial year</span>`;
  }
  /* treemap */
  function tree() {
    const el = d3.select("#m-tree"); el.selectAll("*").remove();
    const order = ["Moratorium", "Zoning & siting rules", "Ban"], col = { "Moratorium": "--mor", "Zoning & siting rules": "--zone", "Ban": "--ban" };
    const g = d3.rollups(pols, v => v.length, p => p.state, p => p.type);
    const root = d3.hierarchy({ children: g.map(([s, ts]) => ({ name: s, children: ts.map(([t, n]) => ({ name: t, value: n })).sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name)) })) }).sum(d => d.value || 0).sort((a, b) => b.value - a.value);
    d3.treemap().size([900, 480]).paddingInner(1).round(true).tile(d3.treemapSquarify.ratio(1.2))(root);
    el.append("g").selectAll("rect").data(root.leaves()).join("rect").attr("x", d => d.x0).attr("y", d => d.y0).attr("width", d => Math.max(0, d.x1 - d.x0)).attr("height", d => Math.max(0, d.y1 - d.y0)).style("fill", d => css(col[d.data.name])).style("stroke", css("--surface")).append("title").text(d => `${d.parent.data.name}: ${d.value} ${d.data.name.toLowerCase()} (of ${d.parent.value} local policies)`);
    el.append("g").selectAll("rect").data(root.children).join("rect").attr("x", d => d.x0).attr("y", d => d.y0).attr("width", d => d.x1 - d.x0).attr("height", d => d.y1 - d.y0).attr("fill", "none").style("stroke", css("--surface")).attr("stroke-width", 3);
    const lab = el.append("g").selectAll("g").data(root.children.filter(d => d.x1 - d.x0 > 34 && d.y1 - d.y0 > 26)).join("g");
    const ab = Object.fromEntries(Object.entries(STN).map(([a, n]) => [n, a]));
    lab.append("text").attr("x", d => d.x0 + 5).attr("y", d => d.y0 + 15).style("font", "700 12px var(--f)").style("fill", "#fff").style("paint-order", "stroke").style("stroke", "rgba(0,0,0,.4)").style("stroke-width", "2px").style("pointer-events", "none").text(d => (d.x1 - d.x0) > d.data.name.length * 7.2 + 10 ? d.data.name : ab[d.data.name]);
    lab.filter(d => d.y1 - d.y0 > 40).append("text").attr("x", d => d.x0 + 5).attr("y", d => d.y0 + 29).style("font", "500 11px var(--m)").style("fill", "#fff").style("paint-order", "stroke").style("stroke", "rgba(0,0,0,.4)").style("stroke-width", "2px").style("pointer-events", "none").text(d => d.value);
  }
  trend(); tree();
  document.addEventListener("themechange", () => { render(); trend(); tree(); });
  document.getElementById("m-foot").innerHTML = `<p>Map notes: ${pols.length} local policies with status Passed or Signed/Enacted, level Local. Town and township actions are shown on the county that contains them; a county is colored by its strongest action (ban, then moratorium, then zoning). “Zoning &amp; siting rules” covers zoning, land-use, setback, noise and water ordinances and can include rules that set where data centers are allowed, not only limits. Moratoria count as expired when their listed end date is before the date shown. Corrections to the source data: the Laurens County moratorium is filed under Alabama but is in Laurens County, South Carolina; the misspelled state “Lousiana” was read as Louisiana; three six-month moratoria dated 2026 that end six months before that date (Westover, Alabama; Clarendon and Colleton counties, South Carolina) are dated 2025; the undated Prince William County, Virginia zoning amendment is dated Sept. 22, 2026, when its cited source says the board adopted it; and dashes, spaces and quote marks that the export turned into “?” are restored. Independent cities and consolidated governments (Baltimore City, New Orleans, Athens-Clarke, Augusta-Richmond) are matched to their counties by hand.</p>
  <p>Data source: ${SRC_PD} (UVA Environmental Institute and Digital Infrastructure initiative). Suggested citation: Bridges, Lauren, Grace Gould, Catarina Coelho Herrera, Isabella Scoresone, and Jack Hauger. 2026. <i>The Data Center Policy Database</i>. June 1. <a href="https://doi.org/10.17613/PVSTG-4A775" target="_blank" rel="noopener">https://doi.org/10.17613/PVSTG-4A775</a>. The database summarizes public policy records and does not guarantee accuracy or completeness. County and state outlines: U.S. Census Bureau boundaries via <a href="https://github.com/topojson/us-atlas" target="_blank" rel="noopener">us-atlas</a>. Last updated: ${TODAY_LONG}; data refresh on <b>${TODAY_LONG}</b> [Data Center Policy Database: most recent record ${fmtD(A.meta.policies_latest)}].</p>`;
  tlFrame(TL.length - 1);
});
