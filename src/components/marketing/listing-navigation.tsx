"use client";
import { useEffect, useRef, useState } from "react";
import { Images, House, Sparkles, MapPin } from "lucide-react";
export function ListingNavigation({ name }: { name: string }) {
  const marker = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => {
      const headerHeight =
        document.querySelector(".site-header")?.getBoundingClientRect()
          .height ?? 88;
      setVisible(
        (marker.current?.getBoundingClientRect().top ?? Infinity) <=
          headerHeight,
      );
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const links = (
    <div className="listing-nav-links">
      <a href="#fotos">
        <Images size={17} aria-hidden />
        Fotos
      </a>
      <a href="#espacio">
        <House size={17} aria-hidden />
        El espacio
      </a>
      <a href="#servicios">
        <Sparkles size={17} aria-hidden />
        Servicios
      </a>
      <a href="#ubicacion">
        <MapPin size={17} aria-hidden />
        Ubicación
      </a>
    </div>
  );
  return (
    <div ref={marker} className="listing-navigation-slot">
      <nav
        className={`listing-anchor-nav listing-inline-nav${visible ? " is-covered" : ""}`}
        aria-label="Secciones del alojamiento"
        inert={visible}
        aria-hidden={visible}
      >
        {links}
      </nav>
      <nav
        className={`listing-anchor-nav listing-scroll-nav${visible ? " is-visible" : ""}`}
        aria-label="Secciones del alojamiento"
        inert={!visible}
        aria-hidden={!visible}
      >
        <div className="listing-nav-identity">
          <span className="listing-nav-property" title={name}>
            {name}
          </span>
        </div>
        {links}
      </nav>
    </div>
  );
}
