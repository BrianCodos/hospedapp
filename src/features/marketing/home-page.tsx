import { ArticleCard } from "@/components/marketing/article-card";
import { articles } from "@/lib/editorial/articles";
import { Container } from "@/components/layout/container";
import { ReservationLookup } from "@/components/marketing/reservation-lookup";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Ticket } from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { PropertyCard } from "@/components/marketing/property-card";
import { StayImage } from "@/components/marketing/stay-image";
import { StaySearch } from "@/components/marketing/stay-search";
import {
  featuredDestinations,
  destinationOptions,
} from "@/lib/catalog/destinations";
import type { Stay } from "@/lib/catalog/properties";
export function MarketingHome({ stays }: { stays: Stay[] }) {
  return (
    <div className="marketing-site">
      <a href="#site-main" className="skip-link">
        Saltar al contenido
      </a>
      <SiteHeader />
      <main id="site-main">
        <Container className="home-search-wrap">
          <p className="home-search-headline">
            Tú traes los sueños,
            <br />
            <span>nosotros el lugar para cumplirlos.</span>
          </p>
          <StaySearch
            destinationOptions={destinationOptions(
              stays.map((s) => s.destination),
            )}
            capacityLimit={Math.max(1, ...stays.map((s) => s.guests))}
          />
          <div className="search-under">
            <Link href="/mi-reserva">
              <Ticket size={14} />
              ¿Ya tienes reserva? Consúltala aquí
              <ArrowRight size={14} />
            </Link>
          </div>
        </Container>
        <Container
          as="section"
          id="destinos"
          className="spain-destinations"
          aria-labelledby="destinations-title"
        >
          <div className="destination-heading">
            <div>
              <h1 id="destinations-title">Tu próximo destino empieza aquí.</h1>
            </div>
          </div>
          <div className="city-card-grid">
            {featuredDestinations.map((city, index) => (
              <Link
                className="city-card"
                key={city.name}
                href={`/alojamientos?destino=${encodeURIComponent(city.name)}`}
                aria-label={`Explorar alojamientos en ${city.name}`}
              >
                <StayImage
                  src={`https://images.unsplash.com/${city.image}?auto=format&fit=crop&w=700&q=85`}
                  alt={`Vista de ${city.name}, España`}
                  preload={index === 0}
                  sizes="(max-width: 600px) 72vw, (max-width: 1000px) 33vw, 20vw"
                />
                <div className="city-card-content">
                  <h2>{city.name}</h2>
                  <p>{city.hint}</p>
                  <span>
                    <ArrowUpRight size={20} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
        <Container
          as="section"
          id="coleccion"
          className="marketing-section collection-section"
        >
          <div className="marketing-section-heading">
            <div>
              <h2>Top Alojamientos</h2>
            </div>
            <div>
              <Link href="/alojamientos" className="editorial-link">
                Ver alojamientos
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
          <div className="property-grid">
            {stays.slice(0, 3).map((stay) => (
              <PropertyCard key={stay.slug} stay={stay} />
            ))}
          </div>
        </Container>
        <Container
          as="section"
          className="reservation-lookup-section"
          aria-label="Consulta de reservas"
        >
          <ReservationLookup />
        </Container>
        <Container
          as="section"
          id="articulos"
          className="marketing-section"
          aria-labelledby="travel-articles-title"
        >
          <div className="marketing-section-heading">
            <div>
              <h2 id="travel-articles-title">Ideas para tu próximo viaje</h2>
              <p>
                Descubre lugares, tradiciones y planes que merecen una escapada.
              </p>
            </div>
            <Link className="editorial-link" href="/blog">
              Ver todos los artículos <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="travel-editorial-grid">
            <ArticleCard article={articles[0]} featured />
            <div className="travel-editorial-side">
              <span className="travel-editorial-label">Sigue explorando</span>
              {articles.slice(1).map((article) => (
                <ArticleCard key={article.slug} article={article} />
              ))}
            </div>
          </div>
        </Container>
        <section className="faq-band" aria-labelledby="faq-title">
          <Container className="faq-section">
            <div className="faq-intro">
              <span>Preguntas frecuentes</span>
              <h2 id="faq-title">Sabemos que puedes tener dudas.</h2>
              <p>Aquí, algunas de las preguntas y sus respuestas.</p>
            </div>
            <div>
              <details>
                <summary>
                  ¿Puedo reservar un alojamiento desde esta web?
                </summary>
                <p>
                  Puedes explorar alojamientos y enviar una solicitud con tus
                  fechas. La solicitud no confirma la reserva ni realiza cobros.
                </p>
              </details>
              <details>
                <summary>¿Qué necesito para consultar mi reserva?</summary>
                <p>
                  Encontrarás el acceso a tu estancia en la sección Mi reserva.
                </p>
              </details>
              <details>
                <summary>¿Consultar confirma o modifica mi reserva?</summary>
                <p>
                  No. La consulta muestra el estado que ya existe. Una reserva
                  pendiente seguirá pendiente.
                </p>
              </details>
              <details>
                <summary>¿En qué moneda se muestran los precios?</summary>
                <p>
                  Los precios se muestran en euros (EUR). En la ficha puedes
                  consultar la tarifa por noche y el total estimado para las
                  fechas que elijas.
                </p>
              </details>
              <details>
                <summary>¿Puedo viajar con niños?</summary>
                <p>
                  Sí. Indica los adultos y los niños que te acompañan, junto con
                  sus edades, al solicitar tu estancia. El grupo completo debe
                  respetar la capacidad del alojamiento.
                </p>
              </details>
              <details>
                <summary>¿Enviar una solicitud tiene algún cobro?</summary>
                <p>
                  No. El formulario envía tu solicitud al equipo de Hospedapp.
                  No realiza pagos ni bloquea fechas.
                </p>
              </details>
              <details>
                <summary>¿Cómo puedo ofrecer mi inmueble a Hospedapp?</summary>
                <p>
                  Completa el formulario de{" "}
                  <Link href="/administrar-mi-inmueble">
                    Administrar mi inmueble
                  </Link>{" "}
                  con tus datos y la información inicial de la propiedad. La
                  solicitud llegará al equipo para su evaluación.
                </p>
              </details>
              <details>
                <summary>
                  ¿Dónde puedo enviar una petición, queja o sugerencia?
                </summary>
                <p>
                  Utiliza nuestro{" "}
                  <Link href="/pqrs">formulario de PQRS y atención</Link>. Allí
                  también puedes enviar solicitudes relacionadas con tus datos
                  personales.
                </p>
              </details>
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
