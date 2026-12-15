import { z } from "zod";
export const guestDetailsSchema = z.object({
  address: z.string().trim().max(300).optional(),
  checkInTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .or(z.literal(""))
    .optional(),
  checkOutTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .or(z.literal(""))
    .optional(),
  arrivalInstructions: z.string().trim().max(2000).optional(),
  receptionPhone: z.string().trim().max(40).optional(),
});
export type GuestDetails = z.infer<typeof guestDetailsSchema>;
