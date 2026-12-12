import { Navigate, Route, Routes } from "react-router-dom";
import {
  ArrowLeftRight, Bell, Braces, Building2, CalendarDays, EyeOff, Fingerprint, HardDrive,
  History, KeyRound, LayoutDashboard, Lock, Mail, Radar, Rocket, ShieldCheck,
  Table2, Users, Workflow, Copy
} from "lucide-react";
import { AppShell } from "../layout/AppShell";
import { RequireAuth, RedirectIfAuthenticated } from "./guards";
import { LoginPage } from "../../features/auth/LoginPage";
import { CallbackPage } from "../../features/auth/CallbackPage";
import { HomePage } from "../../features/home/HomePage";
import { AssetsPage } from "../../features/assets/AssetsPage";
import { ProfilePage } from "../../features/profile/ProfilePage";
import { ErrorPage } from "../../features/error/ErrorPage";
import { ComingSoonPage } from "../../features/placeholder/ComingSoonPage";

/**
 * /login and /login/callback stay OUTSIDE RequireAuth/RedirectIfAuthenticated
 * guards — the callback must be reachable while the user is still
 * unauthenticated by definition. Only /login gets RedirectIfAuthenticated.
 *
 * Sidebar routes without a ported feature render ComingSoonPage — the nav,
 * breadcrumb, and design are live; the feature is pending.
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
        <Route path="/profile" element={<ProfilePage />} />

        {/* Logic group */}
        <Route path="/logic" element={<ComingSoonPage icon={LayoutDashboard} labelKey="nav.groupOverview" featureKey="Logic" />} />
        <Route path="/schedules" element={<ComingSoonPage icon={CalendarDays} labelKey="nav.schedules" />} />
        <Route path="/workflow" element={<ComingSoonPage icon={Workflow} labelKey="nav.workflow" />} />
        <Route path="/functions" element={<ComingSoonPage icon={Braces} labelKey="nav.functions" />} />
        <Route path="/proxy" element={<ComingSoonPage icon={ArrowLeftRight} labelKey="nav.proxy" />} />

        {/* OS group */}
        <Route path="/secrets" element={<ComingSoonPage icon={EyeOff} labelKey="nav.secrets" />} />
        <Route path="/captcha" element={<ComingSoonPage icon={ShieldCheck} labelKey="nav.captcha" />} />
        <Route path="/channels" element={<ComingSoonPage icon={Bell} labelKey="nav.channels" />} />
        <Route path="/oidc" element={<ComingSoonPage icon={Fingerprint} labelKey="nav.oidc" />} />
        <Route path="/releases" element={<ComingSoonPage icon={Rocket} labelKey="nav.releases" />} />
        <Route path="/mail" element={<ComingSoonPage icon={Mail} labelKey="nav.mail" />} />

        {/* IAM group */}
        <Route path="/iam" element={<ComingSoonPage icon={LayoutDashboard} labelKey="nav.groupOverview" featureKey="IAM" />} />
        <Route path="/users" element={<ComingSoonPage icon={Users} labelKey="nav.users" />} />
        <Route path="/roles" element={<ComingSoonPage icon={KeyRound} labelKey="nav.roles" />} />
        <Route path="/permissions" element={<ComingSoonPage icon={Lock} labelKey="nav.permissions" />} />
        <Route path="/organizations" element={<ComingSoonPage icon={Building2} labelKey="nav.organizations" />} />
        <Route path="/mfa" element={<ComingSoonPage icon={ShieldCheck} labelKey="nav.mfa" />} />

        {/* Data group — /schemas has the live schema list; the rest are pending */}
        <Route path="/data" element={<ComingSoonPage icon={LayoutDashboard} labelKey="nav.groupOverview" featureKey="Data" />} />
        <Route path="/records" element={<ComingSoonPage icon={Table2} labelKey="nav.records" />} />
        <Route path="/storage" element={<ComingSoonPage icon={HardDrive} labelKey="nav.storage" />} />
        <Route path="/schemas" element={<AssetsPage />} />
        <Route path="/provider" element={<ComingSoonPage icon={HardDrive} labelKey="nav.provider" />} />
        <Route path="/assets" element={<Navigate to="/schemas" replace />} />

        {/* Audit consoles */}
        <Route path="/api-audit" element={<ComingSoonPage icon={Radar} labelKey="nav.apiAudit" />} />
        <Route path="/audit-history" element={<ComingSoonPage icon={History} labelKey="nav.auditHistory" />} />
        <Route path="/duplicate-api-audit" element={<ComingSoonPage icon={Copy} labelKey="nav.duplicateApiAudit" />} />

        <Route path="*" element={<ErrorPage />} />
      </Route>
    </Routes>
  );
}
