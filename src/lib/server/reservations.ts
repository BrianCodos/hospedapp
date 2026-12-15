import "server-only";
import { randomInt } from "node:crypto";
import { database, hasDatabase, withCompanyTransaction } from "./database";
import { listRecords, putRecord } from "./records";
import { DemoReservationRepository } from "@/lib/reservations/demo-repository";
import { DEFAULT_COMPANY_ID } from "@/lib/companies/types";
import { PROPERTY_ID } from "@/lib/reservations/config";
import {
  prepareReservation,
  type ReservationDraft,
} from "@/lib/reservations/create";
import type { Reservation } from "@/lib/reservations/types";
import {
  reservationContacts,
  validateContact,
  type Contact,
} from "@/lib/users/contacts";
import { listProperties } from "./catalog";
import { toBookingProperty } from "@/lib/reservations/booking-property";
import { documentData } from "@/lib/reservations/document-data";
import {
  saveReservationDocument,
  revokeReservationDocument,
} from "./reservation-documents";

export async function storedReservations(
  company: string,
): Promise<Reservation[]> {
  if (hasDatabase())
    return (
      await database().query(
        "SELECT data FROM reservations WHERE company_id=$1",
        [company],
      )
    ).rows.map((row) => row.data);
  return listRecords<Reservation>("reservations", company);
}
export async function allReservations(company: string, includeDeleted = false) {
  const stored = await storedReservations(company);
  const seed =
    company === DEFAULT_COMPANY_ID
      ? await new DemoReservationRepository().list(PROPERTY_ID)
      : [];
  return [
    ...stored,
    ...seed.filter((row) => !stored.some((saved) => saved.id === row.id)),
  ].filter((row) => includeDeleted || !row.deletedAt);
}
export async function allContacts(company: string): Promise<Contact[]> {
  const stored = await listRecords<Contact>("contacts", company);
  const seeds = reservationContacts(await allReservations(company));
  return [
    ...stored,
    ...seeds.filter((row) => !stored.some((saved) => saved.id === row.id)),
  ];
}
export async function saveContact(company: string, input: Contact) {
  return withCompanyTransaction(company, async () => {
    const contact = validateContact(input, await allContacts(company));
    await putRecord("contacts", company, contact.id, contact);
    return contact;
  });
}
async function writeReservation(company: string, reservation: Reservation) {
  if (hasDatabase()) {
    await database().query(
      `INSERT INTO reservations(company_id,id,code,property_id,check_in,check_out,status,deleted_at,data)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(company_id,id) DO UPDATE SET
      property_id=EXCLUDED.property_id, check_in=EXCLUDED.check_in, check_out=EXCLUDED.check_out,
      status=EXCLUDED.status, deleted_at=EXCLUDED.deleted_at, data=EXCLUDED.data`,
      [
        company,
        reservation.id,
        reservation.code,
        reservation.propertyId,
        reservation.checkIn,
        reservation.checkOut,
        reservation.status,
        reservation.deletedAt ?? null,
        JSON.stringify(reservation),
      ],
    );
  } else await putRecord("reservations", company, reservation.id, reservation);
  if (reservation.deletedAt)
    await revokeReservationDocument(
      reservation.source,
      reservation.id,
      undefined,
      company,
    );
  else
    await saveReservationDocument(
      documentData(
        reservation,
        reservation.guestContact ?? reservationContacts([reservation])[0],
        reservation.initialNotes || "",
      ),
      undefined,
      company,
    );
  return reservation;
}
export class ReservationConflict extends Error {}
export async function mutateReservation(
  company: string,
  action: "create" | "update" | "notes" | "delete",
  id: string,
  input?: ReservationDraft,
  notes?: string,
  expectedUpdatedAt?: string,
) {
  return withCompanyTransaction(company, async () => {
    const all = await allReservations(company, true);
    const previous = all.find((row) => row.id === id);
    if (action === "create" && previous && !previous.deletedAt) return previous; // Stable submission id, including retry after a lost response.
    if ((action !== "create" && !previous) || previous?.deletedAt)
      throw new ReservationConflict(
        "La reserva ya no está disponible. Actualiza la lista.",
      );
    if (previous && expectedUpdatedAt !== previous.updatedAt)
      throw new ReservationConflict(
        "Otra sesión modificó esta reserva. Actualiza la página antes de guardar.",
      );
    const now = new Date(
      Math.max(Date.now(), previous ? Date.parse(previous.updatedAt) + 1 : 0),
    ).toISOString();
    if (action === "delete")
      return writeReservation(company, {
        ...previous!,
        deletedAt: now,
        updatedAt: now,
      });
    if (action === "notes")
      return writeReservation(company, {
        ...previous!,
        initialNotes: notes!.trim(),
        updatedAt: now,
      });
    const fields = prepareReservation(
      input!,
      all.filter((row) => !row.deletedAt && row.id !== id),
      await allContacts(company),
      (await listProperties(true)).map(toBookingProperty),
    );
    let code = previous?.code;
    while (!code || (!previous && all.some((row) => row.code === code)))
      code = randomInt(0, 1000000).toString().padStart(6, "0");
    return writeReservation(company, {
      ...previous,
      ...fields,
      id,
      code,
      source: previous?.source ?? "admin",
      createdAt: previous?.createdAt ?? now,
      updatedAt: now,
    });
  });
}
