import { z } from "zod";
import type { Stay } from "@/lib/catalog/properties";
import { guestDetailsSchema } from "@/lib/catalog/guest-details";
export const bookingPropertySchema = guestDetailsSchema.extend({
  slug: z.string().min(1),
  name: z.string().min(1),
  destination: z.string(),
  region: z.string(),
  area: z.string(),
  guests: z.number().int().min(1).max(20),
  image: z.string(),
  published: z.boolean().optional(),
  category: z.string().max(100).optional(),
  amenities: z.array(z.string().max(200)).max(40).optional(),
  rules: z.array(z.string().max(500)).max(30).optional(),
  bedrooms: z.number().int().min(1).optional(),
  beds: z.number().int().min(1).optional(),
  bathrooms: z.number().int().min(1).optional(),
});
export type BookingProperty = z.infer<typeof bookingPropertySchema>;
export function toBookingProperty(stay: Stay): BookingProperty {
  return bookingPropertySchema.parse(stay);
}
export function searchBookingProperties(
  properties: BookingProperty[],
  query: string,
) {
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const words = normalize(query).trim().split(/\s+/);
  return properties.filter((p) =>
    words.every((word) =>
      normalize(`${p.name} ${p.destination} ${p.region} ${p.area}`).includes(
        word,
      ),
    ),
  );
}
