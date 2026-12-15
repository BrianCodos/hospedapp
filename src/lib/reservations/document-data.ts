import { z } from "zod";
import { bookingPropertySchema } from "./booking-property";
import { travelerSchema } from "./travelers";
import { statuses, type Reservation } from "./types";
import { contactSchema, type Contact } from "@/lib/users/contacts";
export const documentContactSchema = contactSchema.pick({
  name: true,
  email: true,
  phone: true,
  documentType: true,
  document: true,
});
export type DocumentContact = z.infer<typeof documentContactSchema>;
export const documentDataSchema = z.object({
  company: z
    .object({ name: z.string().max(100), logo: z.string().max(300) })
    .optional(),
  reservation: z.object({
    id: z.string().min(1).max(100),
    code: z.string().regex(/^\d{6}$/),
    propertyId: z.string().min(1).max(200),
    unit: z.string().min(1).max(200),
    guestName: z.string().min(1).max(200),
    guests: z.number().int().min(1).max(20),
    adults: z.number().int().min(1).max(20).optional(),
    children: z.number().int().min(0).max(19).optional(),
    travelers: z.array(travelerSchema).max(20).optional(),
    holderTravels: z.boolean().optional(),
    lodging: bookingPropertySchema.optional(),
    checkIn: z.iso.date(),
    checkOut: z.iso.date(),
    arrivalTime: z.string().max(30),
    status: z.enum(statuses),
    source: z.enum(["demo", "admin"]),
    updatedAt: z.iso.datetime(),
  }),
  contact: documentContactSchema.optional(),
  notes: z.string().max(4000),
});
export type DocumentData = z.infer<typeof documentDataSchema>;
export function documentData(
  reservation: Reservation,
  contact: Contact | undefined,
  notes: string,
): DocumentData {
  return documentDataSchema.parse({ reservation, contact, notes });
}
