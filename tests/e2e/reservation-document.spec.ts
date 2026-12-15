import { test, expect } from "@playwright/test";
import { unlink } from "node:fs/promises";
import path from "node:path";

test("busca clientes al escribir y guarda cada adulto y niño en el documento", async ({
  page,
}, info) => {
  await page.goto("/admin/reservas/nueva");
  const customerOptions = page.getByRole("group", {
    name: "Seleccionar cliente",
    exact: true,
  });
  await expect(customerOptions).toHaveCount(0);
  await page.getByLabel("Buscar cliente", { exact: true }).fill("Laura");
  await expect(customerOptions.getByRole("radio")).toHaveCount(1);
  await page.getByLabel("Buscar cliente", { exact: true }).fill("");
  await expect(customerOptions).toHaveCount(0);
  await page.getByLabel("Buscar cliente", { exact: true }).fill("Laura");
  await customerOptions.getByRole("radio").click();
  await expect(customerOptions).toHaveCount(0);
  await expect(
    page
      .getByRole("group", { name: "Adulto 1 · Titular", exact: true })
      .getByLabel("Nombre completo *", { exact: true }),
  ).toHaveValue("Laura Gómez");
  await page
    .getByLabel("Buscar alojamiento", { exact: true })
    .fill("Patio del Mar");
  await expect(
    page
      .getByRole("group", { name: "Seleccionar alojamiento" })
      .getByRole("radio"),
  ).toHaveCount(1);
  await page.getByRole("radio", { name: /^Patio del Mar/ }).click();
  await page
    .getByLabel("Fecha de entrada *", { exact: true })
    .fill("2027-05-10");
  await page
    .getByLabel("Fecha de salida *", { exact: true })
    .fill("2027-05-13");
  await page.getByLabel("Adultos *", { exact: true }).fill("2");
  await page.getByLabel("Viajan niños", { exact: true }).check();
  await page.getByLabel("El titular también se hospeda").uncheck();
  const first = page.getByRole("group", { name: "Adulto 1", exact: true });
  await first
    .getByLabel("Nombre completo *", { exact: true })
    .fill("Ana Viajera");
  await first
    .getByLabel("Correo electrónico", { exact: true })
    .fill("ana@example.com");
  await page
    .getByRole("group", { name: "Adulto 2", exact: true })
    .getByLabel("Nombre completo *", { exact: true })
    .fill("Luis Viajero");
  const child = page.getByRole("group", { name: "Niño 1", exact: true });
  await child
    .getByLabel("Nombre completo *", { exact: true })
    .fill("Sofía Viajera");
  await child.getByLabel("Edad al llegar *", { exact: true }).fill("8");
  await page
    .getByLabel("Notas de la reserva", { exact: true })
    .fill("Llegada en familia.");
  await page
    .getByRole("button", { name: "Crear reserva", exact: true })
    .click();
  await expect(page).toHaveURL(/\/admin\/reservas\/\d{6}$/);
  const code = page.url().split("/").at(-1)!;
  await expect(page.getByText("Sofía Viajera", { exact: true })).toBeVisible();
  await page.goto("/admin/reservas");
  await page
    .getByRole("link", {
      name: `Ver documento de reserva ${code}`,
      exact: true,
    })
    .click();
  await expect(page).toHaveURL(new RegExp(`/admin/reservas/${code}/resumen$`));
  await page.reload();
  const sheet = page.getByRole("article", {
    name: `Documento de reserva ${code}`,
  });
  await expect(sheet).toContainText("Patio del Mar");
  await expect(sheet).toContainText("Laura Gómez");
  await expect(sheet).toContainText("El titular no se hospeda");
  await expect(sheet).toContainText("3 huéspedes · 2 adultos · 1 niño");
  await expect(sheet).toContainText("Sofía Viajera");
  await expect(sheet).toContainText("Niño · 8 años");
  await expect(sheet).toContainText("Llegada en familia.");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  await expect(
    page.getByRole("img", { name: `Código QR de la reserva ${code}` }),
  ).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".sidebar")).toBeHidden();
  await expect(page.locator(".document-toolbar")).toBeHidden();
  await expect(sheet).toBeVisible();
  await expect(sheet.getByText("Sofía Viajera", { exact: true })).toBeVisible();
  const pdf = await page.pdf({
    path: info.outputPath("reserva.pdf"),
    preferCSSPageSize: true,
    printBackground: true,
  });
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
  await page.screenshot({
    path: info.outputPath("documento.png"),
    fullPage: true,
  });
});

test("el selector actualiza alojamientos recién creados y conserva la selección", async ({
  page,
  request,
}, info) => {
  let slug: string | undefined;
  const name = `Alojamiento de prueba ${info.project.name} ${Date.now()}`;
  try {
    await page.goto("/admin/reservas/nueva");
    await page.getByLabel("Buscar alojamiento", { exact: true }).fill(name);
    await expect(
      page.getByText("No encontramos alojamientos con esa búsqueda."),
    ).toBeVisible();
    const response = await request.post("/api/alojamientos", {
      data: {
        name,
        destination: "Destino de prueba",
        region: "Región",
        area: "Centro",
        category: "Casa",
        guests: 5,
        bedrooms: 2,
        bathrooms: 1,
        beds: 3,
        description: "Alojamiento ficticio para verificar el selector.",
        highlight: "Prueba de catálogo",
        nightlyRate: 100,
        cleaningFee: 10,
        stars: 4,
        published: false,
        photos: [
          "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0",
        ],
        amenities: ["Wifi"],
      },
    });
    expect(response.status()).toBe(201);
    slug = (await response.json()).stay.slug;
    await page.getByRole("button", { name: "Actualizar alojamientos" }).click();
    const option = page.getByRole("radio", { name: new RegExp(name) });
    await expect(option).toBeVisible();
    await option.click();
    await expect(page.locator(".selected-customer")).toContainText(name);
    await page
      .getByLabel("Buscar alojamiento", { exact: true })
      .fill("No coincide");
    await expect(page.locator(".selected-customer")).toContainText(name);
  } finally {
    if (slug)
      await unlink(
        path.join(process.cwd(), ".data", "properties", `${slug}.json`),
      );
  }
});

test("las reservas anteriores muestran el documento sin inventar huéspedes", async ({
  page,
}) => {
  await page.goto("/admin/reservas/071428/resumen");
  await expect(
    page.getByRole("heading", { name: "Reserva 071428", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Datos individuales pendientes de registrar."),
  ).toBeVisible();
  await expect(
    page.getByText("camila.rojas@example.com", { exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Gestionar reserva" }).click();
  await page
    .getByLabel("Notas de la reserva", { exact: true })
    .fill("Observación actualizada.");
  await page.getByRole("button", { name: "Guardar notas" }).click();
  await page.getByRole("link", { name: "Ver reserva / PDF" }).click();
  await expect(page.getByText("Observación actualizada.")).toBeVisible();
});
