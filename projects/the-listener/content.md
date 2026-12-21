# the-listener: finding where audio was recorded from aircraft Doppler curves

Faint aircraft flyovers leave falling-pitch Doppler curves in almost any outdoor or indoor recording, even when you don't consciously hear a plane. **the-listener** is an experimental Python tool that detects those curves in a high-resolution spectrogram and matches their shape and relative timing against historical 3D flight tracks to rank candidate recording locations.

<div class="demo-box">
<div class="demo-box-header">
<span class="demo-box-title">Interactive Doppler &amp; ADS-B Grid Simulator</span>
<span class="demo-box-sub">f(t) = f₀ · c / (c + vᵣ(t))</span>
</div>

<div class="demo-canvas-grid">
<div class="demo-canvas-wrap">
<canvas id="listener-spec" aria-label="Simulated Doppler spectrogram"></canvas>
</div>
<div class="demo-canvas-wrap">
<canvas id="listener-map" aria-label="ADS-B geolocation probability grid"></canvas>
</div>
</div>

<div class="demo-stats">
<div class="demo-stat"><span>Top Hypothesis</span><strong id="listener-coords">33.7720° N, 118.1850° W</strong></div>
<div class="demo-stat"><span>Match Confidence</span><strong id="listener-score">96.2% (2 tracks)</strong></div>
<div class="demo-stat"><span>Heard CPA</span><strong id="listener-cpa">14.2s &amp; 29.6s</strong></div>
</div>

<div class="demo-controls">
<div class="demo-control-row">
<div class="demo-field">
<label for="listener-speed">Airspeed <strong id="listener-speed-val">72 m/s</strong></label>
<input id="listener-speed" type="range" min="45" max="185" value="72" step="1">
</div>
<div class="demo-field">
<label for="listener-dist">Slant distance <strong id="listener-dist-val">650 m</strong></label>
<input id="listener-dist" type="range" min="200" max="1800" value="650" step="25">
</div>
<div class="demo-field">
<label for="listener-freq">Source pitch <strong id="listener-freq-val">118 Hz</strong></label>
<input id="listener-freq" type="range" min="75" max="175" value="118" step="1">
</div>
</div>

<div class="demo-btn-row">
<button type="button" id="listener-dual-btn" class="demo-btn is-active">2 Flyovers</button>
<button type="button" id="listener-match-btn" class="demo-btn">Re-Run ADS-B Match</button>
<button type="button" id="listener-audio-btn" class="demo-btn">Hear Doppler Sweep</button>
</div>
</div>
</div>

## How it works

1. **Detect.** A 0.5 Hz-bin spectrogram is cleaned of background noise and steady tones like 60 Hz mains hum, then scanned with Doppler templates for falling-pitch flyover curves.
2. **Fit.** Each candidate is fitted with a constant-velocity Doppler model to estimate source pitch, airspeed, closest slant distance, and the moment of closest approach (CPA) as heard.
3. **Anchor and filter.** Across up to 25,000 ground points (~30×30 km at 200 m spacing), historical flights from `adsb.aero` and elevation from `Open Topo Data` are checked for matching heard CPAs—locking multiple flyovers to one shared recording start time.
4. **Score.** Each surviving hypothesis models the exact Doppler curve using the aircraft's emission-time 3D position and measures how brightly that curve lies on the spectrogram.

Source code and synthetic demo instructions: [github.com/WebForks/the-listener](https://github.com/WebForks/the-listener).
