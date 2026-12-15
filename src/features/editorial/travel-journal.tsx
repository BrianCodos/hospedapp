"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, ArrowRight } from "lucide-react";
import { StayImage } from "@/components/marketing/stay-image";
import { articles, type TravelArticle } from "@/lib/editorial/articles";

const topics = [
  "Todos",
  "Guías de ciudad",
  "Cultura y fiestas",
  "Consejos de viaje",
];
function topic(article: TravelArticle) {
  return article.category.includes("Guía")
    ? topics[1]
    : article.category.includes("Cultura")
      ? topics[2]
      : topics[3];
}
function readingTime(article: TravelArticle) {
  const words = [
    article.intro,
    ...article.sections.map((section) => section.text),
  ]
    .join(" ")
    .split(/\s+/).length;
  return `${Math.max(1, Math.ceil(words / 180))} min de lectura`;
}
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function TravelJournal() {
  const [selected, setSelected] = useState("Todos");
  const [query, setQuery] = useState("");
  const filtering = selected !== "Todos" || query.trim().length > 0;
  const filtered = articles.filter(
    (article) =>
      (selected === "Todos" || topic(article) === selected) &&
      normalize(
        `${article.title} ${article.category} ${article.excerpt}`,
      ).includes(normalize(query.trim())),
  );
  const featured = articles[0];
  const stories = filtering ? filtered : articles.slice(1);
  return (
    <>
      <header className="journal-masthead">
        <div className="journal-eyebrow">
          <span>El blog de Hospedapp</span>
          <span>Destinos · Cultura · Escapadas</span>
        </div>
        <div className="journal-heading">
          <h1>
            El viaje empieza
            <br />
            <em>con una historia.</em>
          </h1>
          <p>
            Lugares que despiertan curiosidad.
            <br />
            Ideas que se convierten en planes.
            <br />
            Tu próxima escapada, desde aquí.
          </p>
        </div>
      </header>
      <div className="journal-toolbar">
        <div
          className="journal-topics"
          role="group"
          aria-label="Filtrar artículos por tema"
        >
          {topics.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={selected === item}
              onClick={() => setSelected(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <label className="journal-search">
          <Search size={18} aria-hidden />
          <span className="sr-only">Buscar artículos</span>
          <input
            type="search"
            placeholder="Busca un lugar o una idea"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      {!filtering && (
        <article className="journal-cover">
          <div className="journal-cover-copy">
            <span className="journal-eyebrow">La historia de portada / 01</span>
            <p className="journal-story-meta">
              {featured.category} · {readingTime(featured)}
            </p>
            <h2>
              <Link href={`/blog/${featured.slug}`}>{featured.title}</Link>
            </h2>
            <p>{featured.excerpt}</p>
            <Link className="journal-read" href={`/blog/${featured.slug}`}>
              Leer la historia <ArrowUpRight size={20} aria-hidden />
            </Link>
            <span className="journal-cover-note">
              Una ciudad. Infinitas maneras de vivirla.
            </span>
          </div>
          <Link
            className="journal-cover-image"
            href={`/blog/${featured.slug}`}
            aria-label={`Leer: ${featured.title}`}
          >
            <StayImage
              src={`https://images.unsplash.com/${featured.image}?auto=format&fit=crop&w=1600&q=85`}
              alt={featured.alt}
              sizes="(max-width: 760px) 100vw, 60vw"
              preload
            />
            <span>
              Madrid, España <ArrowUpRight size={22} aria-hidden />
            </span>
          </Link>
        </article>
      )}
      <div className="journal-lower">
        <section
          className="journal-stories"
          aria-labelledby="journal-stories-heading"
        >
          <div className="journal-section-title">
            <h2 id="journal-stories-heading">
              {filtering ? "Historias para ti" : "Sigue la curiosidad"}
            </h2>
            <span aria-live="polite">
              {stories.length} {stories.length === 1 ? "artículo" : "artículos"}
            </span>
          </div>
          {stories.map((article, index) => (
            <article className="journal-story-row" key={article.slug}>
              <span className="journal-story-number">
                {String(index + (filtering ? 1 : 2)).padStart(2, "0")}
              </span>
              <div>
                <p className="journal-story-meta">
                  {article.category} · {readingTime(article)}
                </p>
                <h3>
                  <Link href={`/blog/${article.slug}`}>{article.title}</Link>
                </h3>
                <p>{article.excerpt}</p>
                <Link className="journal-read" href={`/blog/${article.slug}`}>
                  Leer artículo <ArrowUpRight size={17} aria-hidden />
                </Link>
              </div>
              <Link
                className="journal-row-image"
                href={`/blog/${article.slug}`}
                aria-label={`Leer: ${article.title}`}
              >
                <StayImage
                  src={`https://images.unsplash.com/${article.image}?auto=format&fit=crop&w=700&q=85`}
                  alt={article.alt}
                  sizes="(max-width: 760px) 35vw, 240px"
                />
              </Link>
            </article>
          ))}
          {stories.length === 0 && (
            <div className="journal-empty">
              <h3>No encontramos artículos con esa búsqueda.</h3>
              <p>Prueba con otra ciudad o explora todos los temas.</p>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => {
                  setQuery("");
                  setSelected("Todos");
                }}
              >
                Ver todos los artículos
              </button>
            </div>
          )}
        </section>
        <aside className="journal-aside">
          <span className="journal-eyebrow">De la lectura al viaje</span>
          <h2>¿Y si tu próximo plan empieza aquí?</h2>
          <p>
            Encuentra un espacio para vivir las historias que todavía te quedan
            por contar.
          </p>
          <Link href="/alojamientos">
            Explorar alojamientos <ArrowRight size={18} aria-hidden />
          </Link>
          <div className="journal-aside-mark" aria-hidden>
            h.
          </div>
        </aside>
      </div>
    </>
  );
}
