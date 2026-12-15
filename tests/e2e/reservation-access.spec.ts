import { test, expect } from "@playwright/test";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import path from "node:path";
test("consulta el enlace correcto y distingue reserva inexistente o vencida", async ({
  page,
  request,
}) => {
  const directory = path.join(process.cwd(), ".data", "reservation-documents");
  const valid = randomBytes(24).toString("hex");
  const expired = randomBytes(24).toString("hex");
  const missing = randomBytes(24).toString("hex");
  const record = {
    reservation: {
      id: valid,
      code: "001234",
      propertyId: "test-property",
      unit: "Unidad de acceso",
      guestName: "Huésped acceso",
      guests: 1,
      checkIn: "2099-01-10",
      checkOut: "2099-01-12",
      arrivalTime: "15:00",
      status: "confirmed",
      source: "admin",
      updatedAt: new Date().toISOString(),
    },
    notes: "",
  };
  await mkdir(directory, { recursive: true });
  await writeFile(
    path.join(directory, valid + ".json"),
    JSON.stringify(record),
  );
  await writeFile(
    path.join(directory, expired + ".json"),
    JSON.stringify({
      ...record,
      reservation: {
        ...record.reservation,
        checkIn: "2020-01-10",
        checkOut: "2020-01-12",
      },
    }),
  );
  try {
    await page.goto("/");
    const form = page.locator(".reservation-lookup-form");
    const input = form.getByLabel("Enlace o código de acceso");
    await input.fill(missing);
    await form.getByRole("button").click();
    await expect(form.getByRole("alert")).toContainText("No encontramos");
    await input.fill(expired);
    await form.getByRole("button").click();
    await expect(form.getByRole("alert")).toContainText("ha vencido");
    await input.fill("001234");
    await form.getByRole("button").click();
    await expect(form.getByRole("alert")).toContainText("seis dígitos");
    await input.fill(`http://127.0.0.1:3000/reserva/${valid}`);
    await form.getByRole("button").click();
    await expect(page).toHaveURL(new RegExp(`/reserva/${valid}$`));
    await expect(page.locator("main")).toContainText("Huésped acceso");
    await expect(page.locator("main")).toContainText("001234");
    await page.goto(`/reserva/${expired}`);
    await expect(
      page.getByRole("heading", { name: "Esta reserva ha vencido" }),
    ).toBeVisible();
    await expect(page.locator("main")).not.toContainText("Huésped acceso");
    const denied = await request.post("/api/reservas/acceso", {
      data: { access: `https://other.example/reserva/${valid}` },
    });
    expect(denied.status()).toBe(400);
  } finally {
    await Promise.all(
      [valid, expired].map((token) =>
        unlink(path.join(directory, token + ".json")),
      ),
    );
  }
});
test("un fallo de conexión no muestra una reserva y permite reintentar", async ({
  page,
}) => {
  await page.goto("/");
  await page.route("**/api/reservas/acceso", (route) => route.abort());
  const form = page.locator(".reservation-lookup-form");
  await form.getByLabel("Enlace o código de acceso").fill("a".repeat(48));
  await form.getByRole("button").click();
  await expect(form.getByRole("alert")).toContainText("conexión");
  await expect(form.getByRole("button")).toBeEnabled();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
