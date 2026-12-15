import { listProperties } from "@/lib/server/catalog";
import { PropertyManager } from "@/features/admin/property-manager";
export const dynamic = "force-dynamic";
export const metadata = { title: "Alojamientos · Administración" };
export default async function PropertiesPage() {
  return <PropertyManager properties={await listProperties(true)} />;
}
