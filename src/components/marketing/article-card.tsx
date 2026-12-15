import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { StayImage } from "./stay-image";
import type { TravelArticle } from "@/lib/editorial/articles";
export function ArticleCard({
  article,
  featured = false,
}: {
  article: TravelArticle;
  featured?: boolean;
}) {
  return (
    <article
      className={`travel-article-card${featured ? " travel-article-featured" : ""}`}
    >
      <Link href={`/blog/${article.slug}`}>
        <div className="travel-article-photo">
          <StayImage
            src={`https://images.unsplash.com/${article.image}?auto=format&fit=crop&w=${featured ? 1600 : 900}&q=85`}
            alt={article.alt}
            sizes={featured ? "(max-width: 760px) 100vw, 65vw" : undefined}
          />
        </div>
        <div className="travel-article-copy">
          <p className="travel-article-category">{article.category}</p>
          <h3>{article.title}</h3>
          <p>{article.excerpt}</p>
          <span className="travel-article-read">
            Leer artículo <ArrowUpRight size={17} aria-hidden />
          </span>
        </div>
      </Link>
    </article>
  );
}
