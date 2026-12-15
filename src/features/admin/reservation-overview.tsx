"use client";
import Link from "next/link";
import { useCompany } from "@/lib/companies/context";
import { companyStorageKey } from "@/lib/companies/types";
import { useState, type ReactNode, type FormEvent } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Building2,
  Users,
  Pencil,
  ClipboardList,
  Wallet,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { ReservationStatusBadge } from "@/components/reservations/status-badge";
import { formatDate, initials, nights } from "@/lib/reservations/format";
import { property } from "@/lib/reservations/config";
import type { Reservation } from "@/lib/reservations/types";
import { blankContact, type Contact } from "@/lib/users/contacts";
import { customerIdFor } from "@/lib/reservations/create";
import { useContacts } from "@/lib/users/use-contacts";
import { ContactEditor } from "./contact-editor";
import { useReservationNotes } from "@/lib/reservations/use-reservation-notes";
import { ReservationTravelers } from "./reservation-travelers";
function Data({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {children || <span className="missing-value">Sin registrar</span>}
      </dd>
    </div>
  );
}
function ReservationNotes({
  code,
  initialNotes = "",
}: {
  code: string;
  initialNotes?: string;
}) {
  const company = useCompany();
  const key = companyStorageKey(
    `hospedapp.reservation-notes.v1.${code}`,
    company.id,
  );
  const saved = useReservationNotes(code, initialNotes);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const notes = String(
      new FormData(event.currentTarget).get("notes") ?? "",
    ).trim();
    try {
      localStorage.setItem(key, notes);
      window.dispatchEvent(new Event("hospedapp:notes"));
      setError("");
      setMessage("Notas guardadas.");
    } catch {
      setMessage("");
      setError("No se pudieron guardar las notas en este navegador.");
    }
  }
  return (
    <Panel className="record-panel">
      <h2>
        <ClipboardList size={20} />
        Notas de la reserva
      </h2>
      <p>Indicaciones para recepción, solicitudes especiales y seguimiento.</p>
      <form onSubmit={submit}>
        <label className="sr-only" htmlFor="reservation-notes">
          Notas de la reserva
        </label>
        <textarea
          key={`${code}-${saved}`}
          id="reservation-notes"
          name="notes"
          className="input"
          rows={4}
          maxLength={4000}
          defaultValue={saved ?? ""}
          placeholder="Añadir una nota para esta estancia…"
          onChange={() => setMessage("")}
        />
        <div className="record-note-actions">
          <span role="status">{message}</span>
          <Button type="submit" variant="secondary">
            Guardar notas
          </Button>
        </div>
        {(error || saved === null) && (
          <p className="form-error" role="alert">
            {error || "No se pudieron cargar las notas guardadas."}
          </p>
        )}
      </form>
    </Panel>
  );
}
export function ReservationOverview({
  reservation: r,
  initialContacts,
}: {
  reservation: Reservation;
  initialContacts: Contact[];
}) {
  const { contacts, save, error } = useContacts(initialContacts);
  const customerId = customerIdFor(r);
  const registeredContact = contacts.find((item) => item.id === customerId);
  const contact = registeredContact ??
    r.guestContact ?? { ...blankContact, id: r.id, name: r.guestName };
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const fullDate = (date: string) =>
    formatDate(date, { day: "numeric", month: "long", year: "numeric" });
  return (
    <>
      <Link href="/admin/reservas" className="back-to-reservations">
        <ArrowLeft size={16} />
        Volver a reservas
      </Link>
      <div className="page-heading">
        <div>
          <h1>Reserva {r.code}</h1>
        </div>
        <div className="reservation-heading-actions">
          <ReservationStatusBadge status={r.status} />
          <Button variant="secondary" asChild>
            <Link href={`/admin/reservas/${r.code}/resumen`}>
              Ver reserva / PDF
            </Link>
          </Button>
        </div>
      </div>
      <div className="reservation-summary-strip">
        <div>
          <CalendarDays size={20} />
          <span>
            Entrada<strong>{formatDate(r.checkIn)}</strong>
          </span>
        </div>
        <div>
          <CalendarDays size={20} />
          <span>
            Salida<strong>{formatDate(r.checkOut)}</strong>
          </span>
        </div>
        <div>
          <Building2 size={20} />
          <span>
            Duración<strong>{nights(r.checkIn, r.checkOut)} noches</strong>
          </span>
        </div>
        <div>
          <Users size={20} />
          <span>
            Ocupación
            <strong>
              {r.guests} {r.guests === 1 ? "huésped" : "huéspedes"}
            </strong>
          </span>
        </div>
      </div>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <p className="save-status" role="status">
        {message}
      </p>
      <div className="reservation-record-grid">
        <div className="record-column">
          <Panel className="record-panel" id="datos-cliente">
            <div className="record-panel-heading">
              <h2>
                <UserRound size={20} />
                Datos del cliente
              </h2>
              {registeredContact && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(true)}
                >
                  <Pencil size={15} />
                  Editar
                </Button>
              )}
            </div>
            <div className="record-client">
              <span className="avatar">{initials(contact.name)}</span>
              <div>
                <h3>{contact.name}</h3>
                <p>
                  {customerId
                    ? "Titular de la reserva"
                    : "Invitado · Sin perfil de usuario"}
                </p>
                {customerId && (
                  <Link
                    className="code-link"
                    href={`/admin/usuarios/${customerId}`}
                  >
                    Ver centro del cliente
                  </Link>
                )}
              </div>
            </div>
            <dl className="record-data">
              <Data label="Correo electrónico">{contact.email}</Data>
              <Data label="Teléfono">{contact.phone}</Data>
              <Data label="WhatsApp">{contact.whatsapp}</Data>
              <Data label="Documento">
                {[contact.documentType, contact.document]
                  .filter(Boolean)
                  .join(" · ")}
              </Data>
              <Data label="Dirección">{contact.address}</Data>
              <Data label="Ciudad y país">
                {[contact.city, contact.country].filter(Boolean).join(", ")}
              </Data>
              <Data label="Contacto de emergencia">
                {contact.emergencyName}
              </Data>
              <Data label="Teléfono de emergencia">
                {contact.emergencyPhone}
              </Data>
              <Data label="Notas del usuario">{contact.notes}</Data>
            </dl>
          </Panel>
          <Panel className="record-panel">
            <h2>
              <CalendarDays size={20} />
              Datos de la reserva
            </h2>
            <dl className="record-data">
              <Data label="Código">{r.code}</Data>
              <Data label="Estado">
                <ReservationStatusBadge status={r.status} />
              </Data>
              <Data label="Fecha de entrada">{fullDate(r.checkIn)}</Data>
              <Data label="Fecha de salida">{fullDate(r.checkOut)}</Data>
              <Data label="Llegada prevista">{r.arrivalTime}</Data>
              <Data label="Horario de salida">
                {r.lodging
                  ? r.lodging.checkOutTime || "Sin registrar"
                  : `Hasta las ${property.checkOutTime}`}
              </Data>
              <Data label="Huéspedes">{r.guests}</Data>
              <Data label="Noches">{nights(r.checkIn, r.checkOut)}</Data>
              <Data label="Canal de reserva">
                {r.source === "admin" ? "Administración" : undefined}
              </Data>
              <Data label="Fecha de creación">
                {r.createdAt
                  ? new Intl.DateTimeFormat("es-CO", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: property.timezone,
                    }).format(new Date(r.createdAt))
                  : undefined}
              </Data>
            </dl>
          </Panel>
          <Panel className="record-panel">
            <h2>
              <Users size={20} />
              Huéspedes
            </h2>
            <ReservationTravelers reservation={r} />
          </Panel>
          <ReservationNotes code={r.code} initialNotes={r.initialNotes} />
        </div>
        <div className="record-column">
          <Panel className="record-panel">
            <h2>
              <Building2 size={20} />
              Alojamiento
            </h2>
            <dl className="record-data record-data-single">
              <Data label="Propiedad">{r.lodging?.name ?? property.name}</Data>
              <Data label="Unidad asignada">{r.unit}</Data>
              <Data label="Ubicación">
                {r.lodging
                  ? `${r.lodging.destination}, ${r.lodging.region}`
                  : property.location}
              </Data>
              <Data label="Horario de entrada">
                {r.lodging
                  ? r.lodging.checkInTime || "Sin registrar"
                  : `Desde las ${property.checkInTime}`}
              </Data>
              <Data label="Zona horaria">
                {r.lodging ? undefined : property.timezone}
              </Data>
            </dl>
          </Panel>
          <Panel className="record-panel">
            <h2>
              <Wallet size={20} />
              Resumen de pagos
            </h2>
            <p>
              Aún no hay información de tarifas o pagos registrada para esta
              reserva.
            </p>
            <dl className="record-data record-data-single">
              <Data label="Total de la reserva" />
              <Data label="Pagos recibidos" />
              <Data label="Saldo pendiente" />
              <Data label="Método de pago" />
            </dl>
          </Panel>
          <Panel className="record-panel">
            <h2>Información del registro</h2>
            <dl className="record-data record-data-single">
              <Data label="Última actualización">
                {new Intl.DateTimeFormat("es-CO", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: property.timezone,
                }).format(new Date(r.updatedAt))}
              </Data>
              <Data label="Fuente">
                {r.source === "admin"
                  ? "Panel de administración"
                  : property.source}
              </Data>
            </dl>
            <p>
              Los datos de estancia y el estado provienen del registro de
              reservas.
            </p>
          </Panel>
        </div>
      </div>
      {editing && (
        <ContactEditor
          contact={contact}
          onClose={() => setEditing(false)}
          onSave={(value) => {
            save(value);
            setMessage("Datos del cliente actualizados.");
          }}
        />
      )}
    </>
  );
}
