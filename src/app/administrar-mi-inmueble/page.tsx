import { Container } from "@/components/layout/container";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { ContactForm } from "@/components/marketing/contact-form";
export const metadata = { title: "Administrar mi inmueble · Hospedapp" };
export default function OwnerPage() {
  return (
    <div className="marketing-site">
      <SiteHeader />
      <Container as="main" className="contact-page">
        <div className="contact-intro">
          <span className="section-kicker">Para propietarios</span>
          <h1>
            Tu inmueble.
            <br />
            Un nuevo comienzo.
          </h1>
          <p>
            Cuéntanos sobre tu propiedad y cómo te gustaría aprovecharla. El
            equipo de Hospedapp podrá conocer tu caso y contactarte con la
            información que compartas.
          </p>
          <ol>
            <li>Comparte los datos iniciales de tu inmueble.</li>
            <li>Recibimos tu solicitud para evaluarla.</li>
            <li>Conversamos sobre las opciones de administración.</li>
          </ol>
          <p>
            Enviar este formulario no publica el inmueble ni constituye un
            contrato de administración.
          </p>
        </div>
        <section className="contact-panel">
          <h2>Administrar mi inmueble</h2>
          <ContactForm kind="owner" />
        </section>
      </Container>
      <SiteFooter />
    </div>
  );
}
