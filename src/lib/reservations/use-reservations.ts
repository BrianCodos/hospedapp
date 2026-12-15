"use client";
import { useSyncExternalStore } from "react";
import type { Contact } from "@/lib/users/contacts";
import type { BookingProperty } from "./booking-property";
import type { Reservation } from "./types";
import {
  prepareReservation,
  savedReservationsSchema,
  type ReservationDraft,
} from "./create";
import { useCompany } from "@/lib/companies/context";
import { companyStorageKey } from "@/lib/companies/types";
const eventName = "hospedapp:reservations";
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(eventName, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(eventName, callback);
  };
}
function snapshot(key: string) {
  try {
    return localStorage.getItem(key) ?? "[]";
  } catch {
    return "unavailable";
  }
}
function read(raw: string) {
  try {
    return savedReservationsSchema.parse(JSON.parse(raw));
  } catch {
    throw new Error(
      "No se pueden leer las reservas guardadas en este navegador.",
    );
  }
}
function merge(saved: Reservation[], seed: Reservation[]) {
  return [
    ...saved,
    ...seed.filter((item) => !saved.some((row) => row.id === item.id)),
  ].filter((item) => !item.deletedAt);
}
export function useReservations(seed: Reservation[]) {
  const company = useCompany();
  const key = companyStorageKey("hospedapp.reservations.v1", company.id);
  const raw = useSyncExternalStore(
    subscribe,
    () => snapshot(key),
    () => null,
  );
  let saved: Reservation[] = [];
  let error = "";
  try {
    saved = read(raw ?? "[]");
  } catch (cause) {
    error = (cause as Error).message;
  }
  const reservations = merge(saved, seed);
  async function create(
    id: string,
    input: ReservationDraft,
    readContacts: () => Contact[],
    properties: BookingProperty[],
  ) {
    function commit() {
      const latest = read(snapshot(key));
      const previous = latest.find((r) => r.id === id);
      if (previous) return previous;
      const all = merge(latest, seed);
      const fields = prepareReservation(input, all, readContacts(), properties);
      let code: string;
      do {
        code = (crypto.getRandomValues(new Uint32Array(1))[0] % 1000000)
          .toString()
          .padStart(6, "0");
      } while ([...latest, ...seed].some((r) => r.code === code));
      const now = new Date().toISOString();
      const reservation = {
        ...fields,
        id,
        code,
        source: "admin" as const,
        createdAt: now,
        updatedAt: now,
      };
      try {
        localStorage.setItem(key, JSON.stringify([reservation, ...latest]));
      } catch {
        throw new Error(
          "No se pudo guardar la reserva. Revisa el almacenamiento del navegador e inténtalo de nuevo.",
        );
      }
      window.dispatchEvent(new Event(eventName));
      return reservation;
    }
    return navigator.locks ? navigator.locks.request(key, commit) : commit();
  }
  async function update(
    id: string,
    input: ReservationDraft,
    readContacts: () => Contact[],
    properties: BookingProperty[],
  ) {
    function commit() {
      const latest = read(snapshot(key));
      const all = merge(latest, seed);
      const previous = all.find((item) => item.id === id);
      if (!previous) throw new Error("No encontramos la reserva.");
      const sameStay =
        previous.propertyId === input.propertyId &&
        previous.checkIn === input.checkIn &&
        previous.checkOut === input.checkOut &&
        !["cancelled", "no_show"].includes(previous.status);
      const fields = prepareReservation(
        input,
        sameStay ? [] : all.filter((item) => item.id !== id),
        readContacts(),
        properties,
      );
      const next = {
        ...previous,
        ...fields,
        unit:
          previous.propertyId === fields.propertyId
            ? previous.unit
            : fields.unit,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(
        key,
        JSON.stringify([next, ...latest.filter((item) => item.id !== id)]),
      );
      localStorage.removeItem(
        companyStorageKey(
          `hospedapp.reservation-notes.v1.${previous.code}`,
          company.id,
        ),
      );
      window.dispatchEvent(new Event(eventName));
      window.dispatchEvent(new Event("hospedapp:notes"));
      return next;
    }
    return navigator.locks ? navigator.locks.request(key, commit) : commit();
  }
  async function remove(id: string) {
    async function commit() {
      const latest = read(snapshot(key));
      const previous = merge(latest, seed).find((item) => item.id === id);
      if (!previous) throw new Error("No encontramos la reserva.");
      const response = await fetch("/api/reservas/documento", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "X-Company-Id": company.id,
        },
        body: JSON.stringify({ id: previous.id, source: previous.source }),
      });
      if (!response.ok)
        throw new Error("No pudimos borrar la reserva. Inténtalo de nuevo.");
      const deleted = {
        ...previous,
        customerId:
          previous.customerId === undefined && previous.source === "demo"
            ? `guest-${previous.id}`
            : (previous.customerId ?? null),
        initialNotes: previous.initialNotes || "",
        deletedAt: new Date().toISOString(),
      };
      localStorage.setItem(
        key,
        JSON.stringify([deleted, ...latest.filter((item) => item.id !== id)]),
      );
      window.dispatchEvent(new Event(eventName));
    }
    return navigator.locks ? navigator.locks.request(key, commit) : commit();
  }
  return { reservations, create, update, remove, error, ready: raw !== null };
}
