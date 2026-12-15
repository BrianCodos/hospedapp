import { afterEach, describe, expect, it, vi } from "vitest";
import { rejectCrossOrigin } from "@/lib/server/request-origin";
import { POST } from "@/app/api/solicitudes/route";

afterEach(() => vi.unstubAllEnvs());

function request(origin?: string, headers: Record<string, string> = {}) {
  return new Request("https://reservas.example.test/api/solicitudes", {
    method: "POST",
    headers: { ...(origin === undefined ? {} : { origin }), ...headers },
    body: "{}",
  });
}

describe("Límite de origen HTTP", () => {
  it("admite los alias locales de Next únicamente en el mismo puerto y protocolo", () => {
    vi.stubEnv("PUBLIC_SITE_URL", "");
    vi.stubEnv("RENDER_EXTERNAL_URL", "");
    expect(
      rejectCrossOrigin(
        new Request("http://localhost:3100/api", {
          headers: { origin: "http://127.0.0.1:3100" },
        }),
      ),
    ).toBeNull();
    expect(
      rejectCrossOrigin(
        new Request("http://localhost:3100/api", {
          headers: { origin: "http://127.0.0.1:4000" },
        }),
      )?.status,
    ).toBe(403);
  });
  it("admite el mismo origen y clientes sin Origin", () => {
    vi.stubEnv("PUBLIC_SITE_URL", "");
    expect(
      rejectCrossOrigin(request("https://reservas.example.test")),
    ).toBeNull();
    expect(rejectCrossOrigin(request())).toBeNull();
  });

  it.each([
    "null",
    "not a URL",
    "http://reservas.example.test",
    "https://reservas.example.test:444",
    "https://evil.example.test",
    "https://user:password@reservas.example.test",
    "https://reservas.example.test/path",
    "https://reservas.example.test?query=1",
  ])("rechaza un origen no válido: %s", (origin) => {
    vi.stubEnv("PUBLIC_SITE_URL", "");
    expect(rejectCrossOrigin(request(origin))?.status).toBe(403);
  });

  it("rechaza fetch cross-site incluso sin Origin", () => {
    expect(
      rejectCrossOrigin(request(undefined, { "sec-fetch-site": "cross-site" }))
        ?.status,
    ).toBe(403);
  });

  it("usa el dominio configurado detrás de un proxy y no confía en Host", () => {
    vi.stubEnv("PUBLIC_SITE_URL", "https://public.example.test");
    expect(
      rejectCrossOrigin(request("https://public.example.test")),
    ).toBeNull();
    expect(
      rejectCrossOrigin(
        request("https://evil.example.test", {
          host: "evil.example.test",
          "x-forwarded-host": "evil.example.test",
        }),
      )?.status,
    ).toBe(403);
  });

  it("la API devuelve 403 en lugar de lanzar un error con Origin malformado", async () => {
    const response = await POST(request("not a URL"));
    expect(response.status).toBe(403);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });
});
