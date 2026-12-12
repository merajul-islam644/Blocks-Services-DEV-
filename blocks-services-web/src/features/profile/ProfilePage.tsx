import { useAuth } from "../../app/providers/AuthProvider";
import { useLocalization } from "../../lib/i18n/LocalizationProvider";

export function ProfilePage() {
  const { claims } = useAuth();
  const { t } = useLocalization();

  return (
    <section className="page">
      <h1>{t("profile.title")}</h1>
      <p className="muted">{t("profile.claims")}</p>
      <pre className="claims-view">{JSON.stringify(claims, null, 2)}</pre>
    </section>
  );
}
