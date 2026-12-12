import { useAuth } from "../../app/providers/AuthProvider";
import { useLocalization } from "../../lib/i18n/LocalizationProvider";

export function HomePage() {
  const { claims } = useAuth();
  const { t } = useLocalization();

  const name =
    (typeof claims?.name === "string" && claims.name) ||
    (typeof claims?.email === "string" && claims.email) ||
    "";

  return (
    <section className="page">
      <h1>
        {t("home.welcome")}
        {name ? `, ${name}` : ""}
      </h1>
      <p className="muted">
        {t("home.signedInAs")}: <code>{typeof claims?.email === "string" ? claims.email : "—"}</code>
      </p>
      <div className="card-grid">
        <div className="card">
          <h2>{t("data.title")}</h2>
          <p className="muted">Schemas, records and files — served by the project's Data Gateway.</p>
        </div>
        <div className="card">
          <h2>Logic</h2>
          <p className="muted">Workflows, functions and proxies live on Blocks Logic.</p>
        </div>
        <div className="card">
          <h2>{t("profile.title")}</h2>
          <p className="muted">Your session claims come straight from IAM's userInfo endpoint.</p>
        </div>
      </div>
    </section>
  );
}
