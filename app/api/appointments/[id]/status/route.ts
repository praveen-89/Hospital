import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSessionUser, getUserRole } from "@/lib/auth";

export const runtime = "nodejs";

// PUT /api/appointments/:id/status
// Body: { action: 'approve' | 'reject' }
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getSessionUser();
    const role = await getUserRole();
    if (!user || !role) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = params;
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    const body = await req.json();
    const action = (body?.action as string | undefined)?.toLowerCase();
    if (!action || !["approve", "reject"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const appt = await prisma.appointment.findUnique({
      where: { id },
      include: { doctor: { select: { userId: true } }, patient: { include: { user: true } } },
    });
    if (!appt) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // Authorization: SUPERADMIN can always update; DOCTOR can update only their own appointments
    if (role === "DOCTOR" && appt.doctor.userId !== (user as any).id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!(["SUPERADMIN", "DOCTOR"].includes(role))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const status = action === "approve" ? "APPROVED" : "CANCELLED";
    const updated = await prisma.appointment.update({
      where: { id },
      data: { status },
    });

    // Notify patient via message
    try {
      const patientUserId = appt.patient.userId;
      const doctorUserId = appt.doctor.userId;
      const bodyText =
        action === "approve"
          ? `Your appointment has been approved for ${new Date(appt.startsAt).toLocaleString()}.`
          : `Your appointment request for ${new Date(appt.startsAt).toLocaleString()} was rejected.`;
      await prisma.message.create({
        data: {
          senderId: doctorUserId,
          recipientId: patientUserId,
          body: bodyText,
        },
      });
    } catch (_) {
      // swallow notification errors
    }

    return NextResponse.json({ appointment: updated });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }
}
