"use client";
import { Container } from "@/components/layout/container";
import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Copy,
  Printer,
  Ticket,
  Check,
  LockKeyhole,
} from "lucide-react";
import { StayImage } from "@/components/marketing/stay-image";
import type { DocumentData } from "@/lib/reservations/document-data";
import { ReservationSheet } from "@/features/admin/reservation-sheet";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
export function GuestPortal({
  data,
  link,
}: {
  data: DocumentData;
  link: { url: string; qr: string };
}) {
  const [step, setStep] = useState<"code" | "verify" | "result">("code");
  const [code, setCode] = useState("");
  const [pin, setPin] = useState("");
  const reservation = data.reservation;
  const [copyMessage, setCopyMessage] = useState("");
  function reset() {
    setCopyMessage("");
    setPin("");
    setStep("code");
  }
  function submitCode(e: FormEvent) {
    e.preventDefault();
    setStep("verify");
  }
  function verify(e: FormEvent) {
    e.preventDefault();
    setStep("result");
    setPin("");
  }
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(reservation.code);
      setCopyMessage("Código copiado.");
    } catch {
      setCopyMessage(
        "No se pudo copiar. Selecciona el código para copiarlo manualmente.",
      );
    }
  }
  return (
    <div className="guest-shell">
      <a className="skip-link" href="#guest-main">
        Saltar al contenido
      </a>
      <SiteHeader />
      <Container
        as="main"
        id="guest-main"
        className={
          step === "result"
            ? "guest-content guest-document-content"
            : "guest-access"
        }
      >
        {step !== "result" ? (
          <>
            <section className="guest-intro">
              <div className="guest-welcome-image">
                <StayImage
                  src="https://images.unsplash.com/photo-1622150314724-c834224debf4?auto=format&fit=crop&w=1200&q=85"
                  alt="Refugio entre montañas verdes y naturaleza, fotografía de ambientación"
                  preload
                  sizes="(max-width: 760px) 100vw, 50vw"
                />
                <span>Una pausa entre montañas</span>
              </div>

              <h1>
                Tu estancia.
                <br />
                Todo en su lugar.
              </h1>

              <div className="property-signature">
                <span className="property-monogram">CB</span>
                <div>
                  <strong>Casa del Bosque</strong>
                  <span>Un lugar para hacer una pausa.</span>
                </div>
              </div>
            </section>
            <section
              className="access-form-panel"
              aria-labelledby="access-title"
            >
              <div className="progress-steps" aria-label="Pasos de consulta">
                <span className={step === "code" ? "current" : "done"}>
                  {step === "verify" ? <Check size={12} /> : "1"}
                </span>
                <span>Código</span>
                <div />
                <span className={step === "verify" ? "current" : ""}>2</span>
                <span>Verificación</span>
                <div />
                <span>3</span>
                <span>Estancia</span>
              </div>
              <div className="form-icon">
                {step === "code" ? (
                  <Ticket size={24} />
                ) : (
                  <LockKeyhole size={24} />
                )}
              </div>
              <h2 id="access-title">
                {step === "code"
                  ? "Encuentra tu reserva"
                  : "Verifica tu reserva"}
              </h2>
              {step === "verify" && (
                <p className="form-description">
                  Código de reserva:{" "}
                  <strong className="code-confirmation">
                    {code.trim() || "—"}
                  </strong>
                  . Puedes corregirlo antes de continuar.
                </p>
              )}
              {step === "code" ? (
                <form onSubmit={submitCode}>
                  <label htmlFor="reservation-code">Código de reserva</label>
                  <Input
                    id="reservation-code"
                    className="code-input"
                    autoComplete="off"
                    placeholder="Código de reserva (opcional)"
                    maxLength={32}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    aria-describedby="code-help"
                  />
                  <small id="code-help" className="input-help">
                    Puedes continuar sin completar este campo.
                  </small>
                  <Button type="submit" className="full-width">
                    Continuar
                  </Button>
                </form>
              ) : (
                <form onSubmit={verify}>
                  <label htmlFor="verification-pin">PIN de acceso</label>
                  <Input
                    id="verification-pin"
                    className="code-input"
                    type="password"
                    autoComplete="off"
                    placeholder="PIN (opcional)"
                    maxLength={32}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    aria-describedby="pin-help"
                    autoFocus
                  />
                  <small id="pin-help" className="input-help">
                    Puedes continuar sin completar este campo.
                  </small>
                  <Button type="submit" className="full-width">
                    Ver mi estancia
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    className="full-width change-code"
                    onClick={reset}
                  >
                    <ArrowLeft size={14} />
                    Corregir código
                  </Button>
                </form>
              )}
            </section>
          </>
        ) : (
          <div className="booking-document">
            <div className="document-toolbar">
              <Button variant="ghost" onClick={reset}>
                <ArrowLeft size={15} />
                Consultar otra reserva
              </Button>
              <div>
                <Button variant="secondary" onClick={copyCode}>
                  <Copy size={15} />
                  Copiar código
                </Button>
                <Button onClick={() => window.print()}>
                  <Printer size={15} />
                  Imprimir / guardar PDF
                </Button>
              </div>
              {copyMessage && (
                <p className="copy-feedback" role="status">
                  {copyMessage}
                </p>
              )}
            </div>
            <ReservationSheet data={data} link={link} />
          </div>
        )}
      </Container>
      <SiteFooter />
    </div>
  );
}
