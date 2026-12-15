"use client";
import { useServerRecords } from "@/lib/use-server-records";
import type { Contact } from "./contacts";
export function useContacts(seed: Contact[]) {
  const store = useServerRecords<Contact>("/api/admin/clientes", seed);
  return {
    contacts: store.rows,
    ready: store.ready,
    error: store.error,
    read: () => store.rows,
    save: (contact: Contact) => store.mutate(contact),
  };
}
