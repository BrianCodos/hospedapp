import { listCompanies } from "@/lib/server/companies";
import { CompanyProfile } from "@/features/admin/company-profile";
export const metadata = { title: "Perfil de empresa" };
export default async function CompanyPage() {
  return <CompanyProfile companies={await listCompanies()} />;
}
