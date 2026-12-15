import { ReservationRecord } from "@/features/admin/reservation-record";
import { reservationRepository } from "@/lib/server/repository";
import { PROPERTY_ID } from "@/lib/reservations/config";
import { listProperties } from "@/lib/server/catalog";
import { toBookingProperty } from "@/lib/reservations/booking-property";
export const metadata = { title: "Documento de reserva" };
export default async function ReservationPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ exportar?: string }>;
}) {
  const { code } = await params;
  return (
    <ReservationRecord
      document
      autoPrint={(await searchParams).exportar === "1"}
      properties={(await listProperties(true)).map(toBookingProperty)}
      code={code}
      initialReservations={await reservationRepository.list(PROPERTY_ID)}
    />
  );
}
