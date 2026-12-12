import { ArrowLeftRight, CloudSun } from "lucide-react";
import { useState } from "react";
import { BlocksApiError } from "@seliseblocks/client";
import { useLocalization } from "../../lib/i18n/LocalizationProvider";
import { blocksClient } from "../../lib/blocks/client";
import { describeLogicError } from "../logic/logicApi";
import { useProxiesLive } from "../logic/useLogic";
import { Alert } from "../../shared/ui/Alert";
import { ActionButton } from "../../shared/ui/ActionButton";
import { PageHeader } from "../../shared/ui/PageHeader";
import { Skeleton } from "../../shared/ui/Skeleton";
import { StatusPill } from "../../shared/ui/StatusPill";

type ForecastResponse = {
  current?: {
    time: string;
    temperature_2m: number;
    weather_code: number;
  };
};

const CITIES: { key: string; latitude: number; longitude: number }[] = [
  { key: "proxy.city.berlin", latitude: 52.52, longitude: 13.41 },
  { key: "proxy.city.hamburg", latitude: 53.55, longitude: 9.99 },
  { key: "proxy.city.munich", latitude: 48.14, longitude: 11.58 },
  { key: "proxy.city.cologne", latitude: 50.94, longitude: 6.96 },
  { key: "proxy.city.newYork", latitude: 40.71, longitude: -74.01 },
  { key: "proxy.city.dhaka", latitude: 23.81, longitude: 90.41 }
];

// WMO weather interpretation codes → short description (technical labels;
// move into translation dictionaries when localizing).
const WEATHER: Record<number, string> = {
  0: "proxy.wx.0",
  1: "proxy.wx.1",
  2: "proxy.wx.2",
  3: "proxy.wx.3",
  45: "proxy.wx.45",
  48: "proxy.wx.48",
  51: "proxy.wx.51",
  53: "proxy.wx.53",
  55: "proxy.wx.55",
  61: "proxy.wx.61",
  63: "proxy.wx.63",
  65: "proxy.wx.65",
  71: "proxy.wx.71",
  73: "proxy.wx.73",
  75: "proxy.wx.75",
  80: "proxy.wx.80",
  81: "proxy.wx.81",
  82: "proxy.wx.82",
  95: "proxy.wx.95"
};

// The demo weather lookup targets the first live proxy of THIS tenant
// (was: a hard-coded build-time inventory slug, which only existed on dev).
export function ProxyPage() {
  const { t } = useLocalization();
  const proxiesQuery = useProxiesLive();
  const proxies = proxiesQuery.data ?? [];
  const proxy = proxies[0];
  const [cityKey, setCityKey] = useState<string>("proxy.city.berlin");
  const [weather, setWeather] = useState<ForecastResponse["current"] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const city = CITIES.find((entry) => entry.key === cityKey) ?? CITIES[0]!;

  async function fetchWeather() {
    if (!proxy) return;
    setError(null);
    setWeather(null);
    setBusy(true);
    try {
      const result = await blocksClient.logic.proxy.request<ForecastResponse>(proxy.slug, {
        method: "GET",
        path: "forecast",
        query: {
          latitude: String(city.latitude),
          longitude: String(city.longitude),
          current: "temperature_2m,weather_code"
        }
      });
      setWeather(result.current ?? null);
    } catch (err) {
      setError(describeProxyError(err, t));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <PageHeader title={t("proxy.title")} subtitle={t("proxy.subtitle")} />

      {proxiesQuery.isPending ? (
        <div className="panel"><Skeleton className="skeleton-line-lg" /></div>
      ) : proxiesQuery.isError ? (
        <Alert tone="error">{describeLogicError(proxiesQuery.error, t)}</Alert>
      ) : (
        <>
          {proxy ? (
            <div className="profile-card">
              <span className="icon-tile"><ArrowLeftRight size={20} /></span>
              <div className="profile-heading">
                <h3>{proxy.name}</h3>
                {proxy.description ? <span className="muted">{proxy.description}</span> : null}
                <div className="chips">
                  <StatusPill tone={proxy.enabled === false ? "neutral" : "good"}>
                    {proxy.enabled === false ? t("proxy.disabled") : t("proxy.enabled")}
                  </StatusPill>
                  <span className="chip">slug: {proxy.slug}</span>
                  {proxy.upstreamMasked ? <span className="chip mono">{proxy.upstreamMasked}</span> : null}
                  {typeof proxy.calls24h === "number" ? <span className="chip">{`${t("proxy.calls24h")}: ${proxy.calls24h}`}</span> : null}
                </div>
              </div>
            </div>
          ) : null}

          {proxies.length > 1 ? (
            <div className="panel">
              <div className="panel-title"><ArrowLeftRight size={16} /><span>{t("proxy.allTitle")}</span></div>
              <ul className="service-list">
                {proxies.map((entry) => (
                  <li key={entry.itemId} className="service-row">
                    <span className="service-text">
                      <strong>{entry.name}</strong>
                      <span className="muted mono">{entry.upstreamMasked ?? entry.slug}</span>
                    </span>
                    <StatusPill tone={entry.enabled === false ? "neutral" : "good"}>
                      {entry.enabled === false ? t("proxy.disabled") : t("proxy.enabled")}
                    </StatusPill>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="panel">
            <div className="panel-title"><CloudSun size={16} /><span>{t("proxy.lookupTitle")}</span></div>
            <div className="form-field">
              <span>{t("proxy.city")}</span>
              <select value={cityKey} onChange={(event) => setCityKey(event.target.value as string)}>
                {CITIES.map((entry) => (
                  <option key={entry.key} value={entry.key}>{t(entry.key)}</option>
                ))}
              </select>
            </div>
            <div className="form-actions" style={{ justifyContent: "flex-start" }}>
              <ActionButton onClick={fetchWeather} disabled={busy || !proxy} icon={<CloudSun size={16} />}>
                {busy ? t("proxy.fetching") : t("proxy.fetchWeather")}
              </ActionButton>
            </div>
          </div>

          {error ? <Alert tone="error">{error}</Alert> : null}

          <div className="panel">
            <div className="panel-title"><CloudSun size={16} /><span>{t("proxy.resultTitle")}</span></div>
            {busy ? (
              <Skeleton className="skeleton-line-lg" />
            ) : weather ? (
              <div className="metrics">
                <Metric label={t("proxy.city")} value={t(cityKey)} />
                <Metric label={t("proxy.temperature")} value={`${weather.temperature_2m} °C`} strong />
                <Metric label={t("proxy.conditions")} value={weatherLabel(weather.weather_code, t)} />
                <Metric label={t("proxy.observedAt")} value={weather.time} />
              </div>
            ) : (
              !busy && !error ? <p className="muted">{t("proxy.resultEmpty")}</p> : null
            )}
          </div>
        </>
      )}
    </section>
  );
}

function weatherLabel(code: number | undefined, t: (key: string) => string): string {
  if (code === undefined) return "—";
  const key = WEATHER[code];
  return key ? t(key) : `${t("proxy.wx.unknown")} (${code})`;
}

function Metric({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong className={strong ? "" : "metric-mono"}>{value}</strong>
    </div>
  );
}

function describeProxyError(err: unknown, t: (key: string, fallback?: string) => string): string {
  if (err instanceof BlocksApiError) {
    const code = (err.body as { code?: string } | null)?.code;
    return `${t("proxy.callFailed")}: ${code ?? err.statusText} (${err.status})`;
  }
  return t("common.error");
}
