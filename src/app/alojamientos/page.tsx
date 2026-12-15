import {
  readSearchContext,
  searchContextQuery,
} from "@/lib/catalog/search-context";
import { Container } from "@/components/layout/container";
import Link from "next/link";
import { destinationOptions } from "@/lib/catalog/destinations";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { PropertyCard } from "@/components/marketing/property-card";
import { StaySearch } from "@/components/marketing/stay-search";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { listProperties } from "@/lib/server/catalog";
export const dynamic = "force-dynamic";
export const metadata = { title: "Alojamientos" };
export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const p = await searchParams;
  const searchQuery = searchContextQuery(readSearchContext(p));
  const stays = await listProperties();
  const destinations = destinationOptions(stays.map((s) => s.destination));
  const categories = [...new Set(stays.map((s) => s.category))];
  const maxGuests = Math.max(1, ...stays.map((s) => s.guests));
  const destination = destinations.find((d) => d === p.destino) || "";
  const category = categories.find((category) => category === p.tipo) || "";
  const parsed = Number(p.huespedes);
  const guests =
    Number.isInteger(parsed) && parsed >= 1 && parsed <= maxGuests ? parsed : 1;
  const childValue = Number(p.ninos);
  const children =
    Number.isInteger(childValue) && childValue >= 0 && childValue < guests
      ? childValue
      : 0;
  const dateValue = (value: unknown) =>
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value))
      ? value
      : "";
  const checkIn = dateValue(p.entrada);
  const checkOut = dateValue(p.salida) > checkIn ? dateValue(p.salida) : "";
  const filtered = stays.filter(
    (s) =>
      (!destination || s.destination === destination) &&
      (!category || s.category === category) &&
      s.guests >= guests,
  );
  return (
    <div className="marketing-site">
      <SiteHeader />
      <Container as="main" className="catalog-main">
        <div className="catalog-heading">
          <Link href="/">Inicio</Link>
          <span>/</span>
          <span>Alojamientos</span>
        </div>
        <StaySearch
          key={`${destination}-${category}-${guests}-${children}-${checkIn}-${checkOut}`}
          destinationOptions={destinations}
          capacityLimit={maxGuests}
          destination={destination}
          category={category}
          guests={String(guests - children)}
          childrenCount={children}
          checkIn={checkIn}
          checkOut={checkOut}
        />
        <div className="catalog-title">
          <div>
            <h1>
              {destination
                ? `Un lugar en ${destination}.`
                : "Encuentra tu lugar."}
            </h1>
          </div>
          <span>
            {filtered.length}{" "}
            {filtered.length === 1 ? "alojamiento" : "alojamientos"} en la
            colección
          </span>
        </div>
        <p className="catalog-note">
          Los filtros muestran destino y capacidad, no disponibilidad para
          fechas concretas.
        </p>
        {filtered.length ? (
          <div className="property-grid">
            {filtered.map((stay) => (
              <PropertyCard
                key={stay.slug}
                stay={stay}
                searchQuery={searchQuery}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No hay espacios con esos filtros"
            description="Prueba con otro destino o un número menor de huéspedes."
            action={
              <Button asChild variant="secondary">
                <Link href="/alojamientos">Ver toda la colección</Link>
              </Button>
            }
          />
        )}
      </Container>
      <SiteFooter />
    </div>
  );
}
