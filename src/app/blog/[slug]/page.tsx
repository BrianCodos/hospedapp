import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { StayImage } from "@/components/marketing/stay-image";
import { articles } from "@/lib/editorial/articles";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  return {
    title: article ? `${article.title} | Hospedapp` : "Artículo no encontrado",
    description: article?.excerpt,
  };
}
export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();
  return (
    <div className="marketing-site">
      <SiteHeader />
      <Container as="main" size="reading" className="travel-blog-page">
        <Link href="/blog">← Todos los artículos</Link>
        <article className="travel-article-body">
          <p className="travel-article-category">{article.category}</p>
          <h1>{article.title}</h1>
          <p>{article.intro}</p>
          <div className="travel-article-hero">
            <StayImage
              src={`https://images.unsplash.com/${article.image}?auto=format&fit=crop&w=1400&q=85`}
              alt={article.alt}
              sizes="(max-width: 850px) 100vw, 850px"
            />
          </div>
          {article.sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.text}</p>
            </section>
          ))}
          {article.source && (
            <p className="travel-article-source">
              Más información:{" "}
              <a href={article.source.url} target="_blank" rel="noreferrer">
                {article.source.label}
              </a>
              .
            </p>
          )}
          <Link
            className="button button-primary"
            href={`/alojamientos?destino=${encodeURIComponent(article.destination)}`}
          >
            Explorar alojamientos en {article.destination}
          </Link>
        </article>
      </Container>
      <SiteFooter />
    </div>
  );
}
