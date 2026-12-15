import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
export function AccessUnavailable({ expired = false }: { expired?: boolean }) {
  return (
    <div className="marketing-site">
      <SiteHeader />
      <Container
        as="main"
        size="reading"
        className="reservation-access-unavailable"
      >
        <h1>
          {expired ? "Esta reserva ha vencido" : "No encontramos esta reserva"}
        </h1>
        <p>
          {expired
            ? "La estancia ya finalizó. Si necesitas ayuda, envía tu solicitud al equipo de Hospedapp."
            : "El enlace no corresponde a una reserva disponible. Comprueba que lo hayas copiado completo."}
        </p>
        <Button asChild>
          <Link href="/">Volver al inicio</Link>
        </Button>
        <Link href="/pqrs">Contactar con Hospedapp</Link>
      </Container>
      <SiteFooter />
    </div>
  );
}
