"use client";
import { useCompany } from "@/lib/companies/context";
import { companyStorageKey } from "@/lib/companies/types";
import { useSyncExternalStore } from "react";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("hospedapp:notes", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("hospedapp:notes", callback);
  };
}
export function useReservationNotes(code: string, initialNotes = "") {
  const company = useCompany();
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return (
          localStorage.getItem(
            companyStorageKey(
              `hospedapp.reservation-notes.v1.${code}`,
              company.id,
            ),
          ) ?? initialNotes
        );
      } catch {
        return null;
      }
    },
    () => initialNotes,
  );
}
