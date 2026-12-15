import { describe, it, expect } from "vitest";
import {
  blankContact,
  searchContacts,
  validateContact,
} from "../src/lib/users/contacts";
const ana = {
  ...blankContact,
  id: "1",
  name: "Ana Pérez",
  email: "ana@example.com",
  phone: "+57 300 000 0000",
  documentType: "Pasaporte",
  document: "ABC01",
  city: "Bogotá",
};
describe("directorio de usuarios", () => {
  it("busca ignorando acentos y combina nombre, ciudad y datos de contacto", () => {
    for (const query of ["perez bogota", "ANA@example", "ABC01", "300 000"])
      expect(searchContacts([ana], query)).toEqual([ana]);
    expect(searchContacts([ana], "no existe")).toEqual([]);
  });
  it("requiere un canal de contacto y valida los datos", () => {
    expect(() =>
      validateContact({ ...blankContact, id: "2", name: "Pedro" }, []),
    ).toThrow(/correo.*teléfono/);
    expect(() => validateContact({ ...ana, phone: "inválido" }, [])).toThrow(
      /teléfono/,
    );
    expect(() => validateContact({ ...ana, email: "incorrecto" }, [])).toThrow(
      /correo/,
    );
    expect(() => validateContact({ ...ana, documentType: "" }, [])).toThrow(
      /tipo.*documento/,
    );
  });
  it("evita duplicar correo o documento, y permite editar el mismo usuario", () => {
    expect(() =>
      validateContact({ ...ana, id: "2", email: "ANA@EXAMPLE.COM" }, [ana]),
    ).toThrow(/Ya existe/);
    expect(() =>
      validateContact(
        { ...ana, id: "2", email: "otro@example.com", document: "abc01" },
        [ana],
      ),
    ).toThrow(/Ya existe/);
    expect(validateContact({ ...ana, name: " Ana Pérez " }, [ana]).name).toBe(
      "Ana Pérez",
    );
  });
});
