import type { Reservation } from "./types";
export type ReservationFilters = {
  query: string;
  status: string;
  from: string;
  to: string;
};
export function filterReservations(
  reservations: Reservation[],
  filters: ReservationFilters,
) {
  const query = filters.query
    .trim()
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return reservations.filter(
    (r) =>
      `${r.code} ${r.guestName} ${r.unit}`
        .toLocaleLowerCase("es")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .includes(query) &&
      (!filters.status || r.status === filters.status) &&
      (!filters.from || r.checkOut > filters.from) &&
      (!filters.to || r.checkIn <= filters.to),
  );
}
