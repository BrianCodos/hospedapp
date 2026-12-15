"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import Image from "next/image";
import { CompanyContext } from "@/lib/companies/context";
import type { Company } from "@/lib/companies/types";
import {
  LayoutDashboard,
  CalendarRange,
  Settings2,
  ArrowUpRight,
  Layers3,
  Building2,
  Users,
} from "lucide-react";
import { Brand } from "./brand";
const links = [
  { href: "/admin", label: "Panorama", icon: LayoutDashboard },
  { href: "/admin/alojamientos", label: "Alojamientos", icon: Building2 },
  { href: "/admin/reservas", label: "Reservas", icon: CalendarRange },
  { href: "/admin/usuarios", label: "Usuarios", icon: Users },
  { href: "/admin/configuracion", label: "Configuración", icon: Settings2 },
];
export function AdminShell({
  children,
  company,
  companies,
}: {
  children: ReactNode;
  company: Company;
  companies: Company[];
}) {
  const router = useRouter();
  const [switching, setSwitching] = useState(false);
  const [companyError, setCompanyError] = useState("");
  async function switchCompany(id: string) {
    setSwitching(true);
    setCompanyError("");
    try {
      const response = await fetch("/api/empresas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "switch", id }),
      });
      if (!response.ok) throw new Error("No se pudo cambiar de empresa.");
      router.push("/admin");
      router.refresh();
    } catch {
      setCompanyError("No se pudo cambiar de empresa. Inténtalo de nuevo.");
      setSwitching(false);
    }
  }
  const pathname = usePathname();
  const active = (href: string) =>
    pathname === href || (href !== "/admin" && pathname.startsWith(`${href}/`));
  return (
    <CompanyContext value={company}>
      <div className="admin-shell">
        <a className="skip-link" href="#main-content">
          Saltar al contenido
        </a>
        <aside className="sidebar">
          <Brand href="/admin" />
          <div className="company-switcher">
            <Link
              href="/admin/empresa"
              className="company-profile-link"
              aria-label={`Perfil de empresa ${company.name}`}
            >
              {company.logo ? (
                <Image
                  unoptimized
                  src={company.logo}
                  width={42}
                  height={42}
                  alt={`Logo de ${company.name}`}
                />
              ) : (
                <span className="company-monogram" aria-hidden="true">
                  {company.name
                    .split(/\s+/)
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()}
                </span>
              )}
              <strong>{company.name}</strong>
            </Link>
            <select
              aria-label="Empresa activa"
              value={company.id}
              disabled={switching}
              onChange={(event) => switchCompany(event.target.value)}
            >
              {companies.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            {companyError && <p role="alert">{companyError}</p>}
          </div>
          <nav className="admin-nav" aria-label="Administración">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={active(item.href) ? "nav-item active" : "nav-item"}
                aria-current={active(item.href) ? "page" : undefined}
              >
                <item.icon size={18} />
                {item.label}
                {active(item.href) && <span className="nav-indicator" />}
              </Link>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <Link className="nav-item" href="/design-system">
              <Layers3 size={18} />
              Sistema de diseño
            </Link>
            <Link className="nav-item" href="/mi-reserva">
              Portal del huésped
              <ArrowUpRight size={16} />
            </Link>
            <div className="sidebar-profile">
              <span className="avatar">DE</span>
              <div>
                <strong>Administración</strong>
                <small>Administración local</small>
              </div>
            </div>
          </div>
        </aside>
        <div className="admin-main">
          <header className="admin-topbar">
            <span>
              {company.name} <span className="breadcrumb-separator">/</span>{" "}
              <strong>
                {links.find((l) => active(l.href))?.label || "Administración"}
              </strong>
            </span>
          </header>
          <main id="main-content" className="admin-content">
            {children}
          </main>
          <footer className="admin-footer">
            <span>Hospedapp · Hecho para recibir mejor</span>
            <span>
              {pathname.startsWith("/admin/usuarios")
                ? "Directorio de clientes"
                : "Administración"}
            </span>
          </footer>
        </div>
      </div>
    </CompanyContext>
  );
}
