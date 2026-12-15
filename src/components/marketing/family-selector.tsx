"use client";
import { GuestCounter } from "@/components/ui/guest-counter";
export function FamilySelector({
  adults,
  ages,
  capacity,
  onChange,
}: {
  adults: number;
  ages: (number | null)[];
  capacity: number;
  onChange: (adults: number, ages: (number | null)[]) => void;
}) {
  return (
    <div
      className="listing-family"
      role="group"
      aria-label="Huéspedes de la estancia"
    >
      <GuestCounter
        label="Adultos"
        description="13 años o más"
        value={adults}
        min={1}
        max={capacity - ages.length}
        onChange={(value) => onChange(value, ages)}
      />
      <GuestCounter
        label="Niños"
        description="De 0 a 12 años"
        value={ages.length}
        max={capacity - adults}
        onChange={(count) =>
          onChange(
            adults,
            count > ages.length ? [...ages, null] : ages.slice(0, count),
          )
        }
      />
      {ages.length > 0 && (
        <div className="children-ages">
          {ages.map((age, i) => (
            <label key={i}>
              Edad del niño {i + 1}
              <select
                aria-label={`Edad del niño ${i + 1}`}
                value={age ?? ""}
                required
                onChange={(e) =>
                  onChange(
                    adults,
                    ages.map((a, j) => (j === i ? Number(e.target.value) : a)),
                  )
                }
              >
                <option value="" disabled>
                  Selecciona
                </option>
                {Array.from({ length: 13 }, (_, n) => (
                  <option value={n} key={n}>
                    {n === 0
                      ? "Menos de 1 año"
                      : `${n} ${n === 1 ? "año" : "años"}`}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
