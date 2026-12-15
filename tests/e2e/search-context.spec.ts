import { test, expect } from "@playwright/test";
test("conserva fechas y viajeros desde inicio hasta solicitud y recarga", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Destino", { exact: true }).selectOption("Madrid");
  await page.getByLabel("Fecha de entrada").fill("2027-08-10");
  await page.getByLabel("Fecha de salida").fill("2027-08-15");
  await page.getByRole("button", { name: "Añadir adultos" }).click();
  await page.getByRole("button", { name: "Añadir niños" }).click();
  await page.getByRole("button", { name: "Explorar", exact: true }).click();
  await page
    .getByRole("link", { name: "Conocer Apartamento Malasaña" })
    .click();
  const estimator = page.locator(".listing-estimator");
  await expect(estimator.getByLabel("Entrada", { exact: true })).toHaveValue(
    "2027-08-10",
  );
  await expect(estimator.getByLabel("Salida", { exact: true })).toHaveValue(
    "2027-08-15",
  );
  await expect(estimator.locator(".guest-counter").first()).toContainText("2");
  await expect(estimator.getByLabel("Edad del niño 1")).toBeVisible();
  await page.reload();
  await expect(estimator.getByLabel("Entrada", { exact: true })).toHaveValue(
    "2027-08-10",
  );
  await estimator.getByLabel("Edad del niño 1").selectOption("8");
  await estimator
    .getByRole("button", { name: "Solicitar reserva", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("Apartamento Malasaña");
});
test("una visita directa mantiene fechas vacías y datos editables", async ({
  page,
}) => {
  await page.goto("/alojamientos/madrid-apartamento");
  await expect(page.getByLabel("Entrada", { exact: true })).toHaveValue("");
  await page.getByLabel("Entrada", { exact: true }).fill("2027-09-01");
  await expect(page.getByLabel("Entrada", { exact: true })).toHaveValue(
    "2027-09-01",
  );
});
