import {
  Database,
  ShieldCheck,
  MessageSquare,
  Building2,
  ArrowUpRight,
  Clock3,
} from "lucide-react";
import { Panel } from "@/components/ui/panel";
import { property } from "@/lib/reservations/config";
export const metadata = { title: "Configuración" };
export default function SettingsPage() {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Configuración</h1>
        </div>
        <span className="demo-chip">Solo lectura</span>
      </div>
      <div className="settings-grid">
        <Panel className="settings-property">
          <div className="settings-icon">
            <Building2 />
          </div>
          <h2>{property.name}</h2>
          <p>{property.location}</p>
          <dl className="settings-facts">
            <div>
              <dt>Zona horaria</dt>
              <dd>{property.timezone}</dd>
            </div>
            <div>
              <dt>Entrada</dt>
              <dd>Desde las {property.checkInTime}</dd>
            </div>
            <div>
              <dt>Salida</dt>
              <dd>Hasta las {property.checkOutTime}</dd>
            </div>
            <div>
              <dt>Entorno</dt>
              <dd>Alojamiento</dd>
            </div>
          </dl>
        </Panel>
        <div className="settings-sections">
          {[
            {
              icon: Database,
              title: "Fuente de reservas",
              status: "Pendiente",
              body: "El sistema del alojamiento y su integración están pendientes de configurar.",
            },
            {
              icon: ShieldCheck,
              title: "Verificación del huésped",
              status: "Pendiente",
              body: "La regla de verificación del huésped y el acceso administrativo están pendientes de configurar.",
            },
            {
              icon: MessageSquare,
              title: "Canal de respaldo",
              status: "Pendiente",
              body: "Aún no hay teléfono, WhatsApp o correo de atención configurados. El portal no promete contacto ni devolución de llamada.",
            },
          ].map(({ icon: Icon, title, status, body }) => (
            <Panel className="settings-section" key={title}>
              <div className="settings-section-title">
                <Icon size={19} />
                <h2>{title}</h2>
                <span
                  className={
                    status === "Pendiente"
                      ? "status-badge status-pending"
                      : "demo-chip"
                  }
                >
                  {status === "Pendiente" && <Clock3 size={12} />}
                  {status}
                </span>
              </div>
              <p>{body}</p>
            </Panel>
          ))}
        </div>
      </div>
      <div className="info-note settings-note">
        <ArrowUpRight size={17} />
        <span>
          La telefonía, los pagos y la cancelación de reservas están fuera de
          esta primera versión.
        </span>
      </div>
    </>
  );
}
