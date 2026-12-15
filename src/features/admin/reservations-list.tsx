"use client";
import { useReservations } from "@/lib/reservations/use-reservations";
import { useBookingDrafts } from "@/lib/reservations/use-booking-drafts";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, SlidersHorizontal, X } from "lucide-react";
import {
  statuses,
  statusLabels,
  type Reservation,
} from "@/lib/reservations/types";
import {
  filterReservations,
  type ReservationFilters,
} from "@/lib/reservations/filters";
import { ReservationTable } from "@/components/reservations/reservation-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { EmptyState } from "@/components/ui/empty-state";
const empty = { query: "", status: "", from: "", to: "" };
export function ReservationsList({
  reservations: initialReservations,
  initialStatus = "",
}: {
  reservations: Reservation[];
  initialStatus?: string;
}) {
  const { reservations, error } = useReservations(initialReservations);
  const drafts = useBookingDrafts();
  const [filters, setFilters] = useState<ReservationFilters>({
    ...empty,
    status: initialStatus,
  });
  const filtered = useMemo(
    () => filterReservations(reservations, filters),
    [reservations, filters],
  );
  const invalidDates =
    !!filters.from && !!filters.to && filters.from > filters.to;
  function update(key: keyof ReservationFilters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Reservas</h1>
        </div>
        <Button asChild>
          <Link href="/admin/reservas/nueva">
            <Plus size={18} />
            Crear reserva
          </Link>
        </Button>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {drafts.error && (
        <p className="form-error" role="alert">
          {drafts.error}
        </p>
      )}
      {!!drafts.drafts.length && (
        <Panel className="booking-drafts-panel">
          <div className="booking-drafts-heading">
            <h2>
              Borradores <span>{drafts.drafts.length}</span>
            </h2>
            <small>
              Guardados en este navegador · No bloquean disponibilidad
            </small>
          </div>
          <ul>
            {drafts.drafts.map((draft) => (
              <li key={draft.id}>
                <div>
                  <strong>{draft.customerName || "Cliente por definir"}</strong>
                  <span>{draft.propertyName || "Alojamiento por definir"}</span>
                </div>
                <div className="draft-details">
                  <span>
                    {draft.checkIn || "Entrada pendiente"} ·{" "}
                    {draft.checkOut || "Salida pendiente"}
                  </span>
                  <small>
                    {draft.editing
                      ? `Cambios de la reserva ${draft.reservationCode}`
                      : "Nueva reserva"}{" "}
                    ·{" "}
                    {new Date(draft.updatedAt).toLocaleString("es-CO", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </small>
                </div>
                <Button asChild variant="secondary" size="sm">
                  <Link
                    href={`/admin/reservas/nueva?borrador=${draft.id}`}
                    aria-label={`Retomar borrador de ${draft.customerName || "cliente por definir"}`}
                  >
                    Retomar borrador
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      <Panel className="filter-panel">
        <div className="filters">
          <div className="search-field">
            <label htmlFor="search-reservations" className="sr-only">
              Buscar código, huésped o unidad
            </label>
            <Search size={17} aria-hidden />
            <Input
              id="search-reservations"
              placeholder="Buscar código, huésped o unidad…"
              value={filters.query}
              onChange={(e) => update("query", e.target.value)}
            />
          </div>
          <label className="select-label">
            <SlidersHorizontal size={15} aria-hidden />
            <select
              aria-label="Estado de la reserva"
              value={filters.status}
              onChange={(e) => update("status", e.target.value)}
            >
              <option value="">Todos los estados</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {statusLabels[s]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="date-filters">
          <span>Estancias entre</span>
          <label>
            <span className="sr-only">Fecha inicial</span>
            <Input
              type="date"
              aria-label="Fecha inicial"
              value={filters.from}
              onChange={(e) => update("from", e.target.value)}
            />
          </label>
          <span>y</span>
          <label>
            <span className="sr-only">Fecha final</span>
            <Input
              type="date"
              aria-label="Fecha final"
              value={filters.to}
              min={filters.from || undefined}
              onChange={(e) => update("to", e.target.value)}
            />
          </label>
          {Object.values(filters).some(Boolean) && (
            <Button variant="ghost" size="sm" onClick={() => setFilters(empty)}>
              <X size={14} />
              Limpiar filtros
            </Button>
          )}
        </div>
        {invalidDates && (
          <p className="form-error" role="alert">
            La fecha final debe ser igual o posterior a la inicial.
          </p>
        )}
      </Panel>
      <Panel>
        {!invalidDates && filtered.length > 0 ? (
          <ReservationTable reservations={filtered} />
        ) : (
          <EmptyState
            title={
              invalidDates
                ? "Revisa las fechas"
                : "No encontramos coincidencias"
            }
            description={
              invalidDates
                ? "Ajusta el rango para consultar las estancias."
                : "Prueba con otro código o modifica los filtros."
            }
            action={
              <Button variant="secondary" onClick={() => setFilters(empty)}>
                Limpiar filtros
              </Button>
            }
          />
        )}
        <div className="panel-foot" aria-live="polite">
          <span>
            {invalidDates ? 0 : filtered.length} de {reservations.length}{" "}
            reservas
          </span>
          <span>Fuente: reservas</span>
        </div>
      </Panel>
    </>
  );
}
