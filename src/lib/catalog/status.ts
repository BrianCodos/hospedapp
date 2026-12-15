export const propertyStatuses = [
  "published",
  "review",
  "unavailable",
  "renovating",
] as const;
export type PropertyStatus = (typeof propertyStatuses)[number];
export const propertyStatusLabels: Record<PropertyStatus, string> = {
  published: "Publicado",
  review: "En revisión",
  unavailable: "No disponible",
  renovating: "En remodelación",
};
export function propertyStatus(stay: {
  status?: PropertyStatus;
  published?: boolean;
}): PropertyStatus {
  return stay.status || (stay.published === false ? "review" : "published");
}
