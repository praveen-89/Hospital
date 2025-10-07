import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET: list users
export async function GET() {
  const ok = await requireRole(["SUPERADMIN"]);
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      doctorProfile: { select: { id: true, status: true } },
      patientProfile: { select: { id: true } },
    },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ users });
}

// PATCH: change role
// Body: { userId: string, role: 'SUPER_ADMIN' | 'DOCTOR' | 'PATIENT' }
export async function PATCH(req: Request) {
  const ok = await requireRole(["SUPERADMIN"]);
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const { userId, role } = body || {};
  if (!userId || !role) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  // Update role
  const updated = await prisma.user.update({ where: { id: userId }, data: { role } });

  // Ensure profile existence for DOCTOR/PATIENT roles
  if (role === "DOCTOR") {
    await prisma.doctorProfile.upsert({
      where: { userId },
      update: {},
      create: { userId, specialty: "General Medicine", bio: "" },
    });
  } else if (role === "PATIENT") {
    await prisma.patientProfile.upsert({ where: { userId }, update: {}, create: { userId } });
  }

  return NextResponse.json({ user: updated });
}
