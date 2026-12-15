"use client";
import Link from "next/link";
import type { Reservation } from "@/lib/reservations/types";
import type { BookingProperty } from "@/lib/reservations/booking-property";
import { useReservations } from "@/lib/reservations/use-reservations";
import { useReservationNotes } from "@/lib/reservations/use-reservation-notes";
import { CreateReservation } from "./create-reservation";
import { useBookingDrafts } from "@/lib/reservations/use-booking-drafts";
export function ReservationForm({
  code,
  editing = false,
  initialCustomerId = "",
  initialReservations,
  initialProperties,
  draftId,
}: {
  code?: string;
  draftId?: string;
  editing?: boolean;
  initialCustomerId?: string;
  initialReservations: Reservation[];
  initialProperties: BookingProperty[];
}) {
  const { reservations, ready, error } = useReservations(initialReservations);
  const drafts = useBookingDrafts();
  const draft = drafts.drafts.find((item) => item.id === draftId);
  const reservationCode = draft?.reservationCode ?? code;
  const reservation = reservations.find(
    (item) => item.code === reservationCode,
  );
  const notes = useReservationNotes(
    reservationCode || "new",
    reservation?.initialNotes,
  );
  if (draftId && !drafts.ready) return <p role="status">Cargando borrador…</p>;
  if (draftId && (!draft || drafts.error))
    return (
      <>
        <h1>No encontramos este borrador</h1>
        <p>
          {drafts.error ||
            "Puede haberse convertido en una reserva o pertenecer a otra empresa."}
        </p>
        <Link href="/admin/reservas">Volver a reservas</Link>
      </>
    );
  if (reservationCode && !ready) return <p role="status">Cargando reserva…</p>;
  if (error)
    return (
      <p className="form-error" role="alert">
        {error}
      </p>
    );
  if (reservationCode && !reservation)
    return (
      <>
        <h1>No encontramos esta reserva</h1>
        <Link href="/admin/reservas">Volver a reservas</Link>
      </>
    );
  return (
    <CreateReservation
      key={`${draftId || code || "new"}-${editing}`}
      initialDraft={draft}
      initialReservations={initialReservations}
      initialProperties={initialProperties}
      initialCustomerId={initialCustomerId}
      initialReservation={
        reservation ? { ...reservation, initialNotes: notes || "" } : undefined
      }
      editing={draft?.editing ?? editing}
    />
  );
}
