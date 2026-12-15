"use client";
import { useState } from "react";
import {
  ArrowRight,
  Building2,
  CalendarPlus,
  MessageSquare,
} from "lucide-react";
import { ContactInbox } from "./contact-inbox";
import { BookingRequests } from "./booking-requests";
import type { ContactMessage } from "@/lib/requests/contact";
import type { BookingRequest } from "@/lib/requests/types";

export function RequestOverview({
  messages,
  requests,
}: {
  messages: ContactMessage[];
  requests: BookingRequest[];
}) {
  const [selected, setSelected] = useState<"owner" | "pqrs" | "booking" | null>(
    null,
  );
  const cards = [
    {
      id: "owner" as const,
      title: "Solicitudes de propietarios",
      count: messages.filter((message) => message.kind === "owner").length,
      description: "Inmuebles para administrar",
      Icon: Building2,
    },
    {
      id: "pqrs" as const,
      title: "PQRS y datos personales",
      count: messages.filter((message) => message.kind === "pqrs").length,
      description: "Mensajes y solicitudes de atención",
      Icon: MessageSquare,
    },
    {
      id: "booking" as const,
      title: "Solicitudes de reserva",
      count: requests.length,
      description: "Recibidas desde los alojamientos",
      Icon: CalendarPlus,
    },
  ];
  return (
    <section aria-label="Bandejas de solicitudes">
      <div className="metrics request-metrics">
        {cards.map(({ id, title, count, description, Icon }) => (
          <div className="metric" key={id}>
            <div className="metric-label">
              {title}
              <Icon size={18} aria-hidden="true" />
            </div>
            <div className="metric-value">
              {count}
              <span>{count === 1 ? "solicitud" : "solicitudes"}</span>
            </div>
            <p>{description}</p>
            <button
              type="button"
              className="metric-bottom metric-link request-metric-action"
              aria-expanded={selected === id}
              aria-controls={`request-inbox-${id}`}
              aria-label={`${selected === id ? "Ocultar" : "Ver"} ${title.toLowerCase()}`}
              onClick={() => setSelected(selected === id ? null : id)}
            >
              {selected === id ? "Ocultar bandeja" : "Ver solicitudes"}
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      {cards.map(({ id }) => (
        <div key={id} id={`request-inbox-${id}`} hidden={selected !== id}>
          {selected === id &&
            (id === "booking" ? (
              <BookingRequests requests={requests} />
            ) : (
              <ContactInbox messages={messages} kind={id} />
            ))}
        </div>
      ))}
    </section>
  );
}
