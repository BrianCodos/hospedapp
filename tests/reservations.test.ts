vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
}));
import { describe, it, expect, vi } from "vitest";
import { DemoReservationRepository } from "@/lib/reservations/demo-repository";
import { PROPERTY_ID } from "@/lib/reservations/config";
import { filterReservations } from "@/lib/reservations/filters";
import { nights } from "@/lib/reservations/format";
import { POST } from "@/app/api/reservas/consultar/route";
const repo = new DemoReservationRepository();
describe("Autorización de consultas", () => {
  it("conserva el cero y verifica cada reserva de manera independiente", async () => {
    expect(await repo.verifyAndRead(PROPERTY_ID, "71438", "2468")).toBeNull();
    expect(await repo.verifyAndRead(PROPERTY_ID, "071438", "1357")).toBeNull();
    const corrected = await repo.verifyAndRead(PROPERTY_ID, "071438", "2468");
    expect(corrected?.code).toBe("071438");
    expect(corrected?.guestName).toBe("Laura Gómez");
    expect(
      (await repo.verifyAndRead(PROPERTY_ID, "071428", "1357"))?.guestName,
    ).toBe("Camila Rojas");
  });
  it("aísla el alojamiento y no divulga instrucciones de reservas canceladas", async () => {
    expect(
      await repo.verifyAndRead("otro-alojamiento", "071438", "2468"),
    ).toBeNull();
    expect(
      (await repo.verifyAndRead(PROPERTY_ID, "058903", "5678"))
        ?.arrivalInstructions,
    ).toBeNull();
  });
  it("no cambia las reservas después de consultar", async () => {
    const before = await repo.list(PROPERTY_ID);
    await repo.verifyAndRead(PROPERTY_ID, "071438", "2468");
    expect(await repo.list(PROPERTY_ID)).toEqual(before);
  });
  it("responde igual ante código inexistente o verificación incorrecta", async () => {
    const request = (code: string, verification: string) =>
      new Request("http://localhost/api/reservas/consultar", {
        method: "POST",
        body: JSON.stringify({ code, verification }),
      });
    const wrong = await POST(request("071438", "0000"));
    const missing = await POST(request("000000", "2468"));
    expect(wrong.status).toBe(404);
    expect(await wrong.json()).toEqual(await missing.json());
    expect(missing.headers.get("Cache-Control")).toBe("no-store");
  });
  it("rechaza códigos numéricos que perderían el cero y JSON inválido", async () => {
    const numeric = await POST(
      new Request("http://localhost", {
        method: "POST",
        body: JSON.stringify({ code: 71438, verification: "2468" }),
      }),
    );
    expect(numeric.status).toBe(400);
    const invalid = await POST(
      new Request("http://localhost", { method: "POST", body: "{" }),
    );
    expect(invalid.status).toBe(400);
  });
});
describe("Filtros de estancias", () => {
  it("encuentra estancias que se superponen al rango y excluye la salida en su inicio", async () => {
    const list = await repo.list(PROPERTY_ID);
    const filtered = filterReservations(list, {
      query: "",
      status: "",
      from: "2026-12-14",
      to: "2026-12-14",
    });
    expect(filtered.map((r) => r.code)).toEqual(["071438", "082019"]);
  });
  it("combina estado y búsqueda sin depender de acentos", async () => {
    const list = await repo.list(PROPERTY_ID);
    expect(
      filterReservations(list, {
        query: "gomez",
        status: "confirmed",
        from: "",
        to: "",
      }).map((r) => r.code),
    ).toEqual(["071438"]);
  });
  it("calcula noches al cruzar mes y año", () => {
    expect(nights("2026-12-30", "2027-01-02")).toBe(3);
  });
});
