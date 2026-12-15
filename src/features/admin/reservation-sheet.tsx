"use client";
import Image from "next/image";
import { useState } from "react";
import { ReservationStatusBadge } from "@/components/reservations/status-badge";
import { formatDate, nights } from "@/lib/reservations/format";
import { property } from "@/lib/reservations/config";
import type { DocumentData } from "@/lib/reservations/document-data";
import { ReservationTravelers } from "./reservation-travelers";
export function ReservationSheet({
  data,
  link,
}: {
  data: DocumentData;
  link?: { url: string; qr: string };
}) {
  const { reservation: r, contact, notes } = data;
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const fullDate = (value: string) =>
    formatDate(value, { day: "numeric", month: "long", year: "numeric" });
  const lodging = r.lodging;
  return (
    <article
      className="reservation-sheet"
      aria-label={`Documento de reserva ${r.code}`}
    >
      <header className="document-heading">
        <strong className="document-brand">hospedapp.</strong>
        <ReservationStatusBadge status={r.status} />
      </header>
      <div className="document-title-row">
        <div className="document-property-summary">
          <h1>Reserva {r.code}</h1>
          <h2>{lodging?.name ?? r.unit}</h2>
          <dl className="document-property-details">
            {lodging?.name !== r.unit && (
              <div>
                <dt>Unidad</dt>
                <dd>{r.unit}</dd>
              </div>
            )}
            <div>
              <dt>Ubicación</dt>
              <dd>
                {lodging
                  ? [lodging.area, lodging.destination, lodging.region]
                      .filter(Boolean)
                      .join(", ")
                  : `${property.name} · ${property.location}`}
              </dd>
            </div>
            <div>
              <dt>Dirección</dt>
              <dd>
                {lodging?.address ||
                  "Pendiente de confirmar con el alojamiento"}
              </dd>
            </div>
            {lodging?.category && (
              <div>
                <dt>Tipo</dt>
                <dd>{lodging.category}</dd>
              </div>
            )}
            {lodging?.guests && (
              <div>
                <dt>Capacidad</dt>
                <dd>Hasta {lodging.guests} huéspedes</dd>
              </div>
            )}
            {lodging?.bedrooms && (
              <div>
                <dt>Distribución</dt>
                <dd>
                  {lodging.bedrooms}{" "}
                  {lodging.bedrooms === 1 ? "habitación" : "habitaciones"}
                  {lodging.beds && (
                    <>
                      {" "}
                      · {lodging.beds} {lodging.beds === 1 ? "cama" : "camas"}
                    </>
                  )}
                  {lodging.bathrooms && (
                    <>
                      {" "}
                      · {lodging.bathrooms}{" "}
                      {lodging.bathrooms === 1 ? "baño" : "baños"}
                    </>
                  )}
                </dd>
              </div>
            )}
            <div>
              <dt>Administrado por</dt>
              <dd>{data.company?.name || "Hospedapp"}</dd>
            </div>
            {lodging?.receptionPhone && (
              <div>
                <dt>Recepción</dt>
                <dd>{lodging.receptionPhone}</dd>
              </div>
            )}
          </dl>
        </div>
        {link && (
          <a
            className="document-qr"
            href={link.url}
            aria-label={`Abrir enlace único de la reserva ${r.code}`}
          >
            <Image
              unoptimized
              src={link.qr}
              width={232}
              height={232}
              alt={`Código QR de la reserva ${r.code}`}
            />
            <span>Consulta tu reserva</span>
          </a>
        )}
      </div>
      <section className="document-section document-lodging">
        <h2 className="sr-only">Alojamiento</h2>
        {lodging?.image && failedImage !== lodging.image ? (
          <Image
            unoptimized
            className="document-property-photo"
            src={lodging.image}
            alt={`Foto de ${lodging.name}`}
            width={720}
            height={300}
            loading="eager"
            onError={() => setFailedImage(lodging.image)}
          />
        ) : (
          <div className="document-photo-unavailable">
            Fotografía no disponible
          </div>
        )}
        {!!lodging?.amenities?.length && (
          <div className="document-amenities">
            <h3>Servicios incluidos</h3>
            <div className="listing-amenities" aria-label="Servicios incluidos">
              {lodging.amenities.map((amenity) => (
                <span key={amenity}>{amenity}</span>
              ))}
            </div>
          </div>
        )}
      </section>
      <section className="document-section">
        <h2>Estancia</h2>
        <dl className="document-data">
          <div>
            <dt>Entrada</dt>
            <dd>
              {fullDate(r.checkIn)}
              {lodging?.checkInTime && (
                <small>Desde las {lodging.checkInTime}</small>
              )}
            </dd>
          </div>
          <div>
            <dt>Salida</dt>
            <dd>
              {fullDate(r.checkOut)}
              {lodging?.checkOutTime && (
                <small>Hasta las {lodging.checkOutTime}</small>
              )}
            </dd>
          </div>
          <div>
            <dt>Duración</dt>
            <dd>{nights(r.checkIn, r.checkOut)} noches</dd>
          </div>
          <div>
            <dt>Llegada prevista</dt>
            <dd>{r.arrivalTime || "Sin registrar"}</dd>
          </div>
        </dl>
      </section>
      <section className="document-section">
        <h2>Titular de la reserva</h2>
        <dl className="document-data">
          <div>
            <dt>Nombre</dt>
            <dd>{contact?.name ?? r.guestName}</dd>
          </div>
          <div>
            <dt>Documento</dt>
            <dd>
              {[contact?.documentType, contact?.document]
                .filter(Boolean)
                .join(" · ") || "Sin registrar"}
            </dd>
          </div>
          <div>
            <dt>Correo electrónico</dt>
            <dd>{contact?.email || "Sin registrar"}</dd>
          </div>
          <div>
            <dt>Teléfono</dt>
            <dd>{contact?.phone || "Sin registrar"}</dd>
          </div>
        </dl>
      </section>
      <section className="document-section document-guests">
        <h2>Huéspedes</h2>
        <ReservationTravelers reservation={r} layout="table" />
      </section>
      <section className="document-section">
        <h2>Información para tu llegada</h2>
        <p>
          {lodging?.arrivalInstructions ||
            "Contacta con el alojamiento para coordinar la entrega de llaves y confirmar las indicaciones de acceso."}
        </p>
        {!!lodging?.rules?.length && (
          <ul className="document-rules">
            {lodging.rules.map((rule, i) => (
              <li key={i}>{rule}</li>
            ))}
          </ul>
        )}
      </section>
      {notes && (
        <section className="document-section">
          <h2>Observaciones</h2>
          <p className="document-notes">{notes}</p>
        </section>
      )}
      <footer className="document-footer">
        Resumen de reserva · Código {r.code}. Este documento no acredita pagos.
        {link && (
          <p>
            Enlace de tu reserva: <a href={link.url}>{link.url}</a>
          </p>
        )}
      </footer>
    </article>
  );
}
