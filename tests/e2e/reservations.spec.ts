import { test, expect } from "@playwright/test";
test("el prototipo avanza vacío sin consultar el servicio", async ({
  page,
}) => {
  let requests = 0;
  await page.route("**/api/reservas/consultar", (route) => {
    requests++;
    return route.abort();
  });
  await page.goto("/mi-reserva");
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByRole("button", { name: "Ver mi estancia" }).click();
  await expect(
    page.getByRole("heading", { name: "Reserva 071438" }),
  ).toBeVisible();
  await expect(page.locator(".reservation-sheet h1")).toHaveText(
    "Reserva 071438",
  );
  await expect(page.locator(".document-travelers-table tbody tr")).toHaveCount(
    2,
  );
  await expect(
    page.getByRole("link", { name: "Gestionar reserva" }),
  ).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    ),
  ).toBe(false);
  const sheet = await page.locator(".reservation-sheet").innerText();
  const url = await page.locator(".document-qr").getAttribute("href");
  expect(url).toMatch(/\/reserva\/[a-f0-9]{48}$/);
  const shared = await page.context().newPage();
  await shared.goto(url!);
  await expect(shared.locator(".reservation-sheet")).toHaveText(sheet, { useInnerText: true });
  await shared.close();
  expect(requests).toBe(0);
});
test("corregir un código conserva el cero y muestra solo la muestra pública", async ({
  page,
}) => {
  await page.goto("/mi-reserva");
  await page.getByLabel("Código de reserva", { exact: true }).fill("071428");
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByRole("button", { name: "Corregir código" }).click();
  await page.getByLabel("Código de reserva", { exact: true }).fill("071438");
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await expect(page.locator(".code-confirmation")).toHaveText("071438");
  await page.getByLabel("PIN de acceso").fill("inventado");
  await page.getByRole("button", { name: "Ver mi estancia" }).click();
  await expect(
    page.locator(".document-data").getByText("Alex Rivera", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/Laura Gómez|Camila Rojas/)).toHaveCount(0);
  await page.getByRole("button", { name: "Consultar otra reserva" }).click();
  await expect(page.locator(".reservation-sheet")).toHaveCount(0);
});
test("filtra y abre el detalle accesible sin modificar la reserva", async ({
  page,
}) => {
  await page.goto("/admin/reservas");
  await page.getByLabel("Buscar código, huésped o unidad").fill("071438");
  await expect(page.getByRole("row")).toHaveCount(2);
  await page
    .getByRole("link", { name: "Ver reserva 071438", exact: true })
    .click();
  await expect(page).toHaveURL(/admin\/reservas\/071438$/);
  await expect(
    page.getByRole("heading", { name: "Reserva 071438" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Datos del cliente" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Laura Gómez", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Volver a reservas" }).click();
  await page.getByLabel("Buscar código, huésped o unidad").fill("no-existe");
  await expect(
    page.getByRole("heading", { name: "No encontramos coincidencias" }),
  ).toBeVisible();
});
test("las vistas principales no desbordan el viewport", async ({ page }) => {
  for (const path of [
    "/",
    "/alojamientos",
    "/nosotros",
    "/alojamientos/loft-del-parque",
    "/mi-reserva",
    "/admin",
    "/admin/reservas",
    "/admin/reservas/071438",
    "/admin/usuarios",
    "/admin/configuracion",
    "/design-system",
  ]) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflow, path).toBe(false);
  }
});

test("la portada filtra alojamientos y abre la ficha elegida", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("combobox", { name: "Destino", exact: true })
    .selectOption("Cartagena");
  for (let i = 0; i < 3; i++)
    await page.getByRole("button", { name: "Añadir adultos" }).click();
  await page.getByRole("button", { name: "Explorar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Un lugar en Cartagena." }),
  ).toBeVisible();
  await expect(page.locator(".property-card")).toHaveCount(1);
  await page
    .getByRole("link", { name: "Conocer Patio del Mar", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Patio del Mar", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Alojamiento de muestra", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /pagar|reservar ahora/i }),
  ).toHaveCount(0);
});

