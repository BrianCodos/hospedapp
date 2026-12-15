import Link from "next/link";
import { ArrowUpRight, BedDouble, UsersRound } from "lucide-react";
import type { Stay } from "@/lib/catalog/properties";
import { PropertyStars } from "./property-stars";
import { StayImage } from "./stay-image";
export function PropertyCard({
  stay,
  searchQuery = "",
}: {
  stay: Stay;
  searchQuery?: string;
}) {
  const href = `/alojamientos/${stay.slug}${searchQuery ? `?${searchQuery}` : ""}`;
  return (
    <article className="property-card">
      <Link
        href={href}
        className="property-photo-link"
        aria-label={`Conocer ${stay.name}`}
      >
        <StayImage
          src={stay.image}
          alt={`Imagen de referencia para ${stay.name}`}
        />
        <span className="property-photo-tag">{stay.category}</span>
        <span className="property-photo-arrow">
          <ArrowUpRight size={20} />
        </span>
      </Link>
      <div className="property-card-info">
        <span className="property-location">
          {stay.destination}, {stay.region}
        </span>
        <h3>
          <Link href={href}>{stay.name}</Link>
        </h3>
        <PropertyStars value={stay.stars} />
        <p>{stay.highlight}</p>
        <div className="property-features">
          <span>
            <BedDouble size={15} />
            {stay.bedrooms}{" "}
            {stay.bedrooms === 1 ? "habitación" : "habitaciones"}
          </span>
          <span>
            <UsersRound size={15} />
            Hasta {stay.guests} huéspedes
          </span>
        </div>
      </div>
    </article>
  );
}
