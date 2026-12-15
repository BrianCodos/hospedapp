import "server-only";
import QRCode from "qrcode";
export function reservationUrl(origin: string, token: string) {
  const base = new URL(
    process.env.PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || origin,
  );
  if (
    !["http:", "https:"].includes(base.protocol) ||
    base.username ||
    base.password
  )
    throw new Error("URL pública inválida");
  return new URL(`/reserva/${token}`, base.origin).href;
}
export async function reservationQr(url: string) {
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: "M",
    margin: 4,
    width: 400,
  });
}
