"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { Upload, X, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
export function PropertyPhotos({
  initial,
  onPendingChange,
  maxPhotos = 5,
  label = "Fotografías",
  disabled = false,
}: {
  initial: string[];
  maxPhotos?: number;
  label?: string;
  disabled?: boolean;
  onPendingChange: (pending: boolean) => void;
}) {
  const [photos, setPhotos] = useState(initial);
  const [pending, setPending] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const lock = useRef(false);
  async function upload(files: File[]) {
    if (!files.length || lock.current || disabled) return;
    setError("");
    setDragging(false);
    if (photos.length + files.length > maxPhotos) {
      setError(
        `Puedes cargar hasta ${maxPhotos} imágenes. Quita alguna para añadir más.`,
      );
      return;
    }
    if (
      files.some(
        (file) =>
          !["image/jpeg", "image/png", "image/webp"].includes(file.type),
      )
    ) {
      setError("Selecciona imágenes JPG, PNG o WebP.");
      return;
    }
    if (files.some((file) => file.size > 8 * 1024 * 1024)) {
      setError("Cada imagen debe pesar como máximo 8 MB.");
      return;
    }
    lock.current = true;
    setPending(true);
    onPendingChange(true);
    try {
      for (const file of files) {
        const response = await fetch("/api/alojamientos/imagenes", {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
          signal: AbortSignal.timeout(30000),
        });
        const result = await response.json();
        if (!response.ok)
          throw new Error(result.error || "No se pudo cargar la imagen.");
        setPhotos((current) => [...current, result.url]);
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "No pudimos cargar las imágenes. Inténtalo de nuevo.",
      );
    } finally {
      lock.current = false;
      setPending(false);
      onPendingChange(false);
    }
  }
  return (
    <div className="editor-wide property-field">
      <span id="property-photos-label">{label}</span>
      <div
        className={`photo-dropzone ${dragging ? "is-dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!pending && !disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          void upload(Array.from(e.dataTransfer.files));
        }}
      >
        <Upload size={26} aria-hidden="true" />
        <strong>
          {pending ? "Subiendo imágenes…" : "Arrastra tus imágenes aquí"}
        </strong>
        <span>JPG, PNG o WebP · Máximo 8 MB por imagen</span>
        <Button
          type="button"
          variant="secondary"
          disabled={pending || photos.length === maxPhotos}
          onClick={() => input.current?.click()}
        >
          <ImagePlus size={17} />
          Seleccionar imágenes
        </Button>
        <input
          ref={input}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          aria-label="Seleccionar fotografías"
          hidden
          onChange={(e) => {
            void upload(Array.from(e.target.files || []));
            e.target.value = "";
          }}
        />
      </div>
      <small>
        {maxPhotos === 1
          ? "Una imagen para identificar tu empresa."
          : "Entre una y cinco imágenes. La primera será la portada."}
      </small>
      {!!photos.length && (
        <ul className="photo-previews" aria-labelledby="property-photos-label">
          {photos.map((src, index) => (
            <li key={`${src}-${index}`}>
              <Image
                unoptimized
                src={src}
                width={160}
                height={110}
                alt={`Vista previa de la foto ${index + 1}`}
              />
              <button
                type="button"
                className="remove-photo"
                aria-label={`Quitar foto ${index + 1}`}
                disabled={pending}
                onClick={() => setPhotos(photos.filter((_, i) => i !== index))}
              >
                <X size={15} />
              </button>
              {index === 0 ? (
                <span className="photo-cover">Portada</span>
              ) : (
                <button
                  type="button"
                  className="choose-cover"
                  disabled={pending}
                  onClick={() =>
                    setPhotos([src, ...photos.filter((_, i) => i !== index)])
                  }
                >
                  Usar como portada
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {pending && <p role="status">Cargando fotografías…</p>}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <input type="hidden" name="photos" value={JSON.stringify(photos)} />
    </div>
  );
}
