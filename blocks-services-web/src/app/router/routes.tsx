import { Route, Routes } from "react-router-dom";
import { AppShell } from "../../components/AppShell";
import { RequireAuth, RedirectIfAuthenticated } from "./guards";
import { LoginPage } from "../../features/auth/LoginPage";
import { CallbackPage } from "../../features/auth/CallbackPage";
import { HomePage } from "../../features/home/HomePage";
import { AssetsPage } from "../../features/assets/AssetsPage";
import { ProfilePage } from "../../features/profile/ProfilePage";
import { ErrorPage } from "../../features/error/ErrorPage";

/**
 * /login and /login/callback stay OUTSIDE RequireAuth/RedirectIfAuthenticated
 * guards — the callback must be reachable while the user is still
 * unauthenticated by definition. Only /login gets RedirectIfAuthenticated.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <RedirectIfAuthenticated>
            <LoginPage />
          </RedirectIfAuthenticated>
        }
      />
      <Route path="/login/callback" element={<CallbackPage />} />
      <Route
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route path="/" element={<HomePage />} />
        <Route path="/assets" element={<AssetsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<ErrorPage />} />
      </Route>
    </Routes>
  );
}
