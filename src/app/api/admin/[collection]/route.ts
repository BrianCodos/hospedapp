import { z } from "zod";
import { bookingDraftSchema } from "@/lib/reservations/booking-draft-schema";
import { chatSchema } from "@/lib/chat/schema";
import { listRecords, putRecord, deleteRecord } from "@/lib/server/records";
import {
  httpError,
  HttpError,
  privateHeaders,
  readJson,
  requestCompany,
} from "@/lib/server/http";
import { withCompanyTransaction } from "@/lib/server/database";
const schemas = { borradores: bookingDraftSchema, chats: chatSchema };
async function collectionFrom(params: Promise<{ collection: string }>) {
  const { collection } = await params;
  if (collection !== "borradores" && collection !== "chats")
    throw new HttpError(404, "Recurso no encontrado.");
  return collection;
}
export async function GET(
  request: Request,
  { params }: { params: Promise<{ collection: string }> },
) {
  try {
    const company = await requestCompany(request);
    return Response.json(
      await listRecords(await collectionFrom(params), company.id),
      { headers: privateHeaders },
    );
  } catch (error) {
    return httpError(error);
  }
}
export async function POST(
  request: Request,
  { params }: { params: Promise<{ collection: string }> },
) {
  try {
    const company = await requestCompany(request);
    const collection = await collectionFrom(params);
    const body = z
      .object({
        action: z.enum(["save", "delete"]),
        id: z.uuid().optional(),
        value: z.unknown().optional(),
      })
      .safeParse(await readJson(request, 256000));
    if (!body.success) throw new HttpError(400, "Solicitud inválida.");
    return await withCompanyTransaction(company.id, async () => {
      if (body.data.action === "delete") {
        if (!body.data.id) throw new HttpError(400, "Falta el identificador.");
        await deleteRecord(collection, company.id, body.data.id);
        return Response.json({ id: body.data.id }, { headers: privateHeaders });
      }
      const parsed = schemas[collection].safeParse(body.data.value);
      if (!parsed.success)
        throw new HttpError(
          400,
          "Revisa los datos y su longitud antes de guardar.",
        );
      await putRecord(collection, company.id, parsed.data.id, parsed.data);
      return Response.json(parsed.data, { headers: privateHeaders });
    });
  } catch (error) {
    return httpError(error);
  }
}
