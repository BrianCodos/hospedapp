import { currentCompany } from "@/lib/server/companies";
import { documentDataSchema } from "@/lib/reservations/document-data";
import {
  saveReservationDocument,
  revokeReservationDocument,
} from "@/lib/server/reservation-documents";
import { reservationQr, reservationUrl } from "@/lib/server/reservation-qr";
export async function DELETE(request: Request) {
  try {
    if (
      new URL(request.headers.get("origin") || "").host !==
      (request.headers.get("host") || new URL(request.url).host)
    )
      return Response.json({ error: "Origen no permitido." }, { status: 403 });
  } catch {
    return Response.json({ error: "Origen no permitido." }, { status: 403 });
  }
  try {
    const company = await currentCompany();
    if (request.headers.get("X-Company-Id") !== company.id)
      return Response.json(
        { error: "La empresa activa cambió. Recarga la página." },
        { status: 409 },
      );
    const { id, source } = await request.json();
    if (
      typeof id !== "string" ||
      !id.length ||
      id.length > 200 ||
      !["admin", "demo"].includes(source)
    )
      return Response.json({ error: "Reserva inválida." }, { status: 400 });
    await revokeReservationDocument(source, id, undefined, company.id);
    return Response.json({ deleted: true });
  } catch {
    return Response.json(
      { error: "No pudimos borrar la reserva." },
      { status: 503 },
    );
  }
}
export async function POST(request: Request) {
  const origin = request.headers.get("origin") || "";
  try {
    if (
      new URL(origin).host !==
      (request.headers.get("host") || new URL(request.url).host)
    )
      throw new Error("Origen no permitido");
  } catch {
    return Response.json({ error: "Origen no permitido." }, { status: 403 });
  }
  const text = await request.text();
  if (text.length > 100000)
    return Response.json(
      { error: "Documento demasiado grande." },
      { status: 413 },
    );
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    return Response.json({ error: "Documento inválido." }, { status: 400 });
  }
  const parsed = documentDataSchema.safeParse(input);
  if (!parsed.success)
    return Response.json(
      { error: "Revisa los datos de la reserva." },
      { status: 400 },
    );
  try {
    const company = await currentCompany();
    const expected = request.headers.get("X-Company-Id");
    if (expected && expected !== company.id)
      return Response.json(
        { error: "La empresa activa cambió. Recarga la página." },
        { status: 409 },
      );
    const token = await saveReservationDocument(
      { ...parsed.data, company: { name: company.name, logo: company.logo } },
      undefined,
      company.id,
    );
    const url = reservationUrl(origin, token);
    return Response.json(
      { url, qr: await reservationQr(url) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      {
        error:
          "No pudimos preparar el enlace de la reserva. Inténtalo de nuevo.",
      },
      { status: 503 },
    );
  }
}
