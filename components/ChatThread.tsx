"use client";

import React from "react";

export default function ChatThread({ peerId, peerName }: { peerId: string; peerName?: string | null }) {
  const [messages, setMessages] = React.useState<Array<{ id: string; body: string; createdAt: string; senderId: string }>>([]);
  const [text, setText] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/messages?peerId=${encodeURIComponent(peerId)}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to load messages");
      setMessages(data.messages || []);
    } catch (e: any) {
      setError(e?.message || "Failed to load messages");
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    if (peerId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peerId]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    const body = text;
    setText("");
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipientId: peerId, body }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j?.error || "Failed to send");
      return;
    }
    await load();
  }

  return (
    <div className="border rounded p-3 bg-white">
      <div className="mb-2">
        <h3 className="font-semibold">Thread with {peerName || "Doctor"}</h3>
      </div>
      {loading && <p className="text-sm">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="space-y-2 max-h-64 overflow-auto">
        {messages.map((m) => (
          <div key={m.id} className="text-sm text-black">
            <span className="opacity-60 mr-2">{new Date(m.createdAt).toLocaleString()}:</span>
            <span>{m.body}</span>
          </div>
        ))}
        {messages.length === 0 && !loading && <p className="text-sm">No messages yet.</p>}
      </div>
      <form onSubmit={send} className="mt-3 flex gap-2">
        <input
          className="flex-1 border rounded px-3 py-2 text-black"
          placeholder="Type a message"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="bg-blue-600 hover:bg-blue-700 text-white rounded px-3 py-2">Send</button>
      </form>
    </div>
  );
}
