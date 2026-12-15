import type { BookingProperty } from "./booking-property";
import type { Traveler } from "./travelers";
import type { Contact } from "@/lib/users/contacts";
export const statuses = [
  "pending",
  "confirmed",
  "cancelled",
  "checked_in",
  "completed",
  "no_show",
] as const;
export type ReservationStatus = (typeof statuses)[number];
export const statusLabels: Record<ReservationStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  checked_in: "En estancia",
  completed: "Finalizada",
  no_show: "No presentado",
};
export type Reservation = {
  id: string;
  code: string;
  propertyId: string;
  unit: string;
  guestName: string;
  guests: number;
  adults?: number;
  children?: number;
  travelers?: Traveler[];
  holderTravels?: boolean;
  lodging?: BookingProperty;
  checkIn: string;
  checkOut: string;
  status: ReservationStatus;
  arrivalTime: string;
  source: "demo" | "admin";
  customerId?: string | null;
  guestContact?: Contact;
  deletedAt?: string;
  createdAt?: string;
  initialNotes?: string;
  updatedAt: string;
};
export type GuestReservation = Pick<
  Reservation,
  "code" | "unit" | "guestName" | "guests" | "checkIn" | "checkOut" | "status"
> & {
  propertyName: string;
  location: string;
  checkInTime: string;
  checkOutTime: string;
  arrivalInstructions: string | null;
};
export interface ReservationRepository {
  list(propertyId: string): Promise<Reservation[]>;
  readByCode(
    propertyId: string,
    code: string,
  ): Promise<GuestReservation | null>;
  verifyAndRead(
    propertyId: string,
    code: string,
    verification: string,
  ): Promise<GuestReservation | null>;
}
