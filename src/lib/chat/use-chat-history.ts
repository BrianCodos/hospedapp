"use client";
import { useServerRecords } from "@/lib/use-server-records";
import type { RecentChat } from "./schema";
export type { RecentChat, ChatMessage } from "./schema";
export function useChatHistory() {
  const store = useServerRecords<RecentChat>("/api/admin/chats");
  return {
    chats: [...store.rows].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    ),
    ready: store.ready,
    error: store.error,
    save: (chat: RecentChat) => store.mutate({ action: "save", value: chat }),
  };
}
