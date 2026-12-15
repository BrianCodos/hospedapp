import { z } from "zod";
import { reservationRepository } from "@/lib/server/repository";
import { PROPERTY_ID } from "@/lib/reservations/config";
const schema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/),
  verification: z
    .string()
    .trim()
    .regex(/^\d{4}$/),
});
export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success)
    return Response.json(
      { error: "Revisa el código de 6 dígitos y el PIN de 4 dígitos." },
      { status: 400, headers },
    );
  try {
    const reservation = await reservationRepository.verifyAndRead(
      PROPERTY_ID,
      input.data.code,
      input.data.verification,
    );
    if (!reservation)
      return Response.json(
        {
          error:
            "No pudimos validar la reserva con esos datos. Revisa el código y el PIN e inténtalo de nuevo.",
        },
        { status: 404, headers },
      );
    return Response.json({ reservation }, { headers });
  } catch {
    return Response.json(
      {
        error:
          "No podemos consultar las reservas en este momento. Inténtalo más tarde.",
      },
      { status: 503, headers },
    );
  }
}
