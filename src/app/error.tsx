"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="error-page">
      <h1>No pudimos cargar esta vista.</h1>
      <p>Inténtalo de nuevo. No se ha modificado ninguna reserva.</p>
      <Button onClick={reset}>Volver a intentar</Button>
    </main>
  );
}
