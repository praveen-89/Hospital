"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function PatientLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn("credentials", {
      redirect: false,
      email,
      password,
      role: "PATIENT",
      callbackUrl: "/",
    });
    setLoading(false);
    if (res?.ok) router.push("/");
    else setError("Invalid credentials");
  };

  return (
    <div className="mx-auto max-w-sm w-full p-6">
      <h1 className="text-2xl font-semibold mb-4">Patient Login</h1>
      <form onSubmit={onSubmit} className="space-y-3" aria-describedby={error ? "patient-login-error" : undefined}>
        <div className="flex flex-col gap-1">
          <label htmlFor="patient-email" className="text-sm font-medium">Email</label>
          <input
            id="patient-email"
            type="email"
            placeholder="patient@example.com"
            className="w-full border rounded px-3 py-2 text-black"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            aria-required="true"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="patient-password" className="text-sm font-medium">Password</label>
          <input
            id="patient-password"
            type="password"
            placeholder="Password"
            className="w-full border rounded px-3 py-2 text-black"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            aria-required="true"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 text-white rounded px-3 py-2 disabled:opacity-60"
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
        {error && <p id="patient-login-error" className="text-red-700 dark:text-red-400 text-sm">{error}</p>}
      </form>
    </div>
  );
}
