import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export const runtime = "nodejs";

// DELETE /api/admin/reports/:id
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ok = await requireRole(["SUPERADMIN"]);
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = params;
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.report.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
