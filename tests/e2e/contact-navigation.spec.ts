import { test, expect } from "@playwright/test";
import { unlink } from "node:fs/promises";
import path from "node:path";
for (const kind of ["owner", "pqrs"] as const) {
  test(`${kind}: guarda el formulario y aparece en dashboard`, async ({
    page,
    request,
  }, info) => {
    let id: string | undefined;
    const name = `Contacto ${kind} ${info.project.name} ${Date.now()}`;
    try {
      await page.goto(kind === "owner" ? "/administrar-mi-inmueble" : "/pqrs");
      await page.getByLabel("Nombre completo").fill(name);
      await page.getByLabel("Teléfono").fill("+57 300 000 0000");
      await page.getByLabel("Correo electrónico").fill("contacto@example.test");
      if (kind === "owner") {
        await page.getByLabel("Ciudad del inmueble").fill("Medellín");
        await page.getByLabel("Tipo de inmueble").selectOption("Apartamento");
      } else
        await page
          .getByLabel("Tipo de solicitud")
          .selectOption("Datos personales");
      await page
        .locator("textarea")
        .fill("Mensaje para verificar la recepción de la solicitud.");
      await page.getByRole("checkbox").check();
      const responsePromise = page.waitForResponse((r) =>
        r.url().endsWith("/api/contactos"),
      );
      await page.getByRole("button", { name: "Enviar solicitud" }).click();
      const response = await responsePromise;
      expect(response.status()).toBe(201);
      id = (await response.json()).id;
      await expect(
        page.getByRole("heading", { name: "Mensaje recibido" }),
      ).toBeVisible();
      const data = response.request().postDataJSON();
      expect((await request.post("/api/contactos", { data })).status()).toBe(
        201,
      );
      expect(
        (
          await request.post("/api/contactos", {
            data: { ...data, consent: false },
          })
        ).status(),
      ).toBe(400);
      await page.goto("/admin");
      await expect(
        page.locator(".request-card").filter({ hasText: name }),
      ).toHaveCount(1);
      await page.reload();
      await expect(
        page.locator(".request-card").filter({ hasText: name }),
      ).toContainText("contacto@example.test");
    } finally {
      if (id)
        await unlink(
          path.join(process.cwd(), ".data", "contact-messages", id + ".json"),
        );
    }
  });
}
test("navegación oculta hasta el umbral, descripción y seis relacionados", async ({
  page,
}) => {
  await page.goto("/alojamientos/loft-del-parque");
  const nav = page.locator(".listing-scroll-nav");
  await expect(nav).toBeHidden();
  await page.locator(".listing-nav-marker").evaluate((el) =>
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY + 3,
      behavior: "instant",
    }),
  );
  await expect(nav).toBeVisible();
  await expect(nav).toContainText("Loft del Parque");
  await nav.getByRole("link", { name: "Servicios", exact: true }).click();
  await expect
    .poll(async () =>
      page
        .locator("#servicios")
        .evaluate((el) => el.getBoundingClientRect().top),
    )
    .toBeGreaterThan(70);
  await page.getByRole("button", { name: "Ver más", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Ver menos", exact: true }),
  ).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "Ver menos", exact: true }).click();
  await expect(page.locator(".listing-section .property-grid > *")).toHaveCount(
    6,
  );
  await expect(
    page
      .locator("footer")
      .getByRole("navigation", { name: "Legal", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("un error de envío permite reintentar", async ({ page }) => {
  await page.goto("/pqrs");
  await page.getByLabel("Nombre completo").fill("Nombre prueba");
  await page.getByLabel("Teléfono").fill("3000000000");
  await page.getByLabel("Correo electrónico").fill("contacto@example.test");
  await page.getByLabel("Tipo de solicitud").selectOption("Petición");
  await page.locator("textarea").fill("Una petición para comprobar errores.");
  await page.getByRole("checkbox").check();
  await page.route("**/api/contactos", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "No pudimos guardar tu mensaje." }),
    }),
  );
  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(page.locator(".contact-form").getByRole("alert")).toContainText(
    "No pudimos guardar",
  );
  await expect(
    page.getByRole("button", { name: "Enviar solicitud" }),
  ).toBeEnabled();
  await expect(
    page.getByRole("heading", { name: "Mensaje recibido" }),
  ).toHaveCount(0);
});
