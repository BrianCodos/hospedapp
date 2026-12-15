import { test, expect } from "@playwright/test";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { PNG } from "pngjs";
test("crear y editar desde administración actualiza catálogo y estrellas", async ({
  page,
  request,
}, info) => {
  let slug: string | undefined;
  const uploaded: string[] = [];
  const suffix = `${info.project.name}-${Date.now()}`;
  const name = `Refugio ${suffix}`;
  try {
    await page.goto("/admin/alojamientos");
    await page
      .getByRole("button", { name: "Crear alojamiento", exact: true })
      .click();
    await expect(page.locator(".admin-property-grid")).toHaveCount(0);
    await page.getByLabel("Nombre", { exact: true }).fill(name);
    await page.getByLabel("Ciudad", { exact: true }).fill(`Destino ${suffix}`);
    await page.getByLabel("Departamento", { exact: true }).fill("Quindío");
    await page.getByLabel("Barrio o zona", { exact: true }).fill("Centro");
    await page
      .getByLabel("Frase destacada", { exact: true })
      .fill("Un lugar tranquilo");
    await page.getByLabel("Capacidad", { exact: true }).fill("4");
    await page
      .getByLabel("Dirección exacta", { exact: true })
      .fill("Calle de Prueba 20");
    await page.getByLabel("Hora de entrada", { exact: true }).fill("16:00");
    await page.getByLabel("Hora de salida", { exact: true }).fill("10:00");
    await page
      .getByLabel("Teléfono de recepción", { exact: true })
      .fill("+1 202 555 0198");
    await page
      .getByLabel("Indicaciones de llegada", { exact: true })
      .fill("Recoge las llaves en recepción.");
    await page
      .getByLabel("Precio por noche (EUR)", { exact: true })
      .fill("89.95");
    await page
      .getByLabel("Descripción", { exact: true })
      .fill("Una casa cómoda para compartir días tranquilos en familia.");
    await page
      .getByLabel("Descripción", { exact: true })
      .press("ControlOrMeta+a");
    await page.getByRole("button", { name: "Negrita", exact: true }).click();
    await page
      .getByRole("button", { name: "Lista de puntos", exact: true })
      .click();
    await page.getByRole("button", { name: "Centrar", exact: true }).click();
    const png = new PNG({ width: 24, height: 24 });
    png.data.fill(180);
    const uploadResponse = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/alojamientos/imagenes") &&
        response.request().method() === "POST",
    );
    await page
      .getByLabel("Seleccionar fotografías")
      .setInputFiles({
        name: "prueba.png",
        mimeType: "image/png",
        buffer: PNG.sync.write(png),
      });
    const imageResponse = await uploadResponse;
    expect(imageResponse.status()).toBe(201);
    uploaded.push((await imageResponse.json()).url);
    await expect(page.getByAltText("Vista previa de la foto 1")).toBeVisible();
    expect((await request.get(uploaded[0])).headers()["content-type"]).toBe(
      "image/webp",
    );
    await page.getByRole("checkbox", { name: "Wi-Fi", exact: true }).check();
    await page.getByRole("checkbox", { name: "Piscina", exact: true }).check();
    await page
      .getByRole("checkbox", { name: "Piscina", exact: true })
      .uncheck();
    await page.getByRole("checkbox", { name: "Otro", exact: true }).check();
    await page.getByLabel("Otro servicio", { exact: true }).fill("Biblioteca");
    await page.getByRole("button", { name: "Agregar servicio" }).click();
    await page.getByLabel("Estado del inmueble").selectOption("published");
    await page.getByLabel("Puntuación (estrellas)").selectOption("4");
    const saved = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/alojamientos") &&
        r.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Guardar alojamiento" }).click();
    const response = await saved;
    expect(response.status()).toBe(201);
    const { stay } = await response.json();
    slug = stay.slug;
    expect(stay.amenities).toEqual(["Wi-Fi", "Biblioteca"]);
    expect(stay.descriptionRich).toBeTruthy();
    expect(stay.address).toBe("Calle de Prueba 20");
    expect(stay.checkInTime).toBe("16:00");
    expect(stay.checkOutTime).toBe("10:00");
    expect(stay.rules).toContain("Entrada desde las 16:00");
    expect(stay.rules).toContain("Salida hasta las 10:00");
    const catalog = await request.get("/api/alojamientos");
    expect(
      (await catalog.json()).find((p: { slug: string }) => p.slug === slug),
    ).toMatchObject({
      address: "Calle de Prueba 20",
      arrivalInstructions: "Recoge las llaves en recepción.",
      receptionPhone: "+1 202 555 0198",
    });
    await expect(page.locator(".save-status")).toContainText("visible en la web");
    await page.reload();
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
    await page.goto(
      `/alojamientos?destino=${encodeURIComponent(`Destino ${suffix}`)}`,
    );
    await expect(page.locator(".property-card")).toHaveCount(1);
    await page
      .getByRole("link", { name: `Conocer ${name}`, exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
    await expect(
      page.locator(".listing-title .property-stars"),
    ).toHaveAttribute(
      "aria-label",
      "Puntuación del alojamiento: 4 de 5 estrellas",
    );
    await expect(page.locator(".rich-description strong")).toContainText(
      "Una casa cómoda",
    );
    await expect(page.locator(".rich-description ul")).toBeVisible();
    await page.goto("/admin/alojamientos");
    await page.getByRole("button", { name: "Lista", exact: true }).click();
    await expect(page.locator(".admin-property-list")).toBeVisible();
    await page
      .getByRole("button", { name: `Editar ${name}`, exact: true })
      .click();
    await expect(
      page.getByRole("checkbox", { name: "Biblioteca", exact: true }),
    ).toBeChecked();
    await expect(page.locator(".description-editable strong")).toContainText(
      "Una casa cómoda",
    );
    await expect(page.getByAltText("Vista previa de la foto 1")).toBeVisible();
    await page.getByLabel("Puntuación (estrellas)").selectOption("5");
    const updated = page.waitForResponse(
      (r) =>
        r.url().endsWith(`/api/alojamientos/${slug}`) &&
        r.request().method() === "PATCH",
    );
    await page.getByRole("button", { name: "Guardar alojamiento" }).click();
    expect((await updated).status()).toBe(200);
    await page.goto(`/alojamientos/${slug}`);
    await expect(
      page.locator(".listing-title .property-stars"),
    ).toHaveAttribute(
      "aria-label",
      "Puntuación del alojamiento: 5 de 5 estrellas",
    );
    expect(
      (
        await request.patch(`/api/alojamientos/${slug}`, {
          data: {
            ...stay,
            photos: stay.gallery.map((p: { src: string }) => p.src),
            stars: 6,
          },
        })
      ).status(),
    ).toBe(400);
    // Drafts disappear from both listing and direct public URLs.
    expect(
      (
        await request.patch(`/api/alojamientos/${slug}`, {
          data: {
            ...stay,
            photos: stay.gallery.map((p: { src: string }) => p.src),
            published: false,
            status: "renovating",
          },
        })
      ).status(),
    ).toBe(200);
    expect((await page.goto(`/alojamientos/${slug}`))?.status()).toBe(404);
    await page.goto("/admin/alojamientos");
    const card = page
      .locator(".admin-property-card")
      .filter({ has: page.getByRole("heading", { name, exact: true }) });
    await expect(card).toContainText("En remodelación");
    await page
      .getByRole("button", { name: `Borrar ${name}`, exact: true })
      .click();
    await expect(page.getByRole("dialog")).toContainText(name);
    await page.getByRole("button", { name: "Cancelar", exact: true }).click();
    await expect(card).toBeVisible();
    await page
      .getByRole("button", { name: `Borrar ${name}`, exact: true })
      .click();
    await page
      .getByRole("button", { name: "Borrar alojamiento", exact: true })
      .click();
    await expect(card).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("heading", { name, exact: true })).toHaveCount(
      0,
    );
  } finally {
    for (const url of uploaded)
      await unlink(
        path.join(
          process.cwd(),
          ".data",
          "property-images",
          url.split("/").pop()!,
        ),
      );
    if (slug)
      await unlink(
        path.join(process.cwd(), ".data", "properties", `${slug}.json`),
      );
  }
});
test("las edades son obligatorias y el límite incluye niños", async ({
  page,
}) => {
  await page.goto("/alojamientos/casa-del-cafe");
  await page.getByLabel("Entrada", { exact: true }).fill("2027-03-10");
  await page.getByLabel("Salida", { exact: true }).fill("2027-03-13");
  await page.getByRole("button", { name: "Añadir niños" }).click();
  await page
    .getByRole("button", { name: "Solicitar reserva", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByLabel("Edad del niño 1").selectOption("6");
  await page.getByRole("button", { name: "Añadir adultos" }).click();
  await page.getByRole("button", { name: "Añadir adultos" }).click();
  await expect(
    page.getByRole("button", { name: "Añadir adultos" }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Añadir niños" }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Solicitar reserva", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText("edades: 6");
});
