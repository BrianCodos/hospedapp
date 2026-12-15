import { UsersList } from "@/features/admin/users-list";
import { reservationRepository } from "@/lib/server/repository";
import { PROPERTY_ID } from "@/lib/reservations/config";
import { reservationContacts } from "@/lib/users/contacts";
export const metadata = { title: "Usuarios" };
export default async function UsersPage() {
  const reservations = await reservationRepository.list(PROPERTY_ID);
  return <UsersList initialContacts={reservationContacts(reservations)} />;
}
