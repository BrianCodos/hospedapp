import { test, expect } from "@playwright/test";
import { PNG } from "pngjs";
import jsQR from "jsqr";
test("reserva familiar con foto, dirección y QR abre desde otro navegador", async ({
  page,
  browser,
}, info) => {
  await page.goto("/admin/reservas/071438/resumen");
  await expect(page.locator(".property-switch")).toHaveCount(0);
  await expect(page.locator(".sidebar")).not.toContainText("Casa del Bosque");
  const sheet = page.getByRole("article", {
    name: "Documento de reserva 071438",
  });
  await expect(sheet).toContainText("4 huéspedes · 2 adultos · 2 niños");
  await expect(sheet).toContainText("Sofía Gómez");
  await expect(sheet).toContainText("Mateo Gómez");
  await expect(sheet).toContainText("Niño · 8 años");
  await expect(sheet).toContainText("Niño · 5 años");
  await expect(sheet).toContainText("Vereda Bosque de Papel");
  await expect(sheet).toContainText("Desde las 15:00");
  await expect(sheet).toContainText("Hasta las 11:00");
  const photo = page.getByRole("img", {
    name: "Foto de Casa del Bosque",
    exact: true,
  });
  await expect(photo).toBeVisible();
  await expect
    .poll(() =>
      photo.evaluate(
        (element: HTMLImageElement) =>
          element.complete && element.naturalWidth > 0,
      ),
    )
    .toBe(true);
  const link = page.getByRole("link", {
    name: "Abrir enlace único de la reserva 071438",
  });
  await expect(link).toBeVisible();
  const href = (await link.getAttribute("href"))!;
  expect(href).toMatch(/\/reserva\/[a-f0-9]{48}$/);
  const qr = page.getByRole("img", { name: "Código QR de la reserva 071438" });
  const png = PNG.sync.read(
    Buffer.from((await qr.getAttribute("src"))!.split(",")[1], "base64"),
  );
  expect(
    jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data,
  ).toBe(href);
  await page.reload();
  await expect(link).toHaveAttribute("href", href);
  const isolated = await browser.newContext();
  try {
    const client = await isolated.newPage();
    await client.goto(href);
    await expect(
      client.getByRole("heading", { name: "Reserva 071438", exact: true }),
    ).toBeVisible();
    await expect(
      client.getByText("Sofía Gómez", { exact: true }),
    ).toBeVisible();
    await expect(
      client.getByRole("link", { name: "Gestionar reserva" }),
    ).toHaveCount(0);
    await expect(client.locator(".sidebar")).toHaveCount(0);
    await expect(
      client.getByRole("img", { name: "Código QR de la reserva 071438" }),
    ).toBeVisible();
    await expect
      .poll(() =>
        client
          .getByRole("img", { name: "Foto de Casa del Bosque", exact: true })
          .evaluate(
            (element: HTMLImageElement) =>
              element.complete && element.naturalWidth > 0,
          ),
      )
      .toBe(true);
    await client.emulateMedia({ media: "print" });
    await expect(client.locator(".document-toolbar")).toBeHidden();
    await expect(
      client.getByRole("img", { name: "Foto de Casa del Bosque", exact: true }),
    ).toBeVisible();
    await client.pdf({
      path: info.outputPath("familia.pdf"),
      preferCSSPageSize: true,
      printBackground: true,
    });
  } finally {
    await isolated.close();
  }
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
});
