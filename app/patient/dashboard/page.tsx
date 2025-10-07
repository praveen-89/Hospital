import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import QuickReportUpload from "@/components/QuickReportUpload";
import ChatThread from "@/components/ChatThread";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function PatientDashboardPage() {
  const session = await auth();
  const userId = (session?.user as any)?.id as string | undefined;
  if (!userId) {
    return (
      <div className="p-6">
        <p>Please sign in.</p>
      </div>
    );
  }

  const patient = await prisma.patientProfile.findUnique({ where: { userId } });
  if (!patient) {
    return (
      <div className="p-6">
        <p>Patient profile not found.</p>
      </div>
    );
  }

  const [appts, reports, doctorLinks] = await Promise.all([
    prisma.appointment.findMany({
      where: { patientId: patient.id, startsAt: { gte: new Date() } },
      orderBy: { startsAt: "asc" },
      take: 5,
      include: { doctor: { include: { user: true } } },
    }),
    prisma.report.findMany({
      where: { patientId: patient.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { doctor: { include: { user: true } } },
    }),
    // Latest threads - infer from last 3 doctors the patient interacted with via appointments
    prisma.appointment.findMany({
      where: { patientId: patient.id },
      orderBy: { startsAt: "desc" },
      take: 3,
      include: { doctor: { include: { user: true } } },
    }),
  ]);

  // Unique doctor profiles from recent appointments
  const uniqueDoctors: Array<{ doctorId: string; doctorUserId: string; name: string | null; specialty: string }> = [];
  for (const a of doctorLinks) {
    const exists = uniqueDoctors.find((d) => d.doctorId === a.doctor.id);
    if (!exists) uniqueDoctors.push({ doctorId: a.doctor.id, doctorUserId: a.doctor.userId, name: a.doctor.user?.name || a.doctor.user?.email || "Doctor", specialty: a.doctor.specialty });
  }

  return (
    <div className="mx-auto max-w-5xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Patient Dashboard</h1>
        <Link className="underline" href="/patient">Go to patient home</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded p-4 bg-white">
          <h2 className="font-semibold mb-2">Upcoming Appointments</h2>
          <div className="space-y-2">
            {appts.length === 0 && <p className="text-sm">No upcoming appointments.</p>}
            {appts.map((a) => (
              <div key={a.id} className="text-sm text-black">
                <div className="font-medium">{a.doctor.user?.name || a.doctor.user?.email}</div>
                <div>{new Date(a.startsAt).toLocaleString()} – {new Date(a.endsAt).toLocaleTimeString()} ({a.status})</div>
              </div>
            ))}
          </div>
        </div>

        <div className="border rounded p-4 bg-white">
          <h2 className="font-semibold mb-2">Quick: Upload report & consult</h2>
          {uniqueDoctors.length > 0 ? (
            <QuickReportUpload doctorId={uniqueDoctors[0].doctorId} doctorUserId={uniqueDoctors[0].doctorUserId} onUploaded={() => {}} />
          ) : (
            <p className="text-sm">No recent doctors to consult. Book an appointment first.</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded p-4 bg-white">
          <h2 className="font-semibold mb-2">Your Reports</h2>
          <div className="space-y-2">
            {reports.length === 0 && <p className="text-sm">No reports uploaded.</p>}
            {reports.map((r) => (
              <div key={r.id} className="text-sm text-black">
                <div className="font-medium">{r.title}</div>
                <div className="opacity-80">Doctor: {r.doctor.user?.name || r.doctor.user?.email}</div>
                <div className="opacity-60 text-xs">{new Date(r.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="border rounded p-4 bg-white space-y-4">
          <h2 className="font-semibold">Message Threads</h2>
          {uniqueDoctors.length === 0 && <p className="text-sm">No threads yet. Upload a report or book an appointment to start a consultation.</p>}
          {uniqueDoctors.map((d) => (
            <ChatThread key={d.doctorUserId} peerId={d.doctorUserId} peerName={d.name} />
          ))}
        </div>
      </div>
    </div>
  );
}
