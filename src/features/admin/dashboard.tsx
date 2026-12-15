"use client";
import { useReservations } from "@/lib/reservations/use-reservations";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  LogIn,
  LogOut,
  Clock3,
  Database,
  CalendarDays,
  ArrowRight,
  Check,
} from "lucide-react";
import type { Reservation } from "@/lib/reservations/types";
import { DEMO_TODAY } from "@/lib/reservations/config";
import { initials, formatDate } from "@/lib/reservations/format";
import { ReservationTable } from "@/components/reservations/reservation-table";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
export function Dashboard({
  reservations: initialReservations,
  requests,
}: {
  reservations: Reservation[];
  requests?: ReactNode;
}) {
  const { reservations, error } = useReservations(initialReservations);
  const arrivals = reservations.filter(
    (r) =>
      r.checkIn === DEMO_TODAY &&
      ["confirmed", "checked_in"].includes(r.status),
  );
  const departures = reservations.filter(
    (r) =>
      r.checkOut === DEMO_TODAY &&
      ["confirmed", "checked_in", "completed"].includes(r.status),
  );
  const pending = reservations.filter((r) => r.status === "pending");
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Inicio</h1>
        </div>
        <div className="dashboard-heading-actions">
          <span className="date-chip">
            <CalendarDays size={16} />
            14 dic 2026
          </span>

          <Button asChild>
            <Link href="/admin/reservas/nueva">
              Crear reserva
              <ArrowUpRight size={16} />
            </Link>
          </Button>
        </div>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="metrics">
        <div className="metric">
          <div className="metric-label">
            Llegadas de hoy
            <LogIn size={18} />
          </div>
          <div className="metric-value">
            {arrivals.length}
            <span>reservas</span>
          </div>
          <p>La primera, a las 3:00 p. m.</p>
          <span className="metric-bottom">
            <span className="tiny-dot" />
            Esperadas hoy
          </span>
        </div>
        <div className="metric">
          <div className="metric-label">
            Salidas de hoy
            <LogOut size={18} />
          </div>
          <div className="metric-value">
            {departures.length}
            <span>reserva</span>
          </div>
          <p>Salida hasta las 11:00 a. m.</p>
          <span className="metric-bottom">
            <Check size={13} />
            Información de la fuente
          </span>
        </div>
        <div className="metric">
          <div className="metric-label">
            Pendientes
            <Clock3 size={18} />
          </div>
          <div className="metric-value">
            {pending.length}
            <span>reserva</span>
          </div>
          <p>
            Próxima entrada:{" "}
            {pending[0] ? formatDate(pending[0].checkIn) : "Sin pendientes"}
          </p>
          <Link
            href="/admin/reservas?estado=pending"
            className="metric-bottom metric-link"
          >
            Consultar pendientes
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
      {requests}
      <div className="dashboard-grid">
        <Panel className="reservations-panel">
          <div className="panel-heading">
            <div>
              <h2>Reservas recientes</h2>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin/reservas">
                Ver todas
                <ArrowUpRight size={15} />
              </Link>
            </Button>
          </div>
          <ReservationTable reservations={reservations.slice(0, 4)} />
          <div className="panel-foot">
            <span>
              Mostrando {Math.min(4, reservations.length)} de{" "}
              {reservations.length} reservas
            </span>
            <span>Reservas del alojamiento</span>
          </div>
        </Panel>
        <aside className="arrival-panel">
          <div className="section-title">
            <h2>Hoy en recepción</h2>
            <span className="count">{arrivals.length}</span>
          </div>
          <p className="section-subtitle">Lunes, 14 de diciembre</p>
          <div className="arrival-timeline">
            {arrivals.map((r) => (
              <Link
                key={r.id}
                className="arrival-card"
                href={`/admin/reservas/${r.code}`}
              >
                <span className="timeline-dot" />
                <span className="arrival-time">{r.arrivalTime}</span>
                <span className="arrival-person">
                  <span className="avatar">{initials(r.guestName)}</span>
                  <strong>{r.guestName}</strong>
                </span>
                <span className="arrival-unit">{r.unit}</span>
                <span className="arrival-meta">
                  {r.guests} huéspedes <span>·</span> {r.code}
                </span>
              </Link>
            ))}
          </div>
          <div className="reception-note">
            <Clock3 size={16} />
            <p>Consulta el horario previsto de cada llegada.</p>
          </div>
        </aside>
      </div>
      <div className="source-banner">
        <div className="source-icon">
          <Database size={20} />
        </div>
        <div>
          <strong>Una sola fuente de verdad</strong>
          <p>
            Conecta el sistema del alojamiento para mantener las reservas
            actualizadas.
          </p>
        </div>
        <Button asChild variant="secondary" size="sm">
          <Link href="/admin/configuracion">
            Ver configuración
            <ArrowUpRight size={14} />
          </Link>
        </Button>
      </div>
    </>
  );
}
