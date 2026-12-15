"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export function ReservationLookup() {
  const router = useRouter();
  const [access, setAccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/reservas/acceso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ access }),
        signal: AbortSignal.timeout(12000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      router.push(data.url);
    } catch (cause) {
      setError(
        cause instanceof Error &&
          cause.name !== "TimeoutError" &&
          cause.name !== "TypeError"
          ? cause.message
          : "No pudimos conectar. Revisa tu conexión e inténtalo de nuevo.",
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="reservation-lookup">
      <div className="reservation-lookup-icon" aria-hidden="true">
        <Ticket size={24} />
      </div>
      <div className="reservation-lookup-copy">
        <h2>Consulta tu reserva</h2>
        <p>
          El estado, las fechas y los detalles de tu estancia, en un solo lugar.
        </p>
      </div>
      <form
        className="reservation-lookup-form"
        onSubmit={submit}
        aria-busy={busy}
      >
        <label htmlFor="home-reservation-access">
          Enlace o código de acceso
        </label>
        <div className="reservation-lookup-fields">
          <Input
            id="home-reservation-access"
            name="access"
            value={access}
            onChange={(event) => {
              setAccess(event.target.value);
              setError("");
            }}
            disabled={busy}
            required
            maxLength={1024}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Pega el enlace privado de tu reserva"
            aria-describedby={error ? "home-access-error" : "home-access-help"}
            aria-invalid={!!error}
          />
          <Button type="submit" disabled={busy}>
            {busy ? "Consultando…" : "Consultar mi reserva"}
            <ArrowRight size={17} />
          </Button>
        </div>
        <small id="home-access-help">
          Usa el enlace que acompaña al QR de tu reserva.
        </small>
        {error && (
          <p id="home-access-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </div>
  );
}
