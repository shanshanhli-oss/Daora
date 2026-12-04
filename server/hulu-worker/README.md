# 葫芦 chat Worker

A Cloudflare Worker that sits between the DAORA 葫芦 chat and an OpenAI-compatible model. The browser never sees a key. This folder is the proxy only — this pass does not deploy it, does not create accounts, and does not add a key.

Without a Worker URL in the front-end config (`VITE_HULU_WORKER_URL`), the chat keeps using the on-device canned answers and behaviour is unchanged.

## Default provider: OpenRouter

The committed defaults use OpenRouter, under the **Dao Wellness** account, with the DeepSeek chat model:

| Setting | Default |
| --- | --- |
| Base URL | `https://openrouter.ai/api/v1` |
| Model | `deepseek/deepseek-chat` |
| Key | Worker secret `CHAT_API_KEY` (an OpenRouter key, never committed) |

OpenRouter is a US-based gateway. It is the default because it keeps billing and key management in one international account, and DeepSeek’s chat model stays inexpensive through that gateway. Holly chose this non-China host for GDPR. Every OpenRouter request pins routing so DeepSeek’s own servers are never used: the Worker sends `provider: { ignore: ['DeepSeek'], allow_fallbacks: true, data_collection: 'deny' }`. That pin is fixed server-side; the client cannot override it. This is what makes the in-chat “outside China” / “中国境外” wording true. The pin is applied only when the base URL is OpenRouter.

## What the Worker sends

Only a short, anonymous summary:

- the four pillars (year / month / day / hour stems and branches)
- five-phase counts
- today’s rhythm (and, if present, today’s lot or the current hexagram name)
- the current page route (and its title)
- the question, with emails, dates, times and phone numbers redacted

It never forwards a name, an email, or a raw birth place or time, even if the client included them.

## Limits

- 20 questions per user per day, counted against both an anonymous device id and the request IP (hashed in KV).
- A per-IP burst limit (default 30 requests per minute). The Cloudflare rate-limiting binding (`HULU_RATE_LIMIT`) is enabled by default in `wrangler.toml` as the reliable burst guard; KV also counts bursts so the limit still holds in tests.
- A global spend cap, default **£1 per UTC day** and **£20 per UTC month**, estimated from token usage. Rates are in `wrangler.toml` (`INPUT_USD_PER_MTOK`, `OUTPUT_USD_PER_MTOK`, `USD_TO_GBP`) and should be checked against the current OpenRouter model card.
- **Set a hard credit limit on the OpenRouter key itself** in the OpenRouter dashboard (key usage / credit limit), for example **£5/month**, in addition to the Worker caps. The Worker caps can race under concurrent requests; the key-level limit is the last line of defence and must be set before going live.
- In the OpenRouter dashboard, turn on privacy settings for the Dao Wellness key: disable prompt training (do not allow prompts to be used to train models), and use zero-data-retention providers where they are available.
- OpenRouter requests always include a server-fixed provider pin (`ignore: ['DeepSeek']`, `allow_fallbacks: true`, `data_collection: 'deny'`), so the model is not run on DeepSeek’s own servers. The in-chat privacy note therefore keeps the “outside China” / “中国境外” wording on this default path.
- When a limit is hit, or the upstream times out or fails, the Worker returns `{ fallback: true }` and the page uses the existing local answers.
- Replies use a server-fixed model id (`deepseek/deepseek-chat` by default) and `max_tokens` (256). Client-sent `model`, `max_tokens` or `temperature` values are ignored.
- Questions are capped at 500 characters; the chart summary is capped at 2048 characters. Oversized requests are rejected.
- Production CORS allows exactly `https://shanshanhli-oss.github.io` (no path). Any other origin receives **403**. `http://localhost:5173` is only in `wrangler.dev.toml` for local `wrangler dev`, never in the production config.
- Questions are not logged by default (`LOG_QUESTIONS` is false). Even when enabled, only route, language and length are recorded — never the question text, the key, or an upstream message.
- Error bodies are generic (`reason` is a short code) and never include upstream messages or the key.
- The upstream call has an 8 second timeout.
- Optional web search is behind `ENABLE_WEB_SEARCH` and is **off by default**. Even when the flag is on, search runs only if the client sends `search: true`.

## Deploy (when you are ready — not part of this pass)

