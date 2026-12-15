import { stays } from "@/lib/catalog/properties";
import { toBookingProperty } from "./booking-property";
import { documentDataSchema } from "./document-data";
import type { GuestReservation } from "./types";

// Public visual fixture. Never used to authenticate or look up a reservation.
export const previewReservation: GuestReservation & { propertyImage: string } =
  {
    propertyImage:
      "https://images.unsplash.com/photo-1622150314724-c834224debf4?auto=format&fit=crop&w=1200&q=85",
    code: "071438",
    guestName: "Alex Rivera",
    propertyName: "Casa del Bosque",
    location: "Salento, Quindío",
    unit: "Cabaña Roble",
    guests: 2,
    checkIn: "2026-12-18",
    checkOut: "2026-12-21",
    status: "confirmed",
    checkInTime: "15:00",
    checkOutTime: "11:00",
    arrivalInstructions:
      "Las indicaciones para recibir tus llaves estarán disponibles antes de tu llegada.",
  };

// Separate identity from all administrative reservations, including those with
// the same display code. This fixture contains only fictional public data.
export const previewDocument = documentDataSchema.parse({
  reservation: {
    ...previewReservation,
    id: "public-preview-071438",
    propertyId: "casa-del-bosque",
    arrivalTime: previewReservation.checkInTime,
    source: "demo",
    updatedAt: "2026-12-14T12:00:00.000Z",
    lodging: toBookingProperty(
      stays.find((stay) => stay.slug === "casa-del-bosque")!,
    ),
    adults: 2,
    children: 0,
    holderTravels: true,
    travelers: [
      {
        name: "Alex Rivera",
        type: "adult",
        documentType: "Cédula de ciudadanía",
        document: "DEMO-P001",
        nationality: "Colombiana",
        email: "alex.rivera@example.com",
        phone: "+1 202 555 0110",
      },
      {
        name: "Sam Rivera",
        type: "adult",
        documentType: "Cédula de ciudadanía",
        document: "DEMO-P002",
        nationality: "Colombiana",
        email: "sam.rivera@example.com",
        phone: "+1 202 555 0111",
      },
    ],
  },
  contact: {
    name: "Alex Rivera",
    documentType: "Cédula de ciudadanía",
    document: "DEMO-P001",
    email: "alex.rivera@example.com",
    phone: "+1 202 555 0110",
  },
  notes: "Reserva de ejemplo con datos ficticios.",
});
