import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function NotFound() {
  return (
    <main className="error-page">
      <h1>No encontramos esta página.</h1>
      <p>Puedes regresar al portal para consultar tu reserva.</p>
      <Button asChild>
        <Link href="/mi-reserva">Ir a mi estancia</Link>
      </Button>
    </main>
  );
}
