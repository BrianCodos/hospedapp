"use client";
import { useState } from "react";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
export function ListingActions() {
  const [message, setMessage] = useState("");
  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMessage("Enlace copiado");
    } catch {
      setMessage("Copia la dirección desde tu navegador");
    }
  }
  return (
    <div className="listing-actions">
      <Button variant="ghost" size="sm" onClick={share}>
        <Share2 size={15} />
        Compartir
      </Button>
      {message && <span role="status">{message}</span>}
    </div>
  );
}
