import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole } from "@/lib/auth";

export const runtime = "nodejs";

// GET: list reports (latest 50)
export async function GET() {
  const ok = await requireRole(["SUPERADMIN"]);
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const reports = await prisma.report.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      doctor: { include: { user: true } },
      patient: { include: { user: true } },
    },
  });
  return NextResponse.json({ reports });
}
