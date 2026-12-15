import { z } from "zod";
const optionalText = z.string().trim().max(200);
const fields = {
  name: z
    .string()
    .trim()
    .min(2, "Completa el nombre de cada huésped.")
    .max(200),
  documentType: optionalText,
  document: optionalText,
  nationality: optionalText,
  email: z.union([
    z.literal(""),
    z.string().trim().email("Revisa el correo de cada huésped.").max(200),
  ]),
  phone: optionalText.refine(
    (value) => !value || /^[+\d\s().-]{7,30}$/.test(value),
    "Revisa el teléfono de cada huésped.",
  ),
};
export const travelerSchema = z
  .discriminatedUnion("type", [
    z.object({ ...fields, type: z.literal("adult") }),
    z.object({
      ...fields,
      type: z.literal("child"),
      age: z
        .number()
        .int()
        .min(0)
        .max(17, "La edad de un niño debe estar entre 0 y 17 años."),
    }),
  ])
  .refine(
    (value) => Boolean(value.document) === Boolean(value.documentType),
    "Completa el tipo y número de documento, o deja ambos vacíos.",
  );
export type Traveler = z.infer<typeof travelerSchema>;
export function readTravelers(
  data: FormData,
  adults: number,
  children: number,
): Traveler[] {
  return (["adult", "child"] as const).flatMap((type) =>
    Array.from({ length: type === "adult" ? adults : children }, (_, index) => {
      const prefix = `traveler-${type}-${index}`;
      const read = (field: string) =>
        String(data.get(`${prefix}-${field}`) ?? "");
      const common = {
        name: read("name"),
        documentType: read("documentType"),
        document: read("document"),
        nationality: read("nationality"),
        email: read("email"),
        phone: read("phone"),
      };
      return type === "adult"
        ? { ...common, type }
        : {
            ...common,
            type,
            age: read("age") === "" ? NaN : Number(read("age")),
          };
    }),
  );
}
