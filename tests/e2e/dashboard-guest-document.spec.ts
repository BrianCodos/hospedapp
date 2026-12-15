import { test, expect } from "@playwright/test";
import { randomUUID, createHash } from "node:crypto";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { PNG } from "pngjs";
import jsQR from "jsqr";

test("consulta el documento confirmado del dashboard y refleja cambios y borrado", async ({
  page,
  request,
}) => {
  const id = `guest-sync-${randomUUID()}`;
  const code = String(900000 + Math.floor(Math.random() * 99999));
  const data = {
    reservation: {
      id,
      code,
      propertyId: "madrid-casa",
      unit: "Casa de prueba",
      guestName: "Viajera prueba",
      guests: 1,
      checkIn: "2099-01-10",
      checkOut: "2099-01-12",
      status: "confirmed",
      arrivalTime: "15:00",
      source: "admin",
      updatedAt: new Date().toISOString(),
    },
    notes: "Indicaciones de prueba del dashboard",
    contact: {
      name: "Viajera prueba",
      email: "prueba@example.com",
      phone: "+34 600000000",
      documentType: "",
      document: "",
    },
  };
  let token = "";
  const headers = {
    Origin: "http://127.0.0.1:3000",
    "X-Company-Id": "viaja-mania",
  };
  try {
    const response = await request.post("/api/reservas/documento", {
      data,
      headers,
    });
    expect(response.ok()).toBeTruthy();
    token = (await response.json()).url.split("/").pop();
    await page.goto("/mi-reserva");
    await page.getByLabel("Número de reserva", { exact: true }).fill(code);
    await page.getByRole("button", { name: "Buscar reserva" }).click();
    const sheet = page.getByRole("article", {
      name: `Documento de reserva ${code}`,
    });
    await expect(sheet).toContainText("Viajera prueba");
    await expect(sheet).toContainText("prueba@example.com");
    await expect(sheet).toContainText(data.notes);
    const qr = sheet.getByRole("img", {
      name: `Código QR de la reserva ${code}`,
    });
    await expect(qr).toBeVisible();
    const png = PNG.sync.read(
      Buffer.from((await qr.getAttribute("src"))!.split(",")[1], "base64"),
    );
    const decoded = jsQR(
      new Uint8ClampedArray(png.data),
      png.width,
      png.height,
    );
    const qrLink = sheet.getByRole("link", {
      name: `Abrir enlace único de la reserva ${code}`,
    });
    const url = await qrLink.getAttribute("href");
    expect(decoded?.data).toBe(url);
    expect(new URL(url!).pathname).toBe(`/reserva/${token}`);
    expect((await request.get(url!)).ok()).toBeTruthy();
    data.notes = "Notas actualizadas desde el dashboard";
    data.reservation.updatedAt = new Date().toISOString();
    await request.post("/api/reservas/documento", { data, headers });
    await expect(page.locator(".reservation-search-panel")).toHaveCount(0);
    await page.getByRole("button", { name: "Consultar otra reserva" }).click();
    await expect(
      page.getByLabel("Número de reserva", { exact: true }),
    ).toHaveValue("");
    await expect(sheet).toHaveCount(0);
    await page.getByLabel("Número de reserva", { exact: true }).fill(code);
    await page.getByRole("button", { name: "Buscar reserva" }).click();
    await expect(sheet).toContainText(data.notes);
    data.reservation.status = "pending";
    await request.post("/api/reservas/documento", { data, headers });
    const pending = await request.post("/api/reservas/consultar", {
      data: { code },
    });
    const pendingResult = await pending.json();
    expect(pendingResult).not.toHaveProperty("document");
    expect(pendingResult).not.toHaveProperty("link");
    await request.delete("/api/reservas/documento", {
      data: { id, source: "admin" },
      headers,
    });
    expect(
      (
        await request.post("/api/reservas/consultar", { data: { code } })
      ).status(),
    ).toBe(404);
  } finally {
    const key = createHash("sha256").update(`admin:${id}`).digest("hex");
    for (const name of [
      `${key}.key`,
      `${key}.revoked`,
      `${token}.json`,
      `${token}.revoked`,
    ]) {
      await unlink(
        path.join(process.cwd(), ".data/reservation-documents", name),
      ).catch(() => {});
    }
  }
});
