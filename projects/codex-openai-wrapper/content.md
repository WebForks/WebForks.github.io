# codex-openai-wrapper: OpenAI & Anthropic API bridge in Rust

A local Rust HTTP wrapper that puts standard OpenAI (`/v1/chat/completions`) and Anthropic (`/v1/messages`) endpoints in front of the Codex CLI so existing SDKs and tools can talk to it without custom glue code.

<div class="demo-box">
<div class="demo-box-header">
<span class="demo-box-title">Simulated Endpoint Wire Inspector</span>
<span class="demo-box-sub">codex exec --json / codex app-server</span>
</div>

<div class="demo-controls" style="margin-bottom:12px;">
<div class="demo-input-row">
<select id="cx-endpoint" class="demo-select" aria-label="Protocol">
<option value="openai">OpenAI · POST /v1/chat/completions</option>
<option value="anthropic">Anthropic · POST /v1/messages</option>
</select>
<select id="cx-mode" class="demo-select" aria-label="Backend mode">
<option value="stream">Streaming SSE (codex app-server)</option>
<option value="json">Non-Streaming JSON (codex exec --json)</option>
</select>
<button type="button" id="cx-send-btn" class="demo-btn demo-btn-primary">Send</button>
</div>
</div>

<pre id="cx-terminal" class="demo-terminal"></pre>
</div>

## Architecture notes

- Text-only non-streaming turns run via `codex exec --json` with structured usage extraction.
- Streaming SSE, live model discovery (`/v1/models`), auth diagnostics, and image-bearing requests route through `codex app-server`.
- Supports wrapper-managed session continuity (`/v1/sessions`), OpenAI `response_format` output schema enforcement, configurable rate limiting, and a built-in browser API explorer at `GET /`.

Source code: [github.com/WebForks/codex-openai-wrapper](https://github.com/WebForks/codex-openai-wrapper).
