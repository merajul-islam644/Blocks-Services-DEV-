// Blocks Services browse bridge — the local automation server the chat
// assistant's web_* tools talk to.
//
//   npm run browse-bridge    (from the repo root)
//   → http://127.0.0.1:8765
//
// Owns ONE persistent, headful Chromium (real Google Chrome when installed)
// with a profile under browse-bridge/profile — so login-gated sites work:
// log in once in that window and every later web_navigate/web_read/
// web_click/web_type runs as you. The SPA chat panel is this process's
// only caller.
//
// Security posture: binds to 127.0.0.1 ONLY; cross-origin calls are gated
// by an Origin allowlist (the app's own origins — override with
// BROWSE_BRIDGE_ORIGINS=a,b), and EVERY control route additionally demands
// the shared BROWSE_BRIDGE_AUTH_TOKEN (x-bridge-auth header). Origin
// filtering only constrains browsers; any local process can speak HTTP
// with no Origin at all, so the token is what actually gates access.
// Without the token the bridge fails CLOSED: everything but a minimal
// /health answers 503.
//
// Wire: POST {url} /navigate → {url,title,status}; POST {} /read →
// {url,title,snapshot(aria YAML, capped)}; POST {target} /click → {clicked};
// POST {target,text,enter} /type → {typed}; POST {full} /screenshot →
// {file,bytes}; POST {} /close → {closed}. Targets are visible text
// (matched by text/placeholder/role-name) or CSS selectors.

