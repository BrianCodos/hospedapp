"use client";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Grid2X2, X, ChevronLeft, ChevronRight } from "lucide-react";
import { StayImage } from "./stay-image";
import { Button } from "@/components/ui/button";
export function ListingGallery({
  name,
  photos,
}: {
  name: string;
  photos: { src: string; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  function move(delta: number) {
    setIndex((i) => (i + delta + photos.length) % photos.length);
  }
  return (
    <>
      <div
        className={`listing-mosaic ${photos.length < 5 ? "listing-mosaic-compact" : ""}`}
        id="fotos"
      >
        {photos.slice(0, 5).map((photo, i) => (
          <button
            key={`${photo.src}-${i}`}
            className={`mosaic-cell mosaic-${i}`}
            onClick={() => {
              setIndex(i);
              setOpen(true);
            }}
            aria-label={`Abrir foto ${i + 1}: ${photo.label}`}
          >
            <StayImage
              src={photo.src}
              alt={`${photo.label} de referencia para ${name}`}
              preload={i === 0}
              sizes={i === 0 ? "(max-width: 700px) 100vw, 50vw" : "25vw"}
            />
          </button>
        ))}
        <Button
          variant="secondary"
          size="sm"
          className="all-photos"
          onClick={() => {
            setIndex(0);
            setOpen(true);
          }}
        >
          <Grid2X2 size={15} />
          Ver las {photos.length} fotos
        </Button>
      </div>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="gallery-overlay" />
          <Dialog.Content
            className="gallery-dialog"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") move(1);
              if (e.key === "ArrowLeft") move(-1);
            }}
          >
            <header>
              <div>
                <Dialog.Title>{name}</Dialog.Title>
                <Dialog.Description>
                  Galería de referencia · {index + 1} de {photos.length}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <Button variant="ghost" size="icon" aria-label="Cerrar galería">
                  <X size={21} />
                </Button>
              </Dialog.Close>
            </header>
            <div className="gallery-large">
              <StayImage
                key={photos[index].src}
                src={photos[index].src}
                alt={`${photos[index].label}, fotografía de referencia`}
                sizes="90vw"
              />
            </div>
            <div className="gallery-navigation">
              <Button
                variant="secondary"
                size="icon"
                aria-label="Foto anterior"
                onClick={() => move(-1)}
              >
                <ChevronLeft size={20} />
              </Button>
              <span aria-live="polite">
                {index + 1} / {photos.length} · {photos[index].label}
              </span>
              <Button
                variant="secondary"
                size="icon"
                aria-label="Foto siguiente"
                onClick={() => move(1)}
              >
                <ChevronRight size={20} />
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
