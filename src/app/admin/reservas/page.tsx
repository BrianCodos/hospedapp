import { ReservationsList } from "@/features/admin/reservations-list";
import { reservationRepository } from "@/lib/server/repository";
import { PROPERTY_ID } from "@/lib/reservations/config";
import { statuses } from "@/lib/reservations/types";
export const metadata = { title: "Reservas" };
export default async function ReservationsPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  const { estado } = await searchParams;
  const status = statuses.find((s) => s === estado) || "";
  return (
    <ReservationsList
      reservations={await reservationRepository.list(PROPERTY_ID)}
      initialStatus={status}
    />
  );
}
