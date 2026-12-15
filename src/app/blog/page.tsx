import { Container } from "@/components/layout/container";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { TravelJournal } from "@/features/editorial/travel-journal";
export const metadata = {
  title: "Guías e inspiración para viajar | Hospedapp",
};
export default function BlogPage() {
  return (
    <div className="marketing-site">
      <a className="skip-link" href="#journal-main">
        Saltar al contenido
      </a>
      <SiteHeader />
      <Container as="main" className="journal-page" id="journal-main">
        <TravelJournal />
      </Container>
      <SiteFooter />
    </div>
  );
}
