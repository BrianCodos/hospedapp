import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import {
  mkdir,
  readFile,
  writeFile,
  rename,
  link,
  unlink,
} from "node:fs/promises";
import path from "node:path";
import {
  documentDataSchema,
  type DocumentData,
} from "@/lib/reservations/document-data";
const directory = path.join(process.cwd(), ".data", "reservation-documents");
function documentKey(source: string, id: string, companyId: string) {
  return createHash("sha256")
    .update(
      `${companyId === "viaja-mania" ? "" : `${companyId}:`}${source}:${id}`,
    )
    .digest("hex");
}
export async function saveReservationDocument(
  input: DocumentData,
  store = directory,
  companyId = "viaja-mania",
) {
  const data = documentDataSchema.parse(input);
  await mkdir(store, { recursive: true, mode: 0o700 });
  const key = documentKey(
    data.reservation.source,
    data.reservation.id,
    companyId,
  );
  try {
    await readFile(path.join(store, `${key}.revoked`));
    throw new Error("Esta reserva fue borrada.");
  } catch (cause) {
    if ((cause as NodeJS.ErrnoException).code !== "ENOENT") throw cause;
  }
  const index = path.join(store, `${key}.key`);
  let token = randomBytes(24).toString("hex");
  const candidate = path.join(store, `${key}.${randomUUID()}.key.tmp`);
  await writeFile(candidate, token, { mode: 0o600 });
  try {
    try {
      await link(candidate, index);
    } catch (cause) {
      if ((cause as NodeJS.ErrnoException).code !== "EEXIST") throw cause;
      token = await readFile(index, "utf8");
    }
  } finally {
    await unlink(candidate);
  }
  if (!/^[a-f0-9]{48}$/.test(token)) throw new Error("Enlace no disponible");
  const temporary = path.join(store, `${token}.${randomUUID()}.tmp`);
  await writeFile(temporary, JSON.stringify(data), { mode: 0o600 });
  await rename(temporary, path.join(store, `${token}.json`));
  return token;
}
export async function revokeReservationDocument(
  source: string,
  id: string,
  store = directory,
  companyId = "viaja-mania",
) {
  const key = documentKey(source, id, companyId);
  await mkdir(store, { recursive: true, mode: 0o700 });
  await writeFile(
    path.join(store, `${key}.revoked`),
    new Date().toISOString(),
    { mode: 0o600 },
  );
  try {
    const token = await readFile(path.join(store, `${key}.key`), "utf8");
    if (!/^[a-f0-9]{48}$/.test(token)) throw new Error("Enlace no disponible");
    await writeFile(path.join(store, `${token}.revoked`), "revoked", {
      mode: 0o600,
    });
  } catch (cause) {
    if ((cause as NodeJS.ErrnoException).code !== "ENOENT") throw cause;
  }
}
export async function readReservationDocument(
  token: string,
  store = directory,
) {
  if (!/^[a-f0-9]{48}$/.test(token)) return null;
  try {
    await readFile(path.join(store, `${token}.revoked`));
    return null;
  } catch (cause) {
    if ((cause as NodeJS.ErrnoException).code !== "ENOENT") throw cause;
  }
  try {
    return documentDataSchema.parse(
      JSON.parse(await readFile(path.join(store, `${token}.json`), "utf8")),
    );
  } catch (cause) {
    if ((cause as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw cause;
  }
}
