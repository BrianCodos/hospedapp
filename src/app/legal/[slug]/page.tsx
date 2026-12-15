import { Container } from "@/components/layout/container";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
const documents: Record<
  string,
  { title: string; sections: { title: string; text: string }[] }
> = {
  privacidad: {
    title: "Tratamiento de datos personales",
    sections: [
      {
        title: "Información que compartes",
        text: "Los formularios solicitan nombre, correo y teléfono. Para administrar un inmueble, también se recogen ciudad, tipo de propiedad y mensaje. Las solicitudes de estancia incluyen el alojamiento, fechas, número de viajeros y edades de los niños. No envíes documentos de identidad, datos de pago ni información sensible en los mensajes.",
      },
      {
        title: "Para qué se utilizan",
        text: "Los datos permiten gestionar solicitudes de estancia, evaluar inmuebles para su administración y atender mensajes o PQRS. La autorización del formulario corresponde a esa finalidad; no incluye suscribirte a publicidad. La fecha y la versión de la autorización se conservan junto al mensaje.",
      },
      {
        title: "Tus derechos y cómo ejercerlos",
        text: "Puedes solicitar acceso, actualización o corrección de tus datos, información sobre su uso y prueba de autorización. También puedes pedir su supresión o revocar la autorización cuando proceda. Utiliza el formulario de PQRS y selecciona Datos personales. La verificación de identidad debe limitarse a lo necesario para proteger tu información.",
      },
      {
        title: "Conservación y acceso",
        text: "Los mensajes se conservan para tramitar la solicitud. El periodo de conservación, los proveedores que intervienen, las transferencias de información y los procedimientos de eliminación deben quedar definidos en la política operativa antes de la apertura del servicio.",
      },
      {
        title: "Responsable y contacto",
        text: "Hospedapp es el nombre mostrado por la plataforma. La razón social, NIT, dirección de notificación y correo del responsable están pendientes de incorporación. Esta versión debe completarse con esos datos y revisarse antes de recibir información de usuarios reales.",
      },
    ],
  },
  terminos: {
    title: "Términos de uso",
    sections: [
      {
        title: "Consulta de alojamientos",
        text: "La plataforma permite explorar inmuebles y enviar solicitudes. Los precios se expresan en euros (EUR). Las fechas elegidas no acreditan disponibilidad ni bloquean el calendario.",
      },
      {
        title: "Solicitudes y reservas",
        text: "Enviar una solicitud no confirma una reserva, no genera un cobro y no crea un contrato de hospedaje. El precio final, los cargos aplicables y las condiciones de pago, cancelación, modificación y reembolso deben comunicarse antes de contratar.",
      },
      {
        title: "Administración de inmuebles",
        text: "El formulario para propietarios inicia una conversación con Hospedapp. Su envío no publica la propiedad, no implica aceptación del inmueble y no constituye un contrato de administración.",
      },
      {
        title: "Uso del sitio y atención",
        text: "Comparte información correcta y utiliza los formularios únicamente para solicitudes relacionadas con el servicio. Puedes presentar peticiones, quejas, reclamos y sugerencias en el canal PQRS.",
      },
      {
        title: "Identificación del operador",
        text: "La razón social, NIT, domicilio, datos de contacto y registros turísticos aplicables están pendientes de incorporación. Las condiciones comerciales definitivas deben completarse antes de habilitar contratación o pagos.",
      },
    ],
  },
  cookies: {
    title: "Cookies y almacenamiento",
    sections: [
      {
        title: "Funcionamiento del sitio",
        text: "El sitio utiliza formularios y controles para facilitar la navegación y el envío de solicitudes. El área de administración guarda determinados contactos, reservas y notas en el almacenamiento local del navegador. Esta versión no incorpora una herramienta publicitaria ni un sistema de analítica de visitantes.",
      },
      {
        title: "Contenido externo",
        text: "Algunas fotografías proceden de servicios externos. Dependiendo de cómo se carguen, el navegador puede realizar solicitudes a esos proveedores. Sus tratamientos de información se rigen por sus propias políticas.",
      },
      {
        title: "Tus preferencias",
        text: "Puedes revisar o eliminar cookies y datos de sitios desde la configuración de tu navegador. Si se incorporan tecnologías no necesarias, deberán inventariarse y habilitarse los controles de consentimiento correspondientes antes de activarlas.",
      },
    ],
  },
};
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return { title: documents[slug]?.title ?? "Legal" };
}
export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const document = documents[slug];
  if (!document) notFound();
  return (
    <div className="marketing-site">
      <SiteHeader />
      <Container as="main" size="reading" className="legal-page">
        <Link href="/">Inicio</Link>
        <h1>{document.title}</h1>
        <p className="legal-date">Versión del 14 de diciembre de 2026</p>
        {document.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            <p>{section.text}</p>
          </section>
        ))}
        <section>
          <h2>Atención y solicitudes</h2>
          <p>
            <Link href="/pqrs">
              Ir al formulario de PQRS y datos personales
            </Link>
          </p>
        </section>
        <aside className="legal-sources">
          <h2>Referencias normativas de Colombia</h2>
          <a
            href="https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=53646"
            target="_blank"
            rel="noreferrer"
          >
            Protección de datos: Decreto 1377 de 2013
          </a>
          <a
            href="https://normograma.dian.gov.co/dian/compilacion/docs/ley_1480_2011.htm"
            target="_blank"
            rel="noreferrer"
          >
            Estatuto del Consumidor: Ley 1480 de 2011
          </a>
        </aside>
      </Container>
      <SiteFooter />
    </div>
  );
}
