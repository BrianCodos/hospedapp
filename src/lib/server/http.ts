import "server-only";
import { rejectCrossOrigin } from "./request-origin";
import { currentCompany } from "./companies";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function readJson(
  request: Request,
  max = 128000,
): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > max)
    throw new HttpError(413, "Solicitud demasiado grande.");
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, "Faltan los datos.");
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > max) {
        await reader.cancel();
        throw new HttpError(413, "Solicitud demasiado grande.");
      }
      chunks.push(value);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, "Solicitud inválida.");
  } finally {
    reader.releaseLock();
  }
}
export async function requestCompany(request: Request) {
  const originError = rejectCrossOrigin(request);
  if (originError) throw new HttpError(403, "Origen no permitido.");
  const company = await currentCompany();
  if (request.headers.get("X-Company-Id") !== company.id)
    throw new HttpError(409, "La empresa activa cambió. Recarga la página.");
  return company;
}
export const privateHeaders = { "Cache-Control": "no-store" };
export function httpError(error: unknown) {
  if (error instanceof HttpError)
    return Response.json(
      { error: error.message },
      { status: error.status, headers: privateHeaders },
    );
  return Response.json(
    { error: "No pudimos guardar o consultar los datos. Inténtalo de nuevo." },
    { status: 503, headers: privateHeaders },
  );
}
