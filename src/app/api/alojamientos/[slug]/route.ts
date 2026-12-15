import {
  handlePropertyDelete,
  handlePropertyWrite,
} from "@/lib/server/property-handler";
export const runtime = "nodejs";
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  return handlePropertyWrite(request, (await params).slug);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  return handlePropertyDelete(request, (await params).slug);
}
