import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export const runtime = "nodejs";

// PATCH: update appointment type
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ok = await requireRole(["SUPERADMIN"]);
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = params;
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const body = await req.json();
  const { name, description, durationMin, fee } = body || {};
  const updated = await prisma.appointmentType.update({
    where: { id },
    data: {
      name: typeof name === "string" ? name : undefined,
      description: typeof description === "string" ? description : undefined,
      durationMin: typeof durationMin === "number" ? durationMin : undefined,
      fee: typeof fee === "number" ? fee : undefined,
    },
  });
  return NextResponse.json({ appointmentType: updated });
}

// DELETE: delete appointment type
export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ok = await requireRole(["SUPERADMIN"]);
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = params;
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.appointmentType.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
