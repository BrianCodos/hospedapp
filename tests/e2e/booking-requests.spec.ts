import { test, expect } from "@playwright/test";
import { unlink } from "node:fs/promises";
import path from "node:path";
test("envía una solicitud y la conserva en el dashboard", async ({
  page,
  request,
}, info) => {
  let id: string | undefined;
  const name = `Solicitud ${info.project.name} ${Date.now()}`;
  try {
    await page.goto("/alojamientos/casa-del-cafe");
    await page.getByLabel("Entrada", { exact: true }).fill("2027-03-10");
    await page.getByLabel("Salida", { exact: true }).fill("2027-03-13");
    await page.getByRole("button", { name: "Añadir niños" }).click();
    await page.getByLabel("Edad del niño 1").selectOption("0");
    await page
      .getByRole("button", { name: "Solicitar reserva", exact: true })
      .click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Casa del Café");
    await dialog.getByLabel("Nombre", { exact: true }).fill(name);
    await dialog.getByLabel("Teléfono").fill("+57 300 000 0000");
    await dialog
      .getByLabel("Correo electrónico")
      .fill("solicitud@example.test");
    const saved = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/solicitudes") && r.request().method() === "POST",
    );
    await dialog.getByRole("button", { name: "Enviar solicitud" }).click();
    const response = await saved;
    expect(response.status()).toBe(201);
    id = (await response.json()).id;
    await expect(
      dialog.getByRole("heading", { name: "Solicitud recibida" }),
    ).toBeVisible();
    // Retry the same request: a lost response must not create another record.
    const retry = await request.post("/api/solicitudes", {
      data: response.request().postDataJSON(),
    });
    expect(retry.status()).toBe(201);
    await page.goto("/admin");
    const card = page.locator(".request-card").filter({ hasText: name });
    await expect(card).toHaveCount(1);
    await expect(card).toContainText("Casa del Café");
    await expect(card).toContainText("solicitud@example.test");
    await expect(card).toContainText("+57 300 000 0000");
    await expect(card).toContainText("Pendiente");
    await expect(card).toContainText("€");
    await expect(card).toContainText("1 adultos · 1 niños · Edades: 0");
    await page.reload();
    await expect(card).toHaveCount(1);
  } finally {
    if (id)
      await unlink(path.join(process.cwd(), ".data", "requests", id + ".json"));
  }
});
test("un fallo de guardado permite reintentar sin mostrar éxito", async ({
  page,
}) => {
  await page.route("**/api/solicitudes", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "No pudimos guardar tu solicitud." }),
    }),
  );
  await page.goto("/alojamientos/casa-del-cafe");
  await page.getByLabel("Entrada", { exact: true }).fill("2027-03-10");
  await page.getByLabel("Salida", { exact: true }).fill("2027-03-13");
  await page
    .getByRole("button", { name: "Solicitar reserva", exact: true })
    .click();
  await page.getByLabel("Nombre", { exact: true }).fill("Alex Rivera");
  await page.getByLabel("Teléfono").fill("3000000000");
  await page.getByLabel("Correo electrónico").fill("alex@example.test");
  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(page.getByRole("alert")).toContainText("No pudimos guardar");
  await expect(
    page.getByRole("heading", { name: "Solicitud recibida" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Enviar solicitud" }),
  ).toBeEnabled();
});
test("rechaza capacidad, fechas y contacto inválidos en el servidor", async ({
  request,
}) => {
  const base = {
    id: crypto.randomUUID(),
    propertySlug: "casa-del-cafe",
    checkIn: "2027-03-10",
    checkOut: "2027-03-13",
    guests: 2,
    name: "Alex Rivera",
    email: "alex@example.test",
    phone: "3000000000",
  };
  for (const change of [
    { guests: 20 },
    { adults: 1, childrenAges: [13], guests: 2 },
    { adults: 2, childrenAges: [6], guests: 2 },
    { checkOut: "2027-03-09" },
    { email: "incorrecto" },
    { phone: "no válido" },
    { propertySlug: "no-existe" },
  ]) {
    expect(
      (
        await request.post("/api/solicitudes", { data: { ...base, ...change } })
      ).status(),
    ).toBe(400);
  }
});
