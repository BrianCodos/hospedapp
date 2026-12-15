"use client";
import Link from "next/link";
import { useCompany } from "@/lib/companies/context";
import { useEffect, useState, useRef } from "react";
import { Printer, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Reservation } from "@/lib/reservations/types";
import { useReservationNotes } from "@/lib/reservations/use-reservation-notes";
import { useContacts } from "@/lib/users/use-contacts";
import { customerIdFor } from "@/lib/reservations/create";
import { documentData } from "@/lib/reservations/document-data";
import type { Contact } from "@/lib/users/contacts";
import { ReservationSheet } from "./reservation-sheet";
export function ReservationDocument({
  reservation: r,
  initialContacts,
  autoPrint = false,
}: {
  reservation: Reservation;
  autoPrint?: boolean;
  initialContacts: Contact[];
}) {
  const company = useCompany();
  const directory = useContacts(initialContacts);
  const contact =
    directory.contacts.find((c) => c.id === customerIdFor(r)) ?? r.guestContact;
  const notes = useReservationNotes(r.code, r.initialNotes);
  const data = {
    ...documentData(r, contact, notes ?? ""),
    company: { name: company.name, logo: company.logo },
  };
  const payload =
    directory.ready && !directory.error && notes !== null
      ? JSON.stringify(data)
      : "";
  const [result, setResult] = useState<{
    payload: string;
    url?: string;
    qr?: string;
    error?: string;
  }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!payload) return;
    const controller = new AbortController();
    fetch("/api/reservas/documento", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Company-Id": company.id,
      },
      body: payload,
      signal: controller.signal,
    })
      .then(async (response) => {
        const value = await response.json();
        if (!response.ok) throw new Error(value.error);
        return value;
      })
      .then((value) => {
        if (!controller.signal.aborted)
          setResult({ payload, url: value.url, qr: value.qr });
      })
      .catch((cause) => {
        if (!controller.signal.aborted)
          setResult({
            payload,
            error:
              cause instanceof Error
                ? cause.message
                : "No pudimos preparar el enlace.",
          });
      });
    return () => controller.abort();
  }, [payload, attempt, company.id]);
  const current = result?.payload === payload ? result : undefined;
  const link =
    current?.url && current.qr
      ? { url: current.url, qr: current.qr }
      : undefined;
  const printed = useRef(false);
  const linkUrl = link?.url;
  useEffect(() => {
    if (!autoPrint || !linkUrl || printed.current) return;
    let cancelled = false;
    Promise.all(
      Array.from(window.document.images).map((image) =>
        image.decode().catch(() => undefined),
      ),
    )
      .then(() => window.document.fonts.ready)
      .then(() => {
        if (!cancelled && !printed.current) {
          printed.current = true;
          window.print();
        }
      });
    return () => {
      cancelled = true;
    };
  }, [autoPrint, linkUrl]);
  return (
    <div className="booking-document">
      <div className="document-toolbar">
        <Link href="/admin/reservas" className="back-to-reservations">
          <ArrowLeft size={16} />
          Volver a reservas
        </Link>
        <div>
          <Button variant="secondary" asChild>
            <Link href={`/admin/reservas/${r.code}`}>Gestionar reserva</Link>
          </Button>
          <Button disabled={!link} onClick={() => window.print()}>
            <Printer size={17} />
            Imprimir / guardar PDF
          </Button>
        </div>
        {directory.error || notes === null ? (
          <p role="alert">
            {directory.error || "No se pudieron cargar las observaciones."}
          </p>
        ) : current?.error ? (
          <p role="alert">
            {current.error}{" "}
            <button
              type="button"
              className="code-link"
              onClick={() => setAttempt(attempt + 1)}
            >
              Reintentar
            </button>
          </p>
        ) : (
          !link && <p role="status">Preparando enlace y código QR…</p>
        )}
      </div>
      <ReservationSheet data={data} link={link} />
    </div>
  );
}
