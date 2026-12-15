import { formatDate, nights } from "@/lib/reservations/format";
export function StayDates({
  checkIn,
  checkOut,
  checkInTime = "3:00 p. m.",
  checkOutTime = "11:00 a. m.",
}: {
  checkIn: string;
  checkOut: string;
  checkInTime?: string;
  checkOutTime?: string;
}) {
  return (
    <div className="stay-dates">
      <div>
        <span className="field-label">Entrada</span>
        <div className="date-display">
          <strong>{formatDate(checkIn, { day: "numeric" })}</strong>
          <span>
            {formatDate(checkIn, { month: "short", year: "numeric" })}
          </span>
        </div>
        <small>Desde las {checkInTime}</small>
      </div>
      <span className="nights">{nights(checkIn, checkOut)} noches</span>
      <div>
        <span className="field-label">Salida</span>
        <div className="date-display">
          <strong>{formatDate(checkOut, { day: "numeric" })}</strong>
          <span>
            {formatDate(checkOut, { month: "short", year: "numeric" })}
          </span>
        </div>
        <small>Hasta las {checkOutTime}</small>
      </div>
    </div>
  );
}
