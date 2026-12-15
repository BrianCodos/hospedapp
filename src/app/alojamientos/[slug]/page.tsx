import {
  readSearchContext,
  searchContextQuery,
  type SearchParams,
} from "@/lib/catalog/search-context";
import { Container } from "@/components/layout/container";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  BedDouble,
  UsersRound,
  Check,
  ArrowUpRight,
  Bath,
  House,
  KeyRound,
  Coffee,
  ShieldCheck,
  Clock3,
  LogIn,
  LogOut,
  CigaretteOff,
  PartyPopper,
  PawPrint,
  UserRoundX,
} from "lucide-react";
import { listProperties } from "@/lib/server/catalog";
import { PropertyStars } from "@/components/marketing/property-stars";
export const dynamic = "force-dynamic";
import { ListingNavigation } from "@/components/marketing/listing-navigation";
import { ListingDescription } from "@/components/marketing/listing-description";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { ListingGallery } from "@/components/marketing/listing-gallery";
import { ListingEstimator } from "@/components/marketing/listing-estimator";
import { AmenityIcon } from "@/components/marketing/amenity-icon";
import { PropertyCard } from "@/components/marketing/property-card";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const stays = await listProperties();
  const stay = stays.find((s) => s.slug === slug);
  return { title: stay?.name || "Alojamiento" };
}
export default async function StayPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const searchContext = readSearchContext(await searchParams);
  const searchQuery = searchContextQuery(searchContext);
  const { slug } = await params;
  const stays = await listProperties();
  const stay = stays.find((s) => s.slug === slug);
  if (!stay) notFound();
  return (
    <div className="marketing-site">
      <a href="#listing-main" className="skip-link">
        Saltar al alojamiento
      </a>
      <SiteHeader />
      <Container as="main" className="listing-page" id="listing-main">
        <div className="catalog-heading">
          <Link href="/alojamientos">Alojamientos</Link>
          <span>/</span>
          <Link
            href={`/alojamientos?destino=${encodeURIComponent(stay.destination)}`}
          >
            {stay.destination}
          </Link>
          <span>/</span>
          <span>{stay.name}</span>
        </div>
        <div className="listing-title">
          <div>
            <div className="listing-heading-row">
              <h1>{stay.name}</h1>
              <PropertyStars value={stay.stars} />
            </div>
          </div>
        </div>
        <ListingGallery name={stay.name} photos={stay.gallery} />
        <ListingNavigation name={stay.name} />
        <div className="listing-body">
          <div className="listing-main-column">
            <section className="listing-introduction" id="espacio">
              <h2>
                {stay.category}{" "}
                {stay.category === "Apartamento" ? "entero" : "entera"} en{" "}
                {stay.destination}
              </h2>
              <div className="listing-capacity">
                <span>
                  <UsersRound size={16} />
                  {stay.guests} huéspedes
                </span>
                <span>
                  <BedDouble size={16} />
                  {stay.bedrooms}{" "}
                  {stay.bedrooms === 1 ? "habitación" : "habitaciones"}
                </span>
                <span>
                  {stay.beds} {stay.beds === 1 ? "cama" : "camas"}
                </span>
                <span>
                  <Bath size={16} />
                  {stay.bathrooms} {stay.bathrooms === 1 ? "baño" : "baños"}
                </span>
              </div>
            </section>
            <section className="listing-highlights">
              <div>
                <House size={23} />
                <span>
                  <h3>Un espacio para ti</h3>
                  <p>Alojamiento completo para hasta {stay.guests} personas.</p>
                </span>
              </div>
              <div>
                <KeyRound size={23} />
                <span>
                  <h3>Una llegada con todo claro</h3>
                  <p>
                    Consulta las indicaciones después de verificar tu reserva.
                  </p>
                </span>
              </div>
              <div>
                <Coffee size={23} />
                <span>
                  <h3>{stay.highlight}</h3>
                  <p>
                    Un concepto pensado para disfrutar la estancia a tu ritmo.
                  </p>
                </span>
              </div>
            </section>
            <ListingDescription stay={stay} />
            <section className="listing-section" id="servicios">
              <h2>Lo que ofrece este lugar</h2>
              <div className="listing-amenities">
                {stay.amenities.map((a) => (
                  <span key={a}>
                    <AmenityIcon name={a} />
                    {a}
                  </span>
                ))}
              </div>
            </section>
          </div>
          <div className="listing-side-column">
            <ListingEstimator
              key={`${stay.slug}-${searchQuery}`}
              initialSearch={searchContext}
              propertySlug={stay.slug}
              propertyName={stay.name}
              rate={stay.nightlyRate}
              cleaning={stay.cleaningFee}
              maxGuests={stay.guests}
            />
          </div>
        </div>
        <section
          className="listing-section listing-restrictions"
          aria-labelledby="restrictions-title"
        >
          <h2 id="restrictions-title">Lo que no está permitido</h2>
          <ul>
            <li>
              <CigaretteOff size={24} aria-hidden="true" />
              <span>Fumar</span>
            </li>
            <li>
              <PawPrint size={24} aria-hidden="true" />
              <span>Tener mascotas</span>
            </li>
            <li>
              <UserRoundX size={24} aria-hidden="true" />
              <span>Ingresar invitados no registrados</span>
            </li>
          </ul>
        </section>
        <section className="listing-section" id="ubicacion">
          <h2>Dónde te alojarías</h2>
          <div className="property-location-grid">
            <div className="property-practical">
              <h3>
                {stay.destination}, {stay.region}
              </h3>
              <p>{stay.area}</p>
              <dl>
                <div>
                  <dt>Alojamiento</dt>
                  <dd>
                    {stay.category}{" "}
                    {stay.category === "Apartamento" ? "completo" : "completa"}
                  </dd>
                </div>
                <div>
                  <dt>Capacidad</dt>
                  <dd>Hasta {stay.guests} huéspedes</dd>
                </div>
                <div>
                  <dt>Distribución</dt>
                  <dd>
                    {stay.bedrooms}{" "}
                    {stay.bedrooms === 1 ? "habitación" : "habitaciones"} ·{" "}
                    {stay.bathrooms} {stay.bathrooms === 1 ? "baño" : "baños"}
                  </dd>
                </div>
                <div>
                  <dt>Entrada / salida</dt>
                  <dd>15:00 / 11:00</dd>
                </div>
              </dl>
              <p>
                La dirección y las indicaciones de acceso se comparten con los
                detalles de tu estancia.
              </p>
            </div>
            <div
              className="property-map"
              role="img"
              aria-label={`Mapa ilustrativo de la zona de ${stay.destination}, sin ubicación exacta`}
            >
              <svg
                viewBox="0 0 600 360"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <rect width="600" height="360" fill="#e9eee3" />
                <path
                  d="M0 60 Q140 160 260 40 T600 80 L600 0H0Z"
                  fill="#d5e1cb"
                />
                <path
                  d="M400 0Q280 150 420 210T500 360"
                  fill="none"
                  stroke="#b9d8da"
                  strokeWidth="36"
                />
                <g stroke="#fffdf5" strokeWidth="16" fill="none">
                  <path d="M-20 290L620 60M80 -20L240 380M300 -20L480 380M-10 100L610 270" />
                </g>
                <g stroke="#d4dbc9" strokeWidth="2" fill="none">
                  <path d="M-20 290L620 60M80 -20L240 380M300 -20L480 380M-10 100L610 270" />
                </g>
              </svg>
              <div className="map-pin-label">
                <MapPin size={30} />
                <strong>{stay.destination}</strong>
              </div>
              <span className="map-caption">Vista ilustrativa de la zona</span>
            </div>
          </div>
        </section>
        <section className="listing-section">
          <h2>Antes de tu estancia</h2>
          <div className="listing-rules">
            <article>
              <Clock3 size={21} />
              <h3>Normas del alojamiento</h3>
              <ul>
                {stay.rules.map((rule) => (
                  <li key={rule}>
                    {(() => {
                      const Icon = /entrada/i.test(rule)
                        ? LogIn
                        : /salida/i.test(rule)
                          ? LogOut
                          : /huéspedes/i.test(rule)
                            ? UsersRound
                            : /fiestas/i.test(rule)
                              ? PartyPopper
                              : /fumar/i.test(rule)
                                ? CigaretteOff
                                : Check;
                      return <Icon size={16} aria-hidden />;
                    })()}
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </article>
            <article>
              <ShieldCheck size={21} />
              <h3>Seguridad del alojamiento</h3>
              <p>
                Los equipos de seguridad, la accesibilidad y las condiciones del
                lugar están pendientes de verificar para un alojamiento real.
              </p>
            </article>
            <article>
              <House size={21} />
              <h3>Condiciones de reserva</h3>
              <p>
                La política de cancelación está pendiente. Enviar una solicitud
                no bloquea fechas, no realiza cobros ni confirma una reserva.
              </p>
            </article>
          </div>
        </section>
        <section className="listing-section">
          <div className="listing-related-heading">
            <h2>Otros espacios para descubrir</h2>
            <Link href="/alojamientos">
              Ver los {stays.length} alojamientos
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="property-grid listing-related-grid">
            {stays
              .filter((s) => s.slug !== stay.slug)
              .slice(0, 5)
              .map((s) => (
                <PropertyCard key={s.slug} stay={s} searchQuery={searchQuery} />
              ))}
          </div>
        </section>
      </Container>
      <SiteFooter />
    </div>
  );
}