import express from "express";
import { chromium } from "playwright";
import { timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Minimal .env loader: browse-bridge/.env sits next to this file (never
// committed). Keys already present in the real environment win — the file
// only fills gaps.
const HERE = path.dirname(fileURLToPath(import.meta.url));
try {
  for (const line of readFileSync(path.join(HERE, ".env"), "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const key = match[1];
    let value = match[2];
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
} catch {
  // No browse-bridge/.env — everything rides on the real environment.
}

const PORT = Number(process.env.PORT) || 8765;
const HOST = "127.0.0.1";
const PROFILE_DIR = path.join(HERE, "profile");
const SHOT_DIR = path.join(HERE, "shots");
// Shared secret demanded on every control route. Fail-closed: unset token →
// every control route answers 503 with the fix in the message.
const AUTH_TOKEN = String(process.env.BROWSE_BRIDGE_AUTH_TOKEN || "").trim();
const ALLOWED_ORIGINS = (
  process.env.BROWSE_BRIDGE_ORIGINS ||
  [
    "https://dbvqhk.slsblx.com",
    "https://dbvqhk.slsblx.com:5173",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://localhost:5173",
  ].join(",")
)
  .split(",")
  .map((s) => s.trim());

// Constant-time compare once lengths match (length itself is not secret —
// the token is a local pairing secret, this just removes the easy
// byte-at-a-time oracle).
function tokenOk(req) {
  if (!AUTH_TOKEN) return false;
  const given = String(req.get("x-bridge-auth") ?? "");
  const a = Buffer.from(given);
  const b = Buffer.from(AUTH_TOKEN);
  return a.length === b.length && timingSafeEqual(a, b);
}

const SNAPSHOT_CAP = 24_000;

let context = null;
async function getContext() {
  if (!context) {
    // Prefer the REAL installed Chrome over Playwright's bundled Chromium —
    // Google's sign-in bot-detection fingerprints the bundled binary and
    // blocks it ("This browser or app may not be secure"); the installed
    // Chrome with the automation flags dropped usually passes. Falls back
    // to the bundled Chromium when Chrome isn't installed.
    const base = {
      // BROWSE_BRIDGE_HEADLESS=1 (browse-bridge/.env) runs the automation
      // browser invisible — no window popping up when the chatbot browses.
      // The persistent profile keeps its logins either way; unset it when
      // you need to watch the window or log in to a new site.
      headless: process.env.BROWSE_BRIDGE_HEADLESS === "1",
      viewport: null, // follow the OS window — no fixed crop
      ignoreDefaultArgs: ["--enable-automation"],
      args: ["--disable-blink-features=AutomationControlled"],
      // The dev origin serves a self-signed cert. The user's own browser
      // trusts it; this automation browser must too, or every navigation
      // fails with ERR_CERT_AUTHORITY_INVALID. Automation-tool trade-off:
      // cert errors are ignored here by design — never enable this pattern
      // in a browser meant for untrusted browsing.
      ignoreHTTPSErrors: true,
    };
    try {
      context = await chromium.launchPersistentContext(PROFILE_DIR, { ...base, channel: "chrome" });
      console.log("[browse-bridge] automation browser: real Google Chrome");
    } catch {
      console.warn("[browse-bridge] Chrome not found — falling back to bundled Chromium");
      context = await chromium.launchPersistentContext(PROFILE_DIR, base);
    }
    context.on("close", () => {
      context = null;
    });
  }
  return context;
}

function getPage(ctx) {
  const alive = ctx.pages().filter((p) => !p.isClosed());
  return alive.at(-1) ?? ctx.newPage();
}

async function withPage(handler) {
  const page = getPage(await getContext());
  try {
    return await handler(page);
  } catch (e) {
    const msg = String(e?.message || e).split("\n")[0];
    throw new Error(msg);
  }
}

// Target resolution: CSS selector first, then visible text, then
// placeholder/aria-name — the names the accessibility snapshot shows.
async function resolveTarget(page, target) {
  const looksLikeSelector = /[#[.[]|^\/|::|=]|^[a-z]+(\[|$)/.test(target);
  if (looksLikeSelector) {
    // A text like "More information..." trips the selector heuristic (the
    // period) — a failed parse must fall through to text matching, not
    // surface as an error.
    try {
      const loc = page.locator(target).first();
      if ((await loc.count()) > 0) return { loc, how: "selector" };
    } catch {
      // Not a parseable selector — fall through.
    }
  }
  const byText = page.getByText(target, { exact: false }).first();
  if ((await byText.count()) > 0) return { loc: byText, how: "text" };
  const byPlaceholder = page.getByPlaceholder(target).first();
  if ((await byPlaceholder.count()) > 0) return { loc: byPlaceholder, how: "placeholder" };
  const byRole = page
    .getByRole("textbox", { name: target })
    .or(page.getByRole("searchbox", { name: target }))
    .or(page.getByRole("combobox", { name: target }))
    .or(page.getByRole("button", { name: target }))
    .or(page.getByRole("link", { name: target }))
    .first();
  if ((await byRole.count()) > 0) return { loc: byRole, how: "role-name" };
  throw new Error(`No visible element matching "${target}" on the current page.`);
}

const app = express();
app.use(express.json({ limit: "1mb" }));

// Loopback-only CORS + origin gate. The app's browser sends the auth token
// as a custom header, so preflight must allow it.
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin) {
    if (!ALLOWED_ORIGINS.includes(origin)) {
      return res.status(403).json({ error: "Origin not allowed by the browse bridge." });
    }
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-bridge-auth");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Vary", "Origin");
  }
  if (req.method === "OPTIONS") {
    // Private Network Access: a PUBLIC https page (the deployed origin)
    // targeting this loopback server gets Chrome's PNA preflight, which
    // demands Access-Control-Allow-Private-Network:true in the answer —
    // without it Chrome blocks the request before it ever reaches the auth
    // gate. Grant it for allowed origins only; the real request still has
    // to present the shared token.
    if (req.headers["access-control-request-private-network"] === "true") {
      res.setHeader("Access-Control-Allow-Private-Network", "true");
    }
    return res.sendStatus(204);
  }
  return next();
});

// Shared-secret auth gate — the real caller check. /health stays open but
// returns full status ONLY to an authenticated caller (a minimal
// {ok, auth:false} otherwise, so a probe can tell "reachable but
// unauthorized" apart from "down").
app.use((req, res, next) => {
  if (tokenOk(req)) return next();
  if (req.path === "/health") return res.json({ ok: true, auth: false });
  return res.status(AUTH_TOKEN ? 401 : 503).json({
    error: AUTH_TOKEN
      ? "Browse bridge auth failed — send BROWSE_BRIDGE_AUTH_TOKEN as the x-bridge-auth header."
      : "Browse bridge auth is not configured — set BROWSE_BRIDGE_AUTH_TOKEN in browse-bridge/.env and the same value as VITE_BROWSE_BRIDGE_TOKEN in the repo .env, then restart.",
  });
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, auth: true, browser: Boolean(context), origins: ALLOWED_ORIGINS });
});

