import { z } from "zod";
export const DEFAULT_COMPANY_ID = "viaja-mania";
export const companySchema = z.object({
  name: z.string().trim().min(2).max(100),
  logo: z
    .union([
      z.literal(""),
      z.string().regex(/^\/api\/alojamientos\/imagenes\/[a-f0-9-]{36}\.webp$/),
    ])
    .default(""),
  email: z.union([z.literal(""), z.email()]).default(""),
  phone: z.string().trim().max(40).default(""),
  address: z.string().trim().max(300).default(""),
});
export type Company = z.infer<typeof companySchema> & { id: string };
export const defaultCompany: Company = {
  id: DEFAULT_COMPANY_ID,
  name: "Viaja Mania",
  logo: "",
  email: "",
  phone: "",
  address: "",
};
export function companyStorageKey(base: string, id: string) {
  return id === DEFAULT_COMPANY_ID ? base : `${base}.${id}`;
}
