# browse-bridge — the chat assistant's automation browser

The AI chat's `web_*` tools drive a **real local Chrome** through this tiny
loopback server. Playwright cannot run inside the SPA, so this Node process
owns the browser and the chat panel talks to it over HTTP on
`127.0.0.1:8765`.

## Start it

```bash
npm run browse-bridge     # from the repo root
```

First run: `npm install` inside this folder (`express` + `playwright`).
A bundled-Chromium fallback needs `npm run setup` once; the installed
**Google Chrome** is used automatically when present and is what gets past
Google's sign-in bot detection.

## Configure (required)

The bridge fails closed without a shared token:

1. Create `browse-bridge/.env` (never committed):
   ```
   BROWSE_BRIDGE_AUTH_TOKEN=<any long random string>
   # optional:
   BROWSE_BRIDGE_HEADLESS=1       # browse without a visible window
   BROWSE_BRIDGE_ORIGINS=https://dbvqhk.slsblx.com,http://localhost:5173
   ```
2. Put the **same value** as `VITE_BROWSE_BRIDGE_TOKEN` in the repo-root
   `.env` (or type it into Chat settings → "Bridge auth token").

## Login-gated sites

The browser uses a persistent profile (`browse-bridge/profile`,
git-ignored). Open the window once (run without `BROWSE_BRIDGE_HEADLESS`),
log in manually, and every later `web_navigate/web_read/web_click/
web_type` runs as that logged-in user — even after `web_close`, since
cookies live in the profile.

## Routes (all token-gated)

| Route | Body | Returns |
|---|---|---|
| `GET /health` | — | `{ok, auth, browser, origins}` |
| `POST /navigate` | `{url}` | `{url, title, status}` |
| `POST /read` | `{}` | `{url, title, snapshot}` (aria YAML, 24k cap) |
| `POST /click` | `{target}` | `{clicked}` |
| `POST /type` | `{target, text, enter}` | `{typed}` |
| `POST /screenshot` | `{full}` | `{file, bytes}` → `browse-bridge/shots/` |
| `POST /close` | `{}` | `{closed}` |

Targets are visible text (button/link label, placeholder, role name) or a
CSS selector. Only `http(s)` URLs; the server binds to loopback only.
