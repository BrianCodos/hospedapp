import "server-only";
import { propertyEditorSchema } from "@/lib/catalog/editor-schema";
import { deleteProperty, saveProperty } from "./catalog";
import { currentCompany } from "./companies";
async function changedCompany(request: Request) {
  const expected = request.headers.get("X-Company-Id");
  return expected && expected !== (await currentCompany()).id;
}
export async function handlePropertyWrite(request: Request, slug?: string) {
  if (await changedCompany(request))
    return Response.json(
      { error: "La empresa activa cambió. Recarga la página." },
      { status: 409 },
    );
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host"))
        return Response.json(
          { error: "Origen no permitido." },
          { status: 403 },
        );
    } catch {
      return Response.json({ error: "Origen no permitido." }, { status: 403 });
    }
  }
  if (slug && !/^[a-z0-9-]+$/.test(slug))
    return Response.json(
      { error: "Alojamiento no encontrado." },
      { status: 404 },
    );
  const parsed = propertyEditorSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!parsed.success)
    return Response.json(
      { error: "Revisa los campos, la puntuación de 0 a 5 y las fotografías." },
      { status: 400 },
    );
  try {
    const stay = await saveProperty(parsed.data, slug);
    return stay
      ? Response.json(
          { stay },
          {
            status: slug ? 200 : 201,
            headers: { "Cache-Control": "no-store" },
          },
        )
      : Response.json({ error: "Alojamiento no encontrado." }, { status: 404 });
  } catch {
    return Response.json(
      { error: "No pudimos guardar el alojamiento. Inténtalo de nuevo." },
      { status: 503 },
    );
  }
}

export async function handlePropertyDelete(request: Request, slug: string) {
  if (await changedCompany(request))
    return Response.json(
      { error: "La empresa activa cambió. Recarga la página." },
      { status: 409 },
    );
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host"))
        return Response.json(
          { error: "Origen no permitido." },
          { status: 403 },
        );
    } catch {
      return Response.json({ error: "Origen no permitido." }, { status: 403 });
    }
  }
  if (!/^[a-z0-9-]+$/.test(slug))
    return Response.json(
      { error: "Alojamiento no encontrado." },
      { status: 404 },
    );
  try {
    return (await deleteProperty(slug))
      ? Response.json({ deleted: true })
      : Response.json({ error: "Alojamiento no encontrado." }, { status: 404 });
  } catch {
    return Response.json(
      { error: "No pudimos borrar el alojamiento. Inténtalo de nuevo." },
      { status: 503 },
    );
  }
}
