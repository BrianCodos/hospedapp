import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import pg from "pg";
const state = vi.hoisted(() => ({ company: "" }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: state.company }) }),
}));
import { database, withCompanyTransaction } from "@/lib/server/database";
import { putRecord, listRecords } from "@/lib/server/records";
import {
  allReservations,
  mutateReservation,
  saveContact,
  allContacts,
} from "@/lib/server/reservations";
import {
  saveReservationDocument,
  readReservationDocument,
  findReservationDocumentByCode,
} from "@/lib/server/reservation-documents";
import { documentData } from "@/lib/reservations/document-data";
import { stays } from "@/lib/catalog/properties";
import { blankContact } from "@/lib/users/contacts";
import type { ReservationDraft } from "@/lib/reservations/create";
import { POST, GET } from "@/app/api/admin/reservas/route";

const url = process.env.DATABASE_TEST_URL;
describe.skipIf(!url)("PostgreSQL real: persistencia y concurrencia", () => {
  const company = randomUUID();
  const property = `test-${randomUUID()}`;
  const contact = {
    ...blankContact,
    id: randomUUID(),
    name: "Cliente Ficticio",
    email: "prueba@example.test",
  };
  const draft: ReservationDraft = {
    propertyId: property,
    unit: "Prueba",
    adults: 1,
    children: 0,
    guests: 1,
    holderTravels: true,
    travelers: [
      {
        type: "adult",
        name: "Huésped Ficticio",
        documentType: "",
        document: "",
        nationality: "",
        email: "",
        phone: "",
      },
    ],
    checkIn: "2028-01-10",
    checkOut: "2028-01-13",
    arrivalTime: "15:00",
    status: "confirmed",
    customerId: contact.id,
    initialNotes: "Nota de prueba",
  };
  beforeAll(async () => {
    if (!new URL(url!).pathname.endsWith("hospedapp_test"))
      throw new Error("Use una base aislada hospedapp_test");
    vi.stubEnv("DATABASE_URL", url!);
    state.company = company;
    await putRecord("companies", "global", company, {
      id: company,
      name: "Empresa de prueba",
      logo: "",
      email: "",
      phone: "",
      address: "",
    });
    await putRecord("properties", company, property, {
      ...stays[0],
      slug: property,
      companyId: company,
    });
    await saveContact(company, contact);
  });
  afterAll(async () => {
    if (!url) return;
    for (const table of [
      "reservations",
      "reservation_documents",
      "app_records",
    ])
      await database().query(`DELETE FROM ${table} WHERE company_id=$1`, [
        company,
      ]);
    await database().query(
      "DELETE FROM app_records WHERE collection='companies' AND id=$1",
      [company],
    );
    await (database() as pg.Pool).end();
    vi.unstubAllEnvs();
  });
  it("guarda una reserva y su documento de forma atómica y visible desde otra conexión", async () => {
    const r = await mutateReservation(company, "create", randomUUID(), draft);
    const external = new pg.Client({ connectionString: url });
    await external.connect();
    try {
      expect(
        (
          await external.query(
            "SELECT data FROM reservations WHERE company_id=$1 AND id=$2",
            [company, r.id],
          )
        ).rows[0].data.code,
      ).toBe(r.code);
      expect(
        (await findReservationDocumentByCode(r.code, company))?.reservation.id,
      ).toBe(r.id);
    } finally {
      await external.end();
    }
  });
  it("dos creaciones simultáneas no duplican una estancia", async () => {
    const input = { ...draft, checkIn: "2028-02-10", checkOut: "2028-02-13" };
    const result = await Promise.allSettled([
      mutateReservation(company, "create", randomUUID(), input),
      mutateReservation(company, "create", randomUUID(), input),
    ]);
    expect(result.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(result.filter((r) => r.status === "rejected")).toHaveLength(1);
  });
  it("el mismo envío concurrente es idempotente", async () => {
    const id = randomUUID();
    const input = { ...draft, checkIn: "2028-03-10", checkOut: "2028-03-13" };
    const [a, b] = await Promise.all([
      mutateReservation(company, "create", id, input),
      mutateReservation(company, "create", id, input),
    ]);
    expect(a.code).toBe(b.code);
    expect(
      (await allReservations(company)).filter((r) => r.id === id),
    ).toHaveLength(1);
  });
  it("admite salida y entrada el mismo día; cancelar libera disponibilidad", async () => {
    const a = await mutateReservation(company, "create", randomUUID(), {
      ...draft,
      checkIn: "2028-04-10",
      checkOut: "2028-04-13",
    });
    await mutateReservation(company, "create", randomUUID(), {
      ...draft,
      checkIn: "2028-04-13",
      checkOut: "2028-04-15",
    });
    await mutateReservation(
      company,
      "update",
      a.id,
      {
        ...draft,
        checkIn: "2028-04-10",
        checkOut: "2028-04-13",
        status: "cancelled",
      },
      undefined,
      a.updatedAt,
    );
    await expect(
      mutateReservation(company, "create", randomUUID(), {
        ...draft,
        checkIn: "2028-04-10",
        checkOut: "2028-04-13",
      }),
    ).resolves.toHaveProperty("id");
  });
  it("rechaza actualizaciones obsoletas y revoca el enlace al borrar", async () => {
    const a = await mutateReservation(company, "create", randomUUID(), {
      ...draft,
      checkIn: "2028-05-10",
      checkOut: "2028-05-13",
    });
    const token = await saveReservationDocument(
      documentData(a, contact, ""),
      undefined,
      company,
    );
    const b = await mutateReservation(
      company,
      "notes",
      a.id,
      undefined,
      "Nueva nota",
      a.updatedAt,
    );
    await expect(
      mutateReservation(
        company,
        "notes",
        a.id,
        undefined,
        "Obsoleta",
        a.updatedAt,
      ),
    ).rejects.toThrow("Otra sesión");
    await mutateReservation(
      company,
      "delete",
      a.id,
      undefined,
      undefined,
      b.updatedAt,
    );
    expect(await readReservationDocument(token)).toBeNull();
    await expect(
      saveReservationDocument(documentData(a, contact, ""), undefined, company),
    ).rejects.toThrow("borrada");
  });
  it("la restricción SQL impide solapamientos aunque se evite el servicio", async () => {
    const r = (await allReservations(company))[0];
    await expect(
      database().query(
        "INSERT INTO reservations(company_id,id,code,property_id,check_in,check_out,status,data) VALUES($1,$2,'999999',$3,$4,$5,'confirmed','{}')",
        [company, randomUUID(), r.propertyId, r.checkIn, r.checkOut],
      ),
    ).rejects.toMatchObject({ code: "23P01" });
  });
  it("revierte todas las escrituras cuando una transacción falla", async () => {
    const id = randomUUID();
    await expect(
      withCompanyTransaction(company, async () => {
        await putRecord("rollback", company, id, { id });
        throw new Error("fallo simulado");
      }),
    ).rejects.toThrow("simulado");
    expect(await listRecords("rollback", company)).toEqual([]);
  });
  it("los datos se separan por empresa y se rechaza una selección desactualizada", async () => {
    expect(await allReservations("empresa-inexistente")).toEqual([]);
    expect(await allContacts(company)).toContainEqual(contact);
    const response = await GET(
      new Request("http://localhost/api/admin/reservas", {
        headers: { "X-Company-Id": "otra" },
      }),
    );
    expect(response.status).toBe(409);
    const invalid = await POST(
      new Request("http://localhost/api/admin/reservas", {
        method: "POST",
        headers: { "X-Company-Id": company },
        body: JSON.stringify({
          action: "create",
          id: randomUUID(),
          input: { ...draft, guests: 0 },
        }),
      }),
    );
    expect(invalid.status).toBe(400);
  });
});
