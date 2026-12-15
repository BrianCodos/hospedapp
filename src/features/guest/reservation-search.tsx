"use client";

import { useState, type FormEvent } from "react";
import { ReservationSheet } from "@/features/admin/reservation-sheet";
import type { DocumentData } from "@/lib/reservations/document-data";
import { ArrowLeft, Search, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ReservationStatusBadge } from "@/components/reservations/status-badge";
import { formatDate } from "@/lib/reservations/format";
import type { GuestReservation } from "@/lib/reservations/types";

export function ReservationSearch() {
  const [document, setDocument] = useState<DocumentData | null>(null);
  const [link, setLink] = useState<{ url: string; qr: string }>();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reservation, setReservation] = useState<GuestReservation | null>(null);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setReservation(null);
    setDocument(null);
    setLink(undefined);
    try {
      const response = await fetch("/api/reservas/consultar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(
          result.error ||
            "No pudimos consultar tu reserva. Inténtalo de nuevo.",
        );
        return;
      }
      setReservation(result.reservation);
      setDocument(result.document ?? null);
      setLink(result.link);
    } catch {
      setError("No pudimos conectar. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {reservation ? (
        <div className="reservation-search-actions">
          <Button
            variant="ghost"
            onClick={() => {
              setReservation(null);
              setDocument(null);
              setLink(undefined);
              setCode("");
              setError("");
              requestAnimationFrame(() =>
                window.document.getElementById("reservation-number")?.focus(),
              );
            }}
          >
            <ArrowLeft size={17} aria-hidden />
            Consultar otra reserva
          </Button>
        </div>
      ) : (
        <section
          className="reservation-search-panel"
          aria-labelledby="reservation-search-title"
        >
          <Ticket size={28} aria-hidden />
          <h1 id="reservation-search-title">Consulta tu reserva</h1>
          <p>Introduce el número de tu reserva para consultar tu estancia.</p>
          <form onSubmit={search} aria-busy={busy}>
            <label htmlFor="reservation-number">
              Número de reserva
              <Input
                id="reservation-number"
                name="code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                placeholder="Ej. 071438"
                value={code}
                disabled={busy}
                onChange={(event) => {
                  setCode(event.target.value);
                  setError("");
                  setReservation(null);
                  setDocument(null);
                  setLink(undefined);
                }}
              />
            </label>
            <Button type="submit" disabled={busy}>
              <Search size={18} aria-hidden />
              {busy ? "Buscando…" : "Buscar reserva"}
            </Button>
          </form>
          {error && (
            <p className="reservation-search-error" role="alert">
              {error}
            </p>
          )}
        </section>
      )}
      {document && (
        <section
          className="guest-dashboard-document booking-document"
          aria-label="Documento de la reserva confirmada"
        >
          <ReservationSheet data={document} link={link} />
        </section>
      )}
      {reservation && !document && (
        <section
          className="reservation-search-result"
          aria-label="Resultado de la reserva"
          aria-live="polite"
        >
          <ReservationStatusBadge status={reservation.status} />
          <h2>{reservation.propertyName}</h2>
          <p>
            {reservation.location} · {reservation.unit}
          </p>
          <dl>
            <div>
              <dt>Número de reserva</dt>
              <dd>{reservation.code}</dd>
            </div>
            <div>
              <dt>Titular</dt>
              <dd>{reservation.guestName}</dd>
            </div>
            <div>
              <dt>Entrada</dt>
              <dd>
                {formatDate(reservation.checkIn, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}{" "}
                · {reservation.checkInTime}
              </dd>
            </div>
            <div>
              <dt>Salida</dt>
              <dd>
                {formatDate(reservation.checkOut, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}{" "}
                · {reservation.checkOutTime}
              </dd>
            </div>
            <div>
              <dt>Huéspedes</dt>
              <dd>{reservation.guests}</dd>
            </div>
          </dl>
          {reservation.arrivalInstructions && (
            <>
              <h3>Indicaciones de llegada</h3>
              <p>{reservation.arrivalInstructions}</p>
            </>
          )}
        </section>
      )}
    </>
  );
}
