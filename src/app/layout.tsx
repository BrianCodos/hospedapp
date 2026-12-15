import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import "./marketing.css";
import "./layout-system.css";
import "./reservation-document.css";
import "./property-editor.css";
export const metadata: Metadata = {
  title: {
    default: "Hospedapp · Tu estancia, en orden",
    template: "%s · Hospedapp",
  },
  description: "Plataforma de consulta de reservas para alojamientos.",
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
