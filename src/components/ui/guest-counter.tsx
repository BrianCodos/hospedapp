"use client";
import { Minus, Plus } from "lucide-react";
export function GuestCounter({
  label,
  description,
  value,
  min = 0,
  max,
  onChange,
}: {
  label: string;
  description: string;
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="guest-counter">
      <div>
        <strong>{label}</strong>
        <small>{description}</small>
      </div>
      <div className="guest-counter-controls">
        <button
          type="button"
          aria-label={`Quitar ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
        >
          <Minus size={16} />
        </button>
        <output
          aria-label={`Número de ${label.toLowerCase()}`}
          aria-live="polite"
        >
          {value}
        </output>
        <button
          type="button"
          aria-label={`Añadir ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
