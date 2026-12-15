import { Container } from "@/components/layout/container";
import Link from "next/link";
import { ArrowUpRight, Compass, Heart, KeyRound } from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { StayImage } from "@/components/marketing/stay-image";
import { Button } from "@/components/ui/button";
export const metadata = { title: "Nosotros · Hospedapp" };
export default function AboutPage() {
  return (
    <div className="marketing-site">
      <SiteHeader />
      <Container as="main" className="about-page">
        <section className="about-hero">
          <div>
            <h1>
              El viaje empieza
              <br />
              con sentirse bien recibido.
            </h1>

            <Button asChild>
              <Link href="/alojamientos">
                Encuentra tu lugar <ArrowUpRight size={18} />
              </Link>
            </Button>
          </div>
          <div className="about-photo">
            <StayImage
              src="https://images.unsplash.com/photo-1622150314724-c834224debf4?auto=format&fit=crop&w=1200&q=85"
              alt="Una cabaña entre montañas y naturaleza"
              preload
              sizes="(max-width: 760px) 100vw, 50vw"
            />
          </div>
        </section>
        <section className="about-values">
          <div>
            <Compass />
            <h2>Colombia, a tu manera</h2>
            <p>
              Ciudad, montaña o mar. Diferentes espacios para distintos ritmos
              de viaje.
            </p>
          </div>
          <div>
            <Heart />
            <h2>El lugar importa</h2>
            <p>
              La luz, los materiales y los pequeños detalles también son parte
              de una buena estancia.
            </p>
          </div>
          <div>
            <KeyRound />
            <h2>Todo en su lugar</h2>
            <p>
              Los detalles de tu alojamiento, las fechas y las indicaciones de
              llegada, reunidos en una sola vista.
            </p>
          </div>
        </section>
      </Container>
      <SiteFooter />
    </div>
  );
}
