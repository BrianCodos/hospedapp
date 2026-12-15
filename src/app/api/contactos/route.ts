import { readJson } from "@/lib/server/http";
import { rejectCrossOrigin } from "@/lib/server/request-origin";
import { contactSchema } from "@/lib/requests/contact";
import { saveContactMessage } from "@/lib/server/contact-messages";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const originError = rejectCrossOrigin(request);
  if (originError) return originError;
  let body;
  try {
    body = await readJson(request, 16000);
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
