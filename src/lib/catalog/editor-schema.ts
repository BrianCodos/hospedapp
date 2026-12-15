import { z } from "zod";
import { richTextSchema, richTextPlain } from "./rich-text";
import { propertyStatuses } from "./status";
import { guestDetailsSchema } from "./guest-details";
const text = z.string().trim().min(1).max(200);
export const propertyEditorSchema = guestDetailsSchema
  .extend({
    name: text,
    destination: text,
    region: text,
    area: text,
    category: z.enum(["Apartamento", "Cabaña", "Casa"]),
    guests: z.number().int().min(1).max(20),
    bedrooms: z.number().int().min(1).max(20),
    bathrooms: z.number().int().min(1).max(20),
    beds: z.number().int().min(1).max(40),
    description: z.string().trim().min(10).max(5000),
    descriptionRich: richTextSchema.optional(),
    status: z.enum(propertyStatuses).optional(),
    highlight: text,
    nightlyRate: z.number().min(0).max(100000000).multipleOf(0.01),
    cleaningFee: z.number().min(0).max(100000000).multipleOf(0.01),
    stars: z.number().int().min(0).max(5),
    published: z.boolean(),
    photos: z
      .array(
        z.union([
          z.url().refine((url) => url.startsWith("https://")),
          z
            .string()
            .regex(/^\/api\/alojamientos\/imagenes\/[a-f0-9-]{36}\.webp$/),
        ]),
      )
      .min(1)
      .max(5),
    amenities: z.array(text).max(40),
  })
  .transform((data) => ({
    ...data,
    description: data.descriptionRich
      ? richTextPlain(data.descriptionRich).trim()
      : data.description,
  }));
export type PropertyEditorInput = z.infer<typeof propertyEditorSchema>;
