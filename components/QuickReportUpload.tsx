"use client";

import React from "react";

export default function QuickReportUpload({ doctorId, doctorUserId, onUploaded }: { doctorId: string; doctorUserId: string; onUploaded?: () => void }) {
  const [file, setFile] = React.useState<File | null>(null);
  const [title, setTitle] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [ok, setOk] = React.useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setOk(null);
    try {
      if (!doctorId) throw new Error("Missing doctor");
      if (!file) throw new Error("Select a file");
      if (!title) throw new Error("Enter a title");

      const form = new FormData();
      form.append("doctorId", doctorId);
      form.append("title", title);
      if (notes) form.append("content", notes);
      form.append("file", file);

      const res = await fetch("/api/reports/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Upload failed");

      // Send message/link to doctor thread
      const linkText = data?.file ? `New report uploaded: ${data.file}` : `New report uploaded (id: ${data?.report?.id})`;
      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientId: doctorUserId, body: linkText }),
      }).catch(() => {});

      setOk("Uploaded");
      setFile(null);
      setTitle("");
      setNotes("");
      onUploaded?.();
    } catch (err: any) {
      setError(err?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3" aria-describedby={error ? "upload-error" : undefined}>
      <div className="grid gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="report-title" className="text-sm font-medium">Report title<span className="sr-only"> (required)</span></label>
          <input
            id="report-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., HbA1c Follow-up"
            className="border rounded px-3 py-2 text-black"
            aria-required="true"
            aria-invalid={title.trim() === ""}
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="report-notes" className="text-sm font-medium">Notes <span className="text-black/60 dark:text-white/60 text-xs">(optional)</span></label>
          <textarea
            id="report-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional context"
            rows={3}
            className="border rounded px-3 py-2 text-black"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="report-file" className="text-sm font-medium">Attach file<span className="sr-only"> (required)</span></label>
          <input
            id="report-file"
            type="file"
            accept=".pdf,image/jpeg,image/jpg,image/png"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block"
            aria-required="true"
            required
          />
          <p className="text-xs text-black/70 dark:text-white/70">Allowed types: PDF, JPG, JPEG, PNG</p>
        </div>
      </div>
      <button
        type="submit"
        disabled={busy}
        className="bg-blue-600 hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 text-white rounded px-3 py-2 disabled:opacity-60"
        aria-busy={busy}
        aria-label={busy ? "Uploading report" : "Upload report and notify doctor"}
      >
        {busy ? "Uploading…" : "Upload & Notify Doctor"}
      </button>
      <div role="status" aria-live="polite" className="space-y-1">
        {ok && <p className="text-green-700 dark:text-green-400 text-sm">{ok}</p>}
        {error && (
          <p id="upload-error" className="text-red-700 dark:text-red-400 text-sm">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
