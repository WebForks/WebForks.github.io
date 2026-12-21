/* ==========================================================================
   ethanliu.dev — Interactive Project Demos (only loaded on project pages)
   ========================================================================== */

(function () {
  // ------------------------------------------------------------------------
  // networth-widget: Android Widget + Scrubbable Chart
  // ------------------------------------------------------------------------
  function initNetworth() {
    const widget = document.getElementById("nw-widget");
    const svg = document.getElementById("nw-svg");
    if (!widget || !svg) return;

    const totalEl = document.getElementById("nw-total");
    const deltaEl = document.getElementById("nw-delta");
    const eyebrowEl = document.getElementById("nw-eyebrow");
    const barEl = document.getElementById("nw-bar");
    const legendEl = document.getElementById("nw-legend");
    const refreshBtn = document.getElementById("nw-refresh");
    const acctList = document.getElementById("nw-acct-list");
    const sizeBtns = Array.from(document.querySelectorAll("[data-nw-size]"));
    const rangeBtns = Array.from(document.querySelectorAll("[data-nw-range]"));

    const ACCOUNTS = [
      { id: "chase", name: "Chase Checking", cat: "Cash", color: "#79c0ff", bal: 18420, on: true, beta: 0.08 },
      { id: "fidelity", name: "Fidelity Brokerage", cat: "Brokerage", color: "#56d364", bal: 64350, on: true, beta: 1.15 },
      { id: "vanguard", name: "Vanguard Roth IRA", cat: "IRA", color: "#e3b341", bal: 31800, on: true, beta: 0.96 },
      { id: "alight", name: "Alight 401(k)", cat: "401(k)", color: "#ff7b61", bal: 48910, on: true, beta: 0.88 },
    ];
    const RANGES = {
      "1D": { pts: 24, drift: 0.0068, vol: 0.0022, label: "Today" },
      "1W": { pts: 28, drift: 0.0185, vol: 0.0055, label: "1W" },
      "1M": { pts: 30, drift: 0.039, vol: 0.011, label: "1M" },
      "YTD": { pts: 38, drift: 0.128, vol: 0.022, label: "YTD" },
      "1Y": { pts: 42, drift: 0.194, vol: 0.028, label: "1Y" },
    };
    let range = "1M";
    let series = [];
    const usd = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

    function drawChart(scrub = null) {
      const w = 360, h = 105;
      const min = Math.min(...series) * 0.992, max = Math.max(...series) * 1.008, span = Math.max(1, max - min);
      const stroke = series[series.length - 1] >= series[0] ? "#61e3ae" : "#ff8e79";
      const pts = series.map((v, i) => [(i / (series.length - 1)) * w, h - 8 - ((v - min) / span) * (h - 18)]);
      const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
      const scrubMarkup = scrub !== null && pts[scrub]
        ? `<line x1="${pts[scrub][0]}" y1="4" x2="${pts[scrub][0]}" y2="${h}" stroke="rgba(255,255,255,0.3)" stroke-dasharray="3 3"/><circle cx="${pts[scrub][0]}" cy="${pts[scrub][1]}" r="4.5" fill="${stroke}"/>`
        : "";
      svg.innerHTML = `<path d="${d} L${w},${h} L0,${h} Z" fill="${stroke}" fill-opacity="0.14"/><path d="${d}" fill="none" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round"/>${scrubMarkup}`;
    }

    function setReadout(val, base, label) {
      const diff = val - base;
      const pct = base > 0 ? (diff / base) * 100 : 0;
      const up = diff >= 0;
      totalEl.textContent = usd(val);
      deltaEl.className = `nw-delta ${up ? "is-up" : "is-down"}`;
      deltaEl.textContent = `${up ? "+" : ""}${usd(diff)} (${up ? "+" : ""}${pct.toFixed(2)}%) · ${label}`;
    }

    function render() {
      const cfg = RANGES[range];
      const total = ACCOUNTS.reduce((s, a) => s + (a.on ? a.bal : 0), 0);
      const beta = total > 0 ? ACCOUNTS.reduce((s, a) => s + (a.on ? a.bal * a.beta : 0), 0) / total : 0;
      const start = total / (1 + cfg.drift * beta);
      series = Array.from({ length: cfg.pts }, (_, i) => {
        if (i === cfg.pts - 1) return total;
        const t = i / (cfg.pts - 1);
        const wave = Math.sin(i * 0.72 + cfg.pts) * cfg.vol * 0.6;
        return Math.max(0, start * (1 + (cfg.drift * t + wave * (1 - t * 0.5)) * beta));
      });
      eyebrowEl.textContent = `Net Worth · ${ACCOUNTS.filter((a) => a.on).length} accounts`;
      setReadout(total, start, cfg.label);
      drawChart();
      const sum = Math.max(1, total);
      barEl.innerHTML = ACCOUNTS.filter((a) => a.on).map((a) => `<span style="width:${((a.bal / sum) * 100).toFixed(1)}%;background:${a.color}"></span>`).join("");
      legendEl.innerHTML = ACCOUNTS.filter((a) => a.on).map((a) => `<span><i style="background:${a.color}"></i>${a.cat} ${Math.round((a.bal / sum) * 100)}%</span>`).join("");
      acctList.innerHTML = ACCOUNTS.map(
        (a) => `<button type="button" class="acct-toggle ${a.on ? "" : "is-off"}" data-acct="${a.id}"><div><strong>${a.name}</strong><span>${a.cat}</span></div><strong>${usd(a.bal)}</strong></button>`
      ).join("");
      acctList.querySelectorAll("[data-acct]").forEach((b) =>
        b.addEventListener("click", () => {
          const a = ACCOUNTS.find((x) => x.id === b.getAttribute("data-acct"));
          if (a) { a.on = !a.on; render(); }
        })
      );
    }

    const scrub = (e) => {
      const r = svg.getBoundingClientRect();
      const idx = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (series.length - 1));
      drawChart(idx);
      setReadout(series[idx], series[0], `Day ${idx + 1}/${series.length}`);
    };
    svg.addEventListener("pointermove", scrub);
    svg.addEventListener("pointerdown", scrub);
    svg.addEventListener("pointerleave", () => { drawChart(null); setReadout(series[series.length - 1], series[0], RANGES[range].label); });

    sizeBtns.forEach((b) => b.addEventListener("click", () => { sizeBtns.forEach((x) => x.classList.remove("is-active")); b.classList.add("is-active"); widget.setAttribute("data-size", b.getAttribute("data-nw-size")); }));
    rangeBtns.forEach((b) => b.addEventListener("click", () => { rangeBtns.forEach((x) => x.classList.remove("is-active")); b.classList.add("is-active"); range = b.getAttribute("data-nw-range"); render(); }));
    refreshBtn.addEventListener("click", () => { ACCOUNTS.forEach((a) => { a.bal = Math.max(500, a.bal + Math.round((Math.random() - 0.46) * a.bal * 0.008)); }); render(); });
    render();
  }

  function initDemos() {
    initNetworth();
  }

  // Project bodies are rendered from content.md asynchronously; wait for them.
  if (document.querySelector("[data-project-content]")) {
    document.addEventListener("project:content-ready", initDemos);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDemos);
  } else {
    initDemos();
  }
})();
