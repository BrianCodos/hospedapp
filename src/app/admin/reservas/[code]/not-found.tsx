import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
export default function ReservationNotFound() {
  return (
    <EmptyState
      title="No encontramos esta reserva"
      description="Revisa el código o vuelve al listado para consultar otra estancia."
      action={
        <Button asChild>
          <Link href="/admin/reservas">Volver a reservas</Link>
        </Button>
      }
    />
  );
}
