/* ==========================================================================
   ethanliu.dev — Interactive Project Demos (only loaded on project pages)
   ========================================================================== */

(function () {
  // ------------------------------------------------------------------------
  // 1. the-listener: Acoustic Aircraft-Doppler Spectrogram + ADS-B Grid
  // ------------------------------------------------------------------------
  function initListener() {
    const specCanvas = document.getElementById("listener-spec");
    const mapCanvas = document.getElementById("listener-map");
    if (!specCanvas || !mapCanvas) return;

    const speedInput = document.getElementById("listener-speed");
    const distInput = document.getElementById("listener-dist");
    const freqInput = document.getElementById("listener-freq");
    const speedOut = document.getElementById("listener-speed-val");
    const distOut = document.getElementById("listener-dist-val");
    const freqOut = document.getElementById("listener-freq-val");
    const dualBtn = document.getElementById("listener-dual-btn");
    const matchBtn = document.getElementById("listener-match-btn");
    const audioBtn = document.getElementById("listener-audio-btn");
    const telCoords = document.getElementById("listener-coords");
    const telScore = document.getElementById("listener-score");
    const telCpa = document.getElementById("listener-cpa");

    const C = 343;
    let dual = true;
    let scanProgress = 1;
    let audioCtx = null;

    function doppler(t, f0, v, d, tCpa) {
      const dt = t - tCpa;
      const vr = (v * v * dt) / Math.sqrt(d * d + v * v * dt * dt);
      return (f0 * C) / (C + vr);
    }

    function fit(canvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      canvas.width = Math.floor(r.width * dpr);
      canvas.height = Math.floor(r.height * dpr);
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx, w: r.width, h: r.height };
    }

    function render() {
      const v = Number(speedInput.value);
      const d = Number(distInput.value);
      const f0 = Number(freqInput.value);

      speedOut.textContent = `${v} m/s`;
      distOut.textContent = `${d} m`;
      freqOut.textContent = `${f0} Hz`;

      // Spectrogram
      const s = fit(specCanvas);
      if (s) {
        const { ctx, w, h } = s;
        ctx.fillStyle = "#0d1117";
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < 320; i++) {
          const nx = ((i * 97.3) % 100) * 0.01 * w;
          const ny = ((i * 53.7) % 100) * 0.01 * h;
          ctx.fillStyle = "rgba(121, 192, 255, 0.07)";
          ctx.fillRect(nx, ny, 2, 1.5);
        }

        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        for (let g = 1; g <= 4; g++) {
          ctx.beginPath();
          ctx.moveTo(0, (h / 5) * g);
          ctx.lineTo(w, (h / 5) * g);
          ctx.stroke();
        }

        const drawCurve = (baseF, vel, slant, tCpa, color) => {
          [1, 1.5].forEach((mult, idx) => {
            ctx.beginPath();
            for (let px = 0; px <= w; px += 3) {
              const t = (px / w) * 40;
              const f = doppler(t, baseF * mult, vel, slant, tCpa);
              const py = h - Math.max(0.05, Math.min(0.95, (f - 40) / 220)) * h;
              if (px === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.strokeStyle = color;
            ctx.lineWidth = idx === 0 ? 2.4 : 1;
            ctx.globalAlpha = idx === 0 ? 0.95 : 0.35;
            ctx.stroke();
            ctx.globalAlpha = 1;
          });
          const cx = (tCpa / 40) * w;
          const cy = h - Math.max(0.05, Math.min(0.95, (baseF - 40) / 220)) * h;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.fill();
        };

        drawCurve(f0, v, d, 14.2, "#ff7b61");
        if (dual) {
          drawCurve(f0 * 0.84 + 18, Math.max(45, v * 0.86), d * 1.18, 29.6, "#79c0ff");
        }

        ctx.fillStyle = "#8b949e";
        ctx.font = "10px ui-monospace, monospace";
        ctx.fillText("240 Hz", 8, 15);
        ctx.fillText("CPA₁", (14.2 / 40) * w + 6, 15);
        if (dual) ctx.fillText("CPA₂", (29.6 / 40) * w + 6, 15);
        ctx.fillText("40s", w - 26, h - 8);
      }

      // Topographic ADS-B grid
      const m = fit(mapCanvas);
      if (m) {
        const { ctx, w, h } = m;
        ctx.fillStyle = "#0d1117";
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = "rgba(121, 192, 255, 0.14)";
        for (let r = 20; r < Math.max(w, h); r += 26) {
          ctx.beginPath();
          ctx.ellipse(w * 0.3, h * 0.72, r * 1.1, r * 0.72, -0.35, 0, Math.PI * 2);
          ctx.stroke();
        }

        const px = w * (0.28 + ((v - 45) / 140) * 0.44);
        const py = h * (0.26 + ((d - 200) / 1600) * 0.48);

        ctx.strokeStyle = "rgba(255, 123, 97, 0.65)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(w * 0.08, py - 45);
        ctx.lineTo(w * 0.92, py + 40);
        ctx.stroke();

        if (dual) {
          ctx.strokeStyle = "rgba(121, 192, 255, 0.65)";
          ctx.beginPath();
          ctx.moveTo(px - 65, h * 0.06);
          ctx.lineTo(px + 60, h * 0.94);
          ctx.stroke();
        }

        const rad = (dual ? 26 : 64) * scanProgress;
        const grad = ctx.createRadialGradient(px, py, 2, px, py, rad);
        grad.addColorStop(0, "rgba(255, 123, 97, 0.85)");
        grad.addColorStop(1, "rgba(255, 123, 97, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#f0f6fc";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.moveTo(px - 13, py);
        ctx.lineTo(px + 13, py);
        ctx.moveTo(px, py - 13);
        ctx.lineTo(px, py + 13);
        ctx.stroke();

        ctx.fillStyle = "#8b949e";
        ctx.font = "10px ui-monospace, monospace";
        ctx.fillText("30×30 km grid", 8, 15);
      }

      const lat = (33.768 + (v - 72) * 0.00045 + (d - 650) * 0.000018).toFixed(4);
      const lon = Math.abs(-118.189 - (f0 - 115) * 0.00062 + (dual ? 0.004 : -0.011)).toFixed(4);
      const conf = Math.min(98.4, (dual ? 88.2 : 64.1) + (1 - Math.abs(d - 600) / 2200) * 9.2);
      telCoords.textContent = `${lat}° N, ${lon}° W`;
      telScore.textContent = `${conf.toFixed(1)}% (${dual ? "2 tracks" : "1 track"})`;
      telCpa.textContent = dual ? "14.2s & 29.6s" : "14.2s";
    }

    [speedInput, distInput, freqInput].forEach((el) => el.addEventListener("input", render));

    dualBtn.addEventListener("click", () => {
      dual = !dual;
      dualBtn.classList.toggle("is-active", dual);
      dualBtn.textContent = dual ? "2 Flyovers" : "Add 2nd Flyover";
      render();
    });

    matchBtn.addEventListener("click", () => {
      scanProgress = 0.2;
      const tick = () => {
        scanProgress = Math.min(1, scanProgress + 0.1);
        render();
        if (scanProgress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    audioBtn.addEventListener("click", () => {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const v = Number(speedInput.value);
      const d = Number(distInput.value);
      const f0 = Number(freqInput.value);
      const dur = 2.6;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";

      for (let i = 0; i <= 40; i++) {
        const frac = i / 40;
        const f = doppler(frac * 28.4, f0, v, d, 14.2);
        osc.frequency.linearRampToValueAtTime(f * 1.8, now + frac * dur);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + dur * 0.45);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });

    window.addEventListener("resize", render);
    render();
  }

  // ------------------------------------------------------------------------
  // 2. Local RAG Chatbot: Cosine Vector Space + Citations
  // ------------------------------------------------------------------------
  function initRag() {
    const canvas = document.getElementById("rag-vector-canvas");
    const input = document.getElementById("rag-query");
    const runBtn = document.getElementById("rag-run-btn");
    const topKInput = document.getElementById("rag-topk");
    const topKVal = document.getElementById("rag-topk-val");
    const chunksEl = document.getElementById("rag-chunks");
    const answerEl = document.getElementById("rag-answer");
    const presets = Array.from(document.querySelectorAll("[data-rag-preset]"));
    if (!canvas || !input) return;

    const CORPUS = [
      { id: "DOC-01", source: "local-rag-cosmos.md", x: 0.78, y: 0.28, tags: "rag langchain ollama qwen3 embeddings 1024 cosmos db azure vector search docker emulator offline private", text: "Local RAG Chatbot pairs LangChain, Ollama, and Qwen3 with 1024-d local embeddings stored in Azure Cosmos DB Vector Search via Docker Cosmos Emulator." },
      { id: "DOC-02", source: "tone-dynastep.md", x: 0.22, y: 0.30, tags: "csharp c# mainframe zos z/os ispf steplib dataset dynastep switching environment tone", text: "C# dataset management for Tone's DYNA-STEP enables dynamic STEPLIB allocation and live multi-version switching on z/OS without logging off." },
      { id: "DOC-03", source: "the-listener.md", x: 0.32, y: 0.76, tags: "doppler aircraft audio spectrogram adsb flight terrain geolocation cpa flyover python", text: "the-listener scans 0.5 Hz spectrograms for aircraft Doppler curves and matches multi-flyover timing against historical 3D ADS-B tracks." },
      { id: "DOC-04", source: "qwen-lora.md", x: 0.74, y: 0.74, tags: "lora pytorch rtx 6000 11k steps qwen image edit i2i dataset selenium docker deduplication caption", text: "Qwen-Image-Edit I2I LoRA trained for 11k steps on a remote RTX 6000 GPU with automated dataset deduplication, resolution floors, and caption QA." },
      { id: "DOC-05", source: "tone-mcp.md", x: 0.52, y: 0.44, tags: "mcp go cli sugarcrm local llm secure server api crm assistant tone", text: "Built an internal MCP server backed by local LLMs and a Go CLI authenticating with SugarCRM APIs for secure CRM workflows." },
      { id: "DOC-06", source: "siemens-rag.md", x: 0.58, y: 0.20, tags: "siemens pdf chunking metadata vector indexing top-k retrieval documentation bot", text: "Converted Siemens website documentation and PDFs into chunked metadata-rich corpora powering a grounded top-k documentation Q&A assistant." },
      { id: "DOC-07", source: "codex-wrapper.md", x: 0.48, y: 0.80, tags: "rust openai anthropic wrapper codex cli streaming sse chat completions messages", text: "codex-openai-wrapper is a Rust HTTP server exposing OpenAI and Anthropic SDK endpoints over Codex CLI with SSE streaming and output schemas." },
    ];

    const tok = (s) => (s || "").toLowerCase().replace(/[^a-z0-9+#/-]+/g, " ").split(/\s+/).filter((w) => w.length > 1);

    function run() {
      const q = input.value.trim() || "How does Local RAG use Cosmos DB and Ollama?";
      const k = Number(topKInput.value);
      topKVal.textContent = String(k);
      const qSet = new Set(tok(q));

      const scored = CORPUS.map((doc) => {
        let hits = 0;
        tok(`${doc.tags} ${doc.text}`).forEach((t) => {
          if (qSet.has(t)) hits += 2.2;
          else for (const qw of qSet) if (qw.length >= 3 && (t.includes(qw) || qw.includes(t))) { hits += 0.85; break; }
        });
        const score = Math.min(0.97, 0.22 + (hits / Math.sqrt(Math.max(1, qSet.size) * 14)) * 0.62);
        return { ...doc, score };
      }).sort((a, b) => b.score - a.score);

      const top = scored.slice(0, k);

      // Draw 2D vector space
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      if (r.width && r.height) {
        canvas.width = Math.floor(r.width * dpr);
        canvas.height = Math.floor(r.height * dpr);
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const w = r.width, h = r.height;
        ctx.fillStyle = "#0d1117";
        ctx.fillRect(0, 0, w, h);

        let qx = 0, qy = 0, ws = 0;
        top.forEach((d, i) => { const wt = d.score * d.score * (i === 0 ? 1.8 : 0.8); qx += d.x * wt; qy += d.y * wt; ws += wt; });
        const qPx = Math.max(30, Math.min(w - 30, (ws ? qx / ws : 0.5) * w));
        const qPy = Math.max(24, Math.min(h - 24, (ws ? qy / ws : 0.5) * h));

        top.forEach((d, i) => {
          ctx.beginPath();
          ctx.moveTo(qPx, qPy);
          ctx.lineTo(d.x * w, d.y * h);
          ctx.strokeStyle = i === 0 ? "#ff7b61" : "rgba(121,192,255,0.6)";
          ctx.lineWidth = i === 0 ? 2 : 1.2;
          ctx.stroke();
        });

        const topIds = new Set(top.map((d) => d.id));
        scored.forEach((d) => {
          const isTop = topIds.has(d.id);
          ctx.beginPath();
          ctx.arc(d.x * w, d.y * h, isTop ? 5.5 : 3.5, 0, Math.PI * 2);
          ctx.fillStyle = isTop ? "#79c0ff" : "#484f58";
          ctx.fill();
          ctx.fillStyle = isTop ? "#f0f6fc" : "#8b949e";
          ctx.font = "10px ui-monospace, monospace";
          ctx.fillText(d.id, d.x * w + 8, d.y * h + 3);
        });

        ctx.beginPath();
        ctx.arc(qPx, qPy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = "#ff7b61";
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px ui-monospace, monospace";
        ctx.fillText("QUERY", Math.min(w - 46, qPx + 9), Math.max(15, qPy - 6));
      }

      chunksEl.innerHTML = top
        .map(
          (d, i) => `
          <div class="rag-chunk ${i === 0 ? "is-top" : ""}">
            <div class="rag-chunk-head"><span>[${i + 1}] ${d.id} · ${d.source}</span><span>cosine ${d.score.toFixed(3)}</span></div>
            <p>${d.text}</p>
          </div>`
        )
        .join("");

      answerEl.innerHTML = `<strong>Grounded Answer (Qwen3 / Ollama):</strong> ${top[0].text} <span class="cite-tag">[1]</span>${
        top[1] && top[1].score > 0.34 ? ` ${top[1].text} <span class="cite-tag">[2]</span>` : ""
      }`;
    }

    runBtn.addEventListener("click", run);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") run(); });
    topKInput.addEventListener("input", run);
    presets.forEach((b) =>
      b.addEventListener("click", () => {
        presets.forEach((x) => x.classList.remove("is-active"));
        b.classList.add("is-active");
        input.value = b.getAttribute("data-rag-preset");
        run();
      })
    );
    window.addEventListener("resize", run);
    run();
  }

  // ------------------------------------------------------------------------
  // 3. networth-widget: Android Widget + Scrubbable Chart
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

  // ------------------------------------------------------------------------
  // 4. DiscordCloud File Chunker
  // ------------------------------------------------------------------------
  function initDiscordCloud() {
    const fileSel = document.getElementById("dc-file-select");
    const limitSel = document.getElementById("dc-limit-select");
    const lane = document.getElementById("dc-chunk-lane");
    const log = document.getElementById("dc-sqlite-log");
    const splitBtn = document.getElementById("dc-split-btn");
    const reBtn = document.getElementById("dc-reassemble-btn");
    if (!fileSel || !lane) return;

    const FILES = {
      weights: { name: "qwen_i2i_step11000.safetensors", mb: 54.4 },
      zos: { name: "zos_unit_test_bundle.tar.gz", mb: 28.6 },
      audio: { name: "flyover_recording.flac", mb: 41.2 },
    };
    let chunks = [];

    const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16).padStart(8, "0"); };

    function render() {
      const f = FILES[fileSel.value];
      const lim = Number(limitSel.value);
      const n = Math.ceil(f.mb / lim);
      chunks = Array.from({ length: n }, (_, i) => ({
        i,
        mb: i === n - 1 ? +(f.mb - lim * i).toFixed(1) : lim,
        sha: hash(`${f.name}:${i}:${lim}`),
        msg: `12948${100 + i * 73}92${i}`,
      }));
      lane.innerHTML = chunks.map((c) => `<div class="chunk-block"><strong>part_${String(c.i + 1).padStart(2, "0")}.bin</strong><span>${c.mb} MB · #${c.sha}</span></div>`).join("");
      log.innerHTML = `<span class="log-dim">-- Ready to split ${f.name} (${f.mb} MB) into ${n} chunks (≤ ${lim} MB each)</span>`;
    }

    fileSel.addEventListener("change", render);
    limitSel.addEventListener("change", render);
    splitBtn.addEventListener("click", () => {
      const f = FILES[fileSel.value];
      render();
      const blocks = Array.from(lane.querySelectorAll(".chunk-block"));
      log.innerHTML = `<span class="log-info">[Node.js]</span> Splitting ${f.name}...\n`;
      blocks.forEach((b, idx) =>
        setTimeout(() => {
          b.classList.add("is-sent");
          const c = chunks[idx];
          log.innerHTML += `<span class="log-accent">POST</span> Discord REST -> 200 OK (part_${String(idx + 1).padStart(2, "0")}, ${c.mb}MB, msg=${c.msg})\n`;
          log.scrollTop = log.scrollHeight;
        }, 120 * (idx + 1))
      );
    });
    reBtn.addEventListener("click", () => {
      const f = FILES[fileSel.value];
      const blocks = Array.from(lane.querySelectorAll(".chunk-block"));
      log.innerHTML += `\n<span class="log-info">[SvelteKit]</span> Fetching ${chunks.length} chunks from SQLite manifest...\n`;
      blocks.forEach((b, idx) =>
        setTimeout(() => {
          b.classList.remove("is-sent");
          b.classList.add("is-verified");
          if (idx === blocks.length - 1) {
            log.innerHTML += `<span class="log-ok">✓ SHA-256 verified:</span> Reassembled ${f.name} (${f.mb} MB).\n`;
            log.scrollTop = log.scrollHeight;
          }
        }, 100 * (idx + 1))
      );
    });
    render();
  }

  // ------------------------------------------------------------------------
  // 5. codex-openai-wrapper Rust Bridge
  // ------------------------------------------------------------------------
  function initCodexWrapper() {
    const ep = document.getElementById("cx-endpoint");
    const mode = document.getElementById("cx-mode");
    const btn = document.getElementById("cx-send-btn");
    const term = document.getElementById("cx-terminal");
    if (!ep || !term) return;

    function send() {
      const anthropic = ep.value === "anthropic";
      const stream = mode.value === "stream";
      const path = anthropic ? "POST /v1/messages" : "POST /v1/chat/completions";
      term.innerHTML = `<span class="log-accent">${path}</span> <span class="log-dim">HTTP/1.1 · Rust wrapper</span>\n<span class="log-info">backend:</span> ${stream ? "codex app-server (SSE)" : "codex exec --json"}\n`;

      if (!stream) {
        setTimeout(() => {
          term.innerHTML += `\n<span class="log-ok">200 OK</span>\n${JSON.stringify({ id: anthropic ? "msg_019x" : "chatcmpl-9c2a", session_id: "ses_7f9a2c", content: "Bridged local Codex CLI response with canonical model resolution.", usage: { input_tokens: 388, output_tokens: 29 } }, null, 2)}`;
        }, 200);
        return;
      }

      const chunks = anthropic
        ? [
            `event: message_start\ndata: {"type":"message_start","message":{"id":"msg_019x"}}`,
            `event: content_block_delta\ndata: {"delta":{"text":"Mapped Anthropic request -> Codex app-server turn."}}`,
            `event: message_stop\ndata: {"usage":{"input_tokens":412,"output_tokens":38}}`,
          ]
        : [
            `data: {"id":"chatcmpl-9c2a","choices":[{"delta":{"role":"assistant"}}]}`,
            `data: {"id":"chatcmpl-9c2a","choices":[{"delta":{"content":"OpenAI SDK request bridged to local Codex CLI."}}]}`,
            `data: [DONE]`,
          ];

      chunks.forEach((c, i) => setTimeout(() => { term.innerHTML += `\n<span class="log-ok">${c}</span>`; term.scrollTop = term.scrollHeight; }, 200 * (i + 1)));
    }

    btn.addEventListener("click", send);
    ep.addEventListener("change", send);
    mode.addEventListener("change", send);
    send();
  }

  // ------------------------------------------------------------------------
  // 6. Qwen-Image-Edit I2I LoRA 11k-step Loss Curve
  // ------------------------------------------------------------------------
  function initLora() {
    const svg = document.getElementById("lora-loss-svg");
    const slider = document.getElementById("lora-step-slider");
    const stepOut = document.getElementById("lora-step-val");
    const lossOut = document.getElementById("lora-loss-val");
    const lrOut = document.getElementById("lora-lr-val");
    if (!svg || !slider) return;

    const pts = Array.from({ length: 56 }, (_, i) => {
      const step = i * 200;
      const loss = Math.max(0.058, 0.44 * Math.exp(-step / 3400) + 0.068 + Math.sin(i * 1.9) * 0.014 * Math.exp(-step / 6000));
      return { step, loss };
    });

    function draw() {
      const target = Number(slider.value);
      const w = 640, h = 150;
      const mx = (s) => 16 + (s / 11000) * (w - 32);
      const my = (l) => h - 18 - ((l - 0.04) / 0.5) * (h - 32);
      const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${mx(p.step).toFixed(1)},${my(p.loss).toFixed(1)}`).join(" ");
      const cur = pts.reduce((b, p) => (Math.abs(p.step - target) < Math.abs(b.step - target) ? p : b), pts[0]);
      const lr = (1e-4 * 0.5 * (1 + Math.cos((Math.PI * cur.step) / 11000))).toExponential(1);

      stepOut.textContent = `${cur.step.toLocaleString()} / 11,000`;
      lossOut.textContent = cur.loss.toFixed(4);
      lrOut.textContent = lr;
      svg.innerHTML = `<line x1="16" y1="${h - 18}" x2="${w - 16}" y2="${h - 18}" stroke="rgba(255,255,255,0.16)"/><line x1="${mx(cur.step)}" y1="12" x2="${mx(cur.step)}" y2="${h - 18}" stroke="#ff7b61" stroke-dasharray="3 3"/><path d="${d}" fill="none" stroke="#79c0ff" stroke-width="2.2"/><circle cx="${mx(cur.step)}" cy="${my(cur.loss)}" r="5" fill="#ff7b61"/>`;
    }

    slider.addEventListener("input", draw);
    draw();
  }

  initListener();
  initRag();
  initNetworth();
  initDiscordCloud();
  initCodexWrapper();
  initLora();
})();
