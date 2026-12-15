"use client";
import { useEffect, useRef, useState } from "react";
import { Brand } from "@/components/layout/brand";
export function ListingNavigation({ name }: { name: string }) {
  const marker = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    if (marker.current) observer.observe(marker.current);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <div ref={marker} className="listing-nav-marker" aria-hidden="true" />
      <nav
        className={`listing-anchor-nav listing-scroll-nav${visible ? " is-visible" : ""}`}
        aria-label="Secciones del alojamiento"
        inert={!visible}
        aria-hidden={!visible}
      >
        <div className="listing-nav-identity">
          <Brand href="/" />
          <span className="listing-nav-property" title={name}>
            {name}
          </span>
        </div>
        <div className="listing-nav-links">
          <a href="#fotos">Fotos</a>
          <a href="#espacio">El espacio</a>
          <a href="#servicios">Servicios</a>
          <a href="#ubicacion">Ubicación</a>
        </div>
      </nav>
    </>
  );
}
