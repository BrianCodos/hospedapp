import { hasDatabase } from "./database";
import { listPublicCatalogRecords, putRecord } from "./records";
import "server-only";
import { currentCompany } from "./companies";
import { DEFAULT_COMPANY_ID } from "@/lib/companies/types";
import { mkdir, readdir, readFile, writeFile, rename } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { stays as seeds, type Stay } from "@/lib/catalog/properties";
import { propertyStatus } from "@/lib/catalog/status";
import type { PropertyEditorInput } from "@/lib/catalog/editor-schema";
const directory = path.join(process.cwd(), ".data", "properties");
export async function listProperties(
  includeUnpublished = false,
): Promise<Stay[]> {
  const all = new Map(seeds.map((s) => [s.slug, s]));
  if (hasDatabase()) {
    for (const stay of await listPublicCatalogRecords<Stay>())
      all.set(stay.slug, stay);
  } else
    try {
      const files = await readdir(directory);
      for (const file of files.filter((f) => f.endsWith(".json"))) {
        const stay: Stay = JSON.parse(
          await readFile(path.join(directory, file), "utf8"),
        );
        all.set(stay.slug, stay);
      }
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
  const company = includeUnpublished ? await currentCompany() : null;
  return [...all.values()]
    .filter(
      (s) =>
        !s.deletedAt &&
        (!company || (s.companyId || DEFAULT_COMPANY_ID) === company.id) &&
        (includeUnpublished || propertyStatus(s) === "published"),
    )
    .map((stay) => ({
      ...stay,
      companyId: stay.companyId || DEFAULT_COMPANY_ID,
      host: "Hospedapp",
      status: propertyStatus(stay),
      published: propertyStatus(stay) === "published",
    }));
}
export async function saveProperty(data: PropertyEditorInput, slug?: string) {
  const existing = slug
    ? (await listProperties(true)).find((s) => s.slug === slug)
    : undefined;
  if (slug && !existing) return null;
  const nextSlug =
    slug ||
    `${
      data.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 70) || "alojamiento"
    }-${randomUUID().slice(0, 8)}`;
  const { photos, ...fields } = data;
  const checkInTime = data.checkInTime ?? existing?.checkInTime ?? "15:00";
  const checkOutTime = data.checkOutTime ?? existing?.checkOutTime ?? "11:00";
  const stay: Stay = {
    ...existing,
    ...fields,
    companyId: (await currentCompany()).id,
    status: propertyStatus(data),
    published: propertyStatus(data) === "published",
    currency: "EUR",
    slug: nextSlug,
    image: photos[0],
    gallery: photos.map((src, i) => ({
      src,
      label: i === 0 ? "Vista principal" : `Foto ${i + 1}`,
    })),
    host: "Hospedapp",
    sleeping: [],
    neighborhood: `${data.area}, ${data.destination}, ${data.region}.`,
    checkInTime,
    checkOutTime,
    rules: [
      ...(checkInTime ? [`Entrada desde las ${checkInTime}`] : []),
      ...(checkOutTime ? [`Salida hasta las ${checkOutTime}`] : []),
      ...(existing?.rules || []).filter(
        (rule) => !/^(Entrada desde|Salida hasta)/i.test(rule),
      ),
    ],
  };
  if (hasDatabase()) {
    await putRecord("properties", stay.companyId!, nextSlug, stay);
    return stay;
  }
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const temporary = path.join(directory, `${nextSlug}.${randomUUID()}.tmp`);
  await writeFile(temporary, JSON.stringify(stay), { mode: 0o600 });
  await rename(temporary, path.join(directory, `${nextSlug}.json`));
  return stay;
}

export async function deleteProperty(slug: string) {
  const existing = (await listProperties(true)).find(
    (stay) => stay.slug === slug,
  );
  if (!existing) return false;
  if (hasDatabase()) {
    await putRecord("properties", existing.companyId!, slug, {
      ...existing,
      deletedAt: new Date().toISOString(),
      published: false,
    });
    return true;
  }
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const temporary = path.join(directory, `${slug}.${randomUUID()}.tmp`);
  await writeFile(
    temporary,
    JSON.stringify({
      ...existing,
      deletedAt: new Date().toISOString(),
      published: false,
    }),
    { mode: 0o600 },
  );
  await rename(temporary, path.join(directory, `${slug}.json`));
  return true;
}
