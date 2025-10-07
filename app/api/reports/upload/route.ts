import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireRole, getSessionUser } from "@/lib/auth";
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";

// POST /api/reports/upload
// Expects multipart/form-data via request.formData()
// Fields: patientId (required), doctorId (required), title (required), content (optional), appointmentId (optional), file (optional)
export async function POST(req: Request) {
  try {
    // Allow SUPERADMIN, DOCTOR, and PATIENT to upload
    const role = await requireRole(["SUPERADMIN", "DOCTOR", "PATIENT"]);
    if (!role) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const currentUser = await getSessionUser();

    const form = await req.formData();
    let patientId = String(form.get("patientId") || "");
    let doctorId = String(form.get("doctorId") || "");
    const title = String(form.get("title") || "");
    const contentRaw = String(form.get("content") || "");
    const appointmentId = form.get("appointmentId") ? String(form.get("appointmentId")) : undefined;
    const file = form.get("file") as File | null;

    // Infer ownership where possible
    if (role === "PATIENT") {
      // Derive patientId from current user
      const patient = await prisma.patientProfile.findUnique({ where: { userId: (currentUser as any).id } });
      if (!patient) return NextResponse.json({ error: "Patient profile not found" }, { status: 400 });
      patientId = patient.id;
    }

    if (role === "DOCTOR" && !doctorId) {
      const doctor = await prisma.doctorProfile.findUnique({ where: { userId: (currentUser as any).id } });
      if (!doctor) return NextResponse.json({ error: "Doctor profile not found" }, { status: 400 });
      doctorId = doctor.id;
    }

    if (!patientId || !doctorId || !title) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    let savedPath: string | undefined;
    if (file && typeof file.arrayBuffer === "function") {
      // Validate file type by extension and mime when available
      const allowedExt = ["pdf", "jpg", "jpeg", "png"];
      const name = file.name || "upload";
      const ext = name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
      const type = (file as any).type as string | undefined;
      const mimeOk = type ? [
        "application/pdf",
        "image/jpeg",
        "image/jpg",
        "image/png",
      ].includes(type.toLowerCase()) : true;
      if (!allowedExt.includes(ext) || !mimeOk) {
        return NextResponse.json({ error: "Invalid file type. Allowed: pdf, jpg, jpeg, png" }, { status: 400 });
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const uploadsDir = path.join(process.cwd(), "public", "uploads");
      await fs.mkdir(uploadsDir, { recursive: true });
      const filenameSafe = `${Date.now()}-${name.replace(/[^a-zA-Z0-9_.-]/g, "_")}`;
      const diskPath = path.join(uploadsDir, filenameSafe);
      await fs.writeFile(diskPath, buffer);
      savedPath = `/uploads/${filenameSafe}`;
    }

    const content = savedPath ? `File: ${savedPath}\n\n${contentRaw}` : contentRaw;

    const report = await prisma.report.create({
      data: {
        patientId,
        doctorId,
        appointmentId: appointmentId ?? null,
        title,
        content,
      },
    });

    return NextResponse.json({ report, file: savedPath }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to upload report" }, { status: 500 });
  }
}
