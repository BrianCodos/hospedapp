import type { Traveler } from "@/lib/reservations/travelers";
import { Input } from "@/components/ui/input";
import type { Contact } from "@/lib/users/contacts";
import { DocumentCapture } from "./document-capture";
export function TravelerForms({
  adults,
  childCount,
  holderTravels,
  holder,
  initial = [],
  initialValues,
  restoreHolder = false,
}: {
  adults: number;
  childCount: number;
  holderTravels: boolean;
  holder?: Contact;
  initial?: Traveler[];
  initialValues?: Record<string, string>;
  restoreHolder?: boolean;
}) {
  return (
    <div className="traveler-forms">
      {(["adult", "child"] as const).flatMap((type) =>
        Array.from(
          {
            length: Math.min(
              20,
              Math.max(0, type === "adult" ? adults : childCount),
            ),
          },
          (_, index) => {
            const prefix = `traveler-${type}-${index}`;
            const copyHolder = type === "adult" && index === 0 && holderTravels;
            const traveler = initial.filter((person) => person.type === type)[
              index
            ];
            const profile = copyHolder ? (holder ?? traveler) : traveler;
            const restored = (field: string) =>
              !copyHolder || restoreHolder
                ? initialValues?.[`${prefix}-${field}`]
                : undefined;
            const title =
              type === "adult" ? `Adulto ${index + 1}` : `Niño ${index + 1}`;
            return (
              <fieldset
                key={`${prefix}-${copyHolder ? `${holder?.id}-${holder?.name}-${holder?.email}-${holder?.phone}-${holder?.document}` : "independent"}`}
                className="traveler-form"
              >
                <legend>
                  {title}
                  {copyHolder && " · Titular"}
                </legend>
                <DocumentCapture person={title} />
                <div className="contact-form-grid">
                  <label className="contact-field">
                    <span>Nombre completo *</span>
                    <Input
                      name={`${prefix}-name`}
                      required
                      minLength={2}
                      maxLength={200}
                      defaultValue={restored("name") ?? profile?.name}
                    />
                  </label>
                  {type === "child" && (
                    <label className="contact-field">
                      <span>Edad al llegar *</span>
                      <Input
                        name={`${prefix}-age`}
                        defaultValue={
                          restored("age") ??
                          (traveler?.type === "child"
                            ? traveler.age
                            : undefined)
                        }
                        type="number"
                        min={0}
                        max={17}
                        required
                        step={1}
                      />
                    </label>
                  )}
                  <label className="contact-field">
                    <span>Tipo de documento</span>
                    <select
                      className="input"
                      name={`${prefix}-documentType`}
                      defaultValue={
                        restored("documentType") ?? profile?.documentType ?? ""
                      }
                    >
                      <option value="">Sin registrar</option>
                      <option>Cédula de ciudadanía</option>
                      <option>Cédula de extranjería</option>
                      <option>Pasaporte</option>
                      <option>Tarjeta de identidad</option>
                      <option>Registro civil</option>
                      <option>Otro</option>
                    </select>
                  </label>
                  <label className="contact-field">
                    <span>Número de documento</span>
                    <Input
                      name={`${prefix}-document`}
                      maxLength={200}
                      defaultValue={restored("document") ?? profile?.document}
                    />
                  </label>
                  <label className="contact-field">
                    <span>Nacionalidad</span>
                    <Input
                      name={`${prefix}-nationality`}
                      maxLength={200}
                      defaultValue={
                        restored("nationality") ?? traveler?.nationality
                      }
                    />
                  </label>
                  {type === "adult" && (
                    <>
                      <label className="contact-field">
                        <span>Correo electrónico</span>
                        <Input
                          name={`${prefix}-email`}
                          type="email"
                          maxLength={200}
                          defaultValue={restored("email") ?? profile?.email}
                        />
                      </label>
                      <label className="contact-field">
                        <span>Teléfono</span>
                        <Input
                          name={`${prefix}-phone`}
                          type="tel"
                          maxLength={30}
                          defaultValue={restored("phone") ?? profile?.phone}
                        />
                      </label>
                    </>
                  )}
                </div>
              </fieldset>
            );
          },
        ),
      )}
    </div>
  );
}
