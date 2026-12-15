import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import "./marketing.css";
import "./layout-system.css";
import "./reservation-document.css";
import "./property-editor.css";
import "./admin-chat.css";
import "./booking-editor.css";
import "./table-filters.css";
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
      <body>
        {process.env.APP_ENV === "staging" && (
          <div
            role="status"
            style={{
              padding: "8px 16px",
              background: "#fff3cd",
              color: "#5c4400",
              textAlign: "center",
              fontSize: 13,
            }}
          >
            Entorno de pruebas · Administración sin login · Utiliza únicamente
            datos ficticios.
          </div>
        )}
        {children}
      </body>
    </html>
  );
}
