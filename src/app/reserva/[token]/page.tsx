import { headers } from "next/headers";
import { AccessUnavailable } from "@/components/reservations/access-unavailable";
import { reservationHasExpired } from "@/lib/reservations/access";
export const dynamic = "force-dynamic";
import { readReservationDocument } from "@/lib/server/reservation-documents";
import { reservationQr, reservationUrl } from "@/lib/server/reservation-qr";
import { SharedReservation } from "@/features/guest/shared-reservation";
export const metadata = {
  title: "Tu reserva",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default async function SharedReservationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const data = await readReservationDocument(token);
  if (!data) return <AccessUnavailable />;
  if (reservationHasExpired(data.reservation))
    return <AccessUnavailable expired />;
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") || "127.0.0.1:3000";
  const protocol =
    requestHeaders.get("x-forwarded-proto") === "https" ? "https" : "http";
  const url = reservationUrl(`${protocol}://${host}`, token);
  return (
    <SharedReservation
      data={data}
      link={{ url, qr: await reservationQr(url) }}
    />
  );
}
