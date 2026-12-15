import "server-only";
import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const directory = path.join(process.cwd(), ".data", "property-images");
export async function savePropertyImage(buffer: Buffer) {
  const image = sharp(buffer, {
    limitInputPixels: 40_000_000,
    failOn: "warning",
  });
  const metadata = await image.metadata();
  if (
    !["jpeg", "png", "webp"].includes(metadata.format || "") ||
    (metadata.pages || 1) > 1
  )
    throw new Error("Formato no admitido");
  const output = await image
    .rotate()
    .resize({
      width: 2400,
      height: 2400,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 85 })
    .toBuffer();
  const id = `${randomUUID()}.webp`;
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await writeFile(path.join(directory, id), output, {
    mode: 0o600,
    flag: "wx",
  });
  return `/api/alojamientos/imagenes/${id}`;
}
export async function readPropertyImage(id: string) {
  if (!/^[a-f0-9-]{36}\.webp$/.test(id)) return null;
  try {
    return await readFile(path.join(directory, id));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
