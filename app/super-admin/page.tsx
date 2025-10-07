"use client";

import { signOut } from "next-auth/react";

export default function SuperAdminHome() {
  return (
    <div className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-bold">Super Admin</h1>
      <p className="opacity-80">Welcome to the Super Admin dashboard.</p>
      <button
        onClick={() => signOut({ callbackUrl: "/auth/login/admin" })}
        className="bg-red-600 hover:bg-red-700 text-white rounded px-3 py-2"
      >
        Sign out
      </button>
    </div>
  );
}
