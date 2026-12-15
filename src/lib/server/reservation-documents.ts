import { database, hasDatabase } from "./database";
import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import {
  mkdir,
  readdir,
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
  const key = documentKey(
    data.reservation.source,
    data.reservation.id,
    companyId,
  );
  if (store === directory && hasDatabase()) {
    const result = await database().query(
      `INSERT INTO reservation_documents(company_id,document_key,token,code,data)
      VALUES($1,$2,$3,$4,$5) ON CONFLICT(company_id,document_key) DO UPDATE SET
      data=EXCLUDED.data, code=EXCLUDED.code, updated_at=now()
      WHERE NOT reservation_documents.revoked RETURNING token`,
      [
        companyId,
        key,
        randomBytes(24).toString("hex"),
        data.reservation.code,
        JSON.stringify(data),
      ],
    );
    if (!result.rows[0]) throw new Error("Esta reserva fue borrada.");
    return result.rows[0].token as string;
  }
  await mkdir(store, { recursive: true, mode: 0o700 });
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
  if (store === directory && hasDatabase()) {
    await database().query(
      `INSERT INTO reservation_documents(company_id,document_key,token,code,data,revoked)
      VALUES($1,$2,$3,'','{}',true) ON CONFLICT(company_id,document_key) DO UPDATE SET revoked=true`,
      [companyId, key, randomBytes(24).toString("hex")],
    );
    return;
  }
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
  if (store === directory && hasDatabase()) {
    const row = (
      await database().query(
        "SELECT data FROM reservation_documents WHERE token=$1 AND NOT revoked",
        [token],
      )
    ).rows[0];
    return row ? documentDataSchema.parse(row.data) : null;
  }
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

/** Resolve only documents owned by the selected company, including revoked records. */
export async function findReservationDocumentByCode(
  code: string,
  companyId: string,
  store = directory,
) {
  if (store === directory && hasDatabase()) {
    const row = (
      await database().query(
        "SELECT data,revoked FROM reservation_documents WHERE company_id=$1 AND code=$2 ORDER BY updated_at DESC LIMIT 1",
        [companyId, code],
      )
    ).rows[0];
    return row
      ? row.revoked
        ? null
        : documentDataSchema.parse(row.data)
      : undefined;
  }
  let files: string[];
  try {
    files = await readdir(store);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
  const matches: { token: string; data: DocumentData }[] = [];
  for (const file of files) {
    if (!/^[a-f0-9]{48}\.json$/.test(file)) continue;
    const parsed = documentDataSchema.safeParse(
      JSON.parse(await readFile(path.join(store, file), "utf8")),
    );
    if (
      !parsed.success ||
      parsed.data.reservation.code !== code ||
      parsed.data.reservation.id.startsWith("public-preview")
    )
      continue;
    const r = parsed.data.reservation;
    const key = documentKey(r.source, r.id, companyId);
    try {
      const token = await readFile(path.join(store, `${key}.key`), "utf8");
      if (file === `${token}.json`) matches.push({ token, data: parsed.data });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
  matches.sort((a, b) =>
    b.data.reservation.updatedAt.localeCompare(a.data.reservation.updatedAt),
  );
  const match = matches[0];
  if (!match) return undefined;
  return await readReservationDocument(match.token, store);
}

export async function isReservationRevoked(
  source: string,
  id: string,
  companyId: string,
  store = directory,
) {
  if (store === directory && hasDatabase())
    return Boolean(
      (
        await database().query(
          "SELECT 1 FROM reservation_documents WHERE company_id=$1 AND document_key=$2 AND revoked",
          [companyId, documentKey(source, id, companyId)],
        )
      ).rowCount,
    );
  try {
    await readFile(
      path.join(store, `${documentKey(source, id, companyId)}.revoked`),
    );
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}
