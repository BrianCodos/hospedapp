"use client";
import { useState, useSyncExternalStore } from "react";
import { MapPin, Search, House, CalendarDays } from "lucide-react";
import { destinations, categories, maxGuests } from "@/lib/catalog/properties";
import { GuestCounter } from "@/components/ui/guest-counter";
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function StaySearch({
  destinationOptions = destinations,
  capacityLimit = maxGuests,
  destination = "",
  guests = "1",
  childrenCount = 0,
  category = "",
  checkIn = "",
  checkOut = "",
}: {
  destinationOptions?: string[];
  capacityLimit?: number;
  destination?: string;
  guests?: string;
  childrenCount?: number;
  category?: string;
  checkIn?: string;
  checkOut?: string;
}) {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  const [adults, setAdults] = useState(Number(guests));
  const [children, setChildren] = useState(childrenCount);
  const [arrival, setArrival] = useState(checkIn);
  const [departure, setDeparture] = useState(checkOut);
  return (
    <form
      className="stay-search stay-search-expanded"
      action="/alojamientos"
      method="GET"
    >
      <fieldset className="search-controls" disabled={!ready}>
        <label>
          <span>
            <MapPin size={15} />
            Destino
          </span>
          <select
            name="destino"
            defaultValue={destination}
            aria-label="Destino"
          >
            <option value="">¿Dónde quieres quedarte?</option>
            {destinationOptions.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label>
          <span>
            <House size={15} />
            Tu espacio
          </span>
          <select
            name="tipo"
            defaultValue={category}
            aria-label="Tipo de alojamiento"
          >
            <option value="">Todos los alojamientos</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <fieldset className="search-dates">
          <legend className="sr-only">Fechas de la estancia</legend>
          <label>
            <span>
              <CalendarDays size={15} />
              Entrada
            </span>
            <input
              type="date"
              name="entrada"
              aria-label="Fecha de entrada"
              value={arrival}
              required={!!departure}
              onChange={(e) => {
                setArrival(e.target.value);
                if (departure && departure <= e.target.value) setDeparture("");
              }}
            />
          </label>
          <label>
            <span>
              <CalendarDays size={15} />
              Salida
            </span>
            <input
              type="date"
              name="salida"
              aria-label="Fecha de salida"
              value={departure}
              min={
                arrival
                  ? new Date(Date.parse(arrival + "T00:00:00Z") + 86400000)
                      .toISOString()
                      .slice(0, 10)
                  : undefined
              }
              required={!!arrival}
              onChange={(e) => setDeparture(e.target.value)}
            />
          </label>
        </fieldset>
        <div className="search-guests" role="group" aria-label="Huéspedes">
          <GuestCounter
            label="Adultos"
            description="13 años o más"
            value={adults}
            min={1}
            max={capacityLimit - children}
            onChange={setAdults}
          />
          <GuestCounter
            label="Niños"
            description="De 0 a 12 años"
            value={children}
            max={capacityLimit - adults}
            onChange={setChildren}
          />
          <input type="hidden" name="adultos" value={adults} />
          <input type="hidden" name="ninos" value={children} />
          <input type="hidden" name="huespedes" value={adults + children} />
        </div>
        <button type="submit">
          <Search size={18} />
          Explorar
        </button>
      </fieldset>
    </form>
  );
}
