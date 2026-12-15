import { Star } from "lucide-react";
export function PropertyStars({ value = 0 }: { value?: number }) {
  return (
    <span
      className="property-stars"
      aria-label={`Puntuación del alojamiento: ${value} de 5 estrellas`}
      title="Puntuación configurada por el alojamiento"
    >
      <span aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} size={17} fill={i < value ? "currentColor" : "none"} />
        ))}
      </span>
      <strong>{value}/5</strong>
    </span>
  );
}
