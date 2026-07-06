# Oxford Learning Center

A single Node.js/Express service (`index.js`) that:
- exposes a JSON API (`/api/health`, `POST /api/register`),
- serves a static marketing site + registration form, and
- runs a Telegram bot (`node-telegram-bot-api`, long polling) that forwards each
  registration to a Telegram supergroup.

Frontend files (`index.html`, `register.html`, `config.js`, `*.css`, `register.js`,
`scene.js`, `main.js`) are plain static assets. Backend logic lives in `index.js`,
`storage.js`, and `telegram.js`.

## Cursor Cloud specific instructions

Standard commands live in `package.json` (`npm install`, `npm run dev` = `node index.js`).
The server listens on port 3000. There is **no lint config and no test suite** in this
repo (only `start`/`dev` scripts), so there is nothing to lint or `npm test`.

### Configuration / secrets
- Config is read from `.env`, falling back to `bot.env` if `TELEGRAM_BOT_TOKEN` is
  missing. Both files are committed and contain a live `TELEGRAM_BOT_TOKEN` and
  `TELEGRAM_CHAT_ID` (a supergroup), so the bot + registration flow work out of the box.
- `.env`/`bot.env` may have CRLF line endings; if you read the token in a shell, strip
  `\r` (e.g. `tr -d '\r\n'`) or a raw `curl` URL to Telegram will be "malformed".

### Known repo-layout caveat (do NOT "fix" as part of setup)
This repo was uploaded flat, but the code expects a subfolder layout
(`render.yaml` uses `rootDir: bot`; `index.js` sets static `ROOT = __dirname/..`; the
HTML loads scripts from `js/scene.js`, `js/register.js`, `js/main.js`). Consequences in
this checkout:
- The Express static server does **not** serve the site — `GET /index.html` and
  `/register.html` return **404** (static root resolves outside the project).
- The HTML references a non-existent `js/` folder, so the browser UI's JS never loads
  and the form falls back to a native (broken) submit.
So the browser UI is not functional as-is; the **backend API + Telegram bot are fully
functional**. Test core functionality via the API, not the served pages.

### Verifying the app end-to-end
```
npm run dev              # start server (port 3000); logs "Telegram bot ishga tushdi"
curl http://localhost:3000/api/health
curl -X POST http://localhost:3000/api/register -H 'Content-Type: application/json' \
  -d '{"firstName":"A","lastName":"B","phone":"901112233","testType":"IELTS Mock Test","studentId":"OLC-2026-TEST","paymentId":"TEST-1","isTestMode":true}'
```
`{"ok":true,"message":"Telegram ga yuborildi"}` means the message was delivered to the
supergroup. Registrations are persisted to `./data/registrations.json`.

### Gotchas
- The bot uses long polling: only one process may poll a token at a time. Do not run two
  server instances at once (Telegram returns 409 Conflict).
- Telegram sends occasionally fail with a transient `EFATAL: Error: socket hang up`;
  simply retry — subsequent calls succeed.
- `node_modules/` and `data/` are created at the repo root and are **not** matched by
  `.gitignore` (its rules are `bot/`-prefixed). Do not commit them.
