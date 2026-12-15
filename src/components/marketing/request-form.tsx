"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useRef, useState, type FormEvent } from "react";
import { X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMoney } from "@/lib/catalog/money";
export function RequestForm({
  open,
  onClose,
  propertySlug,
  propertyName,
  checkIn,
  checkOut,
  guests,
  adults,
  childrenAges,
  total,
}: {
  open: boolean;
  onClose: () => void;
  propertySlug: string;
  propertyName: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  adults: number;
  childrenAges: number[];
  total: number;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const id = useRef<string | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || sent) return;
    const fields = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    id.current ??= crypto.randomUUID();
    try {
      const response = await fetch("/api/solicitudes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: id.current,
          propertySlug,
          checkIn,
          checkOut,
          guests,
          adults,
          childrenAges,
          name: fields.get("name"),
          email: fields.get("email"),
          phone: fields.get("phone"),
        }),
        signal: AbortSignal.timeout(12000),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "No pudimos guardar tu solicitud.");
        return;
      }
      setSent(true);
    } catch {
      setError(
        "No pudimos conectar. Revisa tu conexión y vuelve a intentarlo.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(value) => {
        if (!value && !busy) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-overlay" />
        <Dialog.Content className="request-dialog">
          <div className="request-dialog-heading">
            <Dialog.Title>
              {sent ? "Solicitud recibida" : "Solicita tu estancia"}
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                disabled={busy}
                aria-label="Cerrar solicitud"
              >
                <X size={20} />
              </Button>
            </Dialog.Close>
          </div>
          <Dialog.Description>
            {sent
              ? "Tu solicitud está pendiente de revisión. Aún no es una reserva confirmada."
              : "Comparte tus datos de contacto para solicitar estas fechas al alojamiento."}
          </Dialog.Description>
          <div className="request-summary">
            <strong>{propertyName}</strong>
            <span>
              {checkIn} → {checkOut} · {guests} huéspedes
            </span>
            <span>
              {adults} adultos · {childrenAges.length} niños
              {childrenAges.length > 0
                ? ` (edades: ${childrenAges.join(", ")})`
                : ""}
            </span>
            <span>Total estimado: {formatMoney(total)}</span>
          </div>
          {sent ? (
            <div className="request-success" role="status">
              <Check />
              <p>El alojamiento ya puede ver tu solicitud en su panel.</p>
              <Button onClick={onClose}>Listo</Button>
            </div>
          ) : (
            <form onSubmit={submit}>
              <fieldset disabled={busy}>
                <label htmlFor="request-name">Nombre</label>
                <Input
                  id="request-name"
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                />
                <label htmlFor="request-phone">Teléfono</label>
                <Input
                  id="request-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  minLength={7}
                  maxLength={25}
                  placeholder="+57"
                />
                <label htmlFor="request-email">Correo electrónico</label>
                <Input
                  id="request-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                />
                <p className="input-help">
                  Usaremos estos datos para gestionar tu solicitud. No se
                  realizará ningún cobro.
                </p>
                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" className="full-width">
                  {busy ? "Enviando…" : "Enviar solicitud"}
                </Button>
              </fieldset>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
