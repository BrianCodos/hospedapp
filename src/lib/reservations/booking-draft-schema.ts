import { z } from "zod";
export const fieldName =
  /^(status|arrivalTime|notes|traveler-(adult|child)-\d+-(name|age|documentType|document|nationality|email|phone))$/;
export const bookingDraftSchema = z.object({
  id: z.string().uuid(),
  updatedAt: z.string().datetime(),
  mode: z.enum(["customer", "guest"]),
  customerId: z.string().max(200),
  customerName: z.string().max(200),
  guest: z.object({
    name: z.string().max(200),
    email: z.string().max(200),
    phone: z.string().max(30),
  }),
  propertyId: z.string().max(200),
  propertyName: z.string().max(200),
  adults: z.number().int().min(0).max(20),
  children: z.number().int().min(0).max(19),
  withChildren: z.boolean(),
  holderTravels: z.boolean(),
  checkIn: z.string().max(10),
  checkOut: z.string().max(10),
  fields: z.record(z.string().regex(fieldName), z.string().max(4000)),
  reservationCode: z
    .string()
    .regex(/^\d{6}$/)
    .optional(),
  editing: z.boolean(),
});
export type BookingDraft = z.infer<typeof bookingDraftSchema>;
