import { z } from "zod";
import {
  contactSchema,
  validateContact,
  type Contact,
} from "@/lib/users/contacts";
import {
  bookingPropertySchema,
  type BookingProperty,
} from "./booking-property";
import { travelerSchema } from "./travelers";
import { nights } from "./format";
import { statuses, type Reservation } from "./types";
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return (
      !Number.isNaN(parsed.valueOf()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }, "Revisa las fechas de estancia.");
const storedFields = z.object({
  unit: z.string().min(1),
  checkIn: date,
  checkOut: date,
  guests: z.number().int().min(1, "Indica al menos un huésped."),
  arrivalTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Revisa la hora de llegada."),
  status: z.enum(statuses),
  customerId: z.string().min(1).nullable(),
  guestContact: contactSchema.optional(),
  initialNotes: z.string().trim().max(4000),
});
export const reservationDraftSchema = storedFields.extend({
  propertyId: z.string().min(1, "Selecciona un alojamiento."),
  adults: z
    .number()
    .int()
    .min(1, "La reserva necesita al menos un adulto.")
    .max(20),
  children: z.number().int().min(0).max(19),
  travelers: z.array(travelerSchema).min(1).max(20),
  holderTravels: z.boolean(),
});
export type ReservationDraft = z.infer<typeof reservationDraftSchema>;
export function customerIdFor(r: Reservation) {
  return r.customerId === undefined && r.source === "demo"
    ? `guest-${r.id}`
    : (r.customerId ?? null);
}
export function customerReservations(
  reservations: Reservation[],
  customerId: string,
) {
  return reservations
    .filter((r) => customerIdFor(r) === customerId)
    .sort((a, b) => b.checkIn.localeCompare(a.checkIn));
}
export function prepareReservation(
  input: ReservationDraft,
  reservations: Reservation[],
  contacts: Contact[],
  properties: BookingProperty[],
) {
  const parsed = reservationDraftSchema.safeParse(input);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  const draft = parsed.data;
  const lodging = properties.find((p) => p.slug === draft.propertyId);
  if (!lodging) throw new Error("Selecciona un alojamiento del catálogo.");
  if (
    draft.guests !== draft.adults + draft.children ||
    draft.travelers.length !== draft.guests ||
    draft.travelers.filter((p) => p.type === "adult").length !== draft.adults ||
    draft.travelers.filter((p) => p.type === "child").length !== draft.children
  )
    throw new Error("Completa una ficha por cada adulto y niño de la reserva.");
  if (draft.guests > lodging.guests)
    throw new Error(
      `Este alojamiento admite hasta ${lodging.guests} huéspedes, incluidos los niños.`,
    );
  const duration = nights(draft.checkIn, draft.checkOut);
  if (duration < 1 || duration > 90)
    throw new Error(
      "La salida debe ser posterior a la entrada. La estancia puede tener entre 1 y 90 noches.",
    );
  const contact = draft.customerId
    ? contacts.find((c) => c.id === draft.customerId)
    : draft.guestContact;
  if (!contact)
    throw new Error("Selecciona un cliente o completa los datos del invitado.");
  const guestContact = draft.customerId
    ? contact
    : validateContact(contact, []);
  const collision = reservations.find(
    (r) =>
      r.propertyId === draft.propertyId &&
      !["cancelled", "no_show"].includes(r.status) &&
      r.checkIn < draft.checkOut &&
      r.checkOut > draft.checkIn,
  );
  if (collision && !["cancelled", "no_show"].includes(draft.status))
    throw new Error(
      `El alojamiento ya tiene la reserva ${collision.code} en esas fechas. Elige otro alojamiento o cambia las fechas.`,
    );
  return {
    ...draft,
    unit: lodging.name,
    lodging,
    guestContact,
    guestName: guestContact.name,
  };
}
export const savedReservationsSchema = z.array(
  storedFields.extend({
    id: z.string().min(1),
    code: z.string().regex(/^\d{6}$/),
    propertyId: z.string().min(1),
    adults: z.number().int().min(1).optional(),
    children: z.number().int().min(0).optional(),
    travelers: z.array(travelerSchema).optional(),
    holderTravels: z.boolean().optional(),
    lodging: bookingPropertySchema.optional(),
    guestName: z.string().min(1),
    guestContact: contactSchema.optional(),
    source: z.enum(["admin", "demo"]),
    createdAt: z.string().datetime().optional(),
    deletedAt: z.string().datetime().optional(),
    updatedAt: z.string().datetime(),
  }),
);
