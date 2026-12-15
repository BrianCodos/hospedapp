"use client";
import { useServerRecords } from "@/lib/use-server-records";
import type { Reservation } from "./types";
import type { ReservationDraft } from "./create";
export function useReservations(seed: Reservation[]) {
  const store = useServerRecords<Reservation>("/api/admin/reservas", seed);
  function version(id: string) {
    return store.rows.find((row) => row.id === id)?.updatedAt;
  }
  return {
    reservations: store.rows,
    ready: store.ready,
    error: store.error,
    create: (id: string, input: ReservationDraft, expectedUpdatedAt?: string) =>
      store.mutate({ action: "create", id, input, expectedUpdatedAt }),
    update: (id: string, input: ReservationDraft, expectedUpdatedAt?: string) =>
      store.mutate({
        action: "update",
        id,
        input,
        expectedUpdatedAt: expectedUpdatedAt ?? version(id),
      }),
    saveNotes: (id: string, notes: string) =>
      store.mutate({
        action: "notes",
        id,
        notes,
        expectedUpdatedAt: version(id),
      }),
    remove: (id: string) =>
      store.mutate(
        { action: "delete", id, expectedUpdatedAt: version(id) },
        true,
      ),
  };
}
