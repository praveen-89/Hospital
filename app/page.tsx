import Image from "next/image";
import Link from "next/link";
import prisma from "@/lib/prisma";

export default async function Home() {
  const doctors = await prisma.doctorProfile.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { rating: "desc" },
    take: 3,
  });

  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* Hero */}
      <section className="pt-12 md:pt-16">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-3xl md:text-5xl font-semibold tracking-tight">Comprehensive Diabetes & General Care</h1>
            <p className="mt-3 text-black/70 max-w-prose">Book appointments, upload medical reports, and message your care team. Built for patients, doctors, and administrators to collaborate efficiently.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/patient" className="px-4 py-2 rounded bg-[rgb(var(--primary))] text-white shadow-sm hover:opacity-90">Book an appointment</Link>
              <Link href="#services" className="px-4 py-2 rounded border border-black/10 hover:bg-black/5">Explore services</Link>
            </div>
          </div>
          <div className="relative aspect-video md:aspect-[4/3] w-full">
            <Image src="/hero-hospital.jpg" alt="Hospital care" fill className="object-cover rounded-lg shadow-sm border" />
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="mt-16">
        <h2 className="text-2xl font-semibold mb-6">Our Services</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { t: "Endocrinology", d: "Diabetes diagnosis, insulin management, and lifestyle plans." },
            { t: "Cardiology", d: "Heart health checks, ECG, and specialist consultations." },
            { t: "Diagnostics", d: "On-site lab tests, imaging, and quick results." },
            { t: "Telehealth", d: "Video consults and secure messaging with your doctor." },
          ].map((s) => (
            <div key={s.t} className="card p-5">
              <h3 className="font-medium text-lg">{s.t}</h3>
              <p className="mt-1 text-sm text-black/70">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Doctors */}
      <section id="doctors" className="mt-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-semibold">Featured Doctors</h2>
          <Link href="/doctor" className="text-sm underline">View all</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {doctors.map((d) => (
            <div key={d.id} className="card p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-[rgb(var(--primary))]/10 flex items-center justify-center text-sm font-medium">
                  {d.user?.name?.[0] ?? "D"}
                </div>
                <div>
                  <p className="font-medium">{d.user?.name ?? "Doctor"}</p>
                  <p className="text-sm text-black/70">{d.specialty}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-black/70 line-clamp-3">{d.bio || "Experienced specialist providing patient-centric care."}</p>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span>Rating: {d.rating ?? 4.5}★</span>
                <span>Fee: ₹{d.consultationFee ?? 500}</span>
              </div>
              <div className="mt-4">
                <Link href={`/doctor`} className="inline-flex px-3 py-2 rounded border border-black/10 hover:bg-black/5 text-sm">Book with {d.user?.name?.split(" ")[0] ?? "Doctor"}</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hospitals */}
      <section id="hospitals" className="mt-16">
        <h2 className="text-2xl font-semibold mb-6">Our Facilities</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {["In-patient care", "24/7 Emergency", "Pharmacy"].map((t, i) => (
            <div key={i} className="card p-5">
              <h3 className="font-medium text-lg">{t}</h3>
              <p className="mt-1 text-sm text-black/70">State-of-the-art facility with dedicated staff and evidence-based protocols.</p>
            </div>
          ))}
        </div>
      </section>

      {/* What we provide */}
      <section id="features" className="mt-16">
        <h2 className="text-2xl font-semibold mb-6">What we provide</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { t: "Patient Portal", d: "Secure login, messaging, and appointment requests." },
            { t: "Report Uploads", d: "Attach PDF or images and share with your doctor instantly." },
            { t: "Smart Scheduling", d: "See available slots and request appointments in one tap." },
            { t: "Admin Insights", d: "Manage users, monitor reports, and oversee operations." },
            { t: "Privacy & Security", d: "Protected data and role-based access controls." },
            { t: "Mobile Friendly", d: "Works beautifully on phones, tablets, and desktops." },
          ].map((f) => (
            <div key={f.t} className="card p-5">
              <h3 className="font-medium text-lg">{f.t}</h3>
              <p className="mt-1 text-sm text-black/70">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="mt-16">
        <div className="card p-6 md:p-8 flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1">
            <h3 className="text-xl md:text-2xl font-semibold">Ready to take control of your health?</h3>
            <p className="mt-2 text-black/70">Create or sign in to your patient account to book appointments and manage your reports.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/auth/login/patient" className="px-4 py-2 rounded bg-[rgb(var(--primary))] text-white shadow-sm hover:opacity-90">Get started</Link>
            <Link href="#contact" className="px-4 py-2 rounded border border-black/10 hover:bg-black/5">Contact us</Link>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mt-16 mb-20">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card p-5">
            <h3 className="text-lg font-medium">Visit us</h3>
            <p className="mt-1 text-sm text-black/70">123 Health Ave, Wellness City, IN</p>
            <p className="mt-1 text-sm text-black/70">Open Mon–Sat, 8:00–20:00</p>
          </div>
          <div className="card p-5">
            <h3 className="text-lg font-medium">Contact</h3>
            <p className="mt-1 text-sm text-black/70">Phone: +91 12345 67890</p>
            <p className="mt-1 text-sm text-black/70">Email: care@hospital.local</p>
          </div>
        </div>
      </section>
    </div>
  );
}
