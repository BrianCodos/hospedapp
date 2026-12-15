import { Container } from "@/components/layout/container";
import Link from "next/link";
import {
  ArrowUpRight,
  Compass,
  Heart,
  KeyRound,
  Sprout,
  MessageCircle,
  House,
} from "lucide-react";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { StayImage } from "@/components/marketing/stay-image";
import { Button } from "@/components/ui/button";
export const metadata = {
  title: "Nosotros · Hospedapp",
  description:
    "Nuestra manera de entender la hospitalidad: lugares con sentido, información clara y atención cercana.",
};
const values = [
  {
    icon: Heart,
    title: "Hospitalidad con intención",
    text: "Queremos que cada decisión, desde cómo presentamos un espacio hasta cómo explicamos la llegada, haga que te sientas bien recibido.",
  },
  {
    icon: MessageCircle,
    title: "Claridad que da tranquilidad",
    text: "Creemos en hablar de forma sencilla: qué incluye una estancia, qué falta por confirmar y cuál es el siguiente paso.",
  },
  {
    icon: House,
    title: "Cuidar el lugar",
    text: "Un inmueble es parte de una vida y de un barrio. Nuestra forma de administrarlo parte del respeto por el espacio y por quienes lo rodean.",
  },
  {
    icon: Compass,
    title: "Cada viaje tiene su ritmo",
    text: "Hay quien llega para descubrir y quien busca parar. Nos mueve ayudar a encontrar un lugar que encaje con cada manera de viajar.",
  },
  {
    icon: KeyRound,
    title: "Lo sencillo, bien resuelto",
    text: "La tecnología tiene sentido cuando facilita las cosas. Aspiramos a reunir la información útil y quitar pasos que no aportan.",
  },
  {
    icon: Sprout,
    title: "Mejorar con cada estancia",
    text: "Escuchar, aprender y ajustar. Queremos crecer sin perder la atención a los pequeños detalles ni la cercanía con las personas.",
  },
];
export default function AboutPage() {
  return (
    <div className="marketing-site">
      <a className="skip-link" href="#about-main">
        Saltar al contenido
      </a>
      <SiteHeader />
      <Container
        as="main"
        className="about-page about-complete"
        id="about-main"
      >
        <section className="about-hero">
          <div>
            <span className="about-eyebrow">Somos Hospedapp</span>
            <h1>
              El viaje empieza
              <br />
              con sentirse bien recibido.
            </h1>
            <p>
              Tú traes los sueños. Nosotros queremos poner el lugar, el cuidado
              y la claridad para que puedas disfrutarlos.
            </p>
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
        <section className="about-purpose">
          <span className="about-eyebrow">Lo que nos mueve</span>
          <div>
            <h2>
              Un buen alojamiento no es solo donde duermes. Es desde donde
              empieza todo.
            </h2>
            <p>
              Una conversación que se alarga, un desayuno sin prisa, una ciudad
              por descubrir. Entendemos los alojamientos como espacios para
              vivir esos momentos, no solo como una dirección en el mapa.
            </p>
            <p>
              Hospedapp reúne la gestión de propiedades y la experiencia de
              quienes las visitan. Queremos acercar ambas partes con una idea
              sencilla: cuidar los espacios para cuidar mejor de las personas.
            </p>
          </div>
        </section>
        <section className="about-direction" aria-label="Misión y visión">
          <article>
            <span className="about-eyebrow">01 / Nuestra misión</span>
            <h2>Hacer que alojarse sea más sencillo y más humano.</h2>
            <p>
              Administrar espacios con atención al detalle y acompañar a los
              viajeros con información clara, procesos fáciles y una
              hospitalidad cercana. Dar a cada inmueble una forma de recibir que
              invite a volver.
            </p>
          </article>
          <article>
            <span className="about-eyebrow">02 / Nuestra visión</span>
            <h2>Crecer sin perder la forma de cuidar.</h2>
            <p>
              Aspiramos a ser una marca de referencia para quienes buscan una
              estancia con personalidad y para quienes quieren confiar el
              cuidado de su propiedad. Una red de lugares distintos, unidos por
              una misma manera de entender la hospitalidad.
            </p>
          </article>
        </section>
        <section className="about-manifesto">
          <span className="about-eyebrow">Nuestro manifiesto</span>
          <h2>
            Menos complicaciones.
            <br />
            Más ganas de quedarse.
          </h2>
          <ol>
            {[
              "Creemos en los lugares que te hacen sentir parte, aunque estés de paso.",
              "En la información clara antes de llegar y en los detalles que importan al quedarse.",
              "En escuchar a quien viaja y a quien confía su inmueble.",
              "En respetar los barrios, sus ritmos y las personas que los habitan.",
              "En usar la tecnología para acercarnos, no para poner distancia.",
              "En que la mejor estancia deja algo más que una buena fotografía.",
            ].map((line, index) => (
              <li key={line}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{line}</p>
              </li>
            ))}
          </ol>
          <p className="about-signature">
            Así queremos recibirte. Así queremos crecer.
          </p>
        </section>
        <section className="about-principles">
          <div className="about-section-heading">
            <span className="about-eyebrow">Nuestros valores</span>
            <h2>Lo que queremos que se note.</h2>
          </div>
          <div className="about-principle-grid">
            {values.map(({ icon: Icon, title, text }) => (
              <article key={title}>
                <Icon size={25} aria-hidden />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="about-together">
          <div>
            <span className="about-eyebrow">Dos maneras de empezar</span>
            <h2>
              Tu próximo capítulo
              <br />
              también tiene un lugar aquí.
            </h2>
          </div>
          <div>
            <article>
              <h3>Si vienes a descubrir</h3>
              <p>
                Explora los alojamientos, elige tus fechas y cuéntanos cómo
                imaginas tu estancia.
              </p>
              <Link href="/alojamientos">
                Quiero encontrar mi lugar <ArrowUpRight size={17} />
              </Link>
            </article>
            <article>
              <h3>Si tienes un inmueble</h3>
              <p>
                Cuéntanos sobre tu propiedad y lo que buscas. El primer paso es
                conocernos y entender cómo podemos ayudarte.
              </p>
              <Link href="/administrar-mi-inmueble">
                Hablemos de tu propiedad <ArrowUpRight size={17} />
              </Link>
            </article>
          </div>
        </section>
      </Container>
      <SiteFooter />
    </div>
  );
}
