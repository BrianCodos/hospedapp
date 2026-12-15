import { z } from "zod";
import { demoContactDetails } from "./demo-contacts";
import type { Reservation } from "@/lib/reservations/types";

const text = z.string().trim().max(200);
const phone = text.refine(
  (value) => !value || /^[+\d\s().-]{7,30}$/.test(value),
  "Escribe un teléfono válido, con indicativo.",
);
export const contactSchema = z.object({
  id: z.string().min(1),
  name: text.min(2, "Escribe el nombre completo."),
  email: z.union([
    z.literal(""),
    z
      .string()
      .trim()
      .toLowerCase()
      .email("Revisa el correo electrónico.")
      .max(200),
  ]),
  phone,
  whatsapp: phone,
  documentType: text,
  document: text,
  address: text,
  city: text,
  country: text,
  emergencyName: text,
  emergencyPhone: phone,
  notes: z.string().trim().max(2000),
});
export type Contact = z.infer<typeof contactSchema>;
export const blankContact: Contact = {
  id: "",
  name: "",
  email: "",
  phone: "",
  whatsapp: "",
  documentType: "",
  document: "",
  address: "",
  city: "",
  country: "",
  emergencyName: "",
  emergencyPhone: "",
  notes: "",
};
export function reservationContacts(reservations: Reservation[]): Contact[] {
  const contacts = new Map<string, Contact>();
  for (const r of reservations) {
    const id =
      r.customerId === undefined && r.source === "demo"
        ? `guest-${r.id}`
        : r.customerId;
    if (id && !contacts.has(id))
      contacts.set(id, {
        ...blankContact,
        ...(r.source === "demo" ? demoContactDetails(id) : {}),
        ...r.guestContact,
        id,
        name: r.guestContact?.name ?? r.guestName,
      });
  }
  return [...contacts.values()];
}
export function searchContacts(contacts: Contact[], query: string) {
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const words = normalize(query).trim().split(/\s+/);
  return contacts.filter((contact) => {
    const value = normalize(
      [
        contact.name,
        contact.email,
        contact.phone,
        contact.whatsapp,
        contact.document,
        contact.city,
        contact.country,
      ].join(" "),
    );
    return words.every((word) => value.includes(word));
  });
}
export function validateContact(input: Contact, contacts: Contact[]): Contact {
  const result = contactSchema.safeParse(input);
  if (!result.success) throw new Error(result.error.issues[0].message);
  const contact = result.data;
  if (!contact.email && !contact.phone)
    throw new Error("Registra al menos un correo electrónico o teléfono.");
  if (Boolean(contact.document) !== Boolean(contact.documentType))
    throw new Error("Completa el tipo y el número de documento.");
  if (
    contacts.some(
      (other) =>
        other.id !== contact.id &&
        ((contact.email && other.email.toLowerCase() === contact.email) ||
          (contact.document &&
            other.documentType === contact.documentType &&
            other.document.toLowerCase() === contact.document.toLowerCase())),
    )
  )
    throw new Error("Ya existe un usuario con ese correo o documento.");
  return contact;
}
