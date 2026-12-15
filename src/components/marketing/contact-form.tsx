"use client";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export function ContactForm({ kind }: { kind: "owner" | "pqrs" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  const id = useRef<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || sent) return;
    const fields = new FormData(event.currentTarget);
    id.current ??= crypto.randomUUID();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/contactos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          id: id.current,
          kind,
          name: fields.get("name"),
          email: fields.get("email"),
          phone: fields.get("phone"),
          city: fields.get("city") || "",
          propertyType: fields.get("propertyType") || "",
          topic: fields.get("topic") || "",
          message: fields.get("message"),
          consent: fields.get("consent") === "on",
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setSent(data.id);
    } catch (error) {
      setError(
        error instanceof Error && error.name !== "TimeoutError"
          ? error.message
          : "No se pudo confirmar el envío. Puedes intentarlo de nuevo sin duplicar el mensaje.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (sent)
    return (
      <div className="contact-success" role="status">
        <h2>Mensaje recibido</h2>
        <p>
          {kind === "owner"
            ? "Tu solicitud está en la bandeja del equipo de Hospedapp para revisar el inmueble y los datos de contacto."
            : "Tu solicitud quedó registrada en la bandeja de atención de Hospedapp."}
        </p>
        <p>
          Referencia: <strong>{sent}</strong>
        </p>
        <Link href="/">Volver al inicio</Link>
      </div>
    );
  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="contact-form-grid">
        <label>
          Nombre completo
          <Input
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
          />
        </label>
        <label>
          Teléfono
          <Input
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            pattern="\+?[0-9\s()\-]{7,25}"
            maxLength={25}
          />
        </label>
        <label className="contact-full">
          Correo electrónico
          <Input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
          />
        </label>
        {kind === "owner" ? (
          <>
            <label>
              Ciudad del inmueble
              <Input name="city" required maxLength={100} />
            </label>
            <label>
              Tipo de inmueble
              <select name="propertyType" required defaultValue="">
                <option value="" disabled>
                  Selecciona una opción
                </option>
                {["Apartamento", "Casa", "Cabaña", "Otro"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <label className="contact-full">
            Tipo de solicitud
            <select name="topic" required defaultValue="">
              <option value="" disabled>
                Selecciona una opción
              </option>
              {[
                "Petición",
                "Queja",
                "Reclamo",
                "Sugerencia",
                "Datos personales",
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        )}
        <label className="contact-full">
          {kind === "owner"
            ? "Cuéntanos sobre tu inmueble"
            : "¿Cómo podemos ayudarte?"}
          <textarea
            name="message"
            required
            minLength={10}
            maxLength={3000}
            rows={5}
          />
        </label>
      </div>
      <p className="contact-hint">
        No incluyas documentos de identidad, datos financieros ni información
        sensible.
      </p>
      <label className="contact-consent">
        <input type="checkbox" name="consent" required />
        <span>
          Autorizo el uso de mis datos para{" "}
          {kind === "owner"
            ? "evaluar mi solicitud y contactarme sobre la administración del inmueble"
            : "gestionar y responder esta solicitud"}
          , de acuerdo con la{" "}
          <Link href="/legal/privacidad">política de tratamiento de datos</Link>
          .
        </span>
      </label>
      {error && <p role="alert">{error}</p>}
      <Button type="submit" disabled={busy}>
        {busy ? "Enviando…" : "Enviar solicitud"}
      </Button>
    </form>
  );
}
