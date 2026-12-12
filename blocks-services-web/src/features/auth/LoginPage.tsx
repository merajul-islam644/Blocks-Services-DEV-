import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../app/providers/AuthProvider";
import { isLoginConfigured } from "../../lib/blocks/config";
import { useLocalization } from "../../lib/i18n/LocalizationProvider";

export function LoginPage() {
  const { login } = useAuth();
  const { t } = useLocalization();
  const [searchParams] = useSearchParams();
  const [pending, setPending] = useState(false);

  const configured = isLoginConfigured();
  const returnTo = searchParams.get("returnTo") || "/";
  const callbackUrl = `${window.location.origin}/login/callback`;

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <span className="brand-mark brand-mark--lg" aria-hidden="true" />
        <h1>{t("app.title")}</h1>
        <p className="auth-card__tagline">{t("app.tagline")}</p>
        {configured ? (
          <button
            type="button"
            className="btn btn--primary btn--block"
            disabled={pending}
            onClick={() => {
              setPending(true);
              login(returnTo);
            }}
          >
            {pending ? t("common.loading") : t("auth.loginWith")}
          </button>
        ) : (
          <div className="alert alert--warning" role="alert">
            {t("auth.loginConfiguredError").replace("{callbackUrl}", callbackUrl)}
          </div>
        )}
      </div>
    </div>
  );
}
