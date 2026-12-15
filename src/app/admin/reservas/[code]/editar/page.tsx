import { ReservationForm } from "@/features/admin/reservation-form";
import { listProperties } from "@/lib/server/catalog";
import { toBookingProperty } from "@/lib/reservations/booking-property";
import { reservationRepository } from "@/lib/server/repository";
import { PROPERTY_ID } from "@/lib/reservations/config";
export const metadata = { title: "Editar reserva" };
export default async function EditReservationPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <ReservationForm
      code={(await params).code}
      editing
      initialReservations={await reservationRepository.list(PROPERTY_ID)}
      initialProperties={(await listProperties(true)).map(toBookingProperty)}
    />
  );
}
