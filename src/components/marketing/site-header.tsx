"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Ticket, Menu, X } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { Button } from "@/components/ui/button";
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return (
    <>
      <div className="site-header-space" aria-hidden="true" />
      <header className="site-header">
        <Brand href="/" />
        <nav className="site-desktop-nav" aria-label="Navegación del sitio">
          <Link
            href="/alojamientos"
            aria-current={
              pathname.startsWith("/alojamientos") ? "page" : undefined
            }
          >
            Alojamientos
          </Link>
          <Link href="/#destinos">Destinos</Link>
          <Link
            href="/blog"
            aria-current={pathname.startsWith("/blog") ? "page" : undefined}
          >
            Blog
          </Link>
          <Link
            href="/nosotros"
            aria-current={pathname === "/nosotros" ? "page" : undefined}
          >
            Nosotros
          </Link>
        </nav>
        <div className="site-header-actions">
          <Button asChild variant="secondary" className="site-owner-link">
            <Link href="/administrar-mi-inmueble">Asesoría</Link>
          </Button>
          <Button asChild variant="secondary" className="site-reservation-link">
            <Link href="/mi-reserva">
              <Ticket size={16} />
              Mi reserva
              <ArrowUpRight size={14} />
            </Link>
          </Button>
          <button
            className="mobile-menu-button"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            aria-controls="site-mobile-menu"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>
      {open && (
        <nav
          id="site-mobile-menu"
          className="site-mobile-nav"
          aria-label="Navegación móvil"
        >
          <Link href="/alojamientos" onClick={() => setOpen(false)}>
            Alojamientos
          </Link>
          <Link href="/#destinos" onClick={() => setOpen(false)}>
            Destinos
          </Link>
          <Link href="/blog" onClick={() => setOpen(false)}>
            Blog
          </Link>
          <Link href="/nosotros" onClick={() => setOpen(false)}>
            Nosotros
          </Link>
          <Link href="/administrar-mi-inmueble" onClick={() => setOpen(false)}>
            Asesoría
          </Link>
          <Link href="/mi-reserva" onClick={() => setOpen(false)}>
            Consultar mi reserva
          </Link>
        </nav>
      )}
    </>
  );
}
