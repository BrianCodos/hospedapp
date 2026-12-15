"use client";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DocumentData } from "@/lib/reservations/document-data";
import { ReservationSheet } from "@/features/admin/reservation-sheet";
export function SharedReservation({
  data,
  link,
}: {
  data: DocumentData;
  link: { url: string; qr: string };
}) {
  return (
    <main className="shared-reservation booking-document">
      <div className="document-toolbar">
        <Button onClick={() => window.print()}>
          <Printer size={17} />
          Imprimir / guardar PDF
        </Button>
      </div>
      <ReservationSheet data={data} link={link} />
    </main>
  );
}
