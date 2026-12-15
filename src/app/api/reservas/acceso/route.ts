import { readJson } from "@/lib/server/http";
import { readReservationDocument } from "@/lib/server/reservation-documents";
import {
  reservationAccessToken,
  reservationHasExpired,
} from "@/lib/reservations/access";
export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const host = request.headers.get("host") || new URL(request.url).host;
  const suppliedOrigin = request.headers.get("origin");
  let origin = `${new URL(request.url).protocol}//${host}`;
  if (suppliedOrigin) {
    try {
      const parsedOrigin = new URL(suppliedOrigin);
      if (
        parsedOrigin.host !== host ||
        !["http:", "https:"].includes(parsedOrigin.protocol)
      )
        throw new Error();
      origin = parsedOrigin.origin;
    } catch {
      return Response.json(
        { error: "Origen no permitido." },
        { status: 403, headers },
      );
    }
  }
  let input;
  try {
    input = (await readJson(request, 2048)) as { access?: unknown };
  } catch {
    return Response.json(
      { error: "Revisa el enlace o código de acceso." },
      { status: 400, headers },
    );
  }
  const token =
    typeof input?.access === "string"
      ? reservationAccessToken(input.access, origin)
      : null;
  if (!token)
    return Response.json(
      {
        error:
          "Introduce el enlace privado de tu reserva o su código de acceso completo. El código de seis dígitos no es un código de acceso.",
      },
      { status: 400, headers },
    );
  try {
    const data = await readReservationDocument(token);
    if (!data)
      return Response.json(
        {
          error:
            "No encontramos una reserva con ese enlace o código de acceso. Revisa que esté completo.",
        },
        { status: 404, headers },
      );
    if (reservationHasExpired(data.reservation))
      return Response.json(
        { error: "Esta reserva ha vencido: su estancia ya finalizó." },
        { status: 410, headers },
      );
    return Response.json({ url: `/reserva/${token}` }, { headers });
  } catch {
    return Response.json(
      {
        error:
          "No podemos consultar la reserva en este momento. Inténtalo de nuevo.",
      },
      { status: 503, headers },
    );
  }
}
