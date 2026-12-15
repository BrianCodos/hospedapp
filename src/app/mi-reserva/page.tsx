import { Container } from "@/components/layout/container";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { ReservationSearch } from "@/features/guest/reservation-search";

export const metadata = { title: "Consultar mi reserva" };

export default function GuestPage() {
  return (
    <div className="marketing-site">
      <a className="skip-link" href="#guest-main">
        Saltar al contenido
      </a>
      <SiteHeader />
      <Container as="main" id="guest-main" className="reservation-search-page">
        <ReservationSearch />
      </Container>
      <SiteFooter />
    </div>
  );
}
