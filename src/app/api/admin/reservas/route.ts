import { z } from "zod";
import {
  allReservations,
  mutateReservation,
  ReservationConflict,
} from "@/lib/server/reservations";
import { reservationDraftSchema } from "@/lib/reservations/create";
import {
  httpError,
  HttpError,
  privateHeaders,
  readJson,
  requestCompany,
} from "@/lib/server/http";
const schema = z.object({
  action: z.enum(["create", "update", "notes", "delete"]),
  id: z.string().min(1).max(200),
  input: reservationDraftSchema.optional(),
  notes: z.string().max(4000).optional(),
  expectedUpdatedAt: z.string().datetime().optional(),
});
export async function GET(request: Request) {
  try {
    return Response.json(
      await allReservations((await requestCompany(request)).id),
      { headers: privateHeaders },
    );
  } catch (error) {
    return httpError(error);
  }
}
export async function POST(request: Request) {
  try {
    const company = await requestCompany(request);
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success)
      throw new HttpError(400, "Revisa los datos de la reserva.");
    const { action, id, input, notes, expectedUpdatedAt } = parsed.data;
    if (
      (["create", "update"].includes(action) && !input) ||
      (action === "notes" && notes === undefined)
    )
      throw new HttpError(400, "Faltan datos de la reserva.");
    if (action === "create" && !z.uuid().safeParse(id).success)
      throw new HttpError(400, "Identificador de envío inválido.");
    try {
      return Response.json(
        await mutateReservation(
          company.id,
          action,
          id,
          input,
          notes,
          expectedUpdatedAt,
        ),
        { headers: privateHeaders },
      );
    } catch (error) {
      if (error instanceof ReservationConflict)
        throw new HttpError(409, error.message);
      if ((error as { code?: string }).code === "23P01")
        throw new HttpError(
          409,
          "El alojamiento ya tiene una reserva en esas fechas.",
        );
      // Validation errors are safe domain messages; database errors stay private.
      if (error instanceof Error && !("code" in error))
        throw new HttpError(400, error.message);
      throw error;
    }
  } catch (error) {
    return httpError(error);
  }
}
