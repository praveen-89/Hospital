import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";

// GET /api/doctors/:id - get doctor profile by id
export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    const doctor = await prisma.doctorProfile.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
        appointments: {
          take: 10,
          orderBy: { startsAt: "desc" },
        },
      },
    });

    if (!doctor) return NextResponse.json({ error: "Not found" }, { status: 404 });

    return NextResponse.json({ doctor });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to fetch doctor" }, { status: 500 });
  }
}
