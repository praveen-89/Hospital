import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET: list appointment types, with optional doctorId filter
export async function GET(req: Request) {
  const ok = await requireRole(["SUPERADMIN"]);
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const doctorId = searchParams.get("doctorId") || undefined;
  const types = await prisma.appointmentType.findMany({
    where: doctorId ? { doctorId } : {},
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ appointmentTypes: types });
}

// POST: create appointment type
// Body: { doctorId: string, name: string, description?: string, durationMin?: number, fee?: number }
export async function POST(req: Request) {
  const ok = await requireRole(["SUPERADMIN"]);
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { doctorId, name, description, durationMin, fee } = body || {};
  if (!doctorId || !name) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  const created = await prisma.appointmentType.create({
    data: {
      doctorId,
      name,
      description: description ?? null,
      durationMin: typeof durationMin === "number" ? durationMin : 30,
      fee: typeof fee === "number" ? fee : 500,
    },
  });
  return NextResponse.json({ appointmentType: created }, { status: 201 });
}
