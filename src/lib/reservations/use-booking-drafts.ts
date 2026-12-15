"use client";
import { useServerRecords } from "@/lib/use-server-records";
import {
  bookingDraftSchema,
  fieldName,
  type BookingDraft,
} from "./booking-draft-schema";
export { bookingDraftSchema, type BookingDraft } from "./booking-draft-schema";
export function draftFormFields(form: FormData) {
  return Object.fromEntries(
    [...form.entries()].filter(
      ([name, value]) => fieldName.test(name) && typeof value === "string",
    ),
  ) as Record<string, string>;
}
export function useBookingDrafts() {
  const store = useServerRecords<BookingDraft>("/api/admin/borradores");
  return {
    drafts: [...store.rows].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    ),
    ready: store.ready,
    error: store.error,
    save: async (input: BookingDraft) =>
      store.mutate({ action: "save", value: bookingDraftSchema.parse(input) }),
    remove: async (id: string) => store.mutate({ action: "delete", id }, true),
  };
}
