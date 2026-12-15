import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "@/components/layout/brand";
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-main">
        <div>
          <Brand href="/" />
          <p>
            Buenos lugares.
            <br />
            Una estancia más sencilla.
          </p>
        </div>
        <nav aria-label="Explorar">
          <h2>Explora</h2>
          <Link href="/nosotros">Nosotros</Link>
          <Link href="/alojamientos">Alojamientos</Link>
          <Link href="/#destinos">Destinos</Link>
          <Link href="/#tu-estancia">Cómo consultar tu estancia</Link>
        </nav>
        <nav aria-label="Tu reserva">
          <h2>Tu estancia</h2>
          <Link href="/mi-reserva">
            Consultar mi reserva
            <ArrowUpRight size={13} />
          </Link>
          <Link href="/admin">
            Administración
            <ArrowUpRight size={13} />
          </Link>
          <Link href="/administrar-mi-inmueble">Administrar mi inmueble</Link>
        </nav>
        <nav aria-label="Legal">
          <h2>Legal</h2>
          <Link href="/legal/privacidad">Tratamiento de datos</Link>
          <Link href="/legal/terminos">Términos de uso</Link>
          <Link href="/legal/cookies">Cookies</Link>
          <Link href="/pqrs">PQRS y atención</Link>
        </nav>
      </div>
      <div className="site-footer-bottom">
        <span>© {new Date().getFullYear()} Hospedapp</span>
        <span>Buenos lugares para quedarte.</span>
        <a href="https://unsplash.com" target="_blank" rel="noreferrer">
          Fotografía de referencia: Unsplash
        </a>
      </div>
    </footer>
  );
}
