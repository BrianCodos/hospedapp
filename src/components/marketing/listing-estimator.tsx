"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Calculator, Info, Ticket } from "lucide-react";
import { FamilySelector } from "./family-selector";
import { RequestForm } from "./request-form";
import { Button } from "@/components/ui/button";
import { estimateStay, type Estimate } from "@/lib/catalog/estimate";
import type { SearchContext } from "@/lib/catalog/search-context";
import { formatMoney } from "@/lib/catalog/money";
export function ListingEstimator({
  propertySlug,
  propertyName,
  rate,
  cleaning,
  maxGuests,
  initialSearch,
}: {
  propertySlug: string;
  propertyName: string;
  rate: number;
  cleaning: number;
  maxGuests: number;
  initialSearch?: SearchContext;
}) {
  const [checkIn, setCheckIn] = useState(initialSearch?.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(initialSearch?.checkOut ?? "");
  const [adults, setAdults] = useState(initialSearch?.adults ?? 1);
  const [childrenAges, setChildrenAges] = useState<(number | null)[]>(() =>
    Array(initialSearch?.children ?? 0).fill(null),
  );
  const guests = adults + childrenAges.length;
  const [result, setResult] = useState<Estimate | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestVersion, setRequestVersion] = useState(0);
  const [error, setError] = useState("");
  function invalidate() {
    setResult(null);
    setError("");
  }
  function calculate(e: FormEvent) {
    e.preventDefault();
    if (guests > maxGuests) {
      setError(
        `Este alojamiento admite hasta ${maxGuests} personas. Ajusta los huéspedes o elige otro espacio.`,
      );
      return;
    }
    const next = estimateStay(checkIn, checkOut, rate, cleaning);
    if (!next) {
      setResult(null);
      setError("Elige una entrada y una salida válidas, entre 1 y 90 noches.");
      return;
    }
    setError("");
    setResult(next);
    setRequestVersion((v) => v + 1);
    setRequestOpen(true);
  }
  return (
    <aside className="listing-estimator">
      <div className="estimate-label">
        <Calculator size={14} />
        Calcula tu estancia
      </div>
      <div className="listing-price">
        <strong>{formatMoney(rate)}</strong>
        <span>EUR / noche</span>
      </div>
      <p className="estimate-price-note">Precio por noche en euros.</p>
      <form onSubmit={calculate}>
        <div className="estimate-dates">
          <label>
            Entrada
            <input
              type="date"
              aria-label="Entrada"
              value={checkIn}
              onChange={(e) => {
                setCheckIn(e.target.value);
                invalidate();
              }}
              required
            />
          </label>
          <label>
            Salida
            <input
              type="date"
              aria-label="Salida"
              value={checkOut}
              min={checkIn || undefined}
              onChange={(e) => {
                setCheckOut(e.target.value);
                invalidate();
              }}
              required
            />
          </label>
        </div>
        {guests > maxGuests && (
          <p role="alert" className="form-error">
            Tu búsqueda incluye {guests} huéspedes y este alojamiento admite{" "}
            {maxGuests}.
          </p>
        )}
        <FamilySelector
          adults={adults}
          ages={childrenAges}
          capacity={maxGuests}
          onChange={(count, ages) => {
            setAdults(count);
            setChildrenAges(ages);
            invalidate();
          }}
        />
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <Button className="full-width" type="submit">
          Solicitar reserva
        </Button>
      </form>
      {result && (
        <div className="estimate-result" role="status">
          <div>
            <span>
              {formatMoney(rate)} × {result.nights} noches
            </span>
            <span>{formatMoney(result.subtotal)}</span>
          </div>
          <div>
            <span>Limpieza</span>
            <span>{formatMoney(result.cleaning)}</span>
          </div>
          <div className="estimate-total">
            <strong>Total estimado</strong>
            <strong>{formatMoney(result.total)}</strong>
          </div>
          <small>
            {guests} {guests === 1 ? "huésped" : "huéspedes"}. No es una
            cotización ni valida disponibilidad.
          </small>
        </div>
      )}
      {result && (
        <RequestForm
          key={requestVersion}
          open={requestOpen}
          onClose={() => setRequestOpen(false)}
          propertySlug={propertySlug}
          propertyName={propertyName}
          checkIn={checkIn}
          checkOut={checkOut}
          guests={guests}
          adults={adults}
          childrenAges={childrenAges as number[]}
          total={result.total}
        />
      )}
      <p className="estimate-notice">
        <Info size={14} />
        No se realiza ningún cobro ni se crea una reserva.
      </p>
      <Link className="estimate-existing" href="/mi-reserva">
        <Ticket size={15} />
        Ya tengo una reserva
      </Link>
    </aside>
  );
}
