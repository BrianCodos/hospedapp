import { NextResponse, type NextRequest } from "next/server";
import { requiresAdminBlock } from "@/lib/server/deployment-policy";
import { rejectCrossOrigin } from "@/lib/server/request-origin";
import { checkWriteLimit } from "@/lib/server/rate-limit";
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const administrative =
    path === "/admin" ||
    path.startsWith("/admin/") ||
    path.startsWith("/api/admin/") ||
    path === "/api/empresas" ||
    path === "/api/reservas/documento" ||
    path === "/api/reservas/consultar" ||
    (path.startsWith("/api/alojamientos") &&
      !(
        request.method === "GET" &&
        path.startsWith("/api/alojamientos/imagenes/")
      ));
  if (administrative && requiresAdminBlock())
    return NextResponse.json(
      { error: "Administración deshabilitada hasta configurar autenticación." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
  if (
    path.startsWith("/api/") &&
    !["GET", "HEAD", "OPTIONS"].includes(request.method)
  ) {
    const error = rejectCrossOrigin(request);
    if (error) return error;
    try {
      const limited = await checkWriteLimit(path);
      if (limited) return limited;
    } catch {
      return NextResponse.json(
        { error: "Servicio temporalmente no disponible." },
        { status: 503 },
      );
    }
  }
  const response = NextResponse.next();
  if (
    path.startsWith("/api/") ||
    path.startsWith("/admin") ||
    path.startsWith("/reserva/")
  )
    response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = {
  matcher: ["/admin/:path*", "/api/:path*", "/reserva/:path*"],
};
