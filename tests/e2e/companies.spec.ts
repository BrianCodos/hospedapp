import { test, expect } from "@playwright/test";
import { unlink } from "node:fs/promises";
import path from "node:path";
test("cada empresa conserva su catálogo, clientes y reservas separados", async ({
  page,
}, info) => {
  const request = page.request;
  let companyId: string | undefined;
  let propertySlug: string | undefined;
  try {
    await page.goto("/admin/empresa");
    const name = `Empresa Prueba ${info.project.name} ${Date.now()}`;
    await page
      .getByLabel("Nombre de la nueva empresa", { exact: true })
      .fill(name);
    const created = page.waitForResponse(
      (response) =>
        response.url().endsWith("/api/empresas") &&
        response.request().method() === "POST",
    );
    await page
      .getByRole("button", { name: "Crear empresa", exact: true })
      .click();
    companyId = (await (await created).json()).company.id;
    await expect(
      page.getByRole("link", {
        name: `Perfil de empresa ${name}`,
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Inicio", exact: true }),
    ).toBeVisible();
    await page.goto("/admin/reservas");
    await expect(
      page.getByRole("link", { name: "Laura Gómez", exact: true }),
    ).toHaveCount(0);
    await expect(page.locator(".panel-foot")).toContainText("0 de 0 reservas");
    await page.goto("/admin/usuarios");
    await expect(page.getByText("Laura Gómez", { exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: "Nuevo usuario" }).click();
    await page
      .getByLabel("Nombre completo *", { exact: true })
      .fill("Cliente Empresa B");
    await page
      .getByLabel("Correo electrónico", { exact: true })
      .fill("empresa-b@example.com");
    await page
      .getByRole("button", { name: "Crear usuario", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    const payload = {
      name: "Casa de empresa B",
      destination: "Ciudad B",
      region: "Región B",
      area: "Centro",
      category: "Casa",
      guests: 2,
      bedrooms: 1,
      bathrooms: 1,
      beds: 1,
      description: "Una casa de prueba para otra empresa.",
      highlight: "Casa de prueba",
      nightlyRate: 90,
      cleaningFee: 0,
      stars: 3,
      published: false,
      status: "review",
      photos: ["https://images.unsplash.com/photo-1622150314724-c834224debf4"],
      amenities: [],
    };
    expect((await request.get("/api/alojamientos")).ok()).toBe(true);
    expect(await (await request.get("/api/alojamientos")).json()).toEqual([]);
    const property = await request.post("/api/alojamientos", { data: payload });
    expect(property.status()).toBe(201);
    propertySlug = (await property.json()).stay.slug;
    expect(
      (await request.delete("/api/alojamientos/casa-del-bosque")).status(),
    ).toBe(404);
    await page.goto("/admin/empresa");
    await page.getByLabel("Empresa activa").selectOption("viaja-mania");
    await expect(page.getByLabel("Empresa activa")).toHaveValue("viaja-mania");
    await page.goto("/admin/usuarios");
    await expect(page.getByText("Laura Gómez", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Cliente Empresa B", { exact: true }),
    ).toHaveCount(0);
    expect(
      (await request.delete(`/api/alojamientos/${propertySlug}`)).status(),
    ).toBe(404);
    const catalog = await (await request.get("/api/alojamientos")).json();
    expect(
      catalog.some((item: { slug: string }) => item.slug === propertySlug),
    ).toBe(false);
    await page.goto("/admin/empresa");
    await page.getByLabel("Empresa activa").selectOption(companyId!);
    await expect(page.getByLabel("Empresa activa")).toHaveValue(companyId!);
    await page.goto("/admin/usuarios");
    await expect(
      page.getByText("Cliente Empresa B", { exact: true }),
    ).toBeVisible();
    await page.goto("/admin/alojamientos");
    await expect(
      page.getByRole("heading", { name: "Casa de empresa B", exact: true }),
    ).toBeVisible();
    await expect(page.locator(".admin-property-card")).toHaveCount(1);
  } finally {
    if (propertySlug)
      await unlink(
        path.join(process.cwd(), ".data/properties", `${propertySlug}.json`),
      );
    if (companyId)
      await unlink(
        path.join(process.cwd(), ".data/companies", `${companyId}.json`),
      );
  }
});
