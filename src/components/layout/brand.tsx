import { DoorOpen } from "lucide-react";
import Link from "next/link";
export function Brand({ href = "/mi-reserva" }: { href?: string }) {
  return (
    <Link className="brand" href={href} aria-label="Hospedapp, inicio">
      <span className="brand-mark">
        <DoorOpen size={19} strokeWidth={1.8} />
      </span>
      hospedapp<span className="brand-dot">.</span>
    </Link>
  );
}
