import { hasDatabase } from "./database";
import { listRecords, putRecord } from "./records";
import "server-only";
import { currentCompany } from "./companies";
import { DEFAULT_COMPANY_ID } from "@/lib/companies/types";
import {
  mkdir,
  readFile,
  readdir,
  writeFile,
  link,
  unlink,
} from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import type { ContactMessage } from "@/lib/requests/contact";
const directory = path.join(process.cwd(), ".data", "contact-messages");
export async function saveContactMessage(message: ContactMessage) {
  if (hasDatabase()) {
    const company = await currentCompany();
    await putRecord(
      "contact-messages",
      company.id,
      message.id,
      { ...message, companyId: company.id },
      true,
    );
    return;
  }
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const temporary = path.join(directory, `${randomUUID()}.tmp`);
  await writeFile(
    temporary,
    JSON.stringify({ ...message, companyId: (await currentCompany()).id }),
    {
      flag: "wx",
      mode: 0o600,
    },
  );
  try {
    // Publish only a complete record; retries cannot overwrite the first submission.
    await link(temporary, path.join(directory, message.id + ".json"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  } finally {
    await unlink(temporary);
  }
}
export async function listContactMessages(): Promise<ContactMessage[]> {
  if (hasDatabase())
    return (
      await listRecords<ContactMessage>(
        "contact-messages",
        (await currentCompany()).id,
      )
    ).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  let files: string[];
  try {
    files = await readdir(directory);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
  const rows = await Promise.all(
    files
      .filter((f) => f.endsWith(".json"))
      .map(async (f) => {
        try {
          return JSON.parse(
            await readFile(path.join(directory, f), "utf8"),
          ) as ContactMessage;
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
          throw error;
        }
      }),
  );
  const company = await currentCompany();
  return rows
    .filter((row): row is ContactMessage => row !== null)
    .filter(
      (row: ContactMessage & { companyId?: string }) =>
        (row.companyId || DEFAULT_COMPANY_ID) === company.id,
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
