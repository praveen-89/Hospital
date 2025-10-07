import NextAuth, { type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import prisma from "./prisma";
import bcrypt from "bcryptjs";

// Map DB Role enum to session string the app uses
const mapDbRoleToSession = (dbRole?: string): "SUPERADMIN" | "DOCTOR" | "PATIENT" => {
  switch (dbRole) {
    case "SUPER_ADMIN":
      return "SUPERADMIN";
    case "DOCTOR":
      return "DOCTOR";
    default:
      return "PATIENT";
  }
};

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        role: { label: "Role", type: "text" }, // SUPERADMIN | DOCTOR | PATIENT (from form)
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password || !credentials.role) {
          return null;
        }
        const user = await prisma.user.findUnique({ where: { email: credentials.email } });
        if (!user || !user.hashedPassword) return null;
        const valid = await bcrypt.compare(credentials.password, user.hashedPassword);
        if (!valid) return null;

        // Ensure requested role matches user's role
        const sessionRole = mapDbRoleToSession(user.role as string);
        if (credentials.role !== sessionRole) return null;

        return { id: user.id, name: user.name ?? null, email: user.email } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({ where: { email: user.email } });
        if (dbUser) {
          token.uid = dbUser.id;
          token.role = mapDbRoleToSession(dbUser.role as string);
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.uid as string | undefined;
        (session.user as any).role = token.role as "SUPERADMIN" | "DOCTOR" | "PATIENT" | undefined;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // After login, route by role if returning to base
      try {
        const u = new URL(url, baseUrl);
        if (u.pathname === "/" || u.pathname === "/api/auth/signin") {
          // We cannot access token here directly; default to baseUrl
          return baseUrl;
        }
        return u.href;
      } catch {
        return baseUrl;
      }
    },
  },
  pages: {
    signIn: "/auth/login/patient",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export const { auth } = NextAuth(authOptions);

// Helper utilities
export async function getSessionUser() {
  const session = await auth();
  return session?.user ?? null;
}

export async function getUserRole() {
  const session = await auth();
  return (session?.user as any)?.role as "SUPERADMIN" | "DOCTOR" | "PATIENT" | undefined;
}

export async function requireAuth() {
  const session = await auth();
  if (!session?.user) return null;
  return session.user as any;
}

export async function requireRole(roles: Array<"SUPERADMIN" | "DOCTOR" | "PATIENT">) {
  const role = await getUserRole();
  if (!role) return null;
  if (!roles.includes(role)) return null;
  return role;
}
