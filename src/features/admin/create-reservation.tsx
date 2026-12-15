"use client";
import Link from "next/link";
import { z } from "zod";
import {
  bookingPropertySchema,
  searchBookingProperties,
  type BookingProperty,
} from "@/lib/reservations/booking-property";
import { readTravelers } from "@/lib/reservations/travelers";
import { TravelerForms } from "./traveler-forms";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft, Plus, Search, UserRound, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import {
  statuses,
  statusLabels,
  type Reservation,
  type ReservationStatus,
} from "@/lib/reservations/types";
import { customerIdFor } from "@/lib/reservations/create";
import { nights } from "@/lib/reservations/format";
import {
  blankContact,
  reservationContacts,
  searchContacts,
} from "@/lib/users/contacts";
import { useContacts } from "@/lib/users/use-contacts";
import { useReservations } from "@/lib/reservations/use-reservations";
import {
  useBookingDrafts,
  draftFormFields,
  type BookingDraft,
} from "@/lib/reservations/use-booking-drafts";
import { Save } from "lucide-react";
import { ContactEditor } from "./contact-editor";
export function CreateReservation({
  initialReservations,
  initialCustomerId,
  initialProperties,
  initialReservation,
  editing = false,
  initialDraft,
}: {
  initialReservations: Reservation[];
  initialCustomerId: string;
  initialProperties: BookingProperty[];
  initialReservation?: Reservation;
  editing?: boolean;
  initialDraft?: BookingDraft;
}) {
  const router = useRouter();
  const drafts = useBookingDrafts();
  const form = useRef<HTMLFormElement>(null);
  const draftId = useRef<string | null>(initialDraft?.id || null);
  const [draftMessage, setDraftMessage] = useState("");
  const [savingDraft, setSavingDraft] = useState(false);
  const directory = useContacts(reservationContacts(initialReservations));
  const bookings = useReservations(initialReservations);
  const [mode, setMode] = useState<"customer" | "guest">(
    initialDraft?.mode ??
      (initialReservation && !customerIdFor(initialReservation)
        ? "guest"
        : "customer"),
  );
  const [customerId, setCustomerId] = useState(
    initialDraft?.customerId ??
      (initialReservation
        ? customerIdFor(initialReservation) || ""
        : initialCustomerId),
  );
  const [query, setQuery] = useState("");
  const [properties, setProperties] = useState(initialProperties);
  const [propertyQuery, setPropertyQuery] = useState("");
  const [propertyId, setPropertyId] = useState(
    initialDraft?.propertyId ?? initialReservation?.propertyId ?? "",
  );
  const [choosingProperty, setChoosingProperty] = useState(
    !(initialDraft?.propertyId || initialReservation?.propertyId),
  );
  const [refreshing, setRefreshing] = useState(false);
  const [adults, setAdults] = useState(
    initialDraft?.adults ??
      initialReservation?.adults ??
      initialReservation?.guests ??
      1,
  );
  const [children, setChildren] = useState(
    initialDraft?.children ?? initialReservation?.children ?? 0,
  );
  const [withChildren, setWithChildren] = useState(
    initialDraft?.withChildren ?? !!initialReservation?.children,
  );
  const [holderTravels, setHolderTravels] = useState(
    initialDraft?.holderTravels ?? initialReservation?.holderTravels ?? true,
  );
  const [guest, setGuest] = useState({
    ...(initialReservation?.guestContact ?? { ...blankContact, id: "invited" }),
    ...initialDraft?.guest,
  });
  const [editor, setEditor] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [checkIn, setCheckIn] = useState(
    initialDraft?.checkIn ?? (editing ? initialReservation?.checkIn || "" : ""),
  );
  const [checkOut, setCheckOut] = useState(
    initialDraft?.checkOut ??
      (editing ? initialReservation?.checkOut || "" : ""),
  );
  const submitting = useRef(false);
  const submissionId = useRef<string | null>(null);
  const selected = directory.contacts.find((c) => c.id === customerId);
  const results = searchContacts(directory.contacts, query);
  const selectedProperty = properties.find((p) => p.slug === propertyId);
  const propertyResults = searchBookingProperties(properties, propertyQuery);
  const childCount = withChildren ? children : 0;
  const totalGuests = adults + childCount;
  async function saveDraft() {
    if (!form.current || submitting.current || savingDraft) return;
    setSavingDraft(true);
    setError("");
    try {
      draftId.current ??= crypto.randomUUID();
      await drafts.save({
        id: draftId.current,
        updatedAt: new Date().toISOString(),
        mode,
        customerId,
        customerName: mode === "customer" ? selected?.name || "" : guest.name,
        guest: { name: guest.name, email: guest.email, phone: guest.phone },
        propertyId,
        propertyName: selectedProperty?.name || "",
        adults,
        children,
        withChildren,
        holderTravels,
        checkIn,
        checkOut,
        fields: draftFormFields(new FormData(form.current)),
        reservationCode: initialReservation?.code,
        editing,
      });
      setDraftMessage(
        "Borrador guardado en este navegador. Puedes retomarlo desde Reservas.",
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar el borrador.",
      );
    } finally {
      setSavingDraft(false);
    }
  }
  async function refreshProperties() {
    setRefreshing(true);
    try {
      const response = await fetch("/api/alojamientos", { cache: "no-store" });
      if (!response.ok)
        throw new Error(
          "No se pudo actualizar el catálogo. Inténtalo de nuevo.",
        );
      const latest = z
        .array(bookingPropertySchema)
        .parse(await response.json());
      setProperties(latest);
      return latest;
    } finally {
      setRefreshing(false);
    }
  }
  const duration = nights(checkIn, checkOut);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || savingDraft) return;
    submitting.current = true;
    setPending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    submissionId.current ??= draftId.current ?? crypto.randomUUID();
    try {
      if (!propertyId) throw new Error("Selecciona un alojamiento.");
      await refreshProperties();
      const reservation = await (editing ? bookings.update : bookings.create)(
        editing && initialReservation
          ? initialReservation.id
          : submissionId.current,
        {
          unit: selectedProperty?.name ?? "",
          propertyId,
          adults,
          children: childCount,
          holderTravels,
          travelers: readTravelers(data, adults, childCount),
          checkIn,
          checkOut,
          guests: totalGuests,
          arrivalTime: String(data.get("arrivalTime")),
          status: String(data.get("status")) as ReservationStatus,
          customerId: mode === "customer" ? customerId || null : null,
          guestContact:
            mode === "guest"
              ? {
                  ...guest,
                  id: `invited-${submissionId.current}`,
                  name: String(data.get("guestName")),
                  email: String(data.get("guestEmail")),
                  phone: String(data.get("guestPhone")),
                }
              : undefined,
          initialNotes: String(data.get("notes") ?? ""),
        },
        editing ? initialReservation?.updatedAt : undefined,
      );
      if (draftId.current) await drafts.remove(draftId.current);
      router.push(`/admin/reservas/${reservation.code}`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "No se pudo crear la reserva.",
      );
      submitting.current = false;
      setPending(false);
    }
  }
  return (
    <>
      <Link className="back-to-reservations" href="/admin/reservas">
        <ArrowLeft size={16} />
        Volver a reservas
      </Link>
      <div className="page-heading">
        <div>
          <h1>
            {editing
              ? `Editar reserva ${initialReservation?.code}`
              : initialDraft
                ? "Retomar borrador"
                : initialReservation
                  ? `Duplicar reserva ${initialReservation.code}`
                  : "Crear reserva"}
          </h1>
        </div>
      </div>
      {initialReservation && !editing && (
        <p>
          Selecciona nuevas fechas y revisa los datos antes de crear la copia.
        </p>
      )}
      <form
        ref={form}
        onSubmit={submit}
        onChange={() => setDraftMessage("")}
        className="booking-create-form"
      >
        <Panel className="record-panel">
          <h2>
            <UserRound size={20} />
            ¿Para quién es la reserva?
          </h2>
          <fieldset className="booking-customer-modes">
            <legend className="sr-only">Tipo de cliente</legend>
            <label>
              <input
                type="radio"
                name="customerMode"
                checked={mode === "customer"}
                onChange={() => setMode("customer")}
              />
              Cliente registrado
            </label>
            <label>
              <input
                type="radio"
                name="customerMode"
                checked={mode === "guest"}
                onChange={() => setMode("guest")}
              />
              Invitado
            </label>
          </fieldset>
          {mode === "customer" ? (
            <>
              <div className="booking-customer-search">
                <div className="search-field">
                  <Search size={18} aria-hidden />
                  <Input
                    aria-label="Buscar cliente"
                    placeholder="Buscar por nombre, correo o documento…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditor(true)}
                >
                  <Plus size={16} />
                  Crear usuario
                </Button>
              </div>
              {selected && (
                <div className="selected-customer" role="status">
                  <span>Cliente seleccionado</span>
                  <strong>{selected.name}</strong>
                  <small>
                    {selected.email ||
                      selected.phone ||
                      "Contacto sin registrar"}
                  </small>
                  <Link
                    className="code-link"
                    href={`/admin/usuarios/${selected.id}`}
                  >
                    Ver perfil
                  </Link>
                </div>
              )}
              {query.trim() && (
                <div
                  className="customer-options"
                  role="group"
                  aria-label="Seleccionar cliente"
                >
                  {results.length ? (
                    results.map((c) => (
                      <label
                        className={
                          customerId === c.id
                            ? "customer-option selected"
                            : "customer-option"
                        }
                        key={c.id}
                      >
                        <input
                          type="radio"
                          name="selectedCustomer"
                          checked={customerId === c.id}
                          onChange={() => {
                            setCustomerId(c.id);
                            setQuery("");
                          }}
                        />
                        <span>
                          <strong>{c.name}</strong>
                          <small>
                            {c.email || c.phone || "Contacto sin registrar"}
                          </small>
                        </span>
                      </label>
                    ))
                  ) : (
                    <p>No encontramos clientes. Puedes crear uno nuevo.</p>
                  )}
                </div>
              )}
            </>
          ) : (
            <>
              <p>
                Los datos del invitado se guardarán en esta reserva, sin
                añadirlo al directorio.
              </p>
              <div className="contact-form-grid guest-booking-fields">
                <label className="contact-field">
                  <span>Nombre del invitado *</span>
                  <Input
                    name="guestName"
                    value={guest.name}
                    onChange={(e) =>
                      setGuest({ ...guest, name: e.target.value })
                    }
                    required
                    minLength={2}
                    maxLength={200}
                  />
                </label>
                <label className="contact-field">
                  <span>Correo del invitado</span>
                  <Input
                    name="guestEmail"
                    type="email"
                    maxLength={200}
                    value={guest.email}
                    onChange={(e) =>
                      setGuest({ ...guest, email: e.target.value })
                    }
                  />
                </label>
                <label className="contact-field">
                  <span>Teléfono del invitado</span>
                  <Input
                    name="guestPhone"
                    type="tel"
                    maxLength={30}
                    value={guest.phone}
                    onChange={(e) =>
                      setGuest({ ...guest, phone: e.target.value })
                    }
                  />
                </label>
              </div>
              <p>
                Registra al menos un correo o teléfono para contactar al
                invitado.
              </p>
            </>
          )}
        </Panel>
        <Panel className="record-panel">
          <h2>
            <CalendarDays size={20} />
            Datos de la estancia
          </h2>
          <div className="booking-property-picker">
            <div className="booking-customer-search">
              <div className="search-field">
                <Search size={18} aria-hidden />
                <Input
                  aria-label="Buscar alojamiento"
                  placeholder="Buscar alojamiento, destino o zona…"
                  value={propertyQuery}
                  onFocus={() => setChoosingProperty(true)}
                  onChange={(e) => {
                    setPropertyQuery(e.target.value);
                    setChoosingProperty(true);
                  }}
                  aria-expanded={choosingProperty || !selectedProperty}
                  aria-controls="booking-property-options"
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                disabled={refreshing || pending}
                onClick={async () => {
                  setError("");
                  try {
                    await refreshProperties();
                  } catch (cause) {
                    setError(
                      cause instanceof Error
                        ? cause.message
                        : "No se pudo actualizar el catálogo.",
                    );
                  }
                }}
              >
                {refreshing ? "Actualizando…" : "Actualizar alojamientos"}
              </Button>
            </div>
            {selectedProperty && (
              <div className="selected-customer" role="status">
                <span>Alojamiento seleccionado</span>
                <strong>{selectedProperty.name}</strong>
                <small>
                  {selectedProperty.destination} · Hasta{" "}
                  {selectedProperty.guests} huéspedes
                </small>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setPropertyQuery("");
                    setChoosingProperty((value) => !value);
                  }}
                  aria-expanded={choosingProperty}
                  aria-controls="booking-property-options"
                >
                  {choosingProperty ? "Cerrar opciones" : "Cambiar alojamiento"}
                </Button>
              </div>
            )}
            {(choosingProperty || !selectedProperty) && (
              <div
                id="booking-property-options"
                className="customer-options property-options"
                role="group"
                aria-label="Seleccionar alojamiento"
              >
                {propertyResults.length ? (
                  propertyResults.map((stay) => (
                    <label
                      className={
                        propertyId === stay.slug
                          ? "customer-option selected"
                          : "customer-option"
                      }
                      key={stay.slug}
                    >
                      <input
                        type="radio"
                        name="propertyId"
                        value={stay.slug}
                        checked={propertyId === stay.slug}
                        onChange={() => {
                          setPropertyId(stay.slug);
                          setChoosingProperty(false);
                          setPropertyQuery("");
                        }}
                        onClick={() => {
                          if (propertyId === stay.slug) {
                            setChoosingProperty(false);
                            setPropertyQuery("");
                          }
                        }}
                      />
                      <span>
                        <strong>{stay.name}</strong>
                        <small>
                          {stay.destination}, {stay.region} · Hasta{" "}
                          {stay.guests} huéspedes
                          {stay.published === false ? " · Sin publicar" : ""}
                        </small>
                      </span>
                    </label>
                  ))
                ) : (
                  <p>
                    {properties.length
                      ? "No encontramos alojamientos con esa búsqueda."
                      : "Todavía no hay alojamientos creados."}
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="contact-form-grid booking-stay-fields">
            <label className="contact-field">
              <span>{editing ? "Estado de la reserva" : "Estado inicial"}</span>
              <select
                className="input"
                name="status"
                aria-label={editing ? "Estado de la reserva" : "Estado inicial"}
                defaultValue={
                  initialDraft?.fields.status ??
                  (editing ? initialReservation?.status : "pending")
                }
              >
                {(editing ? statuses : (["pending", "confirmed"] as const)).map(
                  (status) => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
                    </option>
                  ),
                )}
              </select>
            </label>
            <label className="contact-field">
              <span>Fecha de entrada *</span>
              <Input
                name="checkIn"
                type="date"
                required
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
              />
            </label>
            <label className="contact-field">
              <span>Fecha de salida *</span>
              <Input
                name="checkOut"
                type="date"
                required
                min={checkIn || undefined}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
              />
            </label>
            <label className="contact-field">
              <span>Hora de llegada</span>
              <Input
                name="arrivalTime"
                type="time"
                required
                defaultValue={
                  initialDraft?.fields.arrivalTime ??
                  initialReservation?.arrivalTime ??
                  "15:00"
                }
              />
            </label>
          </div>
          {duration > 0 && (
            <p>
              {duration} {duration === 1 ? "noche" : "noches"} de estancia
            </p>
          )}
          <div className="booking-occupancy">
            <label className="contact-field">
              <span>Adultos *</span>
              <Input
                name="adults"
                type="number"
                required
                min={1}
                max={20}
                step={1}
                value={adults || ""}
                onChange={(e) => setAdults(Number(e.target.value))}
              />
            </label>
            <label className="booking-check">
              <input
                type="checkbox"
                checked={withChildren}
                onChange={(e) => {
                  setWithChildren(e.target.checked);
                  if (e.target.checked && !children) setChildren(1);
                }}
              />
              Viajan niños
            </label>
            {withChildren && (
              <label className="contact-field">
                <span>Niños *</span>
                <Input
                  name="children"
                  type="number"
                  required
                  min={1}
                  max={19}
                  step={1}
                  value={children || ""}
                  onChange={(e) => setChildren(Number(e.target.value))}
                />
              </label>
            )}
          </div>
          <p role="status">
            Total: {totalGuests} {totalGuests === 1 ? "huésped" : "huéspedes"} ·{" "}
            {adults} {adults === 1 ? "adulto" : "adultos"} · {childCount}{" "}
            {childCount === 1 ? "niño" : "niños"}
          </p>
          {selectedProperty && totalGuests > selectedProperty.guests && (
            <p className="form-error" role="alert">
              Este alojamiento admite hasta {selectedProperty.guests} huéspedes,
              incluidos los niños.
            </p>
          )}
          <label className="contact-field booking-notes">
            <span>Notas de la reserva</span>
            <textarea
              className="input"
              name="notes"
              defaultValue={
                initialDraft?.fields.notes ??
                initialReservation?.initialNotes ??
                ""
              }
              rows={4}
              maxLength={4000}
              placeholder="Solicitudes especiales o indicaciones para recepción…"
            />
          </label>
        </Panel>
        <Panel className="record-panel">
          <h2>
            <UserRound size={20} />
            Datos de los huéspedes
          </h2>
          <label className="booking-check holder-travels">
            <input
              type="checkbox"
              checked={holderTravels}
              onChange={(e) => setHolderTravels(e.target.checked)}
            />
            El titular también se hospeda
          </label>
          <TravelerForms
            initial={initialReservation?.travelers}
            initialValues={initialDraft?.fields}
            restoreHolder={
              initialDraft?.mode === mode &&
              (mode === "guest" || initialDraft?.customerId === customerId)
            }
            adults={adults}
            childCount={childCount}
            holderTravels={holderTravels}
            holder={mode === "customer" ? selected : guest}
          />
        </Panel>
        {(error || directory.error || bookings.error) && (
          <p className="form-error" role="alert">
            {error || directory.error || bookings.error}
          </p>
        )}
        {draftMessage && (
          <div className="booking-draft-status" role="status">
            <span>{draftMessage}</span>
            <Link href="/admin/reservas">Ver borradores</Link>
          </div>
        )}
        <div className="booking-submit">
          <Button
            type="button"
            variant="secondary"
            onClick={saveDraft}
            disabled={pending || savingDraft || !drafts.ready}
          >
            <Save size={17} />
            {savingDraft ? "Guardando borrador…" : "Guardar borrador"}
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/admin/reservas">Cancelar</Link>
          </Button>
          <Button
            type="submit"
            disabled={
              pending ||
              savingDraft ||
              !directory.ready ||
              !bookings.ready ||
              !!directory.error ||
              !!bookings.error
            }
          >
            {pending
              ? "Guardando reserva…"
              : editing
                ? "Guardar cambios"
                : "Crear reserva"}
          </Button>
        </div>
      </form>
      {editor && (
        <ContactEditor
          contact={null}
          onClose={() => setEditor(false)}
          onSave={async (contact) => {
            await directory.save(contact);
            setCustomerId(contact.id);
            setQuery("");
          }}
        />
      )}
    </>
  );
}
