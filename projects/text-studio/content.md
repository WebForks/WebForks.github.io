# Text Studio: self-hosted, local-first AI writing workspace

**Text Studio** is a self-hosted, local-first AI writing workspace for interactive fiction, long-form stories, and text adventures. Built with Next.js, TipTap/ProseMirror, and SQLite, it keeps every story, history branch, lorebook, preset, and setting in a single local database—no cloud account required.

- **Local by default:** one SQLite file is the entire backend. Nothing leaves the machine unless you connect a remote model provider.
- **Built for long-form fiction:** Storyteller and Text Adventure modes, branching history, a version tree, and lossless step-based history compaction.
- **Bring your own model:** llama.cpp, vLLM, OpenRouter, NanoGPT, Refuseless, or the built-in offline Demo mode.
- **Installable PWA:** generation continues on the server through dropped mobile connections and reattaches when the client returns.

## Writing modes & rich editor

- **Storyteller** for prose generation and **Text Adventure** (`Do` / `Say`) for interactive scenes.
- **Origin highlighting** (`prompt`, `ai`, `user`, `edited`) with optional dialogue and narration highlighting.
- **Branching version tree** with Undo/Redo, alternative reply previews, history trimming and flattening, and lossless step-based history compaction.
- **Custom themes**, typography, and reading geometry, with theme JSON import/export.

## Lorebook & context engine

- **Activation rules:** categories, subcontexts, keyword and regex keys, compound keys (`&`), cascade activation, sticky sends, and key-relative placement.
- **Advanced conditions:** AND/OR/NOT logic, numeric equations, string comparisons, random chance, and model or mode checks.
- **Phrase bias groups** compiled into `logit_bias` for exact tokenizers.
- **Vision-ready entries:** optional lorebook reference images attached alongside activated entries for vision-capable local models.
- **Prompt-cache-friendly assembly:** keeps the prompt prefix stable between sends so inference servers can reuse the KV cache.
- **Context tools:** Memory, Author's Note, Ephemeral Context, automatic background Story Summaries, an interactive Context Viewer, and a standalone Tokenizer dialog.

## AI backends & writing tools

- **Backends:** llama.cpp, vLLM, OpenRouter, NanoGPT, Refuseless, and a built-in offline Demo mode.
- **Model controls:** per-model capability discovery, thinking/reasoning controls, reusable generation presets, and token probability inspection with inline alternative replacement.
- **Passage Rewriter** with customizable actions and strength levels, plus automatic chunking for long passages.
- **Side Chat** for asking questions about the story with the current context, without modifying the story text.
- **Writing aids:** title suggestions, Writing Companion feedback, Lorebook Generator, sandboxed User Scripts, and optional AI tools for private branch notes, closing questions, date/time info, and web search via Brave, Tavily, or Exa.

## Import, export & scenarios

- **Native archives:** `.story.json` files include full history, lorebook, images, and summaries.
- **Interoperable formats:** plain text `.txt`, NovelAI `.story` files, and NovelAI V6 `.lorebook` files.
- **Scenarios:** `.scenario` templates with `%{code:Label=default}` and `${code}` placeholders.

## Mobile PWA & resilient sync

- Replies continue generating and saving on the server if a mobile connection drops, then automatically reattach when the client returns.
- IndexedDB local draft recovery, multi-device revision reconciliation, an installable PWA manifest, an offline fallback page, and Web Share Target support.

## Running it locally

The recommended path is Docker Compose. Copy the environment template, then build and start:

```bash
cp .env.example .env
# Edit .env with provider settings, or leave defaults to start in Demo mode
docker compose up -d --build
```

Open `http://127.0.0.1:3001`. SQLite data is persisted in `./data/`.

For local development (requires Node.js 22+):

```bash
npm ci
npm run db:migrate
npm run dev
```

Open `http://127.0.0.1:3000`.

### LAN, reverse proxy, or Tailscale access

By default, Compose binds only to `127.0.0.1:3001`, and the proxy rejects non-loopback `Host` headers. To allow additional hostnames or IPs, list them (comma-separated, no scheme) in `.env`:

```bash
TEXTSTUDIO_ALLOWED_HOSTS=192.0.2.10,studio.example.com
```

To bind a LAN interface directly, create a local (gitignored) `compose.override.yaml`:

```yaml
services:
  text-studio:
    ports:
      - "192.0.2.10:3001:3001"
```

Then restart with `docker compose up -d`. **Security note:** Text Studio is designed for single-user self-hosting and does not include built-in user authentication. If exposing it beyond localhost, put it behind an authenticating reverse proxy or private network such as Tailscale or a VPN.

## Optional GPU model switcher

When running multiple local llama.cpp profiles on shared GPUs, `ops/model-switcher/` provides a lightweight OpenAI-compatible proxy that drains active streams and switches profiles on demand.

## Project structure

```text
src/
  app/              Next.js App Router pages and API route handlers
  components/       Editor, Inspector, Lorebook, Side Chat, Settings, dialogs
  db/               SQLite client, schema migrations, repositories
  domain/           Zod schemas and domain types
  lib/              AI providers, tokenizers, context builder, lorebook
                    activation, ProseMirror schema/history, import/export,
                    summaries, tools
  proxy.ts          Host allowlist and same-origin mutation boundary
ops/
  model-switcher/   Optional on-demand llama.cpp profile switcher
tests/              Vitest unit/integration tests and Playwright E2E specs
```

## Development & testing

```bash
npm run typecheck   # TypeScript check (tsc --noEmit)
npm run lint        # ESLint
npm test            # Vitest unit & route integration suite
npm run test:e2e    # Playwright end-to-end tests
npm run build       # Production Next.js build
```

## Design notes

- **Cache-aware prompting:** context assembly keeps the prompt prefix stable between sends, making local KV-cache reuse practical for long stories.
- **History that stays manageable:** branching versions and step-based compaction preserve narrative continuity without letting context grow unbounded.
- **Disconnect-resilient generation:** streams are owned by the server, so switching tabs, locking a phone, or losing signal does not lose a reply.
- **Local network hygiene:** host allowlisting and same-origin mutation checks protect single-user deployments without bolting on a full account system.

Source code: [github.com/WebForks/novelai](https://github.com/WebForks/novelai).
