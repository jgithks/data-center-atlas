/* Page 3: Backlash next door */
A.ready.then(() => {
  const D = A.back, s = D.stats, mod = D.models;
  const BANDS = ["Under 25 mi", "25–50 mi", "50–100 mi", "100+ mi"], BT = ["--b0", "--b1", "--b2", "--b3"];
  const proj = d3.geoAlbersUsa().scale(1300).translate([487.5, 305]), P = d => proj([d.lon, d.lat]), MI_PX = 1300 / 3958.8;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmtM = k => { const [y, m] = k.split("-"); return new Date(+y, +m - 1, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" }); };
  const monthsBetween = (a, b) => { const o = []; let [y, m] = a.split("-").map(Number); const [Y, M] = b.split("-").map(Number); while (y < Y || (y === Y && m <= M)) { o.push(`${y}-${String(m).padStart(2, "0")}`); m++; if (m > 12) { m = 1; y++; } } return o; };
  const R = D.rest.filter(r => P(r)), lastMonth = d3.max(R, r => r.d).slice(0, 7);
  const q26 = D.quarters.filter(q => q.q.startsWith("2026"));
  const lagMo = Math.round(s.lag / 30), nPre25 = s.share_in25_pre2025;
  const nOp = D.op.length, nPr = D.pr.length, nR = R.length;
  const far50_2026 = R.filter(r => r.d >= "2026-01-01" && r.band >= 2).length;
  const n2026 = R.filter(r => r.d >= "2026-01-01").length, in25_2026 = R.filter(r => r.d >= "2026-01-01" && r.band === 0).length;
  const far100 = q26.reduce((a, q) => a + q.b[3], 0);
  document.getElementById("b-lede").textContent = `The fight over data centers started in the towns that already host them. In 2026 it broke out of those hubs: ${far50_2026 / n2026 > 0.55 ? "most" : "about half of"} this year’s new restrictions (${pct(far50_2026 / n2026)}) come from places 50 or more miles from any operating data center, and they usually follow a proposal landing nearby.`;
  document.getElementById("b-facts").innerHTML = [
    [`${Math.round(s.med_pre2025)} → ${Math.round(s.med_2026)} mi`, "median distance from a restriction to the nearest operating data center, before 2025 vs. 2026"],
    [pct(s.pre), `of restrictions since mid-2024 came after a proposal within 25 mi (random towns: ${pct(s.nullpre)})`],
    [lagMo + " months", "median gap between a nearby proposal being logged and the restriction"],
    [`${s.rho_pr.toFixed(2)} vs ${s.rho_op.toFixed(2)}`, "how closely states’ restrictions match their proposals vs. their operating data centers (1 = perfect match)"]
  ].map(([n, l]) => `<div class="fact"><b>${n}</b><span>${l}</span></div>`).join("");

  const base = sv => { sv.append("path").attr("class", "land").attr("d", d3.geoPath()(topojson.feature(A.states, A.states.objects.nation))); sv.append("path").attr("class", "states").style("stroke", "var(--stateline)").attr("d", d3.geoPath()(topojson.mesh(A.states, A.states.objects.states, (a, b) => a !== b))); };
  /* ---- Map A ---- */
  const framesA = ["pre", ...monthsBetween("2025-01", lastMonth)], endOf = k => k === "pre" ? "2024-12-31" : k + "-31";
  const svgA = d3.select("#b-mapA"); base(svgA);
  const gH = svgA.append("g"), gR = svgA.append("g"), gP = svgA.append("g"), gL = svgA.append("g"), tA = tipper(document.getElementById("b-tipA").parentNode, document.getElementById("b-tipA"));
  const hubs = D.hubs.filter(h => P(h));
  gH.selectAll("circle").data(D.op.filter(P)).join("circle").attr("class", "halo").attr("r", 25 * MI_PX).attr("cx", d => P(d)[0]).attr("cy", d => P(d)[1]);
  gL.selectAll("text").data(hubs).join("text").attr("class", "hublbl").attr("x", d => P(d)[0] + 10).attr("y", d => P(d)[1] - 8).text(d => `${d.label.replace(/, [A-Z]{2}$/, "")} (${d.n})`);
  const inQ = (d, q) => { if (q === "Before 2025") return d.d < "2025-01-01"; const [y, Q] = q.split(" Q"); return d.d.slice(0, 4) === y && Math.ceil(+d.d.slice(5, 7) / 3) === +Q; };
  const Q = D.quarters; let colsUpdate = () => { };
  function frameA(i, anim) {
    const k = framesA[i], end = endOf(k), shown = R.filter(r => r.d <= end);
    gR.selectAll("circle").data(shown, d => d.loc + d.st).join(en => en.append("circle").attr("class", "rd").attr("cx", d => P(d)[0]).attr("cy", d => P(d)[1]).attr("r", anim && !reduce ? 0 : 4).style("fill", d => css(BT[d.band]))
      .on("mousemove", (ev, d) => tA.show(ev, `<b>${esc(d.loc)}, ${esc(d.st)}</b><br>${esc(d.t)} · ${esc(d.d)}<br>${Math.round(d.dop)} mi from nearest operating site (${esc(d.nop)})`)).on("mouseleave", tA.hide).call(e => anim && !reduce ? e.transition().duration(400).attr("r", 4) : e), up => up.attr("r", 4).style("fill", d => css(BT[d.band])), ex => ex.remove());
    const yr = k === "pre" ? "0000" : k.slice(0, 4) + "-01-01", med = d3.median(shown.filter(r => r.d >= yr && r.d <= end), r => r.dop);
    document.getElementById("b-whenA").textContent = k === "pre" ? "Before 2025" : "Through " + fmtM(k);
    document.getElementById("b-statusA").innerHTML = `<b>${shown.length}</b> restrictions so far · <b>${pct(shown.filter(r => r.band === 0).length / shown.length)}</b> within 25 mi of an operating site · <b>${shown.filter(r => r.band >= 2).length}</b> are 50+ mi away` + (med ? ` · median this year: <b>${Math.round(med)} mi</b>` : "");
    colsUpdate(k === "pre" ? "Before 2025" : `${k.slice(0, 4)} Q${Math.ceil(+k.slice(5, 7) / 3)}`, i === framesA.length - 1, end);
  }
  document.getElementById("b-keyA").innerHTML = BANDS.map((b, i) => `<span data-k="b${i}"><i class="dot" style="width:10px;height:10px;background:var(${BT[i]})"></i>${b} from an operating site</span>`).join("") + `<span data-k="zone"><i class="dot" style="width:12px;height:12px;background:var(--halo);opacity:.35"></i>25-mile zone around an operating site</span>`;
  function legendHover(keyEl, on, off) {
    keyEl.querySelectorAll("[data-k]").forEach(sp => { const k = sp.dataset.k; sp.tabIndex = 0; sp.style.cursor = "pointer";
      const enter = () => { keyEl.querySelectorAll("[data-k]").forEach(o => o.style.opacity = o === sp ? 1 : .45); on(k); }, leave = () => { keyEl.querySelectorAll("[data-k]").forEach(o => o.style.opacity = null); off(); };
      sp.addEventListener("mouseenter", enter); sp.addEventListener("focus", enter); sp.addEventListener("mouseleave", leave); sp.addEventListener("blur", leave); });
  }
  function hubBars() {
    const svg = d3.select("#b-hubs"); svg.selectAll("*").remove();
    const H8 = D.hubs.map((h, i) => ({ ...h, i, name: h.label.replace(/, [A-Z]{2}$/, "") })), W = 380, Hh = 150, m = { t: 4, r: 40, b: 4, l: 150 };
    const y = d3.scaleBand(H8.map(d => d.i), [m.t, Hh - m.b]).padding(.22), x = d3.scaleLinear([0, d3.max(H8, d => d.n)], [m.l, W - m.r]);
    const g = svg.selectAll("g").data(H8).join("g").attr("transform", d => `translate(0,${y(d.i)})`);
    g.append("text").attr("x", m.l - 8).attr("y", y.bandwidth() / 2 + 4).attr("text-anchor", "end").style("fill", "var(--ink)").text(d => d.name);
    g.append("rect").attr("x", m.l).attr("y", y.bandwidth() / 2 - 3.5).attr("height", 7).attr("width", d => x(d.n) - m.l).attr("rx", 2).style("fill", "var(--halo)").attr("fill-opacity", .55);
    g.append("text").attr("class", "v").attr("x", d => x(d.n) + 5).attr("y", y.bandwidth() / 2 + 4).text(d => d.n);
    g.style("cursor", "pointer").on("mouseenter", (e, d) => { gH.selectAll("circle").attr("class", c => c.h === d.i ? "halo" : "halo").style("fill", c => c.h === d.i ? "var(--push)" : null).style("opacity", c => c.h === d.i ? .5 : .01); gR.selectAll("circle").attr("opacity", .1); })
      .on("mouseleave", () => { gH.selectAll("circle").style("fill", null).style("opacity", null); gR.selectAll("circle").attr("opacity", 1); });
  }
  function cols() {
    const svg = d3.select("#b-cols"); svg.selectAll("*").remove();
    const W = 380, H = 240, m = { t: 20, r: 6, b: 42, l: 34 }, maxT = d3.max(Q, q => d3.sum(q.b));
    const x = d3.scaleBand(Q.map(q => q.q), [m.l, W - m.r]).padding(.4), y = d3.scaleLinear([0, Math.ceil(maxT * 1.1 / 20) * 20], [H - m.b, m.t]);
    y.ticks(6).forEach(v => { svg.append("line").attr("class", "ax").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(v)).attr("y2", y(v)); svg.append("text").attr("x", m.l - 4).attr("y", y(v) + 4).attr("text-anchor", "end").text(v); });
    const cg = svg.selectAll("g.col").data(Q).join("g").attr("class", "col");
    cg.each(function (q) { const g = d3.select(this); let acc = 0; q.b.forEach((v, i) => { g.append("rect").attr("class", "seg").datum({ q, i }).attr("x", x(q.q)).attr("width", x.bandwidth()).style("fill", css(BT[i])).attr("y", y(0)).attr("height", 0); }); g.append("text").attr("class", "v t").attr("x", x(q.q) + x.bandwidth() / 2).attr("text-anchor", "middle"); g.append("text").attr("x", x(q.q) + x.bandwidth() / 2).attr("y", H - m.b + 14).attr("text-anchor", "middle").text(q.q === "Before 2025" ? "<2025" : q.q.slice(-2)); });
    ["2025", "2026"].forEach(yr => { const qs = Q.filter(q => q.q.startsWith(yr)); if (qs.length) svg.append("text").attr("x", (x(qs[0].q) + x(qs.at(-1).q) + x.bandwidth()) / 2).attr("y", H - 12).attr("text-anchor", "middle").text(yr); });
    const qi = k => Q.findIndex(q => q.q === k);
    colsUpdate = (cur, all, end) => {
      const ci = qi(cur);
      cg.each(function (q) {
        const j = qi(q.q), g = d3.select(this);
        const vals = all || j < ci ? q.b : j > ci ? q.b.map(() => 0) : q.b.map((_, i) => R.filter(r => r.band === i && r.d <= end && inQ(r, q.q)).length);
        let acc = 0; const tot = d3.sum(vals);
        g.selectAll("rect.seg").each(function (d, i) { const v = vals[i], y0 = acc; acc += v; d3.select(this).attr("y", y(y0 + v)).attr("height", Math.max(0, y(y0) - y(y0 + v))).append("title").text(`${q.q}: ${v} restrictions ${BANDS[i].toLowerCase()} from an operating site`); });
        g.select("text.t").text(tot || "").attr("y", y(tot) - 5);
      });
    };
  }
  /* ---- Map B ---- */
  const framesB = monthsBetween("2024-04", lastMonth), PR = D.pr.filter(p => P(p)), RB = R.filter(r => r.d >= "2024-04-01");
  const svgB = d3.select("#b-mapB"); base(svgB);
  const gLk = svgB.append("g"), gPr = svgB.append("g"), gRb = svgB.append("g"), tB = tipper(document.getElementById("b-tipB").parentNode, document.getElementById("b-tipB"));
  function frameB(i, anim) {
    const k = framesB[i], end = k + "-31", ps = PR.filter(p => p.d <= end), rs = RB.filter(r => r.d <= end);
    gPr.selectAll("rect").data(ps, d => d.n + d.lat + d.lon).join(en => en.append("rect").attr("class", "pd").attr("width", 5).attr("height", 5).attr("transform", d => { const p = P(d); return `translate(${p[0] - 2.5},${p[1] - 2.5}) rotate(45 2.5 2.5)`; }).attr("opacity", .75)
      .on("mousemove", (ev, d) => tB.show(ev, `<b>${esc(d.n || "Proposed project")}</b><br>${esc(d.s)} · ${esc(d.status)}<br>First logged ${esc(d.d)}`)).on("mouseleave", tB.hide), up => up, ex => ex.remove());
    const linked = rs.filter(r => r.pre && r.pla != null && proj([r.plo, r.pla]));
    gLk.selectAll("line").data(linked, d => d.loc + d.st).join(en => en.append("line").attr("class", "link").attr("x1", d => proj([d.plo, d.pla])[0]).attr("y1", d => proj([d.plo, d.pla])[1]).attr("x2", d => P(d)[0]).attr("y2", d => P(d)[1]), up => up, ex => ex.remove());
    gRb.selectAll("circle").data(rs, d => d.loc + d.st).join(en => en.append("circle").attr("class", "rd").attr("cx", d => P(d)[0]).attr("cy", d => P(d)[1]).attr("r", anim && !reduce ? 0 : 4)
      .style("fill", d => css(d.pre ? "--b0" : "--nopre")).style("stroke", d => d.dop >= 100 && d.dpr >= 50 ? css("--ink") : null).style("stroke-width", d => d.dop >= 100 && d.dpr >= 50 ? 1.6 : null)
      .on("mousemove", (ev, d) => tB.show(ev, `<b>${esc(d.loc)}, ${esc(d.st)}</b><br>${esc(d.t)} · ${esc(d.d)}<br>${d.pre ? `${Math.round(d.lag / 30)} months after <i>${esc(d.pn)}</i> was logged nearby` : "No proposal logged within 25 mi beforehand"}`)).on("mouseleave", tB.hide).call(e => anim && !reduce ? e.transition().delay(200).duration(400).attr("r", 4) : e), up => up.attr("r", 4).style("fill", d => css(d.pre ? "--b0" : "--nopre")), ex => ex.remove());
    document.getElementById("b-whenB").textContent = "Through " + fmtM(k);
    document.getElementById("b-statusB").innerHTML = `<b>${ps.length}</b> proposals logged · <b>${rs.length}</b> restrictions passed` + (rs.length ? ` · <b>${pct(rs.filter(r => r.pre).length / rs.length)}</b> came after a nearby proposal` : "");
  }
  /* ---- scatter ---- */
  const SCN = STN;
  function scatter(id, key, label, rho, p) {
    const svg = d3.select("#" + id); svg.selectAll("*").remove();
    const W = 440, H = 380, m = { t: 16, r: 14, b: 44, l: 46 }, st = D.states, xmax = key === "op" ? 300 : 400, ymax = 40;
    const x = d3.scaleSymlog().constant(1).domain([0, xmax]).range([m.l, W - m.r]), y = d3.scaleSymlog().constant(1).domain([0, ymax]).range([H - m.b, m.t]);
    const xt = [0, 1, 3, 10, 30, 100, 300].filter(v => v <= xmax), yt = [0, 1, 3, 10, 30].filter(v => v <= ymax), g = svg.append("g").attr("class", "grid");
    xt.forEach(v => { g.append("line").attr("x1", x(v)).attr("x2", x(v)).attr("y1", m.t).attr("y2", H - m.b); svg.append("text").attr("x", x(v)).attr("y", H - m.b + 14).attr("text-anchor", "middle").text(v); });
    yt.forEach(v => { g.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", y(v)).attr("y2", y(v)); svg.append("text").attr("x", m.l - 6).attr("y", y(v) + 4).attr("text-anchor", "end").text(v); });
    svg.append("text").attr("x", (m.l + W - m.r) / 2).attr("y", H - 8).attr("text-anchor", "middle").text(label);
    svg.append("text").attr("transform", `translate(12,${(m.t + H - m.b) / 2}) rotate(-90)`).attr("text-anchor", "middle").text("Local restrictions");
    const lx = st.map(d => Math.log1p(d[key])), ly = st.map(d => Math.log1p(d.r)), mx = d3.mean(lx), my = d3.mean(ly), bb = d3.sum(lx, (v, i) => (v - mx) * (ly[i] - my)) / d3.sum(lx, v => (v - mx) ** 2), aa = my - bb * mx;
    const r2 = 1 - d3.sum(lx, (v, i) => (ly[i] - (aa + bb * v)) ** 2) / d3.sum(ly, v => (v - my) ** 2);
    const xs = d3.range(0, 1.0001, .02).map(t => Math.expm1(t * Math.log1p(xmax)));
    svg.append("path").attr("d", d3.line()(xs.map(v => [x(v), y(Math.min(ymax, Math.expm1(aa + bb * Math.log1p(v))))]))).attr("fill", "none").style("stroke", "var(--ink)").attr("stroke-width", 1.6).attr("stroke-dasharray", "5 4").attr("opacity", .7);
    const wrap = document.getElementById("b-scw" + id.slice(-1)), tip = document.getElementById("b-sctip" + id.slice(-1));
    const dots = svg.append("g").selectAll("circle").data(st).join("circle").attr("cx", d => x(d[key])).attr("cy", d => y(d.r)).attr("r", 4.5).style("fill", css(key === "op" ? "--b1" : "--push")).attr("fill-opacity", .8).style("stroke", "var(--surface)").attr("tabindex", 0).style("cursor", "pointer");
    const show = (d, el) => { dots.attr("fill-opacity", e => e === d ? 1 : .25); tip.innerHTML = `<b>${esc(SCN[d.s] || d.s)}</b><br>${d.r} local restrictions<br>${d.op} operating data centers<br>${d.pr} proposed projects`; tip.hidden = false; const r = wrap.getBoundingClientRect(), b = el.getBoundingClientRect(); let lx2 = b.left - r.left + 14; if (lx2 > r.width - 200) lx2 = b.left - r.left - 200; tip.style.left = lx2 + "px"; tip.style.top = Math.max(0, b.top - r.top - 8) + "px"; };
    dots.on("mouseenter", function (e, d) { show(d, this); }).on("focus", function (e, d) { show(d, this); }).on("mouseleave blur", () => { dots.attr("fill-opacity", .8); tip.hidden = true; });
    // labels for the biggest or most notable states, placed where they don't collide
    const hl = new Set(["VA", "TX", "MI", "KS", "NC", "WI", "GA", "OH", "IL", "TN", "FL", "PA", "WA"]), boxes = st.map(d => ({ x0: x(d[key]) - 5, x1: x(d[key]) + 5, y0: y(d.r) - 5, y1: y(d.r) + 5, own: d }));
    boxes.push({ x0: W - m.r - 190, x1: W - m.r, y0: H - m.b - 50, y1: H - m.b });
    const hit = (a, b) => a.x0 < b.x1 + 3 && a.x1 > b.x0 - 3 && a.y0 < b.y1 + 2 && a.y1 > b.y0 - 2, placed = [];
    st.filter(d => hl.has(d.s)).sort((a, b) => b.r + b[key] - a.r - a[key]).forEach(d => {
      const px = x(d[key]), py = y(d.r), w = d.s.length * 6.6 + 2;
      for (const [tx, ty, an] of [[px + 7, py + 4, "start"], [px - 7, py + 4, "end"], [px, py - 8, "middle"], [px, py + 15, "middle"]]) {
        const x0 = an === "start" ? tx : an === "end" ? tx - w : tx - w / 2, b = { x0, x1: x0 + w, y0: ty - 9, y1: ty + 1 };
        if (b.x0 < m.l || b.x1 > W - m.r || b.y0 < m.t - 4 || b.y1 > H - m.b) continue; if (boxes.some(o => o.own !== d && hit(b, o))) continue; boxes.push(b); placed.push({ d, tx, ty, an }); break;
      }
    });
    svg.append("g").style("pointer-events", "none").selectAll("text").data(placed).join("text").attr("class", "slbl").attr("x", d => d.tx).attr("y", d => d.ty).attr("text-anchor", d => d.an).style("font", "600 10.5px var(--f)").text(d => d.d.s);
    [[`trend explains ${Math.round(r2 * 100)}% of the differences`, 38], [`match score: ${rho.toFixed(2)} out of 1`, 24], [p < .001 ? "very unlikely to be chance" : p < .05 ? "unlikely to be chance" : "could be chance", 10]].forEach(([t, o], i) => svg.append("text").attr("class", "note").attr("x", W - m.r - 6).attr("y", H - m.b - o).attr("text-anchor", "end").style("font", i === 1 ? "600 13px var(--f)" : "11px var(--m)").text(t));
  }
  /* ---- forest ---- */
  const pc = v => (v >= 1 ? "+" : "−") + Math.abs(Math.round((v - 1) * 100)) + "%";
  function forest() {
    const r2 = (cols, rows = D.states) => { const y = rows.map(d => Math.log1p(d.r)), X = rows.map(d => [1, ...cols.map(c => Math.log1p(d[c]))]); const n = X.length, k = X[0].length; const A2 = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => d3.sum(X, r => r[i] * r[j]))), b = Array.from({ length: k }, (_, i) => d3.sum(X, (r, t) => r[i] * y[t])); for (let i = 0; i < k; i++) { let piv = i; for (let j = i + 1; j < k; j++) if (Math.abs(A2[j][i]) > Math.abs(A2[piv][i])) piv = j;[A2[i], A2[piv]] = [A2[piv], A2[i]];[b[i], b[piv]] = [b[piv], b[i]]; for (let j = i + 1; j < k; j++) { const f = A2[j][i] / A2[i][i]; for (let l = i; l < k; l++) A2[j][l] -= f * A2[i][l]; b[j] -= f * b[i]; } } const beta = Array(k).fill(0); for (let i = k - 1; i >= 0; i--) beta[i] = (b[i] - d3.sum(d3.range(i + 1, k), j => A2[i][j] * beta[j])) / A2[i][i]; const my = d3.mean(y); return 1 - d3.sum(X, (r, t) => (y[t] - d3.sum(r, (v, i) => v * beta[i])) ** 2) / d3.sum(y, v => (v - my) ** 2); };
    const R_op = r2(["op"]), R_pr = r2(["pr"]), R_both = r2(["op", "pr"]), P0 = v => Math.round(v * 100) + "%";
    const FP = [{ g: "Each predictor alone" }, { k: "Operating data centers", ...mod.op_alone, c: "--b1", ex: P0(R_op) }, { k: "Proposed projects", ...mod.pr_alone, c: "--push", ex: P0(R_pr) }, { g: "Both together (main model)", ex: P0(R_both) + " combined" }, { k: "Operating data centers", ...mod.op, c: "--b1", main: 1, ex: R_both - R_pr < .005 ? "adds <1%" : "adds " + P0(R_both - R_pr) }, { k: "Proposed projects", ...mod.pr, c: "--push", main: 1, ex: "adds " + P0(R_both - R_op) }, { g: "Both together, without Virginia and Texas" }, { k: "Operating data centers", ...mod.op_noVATX, c: "--b1" }, { k: "Proposed projects", ...mod.pr_noVATX, c: "--push" }];
    A.R2 = { op: R_op, pr: R_pr, both: R_both };
    const svg = d3.select("#b-forest"); svg.selectAll("*").remove();
    const W = 870, H = 300, m = { t: 30, r: 330, b: 34, l: 200 }, rowH = (H - m.t - m.b) / FP.length, x = d3.scaleLog([0.7, 2.6], [m.l, W - m.r]);
    [0.75, 1, 1.5, 2].forEach(v => { svg.append("line").attr("x1", x(v)).attr("x2", x(v)).attr("y1", m.t - 8).attr("y2", H - m.b).style("stroke", v === 1 ? "var(--ink)" : "var(--line)").attr("stroke-dasharray", v === 1 ? "3 3" : null); svg.append("text").attr("x", x(v)).attr("y", H - m.b + 16).attr("text-anchor", "middle").text(v === 1 ? "1" : "×" + v); });
    svg.append("text").attr("x", x(1) - 6).attr("y", m.t - 14).attr("text-anchor", "end").text("← fewer"); svg.append("text").attr("x", x(1) + 6).attr("y", m.t - 14).text("more restrictions →"); svg.append("text").attr("x", W - m.r + 16).attr("y", m.t - 14).text("Per doubling (95% range)"); svg.append("text").attr("x", W - m.r + 235).attr("y", m.t - 14).text("Explains");
    FP.forEach((r, i) => {
      const yy = m.t + rowH * (i + .5);
      if (r.g) { svg.append("text").attr("class", "grp").attr("x", 8).attr("y", yy + 4).text(r.g); if (r.ex) svg.append("text").attr("x", W - m.r + 235).attr("y", yy + 4).text(r.ex); return; }
      if (r.ex) svg.append("text").attr("class", "val").attr("x", W - m.r + 235).attr("y", yy + 4).attr("font-weight", r.main ? 600 : 400).text(r.ex);
      svg.append("text").attr("class", "lab").attr("x", 22).attr("y", yy + 4).attr("font-weight", r.main ? 600 : 400).text(r.k);
      svg.append("line").attr("x1", x(r.lo)).attr("x2", x(Math.min(r.hi, 2.6))).attr("y1", yy).attr("y2", yy).style("stroke", css(r.c)).attr("stroke-width", r.main ? 3 : 2);
      svg.append("rect").attr("x", x(r.e) - 5).attr("y", yy - 5).attr("width", 10).attr("height", 10).style("fill", css(r.c));
      svg.append("text").attr("class", "val").attr("x", W - m.r + 16).attr("y", yy + 4).attr("font-weight", r.main ? 600 : 400).text(`${pc(r.e)}  (${pc(r.lo)} to ${pc(r.hi)})`);
    });
    document.getElementById("b-forest").setAttribute("aria-label", "Forest plot: each doubling of proposals goes with " + pc(mod.pr.e) + " restrictions; operating data centers " + pc(mod.op.e));
  }
  /* ---- text ---- */
  const pFmt = p => p < .001 ? "p < 0.001" : "p = " + p.toFixed(2);
  const m5 = D.states.filter(d => ["MI", "NC"].includes(d.s));
  document.getElementById("b-fp-sub").innerHTML = `We compared all 50 states to see what best predicts how many local restrictions a state has: how many data centers it already runs, or how many new ones are being proposed. Each square shows how much restrictions go up when that number doubles; the line through it is the likely range. A square right of the dotted line means more restrictions; one sitting on the line means no effect. Looked at alone, both seem to matter, because states with many data centers also get many proposals (the two are correlated at r = ${mod.corr_op_pr.toFixed(2)}). Side by side, only proposals still count.`;
  { const MI = D.states.find(d => d.s === "MI"), NC = D.states.find(d => d.s === "NC"); document.getElementById("b-fpnotes").innerHTML = [`<b>Looked at alone,</b> both seem to matter, because states with many data centers also get many new proposals.`, `<b>Compared side by side,</b> only proposals still count. States with the same number of proposals have about the same number of restrictions, however many data centers they already have.`, `<b>Example:</b> Michigan and North Carolina each have ${MI.pr} proposals and about ${MI.r}–${NC.r} restrictions, even though North Carolina has ${Math.round(NC.op / MI.op)} times as many operating data centers.`, `<b>Why:</b> a moratorium can only stop what isn’t built yet, so towns react to the next project.`, `<b>Hubs still matter indirectly:</b> they attract the proposals that spark the backlash.`].map(t => `<li>${t}</li>`).join(""); }
  document.getElementById("b-eqdefs").innerHTML = `<p><b>β<sub>0</sub> = ${mod.b0.toFixed(2)}.</b> A state with no operating or proposed sites is expected to have about ${Math.exp(mod.b0).toFixed(1)} restrictions.</p><p><b>β<sub>1</sub> = ${Math.log(mod.op.e).toFixed(2)}</b> (operating, with proposals held fixed): ${pc(mod.op.e)} per doubling, range ${pc(mod.op.lo)} to ${pc(mod.op.hi)} (${pFmt(mod.op.p)}).</p><p><b>β<sub>2</sub> = ${Math.log(mod.pr.e).toFixed(2)}</b> (proposed, with operating held fixed): ${pc(mod.pr.e)} per doubling, range ${pc(mod.pr.lo)} to ${pc(mod.pr.hi)} (${pFmt(mod.pr.p)}).</p><p><b>α = ${mod.alpha.toFixed(2)}.</b> Spread: the variance is μ + αμ², so states can differ more than pure chance allows. At α = 0 this would be a plain Poisson count model. Log base 2 makes one step equal a doubling; adding 1 keeps states with zero in the model.</p>`;
  const bandsLast = D.quarters.reduce((a, q) => a.map((v, i) => v + q.b[i]), [0, 0, 0, 0]);
  const cities = (() => { const far = R.filter(r => r.dop >= 100 && r.dpr >= 50); const c = d3.rollups(far, v => v.length, r => r.st).sort((a, b) => b[1] - a[1]); return { n: far.length, top: c.slice(0, 4) }; })();
  document.getElementById("b-explain").innerHTML = `<p>Local restrictions are mostly reactions to specific projects. A developer files for a rezoning or buys farmland, neighbors organize, and within months the town or county pauses or limits data centers. The project nearby, not the data centers already running in the region, is what tips a community into action.</p><ul>
  <li><b>Proposals come first.</b> ${pct(s.pre)} of restrictions since mid-2024 followed a project logged within 25 miles, compared with ${pct(s.nullpre)} for random towns on the same dates.</li>
  <li><b>The lag is short.</b> The typical gap between a nearby proposal being logged and a restriction passing is about ${lagMo} months.</li>
  <li><b>Proposals cluster around hubs.</b> ${pct(s.prop_in25)} of proposed sites are within 25 miles of an operating data center (median ${Math.round(s.prop_med_dist)} miles), and states with more data centers get more proposals (r = ${mod.corr_op_pr.toFixed(2)}). That overlap is why existing hubs <i>look</i> like they drive backlash.</li>
  <li><b>The spillover is the flashpoint.</b> New campuses push past the hub’s edge into farmland and small towns, and that ring, 25 to 50 miles from a hub, is the one distance band where restrictions clearly beat chance (${pct(s.band_rest[1])} of restrictions vs. ${pct(s.band_pool[1])} of random places).</li></ul>`;
  document.getElementById("b-out").innerHTML = `<div class="caveat"><b>Outliers.</b> ${cities.n} restrictions are 100+ miles from any operating data center <i>and</i> 50+ miles from any logged proposal, outlined in black on the map${cities.top.length ? `; the most are in ${cities.top.map(([st, n]) => `${esc(st)} (${n})`).join(", ")}` : ""}. With no project nearby, these look less like local reactions and more like contagion: places acting preemptively as the nationwide backlash spreads through news, state politics and organizing networks.</div><div class="caveat"><b>Caveat:</b> some outliers may reflect incomplete or inaccurate data rather than real distance. FracTracker’s list is still being built, so restrictions in places with few listed operating sites can look farther from data centers than they are. Proposals logged late, placed at the wrong location, or never logged would have the same effect.</div>`;
  document.getElementById("b-take").innerHTML = [
    `<b>Next door first.</b> Before 2025, ${nPre25[0]} of ${nPre25[1]} restrictions were within 25 miles of an operating data center. Their median distance was ${Math.round(s.med_pre2025)} miles.`,
    `<b>Then the fan-out.</b> In 2026 the count jumped to ${n2026} (through ${fmtD(d3.max(R, r => r.d))}), and the share inside a 25-mile zone fell to ${pct(in25_2026 / n2026)}. 2026’s median distance is ${Math.round(s.med_2026)} miles; ${far100} of this year’s restrictions are 100+ miles from any operating site.`,
    `<b>Proposals light the fuse.</b> ${pct(s.pre)} of restrictions since mid-2024 came after FracTracker logged a project within 25 miles, compared with ${pct(s.nullpre)} for random towns on the same dates. The typical gap is about ${lagMo} months.`,
    `<b>Across states, the pipeline matters, not the installed base.</b> States’ restriction counts match their proposal counts more closely (match score ${s.rho_pr.toFixed(2)} out of 1) than their operating data centers (${s.rho_op.toFixed(2)}). Side by side, each doubling of proposed projects goes with ${pc(mod.pr.e)} restrictions, while operating data centers add little once proposals are counted (${pc(mod.op.e)}, ${pFmt(mod.op.p)}), and that holds without Virginia and Texas.`,
    `<b>Caution.</b> These are associations among 50 states and ${nR} places, not proof of cause, and some gaps may come from FracTracker’s incomplete lists.`].map(t => `<li>${t}</li>`).join("");
  document.getElementById("b-method").innerHTML = `Restrictions: ${A.pols.length} passed or enacted local policies from the Data Center Policy Database, collapsed to ${nR} places and located at the town that passed them (${s.n_town_places}) or at the county center (${nR - s.n_town_places}); a place’s date is its earliest action. Data centers: ${nOp} operating sites and ${nPr} proposed, approved, suspended, expanding, pre-proposal or cancelled projects from FracTracker Alliance. Distances are straight-line (haversine) miles. Hub zones are 25-mile circles around operating sites; hubs group sites chained within 25 miles of each other. A proposal’s date is when FracTracker first logged it (tracking began in April 2024), which can lag the public announcement, so “proposal first” is a conservative test. The random-town baseline uses 3,000 U.S. places with 1,000+ residents (GeoNames, CC BY 4.0) given the same dates as the restrictions (averaged over 20 draws). States are compared with Spearman rank correlation and a negative binomial regression. FracTracker lists few or no operating sites in some states, so distances there are overstated. These are associations, not proof of cause.`;
  document.getElementById("b-foot").innerHTML = `<p>Data sources: local restrictions from ${SRC_PD} (Bridges et al., 2026, <a href="https://doi.org/10.17613/PVSTG-4A775" target="_blank" rel="noopener">doi.org/10.17613/PVSTG-4A775</a>); operating and proposed data centers from ${SRC_FT} (data provided by FracTracker Alliance, 2026); town locations from GeoNames (CC BY 4.0); county outlines from the U.S. Census Bureau via us-atlas. Last updated: ${TODAY_LONG}; data refresh on <b>${TODAY_LONG}</b> [FracTracker Alliance: most recent record ${fmtD(A.meta.fractracker_latest)}; Data Center Policy Database: most recent record ${fmtD(A.meta.policies_latest)}].</p>`;
  const drawAll = () => { forest(); hubBars(); cols(); scatter("b-sc1", "op", "Operating data centers (FracTracker)", s.rho_op, s.p_op); scatter("b-sc2", "pr", "Proposed projects (FracTracker)", s.rho_pr, s.p_pr); frameA(+document.getElementById("b-sliderA").value, false); frameB(+document.getElementById("b-sliderB").value, false); };
  hubBars(); cols();
  player(document.getElementById("b-playA"), document.getElementById("b-sliderA"), framesA.length, frameA);
  player(document.getElementById("b-playB"), document.getElementById("b-sliderB"), framesB.length, frameB);
  scatter("b-sc1", "op", "Operating data centers (FracTracker)", s.rho_op, s.p_op); scatter("b-sc2", "pr", "Proposed projects (FracTracker)", s.rho_pr, s.p_pr); forest();

  /* legend and column hovers highlight the maps */
  legendHover(document.getElementById("b-keyA"), k => {
    if (k === "zone") { gH.selectAll("circle").style("fill", "var(--push)").style("opacity", .3); gR.selectAll("circle").attr("opacity", .15); return; }
    const b = +k.slice(1); gR.selectAll("circle").attr("opacity", r => r.band === b ? 1 : .08).attr("r", r => r.band === b ? 5.5 : 4); gR.selectAll("circle").filter(r => r.band === b).raise();
  }, () => { gH.selectAll("circle").style("fill", null).style("opacity", null); gR.selectAll("circle").attr("opacity", 1).attr("r", 4); });
  legendHover(document.getElementById("b-keyB"), k => {
    const isR = r => k === "pre" ? r.pre : k === "nopre" ? !r.pre : k === "far" ? (r.dop >= 100 && r.dpr >= 50) : false;
    gPr.selectAll("rect").attr("opacity", k === "prop" || k === "link" ? .95 : .08); gLk.selectAll("line").attr("opacity", k === "link" ? 1 : k === "pre" ? .6 : .05).attr("stroke-width", k === "link" ? 1.8 : null);
    gRb.selectAll("circle").attr("opacity", r => isR(r) ? 1 : (k === "link" && r.pre ? 1 : .08)).attr("r", r => isR(r) ? 5.5 : 4); gRb.selectAll("circle").filter(isR).raise();
  }, () => { gPr.selectAll("rect").attr("opacity", .75); gLk.selectAll("line").attr("opacity", null).attr("stroke-width", null); gRb.selectAll("circle").attr("opacity", 1).attr("r", 4); });
  d3.select("#b-cols").on("mouseover", e => { const d = e.target.__data__; if (!e.target.classList.contains("seg") || !d || !d.q) return; d3.selectAll("#b-cols .seg").attr("opacity", x => x === d ? 1 : .35); gR.selectAll("circle").each(function (r) { const hit = r.band === d.i && inQ(r, d.q.q); d3.select(this).attr("opacity", hit ? 1 : .08).attr("r", hit ? 6 : 4).style("stroke", hit ? "var(--ink)" : null); }); })
    .on("mouseout", e => { if (!e.target.classList.contains("seg")) return; d3.selectAll("#b-cols .seg").attr("opacity", 1); gR.selectAll("circle").attr("opacity", 1).attr("r", 4).style("stroke", null); });
  document.addEventListener("themechange", drawAll);
});
