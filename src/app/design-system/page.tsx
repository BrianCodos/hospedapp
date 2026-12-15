import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Brand } from "@/components/layout/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { ReservationStatusBadge } from "@/components/reservations/status-badge";
import { StayDates } from "@/components/reservations/stay-dates";
import { statuses } from "@/lib/reservations/types";
export const metadata = { title: "Sistema de diseño" };
export default function DesignSystem() {
  return (
    <main className="design-page">
      <div className="design-top">
        <Brand />
        <Button asChild variant="secondary">
          <Link href="/admin">
            Volver al dashboard
            <ArrowUpRight size={15} />
          </Link>
        </Button>
      </div>
      <h1>Un lenguaje para recibir mejor.</h1>

      <section className="design-section">
        <h2>Contenedores y espaciado</h2>
        <p>
          Las páginas públicas comparten un contenedor de 1440 px, con márgenes
          interiores de 28 px en escritorio y 20 px en móvil. Las secciones
          mantienen un ritmo de 64 px, reducido a 40 px en móvil.
        </p>
        <p>
          Container centraliza los bordes de página. Los textos legales usan la
          variante de lectura de 850 px. El dashboard comparte un ancho de 1500
          px dentro de su área de trabajo. Las tarjetas gestionan únicamente su
          espacio interior.
        </p>
        <p>
          Las fotografías usan StayImage con recorte proporcional. La galería
          ampliada conserva la imagen completa.
        </p>
      </section>
      <section className="design-section">
        <h2>Color con significado</h2>
        <div className="token-grid">
          {[
            { name: "Topbar", token: "--surface-topbar", hex: "#E6EEE7" },
            { name: "Acción", token: "--action-accent", hex: "#A24F33" },
            { name: "Marca", token: "--primary", hex: "#195D62" },
            { name: "Fondo", token: "--background", hex: "#F5F7F8" },
            { name: "Texto", token: "--foreground", hex: "#23343C" },
            { name: "Confirmada", token: "--success", hex: "#28734F" },
            { name: "Pendiente", token: "--warning", hex: "#936B20" },
          ].map((t) => (
            <div className="token" key={t.name}>
              <div
                className="token-swatch"
                style={{ background: `var(${t.token})` }}
              />
              <div>
                <strong>{t.name}</strong>
                <small>
                  {t.token}
                  <br />
                  {t.hex}
                </small>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="design-section">
        <h2>Tipografía</h2>
        <Panel className="design-notes">
          <h1>Tu estancia, en orden.</h1>
          <p>Manrope para títulos. DM Sans para lectura, controles y datos.</p>
          <p>
            Escala compartida: 13 px para notas, 14 px para metadatos, 16 px
            para lectura y controles y 18 px para introducciones. Tokens:
            --text-caption, --text-small, --text-body y --text-lead. Se aplica
            al portal y a la administración.
          </p>
        </Panel>
      </section>
      <section className="design-section">
        <h2>Acciones y campos</h2>
        <Panel className="component-demo">
          <Button>Acción principal</Button>
          <Button variant="secondary">Acción secundaria</Button>
          <Button variant="ghost">Acción discreta</Button>
          <Button disabled>No disponible</Button>
          <Input
            aria-label="Código de ejemplo"
            placeholder="Código de reserva"
          />
        </Panel>
      </section>
      <section className="design-section">
        <h2>Estados de una reserva</h2>
        <Panel className="component-demo">
          {statuses.map((s) => (
            <ReservationStatusBadge key={s} status={s} />
          ))}
        </Panel>
      </section>
      <section className="design-section">
        <h2>Fechas de estancia</h2>
        <Panel>
          <StayDates checkIn="2026-12-14" checkOut="2026-12-17" />
        </Panel>
      </section>
      <section className="design-section">
        <h2>Reglas de composición</h2>
        <Panel className="design-notes">
          <p>
            Espaciado basado en 4 px. Radios de 7 px para controles, 10 px para
            paneles y 14 px para el acceso del huésped. Color acompañado de
            texto e icono en todos los estados.
          </p>
          <p>
            Foco visible, etiquetas de formulario y diálogo de detalle con
            control de teclado. Portal y dashboard usan los mismos componentes
            de estado y fechas.
          </p>
          <p>
            Catálogo de desarrollo: <code>npm run storybook</code>.
          </p>
        </Panel>
      </section>
    </main>
  );
}
