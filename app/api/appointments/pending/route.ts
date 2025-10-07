import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser, getUserRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET /api/appointments/pending?doctorId=optional
// For DOCTOR: returns pending for the current doctor's profile
// For SUPERADMIN: can filter by doctorId or returns all pending limited
export async function GET(req: Request) {
  try {
    const role = await getUserRole();
    const user = await getSessionUser();
    if (!role || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const doctorIdQ = searchParams.get("doctorId") || undefined;

    let where: any = { status: "PENDING" };

    if (role === "DOCTOR") {
      const doctor = await prisma.doctorProfile.findUnique({ where: { userId: (user as any).id } });
      if (!doctor) return NextResponse.json({ error: "Doctor profile not found" }, { status: 400 });
      where.doctorId = doctor.id;
    } else if (role === "SUPERADMIN" && doctorIdQ) {
      where.doctorId = doctorIdQ;
    }

    const items = await prisma.appointment.findMany({
      where,
      include: {
        doctor: { include: { user: true } },
        patient: { include: { user: true } },
      },
      orderBy: { startsAt: "asc" },
      take: 100,
    });

    return NextResponse.json({ appointments: items });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to fetch pending appointments" }, { status: 500 });
  }
}
