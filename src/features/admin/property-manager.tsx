"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, ArrowUpRight, LayoutGrid, List, Trash2 } from "lucide-react";
import type { Stay } from "@/lib/catalog/properties";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PropertyStars } from "@/components/marketing/property-stars";
import { DescriptionEditor } from "@/components/editor/description-editor";
import { AmenitiesPicker } from "@/components/editor/amenities-picker";
import { PropertyPhotos } from "@/components/editor/property-photos";
import { propertyEditorSchema } from "@/lib/catalog/editor-schema";
import {
  propertyStatus,
  propertyStatusLabels,
  propertyStatuses,
} from "@/lib/catalog/status";
import { StayImage } from "@/components/marketing/stay-image";
import * as Dialog from "@radix-ui/react-dialog";
import { useCompany } from "@/lib/companies/context";
export function PropertyManager({ properties }: { properties: Stay[] }) {
  const company = useCompany();
  const [editing, setEditing] = useState<Stay | "new" | null>(null);
  const [uploading, setUploading] = useState(false);
  const [view, setView] = useState<"cards" | "list">("cards");
  const [deleting, setDeleting] = useState<Stay | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const stay = editing && editing !== "new" ? editing : undefined;
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || uploading) return;
    const data = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = {};
    for (const key of [
      "name",
      "destination",
      "region",
      "area",
      "category",
      "description",
      "highlight",
      "address",
      "checkInTime",
      "checkOutTime",
      "arrivalInstructions",
      "receptionPhone",
    ])
      payload[key] = data.get(key);
    for (const key of [
      "guests",
      "bedrooms",
      "bathrooms",
      "beds",
      "nightlyRate",
      "cleaningFee",
      "stars",
    ])
      payload[key] = Number(data.get(key));
    payload.status = data.get("status");
    payload.published = payload.status === "published";
    payload.photos = JSON.parse(String(data.get("photos") || "[]"));
    payload.amenities = JSON.parse(String(data.get("amenities") || "[]"));
    payload.descriptionRich = JSON.parse(
      String(data.get("descriptionRich") || "null"),
    );
    const validation = propertyEditorSchema.safeParse(payload);
    if (!validation.success) {
      setError(
        payload.description && String(payload.description).length >= 10
          ? "Revisa los campos. Incluye entre una y cinco fotografías y una descripción de hasta 5000 caracteres."
          : "La descripción debe tener entre 10 y 5000 caracteres.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        stay ? `/api/alojamientos/${stay.slug}` : "/api/alojamientos",
        {
          method: stay ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Company-Id": company.id,
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(12000),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        setError(result.error);
        return;
      }
      setMessage(
        payload.published
          ? "Alojamiento guardado y visible en la web."
          : `Alojamiento guardado: ${propertyStatusLabels[payload.status as keyof typeof propertyStatusLabels].toLowerCase()}.`,
      );
      setEditing(null);
      router.refresh();
    } catch {
      setError("No pudimos guardar. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!deleting || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/alojamientos/${deleting.slug}`, {
        method: "DELETE",
        headers: { "X-Company-Id": company.id },
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error);
        return;
      }
      setMessage(`Se borró ${deleting.name}.`);
      setDeleting(null);
      router.refresh();
    } catch {
      setError("No pudimos borrar el alojamiento. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Alojamientos</h1>
        </div>
        {!editing && (
          <Button
            onClick={() => {
              setEditing("new");
              setError("");
              setMessage("");
            }}
            disabled={busy || uploading}
          >
            <Plus size={18} />
            Crear alojamiento
          </Button>
        )}
      </div>
      {message && (
        <p className="save-status" role="status">
          {message}
        </p>
      )}
      {editing !== null && (
        <section className="panel property-editor">
          <h2>{stay ? `Editar ${stay.name}` : "Nuevo alojamiento"}</h2>
          <form key={stay?.slug || "new"} onSubmit={save}>
            <fieldset disabled={busy || uploading}>
              <div className="property-editor-grid">
                {[
                  ["name", "Nombre"],
                  ["destination", "Ciudad"],
                  ["region", "Departamento"],
                  ["area", "Barrio o zona"],
                  ["highlight", "Frase destacada"],
                ].map(([key, label]) => (
                  <label key={key}>
                    {label}
                    <Input
                      name={key}
                      defaultValue={(stay?.[key as keyof Stay] as string) || ""}
                      required
                      maxLength={200}
                    />
                  </label>
                ))}
                <label className="editor-wide">
                  Dirección exacta
                  <Input
                    name="address"
                    defaultValue={stay?.address || ""}
                    maxLength={300}
                  />
                </label>
                <label>
                  Hora de entrada
                  <Input
                    name="checkInTime"
                    type="time"
                    defaultValue={stay?.checkInTime || "15:00"}
                  />
                </label>
                <label>
                  Hora de salida
                  <Input
                    name="checkOutTime"
                    type="time"
                    defaultValue={stay?.checkOutTime || "11:00"}
                  />
                </label>
                <label>
                  Teléfono de recepción
                  <Input
                    name="receptionPhone"
                    type="tel"
                    defaultValue={stay?.receptionPhone || ""}
                    maxLength={40}
                  />
                </label>
                <label className="editor-wide">
                  Indicaciones de llegada
                  <textarea
                    name="arrivalInstructions"
                    rows={3}
                    maxLength={2000}
                    defaultValue={stay?.arrivalInstructions || ""}
                  />
                </label>
                <label>
                  Tipo
                  <select
                    name="category"
                    defaultValue={stay?.category || "Casa"}
                  >
                    <option>Casa</option>
                    <option>Apartamento</option>
                    <option>Cabaña</option>
                  </select>
                </label>
                {[
                  ["guests", "Capacidad", 20],
                  ["bedrooms", "Habitaciones", 20],
                  ["bathrooms", "Baños", 20],
                  ["beds", "Camas", 40],
                  ["nightlyRate", "Precio por noche (EUR)", 100000000],
                  ["cleaningFee", "Limpieza (EUR)", 100000000],
                ].map(([key, label, max]) => (
                  <label key={key}>
                    {label}
                    <Input
                      name={String(key)}
                      type="number"
                      min={
                        String(key).includes("Fee") || key === "nightlyRate"
                          ? 0
                          : 1
                      }
                      max={Number(max)}
                      step={
                        key === "nightlyRate" || key === "cleaningFee"
                          ? "0.01"
                          : "1"
                      }
                      defaultValue={
                        (stay?.[key as keyof Stay] as number) ??
                        (key === "nightlyRate"
                          ? 90
                          : key === "cleaningFee"
                            ? 0
                            : 1)
                      }
                      required
                    />
                  </label>
                ))}
                <label>
                  Puntuación (estrellas)
                  <select name="stars" defaultValue={stay?.stars ?? 0}>
                    {[0, 1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} de 5 estrellas
                      </option>
                    ))}
                  </select>
                </label>
                <DescriptionEditor
                  text={stay?.description || ""}
                  rich={stay?.descriptionRich}
                  disabled={busy || uploading}
                />
                <PropertyPhotos
                  disabled={busy}
                  initial={stay?.gallery.map((photo) => photo.src) || []}
                  onPendingChange={setUploading}
                />
                <AmenitiesPicker initial={stay?.amenities || []} />
                <label>
                  Estado del inmueble
                  <select
                    name="status"
                    defaultValue={stay ? propertyStatus(stay) : "review"}
                  >
                    {propertyStatuses.map((status) => (
                      <option key={status} value={status}>
                        {propertyStatusLabels[status]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {error && (
                <p role="alert" className="form-error">
                  {error}
                </p>
              )}
              <div className="editor-actions">
                <Button type="submit">
                  {busy ? "Guardando…" : "Guardar alojamiento"}
                </Button>
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => setEditing(null)}
                >
                  Cancelar
                </Button>
              </div>
            </fieldset>
          </form>
        </section>
      )}
      {!editing && (
        <>
          <div className="property-list-toolbar">
            <span>{properties.length} alojamientos</span>
            <div
              className="property-view-switch"
              role="group"
              aria-label="Vista de alojamientos"
            >
              <button
                type="button"
                aria-pressed={view === "cards"}
                onClick={() => setView("cards")}
              >
                <LayoutGrid size={17} />
                Tarjetas
              </button>
              <button
                type="button"
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
              >
                <List size={17} />
                Lista
              </button>
            </div>
          </div>
          <div
            className={`admin-property-grid ${view === "list" ? "admin-property-list" : ""}`}
          >
            {properties.map((p) => {
              const status = propertyStatus(p);
              return (
                <article
                  key={p.slug}
                  className="panel admin-property-card property-item"
                >
                  <div className="admin-property-photo">
                    <StayImage
                      src={p.image}
                      alt={`Foto de ${p.name}`}
                      sizes="160px"
                    />
                  </div>
                  <div className="admin-property-info">
                    <div className="admin-property-title">
                      <h2>{p.name}</h2>
                      <span
                        className={`status-badge property-status-${status}`}
                      >
                        {propertyStatusLabels[status]}
                      </span>
                    </div>
                    <p>
                      {p.destination} · {p.category} · {p.guests} huéspedes
                    </p>
                    <PropertyStars value={p.stars} />
                    <div className="editor-actions">
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setEditing(p);
                          setError("");
                          setMessage("");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        disabled={busy}
                        aria-label={`Editar ${p.name}`}
                      >
                        Editar
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setDeleting(p);
                          setError("");
                        }}
                        disabled={busy}
                        aria-label={`Borrar ${p.name}`}
                      >
                        <Trash2 size={16} />
                        Borrar
                      </Button>
                      {status === "published" && (
                        <Link href={`/alojamientos/${p.slug}`}>
                          Ver alojamiento <ArrowUpRight size={15} />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {!properties.length && (
            <p className="requests-empty">
              Aún no hay alojamientos. Crea el primero para comenzar.
            </p>
          )}
        </>
      )}
      <Dialog.Root
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open && !busy) {
            setDeleting(null);
            setError("");
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="property-delete-overlay" />
          <Dialog.Content
            className="property-delete-dialog"
            onEscapeKeyDown={(event) => {
              if (busy) event.preventDefault();
            }}
            onPointerDownOutside={(event) => {
              if (busy) event.preventDefault();
            }}
          >
            <Dialog.Title>¿Borrar alojamiento?</Dialog.Title>
            <Dialog.Description>
              Se quitará <strong>{deleting?.name}</strong> del listado y de la
              web pública. Las reservas existentes se conservarán.
            </Dialog.Description>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="editor-actions">
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => setDeleting(null)}
              >
                Cancelar
              </Button>
              <Button
                className="delete-property-button"
                disabled={busy}
                onClick={remove}
              >
                {busy ? "Borrando…" : "Borrar alojamiento"}
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
