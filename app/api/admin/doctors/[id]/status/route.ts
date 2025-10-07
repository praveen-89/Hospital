import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export const runtime = "nodejs";

// PATCH /api/admin/doctors/:id/status
// Body: { status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' }
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ok = await requireRole(["SUPERADMIN"]);
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = params;
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const body = await req.json();
  const status = body?.status as "ACTIVE" | "INACTIVE" | "SUSPENDED" | undefined;
  if (!status) return NextResponse.json({ error: "Missing status" }, { status: 400 });

  const updated = await prisma.doctorProfile.update({ where: { id }, data: { status } });
  return NextResponse.json({ doctor: updated });
}
