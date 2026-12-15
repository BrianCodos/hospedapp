import { test, expect } from "@playwright/test";
test("acciones: perfil, edición, copia, exportación y borrado confirmado", async ({
  page,
}) => {
  await page.goto("/admin/reservas");
  await page.getByRole("link", { name: "Laura Gómez", exact: true }).click();
  await expect(page).toHaveURL(/usuarios\/guest-r1$/);
  await page.goto("/admin/reservas");
  await page
    .getByRole("link", { name: "Duplicar reserva 071438", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Duplicar reserva 071438" }),
  ).toBeVisible();
  await expect(
    page
      .locator(".selected-customer")
      .filter({ hasText: "Cliente seleccionado" }),
  ).toContainText("Laura Gómez");
  await expect(
    page.getByLabel("Fecha de entrada *", { exact: true }),
  ).toHaveValue("");
  await expect(
    page
      .getByRole("group", { name: "Niño 1", exact: true })
      .getByLabel("Edad al llegar *"),
  ).toHaveValue("8");
  await page
    .getByLabel("Fecha de entrada *", { exact: true })
    .fill("2027-10-10");
  await page
    .getByLabel("Fecha de salida *", { exact: true })
    .fill("2027-10-13");
  await page
    .getByRole("button", { name: "Crear reserva", exact: true })
    .click();
  await expect(page).toHaveURL(/reservas\/\d{6}$/);
  const code = page.url().split("/").pop()!;
  expect(code).not.toBe("071438");
  await page.goto("/admin/reservas");
  await page
    .getByRole("link", { name: `Editar reserva ${code}`, exact: true })
    .click();
  await page
    .getByLabel("Fecha de salida *", { exact: true })
    .fill("2027-10-14");
  await page
    .getByLabel("Estado de la reserva", { exact: true })
    .selectOption("confirmed");
  await page
    .getByRole("button", { name: "Guardar cambios", exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(`reservas/${code}$`));
  await page.reload();
  await expect(
    page.locator(".record-data").filter({ hasText: "Fecha de salida" }),
  ).toContainText("14 de octubre de 2027");
  await page.goto("/admin/reservas");
  await page.addInitScript(() => {
    window.print = () => {
      document.documentElement.dataset.printed = "yes";
    };
  });
  await page.evaluate(() => {
    window.print = () => {
      document.documentElement.dataset.printed = "yes";
    };
  });
  await page
    .getByRole("link", { name: `Exportar reserva ${code}`, exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-printed", "yes");
  await expect(page.locator(".reservation-sheet h1")).toHaveText(
    `Reserva ${code}`,
  );
  await page.goto("/admin/reservas");
  await page
    .getByRole("button", { name: `Borrar reserva ${code}`, exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText(code);
  await page.getByRole("button", { name: "Cancelar", exact: true }).click();
  await expect(
    page.getByRole("link", { name: `Editar reserva ${code}` }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: `Borrar reserva ${code}`, exact: true })
    .click();
  await page
    .getByRole("button", { name: "Borrar reserva", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: `Editar reserva ${code}` }),
  ).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole("link", { name: `Editar reserva ${code}` }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Editar reserva 071438", exact: true }),
  ).toBeVisible();
});
