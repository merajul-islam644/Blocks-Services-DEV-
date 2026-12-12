import { CalendarDays, Clock } from "lucide-react";
import { useLocalization } from "../../lib/i18n/LocalizationProvider";
import { describeLogicError } from "../logic/logicApi";
import { useSchedulesLive } from "../logic/useLogic";
import { Alert } from "../../shared/ui/Alert";
import { EmptyState } from "../../shared/ui/EmptyState";
import { PageHeader } from "../../shared/ui/PageHeader";
import { Skeleton } from "../../shared/ui/Skeleton";
import { StatusPill } from "../../shared/ui/StatusPill";

// Portal webhook schedules, live from /logic/v4/Scheduler/GetSchedules (this
// tenant's own rows — the old page showed the build-time inventory snapshot).
// Schedule triggers living INSIDE workflows are visible on the workflow's own
// definition, not in this listing.
export function SchedulesPage() {
  const { t } = useLocalization();
  const query = useSchedulesLive();
  const schedules = query.data ?? [];

  return (
    <section>
      <PageHeader title={t("schedules.title")} subtitle={t("schedules.subtitle")} />

      {query.isPending ? (
        <div className="panel"><Skeleton className="skeleton-line-lg" /><Skeleton className="skeleton-line" /></div>
      ) : query.isError ? (
        <Alert tone="error">{describeLogicError(query.error, t)}</Alert>
      ) : schedules.length === 0 ? (
        <EmptyState icon={<CalendarDays size={28} />} title={t("schedules.emptyTitle")} description={t("schedules.emptyDesc")} />
      ) : (
        schedules.map((entry) => (
          <div key={entry.itemId} className="panel">
            <div className="profile-heading" style={{ marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 18 }}>{entry.name}</h3>
              <span className="chip">{t("schedules.schedulerBadge")}</span>
              <StatusPill tone={entry.isActive === false ? "neutral" : "good"}>
                {entry.isActive === false ? t("schedules.inactive") : t("schedules.active")}
              </StatusPill>
            </div>
            {entry.description ? <p className="muted" style={{ margin: "4px 0 10px" }}>{entry.description}</p> : null}
            <div className="chips" style={{ margin: "10px 0" }}>
              {entry.cron ? <span className="chip"><Clock size={12} /> cron: {entry.cron}{entry.timezone ? ` (${entry.timezone})` : ""}</span> : null}
              {entry.method ? <span className="chip mono">{entry.method} {t("schedules.endpoint")}</span> : null}
            </div>
          </div>
        ))
      )}

      <div className="panel">
        <div className="panel-title"><Clock size={16} /><span>{t("schedules.managedTitle")}</span></div>
        <p className="muted">{t("schedules.managedNote")}</p>
      </div>
    </section>
  );
}
