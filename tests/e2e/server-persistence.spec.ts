import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("crea desde el navegador y comparte reserva, cliente y documento entre sesiones", async ({
  browser,
  page,
  baseURL,
}) => {
  const suffix = randomUUID().slice(0, 8);
  const companyResponse = await page.request.post("/api/empresas", {
    data: {
      action: "create",
      company: {
        name: `Pruebas ${suffix}`,
        logo: "",
        email: "",
        phone: "",
        address: "",
      },
    },
  });
  expect(companyResponse.status()).toBe(200);
  const { company } = await companyResponse.json();
  const headers = { "X-Company-Id": company.id };
  const propertyResponse = await page.request.post("/api/alojamientos", {
    headers,
    data: {
      name: `Casa Test ${suffix}`,
      destination: "Ciudad Ficticia",
      region: "Región",
      area: "Centro",
      category: "Casa",
      guests: 4,
      bedrooms: 2,
      bathrooms: 1,
      beds: 2,
      description: "Alojamiento ficticio para verificar la persistencia.",
      highlight: "Prueba",
      nightlyRate: 75,
      cleaningFee: 10,
      stars: 4,
      published: true,
      photos: ["https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8"],
      amenities: [],
    },
  });
  expect(propertyResponse.status()).toBe(201);
  const { stay } = await propertyResponse.json();
  await page.goto("/admin/usuarios");
  await page
    .getByRole("button", { name: "Nuevo usuario", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("Nombre completo *", { exact: true })
    .fill(`Cliente ${suffix}`);
  await dialog
    .getByLabel("Correo electrónico", { exact: true })
    .fill(`${suffix}@example.test`);
  await dialog
    .getByRole("button", { name: "Crear usuario", exact: true })
    .click();
  await expect(dialog).not.toBeVisible();
  await page
    .getByRole("link", { name: `Ver usuario Cliente ${suffix}`, exact: true })
    .click();
  await page.getByRole("link", { name: "Crear reserva", exact: true }).click();
  await page
    .getByRole("radio", { name: new RegExp(`Casa Test ${suffix}`) })
    .click();
  await page
    .getByLabel("Fecha de entrada *", { exact: true })
    .fill("2028-07-10");
  await page
    .getByLabel("Fecha de salida *", { exact: true })
    .fill("2028-07-13");
  await page
    .getByLabel("Notas de la reserva", { exact: true })
    .fill("Persistencia entre navegadores");
  await page
    .getByLabel("Estado inicial", { exact: true })
    .selectOption("confirmed");
  await page
    .getByRole("button", { name: "Crear reserva", exact: true })
    .click();
  await expect(page).toHaveURL(/\/admin\/reservas\/\d{6}$/);
  const code = page.url().split("/").at(-1)!;
  const firstRows = await (
    await page.request.get("/api/admin/reservas", { headers })
  ).json();
  const reservation = firstRows.find(
    (row: { code: string }) => row.code === code,
  );
  expect(reservation.propertyId).toBe(stay.slug);
  expect(reservation.customerId).toBeTruthy();
  const second = await browser.newContext({ baseURL });
  try {
    await second.addCookies([
      {
        name: "hospedapp-company",
        value: company.id,
        url: baseURL!,
        httpOnly: true,
        sameSite: "Strict",
      },
    ]);
    const other = await second.newPage();
    await other.goto(`/admin/reservas/${code}`);
    await expect(
      other.getByRole("heading", { name: `Reserva ${code}`, exact: true }),
    ).toBeVisible();
    await expect(
      other.getByRole("textbox", { name: "Notas de la reserva" }),
    ).toHaveValue("Persistencia entre navegadores");
    await other.reload();
    await expect(
      other.getByRole("heading", { name: `Reserva ${code}`, exact: true }),
    ).toBeVisible();
    await other.goto(`/admin/reservas/${code}/resumen`);
    await expect(
      other.getByRole("button", {
        name: "Imprimir / guardar PDF",
        exact: true,
      }),
    ).toBeEnabled();
    const lookup = await second.request.post("/api/reservas/consultar", {
      data: { code },
    });
    expect(lookup.status()).toBe(200);
    const data = await lookup.json();
    expect(data.document.reservation.code).toBe(code);
    const publicSession = await browser.newContext({ baseURL });
    try {
      const guest = await publicSession.newPage();
      await guest.goto(data.link.url);
      await expect(
        guest.getByRole("heading", { name: `Reserva ${code}`, exact: true }),
      ).toBeVisible();
      expect(await guest.evaluate(() => localStorage.length)).toBe(0);
    } finally {
      await publicSession.close();
    }
  } finally {
    await second.close();
  }
});
