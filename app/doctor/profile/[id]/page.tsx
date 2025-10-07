import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";
import React from "react";

// Small client component to list available slots for the next 7 days
function SlotsClient({ doctorId }: { doctorId: string }) {
  return (
    <div className="space-y-2">
      {/* Dynamically import to avoid SSR issues if window is not available */}
      {React.createElement(
        ((): any => {
          return function SlotsInner() {
            const [slots, setSlots] = React.useState<string[]>([]);
            const [loading, setLoading] = React.useState(true);
            const [error, setError] = React.useState<string | null>(null);

            React.useEffect(() => {
              (async () => {
                setLoading(true);
                setError(null);
                try {
                  const start = new Date();
                  const end = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
                  const url = new URL("/api/appointments/slots", window.location.origin);
                  url.searchParams.set("doctorId", doctorId);
                  url.searchParams.set("start", start.toISOString());
                  url.searchParams.set("end", end.toISOString());
                  url.searchParams.set("duration", "30");
                  const res = await fetch(url.toString(), { cache: "no-store" });
                  const data = await res.json();
                  if (!res.ok) throw new Error(data?.error || "Failed to load slots");
                  setSlots(data.slots || []);
                } catch (e: any) {
                  setError(e?.message || "Failed to load slots");
                } finally {
                  setLoading(false);
                }
              })();
            }, [doctorId]);

            return (
              <div className="space-y-2">
                <h3 className="font-semibold">Available slots (next 7 days)</h3>
                {loading && <p className="text-sm">Loading slots…</p>}
                {error && <p className="text-sm text-red-600">{error}</p>}
                {!loading && slots.length === 0 && <p className="text-sm">No available slots.</p>}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {slots.map((s) => (
                    <div key={s} className="border rounded px-3 py-2 bg-white">
                      <span className="text-black text-sm">{new Date(s).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          };
        })()
      )}
    </div>
  );
}

export default async function DoctorProfilePage({ params }: { params: { id: string } }) {
  const { id } = params;
  const doctor = await prisma.doctorProfile.findUnique({
    where: { id },
    include: {
      user: true,
    },
  });

  if (!doctor) return notFound();

  const bullets = (doctor.diabetesCareNotes || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl p-6 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{doctor.user?.name || "Doctor"}</h1>
        <p className="opacity-80">{doctor.specialty}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="border rounded p-4 bg-white space-y-2">
          <h2 className="font-semibold">Professional Details</h2>
          {doctor.bio && <p className="text-sm text-black">{doctor.bio}</p>}
          <ul className="text-sm text-black space-y-1">
            <li>
              <span className="font-semibold">Experience:</span> {doctor.experienceYears ?? "—"} years
            </li>
            <li>
              <span className="font-semibold">Rating:</span> {doctor.rating ?? "—"} / 5
            </li>
            <li>
              <span className="font-semibold">Consultation Fee:</span> {doctor.consultationFee != null ? `${doctor.consultationFee}` : "—"}
            </li>
            <li>
              <span className="font-semibold">Consultation Modes:</span> {doctor.consultationModes || "—"}
            </li>
          </ul>
        </div>

        <div className="border rounded p-4 bg-white space-y-2">
          <h2 className="font-semibold">Diabetes Care</h2>
          {bullets.length > 0 ? (
            <ul className="list-disc pl-5 text-sm text-black space-y-1">
              {bullets.map((b, i) => (
                <li key={i}>{b.replace(/^[-\s]*/, "")}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-black">No diabetes care notes available.</p>
          )}
        </div>
      </div>

      <div className="border rounded p-4 bg-white">
        <SlotsClient doctorId={doctor.id} />
      </div>
    </div>
  );
}
