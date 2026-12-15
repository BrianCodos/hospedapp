import { test, expect } from "@playwright/test";
test("guarda, busca y retoma chats recientes sin el encabezado anterior", async ({
  page,
}) => {
  await page.goto("/admin/chat");
  await expect(page.locator(".chat-page-heading")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Chats recientes", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toContainText(
    "Tus conversaciones aparecerán aquí",
  );
  await page.getByRole("button", { name: "Cerrar chats recientes" }).click();
  await page
    .getByRole("textbox", { name: "Mensaje para el asistente" })
    .fill("Organizar llegadas del viernes");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(page.getByRole("log")).toContainText("guía de ejemplo");
  await page
    .getByRole("button", { name: "Chats recientes", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Nueva conversación", exact: true })
    .click();
  await expect(page.getByRole("log")).toHaveCount(0);
  await page
    .getByRole("textbox", { name: "Mensaje para el asistente" })
    .fill("Mensaje de bienvenida");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(page.getByRole("log")).toContainText("borrador de bienvenida");
  await expect(
    page.getByRole("button", { name: "Enviar mensaje" }),
  ).toBeDisabled();
  await page.reload();
  await page
    .getByRole("button", { name: "Chats recientes", exact: true })
    .click();
  await expect(page.locator(".chat-history-list li")).toHaveCount(2);
  await page
    .getByRole("searchbox", { name: "Buscar chats recientes" })
    .fill("viernes");
  await expect(page.locator(".chat-history-list li")).toHaveCount(1);
  await page
    .getByRole("button", { name: /Organizar llegadas del viernes/ })
    .click();
  await expect(page.getByRole("log")).toContainText(
    "Organizar llegadas del viernes",
  );
  await page
    .getByRole("textbox", { name: "Mensaje para el asistente" })
    .fill("Preparar alojamiento");
  await page.getByRole("button", { name: "Enviar mensaje" }).click();
  await expect(page.getByRole("log").locator(".chat-message")).toHaveCount(4);
  await page
    .getByRole("button", { name: "Chats recientes", exact: true })
    .click();
  await page
    .getByRole("searchbox", { name: "Buscar chats recientes" })
    .fill("");
  await expect(page.locator(".chat-history-list li")).toHaveCount(2);
});
