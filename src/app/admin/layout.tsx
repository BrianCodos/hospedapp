import { AdminShell } from "@/components/layout/admin-shell";
import { currentCompany, listCompanies } from "@/lib/server/companies";
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const company = await currentCompany();
  return (
    <AdminShell
      key={company.id}
      company={company}
      companies={await listCompanies()}
    >
      {children}
    </AdminShell>
  );
}
