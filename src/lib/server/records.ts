import "server-only";
import { createHash, randomUUID } from "node:crypto";
import {
  mkdir,
  readFile,
  readdir,
  rename,
  writeFile,
  unlink,
} from "node:fs/promises";
import path from "node:path";
import { database, hasDatabase } from "./database";

function directory(collection: string, company: string) {
  return path.join(
    process.cwd(),
    ".data",
    "records",
    createHash("sha256").update(`${collection}:${company}`).digest("hex"),
  );
}
function filename(id: string) {
  return createHash("sha256").update(id).digest("hex") + ".json";
}
export async function listRecords<T>(
  collection: string,
  company: string,
): Promise<T[]> {
  if (hasDatabase())
    return (
      await database().query(
        "SELECT data FROM app_records WHERE collection=$1 AND company_id=$2 ORDER BY id",
        [collection, company],
      )
    ).rows.map((row) => row.data);
  const dir = directory(collection, company);
  try {
    return await Promise.all(
      (await readdir(dir))
        .filter((file) => file.endsWith(".json"))
        .map(
          async (file) =>
            JSON.parse(await readFile(path.join(dir, file), "utf8")) as T,
        ),
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
export async function putRecord(
  collection: string,
  company: string,
  id: string,
  data: unknown,
  insertOnly = false,
) {
  if (hasDatabase()) {
    await database().query(
      `INSERT INTO app_records(collection, company_id, id, data) VALUES($1,$2,$3,$4) ON CONFLICT(collection,company_id,id) ${insertOnly ? "DO NOTHING" : "DO UPDATE SET data=EXCLUDED.data, updated_at=now()"}`,
      [collection, company, id, JSON.stringify(data)],
    );
    return;
  }
  const dir = directory(collection, company);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const target = path.join(dir, filename(id));
  if (insertOnly) {
    try {
      await writeFile(target, JSON.stringify(data), {
        flag: "wx",
        mode: 0o600,
      });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
    return;
  }
  const temp = path.join(dir, randomUUID() + ".tmp");
  await writeFile(temp, JSON.stringify(data), { mode: 0o600 });
  await rename(temp, target);
}
export async function deleteRecord(
  collection: string,
  company: string,
  id: string,
) {
  if (hasDatabase()) {
    await database().query(
      "DELETE FROM app_records WHERE collection=$1 AND company_id=$2 AND id=$3",
      [collection, company, id],
    );
    return;
  }
  await unlink(path.join(directory(collection, company), filename(id))).catch(
    (error) => {
      if (error.code !== "ENOENT") throw error;
    },
  );
}

export async function listPublicCatalogRecords<T>(): Promise<T[]> {
  return (
    await database().query(
      "SELECT data FROM app_records WHERE collection='properties'",
    )
  ).rows.map((row) => row.data);
}
