import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import Providers from "@/components/Providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hospital Windsurf",
  description: "Hospital management app scaffolded with Next.js, Tailwind, Prisma, and NextAuth.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Providers>
          {/* Top Navigation */}
          <header className="sticky top-0 z-40 w-full backdrop-blur bg-white/70 border-b border-black/10">
            <div className="mx-auto max-w-6xl px-4">
              <div className="h-16 flex items-center gap-3">
                <Link href="/" className="flex items-center gap-2">
                  <Image src="/logo.svg" alt="Hospital Windsurf" width={28} height={28} priority />
                  <span className="text-base font-semibold">Hospital Windsurf</span>
                </Link>
                <nav className="ml-6 hidden md:flex items-center gap-1 text-sm">
                  <Link href="/" className="px-3 py-2 rounded hover:bg-black/5">Home</Link>
                  <a href="#services" className="px-3 py-2 rounded hover:bg-black/5">Services</a>
                  <a href="#doctors" className="px-3 py-2 rounded hover:bg-black/5">Doctors</a>
                  <a href="#hospitals" className="px-3 py-2 rounded hover:bg-black/5">Hospitals</a>
                  <a href="#contact" className="px-3 py-2 rounded hover:bg-black/5">Contact</a>
                </nav>
                <div className="ml-auto flex items-center gap-2">
                  <Link href="/auth/login/patient" className="hidden sm:inline-flex px-3 py-2 rounded bg-[rgb(var(--primary))] text-white text-sm shadow-sm hover:opacity-90">Sign in</Link>
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="min-h-screen">
            {children}
          </main>

          {/* Footer */}
          <footer className="mt-16 border-t border-black/10">
            <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-black/70">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <p>© {new Date().getFullYear()} Hospital Windsurf</p>
                <div className="flex items-center gap-4">
                  <Link href="/privacy" className="hover:underline">Privacy</Link>
                  <Link href="/terms" className="hover:underline">Terms</Link>
                </div>
              </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
