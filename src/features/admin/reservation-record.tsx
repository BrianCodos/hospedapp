"use client";
import Link from "next/link";
import { useReservations } from "@/lib/reservations/use-reservations";
import { reservationContacts } from "@/lib/users/contacts";
import type { Reservation } from "@/lib/reservations/types";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { ReservationOverview } from "./reservation-overview";
import { ReservationDocument } from "./reservation-document";
export function ReservationRecord({
  code,
  initialReservations,
  document = false,
  autoPrint = false,
  properties = [],
}: {
  document?: boolean;
  autoPrint?: boolean;
  properties?: import("@/lib/reservations/booking-property").BookingProperty[];
  code: string;
  initialReservations: Reservation[];
}) {
  const { reservations, ready, error } = useReservations(initialReservations);
  const reservation = reservations.find((r) => r.code === code);
  if (!ready) return <p role="status">Cargando reserva…</p>;
  if (error)
    return (
      <p role="alert" className="form-error">
        {error}
      </p>
    );
  if (!reservation)
    return (
      <EmptyState
        title="No encontramos esta reserva"
        description="Revisa el código o vuelve al listado para consultar otra estancia."
        action={
          <Button asChild>
            <Link href="/admin/reservas">Volver a reservas</Link>
          </Button>
        }
      />
    );
  if (document)
    return (
      <ReservationDocument
        autoPrint={autoPrint}
        reservation={{
          ...reservation,
          lodging: reservation.lodging
            ? {
                ...properties.find((p) => p.slug === reservation.propertyId),
                ...reservation.lodging,
              }
            : properties.find((p) => p.slug === reservation.propertyId),
        }}
        initialContacts={reservationContacts(initialReservations)}
      />
    );
  return (
    <ReservationOverview
      key={reservation.id}
      reservation={reservation}
      initialContacts={reservationContacts(initialReservations)}
    />
  );
}
