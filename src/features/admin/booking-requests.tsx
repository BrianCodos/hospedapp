"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import type { BookingRequest } from "@/lib/requests/types";
import { formatMoney } from "@/lib/catalog/money";
export function BookingRequests({ requests }: { requests: BookingRequest[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Panel className="booking-requests">
      <div className="panel-heading">
        <div>
          <h2>
            Solicitudes de reserva <span>({requests.length})</span>
          </h2>
        </div>
        <Button
          variant="secondary"
          disabled={pending}
          onClick={() => startTransition(() => router.refresh())}
        >
          {pending ? "Actualizando…" : "Actualizar solicitudes"}
        </Button>
      </div>
      {requests.length ? (
        <div className="request-list">
          {requests.map((r) => (
            <article className="request-card" key={r.id}>
              <div>
                <strong>{r.name}</strong>
                <span className="status-badge status-pending">Pendiente</span>
              </div>
              <h3>{r.propertyName}</h3>
              <p>
                {r.checkIn} → {r.checkOut} · {r.guests} huéspedes
              </p>
              <p>
                {r.adults ?? r.guests} adultos · {r.childrenAges?.length ?? 0}{" "}
                niños
                {r.childrenAges?.length
                  ? ` · Edades: ${r.childrenAges.join(", ")}`
                  : ""}
              </p>
              <dl>
                <div>
                  <dt>Teléfono</dt>
                  <dd>{r.phone}</dd>
                </div>
                <div>
                  <dt>Correo</dt>
                  <dd>{r.email}</dd>
                </div>
                <div>
                  <dt>Total estimado</dt>
                  <dd>{formatMoney(r.estimatedTotal)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <p className="requests-empty">
          Las solicitudes enviadas desde los alojamientos aparecerán aquí.
        </p>
      )}
    </Panel>
  );
}
