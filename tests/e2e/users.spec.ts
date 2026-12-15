import { test, expect } from "@playwright/test";
test("crea usuarios, conserva contactos al recargar y busca sin acentos", async ({
  page,
  isMobile,
}) => {
  await page.goto("/admin/usuarios");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.getByRole("button", { name: "Nuevo usuario" }).click();
  await page
    .getByLabel("Nombre completo *", { exact: true })
    .fill("Ana Prueba");
  await page
    .getByLabel("Correo electrónico", { exact: true })
    .fill("ana@example.com");
  await page.getByLabel("Teléfono", { exact: true }).fill("+57 300 000 0000");
  await page.getByLabel("Ciudad", { exact: true }).fill("Bogotá");
  const createButton = page.getByRole("button", {
    name: "Crear usuario",
    exact: true,
  });
  if (isMobile) await createButton.tap();
  else await createButton.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("status")).toContainText(
    "Usuario creado correctamente",
  );
  await page.reload();
  await page
    .getByRole("textbox", { name: "Buscar usuarios" })
    .fill("ana bogota");
  await expect(page.getByRole("row")).toHaveCount(2);
  await expect(page.getByRole("row").last()).toContainText("ana@example.com");
  await page.getByRole("button", { name: "Nuevo usuario" }).click();
  await page
    .getByLabel("Nombre completo *", { exact: true })
    .fill("Otro usuario");
  await page
    .getByLabel("Correo electrónico", { exact: true })
    .fill("ANA@example.com");
  if (isMobile) await createButton.tap();
  else await createButton.click();
  await expect(page.getByRole("alert")).toContainText("Ya existe");
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Buscar usuarios" })
    .fill("sin-coincidencias");
  await expect(
    page.getByRole("heading", { name: "No encontramos usuarios" }),
  ).toBeVisible();
});
test("el contacto editado se refleja en la reserva y las notas persisten", async ({
  page,
}) => {
  await page.goto("/admin/reservas/071438");
  await page.getByRole("button", { name: "Editar", exact: true }).click();
  await page
    .getByLabel("Correo electrónico", { exact: true })
    .fill("laura@example.com");
  await page
    .getByLabel("Dirección", { exact: true })
    .fill("Dirección de prueba");
  await page
    .getByRole("button", { name: "Guardar cambios", exact: true })
    .click();
  await expect(
    page.getByText("laura@example.com", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("textbox", { name: "Notas de la reserva" })
    .fill("Preparar indicaciones de llegada.");
  await page.getByRole("button", { name: "Guardar notas" }).click();
  await page.reload();
  await expect(
    page.getByRole("textbox", { name: "Notas de la reserva" }),
  ).toHaveValue("Preparar indicaciones de llegada.");
  await expect(
    page.getByText("laura@example.com", { exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Usuarios", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Buscar usuarios" })
    .fill("laura@example.com");
  await expect(page.getByRole("row")).toHaveCount(2);
  await expect(page.getByRole("row").last()).toContainText("Laura Gómez");
  await page.goto("/admin/reservas/071428");
  await expect(
    page.getByRole("textbox", { name: "Notas de la reserva" }),
  ).toHaveValue("");
});
test("una reserva inexistente muestra una salida al listado", async ({
  page,
}) => {
  await page.goto("/admin/reservas/999999");
  await expect(
    page.getByRole("heading", { name: "No encontramos esta reserva" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Volver a reservas" }).click();
  await expect(page).toHaveURL(/admin\/reservas$/);
});
