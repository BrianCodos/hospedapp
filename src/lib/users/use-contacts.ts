"use client";
import { useEffect, useSyncExternalStore } from "react";
import { z } from "zod";
import { completeDemoContact } from "./demo-contacts";
import { contactSchema, validateContact, type Contact } from "./contacts";

import { useCompany } from "@/lib/companies/context";
import { companyStorageKey } from "@/lib/companies/types";
const eventName = "hospedapp:contacts";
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
function parse(raw: string) {
  try {
    return z.array(contactSchema).safeParse(JSON.parse(raw));
  } catch {
    return null;
  }
}
function merge(seed: Contact[], saved: Contact[]) {
  return [
    ...seed.map(
      (contact) => saved.find((item) => item.id === contact.id) ?? contact,
    ),
    ...saved.filter((contact) => !seed.some((item) => item.id === contact.id)),
  ];
}
export function useContacts(seed: Contact[]) {
  const company = useCompany();
  const key = companyStorageKey("hospedapp.contacts.v1", company.id);
  useEffect(() => {
    // Completar una sola vez los perfiles existentes; futuras ediciones se conservan.
    const migrationKey = companyStorageKey(
      "hospedapp.contacts.demo-details.v1",
      company.id,
    );
    try {
      if (localStorage.getItem(migrationKey)) return;
      const existing = parse(snapshot(key));
      if (!existing?.success) return;
      if (existing.data.length) {
        localStorage.setItem(
          key,
          JSON.stringify(existing.data.map(completeDemoContact)),
        );
      }
      localStorage.setItem(migrationKey, "done");
      window.dispatchEvent(new Event(eventName));
    } catch {
      // El directorio comunica los errores de lectura y guardado por sus vías habituales.
    }
  }, [key, company.id]);
  const raw = useSyncExternalStore(
    subscribe,
    () => snapshot(key),
    () => null,
  );
  const parsed = parse(raw ?? "[]");
  const valid = parsed?.success;
  const contacts = merge(seed, valid ? parsed.data : []);
  function read() {
    const latest = parse(snapshot(key));
    if (!latest?.success)
      throw new Error("No se pueden leer los usuarios guardados.");
    return merge(seed, latest.data);
  }
  function save(input: Contact) {
    const latest = parse(snapshot(key));
    if (!latest?.success)
      throw new Error(
        "No se pueden leer los usuarios guardados. Revisa el almacenamiento del navegador antes de guardar.",
      );
    const contact = validateContact(input, merge(seed, latest.data));
    const updated = [
      ...latest.data.filter((item) => item.id !== contact.id),
      contact,
    ];
    try {
      localStorage.setItem(key, JSON.stringify(updated));
    } catch {
      throw new Error(
        "No fue posible guardar. Revisa el espacio y los permisos del navegador.",
      );
    }
    window.dispatchEvent(new Event(eventName));
  }
  return {
    contacts,
    save,
    read,
    ready: raw !== null,
    error: valid
      ? ""
      : "No se pudieron cargar los usuarios guardados en este navegador.",
  };
}
