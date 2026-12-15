"use client";
import { useState, useRef, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { blankContact, type Contact } from "@/lib/users/contacts";

export function ContactEditor({
  contact,
  onSave,
  onClose,
}: {
  contact: Contact | null;
  onSave: (contact: Contact) => void | Promise<unknown>;
  onClose: () => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const submissionId = useRef<string | null>(null);
  const value = contact ?? blankContact;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    submissionId.current ??= contact?.id ?? crypto.randomUUID();
    const data = new FormData(event.currentTarget);
    const next = { ...value, id: submissionId.current };
    for (const key of Object.keys(blankContact) as (keyof Contact)[]) {
      if (key !== "id") next[key] = String(data.get(key) ?? "");
    }
    try {
      await onSave(next);
      onClose();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar el usuario.",
      );
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }
  function field(
    name: keyof Contact,
    label: string,
    type = "text",
    autoComplete?: string,
  ) {
    return (
      <label className="contact-field" key={name} htmlFor={`contact-${name}`}>
        <span>{label}</span>
        <Input
          id={`contact-${name}`}
          name={name}
          type={type}
          defaultValue={value[name]}
          maxLength={200}
          required={name === "name"}
          autoComplete={autoComplete}
        />
      </label>
    );
  }
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-overlay" />
        <Dialog.Content className="contact-dialog">
          <div className="contact-dialog-heading">
            <div>
              <Dialog.Title>
                {contact ? "Editar usuario" : "Nuevo usuario"}
              </Dialog.Title>
              <Dialog.Description>
                Datos del cliente y sus canales de contacto. Completa un correo
                o teléfono.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Cerrar formulario"
              >
                <X size={20} />
              </Button>
            </Dialog.Close>
          </div>
          <form onSubmit={submit} className="contact-form">
            <div className="contact-form-body">
              <fieldset>
                <legend>Información personal</legend>
                <div className="contact-form-grid">
                  {field("name", "Nombre completo *", "text", "name")}
                  <label
                    className="contact-field"
                    htmlFor="contact-documentType"
                  >
                    <span>Tipo de documento</span>
                    <select
                      className="input"
                      id="contact-documentType"
                      name="documentType"
                      defaultValue={value.documentType}
                    >
                      <option value="">Seleccionar</option>
                      <option>Cédula de ciudadanía</option>
                      <option>Cédula de extranjería</option>
                      <option>Pasaporte</option>
                      <option>Otro</option>
                    </select>
                  </label>
                  {field("document", "Número de documento")}
                </div>
              </fieldset>
              <fieldset>
                <legend>Datos de contacto</legend>
                <div className="contact-form-grid">
                  {field("email", "Correo electrónico", "email", "email")}
                  {field("phone", "Teléfono", "tel", "tel")}
                  {field("whatsapp", "WhatsApp", "tel")}
                  {field("address", "Dirección", "text", "street-address")}
                  {field("city", "Ciudad", "text", "address-level2")}
                  {field("country", "País", "text", "country-name")}
                </div>
              </fieldset>
              <fieldset>
                <legend>Contacto de emergencia</legend>
                <div className="contact-form-grid">
                  {field("emergencyName", "Nombre del contacto")}
                  {field("emergencyPhone", "Teléfono de emergencia", "tel")}
                </div>
              </fieldset>
              <label className="contact-field" htmlFor="contact-notes">
                <span>Notas del usuario</span>
                <textarea
                  className="input"
                  id="contact-notes"
                  name="notes"
                  defaultValue={value.notes}
                  maxLength={2000}
                  rows={3}
                />
              </label>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
            </div>
            <div className="contact-form-actions">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" disabled={busy}>
                {contact ? "Guardar cambios" : "Crear usuario"}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
