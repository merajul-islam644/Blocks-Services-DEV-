import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../app/providers/AuthProvider";
import { useLocalization } from "../lib/i18n/LocalizationProvider";

export function AppShell() {
  const { claims, logout } = useAuth();
  const { t, language, languages, setLanguage } = useLocalization();

  const email = typeof claims?.email === "string" ? claims.email : "";

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header__brand">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">{t("app.title")}</span>
        </div>
        <nav className="app-nav" aria-label="Main">
          <NavLink to="/" end>{t("nav.home")}</NavLink>
          <NavLink to="/assets">{t("nav.assets")}</NavLink>
          <NavLink to="/profile">{t("nav.profile")}</NavLink>
        </nav>
        <div className="app-header__side">
          {languages.length > 1 && (
            <label className="language-switcher">
              <span className="visually-hidden">{t("common.language")}</span>
              <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                {languages.map((l) => (
                  <option key={l.languageCode} value={l.languageCode}>
                    {l.displayName ?? l.languageCode}
                  </option>
                ))}
              </select>
            </label>
          )}
          {email && <span className="user-email">{email}</span>}
          <button type="button" className="btn btn--ghost" onClick={() => void logout()}>
            {t("auth.logout")}
          </button>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">{t("app.tagline")}</footer>
    </div>
  );
}
