"use client";
import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
const presets = [
  "Wi-Fi",
  "Cocina equipada",
  "Aire acondicionado",
  "Calefacción",
  "Parqueadero",
  "Piscina",
  "Jacuzzi",
  "Terraza",
  "Balcón",
  "Jardín",
  "Entorno natural",
  "Televisor",
  "Lavadora",
  "Secadora",
  "Agua caliente",
  "Ropa de cama",
  "Toallas",
  "Cafetera",
  "Comedor",
  "Zona de trabajo",
  "Asador",
  "Admite mascotas",
  "Cuna",
  "Acceso sin escalones",
];
const normalize = (text: string) => text.trim().toLocaleLowerCase("es");
export function AmenitiesPicker({ initial }: { initial: string[] }) {
  const [selected, setSelected] = useState(initial);
  const [options, setOptions] = useState(() => [
    ...presets,
    ...initial.filter(
      (item) =>
        !presets.some((preset) => normalize(preset) === normalize(item)),
    ),
  ]);
  const [other, setOther] = useState(false);
  const [custom, setCustom] = useState("");
  const [error, setError] = useState("");
  function add() {
    const name = custom.trim();
    if (!name) {
      setError("Escribe el nombre del servicio.");
      return;
    }
    const existing = options.find(
      (item) => normalize(item) === normalize(name),
    );
    const next = existing || name;
    if (selected.length >= 40 && !selected.includes(next)) {
      setError("Puedes seleccionar hasta 40 servicios.");
      return;
    }
    if (!existing) setOptions([...options, next]);
    setSelected((current) =>
      current.includes(next) ? current : [...current, next],
    );
    setCustom("");
    setError("");
  }
  return (
    <div className="editor-wide property-field">
      <span id="amenities-label">Servicios</span>
      <div
        className="amenity-options"
        role="group"
        aria-labelledby="amenities-label"
      >
        {options.map((name) => {
          const checked = selected.some(
            (item) => normalize(item) === normalize(name),
          );
          return (
            <label
              className={`amenity-option ${checked ? "is-selected" : ""}`}
              key={name}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => {
                  setSelected(
                    checked
                      ? selected.filter(
                          (item) => normalize(item) !== normalize(name),
                        )
                      : [...selected, name],
                  );
                }}
              />
              {checked && <Check size={14} aria-hidden="true" />}
              <span>{name}</span>
            </label>
          );
        })}
        <label className={`amenity-option ${other ? "is-selected" : ""}`}>
          <input
            type="checkbox"
            checked={other}
            onChange={(e) => setOther(e.target.checked)}
          />
          <Plus size={14} aria-hidden="true" />
          Otro
        </label>
      </div>
      {other && (
        <div className="custom-amenity">
          <Input
            aria-label="Otro servicio"
            placeholder="Nombre del servicio"
            maxLength={200}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
          />
          <Button type="button" variant="secondary" onClick={add}>
            Agregar servicio
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <input type="hidden" name="amenities" value={JSON.stringify(selected)} />
    </div>
  );
}
