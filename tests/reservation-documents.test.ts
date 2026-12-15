import { it, expect } from "vitest";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { PNG } from "pngjs";
import jsQR from "jsqr";
import { DemoReservationRepository } from "@/lib/reservations/demo-repository";
import { reservationContacts } from "@/lib/users/contacts";
import { documentData } from "@/lib/reservations/document-data";
import {
  findReservationDocumentByCode,
  saveReservationDocument,
  readReservationDocument,
  revokeReservationDocument,
} from "@/lib/server/reservation-documents";
import { reservationQr, reservationUrl } from "@/lib/server/reservation-qr";
import { POST } from "@/app/api/reservas/documento/route";
it("guarda un enlace estable, independiente por reserva, sin notas privadas de cliente", async () => {
  const store = await mkdtemp(path.join(os.tmpdir(), "hospedapp-doc-test-"));
  try {
    const seed = await new DemoReservationRepository().list("casa-del-bosque");
    const contacts = reservationContacts(seed);
    const data = documentData(seed[0], contacts[0], "Llegada por la tarde");
    expect(data.contact).not.toHaveProperty("emergencyPhone");
    expect(data.contact).not.toHaveProperty("notes");
    expect(data.reservation).not.toHaveProperty("customerId");
    const [a, b] = await Promise.all([
      saveReservationDocument(data, store),
      saveReservationDocument(data, store),
    ]);
    expect(a).toMatch(/^[a-f0-9]{48}$/);
    expect(a).toBe(b);
    const changed = { ...data, notes: "Llegada actualizada" };
    expect(await saveReservationDocument(changed, store)).toBe(a);
    expect((await readReservationDocument(a, store))?.notes).toBe(
      changed.notes,
    );
    expect(
      await saveReservationDocument(
        documentData(seed[1], contacts[1], ""),
        store,
      ),
    ).not.toBe(a);
    expect(await readReservationDocument("071438", store)).toBeNull();
    expect(await readReservationDocument("../private", store)).toBeNull();
    const otherCompanyToken = await saveReservationDocument(
      data,
      store,
      "otra-empresa",
    );
    expect(otherCompanyToken).not.toBe(a);
    await revokeReservationDocument(
      data.reservation.source,
      data.reservation.id,
      store,
    );
    expect(await readReservationDocument(a, store)).toBeNull();
    expect(
      await readReservationDocument(otherCompanyToken, store),
    ).not.toBeNull();
    await expect(saveReservationDocument(data, store)).rejects.toThrow(
      "borrada",
    );
  } finally {
    await rm(store, { recursive: true, force: true });
  }
});
it("el QR codifica exactamente el enlace de la reserva", async () => {
  const url = reservationUrl("http://127.0.0.1:3000", "a".repeat(48));
  const image = PNG.sync.read(
    Buffer.from((await reservationQr(url)).split(",")[1], "base64"),
  );
  expect(
    jsQR(new Uint8ClampedArray(image.data), image.width, image.height)?.data,
  ).toBe(url);
});
it("rechaza solicitudes ajenas y documentos inválidos", async () => {
  const request = (origin: string, body: string) =>
    new Request("http://localhost/api/reservas/documento", {
      method: "POST",
      headers: { origin },
      body,
    });
  expect((await POST(request("https://otro.example", "{}"))).status).toBe(403);
  expect((await POST(request("http://localhost", "{}"))).status).toBe(400);
  expect((await POST(request("http://localhost", "{"))).status).toBe(400);
});

it("consulta por número dentro de la empresa y respeta la revocación", async () => {
  const store = await mkdtemp(path.join(os.tmpdir(), "hospedapp-code-test-"));
  try {
    const [reservation] = await new DemoReservationRepository().list(
      "casa-del-bosque",
    );
    const data = documentData(reservation, undefined, "Notas de empresa A");
    await saveReservationDocument(data, store, "empresa-a");
    expect(
      await findReservationDocumentByCode(reservation.code, "empresa-b", store),
    ).toBeUndefined();
    expect(
      (
        await findReservationDocumentByCode(
          reservation.code,
          "empresa-a",
          store,
        )
      )?.notes,
    ).toBe("Notas de empresa A");
    await revokeReservationDocument(
      reservation.source,
      reservation.id,
      store,
      "empresa-a",
    );
    expect(
      await findReservationDocumentByCode(reservation.code, "empresa-a", store),
    ).toBeNull();
  } finally {
    await rm(store, { recursive: true, force: true });
  }
});
