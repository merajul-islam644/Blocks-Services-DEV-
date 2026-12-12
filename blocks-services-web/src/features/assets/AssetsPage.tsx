import { useQuery } from "@tanstack/react-query";
import { blocksClient } from "../../lib/blocks/client";
import { LoadingScreen } from "../../components/LoadingScreen";
import { useLocalization } from "../../lib/i18n/LocalizationProvider";

interface SchemaSummary {
  schemaName?: string;
  displayName?: string;
  schemaType?: string;
  [key: string]: unknown;
}

/**
 * Live example of reading the project's data model through the shared
 * blocksClient. Once real schemas exist, CRUD goes through
 * blocksClient.data.collection<T>("Product", { fields: [...] }) —
 * see .agents/skills/blocks-data-gateway-crud/SKILL.md for the full pattern.
 */
async function listSchemas(): Promise<SchemaSummary[]> {
  const response = await blocksClient.data.schemas.list({ pageNo: 1, pageSize: 50 });
  const record = response as { data?: { items?: SchemaSummary[] } ; items?: SchemaSummary[] } | null;
  return record?.data?.items ?? record?.items ?? [];
}

export function AssetsPage() {
  const { t } = useLocalization();
  const query = useQuery({ queryKey: ["schemas"], queryFn: listSchemas });

  if (query.isLoading) return <LoadingScreen label={t("common.loading")} />;

  if (query.isError) {
    return (
      <section className="page">
        <h1>{t("data.title")}</h1>
        <div className="alert alert--error" role="alert">
          {query.error instanceof Error ? query.error.message : String(query.error)}
        </div>
      </section>
    );
  }

  const schemas = query.data ?? [];

  return (
    <section className="page">
      <h1>{t("data.title")}</h1>
      {schemas.length === 0 ? (
        <div className="alert alert--info" role="status">
          {t("data.empty")}
        </div>
      ) : (
        <ul className="schema-list">
          {schemas.map((s, i) => (
            <li key={(s.schemaName as string) ?? i} className="card">
              <strong>{s.displayName ?? s.schemaName}</strong>
              {s.schemaType ? <span className="badge">{String(s.schemaType)}</span> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
