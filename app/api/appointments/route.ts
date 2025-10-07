import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser, getUserRole, requireRole } from "@/lib/auth";

export const runtime = "nodejs";

// POST /api/appointments - create a new appointment
// Body: { doctorId: string, patientId: string, startsAt: string|Date, endsAt: string|Date, notes?: string }
export async function POST(req: Request) {
  try {
    const role = await getUserRole();
    if (!role) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    let { doctorId, patientId, startsAt, endsAt, notes } = body || {};

    // If PATIENT creates, infer patientId from session
    if (role === "PATIENT") {
      const user = await getSessionUser();
      const patient = user
        ? await prisma.patientProfile.findUnique({ where: { userId: (user as any).id } })
        : null;
      if (!patient) return NextResponse.json({ error: "Patient profile not found" }, { status: 400 });
      patientId = patient.id;
    }

    if (!doctorId || !patientId || !startsAt || !endsAt) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const start = new Date(startsAt);
    const end = new Date(endsAt);
    if (!(start instanceof Date) || isNaN(start.getTime()) || !(end instanceof Date) || isNaN(end.getTime()) || end <= start) {
      return NextResponse.json({ error: "Invalid time range" }, { status: 400 });
    }

    // Conflict detection: any overlapping appt for the doctor that is not CANCELLED
    const conflict = await prisma.appointment.findFirst({
      where: {
        doctorId,
        status: { not: "CANCELLED" },
        OR: [
          { startsAt: { lt: end }, endsAt: { gt: start } },
        ],
      },
    });
    if (conflict) {
      return NextResponse.json({ error: "Slot is not available" }, { status: 409 });
    }

    const created = await prisma.appointment.create({
      data: {
        doctorId,
        patientId,
        startsAt: start,
        endsAt: end,
        status: "PENDING",
        notes: notes ?? null,
      },
    });

    return NextResponse.json({ appointment: created }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to create appointment" }, { status: 500 });
  }
}
