import type {
  GuestReservation,
  Reservation,
  ReservationRepository,
} from "./types";
import { property, PROPERTY_ID } from "./config";
import { stays } from "@/lib/catalog/properties";
import { toBookingProperty } from "./booking-property";
const examplePerson = {
  documentType: "",
  document: "",
  nationality: "Colombiana",
  email: "",
  phone: "",
};
const base = {
  propertyId: PROPERTY_ID,
  source: "demo" as const,
  updatedAt: "2026-12-14T13:00:00Z",
};
const records: Reservation[] = [
  {
    ...base,
    id: "r1",
    customerId: "guest-r1",
    code: "071438",
    unit: "Cabaña Roble",
    guestName: "Laura Gómez",
    guests: 4,
    adults: 2,
    children: 2,
    holderTravels: true,
    lodging: toBookingProperty(
      stays.find((stay) => stay.slug === PROPERTY_ID)!,
    ),
    travelers: [
      {
        ...examplePerson,
        type: "adult",
        name: "Laura Gómez",
        documentType: "Cédula de ciudadanía",
        document: "DEMO-100001",
        email: "laura.gomez@example.com",
        phone: "+1 202 555 0101",
      },
      {
        ...examplePerson,
        type: "adult",
        name: "Daniel Gómez",
        documentType: "Cédula de ciudadanía",
        document: "DEMO-200001",
        email: "daniel.gomez@example.com",
        phone: "+1 202 555 0102",
      },
      {
        ...examplePerson,
        type: "child",
        name: "Sofía Gómez",
        age: 8,
        documentType: "Tarjeta de identidad",
        document: "DEMO-N001",
      },
      {
        ...examplePerson,
        type: "child",
        name: "Mateo Gómez",
        age: 5,
        documentType: "Registro civil",
        document: "DEMO-N002",
      },
    ],
    initialNotes:
      "Reserva familiar de ejemplo. Dos adultos y dos niños de 8 y 5 años. Llegada prevista a las 15:00.",
    checkIn: "2026-12-14",
    checkOut: "2026-12-17",
    status: "confirmed",
    arrivalTime: "15:00",
  },
  {
    ...base,
    id: "r2",
    customerId: "guest-r2",
    code: "071428",
    unit: "Cabaña Pino",
    guestName: "Camila Rojas",
    guests: 2,
    checkIn: "2026-12-12",
    checkOut: "2026-12-14",
    status: "completed",
    arrivalTime: "15:00",
  },
  {
    ...base,
    id: "r3",
    customerId: "guest-r3",
    code: "082019",
    unit: "Suite Jardín",
    guestName: "Andrés Ruiz",
    guests: 3,
    checkIn: "2026-12-14",
    checkOut: "2026-12-16",
    status: "confirmed",
    arrivalTime: "16:00",
  },
  {
    ...base,
    id: "r4",
    customerId: "guest-r4",
    code: "093106",
    unit: "Cabaña Roble",
    guestName: "Valentina Díaz",
    guests: 2,
    checkIn: "2026-12-19",
    checkOut: "2026-12-22",
    status: "pending",
    arrivalTime: "15:00",
  },
  {
    ...base,
    id: "r5",
    customerId: "guest-r5",
    code: "064210",
    unit: "Suite Jardín",
    guestName: "Santiago Pérez",
    guests: 2,
    checkIn: "2026-12-09",
    checkOut: "2026-12-12",
    status: "completed",
    arrivalTime: "15:00",
  },
  {
    ...base,
    id: "r6",
    customerId: "guest-r6",
    code: "058903",
    unit: "Cabaña Pino",
    guestName: "Mariana Torres",
    guests: 1,
    checkIn: "2026-12-20",
    checkOut: "2026-12-23",
    status: "cancelled",
    arrivalTime: "15:00",
  },
];
// Solo se importa desde el servidor. Credenciales ficticias, no autenticación real.
const pins: Record<string, string> = {
  "071438": "2468",
  "071428": "1357",
  "082019": "8642",
  "093106": "4321",
  "064210": "9876",
  "058903": "5678",
};
export class DemoReservationRepository implements ReservationRepository {
  async list(propertyId: string): Promise<Reservation[]> {
    return records
      .filter((r) => r.propertyId === propertyId)
      .map((r) => ({ ...r }));
  }
  async verifyAndRead(
    propertyId: string,
    code: string,
    verification: string,
  ): Promise<GuestReservation | null> {
    if (pins[code] !== verification) return null;
    return this.readByCode(propertyId, code);
  }
  async readByCode(
    propertyId: string,
    code: string,
  ): Promise<GuestReservation | null> {
    const r = records.find(
      (r) => r.propertyId === propertyId && r.code === code,
    );
    if (!r) return null;
    const { unit, guestName, guests, checkIn, checkOut, status } = r;
    return {
      code: r.code,
      unit,
      guestName,
      guests,
      checkIn,
      checkOut,
      status,
      propertyName: property.name,
      location: property.location,
      checkInTime: property.checkInTime,
      checkOutTime: property.checkOutTime,
      arrivalInstructions:
        status === "confirmed" || status === "checked_in"
          ? "Preséntate en la recepción principal con tu documento de identidad para recibir tus llaves."
          : null,
    };
  }
}
