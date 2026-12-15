"use client";
import * as Dialog from "@radix-ui/react-dialog";
import {
  X,
  UserRound,
  BedDouble,
  CalendarDays,
  Database,
  Info,
} from "lucide-react";
import type { Reservation } from "@/lib/reservations/types";
import { initials, formatDate, nights } from "@/lib/reservations/format";
import { ReservationStatusBadge } from "./status-badge";
import { Button } from "@/components/ui/button";
export function ReservationDetail({
  reservation,
  onClose,
}: {
  reservation: Reservation | null;
  onClose: () => void;
}) {
  return (
    <Dialog.Root
      open={!!reservation}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-overlay" />
        <Dialog.Content className="detail-drawer">
          <div className="drawer-top">
            <Dialog.Title>Detalle de reserva</Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Cerrar detalle">
                <X size={19} />
              </Button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Datos de la reserva seleccionada. Consulta de solo lectura.
          </Dialog.Description>
          {reservation && (
            <>
              <div className="drawer-person">
                <span className="avatar avatar-large">
                  {initials(reservation.guestName)}
                </span>
                <h2>{reservation.guestName}</h2>
                <p>
                  Reserva <strong>{reservation.code}</strong>
                </p>
                <ReservationStatusBadge status={reservation.status} />
              </div>
              <dl className="detail-list">
                <div>
                  <dt>
                    <BedDouble />
                    Unidad
                  </dt>
                  <dd>{reservation.unit}</dd>
                </div>
                <div>
                  <dt>
                    <UserRound />
                    Huéspedes
                  </dt>
                  <dd>{reservation.guests} personas</dd>
                </div>
                <div>
                  <dt>
                    <CalendarDays />
                    Entrada
                  </dt>
                  <dd>
                    {formatDate(reservation.checkIn, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </dd>
                </div>
                <div>
                  <dt>
                    <CalendarDays />
                    Salida
                  </dt>
                  <dd>
                    {formatDate(reservation.checkOut, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                    <small>
                      {nights(reservation.checkIn, reservation.checkOut)} noches
                    </small>
                  </dd>
                </div>
                <div>
                  <dt>
                    <Database />
                    Fuente
                  </dt>
                  <dd>Reservas</dd>
                </div>
              </dl>
              <div className="info-note">
                <Info size={17} />
                <span>Consultar esta reserva no cambia su estado.</span>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
