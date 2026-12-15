"use client";
import {
  ColumnFilter,
  FilterResults,
  useColumnFilters,
} from "@/components/tables/column-filters";
import Link from "next/link";
import { useState } from "react";
import { Plus, Search, Pencil, Users, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import { EmptyState } from "@/components/ui/empty-state";
import { initials } from "@/lib/reservations/format";
import { searchContacts, type Contact } from "@/lib/users/contacts";
import { useContacts } from "@/lib/users/use-contacts";
import { ContactEditor } from "./contact-editor";
export function UsersList({ initialContacts }: { initialContacts: Contact[] }) {
  const { contacts, save, error } = useContacts(initialContacts);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Contact | null | undefined>();
  const [message, setMessage] = useState("");
  const filters = useColumnFilters();
  const searched = searchContacts(contacts, query);
  const filtered = searched.filter((contact) =>
    filters.matches({
      name: contact.name,
      contact: `${contact.email || "Sin correo"} ${contact.phone || "Sin teléfono"}`,
      document: `${contact.document || "Sin registrar"} ${contact.documentType}`,
      location:
        [contact.city, contact.country].filter(Boolean).join(", ") ||
        "Sin registrar",
    }),
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Usuarios</h1>
        </div>
        <Button
          onClick={() => {
            setMessage("");
            setEditing(null);
          }}
        >
          <Plus size={18} />
          Nuevo usuario
        </Button>
      </div>
      <Panel className="users-toolbar">
        <div className="search-field">
          <Search size={18} aria-hidden />
          <Input
            aria-label="Buscar usuarios"
            placeholder="Buscar nombre, correo, teléfono o documento…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span className="users-count">
          <Users size={18} />
          {contacts.length} usuarios
        </span>
      </Panel>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <p role="status" className="save-status">
        {message}
      </p>
      <Panel>
        {filters.active && (
          <FilterResults
            count={filtered.length}
            total={searched.length}
            onClear={filters.clear}
          />
        )}
        {searched.length ? (
          <div className="table-scroll">
            <table className="users-table">
              <caption className="sr-only">
                Usuarios y datos de contacto
              </caption>
              <thead>
                <tr>
                  {[
                    { key: "name", label: "Usuario" },
                    { key: "contact", label: "Contacto" },
                    { key: "document", label: "Documento" },
                    { key: "location", label: "Ubicación" },
                  ].map((column) => (
                    <th scope="col" key={column.key}>
                      <ColumnFilter
                        label={column.label}
                        value={filters.values[column.key]}
                        onChange={(value) => filters.set(column.key, value)}
                      />
                    </th>
                  ))}
                  <th>
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((contact) => (
                  <tr key={contact.id}>
                    <td>
                      <div className="user-person">
                        <span className="avatar" aria-hidden>
                          {initials(contact.name)}
                        </span>
                        <Link
                          href={`/admin/usuarios/${contact.id}`}
                          className="user-profile-link"
                        >
                          <strong>{contact.name}</strong>
                        </Link>
                      </div>
                    </td>
                    <td>
                      <span>{contact.email || "Sin correo"}</span>
                      <small>{contact.phone || "Sin teléfono"}</small>
                    </td>
                    <td>
                      <span>{contact.document || "Sin registrar"}</span>
                      <small>{contact.documentType}</small>
                    </td>
                    <td>
                      {[contact.city, contact.country]
                        .filter(Boolean)
                        .join(", ") || "Sin registrar"}
                    </td>
                    <td>
                      <div className="user-row-actions">
                        <Button asChild variant="ghost" size="sm">
                          <Link
                            href={`/admin/usuarios/${contact.id}`}
                            aria-label={`Ver usuario ${contact.name}`}
                          >
                            <Eye size={16} />
                            Ver
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Editar usuario ${contact.name}`}
                          onClick={() => {
                            setMessage("");
                            setEditing(contact);
                          }}
                        >
                          <Pencil size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!filtered.length && (
                  <tr>
                    <td className="table-no-results" colSpan={5}>
                      No hay usuarios que coincidan con los filtros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="No encontramos usuarios"
            description="Prueba con otro nombre, correo, teléfono o documento."
            action={
              <Button variant="secondary" onClick={() => setQuery("")}>
                Limpiar búsqueda
              </Button>
            }
          />
        )}
        <div className="panel-foot" aria-live="polite">
          <span>
            {filtered.length} de {contacts.length} usuarios
          </span>
          <span>Directorio de clientes</span>
        </div>
      </Panel>
      {editing !== undefined && (
        <ContactEditor
          contact={editing}
          onClose={() => setEditing(undefined)}
          onSave={async (contact) => {
            await save(contact);
            setQuery("");
            setMessage(
              editing
                ? "Datos del usuario actualizados."
                : "Usuario creado correctamente.",
            );
          }}
        />
      )}
    </>
  );
}
