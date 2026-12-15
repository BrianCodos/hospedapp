"use client";
import {
  ColumnFilter,
  FilterResults,
  useColumnFilters,
} from "@/components/tables/column-filters";
import { statusLabels, statuses } from "@/lib/reservations/types";
import Link from "next/link";
import { Eye, Pencil, Download, Copy, Trash2 } from "lucide-react";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { useReservations } from "@/lib/reservations/use-reservations";
import { customerIdFor } from "@/lib/reservations/create";
import type { Reservation } from "@/lib/reservations/types";
import {
  formatDate,
  initials,
  modificationDate,
} from "@/lib/reservations/format";
import { ReservationStatusBadge } from "./status-badge";
export function ReservationTable({
  reservations,
}: {
  reservations: Reservation[];
}) {
  const bookings = useReservations(reservations);
  const [deleting, setDeleting] = useState<Reservation | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const filters = useColumnFilters();
  const filtered = reservations.filter((r) =>
    filters.matches({
      guest: `${r.guestName} ${r.unit}`,
      code: r.code,
      stay: `${formatDate(r.checkIn)} ${formatDate(r.checkOut)} ${r.checkIn} ${r.checkOut} ${r.guests} huéspedes`,
      status: r.status,
      modified: modificationDate(r.updatedAt).day,
    }),
  );
  const columns = [
    { key: "guest", label: "Huésped" },
    { key: "code", label: "Código" },
    { key: "stay", label: "Estancia" },
    { key: "status", label: "Estado" },
    { key: "modified", label: "Última modificación" },
  ];
  return (
    <>
      {filters.active && (
        <FilterResults
          count={filtered.length}
          total={reservations.length}
          onClear={filters.clear}
        />
      )}
      <div className="table-scroll">
        <table className="reservation-table">
          <caption className="sr-only">
            Reservas del alojamiento. Selecciona un código para consultar el
            detalle.
          </caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th scope="col" key={column.key}>
                  <ColumnFilter
                    label={column.label}
                    value={filters.values[column.key]}
                    onChange={(value) => filters.set(column.key, value)}
                    type={column.key === "modified" ? "date" : "search"}
                    options={
                      column.key === "status"
                        ? statuses.map((value) => ({
                            value,
                            label: statusLabels[value],
                          }))
                        : undefined
                    }
                  />
                </th>
              ))}
              <th>
                <span className="sr-only">Detalle</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id}>
                <td>
                  <div className="person">
                    <span className="avatar" aria-hidden>
                      {initials(r.guestName)}
                    </span>
                    <span>
                      {customerIdFor(r) ? (
                        <Link
                          className="reservation-client-link"
                          href={`/admin/usuarios/${customerIdFor(r)}`}
                        >
                          <strong>{r.guestName}</strong>
                        </Link>
                      ) : (
                        <Link
                          className="reservation-client-link"
                          href={`/admin/reservas/${r.code}#datos-cliente`}
                        >
                          <strong>{r.guestName}</strong>
                        </Link>
                      )}
                      <small>{r.unit}</small>
                    </span>
                  </div>
                </td>
                <td>
                  <Link
                    className="code-link"
                    href={`/admin/reservas/${r.code}`}
                    aria-label={`Ver reserva ${r.code}`}
                  >
                    {r.code}
                  </Link>
                </td>
                <td>
                  <span className="date-range">
                    {formatDate(r.checkIn)} — {formatDate(r.checkOut)}
                  </span>
                  <small>{r.guests} huéspedes</small>
                </td>
                <td>
                  <ReservationStatusBadge status={r.status} />
                </td>
                <td className="reservation-updated">
                  <time dateTime={r.updatedAt}>
                    {modificationDate(r.updatedAt).date}
                  </time>
                  <small>{modificationDate(r.updatedAt).time} · Bogotá</small>
                </td>
                <td>
                  <div className="reservation-row-actions">
                    <Link
                      href={`/admin/reservas/${r.code}/resumen`}
                      aria-label={`Ver documento de reserva ${r.code}`}
                      title="Ver"
                    >
                      <Eye size={17} />
                    </Link>
                    <Link
                      href={`/admin/reservas/${r.code}/editar`}
                      aria-label={`Editar reserva ${r.code}`}
                      title="Editar"
                    >
                      <Pencil size={17} />
                    </Link>
                    <Link
                      href={`/admin/reservas/${r.code}/resumen?exportar=1`}
                      aria-label={`Exportar reserva ${r.code}`}
                      title="Exportar PDF"
                    >
                      <Download size={17} />
                    </Link>
                    <Link
                      href={`/admin/reservas/nueva?duplicar=${r.code}`}
                      aria-label={`Duplicar reserva ${r.code}`}
                      title="Duplicar"
                    >
                      <Copy size={17} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleting(r);
                        setError("");
                      }}
                      aria-label={`Borrar reserva ${r.code}`}
                      title="Borrar"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td className="table-no-results" colSpan={6}>
                  No hay reservas que coincidan con los filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Dialog.Root
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open && !busy) setDeleting(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="property-delete-overlay" />
          <Dialog.Content className="property-delete-dialog">
            <Dialog.Title>¿Borrar reserva {deleting?.code}?</Dialog.Title>
            <Dialog.Description>
              La reserva de {deleting?.guestName} se quitará del listado. El
              perfil del cliente se conservará.
            </Dialog.Description>
            {error && (
              <p role="alert" className="form-error">
                {error}
              </p>
            )}
            <div className="editor-actions">
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => setDeleting(null)}
              >
                Cancelar
              </Button>
              <Button
                className="delete-property-button"
                disabled={busy}
                onClick={async () => {
                  if (!deleting) return;
                  setBusy(true);
                  try {
                    await bookings.remove(deleting.id);
                    setDeleting(null);
                  } catch {
                    setError(
                      "No pudimos borrar la reserva. Inténtalo de nuevo.",
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                {busy ? "Borrando…" : "Borrar reserva"}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
