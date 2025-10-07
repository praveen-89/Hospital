import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";

// GET /api/appointments/slots?doctorId=...&start=ISO&end=ISO&duration=30
// Returns available start times (ISO strings) between start and end within working hours (09:00-17:00)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get("doctorId");
    const startStr = searchParams.get("start");
    const endStr = searchParams.get("end");
    const duration = Math.max(15, Math.min(240, parseInt(searchParams.get("duration") || "30", 10) || 30));

    if (!doctorId || !startStr || !endStr) {
      return NextResponse.json({ error: "doctorId, start, end are required" }, { status: 400 });
    }
    const windowStart = new Date(startStr);
    const windowEnd = new Date(endStr);
    if (isNaN(windowStart.getTime()) || isNaN(windowEnd.getTime()) || windowEnd <= windowStart) {
      return NextResponse.json({ error: "Invalid start/end" }, { status: 400 });
    }

    // Fetch existing appointments for conflict detection (excluding CANCELLED)
    const appts = await prisma.appointment.findMany({
      where: {
        doctorId,
        status: { not: "CANCELLED" },
        OR: [
          { startsAt: { gte: windowStart, lt: windowEnd } },
          { endsAt: { gt: windowStart, lte: windowEnd } },
          { startsAt: { lte: windowStart }, endsAt: { gte: windowEnd } },
        ],
      },
      select: { startsAt: true, endsAt: true },
    });

    // Generate candidate slots per day between 09:00-17:00
    const slots: string[] = [];
    const stepMs = 30 * 60 * 1000; // 30m grid for display
    const durationMs = duration * 60 * 1000;

    // Normalize to the start of the window at next step
    const startMs = windowStart.getTime();
    const endMs = windowEnd.getTime();

    const dayStartHour = 9;
    const dayEndHour = 17;

    for (let t = startMs; t < endMs; t += stepMs) {
      const d = new Date(t);
      // Working hours window for this date
      const dayStart = new Date(d);
      dayStart.setHours(dayStartHour, 0, 0, 0);
      const dayEnd = new Date(d);
      dayEnd.setHours(dayEndHour, 0, 0, 0);

      const slotStart = d;
      const slotEnd = new Date(slotStart.getTime() + durationMs);

      // Within global window and working hours
      if (slotStart < windowStart || slotEnd > windowEnd) continue;
      if (slotStart < dayStart || slotEnd > dayEnd) continue;
      if (slotStart.getTime() < Date.now()) continue; // no past slots

      // Conflict detection: overlaps with any appointment
      const overlaps = appts.some((a: { startsAt: Date; endsAt: Date }) => slotStart < a.endsAt && slotEnd > a.startsAt);
      if (overlaps) continue;

      slots.push(slotStart.toISOString());
    }

    return NextResponse.json({ slots, durationMinutes: duration });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to compute slots" }, { status: 500 });
  }
}
