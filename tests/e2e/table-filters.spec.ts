import { test, expect } from "@playwright/test";

test("combina filtros de columnas en reservas y permite limpiar resultados vacíos", async ({
  page,
}) => {
  await page.goto("/admin/reservas");
  const table = page.locator(".reservation-table");
  await expect(
    table.getByRole("columnheader", { name: /Última modificación/ }),
  ).toBeVisible();
  await table
    .getByRole("button", { name: "Filtrar por huésped", exact: true })
    .click();
  await table
    .getByRole("searchbox", { name: "Filtro: Huésped", exact: true })
    .fill("gomez");
  await expect(table.locator("tbody tr")).toHaveCount(1);
  await expect(table).toContainText("Laura Gómez");
  await table
    .getByRole("button", { name: "Filtrar por estado", exact: true })
    .click();
  await table
    .getByRole("combobox", { name: "Filtro: Estado", exact: true })
    .selectOption("pending");
  await expect(table).toContainText("No hay reservas que coincidan");
  await page.getByRole("button", { name: "Limpiar filtros de tabla" }).click();
  await expect(table.locator("tbody tr")).toHaveCount(6);
  await table
    .getByRole("button", { name: "Filtrar por estancia", exact: true })
    .click();
  await table
    .getByRole("searchbox", { name: "Filtro: Estancia", exact: true })
    .fill("2026-12-19");
  await expect(table.locator("tbody tr")).toHaveCount(1);
  await expect(table).toContainText("Valentina Díaz");
  await page.getByRole("button", { name: "Limpiar filtros de tabla" }).click();

  await table
    .getByRole("button", {
      name: "Filtrar por última modificación",
      exact: true,
    })
    .click();
  await table
    .getByLabel("Filtro: Última modificación", { exact: true })
    .fill("2026-12-14");
  await expect(table.locator("tbody tr")).toHaveCount(6);
  await table
    .getByLabel("Filtro: Última modificación", { exact: true })
    .fill("2025-01-01");
  await expect(table).toContainText("No hay reservas que coincidan");
});

test("filtra usuarios por nombre e identificación", async ({ page }) => {
  await page.goto("/admin/usuarios");
  const table = page.locator(".users-table");
  await table
    .getByRole("button", { name: "Filtrar por usuario", exact: true })
    .click();
  await table
    .getByRole("searchbox", { name: "Filtro: Usuario", exact: true })
    .fill("laura");
  await expect(table.locator("tbody tr")).toHaveCount(1);
  await table
    .getByRole("button", { name: "Filtrar por documento", exact: true })
    .click();
  await table
    .getByRole("searchbox", { name: "Filtro: Documento", exact: true })
    .fill("no-existe");
  await expect(table).toContainText("No hay usuarios que coincidan");
  await page.getByRole("button", { name: "Limpiar filtros de tabla" }).click();
  await expect(table.locator("tbody tr")).toHaveCount(6);
});

test("el filtro de huéspedes conserva el documento completo al imprimir", async ({
  page,
}) => {
  await page.goto("/admin/reservas/071438/resumen");
  const table = page.locator(".document-travelers-table");
  await table
    .getByRole("button", { name: "Filtrar por tipo / edad", exact: true })
    .click();
  await table
    .getByRole("searchbox", { name: "Filtro: Tipo / edad", exact: true })
    .fill("nino");
  await expect(table.locator("tbody tr:visible")).toHaveCount(2);
  await expect(table.locator("tbody tr:visible").first()).toContainText(
    "Sofía",
  );
  await page.emulateMedia({ media: "print" });
  await expect(table.locator("tbody tr:visible")).toHaveCount(4);
  await expect(
    table.getByRole("button", { name: "Filtrar por huésped" }),
  ).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await expect(table.locator("tbody tr:visible")).toHaveCount(2);
});

test("guardar notas actualiza la fecha y persiste en el listado", async ({
  page,
}) => {
  await page.goto("/admin/reservas");
  const oldTime = await page
    .locator("tr")
    .filter({
      has: page.getByRole("link", { name: "Laura Gómez", exact: true }),
    })
    .locator("time")
    .getAttribute("datetime");
  await page.goto("/admin/reservas/071438");
  await page
    .getByRole("textbox", { name: "Notas de la reserva", exact: true })
    .fill("Llegada actualizada desde recepción.");
  const before = Date.now();
  await page
    .getByRole("button", { name: "Guardar notas", exact: true })
    .click();
  await expect(
    page.getByText("Notas guardadas.", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Notas de la reserva", exact: true }),
  ).toHaveValue("Llegada actualizada desde recepción.");
  await page.goto("/admin/reservas");
  const updated = page
    .locator("tr")
    .filter({
      has: page.getByRole("link", { name: "Laura Gómez", exact: true }),
    })
    .locator("time");
  await expect(updated).not.toHaveAttribute("datetime", oldTime!);
  expect(
    Date.parse((await updated.getAttribute("datetime"))!),
  ).toBeGreaterThanOrEqual(before);
  await page.reload();
  await expect(updated).not.toHaveAttribute("datetime", oldTime!);
});
