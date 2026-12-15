"use client";
import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
export function StayImage({
  src,
  alt,
  preload = false,
  sizes = "(max-width: 700px) 100vw, 33vw",
}: {
  src: string;
  alt: string;
  preload?: boolean;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);
  return failed ? (
    <div className="stay-image-fallback">
      <ImageOff size={28} />
      <span>Fotografía de referencia no disponible</span>
    </div>
  ) : (
    <Image
      className="stay-image"
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized
      preload={preload}
      onError={() => setFailed(true)}
    />
  );
}
