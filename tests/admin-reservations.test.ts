import { describe, it, expect } from "vitest";
import {
  prepareReservation,
  customerReservations,
  savedReservationsSchema,
  type ReservationDraft,
} from "@/lib/reservations/create";
import { blankContact, reservationContacts } from "@/lib/users/contacts";
import { DemoReservationRepository } from "@/lib/reservations/demo-repository";
import { PROPERTY_ID } from "@/lib/reservations/config";
import type { Reservation } from "@/lib/reservations/types";
const repo = new DemoReservationRepository();
const lodging = {
  slug: PROPERTY_ID,
  name: "Casa del Bosque",
  destination: "Salento",
  region: "Quindío",
  area: "Centro",
  guests: 3,
  image: "/test.jpg",
};
const traveler = {
  type: "adult" as const,
  name: "Laura Gómez",
  documentType: "",
  document: "",
  nationality: "",
  email: "",
  phone: "",
};
const draft: ReservationDraft = {
  propertyId: PROPERTY_ID,
  adults: 2,
  children: 0,
  travelers: [traveler, { ...traveler, name: "Alex Pérez" }],
  holderTravels: true,
  unit: "Casa del Bosque",
  checkIn: "2027-01-10",
  checkOut: "2027-01-13",
  guests: 2,
  arrivalTime: "15:00",
  status: "pending",
  customerId: "guest-r1",
  initialNotes: "Llegada por la tarde",
};
describe("creación administrativa de reservas", () => {
  it("asocia varias reservas por identificador y no por nombre", async () => {
    const seed = await repo.list(PROPERTY_ID);
    const contacts = reservationContacts(seed);
    const prepared = prepareReservation(draft, seed, contacts, [lodging]);
    const additional: Reservation = {
      ...prepared,
      id: "new",
      code: "000001",
      propertyId: PROPERTY_ID,
      source: "admin",
      updatedAt: new Date().toISOString(),
    };
    const namesake = {
      ...additional,
      id: "namesake",
      code: "000002",
      customerId: "other-customer",
    };
    const guest = {
      ...additional,
      id: "guest",
      code: "000003",
      customerId: null,
    };
    expect(
      customerReservations(
        [...seed, additional, namesake, guest],
        "guest-r1",
      ).map((r) => r.code),
    ).toEqual(["000001", "071438"]);
    expect(reservationContacts([...seed, additional, guest])).toHaveLength(6);
  });
  it("admite invitados sin crear un usuario y exige contacto", async () => {
    const seed = await repo.list(PROPERTY_ID);
    const guestContact = {
      ...blankContact,
      id: "invited-1",
      name: "Invitada",
      phone: "+57 300 000 0000",
    };
    const result = prepareReservation(
      { ...draft, customerId: null, guestContact },
      seed,
      [],
      [lodging],
    );
    expect(result.customerId).toBeNull();
    expect(result.guestName).toBe("Invitada");
    expect(() =>
      prepareReservation(
        {
          ...draft,
          customerId: null,
          guestContact: { ...guestContact, phone: "" },
        },
        seed,
        [],
        [lodging],
      ),
    ).toThrow(/correo.*teléfono/);
    expect(() => prepareReservation(draft, seed, [], [lodging])).toThrow(
      /Selecciona un cliente/,
    );
  });
  it("valida fechas reales, noches, huéspedes y unidad", async () => {
    const seed = await repo.list(PROPERTY_ID);
    const contacts = reservationContacts(seed);
    for (const change of [
      { checkIn: "2027-02-30" },
      { checkOut: draft.checkIn },
      { checkOut: "2028-01-01" },
      { guests: 0 },
      { guests: 1.5 },
      { propertyId: "no-existe" },
    ]) {
      expect(() =>
        prepareReservation({ ...draft, ...change }, seed, contacts, [lodging]),
      ).toThrow();
    }
  });
  it("bloquea cruces en la mismo alojamiento y admite una entrada el día de salida", async () => {
    const seed = await repo.list(PROPERTY_ID);
    const contacts = reservationContacts(seed);
    expect(() =>
      prepareReservation(
        { ...draft, checkIn: "2026-12-15", checkOut: "2026-12-18" },
        seed,
        contacts,
        [lodging],
      ),
    ).toThrow(/071438/);
    expect(
      prepareReservation(
        { ...draft, checkIn: "2026-12-17", checkOut: "2026-12-19" },
        seed,
        contacts,
        [lodging],
      ).unit,
    ).toBe(draft.unit);
    expect(
      prepareReservation(
        {
          ...draft,
          propertyId: "otra-propiedad",
          checkIn: "2026-12-20",
          checkOut: "2026-12-23",
        },
        seed,
        contacts,
        [{ ...lodging, slug: "otra-propiedad" }],
      ).propertyId,
    ).toBe("otra-propiedad");
  });
  it("exige una ficha por persona, edades válidas y capacidad del alojamiento", async () => {
    const contacts = reservationContacts(await repo.list(PROPERTY_ID));
    const family: ReservationDraft = {
      ...draft,
      guests: 3,
      children: 1,
      travelers: [
        ...draft.travelers,
        { ...traveler, type: "child", name: "Niña de prueba", age: 7 },
      ],
    };
    expect(prepareReservation(family, [], contacts, [lodging]).children).toBe(
      1,
    );
    expect(() =>
      prepareReservation(
        { ...family, travelers: draft.travelers },
        [],
        contacts,
        [lodging],
      ),
    ).toThrow(/ficha/);
    expect(() =>
      prepareReservation(family, [], contacts, [{ ...lodging, guests: 2 }]),
    ).toThrow(/hasta 2/);
    expect(() =>
      prepareReservation(
        {
          ...family,
          travelers: [
            ...draft.travelers,
            { ...traveler, type: "child", age: 18 },
          ],
        },
        [],
        contacts,
        [lodging],
      ),
    ).toThrow(/edad/);
    expect(() =>
      prepareReservation(
        { ...draft, travelers: [{ ...traveler, name: "" }, traveler] },
        [],
        contacts,
        [lodging],
      ),
    ).toThrow(/nombre/);
  });
  it("conserva registros antiguos y guarda el alojamiento elegido por ID", async () => {
    const contacts = reservationContacts(await repo.list(PROPERTY_ID));
    const prepared = prepareReservation(
      { ...draft, unit: "Nombre anterior" },
      [],
      contacts,
      [lodging],
    );
    expect(prepared.unit).toBe(lodging.name);
    expect(prepared.lodging.slug).toBe(lodging.slug);
    const legacy = {
      unit: "Cabaña Roble",
      checkIn: draft.checkIn,
      checkOut: draft.checkOut,
      guests: 2,
      arrivalTime: "15:00",
      status: "pending",
      customerId: "guest-r1",
      initialNotes: "",
      id: "old",
      code: "000008",
      propertyId: PROPERTY_ID,
      guestName: contacts[0].name,
      guestContact: contacts[0],
      source: "admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    expect(savedReservationsSchema.parse([legacy])[0].code).toBe("000008");
  });
});
