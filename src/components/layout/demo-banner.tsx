import { FlaskConical } from "lucide-react";
export function DemoBanner() {
  return (
    <div className="demo-banner">
      <FlaskConical size={13} aria-hidden />
      <span>
        Entorno de demostración. Solo reservas; acceso administrativo
        sin autenticación.
      </span>
    </div>
  );
}
