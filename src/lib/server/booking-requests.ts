import { hasDatabase } from "./database";
import { listRecords, putRecord } from "./records";
import "server-only";
import { currentCompany } from "./companies";
import { DEFAULT_COMPANY_ID } from "@/lib/companies/types";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { BookingRequest } from "@/lib/requests/types";
const directory = path.join(process.cwd(), ".data", "requests");
export async function saveBookingRequest(
  request: BookingRequest,
  companyId = DEFAULT_COMPANY_ID,
) {
  if (hasDatabase()) {
    await putRecord(
      "requests",
      companyId,
      request.id,
      { ...request, companyId },
      true,
    );
    return;
  }
  await mkdir(directory, { recursive: true, mode: 0o700 });
  try {
    await writeFile(
      path.join(directory, request.id + ".json"),
      JSON.stringify({ ...request, companyId }),
      { flag: "wx", mode: 0o600 },
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    // The same submission can safely be retried after a connection failure.
  }
}
export async function listBookingRequests(): Promise<BookingRequest[]> {
  if (hasDatabase())
    return (
      await listRecords<BookingRequest>("requests", (await currentCompany()).id)
    ).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  try {
    const files = await readdir(directory);
    const rows = await Promise.all(
      files
        .filter((f) => f.endsWith(".json"))
        .map(
          async (f) =>
            JSON.parse(
              await readFile(path.join(directory, f), "utf8"),
            ) as BookingRequest,
        ),
    );
    const company = await currentCompany();
    return rows
      .filter(
        (row: BookingRequest & { companyId?: string }) =>
          (row.companyId || DEFAULT_COMPANY_ID) === company.id,
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}
