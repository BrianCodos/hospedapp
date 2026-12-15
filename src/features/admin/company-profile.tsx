"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PropertyPhotos } from "@/components/editor/property-photos";
import { useCompany } from "@/lib/companies/context";
import type { Company } from "@/lib/companies/types";
export function CompanyProfile({ companies }: { companies: Company[] }) {
  const company = useCompany();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  async function switchCompany(id: string) {
    if (busy || id === company.id) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/empresas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "switch", id }),
      });
      if (!response.ok) throw new Error("No se pudo cambiar de empresa.");
      router.refresh();
    } catch {
      setError("No se pudo cambiar de empresa. Inténtalo de nuevo.");
      setBusy(false);
    }
  }
  async function save(
    event: FormEvent<HTMLFormElement>,
    action: "create" | "update",
  ) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const value =
        action === "create"
          ? { name: data.get("name") }
          : {
              name: data.get("name"),
              email: data.get("email"),
              phone: data.get("phone"),
              address: data.get("address"),
              logo: JSON.parse(String(data.get("photos") || "[]"))[0] || "",
            };
      const response = await fetch("/api/empresas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, company: value }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      if (action === "create") {
        router.push("/admin");
        router.refresh();
      } else {
        setMessage("Perfil de empresa actualizado.");
        router.refresh();
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "No pudimos guardar.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="page-heading">
        <h1>Perfil de empresa</h1>
        {companies.length > 1 && (
          <label className="company-select-field">
            Cambiar de empresa
            <select
              className="input"
              aria-label="Empresa activa"
              value={company.id}
              disabled={busy || uploading}
              onChange={(event) => switchCompany(event.target.value)}
            >
              {companies.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <section className="panel property-editor">
        <form onSubmit={(event) => save(event, "update")}>
          <fieldset disabled={busy || uploading}>
            <div className="property-editor-grid">
              <label>
                Nombre de la empresa
                <Input
                  name="name"
                  required
                  minLength={2}
                  maxLength={100}
                  defaultValue={company.name}
                />
              </label>
              <label>
                Correo de la empresa
                <Input name="email" type="email" defaultValue={company.email} />
              </label>
              <label>
                Teléfono de la empresa
                <Input
                  name="phone"
                  maxLength={40}
                  defaultValue={company.phone}
                />
              </label>
              <label className="editor-wide">
                Dirección de la empresa
                <Input
                  name="address"
                  maxLength={300}
                  defaultValue={company.address}
                />
              </label>
              <PropertyPhotos
                disabled={busy}
                initial={company.logo ? [company.logo] : []}
                onPendingChange={setUploading}
                maxPhotos={1}
                label="Logo de la empresa"
              />
            </div>
            <div className="editor-actions">
              <Button type="submit">
                {busy ? "Guardando…" : "Guardar perfil"}
              </Button>
            </div>
          </fieldset>
        </form>
      </section>
      <section className="panel property-editor company-create-panel">
        <h2>Crear otra empresa</h2>
        <p>El nuevo espacio comienza sin alojamientos, clientes ni reservas.</p>
        <form onSubmit={(event) => save(event, "create")}>
          <label>
            Nombre de la nueva empresa
            <Input name="name" required minLength={2} maxLength={100} />
          </label>
          <div className="editor-actions">
            <Button
              type="submit"
              variant="secondary"
              disabled={busy || uploading}
            >
              Crear empresa
            </Button>
          </div>
        </form>
      </section>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="save-status" role="status">
          {message}
        </p>
      )}
    </>
  );
}
