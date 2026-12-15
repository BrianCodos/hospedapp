import { contactSchema } from "@/lib/requests/contact";
import { saveContactMessage } from "@/lib/server/contact-messages";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host"))
        return Response.json(
          { error: "Origen no permitido." },
          { status: 403 },
        );
    } catch {
      return Response.json({ error: "Origen no válido." }, { status: 403 });
    }
  }
  let body;
  try {
    const raw = await request.text();
    if (raw.length > 16000)
      return Response.json(
        { error: "Mensaje demasiado largo." },
        { status: 413 },
      );
    body = JSON.parse(raw);
  } catch {
    return Response.json(
      { error: "Revisa los datos del formulario." },
      { status: 400 },
    );
  }
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success)
    return Response.json(
      { error: "Completa los campos y la autorización de datos." },
      { status: 400 },
    );
  try {
    await saveContactMessage({
      ...parsed.data,
      status: "pending",
      createdAt: new Date().toISOString(),
      consentVersion: "2026-12-14",
    });
    return Response.json(
      { id: parsed.data.id },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "No pudimos guardar tu mensaje. Inténtalo de nuevo." },
      { status: 503 },
    );
  }
}
