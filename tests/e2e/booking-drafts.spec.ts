import { test, expect } from "@playwright/test";
import { PNG } from "pngjs";

test("guarda una reserva incompleta, recupera huéspedes y la convierte sin duplicar", async ({
  page,
}) => {
  await page.goto("/admin/reservas/nueva?cliente=guest-r1");
  const options = page.getByRole("group", {
    name: "Seleccionar alojamiento",
    exact: true,
  });
  await page.getByRole("radio", { name: /^Casa del Bosque / }).click();
  await expect(options).toHaveCount(0);
  await page
    .getByRole("button", { name: "Cambiar alojamiento", exact: true })
    .click();
  await expect(options).toBeVisible();
  await page.getByRole("radio", { name: /^Loft del Parque / }).click();
  await expect(options).toHaveCount(0);
  await page
    .getByLabel("Buscar alojamiento", { exact: true })
    .fill("Casa del Bosque");
  await page.getByRole("radio", { name: /^Casa del Bosque / }).click();
  await expect(options).toHaveCount(0);
  await page.getByLabel("Adultos *", { exact: true }).fill("2");
  await page
    .getByRole("checkbox", { name: "Viajan niños", exact: true })
    .check();
  const adult = page.getByRole("group", { name: "Adulto 2", exact: true });
  const child = page.getByRole("group", { name: "Niño 1", exact: true });
  await adult
    .getByLabel("Nombre completo *", { exact: true })
    .fill("Acompañante de borrador");
  await child
    .getByLabel("Nombre completo *", { exact: true })
    .fill("Menor de borrador");
  await child
    .getByLabel("Número de documento", { exact: true })
    .fill("DEMO-MENOR-01");
  await child
    .getByRole("combobox", { name: "Tipo de documento", exact: true })
    .selectOption("Registro civil");
  await page
    .getByLabel("Notas de la reserva", { exact: true })
    .fill("Preparar una cama adicional.");
  await page.getByLabel("Hora de llegada", { exact: true }).fill("17:30");
  await expect(
    page.getByRole("button", { name: "Subir documento", exact: true }),
  ).toHaveCount(3);
  const uploads: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") uploads.push(request.url());
  });
  const png = new PNG({ width: 16, height: 16 });
  png.data.fill(180);
  await child
    .getByLabel("Subir documento de Niño 1", { exact: true })
    .setInputFiles({
      name: "documento-ficticio.png",
      mimeType: "image/png",
      buffer: PNG.sync.write(png),
    });
  await expect(
    child.getByAltText("Vista previa del documento de Niño 1"),
  ).toBeVisible();
  await child
    .getByRole("button", { name: "Capturar datos con IA", exact: true })
    .click();
  await expect(child.getByRole("status")).toContainText("demostración");
  await expect(
    child.getByLabel("Nombre completo *", { exact: true }),
  ).toHaveValue("Menor de borrador");
  expect(uploads).toEqual([]);
  await page
    .getByRole("button", { name: "Guardar borrador", exact: true })
    .click();
  await expect(page.locator(".booking-draft-status")).toContainText(
    "Borrador guardado",
  );
  await page.getByRole("link", { name: "Ver borradores", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/reservas$/);
  await page.reload();
  await expect(page.locator(".booking-drafts-panel li")).toHaveCount(1);
  await expect(page.locator(".panel-foot")).toContainText("6 de 6 reservas");
  await page
    .getByRole("link", { name: "Retomar borrador de Laura Gómez", exact: true })
    .click();
  await expect(page).toHaveURL(/borrador=/);
  await page.reload();
  await expect(options).toHaveCount(0);
  await expect(
    adult.getByLabel("Nombre completo *", { exact: true }),
  ).toHaveValue("Acompañante de borrador");
  await expect(
    child.getByLabel("Número de documento", { exact: true }),
  ).toHaveValue("DEMO-MENOR-01");
  await expect(
    child.getByLabel("Edad al llegar *", { exact: true }),
  ).toHaveValue("");
  await expect(
    page.getByRole("textbox", { name: "Notas de la reserva", exact: true }),
  ).toHaveValue("Preparar una cama adicional.");
  await expect(page.getByLabel("Hora de llegada", { exact: true })).toHaveValue(
    "17:30",
  );
  await expect(
    child.getByAltText("Vista previa del documento de Niño 1"),
  ).toHaveCount(0);
  await child.getByLabel("Edad al llegar *", { exact: true }).fill("7");
  await page
    .getByRole("button", { name: "Guardar borrador", exact: true })
    .click();
  await expect(page.locator(".booking-draft-status")).toBeVisible();
  await page
    .getByLabel("Fecha de entrada *", { exact: true })
    .fill("2028-05-10");
  await page
    .getByLabel("Fecha de salida *", { exact: true })
    .fill("2028-05-13");
  await page
    .getByRole("button", { name: "Crear reserva", exact: true })
    .click();
  await expect(page).toHaveURL(/reservas\/\d{6}$/);
  await page.goto("/admin/reservas");
  await expect(page.locator(".booking-drafts-panel")).toHaveCount(0);
  await expect(page.locator(".panel-foot")).toContainText("7 de 7 reservas");
});

test("un borrador acepta los datos parciales de un invitado y no los confirma", async ({
  page,
}) => {
  await page.goto("/admin/reservas/nueva");
  await page.getByRole("radio", { name: "Invitado", exact: true }).check();
  await page
    .getByLabel("Nombre del invitado *", { exact: true })
    .fill("Invitado pendiente");
  await page
    .getByLabel("Correo del invitado", { exact: true })
    .fill("correo-incompleto@");
  await page
    .getByRole("button", { name: "Guardar borrador", exact: true })
    .click();
  await expect(page.locator(".booking-draft-status")).toBeVisible();
  await page.goto("/admin/reservas");
  await page
    .getByRole("link", {
      name: "Retomar borrador de Invitado pendiente",
      exact: true,
    })
    .click();
  await expect(
    page.getByLabel("Correo del invitado", { exact: true }),
  ).toHaveValue("correo-incompleto@");
  await expect(
    page.getByRole("radio", { name: "Invitado", exact: true }),
  ).toBeChecked();
  await expect(
    page.getByLabel("Fecha de entrada *", { exact: true }),
  ).toHaveValue("");
  await expect(
    page.getByRole("group", { name: "Seleccionar alojamiento", exact: true }),
  ).toBeVisible();
});
