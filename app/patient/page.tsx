"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { signOut } from "next-auth/react";

type DoctorItem = {
  id: string; // DoctorProfile id
  specialty: string;
  user: { id: string; name: string | null; email: string };
};

export default function PatientHome() {
  const [doctors, setDoctors] = useState<DoctorItem[]>([]);
  const [doctorId, setDoctorId] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/doctors", { cache: "no-store" });
        const data = await res.json();
        if (res.ok) {
          setDoctors(data.doctors || []);
        }
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const isImage = useMemo(() => {
    if (!file) return false;
    return ["image/jpeg", "image/jpg", "image/png"].includes(file.type);
  }, [file]);

  const isPdf = useMemo(() => file?.type === "application/pdf", [file]);

  const onUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      if (!file) throw new Error("Please select a file");
      if (!doctorId) throw new Error("Please select a doctor");
      if (!title) throw new Error("Please enter a title");

      const form = new FormData();
      form.append("doctorId", doctorId); // patientId inferred on server
      form.append("title", title);
      if (notes) form.append("content", notes);
      form.append("file", file);

      const res = await fetch("/api/reports/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Upload failed");

      const fileUrl: string | undefined = data?.file;
      const reportId: string | undefined = data?.report?.id;

      // Create a message linking the uploaded report
      const doctor = doctors.find((d) => d.id === doctorId);
      if (doctor) {
        const linkText = fileUrl ? `New report uploaded: ${fileUrl}` : `New report uploaded (id: ${reportId})`;
        await fetch("/api/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ recipientId: doctor.user.id, body: linkText }),
        });
      }

      setMessage("Report uploaded successfully.");
      setFile(null);
      setTitle("");
      setNotes("");
      setPreviewUrl(null);
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Patient</h1>
          <p className="opacity-80">Upload a report to consult your doctor.</p>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/auth/login/patient" })}
          className="bg-red-600 hover:bg-red-700 text-white rounded px-3 py-2"
        >
          Sign out
        </button>
      </div>

      <form onSubmit={onUpload} className="space-y-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium">Select Doctor</label>
          <select
            className="w-full border rounded px-3 py-2 text-black"
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            required
          >
            <option value="">Choose a doctor…</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.user.name || d.user.email} — {d.specialty}
              </option>
            ))}
          </select>
        </div>

        {doctorId && (
          <div className="space-y-2 border rounded p-3">
            <h3 className="font-semibold">Book an appointment</h3>
            {/* Lazy import to avoid SSR issues before calendar libs are installed */}
            {React.createElement(dynamic(() => import("@/components/CalendarBooking"), { ssr: false }), {
              doctorId,
              durationMinutes: 30,
              onBooked: () => {
                // optionally refresh UI
              },
            })}
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-sm font-medium">Title</label>
          <input
            className="w-full border rounded px-3 py-2 text-black"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Recent lab results"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium">Notes (optional)</label>
          <textarea
            className="w-full border rounded px-3 py-2 text-black"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional information for your doctor"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium">Select File (PDF/JPG/PNG)</label>
          <input
            type="file"
            accept=".pdf,image/jpeg,image/jpg,image/png"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block"
            required
          />
        </div>

        {previewUrl && (
          <div className="border rounded p-3 bg-white">
            {isImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="preview" className="max-h-64 object-contain" />
            )}
            {isPdf && (
              <p className="text-sm text-black">PDF selected: {file?.name}</p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded px-4 py-2"
        >
          {busy ? "Uploading..." : "Upload Report"}
        </button>

        {message && <p className="text-green-600">{message}</p>}
        {error && <p className="text-red-600">{error}</p>}
      </form>
    </div>
  );
}
