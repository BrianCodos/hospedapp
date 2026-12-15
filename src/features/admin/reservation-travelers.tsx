"use client";
import {
  ColumnFilter,
  FilterResults,
  useColumnFilters,
} from "@/components/tables/column-filters";
import type { Reservation } from "@/lib/reservations/types";
export function ReservationTravelers({
  reservation: r,
  layout = "cards",
}: {
  reservation: Reservation;
  layout?: "cards" | "table";
}) {
  const filters = useColumnFilters();
  const matches = (person: NonNullable<Reservation["travelers"]>[number]) =>
    filters.matches({
      name: person.name,
      type: person.type === "child" ? `Niño ${person.age} años` : "Adulto",
      document: `${person.documentType || "Sin tipo"} ${person.document || "Sin registrar"}`,
      nationality: person.nationality || "Sin registrar",
      contact: `${person.email || ""} ${person.phone || ""}`,
    });
  return (
    <div className="reservation-travelers">
      <p>
        {r.guests} {r.guests === 1 ? "huésped" : "huéspedes"}
        {r.adults !== undefined && r.children !== undefined
          ? ` · ${r.adults} ${r.adults === 1 ? "adulto" : "adultos"} · ${r.children} ${r.children === 1 ? "niño" : "niños"}`
          : " · Desglose no registrado"}
      </p>
      {r.holderTravels !== undefined && (
        <p>
          El titular {r.holderTravels ? "también se hospeda" : "no se hospeda"}.
        </p>
      )}
      {r.travelers?.length && layout === "table" ? (
        <div
          className="traveler-table-wrap"
          role="region"
          aria-label="Listado de huéspedes"
          tabIndex={0}
        >
          {filters.active && (
            <FilterResults
              count={r.travelers.filter(matches).length}
              total={r.travelers.length}
              onClear={filters.clear}
            />
          )}
          <table className="document-travelers-table">
            <caption className="sr-only">
              Huéspedes e identificaciones de la reserva
            </caption>
            <colgroup>
              <col className="guest-name-col" />
              <col className="guest-age-col" />
              <col className="guest-id-col" />
              <col className="guest-nationality-col" />
              <col className="guest-contact-col" />
            </colgroup>
            <thead>
              <tr>
                {[
                  { key: "name", label: "Huésped" },
                  { key: "type", label: "Tipo / edad" },
                  { key: "document", label: "Identificación" },
                  { key: "nationality", label: "Nacionalidad" },
                  { key: "contact", label: "Contacto" },
                ].map((column) => (
                  <th scope="col" key={column.key}>
                    <ColumnFilter
                      label={column.label}
                      value={filters.values[column.key]}
                      onChange={(value) => filters.set(column.key, value)}
                    />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {r.travelers.map((person, index) => (
                <tr
                  key={index}
                  className={matches(person) ? undefined : "table-filtered-out"}
                >
                  <th scope="row">{person.name}</th>
                  <td>
                    {person.type === "child"
                      ? `Niño · ${person.age} años`
                      : "Adulto"}
                  </td>
                  <td>
                    <span className="traveler-document-type">
                      {person.documentType || "Sin tipo"}
                    </span>
                    <strong>{person.document || "Sin registrar"}</strong>
                  </td>
                  <td>{person.nationality || "Sin registrar"}</td>
                  <td>
                    {person.email && <span>{person.email}</span>}
                    {person.phone && <span>{person.phone}</span>}
                    {!person.email && !person.phone && "—"}
                  </td>
                </tr>
              ))}
              {!r.travelers.some(matches) && (
                <tr className="table-no-results">
                  <td colSpan={5}>
                    No hay huéspedes que coincidan con los filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : r.travelers?.length ? (
        <ol className="traveler-records">
          {r.travelers.map((person, index) => (
            <li key={index}>
              <div className="traveler-record-heading">
                <strong>{person.name}</strong>
                <span>
                  {person.type === "child"
                    ? `Niño · ${person.age} años`
                    : "Adulto"}
                </span>
              </div>
              <dl>
                <div>
                  <dt>Documento</dt>
                  <dd>
                    {[person.documentType, person.document]
                      .filter(Boolean)
                      .join(" · ") || "Sin registrar"}
                  </dd>
                </div>
                <div>
                  <dt>Nacionalidad</dt>
                  <dd>{person.nationality || "Sin registrar"}</dd>
                </div>
                {person.email && (
                  <div>
                    <dt>Correo</dt>
                    <dd>{person.email}</dd>
                  </div>
                )}
                {person.phone && (
                  <div>
                    <dt>Teléfono</dt>
                    <dd>{person.phone}</dd>
                  </div>
                )}
              </dl>
            </li>
          ))}
        </ol>
      ) : (
        <p>Datos individuales pendientes de registrar.</p>
      )}
    </div>
  );
}
