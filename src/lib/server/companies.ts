import { hasDatabase } from "./database";
import { listRecords, putRecord } from "./records";
import "server-only";
import { cookies } from "next/headers";
import { mkdir, readdir, readFile, writeFile, rename } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import {
  companySchema,
  defaultCompany,
  type Company,
} from "@/lib/companies/types";
const directory = path.join(process.cwd(), ".data", "companies");
export const companyCookie = "hospedapp-company";
export async function listCompanies(): Promise<Company[]> {
  const all = new Map([[defaultCompany.id, defaultCompany]]);
  if (hasDatabase()) {
    for (const company of await listRecords<Company>("companies", "global"))
      all.set(company.id, company);
    return [...all.values()];
  }
  try {
    for (const file of await readdir(directory)) {
      if (!file.endsWith(".json")) continue;
      const value = JSON.parse(
        await readFile(path.join(directory, file), "utf8"),
      );
      if (typeof value.id === "string" && /^[a-z0-9-]+$/.test(value.id))
        all.set(value.id, { ...companySchema.parse(value), id: value.id });
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  return [...all.values()];
}
export async function currentCompany() {
  const selected = (await cookies()).get(companyCookie)?.value;
  const companies = await listCompanies();
  return (
    companies.find((company) => company.id === selected) ||
    companies.find((company) => company.id === defaultCompany.id)!
  );
}
export async function saveCompany(input: unknown, id = randomUUID() as string) {
  const company = { ...companySchema.parse(input), id };
  if (!/^[a-z0-9-]{1,200}$/.test(id)) throw new Error("Identificador inválido");
  if (hasDatabase()) {
    await putRecord("companies", "global", id, company);
    return company;
  }
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const temporary = path.join(directory, `${id}.${randomUUID()}.tmp`);
  await writeFile(temporary, JSON.stringify(company), { mode: 0o600 });
  await rename(temporary, path.join(directory, `${id}.json`));
  return company;
}
