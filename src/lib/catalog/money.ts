export const CURRENCY = "EUR" as const;
export const roundMoney = (amount: number) =>
  Math.round((amount + Number.EPSILON) * 100) / 100;
export const formatMoney = (amount: number) =>
  new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
