"use client";
import Link from "next/link";
import type { Reservation } from "@/lib/reservations/types";
import type { BookingProperty } from "@/lib/reservations/booking-property";
import { useReservations } from "@/lib/reservations/use-reservations";
import { useReservationNotes } from "@/lib/reservations/use-reservation-notes";
import { CreateReservation } from "./create-reservation";
export function ReservationForm({
  code,
  editing = false,
  initialCustomerId = "",
  initialReservations,
  initialProperties,
}: {
  code?: string;
  editing?: boolean;
  initialCustomerId?: string;
  initialReservations: Reservation[];
  initialProperties: BookingProperty[];
}) {
  const { reservations, ready, error } = useReservations(initialReservations);
  const reservation = reservations.find((item) => item.code === code);
  const notes = useReservationNotes(code || "new", reservation?.initialNotes);
  if (code && !ready) return <p role="status">Cargando reserva…</p>;
  if (error)
    return (
      <p className="form-error" role="alert">
        {error}
      </p>
    );
  if (code && !reservation)
    return (
      <>
        <h1>No encontramos esta reserva</h1>
        <Link href="/admin/reservas">Volver a reservas</Link>
      </>
    );
  return (
    <CreateReservation
      key={`${code || "new"}-${editing}`}
      initialReservations={initialReservations}
      initialProperties={initialProperties}
      initialCustomerId={initialCustomerId}
      initialReservation={
        reservation ? { ...reservation, initialNotes: notes || "" } : undefined
      }
      editing={editing}
    />
  );
}
