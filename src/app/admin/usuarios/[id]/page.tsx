import { CustomerCenter } from "@/features/admin/customer-center";
import { reservationRepository } from "@/lib/server/repository";
import { PROPERTY_ID } from "@/lib/reservations/config";
export const metadata = { title: "Centro del cliente" };
export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <CustomerCenter
      id={id}
      initialReservations={await reservationRepository.list(PROPERTY_ID)}
    />
  );
}
