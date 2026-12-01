/* Lab 10 page logic: reads window.LAB_DATA.lab10 (data.js), merges browser-local entries for the
   Week 2 printout values, computes Table 10.4, the least-squares fit, [X_U] and %Er, and draws the plot.
   No synthetic data: anything not entered stays PENDING. */
(function () {
  "use strict";
  const D = window.LAB_DATA && window.LAB_DATA.lab10;
  const $ = id => document.getElementById(id);
  const ro = $("readout");
  if (!D) { ro.textContent = "ERROR: data.js did not load (window.LAB_DATA.lab10 missing)"; return; }
  $("repo-link").href = "https://github.com/" + (window.REPO || "");

  // ---------- documents (from docs.js) ----------
  const DOCS = window.LAB10_DOCS || [];
  $("docs-grid").innerHTML = DOCS.map(d => {
    const file = d.path.split("/").pop();
    const tag = d.vis === "public" ? '<span class="st ok">published</span>' : '<span class="st local">local only</span>';
    return `<div class="panel doc">${tag}<span class="name">${d.name}</span><span class="file">${d.path.replace("../../", "")}</span>
      <div class="acts"><a class="btn" href="viewer.html?d=${d.key}">View ◉</a><a class="btn" href="${d.path}" download="${file}">Download ⤓</a></div></div>`;
  }).join("") || '<p class="note warn">docs.js did not load.</p>';
  // On a served site (GitHub Pages), local-only files are absent: say so instead of offering a dead Download.
  if (location.protocol !== "file:") {
    [...$("docs-grid").children].forEach((card, i) => {
      const d = DOCS[i]; if (!d || d.vis === "public") return;
      fetch(d.path, { method: "HEAD", cache: "no-cache" }).then(r => r.ok).catch(() => false).then(ok => {
        if (ok) return;
        card.querySelector(".acts").innerHTML = '<span class="st pend">not on this site</span>';
        card.insertAdjacentHTML("beforeend", '<span class="file">open from your local copy: <code>python serve.py</code></span>');
      });
    });
  }

  const LS_KEY = "chem181.lab10.printout.v1";
  const fmt = (v, d) => (v === null || v === undefined || Number.isNaN(v)) ? "—" : Number(v).toFixed(d);
  const num = s => { if (s === "" || s === null || s === undefined) return null; const v = Number(String(s).trim()); return Number.isFinite(v) ? v : null; };
  const P = D.stdPrep;

  // ---------- derived standard prep ----------
  const stockPpm = P.massNaF_g * (P.mmF / P.mmNaF) * 1000 / P.stockVol_L;  // mg/L
  const S = stockPpm / P.dilution;

  // ---------- browser-local overrides for printout values ----------
  let local = {};
  try { local = JSON.parse(localStorage.getItem(LS_KEY) || "{}") || {}; } catch (e) { local = {}; }
  const saveLocal = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(local)); setSaveState(); } catch (e) { $("save-state").textContent = "not saved (storage unavailable)"; } };
  const val = (m, k) => (local[m] && local[m][k] !== undefined) ? local[m][k] : (D.set.find(r => r.member === m)[k]);
  const trueVal = () => (local.trueConcPpm !== undefined) ? local.trueConcPpm : D.trueConcPpm;
  function setSaveState() {
    const n = Object.keys(local).length;
    const el = $("save-state");
    el.className = "st " + (n ? "local" : "ok");
    el.textContent = n ? "browser-local edits present" : "matches data.js";
  }

  // ---------- Table 10.1 ----------
  const prepRows = [
    ["Target NaF mass (pre-lab)", fmt(P.targetMassNaF_g, 4) + " g", "ok", "worksheet part 1 calc"],
    ["Actual NaF mass", fmt(P.massNaF_g, 4) + " g", "ok", "analytical balance, week 1"],
    ["Stock volume", fmt(P.stockVol_L * 1000, 2) + " mL", "ok", "100 mL volumetric flask"],
    ["Stock [F⁻]", fmt(stockPpm, 1) + " ppm", "ok", "m·(M_F/M_NaF)/V"],
    ["Dilution", "1 : " + P.dilution, "ok", "1.00 mL → 100.00 mL"],
    ["Standard [S]", fmt(S, 3) + " ppm", "ok", "stock / 100"]
  ];
  $("t-prep").querySelector("tbody").innerHTML = prepRows.map(r =>
    `<tr><td>${r[0]}</td><td class="num">${r[1]}</td><td><span class="st ${r[2]}">recorded</span></td><td class="src">${r[3]}</td></tr>`).join("");

  // ---------- Tables 10.2/10.3 with inputs ----------
  const tb = $("t-set").querySelector("tbody");
  tb.innerHTML = D.set.map(r => `<tr>
      <td><b>${r.member}</b></td><td class="num">${r.slot}</td><td class="num">${fmt(r.Vu, 2)}</td><td class="num">${fmt(r.Vs, 2)}</td><td class="num">${fmt(r.Vt, 2)}</td>
      <td><input data-m="${r.member}" data-k="elutionMin" inputmode="decimal" placeholder="pending" aria-label="${r.member} fluoride elution time, minutes"></td>
      <td><input data-m="${r.member}" data-k="peakArea" inputmode="decimal" placeholder="pending" aria-label="${r.member} fluoride peak area, microsiemens minutes"></td></tr>`).join("");
  function fillInputs() {
    tb.querySelectorAll("input").forEach(inp => { const v = val(inp.dataset.m, inp.dataset.k); inp.value = v === null ? "" : v; });
    const t = trueVal(); $("in-true").value = t === null ? "" : t;
  }
  tb.addEventListener("input", e => {
    const inp = e.target; if (!inp.dataset.m) return;
    const v = num(inp.value);
    inp.style.borderColor = (inp.value.trim() !== "" && v === null) ? "var(--ares)" : "";
    local[inp.dataset.m] = local[inp.dataset.m] || {};
    local[inp.dataset.m][inp.dataset.k] = v;
    saveLocal(); compute();
  });
  $("in-true").addEventListener("input", e => { local.trueConcPpm = num(e.target.value); saveLocal(); compute(); });
  $("b-reset").addEventListener("click", () => { local = {}; saveLocal(); fillInputs(); compute(); });
  $("b-copy").addEventListener("click", () => {
    const lines = D.set.map(r => `    { member: "${r.member}",${" ".repeat(3 - r.member.length)}slot: ${r.slot}, Vu: ${fmt(r.Vu, 2)}, Vs: ${fmt(r.Vs, 2)}, Vt: ${fmt(r.Vt, 2)}, elutionMin: ${val(r.member, "elutionMin") ?? "null"}, peakArea: ${val(r.member, "peakArea") ?? "null"} }`);
    const txt = "  set: [\n" + lines.join(",\n") + "\n  ],\n\n  trueConcPpm: " + (trueVal() ?? "null");
    const done = ok => { $("save-state").className = "st " + (ok ? "ok" : "pend"); $("save-state").textContent = ok ? "copied: paste into data.js" : "copy failed: see console"; if (!ok) console.log(txt); };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => done(true), () => done(false)); else done(false);
  });

  // ---------- compute ----------
  function linfit(xs, ys) {
    const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
    const m = sxy / sxx, b = my - m * mx;
    return { m, b, r2: (sxy * sxy) / (sxx * syy) };
  }
  const setV = (key, html, pend) => document.querySelectorAll(`[data-v="${key}"]`).forEach(el => { el.innerHTML = html; el.classList.toggle("pend", !!pend); });

  function compute() {
    const rows = D.set.map(r => {
      const I = num(val(r.member, "peakArea"));
      return { ...r, I, X: S * r.Vs / r.Vu, Y: I === null ? null : I * r.Vt / r.Vu };
    });
    const nA = rows.filter(r => r.I !== null).length;
    const nE = rows.filter(r => num(val(r.member, "elutionMin")) !== null).length;

    $("t-xy").querySelector("tbody").innerHTML = rows.map((r, i) => {
      const tag = i === 0 ? "U" : String(i);
      return `<tr><td><b>X<sub>${tag}</sub></b></td><td class="num">${fmt(r.X, 4)}</td><td><b>Y<sub>${tag}</sub></b></td><td class="num">${r.Y === null ? '<span class="st pend">pending</span>' : fmt(r.Y, 4)}</td></tr>`;
    }).join("");

    let fit = null, xu = null, er = null;
    if (nA === 4) {
      fit = linfit(rows.map(r => r.X), rows.map(r => r.Y));
      xu = Math.abs(-fit.b / fit.m);
      const t = num(trueVal());
      if (t !== null && t !== 0) er = (xu - t) / t * 100;
    }

    // flow-chart value chips
    setV("target", `target ${fmt(P.targetMassNaF_g, 4)} g NaF`);
    setV("mass", `m<sub>NaF</sub> = ${fmt(P.massNaF_g, 4)} g`);
    setV("stock", `stock = ${fmt(stockPpm, 1)} ppm`);
    setV("std", `[S] = ${fmt(S, 3)} ppm`);
    setV("slots", D.set.map(r => `${r.member}→${r.slot}`).join(" · "));
    setV("areas", nA === 4 ? rows.map(r => `${r.member} ${fmt(r.I, 4)}`).join(" · ") : `peak areas ${nA}/4 · elution ${nE}/4: PENDING`, nA < 4);
    setV("xs", "X = " + rows.map(r => fmt(r.X, 3)).join(" / ") + " ppm");
    setV("fit", fit ? `Y = ${fmt(fit.m, 4)} X + ${fmt(fit.b, 4)}` : "fit: PENDING", !fit);
    setV("r2", fit ? `R² = ${fmt(fit.r2, 4)}` : "R²: PENDING", !fit);
    setV("xu", xu !== null ? `[X<sub>U</sub>] = ${fmt(xu, 3)} ppm` : "[X<sub>U</sub>]: PENDING", xu === null);
    setV("er", er !== null ? `%E<sub>r</sub> = ${fmt(er, 2)}%` : "%E<sub>r</sub>: PENDING", er === null);

    // result panel
    $("result").innerHTML = fit
      ? `Fit: Y = ${fmt(fit.m, 4)}·X + ${fmt(fit.b, 4)} &nbsp; R² = ${fmt(fit.r2, 4)}<br>x-intercept = ${fmt(-fit.b / fit.m, 4)} ppm<br><b>[X<sub>U</sub>] = ${fmt(xu, 3)} ppm</b>` +
        (er !== null ? `<br>true = ${fmt(num(trueVal()), 3)} ppm · %E<sub>r</sub> = ${fmt(er, 2)}%` : `<br><span class="st pend">%Er pending true value</span>`)
      : `<span class="st pend">pending</span> &nbsp; Peak areas entered: ${nA}/4. The fit, [X<sub>U</sub>] and %E<sub>r</sub> appear once all four are in.`;

    drawPlot(rows, fit, xu);
    ro.textContent = `Unknown ${D.unknown} · [S] = ${fmt(S, 3)} ppm · slots ${D.set.map(r => r.slot).join("/")} · peak areas ${nA}/4 · ` +
      (xu !== null ? `[X_U] = ${fmt(xu, 3)} ppm` : "work-up PENDING");
  }

  // ---------- SVG plot ----------
  function niceStep(span, n) { const raw = span / n, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p; }
  function drawPlot(rows, fit, xu) {
    const svg = $("plot"), W = 640, H = 440, L = 78, R = 24, T = 40, B = 64;
    const pts = rows.filter(r => r.Y !== null);
    const xmaxD = Math.max(...rows.map(r => r.X));
    const xminD = xu !== null ? -xu : 0;
    let x0 = Math.min(0, xminD), x1 = xmaxD;
    const xpad = (x1 - x0) * 0.08; x0 -= (x0 < 0 ? xpad : 0); x1 += xpad;
    let y1 = pts.length ? Math.max(...pts.map(p => p.Y)) * 1.25 : 1, y0 = 0;
    const sx = x => L + (x - x0) / (x1 - x0) * (W - L - R), sy = y => H - B - (y - y0) / (y1 - y0) * (H - T - B);
    let g = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
    const xs = niceStep(x1 - x0, 6), ys = niceStep(y1 - y0, 5);
    for (let v = Math.ceil(x0 / xs) * xs; v <= x1 + 1e-12; v += xs) {
      const X = sx(v); g += `<line x1="${X}" y1="${T}" x2="${X}" y2="${H - B}" stroke="#eee"/><text x="${X}" y="${H - B + 18}" font-size="12" text-anchor="middle" font-family="Share Tech Mono, monospace" fill="#3a4a55">${+v.toFixed(3)}</text>`;
    }
    if (pts.length) for (let v = 0; v <= y1 + 1e-12; v += ys) {
      const Y = sy(v); g += `<line x1="${L}" y1="${Y}" x2="${W - R}" y2="${Y}" stroke="#eee"/><text x="${L - 8}" y="${Y + 4}" font-size="12" text-anchor="end" font-family="Share Tech Mono, monospace" fill="#3a4a55">${+v.toFixed(4)}</text>`;
    }
    g += `<line x1="${sx(x0)}" y1="${sy(0)}" x2="${W - R}" y2="${sy(0)}" stroke="#0d1a22" stroke-width="1.5"/>`;
    g += `<line x1="${sx(0)}" y1="${T}" x2="${sx(0)}" y2="${H - B}" stroke="#0d1a22" stroke-width="1.5"/>`;
    g += `<text x="${(L + W - R) / 2}" y="${H - 16}" font-size="13" text-anchor="middle" font-family="Segoe UI, Arial">Relative standard concentration [S](V_S/V_U) (ppm)</text>`;
    g += `<text transform="translate(18 ${(T + H - B) / 2}) rotate(-90)" font-size="13" text-anchor="middle" font-family="Segoe UI, Arial">Relative signal intensity I(V_T/V_U) (µS·min)</text>`;
    g += `<text x="${L}" y="24" font-size="14" font-family="Orbitron, Segoe UI" font-weight="700" fill="#0d1a22">STANDARD ADDITION · F⁻ · UNKNOWN ${D.unknown}</text>`;
    if (fit) {
      g += `<line x1="${sx(-xu)}" y1="${sy(0)}" x2="${sx(xmaxD + xpad * 0.5)}" y2="${sy(fit.m * (xmaxD + xpad * 0.5) + fit.b)}" stroke="#8a3ffc" stroke-width="2"/>`;
      g += `<line x1="${sx(-xu)}" y1="${sy(0)}" x2="${sx(0)}" y2="${sy(fit.b)}" stroke="#e8230a" stroke-width="2" stroke-dasharray="6 5"/>`;
      g += `<circle cx="${sx(-xu)}" cy="${sy(0)}" r="6" fill="none" stroke="#e8230a" stroke-width="2"/>`;
      g += `<text x="${sx(-xu) - 4}" y="${sy(0) - 26}" font-size="12" font-family="Share Tech Mono, monospace" fill="#b81b06" text-anchor="middle">−[X_U] = ${(-xu).toFixed(3)}</text>`;
      g += `<text x="${W - R - 8}" y="${T + 22}" font-size="13" text-anchor="end" font-family="Share Tech Mono, monospace" fill="#5b1fbf">y = ${fit.m.toFixed(4)}x + ${fit.b.toFixed(4)}</text>`;
      g += `<text x="${W - R - 8}" y="${T + 40}" font-size="13" text-anchor="end" font-family="Share Tech Mono, monospace" fill="#5b1fbf">R² = ${fit.r2.toFixed(4)}</text>`;
    }
    pts.forEach(p => { g += `<circle cx="${sx(p.X)}" cy="${sy(p.Y)}" r="5.5" fill="#ffd400" stroke="#6e5300" stroke-width="1.5"/><text x="${sx(p.X) + 9}" y="${sy(p.Y) + 16}" font-size="12" font-family="Share Tech Mono, monospace" fill="#3a4a55">${p.member}</text>`; });
    if (!pts.length) g += `<text x="${(L + W - R) / 2}" y="${(T + H - B) / 2}" font-size="16" text-anchor="middle" font-family="Orbitron, Segoe UI" font-weight="700" fill="#b81b06">AWAITING IC PEAK AREAS (0/4)</text>`;
    else if (!fit) g += `<text x="${(L + W - R) / 2}" y="${T + 22}" font-size="13" text-anchor="middle" font-family="Share Tech Mono, monospace" fill="#b81b06">${pts.length}/4 points · fit pending</text>`;
    svg.innerHTML = g;
  }

  // ---------- deviations ----------
  $("devs").innerHTML = D.deviations.map(d => `<li style="margin:4px 0">${d.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</li>`).join("");

  fillInputs(); setSaveState(); compute();
  if (window.renderMathInElement) renderMathInElement(document.body, {
    delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "input", "svg"], throwOnError: false
  });
})();
