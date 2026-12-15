export default function Loading() {
  return (
    <div role="status" aria-label="Cargando reservas">
      <div className="skeleton skeleton-heading" />
      <div className="metrics">
        {[1, 2, 3].map((n) => (
          <div key={n} className="skeleton skeleton-metric" />
        ))}
      </div>
      <div className="skeleton skeleton-table" />
      <span className="sr-only">Cargando reservas…</span>
    </div>
  );
}
