/** Only a private bearer code or a local reservation URL is accepted. */
export function reservationAccessToken(
  value: string,
  origin: string,
): string | null {
  const input = value.trim();
  if (/^[a-f0-9]{48}$/i.test(input)) return input.toLowerCase();
  try {
    const url = new URL(input, origin);
    if (url.origin !== origin || url.search || url.hash) return null;
    return (
      /^\/reserva\/([a-f0-9]{48})\/?$/i.exec(url.pathname)?.[1].toLowerCase() ??
      null
    );
  } catch {
    return null;
  }
}
export function reservationHasExpired(
  reservation: { checkOut: string; status: string },
  now = new Date(),
) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return reservation.status === "completed" || reservation.checkOut < today;
}
