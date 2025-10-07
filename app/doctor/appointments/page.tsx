"use client";

import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function DoctorAppointmentsPage() {
  const { data, error, mutate, isLoading } = useSWR("/api/appointments/pending", fetcher, {
    revalidateOnFocus: true,
  });

  async function act(id: string, action: "approve" | "reject") {
    const res = await fetch(`/api/appointments/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j?.error || `Failed to ${action}`);
    } else {
      await mutate();
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-6 space-y-4">
      <h1 className="text-2xl font-bold">Pending Appointments</h1>
      {isLoading && <p>Loading…</p>}
      {error && <p className="text-red-600">Failed to load</p>}
      <div className="space-y-3">
        {(data?.appointments || []).map((a: any) => (
          <div key={a.id} className="border rounded p-3 bg-white">
            <div className="text-black text-sm">
              <div>
                <span className="font-semibold">Patient:</span> {a.patient?.user?.name || a.patient?.user?.email}
              </div>
              <div>
                <span className="font-semibold">When:</span> {new Date(a.startsAt).toLocaleString()} – {new Date(a.endsAt).toLocaleTimeString()}
              </div>
              {a.notes && (
                <div>
                  <span className="font-semibold">Notes:</span> {a.notes}
                </div>
              )}
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={() => act(a.id, "approve")} className="bg-green-600 hover:bg-green-700 text-white rounded px-3 py-1">
                Approve
              </button>
              <button onClick={() => act(a.id, "reject")} className="bg-red-600 hover:bg-red-700 text-white rounded px-3 py-1">
                Reject
              </button>
            </div>
          </div>
        ))}
        {data && (data.appointments || []).length === 0 && <p>No pending requests.</p>}
      </div>
    </div>
  );
}
