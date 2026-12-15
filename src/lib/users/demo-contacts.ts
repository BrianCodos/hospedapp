import type { Contact } from "./contacts";

// Datos ficticios: dominios de ejemplo, documentos DEMO y teléfonos 555.
const profiles = [
  {
    id: "guest-r1",
    email: "laura.gomez@example.com",
    city: "Bogotá",
    address: "Calle Bosque de Papel 12-34, apto. 402",
    emergencyName: "Daniel Gómez",
    notes: "Prefiere una habitación tranquila y llegada por la tarde.",
  },
  {
    id: "guest-r2",
    email: "camila.rojas@example.com",
    city: "Medellín",
    address: "Carrera Jardín de Nubes 45-18, apto. 201",
    emergencyName: "Lucía Rojas",
    notes: "Solicita recomendaciones de cafés y recorridos a pie.",
  },
  {
    id: "guest-r3",
    email: "andres.ruiz@example.com",
    city: "Cali",
    address: "Avenida Sol de Tinta 8-26, casa 3",
    emergencyName: "Elena Ruiz",
    notes: "Viaja en familia. Prefiere recibir indicaciones por WhatsApp.",
  },
  {
    id: "guest-r4",
    email: "valentina.diaz@example.com",
    city: "Pereira",
    address: "Calle Mirador de Papel 21-09, apto. 305",
    emergencyName: "Mateo Díaz",
    notes: "Le interesan las caminatas y las actividades al aire libre.",
  },
  {
    id: "guest-r5",
    email: "santiago.perez@example.com",
    city: "Manizales",
    address: "Carrera Brisa de Tinta 17-42, casa 6",
    emergencyName: "Clara Pérez",
    notes:
      "Prefiere un espacio con escritorio para trabajar durante su estancia.",
  },
  {
    id: "guest-r6",
    email: "mariana.torres@example.com",
    city: "Cartagena",
    address: "Avenida Mar de Papel 6-15, apto. 104",
    emergencyName: "Julián Torres",
    notes: "Prefiere recibir la información de su estancia por correo.",
  },
];
export function demoContactDetails(id: string): Omit<Contact, "id" | "name"> {
  const index = profiles.findIndex((profile) => profile.id === id);
  let hash = 2166136261;
  for (const char of id)
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  const number = index >= 0 ? index + 1 : (hash % 50) + 20;
  const profile = profiles[index];
  return {
    email: profile?.email ?? `cliente.${hash.toString(16)}@example.com`,
    phone: `+1 202 555 01${String(number).padStart(2, "0")}`,
    whatsapp: `+1 202 555 01${String(number).padStart(2, "0")}`,
    documentType: "Cédula de ciudadanía",
    document:
      index >= 0
        ? `DEMO-${100001 + index}`
        : `DEMO-${hash.toString(16).toUpperCase()}`,
    address: profile?.address ?? `Calle Jardín de Papel ${number}-20`,
    city: profile?.city ?? "Bogotá",
    country: "Colombia",
    emergencyName: profile?.emergencyName ?? "Alex Rivera",
    emergencyPhone: `+1 202 555 01${String(number + 20).padStart(2, "0")}`,
    notes:
      profile?.notes ??
      "Prefiere recibir las indicaciones de llegada por correo.",
  };
}
export function completeDemoContact(contact: Contact): Contact {
  const defaults = demoContactDetails(contact.id);
  const result = { ...contact };
  for (const field of Object.keys(defaults) as (keyof typeof defaults)[]) {
    if (!result[field].trim()) result[field] = defaults[field];
  }
  return result;
}
