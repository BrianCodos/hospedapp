import { ReservationRecord } from "@/features/admin/reservation-record";
import { reservationRepository } from "@/lib/server/repository";
import { PROPERTY_ID } from "@/lib/reservations/config";
export const metadata = { title: "Detalle de reserva" };
export default async function ReservationPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return (
    <ReservationRecord
      code={code}
      initialReservations={await reservationRepository.list(PROPERTY_ID)}
    />
  );
}
