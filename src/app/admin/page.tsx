import { RequestOverview } from "@/features/admin/request-overview";
import { listContactMessages } from "@/lib/server/contact-messages";
import { Dashboard } from "@/features/admin/dashboard";
import { reservationRepository } from "@/lib/server/repository";
import { PROPERTY_ID } from "@/lib/reservations/config";
import { listBookingRequests } from "@/lib/server/booking-requests";
export const dynamic = "force-dynamic";
export const metadata = { title: "Panorama" };
export default async function DashboardPage() {
  return (
    <Dashboard
      reservations={await reservationRepository.list(PROPERTY_ID)}
      requests={
        <RequestOverview
          messages={await listContactMessages()}
          requests={await listBookingRequests()}
        />
      }
    />
  );
}
