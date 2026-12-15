"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  CalendarPlus,
  Pencil,
  UserRound,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { EmptyState } from "@/components/ui/empty-state";
import { ReservationTable } from "@/components/reservations/reservation-table";
import { initials, nights } from "@/lib/reservations/format";
import { reservationContacts } from "@/lib/users/contacts";
import { useContacts } from "@/lib/users/use-contacts";
import { useReservations } from "@/lib/reservations/use-reservations";
import { customerReservations } from "@/lib/reservations/create";
import type { Reservation } from "@/lib/reservations/types";
import { ContactEditor } from "./contact-editor";
export function CustomerCenter({
  id,
  initialReservations,
}: {
  id: string;
  initialReservations: Reservation[];
}) {
  const directory = useContacts(reservationContacts(initialReservations));
  const bookings = useReservations(initialReservations);
  const contact = directory.contacts.find((c) => c.id === id);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  if (!directory.ready || !bookings.ready)
    return <p role="status">Cargando cliente…</p>;
  if (directory.error || bookings.error)
    return (
      <p role="alert" className="form-error">
        {directory.error || bookings.error}
      </p>
    );
  if (!contact)
    return (
      <EmptyState
        title="No encontramos este usuario"
        description="Vuelve al directorio para consultar otro cliente."
        action={
          <Button asChild>
            <Link href="/admin/usuarios">Volver a usuarios</Link>
          </Button>
        }
      />
    );
  const reservations = customerReservations(bookings.reservations, id);
  const completed = reservations.filter((r) => r.status === "completed");
  const fields: [string, string][] = [
    ["Nombre completo", contact.name],
    ["Correo electrónico", contact.email],
    ["Teléfono", contact.phone],
    ["WhatsApp", contact.whatsapp],
    ["Tipo de documento", contact.documentType],
    ["Número de documento", contact.document],
    ["Dirección", contact.address],
    ["Ciudad", contact.city],
    ["País", contact.country],
    ["Contacto de emergencia", contact.emergencyName],
    ["Teléfono de emergencia", contact.emergencyPhone],
    ["Notas del usuario", contact.notes],
  ];
  return (
    <>
      <Link href="/admin/usuarios" className="back-to-reservations">
        <ArrowLeft size={16} />
        Volver a usuarios
      </Link>
      <div className="page-heading customer-center-heading">
        <div className="record-client">
          <span className="avatar">{initials(contact.name)}</span>
          <div>
            <h1>{contact.name}</h1>
          </div>
        </div>
        <Button asChild>
          <Link
            href={`/admin/reservas/nueva?cliente=${encodeURIComponent(id)}`}
          >
            <CalendarPlus size={18} />
            Crear reserva
          </Link>
        </Button>
      </div>
      <div className="customer-metrics">
        <Panel>
          <span>Reservas registradas</span>
          <strong>{reservations.length}</strong>
        </Panel>
        <Panel>
          <span>Estancias finalizadas</span>
          <strong>{completed.length}</strong>
        </Panel>
        <Panel>
          <span>Noches disfrutadas</span>
          <strong>
            {completed.reduce(
              (total, r) => total + nights(r.checkIn, r.checkOut),
              0,
            )}
          </strong>
        </Panel>
      </div>
      <p className="save-status" role="status">
        {message}
      </p>
      <Panel className="record-panel customer-profile">
        <div className="record-panel-heading">
          <h2>
            <UserRound size={20} />
            Información del cliente
          </h2>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setEditing(true)}
          >
            <Pencil size={15} />
            Editar datos
          </Button>
        </div>
        <dl className="record-data">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {value || <span className="missing-value">Sin registrar</span>}
              </dd>
            </div>
          ))}
        </dl>
      </Panel>
      <Panel>
        <div className="panel-heading">
          <div>
            <h2>
              <CalendarDays size={18} className="inline-icon" />
              Historial de reservas
            </h2>
          </div>
        </div>
        {reservations.length ? (
          <ReservationTable reservations={reservations} />
        ) : (
          <EmptyState
            title="Todavía no tiene reservas"
            description="Crea la primera estancia de este cliente desde su perfil."
            action={
              <Button asChild>
                <Link
                  href={`/admin/reservas/nueva?cliente=${encodeURIComponent(id)}`}
                >
                  Crear su primera reserva
                </Link>
              </Button>
            }
          />
        )}
        <div className="panel-foot">
          <span>{reservations.length} reservas</span>
          <span>Historial del cliente</span>
        </div>
      </Panel>
      {editing && (
        <ContactEditor
          contact={contact}
          onClose={() => setEditing(false)}
          onSave={async (value) => {
            await directory.save(value);
            setMessage("Datos del cliente actualizados.");
          }}
        />
      )}
    </>
  );
}