test("el catálogo explica cuando no hay coincidencias", async ({ page }) => {
  await page.goto("/alojamientos?destino=Salento&huespedes=5");
  await expect(
    page.getByRole("heading", { name: "No hay espacios con esos filtros" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Ver toda la colección" }).click();
  await expect(page.locator(".property-card")).toHaveCount(13);
});

test("el resumen imprimible de ejemplo aparece al completar el recorrido", async ({
  page,
}, testInfo) => {
  await page.goto("/verificar");
  await expect(
    page.getByRole("button", { name: "Imprimir / guardar PDF" }),
  ).toHaveCount(0);
  await page.getByLabel("Código de reserva", { exact: true }).fill("071438");
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByLabel("PIN de acceso", { exact: true }).fill("2468");
  await page
    .getByRole("button", { name: "Ver mi estancia", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Imprimir / guardar PDF" }),
  ).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".document-property-photo")).toBeVisible();
  await expect(page.locator(".site-header")).toBeHidden();
  await expect(page.locator(".site-footer")).toBeHidden();
  await expect(page.locator(".document-toolbar")).toBeHidden();
  await expect(page.locator(".document-qr img")).toBeVisible();
  if (testInfo.project.name === "chromium") {
    await page.pdf({
      path: testInfo.outputPath("guest-reservation.pdf"),
      preferCSSPageSize: true,
      printBackground: true,
    });
  }
  await expect(page.locator(".reservation-sheet h1")).toHaveText(
    "Reserva 071438",
  );
});

test("la ficha abre la galería y calcula una estancia ficticia", async ({
  page,
}) => {
  await page.goto("/alojamientos/suite-altura");
  await expect(
    page.getByRole("heading", { name: "Suite Altura", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Ver las 5 fotos" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Foto siguiente" }).click();
  await expect(page.locator(".gallery-navigation")).toContainText("2 / 5");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByLabel("Entrada").fill("2027-01-02");
  await page.getByLabel("Salida").fill("2027-01-05");
  await page.getByRole("button", { name: "Solicitar reserva" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Cerrar solicitud" }).click();
  await expect(page.locator(".estimate-result")).toContainText(
    "Total estimado",
  );
  await expect(page.locator(".estimate-result")).toContainText("3 noches");
  await page.getByLabel("Entrada").fill("2027-01-03");
  await expect(page.locator(".estimate-result")).toHaveCount(0);
});

test("los diez alojamientos nuevos tienen ficha y secciones completas", async ({
  page,
}) => {
  for (const slug of [
    "suite-altura",
    "casa-brisa",
    "refugio-cocora",
    "loft-san-antonio",
    "casa-patio-barichara",
    "mirador-guatape",
    "estudio-alameda",
    "casa-del-cafe",
    "terraza-de-la-villa",
    "suite-bahia",
  ]) {
    const response = await page.goto(`/alojamientos/${slug}`);
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name: "Dónde vas a dormir" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "Lo que ofrece este lugar" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Reseñas de huéspedes" }),
    ).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
      slug,
    ).toBe(false);
  }
});

test("el PDF de reserva ocupa una hoja A4 con fotografía", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name === "mobile",
    "PDF en Chromium de escritorio",
  );
  await page.goto("/mi-reserva");
  await page.getByRole("button", { name: "Continuar", exact: true }).click();
  await page.getByRole("button", { name: "Ver mi estancia" }).click();
  await page
    .locator(".reservation-property-photo img")
    .evaluate(async (img: HTMLImageElement) => {
      await img.decode();
    });
  const pdf = await page.pdf({
    format: "A4",
    preferCSSPageSize: true,
    printBackground: true,
  });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length).toBe(1);
});

test("el buscador conserva las fechas y suma adultos y niños", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Quitar adultos" }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Quitar niños" }),
  ).toBeDisabled();
  await page
    .getByRole("combobox", { name: "Destino", exact: true })
    .selectOption("Cartagena");
  await page.getByRole("button", { name: "Añadir adultos" }).click();
  await page.getByRole("button", { name: "Añadir niños" }).click();
  await page.getByLabel("Fecha de entrada").fill("2027-02-10");
  await page.getByLabel("Fecha de salida").fill("2027-02-14");
  await page.getByRole("button", { name: "Explorar", exact: true }).click();
  await expect(page).toHaveURL(/huespedes=3/);
  await expect(page.getByLabel("Número de adultos")).toHaveText("2");
  await expect(page.getByLabel("Número de niños")).toHaveText("1");
  await expect(page.getByLabel("Fecha de entrada")).toHaveValue("2027-02-10");
  await expect(page.getByLabel("Fecha de salida")).toHaveValue("2027-02-14");
  await expect(page.locator(".property-card")).toHaveCount(1);
  await page.getByLabel("Fecha de entrada").fill("2027-02-15");
  await expect(page.getByLabel("Fecha de salida")).toHaveValue("");
  await page.getByRole("button", { name: "Explorar", exact: true }).click();
  await expect(page.getByLabel("Fecha de salida")).toBeFocused();
});
test("Nosotros está disponible desde la navegación", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  if (testInfo.project.name === "mobile")
    await page.getByRole("button", { name: "Abrir menú" }).click();
  await page
    .getByRole("navigation", {
      name:
        testInfo.project.name === "mobile"
          ? "Navegación móvil"
          : "Navegación del sitio",
      exact: true,
    })
    .getByRole("link", { name: "Nosotros" })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "El viaje empieza con sentirse bien recibido.",
    }),
  ).toBeVisible();
});
