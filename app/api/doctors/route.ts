import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const runtime = "nodejs";

// GET /api/doctors - list doctors with basic profile
export async function GET() {
  try {
    const doctors = await prisma.doctorProfile.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ doctors });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to fetch doctors" }, { status: 500 });
  }
}
