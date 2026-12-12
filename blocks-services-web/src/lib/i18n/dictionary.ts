/**
 * Build-time default dictionary — offline/first-paint safety net layered under
 * the cloud dictionaries loaded by LocalizationProvider. Keys here mirror the
 * seed JSON under blocks/localization/*.json (created by `blocks init` +
 * `blocks localization` pushes).
 */
export const defaultDictionary: Record<string, string> = {
  "app.title": "Blocks Services",
  "app.tagline": "Built on SELISE Blocks",
  "nav.home": "Home",
  "nav.assets": "Data",
  "nav.profile": "Profile",
  "auth.login": "Sign in",
  "auth.logout": "Sign out",
  "auth.loginWith": "Sign in with Blocks",
  "auth.loginConfiguredError": "Login is not configured. Register {callbackUrl} as a redirect URI on the OIDC client, then set VITE_BLOCKS_OIDC_CLIENT_ID in .env.",
  "auth.callbackError": "Sign-in failed. Please try again.",
  "auth.backToLogin": "Back to sign-in",
  "home.welcome": "Welcome",
  "home.signedInAs": "Signed in as",
  "home.openDocs": "Blocks docs",
  "data.title": "Data",
  "data.empty": "No schemas yet. Create one in the portal (Data → Data Gateway) or with `blocks data schema push`, then reload this page.",
  "data.totalCount": "schemas",
  "profile.title": "Profile",
  "profile.claims": "Session claims (from userInfo)",
  "common.loading": "Loading…",
  "common.language": "Language",
};
