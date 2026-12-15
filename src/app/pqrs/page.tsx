import { Container } from "@/components/layout/container";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { ContactForm } from "@/components/marketing/contact-form";
export const metadata = { title: "PQRS y atención · Hospedapp" };
export default function PqrsPage() {
  return (
    <div className="marketing-site">
      <SiteHeader />
      <Container as="main" className="contact-page">
        <div className="contact-intro">
          <span className="section-kicker">Estamos para escucharte</span>
          <h1>
            Tu mensaje
            <br />
            tiene un lugar.
          </h1>
          <p>
            Envía una petición, queja, reclamo o sugerencia. También puedes
            solicitar información, actualización o eliminación de tus datos
            personales.
          </p>
          <p>
            Describe lo ocurrido e incluye el código de reserva si está
            relacionado con una estancia. Al enviar obtendrás una referencia
            para identificar tu solicitud.
          </p>
        </div>
        <section className="contact-panel">
          <h2>PQRS</h2>
          <ContactForm kind="pqrs" />
        </section>
      </Container>
      <SiteFooter />
    </div>
  );
}