app.post("/navigate", async (req, res) => {
  try {
    const url = String(req.body?.url || "").trim();
    if (!/^https?:\/\//i.test(url)) {
      return res.status(400).json({ error: "Only http(s) URLs can be navigated to." });
    }
    const out = await withPage(async (page) => {
      const resp = await page.goto(url, { waitUntil: "load", timeout: 45_000 });
      await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => {});
      return { url: page.url(), title: await page.title(), status: resp?.status() ?? null };
    });
    return res.json(out);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
});

app.post("/read", async (_req, res) => {
  try {
    const out = await withPage(async (page) => {
      await page.waitForLoadState("load", { timeout: 10_000 }).catch(() => {});
      let snapshot = "";
      try {
        snapshot = await page.locator("body").ariaSnapshot();
      } catch {
        snapshot = "(page has no accessible body — possibly a non-HTML document)";
      }
      if (snapshot.length > SNAPSHOT_CAP) {
        snapshot = `${snapshot.slice(0, SNAPSHOT_CAP)}\n[Snapshot truncated at ${SNAPSHOT_CAP} characters]`;
      }
      return { url: page.url(), title: await page.title(), snapshot };
    });
    return res.json(out);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
});

// PNG screenshot of the current page — saved to browse-bridge/shots; the
// chat cannot display images, so the tool reports the file path to the user.
app.post("/screenshot", async (req, res) => {
  try {
    const full = Boolean(req.body?.full);
    mkdirSync(SHOT_DIR, { recursive: true });
    const out = await withPage(async (page) => {
      const buf = await page.screenshot({ type: "png", fullPage: full });
      const file = path.join(SHOT_DIR, `shot-${Date.now()}.png`);
      writeFileSync(file, buf);
      return { file, bytes: buf.length };
    });
    return res.json(out);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
});

app.post("/click", async (req, res) => {
  try {
    const target = String(req.body?.target || "").trim();
    if (!target) return res.status(400).json({ error: "target is required." });
    const out = await withPage(async (page) => {
      const { loc, how } = await resolveTarget(page, target);
      await loc.click({ timeout: 10_000 });
      await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => {});
      return { clicked: `${target} (${how})` };
    });
    return res.json(out);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
});

app.post("/type", async (req, res) => {
  try {
    const target = String(req.body?.target || "").trim();
    const text = String(req.body?.text ?? "");
    const enter = Boolean(req.body?.enter);
    if (!target) return res.status(400).json({ error: "target is required." });
    const out = await withPage(async (page) => {
      const { loc, how } = await resolveTarget(page, target);
      await loc.fill(text, { timeout: 10_000 });
      if (enter) await page.keyboard.press("Enter");
      return { typed: `${target} (${how})${enter ? " + Enter" : ""}` };
    });
    return res.json(out);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
});

// Close the automation browser on demand — the chatbot's web_close tool
// maps here ("browser bondho koro"). The window STAYS OPEN between agent
// navigations until the user closes it or the agent gets this command; the
// persistent profile keeps every login, and the next navigation relaunches
// it exactly as it was.
app.post("/close", async (_req, res) => {
  if (!context) return res.json({ closed: false, note: "browser not running" });
  const ctx = context;
  context = null;
  try {
    await ctx.close();
    return res.json({ closed: true });
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
});

const server = app.listen(PORT, HOST, () => {
  console.log(`Blocks Services browse bridge on http://${HOST}:${PORT}`);
  console.log(`Allowed origins: ${ALLOWED_ORIGINS.join(", ")}`);
  if (!AUTH_TOKEN) {
    console.warn("[browse-bridge] BROWSE_BRIDGE_AUTH_TOKEN is NOT set — every control route answers 503 (fail closed).");
    console.warn("[browse-bridge] Fix: put the same random value in browse-bridge/.env (BROWSE_BRIDGE_AUTH_TOKEN=…) and the repo-root .env (VITE_BROWSE_BRIDGE_TOKEN=…), then restart.");
  } else {
    console.log("[browse-bridge] shared-secret auth: ON (x-bridge-auth header)");
  }
});

for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    context?.close().catch(() => {});
    server.close(() => process.exit(0));
  });
}
