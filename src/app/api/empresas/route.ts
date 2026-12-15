import { readJson } from "@/lib/server/http";
import { rejectCrossOrigin } from "@/lib/server/request-origin";
import { NextResponse } from "next/server";
import {
  companyCookie,
  currentCompany,
  listCompanies,
  saveCompany,
} from "@/lib/server/companies";
export const runtime = "nodejs";
export async function POST(request: Request) {
  const originError = rejectCrossOrigin(request);
  if (originError) return originError;
  try {
    const body = (await readJson(request)) as {
      action?: string;
      id?: string;
      company?: unknown;
    };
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
      secure:
        process.env.RENDER === "true" ||
        (process.env.PUBLIC_SITE_URL || "").startsWith("https://") ||
        new URL(request.url).protocol === "https:",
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
