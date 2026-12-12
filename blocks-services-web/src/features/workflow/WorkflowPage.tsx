import { Workflow } from "lucide-react";
import { useLocalization } from "../../lib/i18n/LocalizationProvider";
import { describeLogicError } from "../logic/logicApi";
import { useWorkflowsLive } from "../logic/useLogic";
import { Alert } from "../../shared/ui/Alert";
import { EmptyState } from "../../shared/ui/EmptyState";
import { PageHeader } from "../../shared/ui/PageHeader";
import { Skeleton } from "../../shared/ui/Skeleton";
import { StatusPill } from "../../shared/ui/StatusPill";

// Live from /logic/v4/Workflow/GetAll — this tenant's own workflows, fresh on
// every load (the old build-time inventory showed dev's rows everywhere).
export function WorkflowPage() {
  const { t } = useLocalization();
  const query = useWorkflowsLive();
  const workflows = query.data ?? [];

  return (
    <section>
      <PageHeader title={t("workflow.title")} subtitle={t("workflow.subtitle")} />

      {query.isPending ? (
        <div className="panel"><Skeleton className="skeleton-line-lg" /><Skeleton className="skeleton-line" /></div>
      ) : query.isError ? (
        <Alert tone="error">{describeLogicError(query.error, t)}</Alert>
      ) : workflows.length === 0 ? (
        <EmptyState icon={<Workflow size={28} />} title={t("workflow.emptyTitle")} description={t("workflow.emptyDesc")} />
      ) : (
        workflows.map((entry) => <WorkflowCard key={entry.itemId} entry={entry} />)
      )}

      <div className="panel">
        <div className="panel-title"><Workflow size={16} /><span>{t("workflow.managedTitle")}</span></div>
        <p className="muted">{t("workflow.managedNote")}</p>
      </div>
    </section>
  );
}

function WorkflowCard({ entry }: { entry: NonNullable<ReturnType<typeof useWorkflowsLive>["data"]>[number] }) {
  const { t } = useLocalization();

  return (
    <div className="panel">
      <div className="profile-heading" style={{ marginBottom: 8 }}>
        <h3 style={{ margin: 0, fontSize: 18 }}>{entry.name}</h3>
        <StatusPill tone={entry.isPublished ? "good" : "neutral"}>
          {entry.isPublished ? t("workflow.published") : t("workflow.draft")}
        </StatusPill>
      </div>
      {entry.description ? <p className="muted">{entry.description}</p> : null}
      <div className="chips" style={{ margin: "10px 0" }}>
        <span className="chip">id: {entry.itemId.slice(0, 8)}…</span>
        {entry.isDirty ? <span className="chip">{t("workflow.unsavedChanges")}</span> : null}
        {entry.lastUpdatedDate ? <span className="chip">{`${t("workflow.lastUpdated")}: ${new Date(entry.lastUpdatedDate).toLocaleString()}`}</span> : null}
      </div>
    </div>
  );
}
