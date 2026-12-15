"use client";
import { useEffect, useRef, useState } from "react";
import { FileImage, Sparkles, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DocumentCapture({ person }: { person: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{
    name: string;
    url: string;
    image: boolean;
  } | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file.url);
    },
    [file],
  );
  function select(selected?: File) {
    if (!selected) return;
    setError("");
    setMessage("");
    if (
      !["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(
        selected.type,
      )
    ) {
      setError("Selecciona un documento JPG, PNG, WebP o PDF.");
      return;
    }
    if (selected.size > 8 * 1024 * 1024) {
      setError("El documento debe pesar como máximo 8 MB.");
      return;
    }
    setFile({
      name: selected.name,
      url: URL.createObjectURL(selected),
      image: selected.type.startsWith("image/"),
    });
  }
  return (
    <div className="document-capture">
      <div className="document-capture-heading">
        <span>
          <FileImage size={18} aria-hidden="true" /> Documento de identidad
        </span>
        <small>IA · Demostración</small>
      </div>
      <p>Carga la cédula u otro documento para probar la captura de datos.</p>
      <div className="document-capture-actions">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => input.current?.click()}
        >
          <Upload size={15} aria-hidden="true" />
          {file ? "Cambiar documento" : "Subir documento"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={!file}
          onClick={() =>
            setMessage(
              "La captura con IA es una demostración. Completa los datos manualmente; no se ha extraído ni modificado información.",
            )
          }
        >
          <Sparkles size={15} aria-hidden="true" /> Capturar datos con IA
        </Button>
        <input
          ref={input}
          type="file"
          hidden
          accept="image/jpeg,image/png,image/webp,application/pdf"
          aria-label={`Subir documento de ${person}`}
          onChange={(event) => {
            select(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </div>
      {file && (
        <div className="document-capture-preview">
          {file.image /* Local object URL only; never uploaded. */ ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={file.url}
              alt={`Vista previa del documento de ${person}`}
            />
          ) : (
            <FileImage size={32} aria-hidden="true" />
          )}
          <span>{file.name}</span>
          <button
            type="button"
            aria-label={`Quitar documento de ${person}`}
            onClick={() => {
              setFile(null);
              setMessage("");
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <small>
        Vista previa local · JPG, PNG, WebP o PDF, hasta 8 MB. No se envía ni se
        guarda en el borrador.
      </small>
      {message && (
        <p className="document-capture-message" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
