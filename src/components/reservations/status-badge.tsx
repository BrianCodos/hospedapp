import {
  Check,
  Clock3,
  CircleMinus,
  LogIn,
  CircleCheck,
  UserRoundX,
} from "lucide-react";
import { statusLabels, type ReservationStatus } from "@/lib/reservations/types";
const icons = {
  pending: Clock3,
  confirmed: Check,
  cancelled: CircleMinus,
  checked_in: LogIn,
  completed: CircleCheck,
  no_show: UserRoundX,
};
export function ReservationStatusBadge({
  status,
}: {
  status: ReservationStatus;
}) {
  const Icon = icons[status];
  return (
    <span className={`status-badge status-${status}`}>
      <Icon size={12} aria-hidden />
      {statusLabels[status]}
    </span>
  );
}
