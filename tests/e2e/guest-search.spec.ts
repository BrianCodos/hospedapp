import { test, expect } from "@playwright/test";

test("busca por número conservando ceros y presenta el resultado verificado", async ({
  page,
}) => {
  await page.route("**/api/reservas/consultar", async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      code: "071438",
    });
    await route.fulfill({
      json: {
        reservation: {
          code: "071438",
          guestName: "Laura Gómez",
          propertyName: "Casa del Bosque",
          location: "Salento",
          unit: "Cabaña Roble",
          guests: 4,
          checkIn: "2099-12-14",
          checkOut: "2099-12-17",
          checkInTime: "15:00",
          checkOutTime: "11:00",
          status: "confirmed",
          arrivalInstructions: "Recoge tus llaves en recepción.",
        },
      },
    });
  });
  await page.goto("/mi-reserva");
  await expect(page.getByText("Tu estancia. Todo en su lugar.")).toHaveCount(0);
  await expect(page.locator("main img")).toHaveCount(0);
  await page.getByLabel("Número de reserva", { exact: true }).fill("071438");
  await page.getByRole("button", { name: "Buscar reserva" }).click();
  await expect(
    page.getByRole("region", { name: "Resultado de la reserva" }),
  ).toContainText("Laura Gómez");
  await expect(page.getByLabel("PIN de verificación")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("informa de una reserva vencida sin mostrar datos del huésped", async ({
  page,
}) => {
  await page.route("**/api/reservas/consultar", (route) =>
    route.fulfill({ status: 410, json: { error: "Esta reserva ha vencido." } }),
  );
  await page.goto("/mi-reserva");
  await page.getByLabel("Número de reserva", { exact: true }).fill("071428");
  await page.getByRole("button", { name: "Buscar reserva" }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveText(
    "Esta reserva ha vencido.",
  );
  await expect(
    page.getByRole("region", { name: "Resultado de la reserva" }),
  ).toHaveCount(0);
});

test("el servidor rechaza números inválidos y números inexistentes", async ({
  request,
}) => {
  const invalid = await request.post("/api/reservas/consultar", {
    data: { code: "123" },
  });
  expect(invalid.status()).toBe(400);
  const missing = await request.post("/api/reservas/consultar", {
    data: { code: "000000" },
  });
  expect(missing.status()).toBe(404);
  expect(await missing.json()).not.toHaveProperty("reservation");
  const expired = await request.post("/api/reservas/consultar", {
    data: { code: "071428" },
  });
  expect(expired.status()).toBe(410);
});
