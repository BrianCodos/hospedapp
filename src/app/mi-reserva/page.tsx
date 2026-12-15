import { headers } from "next/headers";
import { GuestPortal } from "@/features/guest/guest-portal";
import { previewDocument } from "@/lib/reservations/preview";
import { saveReservationDocument } from "@/lib/server/reservation-documents";
import { reservationQr, reservationUrl } from "@/lib/server/reservation-qr";
export const metadata = { title: "Mi estancia" };
export default async function GuestPage() {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") || "127.0.0.1:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") === "https" ? "https" : "http";
  const token = await saveReservationDocument(previewDocument);
  const url = reservationUrl(`${protocol}://${host}`, token);
  return (
    <GuestPortal
      data={previewDocument}
      link={{ url, qr: await reservationQr(url) }}
    />
  );
}
