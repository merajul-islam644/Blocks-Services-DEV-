export function LoadingScreen({ label }: { label?: string }) {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p>{label ?? "Loading…"}</p>
    </div>
  );
}
