import { z } from "zod";
export const contactSchema = z
  .object({
    id: z.uuid(),
    kind: z.enum(["owner", "pqrs"]),
    name: z.string().trim().min(2).max(100),
    email: z.email().max(254),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[\d\s()-]{7,25}$/),
    city: z.string().trim().max(100).default(""),
    propertyType: z
      .enum(["Apartamento", "Casa", "Cabaña", "Otro", ""])
      .default(""),
    topic: z
      .enum([
        "Petición",
        "Queja",
        "Reclamo",
        "Sugerencia",
        "Datos personales",
        "",
      ])
      .default(""),
    message: z.string().trim().min(10).max(3000),
    consent: z.literal(true),
  })
  .superRefine((data, ctx) => {
    if (data.kind === "owner" && (!data.city || !data.propertyType))
      ctx.addIssue({
        code: "custom",
        message: "Indica ciudad y tipo de inmueble.",
      });
    if (data.kind === "pqrs" && !data.topic)
      ctx.addIssue({
        code: "custom",
        message: "Selecciona el tipo de solicitud.",
      });
  });
export type ContactMessage = z.infer<typeof contactSchema> & {
  createdAt: string;
  status: "pending";
  consentVersion: string;
};
