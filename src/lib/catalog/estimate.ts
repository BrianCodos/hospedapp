import { roundMoney } from "./money";
export type Estimate = {
  nights: number;
  subtotal: number;
  cleaning: number;
  total: number;
};
const validDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;
export function estimateStay(
  checkIn: string,
  checkOut: string,
  nightlyRate: number,
  cleaningFee: number,
): Estimate | null {
  if (
    !validDate(checkIn) ||
    !validDate(checkOut) ||
    !Number.isFinite(nightlyRate) ||
    nightlyRate < 0 ||
    !Number.isFinite(cleaningFee) ||
    cleaningFee < 0
  )
    return null;
  const nights = (Date.parse(checkOut) - Date.parse(checkIn)) / 86400000;
  if (nights < 1 || nights > 90) return null;
  const subtotal = roundMoney(nights * nightlyRate);
  return {
    nights,
    subtotal,
    cleaning: roundMoney(cleaningFee),
    total: roundMoney(subtotal + cleaningFee),
  };
}
