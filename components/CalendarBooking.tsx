"use client";

import React, { useEffect, useMemo, useState } from "react";

// Lightweight dynamic loading of FullCalendar and plugins so the app still runs
// even if the packages are not yet installed. Once you install the packages
// the calendar UI will render automatically.
let FullCalendarComp: any = null;
let dayGridPlugin: any = null;
let timeGridPlugin: any = null;
let interactionPlugin: any = null;

async function loadCalendarLibs() {
  try {
    const [{ default: FullCalendar }, { default: dayGrid }, { default: timeGrid }, { default: interaction }] = await Promise.all([
      import("@fullcalendar/react"),
      import("@fullcalendar/daygrid"),
      import("@fullcalendar/timegrid"),
      import("@fullcalendar/interaction"),
    ]);
    FullCalendarComp = FullCalendar;
    dayGridPlugin = dayGrid;
    timeGridPlugin = timeGrid;
    interactionPlugin = interaction;
  } catch (e) {
    // ignore: packages not installed yet
  }
}

export type CalendarBookingProps = {
  doctorId: string;
  // default range to request slots for
  rangeStart?: Date;
  rangeEnd?: Date;
  // desired appointment duration in minutes
  durationMinutes?: number;
  onBooked?: (appointmentId: string) => void;
};

export default function CalendarBooking({
  doctorId,
  rangeStart,
  rangeEnd,
  durationMinutes = 30,
  onBooked,
}: CalendarBookingProps) {
  const [libReady, setLibReady] = useState(false);
  const [slots, setSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startISO = useMemo(() => (rangeStart ?? new Date()).toISOString(), [rangeStart]);
  const endISO = useMemo(() => {
    const end = rangeEnd ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return end.toISOString();
  }, [rangeEnd]);

  useEffect(() => {
    (async () => {
      await loadCalendarLibs();
      setLibReady(!!FullCalendarComp);
    })();
  }, []);

  async function fetchSlots() {
    setLoading(true);
    setError(null);
    try {
      const url = new URL("/api/appointments/slots", window.location.origin);
      url.searchParams.set("doctorId", doctorId);
      url.searchParams.set("start", startISO);
      url.searchParams.set("end", endISO);
      url.searchParams.set("duration", String(durationMinutes));
      const res = await fetch(url.toString(), { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to load slots");
      setSlots(data.slots || []);
    } catch (e: any) {
      setError(e?.message || "Failed to load slots");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!doctorId) return;
    fetchSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doctorId, startISO, endISO, durationMinutes]);

  async function createAppointment(startISO: string) {
    const startsAt = new Date(startISO);
    const endsAt = new Date(startsAt.getTime() + durationMinutes * 60 * 1000);
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ doctorId, startsAt, endsAt }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "Failed to create appointment");
    onBooked?.(data.appointment?.id);
    return data.appointment?.id as string;
  }

  const events = useMemo(
    () =>
      slots.map((s) => ({
        id: s,
        title: "Available",
        start: s,
        end: new Date(new Date(s).getTime() + durationMinutes * 60 * 1000).toISOString(),
        display: "background" as const,
        backgroundColor: "#22c55e66",
      })),
    [slots, durationMinutes]
  );

  return (
    <div className="space-y-3">
      {!libReady && (
        <div className="rounded border p-3 bg-white text-black">
          <p className="text-sm mb-2">Calendar UI needs FullCalendar packages:</p>
          <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto">npm i @fullcalendar/react @fullcalendar/daygrid @fullcalendar/timegrid @fullcalendar/interaction</pre>
          <p className="text-xs">Meanwhile, you can click a slot from the list below to request an appointment.</p>
        </div>
      )}

      {libReady && FullCalendarComp ? (
        <div className="w-full overflow-hidden rounded border">
        <FullCalendarComp
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          events={events}
          selectable={false}
          headerToolbar={{ left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay" }}
          dateClick={async (info: any) => {
            // Find nearest slot start at clicked time
            const clicked = new Date(info.dateStr).getTime();
            const nearest = slots
              .map((s) => ({ s, t: new Date(s).getTime() }))
              .filter(({ t }) => Math.abs(t - clicked) <= 30 * 60 * 1000) // within 30 min
              .sort((a, b) => Math.abs(a.t - clicked) - Math.abs(b.t - clicked))[0]?.s;
            if (!nearest) return;
            try {
              await createAppointment(nearest);
              alert("Appointment requested. Status: PENDING");
            } catch (e: any) {
              alert(e?.message || "Failed to request appointment");
            }
          }}
          height="auto"
        />
        </div>
      ) : null}

      <div className="space-y-2">
        <h4 className="font-semibold">Available slots</h4>
        <div role="status" aria-live="polite" className="sr-only">{loading ? "Loading slots…" : ""}</div>
        {loading && <p className="text-sm">Loading slots…</p>}
        {error && <p className="text-sm text-red-700 dark:text-red-400">{error}</p>}
        {!loading && slots.length === 0 && <p className="text-sm">No slots available.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          {slots.map((s) => (
            <button
              key={s}
              type="button"
              onClick={async () => {
                try {
                  await createAppointment(s);
                  alert("Appointment requested. Status: PENDING");
                } catch (e: any) {
                  alert(e?.message || "Failed to request appointment");
                }
              }}
              className="border rounded px-3 py-2 text-left bg-white hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              aria-label={`Request appointment at ${new Date(s).toLocaleString()}`}
            >
              <span className="text-black text-sm">{new Date(s).toLocaleString()}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
