/* Page 1: operating data centers */
A.ready.then(() => {
  const proj = d3.geoAlbersUsa().scale(1300).translate([487.5, 305]);
  const SIZES = ["Mega campus (>1,000 MW)", "Hyperscale (100-999 MW)", "Large (51-99 MW)", "Medium (11-50 MW)", "Small (0-10 MW)", "Unknown"];
  const SHORT = { "Mega campus (>1,000 MW)": "Mega campus (1,000+ MW)", "Hyperscale (100-999 MW)": "Hyperscale (100–999 MW)", "Large (51-99 MW)": "Large (51–99 MW)", "Medium (11-50 MW)": "Medium (11–50 MW)", "Small (0-10 MW)": "Small (up to 10 MW)", "Unknown": "Size not reported" };
  const RAD = { "Mega campus (>1,000 MW)": 9, "Hyperscale (100-999 MW)": 6.5, "Large (51-99 MW)": 5, "Medium (11-50 MW)": 4, "Small (0-10 MW)": 3.2, "Unknown": 3 };
  const raw = A.fac;
  const data = raw.map((d, i) => { const p = proj([d.lon, d.lat]); return { ...d, id: i, sz: SIZES.includes(d.sz) ? d.sz : "Unknown", x: p ? p[0] : null, y: p ? p[1] : null }; }).filter(d => d.x != null);
  const dropped = raw.length - data.length;
  A.nOperating = raw.length;
  const state = { st: "", q: "", push: false, sel: null, lk: null, qlist: false };
  const OPLINK = [[/amazon|\bdc 12 14 de\b/i, "https://aws.amazon.com/"], [/microsoft/i, "https://www.microsoft.com/"], [/\bqts\b/i, "https://qtsdatacenters.com/"], [/equinix/i, "https://www.equinix.com/"], [/lumen|level 3 communications/i, "https://www.lumen.com/"], [/^meta$/i, "https://about.meta.com/"], [/stack infrastructure/i, "https://www.stackinfra.com/"], [/digital real|digital loudoun|digital sterling/i, "https://www.digitalrealty.com/"], [/cyrusone/i, "https://www.cyrusone.com/"], [/^google$/i, "https://datacenters.google/"], [/databank/i, "https://www.databank.com/"], [/flexential/i, "https://www.flexential.com/"], [/h5 data centers/i, "https://h5datacenters.com/"], [/edgeconnex/i, "https://www.edgeconnex.com/"], [/aligned data centers/i, "https://aligneddc.com/"], [/tierpoint/i, "https://www.tierpoint.com/"], [/coresite/i, "https://www.coresite.com/"], [/365 data centers/i, "https://www.365datacenters.com/"], [/windstream/i, "https://www.windstream.com/"], [/expedient/i, "https://expedient.com/"], [/cogent/i, "https://www.cogentco.com/"], [/vantage data centers/i, "https://vantage-dc.com/"], [/core scientific/i, "https://corescientific.com/"], [/^t5$/i, "https://t5datacenters.com/"], [/northrop grumman/i, "https://www.northropgrumman.com/"], [/american tower/i, "https://www.americantower.com/"], [/hivelocity/i, "https://www.hivelocity.net/"], [/^at&t$/i, "https://www.att.com/"], [/dc blox/i, "https://www.dcblox.com/"], [/pricewaterhouse/i, "https://www.pwc.com/"], [/^switch/i, "https://www.switch.com/"], [/cleanspark/i, "https://www.cleanspark.com/"], [/verizon/i, "https://www.verizon.com/"], [/stream data centers/i, "https://www.streamdatacenters.com/"], [/bitdeer/i, "https://www.bitdeer.com/"], [/tensorwave/i, "https://tensorwave.com/"], [/netrality/i, "https://netrality.com/"], [/comcast/i, "https://corporate.comcast.com/"], [/^xai$/i, "https://x.ai/"], [/data foundry/i, "https://www.datafoundry.com/"], [/^oracle$/i, "https://www.oracle.com/"], [/^iren$/i, "https://iren.com/"], [/fluidstack/i, "https://www.fluidstack.io/"], [/\bmara\b|marathon digital/i, "https://www.mara.com/"], [/element critical/i, "https://www.elementcritical.com/"], [/yondr/i, "https://www.yondrgroup.com/"], [/\bntt\b|ragingwire/i, "https://services.global.ntt/"], [/visa usa/i, "https://usa.visa.com/"], [/\bses americom/i, "https://www.ses.com/"], [/iron mountain/i, "https://www.ironmountain.com/"], [/compass datacenters/i, "https://www.compassdatacenters.com/"], [/\bcopt\b/i, "https://www.copt.com/"], [/bank of america/i, "https://www.bankofamerica.com/"], [/verisign/i, "https://www.verisign.com/"], [/highwoods/i, "https://www.highwoods.com/"], [/colocrossing/i, "https://www.colocrossing.com/"], [/contegix/i, "https://www.contegix.com/"], [/far north digital/i, "https://www.fn-digital.com/"], [/centersquare/i, "https://centersquaredc.com/"], [/^edgecore$/i, "https://edgecore.com/"], [/dataverge/i, "https://dataverge.com/"], [/the vanguard group/i, "https://corporate.vanguard.com/"]];
  const opLink = op => { const m = OPLINK.find(([re]) => re.test(op || "")); return m ? `<a href="${m[1]}" target="_blank" rel="noopener">${esc(op)}</a>` : esc(op); };

  const LK = { push: d => d.pb === "Yes", nopush: d => d.pb !== "Yes", approx: d => d.lc !== "High" }; SIZES.forEach((s, i) => LK["sz" + i] = d => d.sz === s);
  const LKN = { push: "Community pushback reported", nopush: "No pushback reported", approx: "Approximate location" }; SIZES.forEach((s, i) => LKN["sz" + i] = SHORT[s]);
  document.getElementById("o-legend").innerHTML = `<span data-lk="push" tabindex="0"><i class="dot" style="width:12px;height:12px;background:var(--push)"></i><b style="color:var(--ink)">Community pushback reported</b></span><span data-lk="nopush" tabindex="0"><i class="dot" style="width:12px;height:12px;background:var(--base)"></i>No pushback reported</span><span style="width:100%;height:0;padding:0"></span>` + SIZES.map((s, i) => `<span data-lk="sz${i}" tabindex="0"><i class="dot" style="width:${RAD[s] * 2}px;height:${RAD[s] * 2}px;background:var(--base)"></i>${SHORT[s]}</span>`).join("") + `<span data-lk="approx" tabindex="0"><i class="dot" style="width:12px;height:12px;border:1.5px dashed var(--ink)"></i>Approximate location (medium or low confidence)</span>`;
  let legKey = null;
  const svg = d3.select("#o-map"), g = svg.append("g");
  g.append("path").attr("class", "land").attr("d", d3.geoPath()(topojson.feature(A.states, A.states.objects.nation)));
  const borders = g.append("path").attr("class", "borders").attr("d", d3.geoPath()(topojson.mesh(A.states, A.states.objects.states, (a, b) => a !== b)));
  const dotsG = g.append("g"); let K = 1, visible = [], delaunay = null, hlId = null;
  const zoom = d3.zoom().scaleExtent([1, 24]).translateExtent([[0, 0], [975, 610]]).on("zoom", e => { g.attr("transform", e.transform); K = e.transform.k; restyle(); });
  svg.call(zoom).on("dblclick.zoom", null).style("cursor", "grab");
  document.getElementById("o-zin").onclick = () => svg.transition().duration(300).call(zoom.scaleBy, 2);
  document.getElementById("o-zout").onclick = () => svg.transition().duration(300).call(zoom.scaleBy, .5);
  document.getElementById("o-zreset").onclick = () => svg.transition().duration(400).call(zoom.transform, d3.zoomIdentity);

  function legHL() {
    const f = legKey && LK[legKey];
    dotsG.selectAll("circle").attr("opacity", d => hlId != null ? (d.id === hlId ? 1 : .3) : !f || f(d) ? 1 : .08);
    document.querySelectorAll("#o-legend [data-lk]").forEach(el => el.classList.toggle("pick", el.dataset.lk === state.lk));
  }
  function restyle() {
    const f = 1 / Math.sqrt(K);
    dotsG.selectAll("circle").attr("r", d => RAD[d.sz] * f * (d.id === hlId ? 2.2 : d.id === state.sel ? 1.5 : 1)).attr("stroke-width", d => (d.pb === "Yes" ? .9 : .6) * f);
    if (hlId != null) dotsG.selectAll("circle").filter(d => d.id === hlId).raise();
    borders.attr("stroke-width", 1.1 / K); legHL();
  }
  function pickLegend(k) { state.lk = state.lk === k ? null : k; state.sel = null; legKey = null; render(); }
  document.querySelectorAll("#o-legend [data-lk]").forEach(el => {
    const on = () => { legKey = el.dataset.lk; legHL(); }, off = () => { legKey = null; legHL(); };
    el.title = "Click to filter the map, list and table; click again to clear";
    el.addEventListener("mouseenter", on); el.addEventListener("focus", on); el.addEventListener("mouseleave", off); el.addEventListener("blur", off);
    el.addEventListener("click", () => pickLegend(el.dataset.lk)); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pickLegend(el.dataset.lk); } });
  });

  const match = d => {
    if (state.lk && !LK[state.lk](d)) return false;
    if (state.st && d.s !== state.st) return false;
    if (state.push && d.pb !== "Yes") return false;
    if (state.q) { const q = state.q.toLowerCase(); if (![d.n, d.op, d.t, d.c, d.co].some(v => (v || "").toLowerCase().includes(q))) return false; }
    return true;
  };
  const bySize = (a, b) => SIZES.indexOf(a.sz) - SIZES.indexOf(b.sz) || (b.mw || 0) - (a.mw || 0);
  function facHTML(d) {
    const row = (k, v) => v ? `<dt>${k}</dt><dd>${v}</dd>` : "";
    const cg = (d.cg || []).map(([l, u]) => `<div><span class="badge" style="margin-right:6px">${esc(l)}</span><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 60))}</a></div>`).join("");
    return `<h2>${esc(d.n || "Unnamed facility")}</h2><p class="sub">${esc([d.c, d.co ? d.co + " County" : "", STN[d.s] || d.s].filter(Boolean).join(", "))}</p>
    <p style="margin:0 0 10px;display:flex;gap:6px;flex-wrap:wrap"><span class="badge"><i class="dot" style="width:10px;height:10px;background:${d.pb === "Yes" ? "var(--push)" : "var(--base)"}"></i>${esc(SHORT[d.sz])}</span>${d.pb === "Yes" ? `<span class="badge push">Community pushback${d.rs ? ": " + esc(d.rs) : ""}</span>` : ""}</p>
    <dl>${row("Operator", d.op ? opLink(d.op) : "")}${row("Tenant", esc(d.t))}${row("Capacity", d.mwr ? esc(d.mwr) + " MW" : "")}${row("Purpose", esc(d.p))}${row("Address", esc(d.a))}${row("Power", esc(d.pw))}${row("Cooling", esc([d.cl, d.ct].filter(Boolean).join(", ")))}${row("Building size", d.sq ? esc(d.sq) + " sq ft" : "")}${row("Site", d.ac ? esc(d.ac) + " acres" : "")}${row("Coordinates", d.lat + ", " + d.lon)}${row("Location confidence", esc(d.lc))}${row("Record updated", esc(d.up))}</dl>
    ${cg || d.adv || d.pb === "Yes" ? `<p class="sub" style="margin:12px 0 4px;color:var(--ink);font-weight:600">Community pushback</p>${d.adv ? `<p style="margin:0 0 6px;font-size:12px">${esc(d.adv)}</p>` : ""}${cg}${!cg && d.pb === "Yes" ? `<p style="margin:0;font-size:12px;color:var(--muted)">FracTracker reports pushback here but lists no community group or petition link. News coverage may be among the sources below.</p>` : ""}` : ""}
    ${d.src.length ? `<p class="sub" style="margin:12px 0 4px">Sources</p>` + d.src.map(u => `<div><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 70))}</a></div>`).join("") : ""}
    <p style="margin:12px 0 0"><button class="chip" id="o-back" style="font-size:12px">Back to list</button></p>`;
  }
  const items = list => `<div>${list.map(d => `<button class="item" data-id="${d.id}"><b>${esc(d.n || "Unnamed facility")}</b><span>${esc(d.op || "Operator not listed")} · ${esc(d.c)}, ${esc(d.s)} · ${d.mwr ? esc(d.mwr) + " MW" : esc(SHORT[d.sz])}</span></button>`).join("")}</div>`;
  function renderPanel() {
    const panel = document.getElementById("o-panel"), d = data.find(x => x.id === state.sel);
    if (d && match(d)) { panel.innerHTML = facHTML(d); document.getElementById("o-back").onclick = () => { state.sel = null; render(); }; return; }
    const filt = state.lk ? `<p class="sub" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="badge" style="color:var(--ink)">Filter: ${esc(LKN[state.lk])}</span><button class="chip" id="o-lkclear" style="font-size:11px;padding:2px 9px">Clear</button></p>` : "";
    if (state.qlist && state.q) {
      const res = visible.slice().sort(bySize);
      panel.innerHTML = `<h2>${res.length} result${res.length === 1 ? "" : "s"} for “${esc(state.q)}”</h2>${filt}<p class="sub"><button class="chip" id="o-qclear" style="font-size:11px;padding:2px 9px">Clear search</button></p><p class="sub">${res.length ? "Matches on name, operator, tenant, city or county, largest first." : "No facilities match."}</p>${items(res)}`;
      document.getElementById("o-qclear").onclick = () => { const i = document.getElementById("o-f-q"); i.value = ""; state.q = ""; state.qlist = false; render(); };
    } else {
      const top = visible.slice().sort(bySize).slice(0, 25);
      panel.innerHTML = `<h2>Largest facilities shown</h2>${filt}<p class="sub">${visible.length ? `Top ${top.length} of ${fmtN(visible.length)} by size. Click one, or a dot on the map.` : "Nothing matches these filters."}</p>${items(top)}`;
    }
    panel.querySelectorAll(".item").forEach(b => b.onclick = () => select(+b.dataset.id, true));
    const lc = document.getElementById("o-lkclear"); if (lc) lc.onclick = () => pickLegend(state.lk);
  }
  function select(id, fly) {
    state.sel = id; render(); const d = data.find(x => x.id === id);
    if (fly && d) { const k = Math.max(K, 6); svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity.translate(487.5 - d.x * k, 305 - d.y * k).scale(k)); }
  }
  function renderFacts() {
    const v = visible, big = v.filter(d => /Hyperscale|Mega/.test(d.sz)).length;
    const ops = d3.rollups(v.filter(d => d.op), x => x.length, d => d.op).sort((a, b) => b[1] - a[1]);
    document.getElementById("o-facts").innerHTML = [[fmtN(v.length), "operating data centers"], [new Set(v.map(d => d.s)).size, "states"], [big, "hyperscale or mega campuses"], [ops[0] ? esc(ops[0][0]) : "–", `top operator${ops[0] ? ` (${ops[0][1]} sites)` : ""}`]].map(([n, l]) => `<div class="fact"><b>${n}</b><span>${l}</span></div>`).join("");
  }
  const stSel = document.getElementById("o-f-state");
  function renderLedger() {
    const rows = d3.rollups(visible, v => { const ops = d3.rollups(v.filter(d => d.op), x => x.length, d => d.op).sort((a, b) => b[1] - a[1]); return { n: v.length, big: v.filter(d => /Hyperscale|Mega/.test(d.sz)).length, mwn: v.filter(d => d.mw).length, mw: d3.sum(v, d => d.mw || 0), op: ops[0] || null }; }, d => d.s).sort((a, b) => b[1].n - a[1].n);
    document.querySelector("#o-ledger tbody").innerHTML = rows.map(([s, r]) => `<tr class="row" tabindex="0" data-s="${esc(s)}"><td>${esc(STN[s] || s)}</td><td class="n">${r.n}</td><td class="n">${r.big}</td><td class="n">${r.mwn}</td><td class="n">${r.mw ? fmtN(Math.round(r.mw)) : "–"}</td><td>${r.op ? `${opLink(r.op[0])} (${r.op[1]})` : "–"}</td></tr>`).join("");
    document.querySelectorAll("#o-ledger tr.row").forEach(tr => { const go = () => { state.st = tr.dataset.s; state.sel = null; render(); zoomToState(); document.getElementById("o-mapbox").scrollIntoView({ behavior: "smooth", block: "start" }); }; tr.onclick = e => { if (!e.target.closest("a")) go(); }; tr.onkeydown = e => { if (e.key === "Enter") go(); }; });
    sortLedger();
  }
  const sortLedger = makeSortable(document.getElementById("o-ledger"), 1, -1);
  function zoomToState() {
    if (!state.st) { svg.transition().duration(400).call(zoom.transform, d3.zoomIdentity); return; }
    const pts = data.filter(d => d.s === state.st); if (!pts.length) return;
    const [x0, x1] = d3.extent(pts, d => d.x), [y0, y1] = d3.extent(pts, d => d.y);
    const k = Math.min(12, .8 / Math.max((x1 - x0 + 20) / 975, (y1 - y0 + 20) / 610));
    svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity.translate(487.5 - (x0 + x1) / 2 * k, 305 - (y0 + y1) / 2 * k).scale(k));
  }
  function render() {
    stSel.hidden = !state.st; if (state.st) stSel.innerHTML = `State: <b>${esc(STN[state.st] || state.st)}</b> &times;`;
    visible = data.filter(match);
    const sorted = visible.slice().sort((a, b) => (a.pb === "Yes") - (b.pb === "Yes") || SIZES.indexOf(b.sz) - SIZES.indexOf(a.sz));
    dotsG.selectAll("circle").data(sorted, d => d.id).join("circle")
      .attr("class", d => "fac" + (d.lc !== "High" ? " approx" : "")).attr("cx", d => d.x).attr("cy", d => d.y)
      .style("fill", d => d.pb === "Yes" ? "var(--push)" : "var(--base)").attr("fill-opacity", d => d.pb === "Yes" ? .95 : .75);
    dotsG.selectAll("circle").filter(d => d.id === state.sel).raise().style("stroke", "var(--focus)");
    restyle(); delaunay = visible.length ? d3.Delaunay.from(visible, d => d.x, d => d.y) : null;
    renderFacts(); renderPanel(); renderLedger();
  }
  const panel = document.getElementById("o-panel");
  panel.addEventListener("mouseover", e => { const it = e.target.closest && e.target.closest(".item[data-id]"); const id = it ? +it.dataset.id : null; if (id !== hlId) { hlId = id; restyle(); } });
  panel.addEventListener("mouseleave", () => { if (hlId != null) { hlId = null; restyle(); } });
  const tip = document.getElementById("o-tip"), tp = tipper(document.getElementById("o-mapbox"), tip);
  function nearest(e) {
    if (!delaunay) return null;
    const t = d3.zoomTransform(svg.node()), [mx, my] = d3.pointer(e, svg.node()), r = svg.node().getBoundingClientRect(), s = 975 / r.width;
    const [x, y] = t.invert([mx, my]), d = visible[delaunay.find(x, y)];
    return Math.hypot(d.x - x, d.y - y) * t.k / s < 14 ? d : null;
  }
  svg.on("mousemove", e => { const d = nearest(e); if (!d) { tp.hide(); svg.style("cursor", "grab"); return; } svg.style("cursor", "pointer"); tp.show(e, `<b>${esc(d.n || "Unnamed facility")}</b><br>${esc(d.op || "Operator not listed")} · ${esc(d.c)}, ${esc(d.s)}<br>${d.mwr ? esc(d.mwr) + " MW" : esc(SHORT[d.sz])}`); })
    .on("mouseleave", tp.hide).on("click", e => { const d = nearest(e); if (d) select(d.id, false); });
  stSel.onclick = () => { state.st = ""; state.sel = null; render(); zoomToState(); };
  const qi = document.getElementById("o-f-q");
  qi.oninput = e => { state.q = e.target.value.trim(); if (!state.q) state.qlist = false; render(); };
  qi.onkeydown = e => { if (e.key !== "Enter") return; e.preventDefault(); state.q = qi.value.trim(); state.sel = null; state.qlist = !!state.q; render(); if (state.q && visible.length === 1) select(visible[0].id, true); };
  document.getElementById("o-f-push").onchange = e => { state.push = e.target.checked; render(); };
  document.addEventListener("themechange", render);
  const latest = raw.map(d => d.up).filter(Boolean).map(s => { const [m, dd, y] = s.split("/"); return `${y}-${m}-${dd}`; }).sort().pop();
  const lc = k => raw.filter(d => d.lc === k).length, nosz = raw.filter(d => !d.sz || d.sz === "Unknown").length;
  document.getElementById("o-foot").innerHTML = `<p>Map notes: all rows from the “FracTracker Data Centers” sheet with status Operating (${fmtN(raw.length)} facilities: ${lc("High")} with high location confidence, ${lc("Medium")} medium and ${lc("Low")} low; latest record update ${fmtD(latest)}). Dot size follows the sheet’s size class; ${nosz} facilities have no size reported. Reported MW totals use only rows with a single number and skip ranges such as “150-400”.${dropped ? ` ${dropped} facilities fall outside the map projection and are not drawn.` : ""}</p>
  <p>Data source: ${SRC_FT}, Data Centers Identified by FracTracker Alliance (2026), accessed via fractracker.org/data-centers. FracTracker provides the data as is and notes that its list of existing data centers is still being filled in, so this map undercounts operating facilities. Map outlines: U.S. Census Bureau boundaries via <a href="https://github.com/topojson/us-atlas" target="_blank" rel="noopener">us-atlas</a>. Last updated: ${TODAY_LONG}; data refresh on <b>${TODAY_LONG}</b> [FracTracker Alliance: most recent record ${fmtD(A.meta.fractracker_latest)}].</p>`;
  A.opLatest = latest;
  render();
});
