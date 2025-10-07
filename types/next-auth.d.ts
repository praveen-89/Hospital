import NextAuth, { DefaultSession } from "next-auth";

// Extend the built-in session types
declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      role?: "SUPERADMIN" | "DOCTOR" | "PATIENT";
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    uid?: string;
    role?: "SUPERADMIN" | "DOCTOR" | "PATIENT";
  }
}
