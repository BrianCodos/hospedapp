import { listProperties } from "@/lib/server/catalog";
import { toBookingProperty } from "@/lib/reservations/booking-property";
import { ReservationForm } from "@/features/admin/reservation-form";
import { reservationRepository } from "@/lib/server/repository";
import { PROPERTY_ID } from "@/lib/reservations/config";
export const metadata = { title: "Crear reserva" };
export default async function NewReservationPage({
  searchParams,
}: {
  searchParams: Promise<{
    cliente?: string;
    duplicar?: string;
    borrador?: string;
  }>;
}) {
  const { cliente, duplicar, borrador } = await searchParams;
  return (
    <ReservationForm
      code={duplicar}
      draftId={borrador}
      initialReservations={await reservationRepository.list(PROPERTY_ID)}
      initialCustomerId={cliente ?? ""}
      initialProperties={(await listProperties(true)).map(toBookingProperty)}
    />
  );
}
