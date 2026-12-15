import { test, expect, type Page } from "@playwright/test";
async function stay(page: Page, from: string, to: string) {
  if (
    await page
      .getByRole("button", { name: "Cambiar alojamiento", exact: true })
      .isVisible()
  ) {
    await page
      .getByRole("button", { name: "Cambiar alojamiento", exact: true })
      .click();
  }
  await page.getByRole("radio", { name: /^Casa del Bosque / }).click();
  await page.getByLabel("Fecha de entrada *", { exact: true }).fill(from);
  await page.getByLabel("Fecha de salida *", { exact: true }).fill(to);
  await page.getByLabel("Adultos *", { exact: true }).fill("2");
  await page
    .getByRole("group", { name: "Adulto 2", exact: true })
    .getByLabel("Nombre completo *", { exact: true })
    .fill("Acompañante de prueba");
}
async function create(page: Page) {
  await page
    .getByRole("button", { name: "Crear reserva", exact: true })
    .click();
  await expect(page).toHaveURL(/\/admin\/reservas\/\d{6}$/);
  const code = page.url().split("/").at(-1)!;
  await expect(
    page.getByRole("heading", { name: `Reserva ${code}`, exact: true }),
  ).toBeVisible();
  return code;
}
test("el centro vincula varias reservas al mismo cliente y conserva el historial", async ({
  page,
}) => {
  await page.goto("/admin/usuarios");
  await page
    .getByRole("link", { name: "Ver usuario Laura Gómez", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Laura Gómez", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Ver reserva 071438", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Crear reserva", exact: true }).click();
  await expect(page.locator(".selected-customer")).toContainText("Laura Gómez");
  await stay(page, "2027-01-10", "2027-01-13");
  await page
    .getByLabel("Notas de la reserva", { exact: true })
    .fill("Recibir por la tarde.");
  const first = await create(page);
  await expect(
    page.getByRole("textbox", { name: "Notas de la reserva" }),
  ).toHaveValue("Recibir por la tarde.");
  await page.getByRole("link", { name: "Ver centro del cliente" }).click();
  await expect(
    page.getByRole("link", { name: `Ver reserva ${first}`, exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Crear reserva", exact: true }).click();
  await stay(page, "2027-01-20", "2027-01-22");
  const second = await create(page);
  expect(second).not.toBe(first);
  await page.getByRole("link", { name: "Ver centro del cliente" }).click();
  await expect(page).toHaveURL(/admin\/usuarios\/guest-r1$/);
  await page.reload();
  await expect(page.locator(".customer-metrics").first()).toContainText("3");
  await expect(page.getByRole("row")).toHaveCount(4);
  await page
    .getByRole("link", { name: `Ver reserva ${second}`, exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(`/admin/reservas/${second}$`));
  await page.reload();
  await expect(
    page.getByRole("heading", { name: `Reserva ${second}` }),
  ).toBeVisible();
  await page.goto("/admin/reservas");
  await page.getByLabel("Buscar código, huésped o unidad").fill(second);
  await expect(page.getByRole("row")).toHaveCount(2);
});
test("crea para invitado sin añadirlo al directorio", async ({ page }) => {
  await page.goto("/admin/reservas/nueva");
  await page.getByRole("radio", { name: "Invitado", exact: true }).check();
  await page
    .getByLabel("Nombre del invitado *", { exact: true })
    .fill("Invitado de prueba");
  await page
    .getByLabel("Correo del invitado", { exact: true })
    .fill("invitado@example.com");
  await stay(page, "2027-02-10", "2027-02-12");
  await create(page);
  await expect(
    page.getByText("Invitado · Sin perfil de usuario", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("invitado@example.com", { exact: true }).first(),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Invitado de prueba", exact: true }),
  ).toBeVisible();
  await page.goto("/admin/usuarios");
  await expect(page.getByRole("row")).toHaveCount(7);
  await page.getByLabel("Buscar usuarios").fill("Invitado de prueba");
  await expect(
    page.getByRole("heading", { name: "No encontramos usuarios" }),
  ).toBeVisible();
});
test("crea un usuario desde la reserva y valida disponibilidad sin perder el formulario", async ({
  page,
}) => {
  await page.goto("/admin/reservas/nueva");
  await stay(page, "2026-12-15", "2026-12-18");
  await page
    .getByRole("button", { name: "Crear usuario", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByLabel("Nombre completo *", { exact: true })
    .fill("Cliente desde reserva");
  await page
    .getByRole("dialog")
    .getByLabel("Correo electrónico", { exact: true })
    .fill("nuevo@example.com");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Crear usuario", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page
      .locator(".selected-customer")
      .filter({ hasText: "Cliente desde reserva" }),
  ).toBeVisible();
  await expect(
    page.getByLabel("Fecha de entrada *", { exact: true }),
  ).toHaveValue("2026-12-15");
  await page
    .getByRole("button", { name: "Crear reserva", exact: true })
    .click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "071438",
  );
  await stay(page, "2027-03-10", "2027-03-12");
  const code = await create(page);
  await page.getByRole("link", { name: "Ver centro del cliente" }).click();
  await expect(
    page.getByRole("heading", { name: "Cliente desde reserva", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("row")).toHaveCount(2);
  await expect(
    page.getByRole("link", { name: `Ver reserva ${code}`, exact: true }),
  ).toBeVisible();
  await page.goto("/admin/usuarios");
  await page.getByLabel("Buscar usuarios").fill("nuevo@example.com");
  await expect(page.getByRole("row")).toHaveCount(2);
});
test("centro vacío, cliente inexistente y páginas sin desbordamientos", async ({
  page,
}) => {
  await page.goto("/admin/usuarios");
  await page.getByRole("button", { name: "Nuevo usuario" }).click();
  await page
    .getByLabel("Nombre completo *", { exact: true })
    .fill("Sin reservas");
  await page
    .getByLabel("Correo electrónico", { exact: true })
    .fill("sin@example.com");
  await page
    .getByRole("button", { name: "Crear usuario", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Ver usuario Sin reservas", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Todavía no tiene reservas" }),
  ).toBeVisible();
  for (const path of [
    "/admin/usuarios/guest-r1",
    "/admin/reservas/nueva",
    "/admin/usuarios",
  ]) {
    await page.goto(path);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
  await page.goto("/admin/usuarios/no-existe");
  await expect(
    page.getByRole("heading", { name: "No encontramos este usuario" }),
  ).toBeVisible();
});
