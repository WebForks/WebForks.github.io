# networth-widget: serverless Plaid net worth app & Android widget

A personal Android app and home-screen widget that sums checking, savings, brokerage, IRA, and 401(k) balances directly from Plaid's free Trial tier—with no middleman backend. Plaid keys and bank tokens stay encrypted on-device in Android Keystore and are excluded from backups.

<div class="demo-box">
<div class="demo-box-header">
<span class="demo-box-title">Interactive Android Widget Preview (Demo Data)</span>
<span class="demo-box-sub">Hover or drag across chart to scrub</span>
</div>

<div class="nw-stage">
<div id="nw-widget" class="nw-widget" data-size="large">
<div class="nw-top">
<div>
<div id="nw-eyebrow" class="nw-eyebrow">Net Worth · 4 accounts</div>
<div id="nw-total" class="nw-total">$163,480</div>
<div id="nw-delta" class="nw-delta is-up">+$6,120 (+3.89%) · 1M</div>
</div>
<button type="button" id="nw-refresh" class="nw-refresh" title="Simulate Plaid refresh">↻</button>
</div>
<div class="nw-chart-area">
<svg id="nw-svg" viewBox="0 0 360 105" preserveAspectRatio="none" style="width:100%;height:100%;"></svg>
</div>
<div class="nw-periods">
<div><span>1M</span><strong>+3.9%</strong></div>
<div><span>YTD</span><strong>+12.8%</strong></div>
<div><span>1Y</span><strong>+19.4%</strong></div>
</div>
<div class="nw-breakdown">
<div id="nw-bar" class="nw-bar"></div>
<div id="nw-legend" class="nw-legend"></div>
</div>
</div>
</div>

<div class="demo-controls">
<div class="demo-btn-row">
<button type="button" class="demo-btn" data-nw-size="small">Small</button>
<button type="button" class="demo-btn" data-nw-size="medium">Medium</button>
<button type="button" class="demo-btn is-active" data-nw-size="large">Large</button>
<span style="margin-left:8px;"></span>
<button type="button" class="demo-btn" data-nw-range="1D">1D</button>
<button type="button" class="demo-btn" data-nw-range="1W">1W</button>
<button type="button" class="demo-btn is-active" data-nw-range="1M">1M</button>
<button type="button" class="demo-btn" data-nw-range="YTD">YTD</button>
<button type="button" class="demo-btn" data-nw-range="1Y">1Y</button>
</div>
<div id="nw-acct-list" class="acct-list"></div>
</div>
</div>

## Design highlights

- **Zero server:** The Android client speaks directly to Plaid, keeping credentials inside Android Keystore.
- **Three widget sizes:** Small shows net worth + daily change; Medium adds the trend line; Large adds 1M / YTD / 1Y returns and a manual refresh trigger.
- **Portfolio detail:** Press-and-drag scrubbing across 1D–All windows, category breakdowns, per-institution charts, and fund holdings vs. cost basis.

Source code: [github.com/WebForks/networth-widget](https://github.com/WebForks/networth-widget).