1. In a Cloudflare account you already have, install Wrangler locally (`npm exec wrangler`) and sign in.
2. The KV namespace `HULU_LIMITS` is mandatory. Create it and bind it before any production deploy (the Worker fails closed without it):
   ```bash
   wrangler kv namespace create HULU_LIMITS
   ```
   Uncomment `kv_namespaces` in `wrangler.toml` and paste the id. The `[[ratelimits]]` binding is already enabled in `wrangler.toml` as the reliable burst guard — leave it on.
3. Put the OpenRouter key and a limit salt in Worker secrets, never in the repo, in `[vars]`, or in client code:
   ```bash
   wrangler secret put CHAT_API_KEY
   wrangler secret put LIMIT_SALT
   ```
   For `LIMIT_SALT`, use a long random value, for example:
   ```bash
   openssl rand -hex 32
   ```
   There is no public default. If `LIMIT_SALT` is missing or shorter than 16 characters, the Worker fails closed and the page uses local answers.
4. Review `[vars]` in `wrangler.toml`. Leave `ENABLE_WEB_SEARCH` as `"false"` unless you have chosen to turn it on.
5. In the OpenRouter dashboard, set a hard credit limit on the Dao Wellness key itself, for example **£5/month**, in addition to the Worker caps. Also turn on OpenRouter privacy settings: disable prompt training (do not allow prompts to be used to train models), and use zero-data-retention providers where they are available.
6. Deploy from this folder, using the production config only:
   ```bash
   wrangler deploy
   ```
   For local development, use the separate file that allows `http://localhost:5173`:
   ```bash
   wrangler dev --config wrangler.dev.toml
   ```
   Do not deploy `wrangler.dev.toml`.
7. Point the front end at the Worker by setting `VITE_HULU_WORKER_URL` (for example `https://daora-hulu.<account>.workers.dev`) when you build. If that variable is empty, the chat stays local.


## Alternative: DeepSeek direct

Only switch to this if you have a reason to call DeepSeek’s own API instead of the OpenRouter default. In `wrangler.toml` (or the dashboard vars):

```toml
CHAT_BASE_URL = "https://api.deepseek.com"
CHAT_MODEL = "deepseek-chat"
```

Then put a DeepSeek key in `CHAT_API_KEY`. The rest of the Worker (limits, CORS, PII stripping, fallback) stays the same. Web-search plugins are an OpenRouter feature; they will not run on DeepSeek direct. The OpenRouter provider pin is not sent on this path.

If you switch to DeepSeek direct, the in-chat privacy note **drops** the “outside China” / “中国境外” wording. The page reads the Worker config GET (`provider` and `outsideChina`) and swaps the note automatically. Prefer the OpenRouter default unless you have a reason to call DeepSeek directly.

## Draft privacy notice — OpenRouter (primary)

Use this wording when the Worker is on the default OpenRouter path (Dao Wellness account):

> When you choose to ask 葫芦 online, your question and a short anonymous summary of the chart already on this device — the four pillars, the five-phase counts, and today’s rhythm — are sent first to our Cloudflare Worker, then to OpenRouter, a United States–based model gateway operated under the Dao Wellness account. We do not send your name, your email, or the raw place or time of your birth. OpenRouter’s privacy policy and data-processing terms cover that hop. We instruct OpenRouter to ignore the DeepSeek provider and to deny data-collection providers, so the request is not sent to DeepSeek’s own servers in China; a DeepSeek model may still be served by another OpenRouter provider outside China. Daora does not store your questions. You can keep answers on this device at any time by leaving the online chat unset.

## Draft privacy notice — DeepSeek direct (alternative)

Use this wording only if the Worker has been pointed at DeepSeek’s own API:

> If online chat is configured to call DeepSeek’s own service (`api.deepseek.com`), the same anonymous summary is sent to DeepSeek, which is operated from the People’s Republic of China and is subject to DeepSeek’s privacy policy and applicable local law. We still do not send your name, your email, or the raw place or time of your birth. Prefer the OpenRouter default unless you have a reason to call DeepSeek directly. Daora does not store your questions. You can keep answers on this device by leaving the online chat unset.

## Tests

From the repository root:

```bash
node --test tests/hulu-worker.test.mjs tests/hulu-answers.test.mjs
```

The Worker tests mock the upstream API and a KV store. They cover the daily question limit, the spend caps, fallback, PII stripping, and a banned-word check on the system prompt. They do not call a live network or need a key.
