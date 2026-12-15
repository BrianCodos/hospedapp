"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Panel } from "@/components/ui/panel";
import { Button } from "@/components/ui/button";
import type { ContactMessage } from "@/lib/requests/contact";
export function ContactInbox({
  messages,
  kind: selectedKind,
}: {
  messages: ContactMessage[];
  kind?: ContactMessage["kind"];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <>
      {(selectedKind ? [selectedKind] : (["owner", "pqrs"] as const)).map(
        (kind) => {
          const rows = messages.filter((m) => m.kind === kind);
          return (
            <Panel className="booking-requests" key={kind}>
              <div className="panel-heading">
                <h2>
                  {kind === "owner"
                    ? "Solicitudes de propietarios"
                    : "PQRS y datos personales"}{" "}
                  ({rows.length})
                </h2>
                <Button
                  variant="secondary"
                  disabled={pending}
                  onClick={() => startTransition(() => router.refresh())}
                >
                  Actualizar bandeja
                </Button>
              </div>
              {rows.length ? (
                <div className="request-list">
                  {rows.map((m) => (
                    <article key={m.id} className="request-card">
                      <div>
                        <strong>{m.name}</strong>
                        <span className="status-badge status-pending">
                          Pendiente
                        </span>
                      </div>
                      <h3>
                        {kind === "owner"
                          ? `${m.propertyType} · ${m.city}`
                          : m.topic}
                      </h3>
                      <p
                        style={{
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {m.message}
                      </p>
                      <dl>
                        <div>
                          <dt>Teléfono</dt>
                          <dd>{m.phone}</dd>
                        </div>
                        <div>
                          <dt>Correo</dt>
                          <dd>{m.email}</dd>
                        </div>
                        <div>
                          <dt>Recibido</dt>
                          <dd>
                            {new Intl.DateTimeFormat("es-CO", {
                              dateStyle: "medium",
                              timeStyle: "short",
                              timeZone: "America/Bogota",
                            }).format(new Date(m.createdAt))}
                          </dd>
                        </div>
                        <div>
                          <dt>Referencia</dt>
                          <dd>{m.id}</dd>
                        </div>
                      </dl>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="requests-empty">
                  Aún no hay mensajes en esta bandeja.
                </p>
              )}
            </Panel>
          );
        },
      )}
    </>
  );
}
