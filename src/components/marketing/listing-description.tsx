"use client";
import { RichDescription } from "./rich-description";
import { useId, useState } from "react";
import type { Stay } from "@/lib/catalog/properties";
export function ListingDescription({ stay }: { stay: Stay }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <section className="listing-section">
      <h2>Acerca de este espacio</h2>
      <div
        id={id}
        className={
          expanded ? "property-description expanded" : "property-description"
        }
      >
        <RichDescription
          content={stay.descriptionRich}
          fallback={stay.description}
        />
        <p>
          En {stay.area}, {stay.destination}, {stay.name} ofrece un alojamiento
          completo para hasta {stay.guests} personas. Su distribución cuenta con{" "}
          {stay.bedrooms} {stay.bedrooms === 1 ? "habitación" : "habitaciones"},{" "}
          {stay.beds} {stay.beds === 1 ? "cama" : "camas"} y {stay.bathrooms}{" "}
          {stay.bathrooms === 1 ? "baño" : "baños"}, para organizar tu estancia
          con claridad desde el primer momento.
        </p>
        <p>
          Durante tu visita tendrás a tu disposición{" "}
          {stay.amenities.join(", ").toLocaleLowerCase("es")}. Consulta los
          servicios y las normas de la propiedad para elegir el espacio que
          mejor se adapte a tu viaje.
        </p>
        <p>
          Hospedapp administra este alojamiento. Puedes indicar tus fechas y las
          personas que te acompañan para enviar una solicitud; los detalles de
          llegada se consultan con tu reserva.
        </p>
      </div>
      <button
        className="description-toggle"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "Ver menos" : "Ver más"}
      </button>
    </section>
  );
}
