import {
  MAX_IMAGE_BYTES,
  savePropertyImage,
} from "@/lib/server/property-images";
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
      return Response.json({ error: "Origen no permitido." }, { status: 403 });
    }
  }
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(
      request.headers.get("content-type") || "",
    )
  )
    return Response.json(
      { error: "Elige una imagen JPG, PNG o WebP." },
      { status: 415 },
    );
  if (Number(request.headers.get("content-length")) > MAX_IMAGE_BYTES)
    return Response.json(
      { error: "Cada imagen debe pesar como máximo 8 MB." },
      { status: 413 },
    );
  const reader = request.body?.getReader();
  if (!reader)
    return Response.json({ error: "No recibimos la imagen." }, { status: 400 });
  try {
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_IMAGE_BYTES) {
        await reader.cancel();
        return Response.json(
          { error: "Cada imagen debe pesar como máximo 8 MB." },
          { status: 413 },
        );
      }
      chunks.push(value);
    }
    const url = await savePropertyImage(Buffer.concat(chunks));
    return Response.json(
      { url },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      {
        error:
          "No pudimos procesar la imagen. Revisa que sea un archivo JPG, PNG o WebP válido.",
      },
      { status: 400 },
    );
  }
}
