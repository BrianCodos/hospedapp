"use client";
import { useState } from "react";
import { Filter, X } from "lucide-react";

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .trim();
export function useColumnFilters() {
  const [values, setValues] = useState<Record<string, string>>({});
  return {
    values,
    set: (key: string, value: string) =>
      setValues((current) => ({ ...current, [key]: value })),
    clear: () => setValues({}),
    active: Object.values(values).some(Boolean),
    matches: (row: Record<string, string>) =>
      Object.entries(values).every(
        ([key, value]) =>
          !value || normalize(row[key] ?? "").includes(normalize(value)),
      ),
  };
}
export function ColumnFilter({
  label,
  value = "",
  onChange,
  options,
  type = "search",
}: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  options?: { value: string; label: string }[];
  type?: "search" | "date";
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="column-filter">
      <div className="column-filter-heading">
        <span>{label}</span>
        <button
          type="button"
          className={`column-filter-toggle${value ? " is-active" : ""}`}
          aria-label={`Filtrar por ${label.toLocaleLowerCase("es")}`}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Filter size={14} aria-hidden />
        </button>
      </div>
      {open && (
        <div className="column-filter-control">
          {options ? (
            <select
              aria-label={`Filtro: ${label}`}
              value={value}
              onChange={(e) => onChange(e.target.value)}
            >
              <option value="">Todos</option>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={type}
              aria-label={`Filtro: ${label}`}
              placeholder="Filtrar…"
              value={value}
              onChange={(e) => onChange(e.target.value)}
            />
          )}
        </div>
      )}
    </div>
  );
}
export function FilterResults({
  count,
  total,
  onClear,
}: {
  count: number;
  total: number;
  onClear: () => void;
}) {
  return (
    <div className="table-filter-results">
      <span role="status">
        {count} de {total} filas coinciden
      </span>
      <button type="button" onClick={onClear}>
        <X size={14} aria-hidden />
        Limpiar filtros de tabla
      </button>
    </div>
  );
}
