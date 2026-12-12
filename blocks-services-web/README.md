# blocks-services-web

Web app for **Blocks Services (dev)** — project key `Df8118358fcb14afa8212ad85e6756508`.
React 18 + Vite + TanStack Query, talking to Blocks exclusively through the
`@seliseblocks/client` singleton in `src/lib/blocks/client.ts`.

## Configuration (`.env`)

| Var | Value |
|---|---|
| `VITE_BLOCKS_APP_DOMAIN` | `https://dbvdod.dev.slsblx.com` |
| `VITE_BLOCKS_DEV_HOST` | `dbvdod.dev.slsblx.com` |
| `VITE_BLOCKS_API_URL` | `https://dev-blocksapi.slsblx.com` — must share the app domain's registrable domain, or the session cookie never lands |
| `VITE_BLOCKS_OIDC_CLIENT_ID` | `95f857a3-283f-4d68-9532-afd0cf8f1c6f` ("Blocks Services Web" public client) |
| `VITE_BLOCKS_OIDC_URL` | `https://dev-iam.blocksdevelopers.com` |
| `VITE_BLOCKS_X_BLOCKS_KEY` | `Df8118358fcb14afa8212ad85e6756508` |

## Local dev loop (HTTPS is mandatory for login)

The hosted IAM login sets a `Secure` session cookie — it only lands on HTTPS
on the project's real domain, never on `http://` or `localhost`.

```bash
npm install
npm run cert      # writes .cert/dev-key.pem + .cert/dev-cert.pem (selfsigned)
# add a hosts entry: 127.0.0.1  dbvdod.dev.slsblx.com  (requires elevation)
npm run dev
```

Then open **`https://dbvdod.dev.slsblx.com:5173`** — exactly that URL.

Trust the self-signed cert once (Windows, elevated prompt):
`certutil -addstore -f Root .cert\dev-cert.pem`, then restart the browser.

The OIDC client already carries both redirect URIs:

- `https://dbvdod.dev.slsblx.com/login/callback` (deployed origin)
- `https://dbvdod.dev.slsblx.com:5173/login/callback` (local dev origin)

## Where things live

| Path | Role |
|---|---|
| `src/lib/blocks/config.ts` | Reads `VITE_BLOCKS_*`; `isLoginConfigured()` gate |
| `src/lib/blocks/client.ts` | The single `blocksClient` — import it, never re-create it |
| `src/lib/blocks/auth.ts` | `startLogin` / `completeLogin` / `fetchSessionClaims` / `logout` / `getValidAccessToken` |
| `src/app/providers/AuthProvider.tsx` | `status` + `claims`, refresh on mount / 5 min / tab-visible |
| `src/app/router/guards.tsx` | `RequireAuth`, `RedirectIfAuthenticated` |
| `src/app/router/routes.tsx` | `/login`, `/login/callback`, protected `/`, `/assets`, `/profile` |
| `src/lib/i18n/LocalizationProvider.tsx` | Cloud dictionaries + `t()` over a build-time default dictionary |

## Notes

- `/login/callback` must never be wrapped in auth guards — it is reachable by
  definition while unauthenticated.
- The Data page (`/assets`) lists the project's schemas live via
  `blocksClient.data.schemas.list()`. The project currently has zero schemas;
  when you add one, CRUD goes through `blocksClient.data.collection<T>()` —
  see `.agents/skills/blocks-data-gateway-crud/SKILL.md`.
- First user: `dev-project@yopmail.com` exists in this project realm. More
  users: portal → Identity & Access → Users (CLI user admin is blocked on this
  deployment until a root-tenant device client is registered — see the repo's
  `AGENTS.md` notes).
- CLI note: `blocks use` (project selection) is blocked on this dev deployment
  with "Only root-tenant users are allowed to start impersonation". Project
  administration goes through the portal (dev-os.blocksdevelopers.com) until
  SELISE registers a root-realm device-flow client.
