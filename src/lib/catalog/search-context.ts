export type SearchParams = Record<string, string | string[] | undefined>;
export type SearchContext = {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
};
function date(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return "";
  const parsed = new Date(value + "T00:00:00Z");
  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
    ? value
    : "";
}
export function readSearchContext(params: SearchParams): SearchContext {
  const checkIn = date(params.entrada);
  const departure = date(params.salida);
  const children =
    typeof params.ninos === "string" && /^\d+$/.test(params.ninos)
      ? Number(params.ninos)
      : 0;
  const total =
    typeof params.huespedes === "string" && /^\d+$/.test(params.huespedes)
      ? Number(params.huespedes)
      : 1;
  const adults =
    typeof params.adultos === "string" && /^\d+$/.test(params.adultos)
      ? Number(params.adultos)
      : total - children;
  const valid =
    Number.isInteger(adults) &&
    adults >= 1 &&
    children >= 0 &&
    adults + children <= 20;
  return {
    checkIn,
    checkOut: checkIn && departure > checkIn ? departure : "",
    adults: valid ? adults : 1,
    children: valid ? children : 0,
  };
}
export function searchContextQuery(context: SearchContext) {
  const params = new URLSearchParams({
    adultos: String(context.adults),
    ninos: String(context.children),
    huespedes: String(context.adults + context.children),
  });
  if (context.checkIn) params.set("entrada", context.checkIn);
  if (context.checkOut) params.set("salida", context.checkOut);
  return params.toString();
}
