import { NextResponse } from "next/server";
import {
  companyCookie,
  currentCompany,
  listCompanies,
  saveCompany,
} from "@/lib/server/companies";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== request.headers.get("host"))
        return NextResponse.json(
          { error: "Origen no permitido." },
          { status: 403 },
        );
    } catch {
      return NextResponse.json(
        { error: "Origen no permitido." },
        { status: 403 },
      );
    }
  }
  try {
    const body = await request.json();
    let company;
    if (body.action === "switch") {
      company = (await listCompanies()).find((item) => item.id === body.id);
      if (!company)
        return NextResponse.json(
          { error: "Empresa no encontrada." },
          { status: 404 },
        );
    } else if (body.action === "create")
      company = await saveCompany(body.company);
    else if (body.action === "update")
      company = await saveCompany(body.company, (await currentCompany()).id);
    else
      return NextResponse.json({ error: "Acción no válida." }, { status: 400 });
    const response = NextResponse.json(
      { company },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(companyCookie, company.id, {
      httpOnly: true,
      sameSite: "strict",
      secure: new URL(request.url).protocol === "https:",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "No pudimos guardar la empresa. Revisa sus datos." },
      { status: 400 },
    );
  }
}
