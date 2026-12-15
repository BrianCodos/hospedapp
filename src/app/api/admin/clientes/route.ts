import { contactSchema } from "@/lib/users/contacts";
import { allContacts, saveContact } from "@/lib/server/reservations";
import {
  httpError,
  HttpError,
  privateHeaders,
  readJson,
  requestCompany,
} from "@/lib/server/http";
export async function GET(request: Request) {
  try {
    return Response.json(
      await allContacts((await requestCompany(request)).id),
      { headers: privateHeaders },
    );
  } catch (error) {
    return httpError(error);
  }
}
export async function POST(request: Request) {
  try {
    const company = await requestCompany(request);
    const parsed = contactSchema.safeParse(await readJson(request, 16000));
    if (!parsed.success || parsed.data.id.length > 200)
      throw new HttpError(400, "Revisa los datos del cliente.");
    try {
      return Response.json(await saveContact(company.id, parsed.data), {
        headers: privateHeaders,
      });
    } catch (error) {
      if (error instanceof Error && !("code" in error))
        throw new HttpError(400, error.message);
      throw error;
    }
  } catch (error) {
    return httpError(error);
  }
}
