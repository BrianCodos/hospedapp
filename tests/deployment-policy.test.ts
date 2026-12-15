import { expect, it } from "vitest";
import { requiresAdminBlock } from "@/lib/server/deployment-policy";
it("solo permite el bypass explícito de pruebas; producción permanece cerrada", () => {
  expect(
    requiresAdminBlock({
      APP_ENV: "staging",
      ALLOW_UNAUTHENTICATED_ADMIN: "true",
    }),
  ).toBe(false);
  expect(requiresAdminBlock({ APP_ENV: "staging" })).toBe(true);
  expect(
    requiresAdminBlock({
      APP_ENV: "production",
      ALLOW_UNAUTHENTICATED_ADMIN: "true",
    }),
  ).toBe(true);
  expect(requiresAdminBlock({ RENDER: "true" })).toBe(true);
  expect(requiresAdminBlock({})).toBe(false);
});
