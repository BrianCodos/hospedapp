"use client";
import { useEffect, useSyncExternalStore } from "react";
import { useCompany } from "@/lib/companies/context";
type State = { rows: unknown[]; ready: boolean; error: string };
const empty: State = { rows: [], ready: false, error: "" };
const states = new Map<string, State>();
const listeners = new Set<() => void>();
const pending = new Map<string, Promise<void>>();
const generations = new Map<string, number>();
function emit() {
  for (const listener of listeners) listener();
}
function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}
export function useServerRecords<T extends { id: string }>(
  endpoint: string,
  seed: T[] = [],
) {
  const company = useCompany();
  const key = `${company.id}:${endpoint}`;
  const state = useSyncExternalStore(
    subscribe,
    () => states.get(key) ?? empty,
    () => empty,
  );
  async function load() {
    if (pending.has(key)) return pending.get(key);
    const generation = generations.get(key) ?? 0;
    const promise = (async () => {
      try {
        const response = await fetch(endpoint, {
          cache: "no-store",
          headers: { "X-Company-Id": company.id },
          signal: AbortSignal.timeout(20000),
        });
        const data = await response.json();
        if (!response.ok || !Array.isArray(data))
          throw new Error(
            data.error || "No pudimos cargar los datos del servidor.",
          );
        if ((generations.get(key) ?? 0) === generation)
          states.set(key, { rows: data, ready: true, error: "" });
      } catch (error) {
        if ((generations.get(key) ?? 0) === generation)
          states.set(key, {
            ...(states.get(key) ?? empty),
            error:
              error instanceof Error ? error.message : "Error de conexión.",
          });
      } finally {
        pending.delete(key);
        emit();
      }
    })();
    pending.set(key, promise);
    return promise;
  }
  useEffect(() => {
    void load();
    const refresh = () => {
      void load();
    };
    const interval = window.setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
    // The key captures both the endpoint and company; changing either reloads the collection.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  async function mutate(body: unknown, remove = false): Promise<T> {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Company-Id": company.id,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error || "No pudimos guardar. Inténtalo de nuevo.");
    generations.set(key, (generations.get(key) ?? 0) + 1);
    const previous = (states.get(key)?.rows ?? seed) as T[];
    states.set(key, {
      rows: [
        ...(remove ? [] : [data]),
        ...previous.filter((row) => row.id !== data.id),
      ],
      ready: true,
      error: "",
    });
    emit();
    return data;
  }
  return {
    rows: (state.ready ? state.rows : seed) as T[],
    ready: state.ready,
    error: state.error,
    mutate,
    reload: load,
  };
}
