import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Helper to hash a simple password for seed data
  const hash = (pwd: string) => bcrypt.hashSync(pwd, 10);

  // Users
  const [superAdmin, doc1User, doc2User, pat1User, pat2User, pat3User, adminExampleUser, doc1ExampleUser, patientExampleUser] = await Promise.all([
    prisma.user.upsert({
      where: { email: "admin@hospital.local" },
      update: {},
      create: {
        email: "admin@hospital.local",
        name: "Super Admin",
        role: "SUPER_ADMIN",
        hashedPassword: hash("Admin123!"),
      },
    }),
    prisma.user.upsert({
      where: { email: "dr.praveen@hospital.local" },
      update: {},
      create: {
        email: "dr.praveen@hospital.local",
        name: "Dr. Praveen Gupta",
        role: "DOCTOR",
        hashedPassword: hash("Doctor123!"),
      },
    }),
    prisma.user.upsert({
      where: { email: "dr.vishwjeet@hospital.local" },
      update: {},
      create: {
        email: "dr.vishwjeet@hospital.local",
        name: "Dr. Vishwjeet Kharat",
        role: "DOCTOR",
        hashedPassword: hash("Doctor123!"),
      },
    }),
    prisma.user.upsert({
      where: { email: "patient.one@hospital.local" },
      update: {},
      create: {
        email: "patient.one@hospital.local",
        name: "Harsh Chourasia",
        role: "PATIENT",
        hashedPassword: hash("Patient123!"),
      },
    }),
    prisma.user.upsert({
      where: { email: "patient.two@hospital.local" },
      update: {},
      create: {
        email: "patient.two@hospital.local",
        name: "Jane Roe",
        role: "PATIENT",
        hashedPassword: hash("Patient123!"),
      },
    }),
    prisma.user.upsert({
      where: { email: "patient.three@hospital.local" },
      update: {},
      create: {
        email: "patient.three@hospital.local",
        name: "Alex Kim",
        role: "PATIENT",
        hashedPassword: hash("Patient123!"),
      },
    }),
    // Test accounts
    prisma.user.upsert({
      where: { email: "admin@example.com" },
      update: {},
      create: {
        email: "admin@example.com",
        name: "Admin Example",
        role: "SUPER_ADMIN",
        hashedPassword: hash("password123"),
      },
    }),
    prisma.user.upsert({
      where: { email: "doc1@example.com" },
      update: {},
      create: {
        email: "doc1@example.com",
        name: "Dr. Example One",
        role: "DOCTOR",
        hashedPassword: hash("password123"),
      },
    }),
    prisma.user.upsert({
      where: { email: "patient@example.com" },
      update: {},
      create: {
        email: "patient@example.com",
        name: "Patient Example",
        role: "PATIENT",
        hashedPassword: hash("password123"),
      },
    }),
  ]);

  // Doctor profiles (diabetes specialists)
  const [doc1, doc2, docExample] = await Promise.all([
    prisma.doctorProfile.upsert({
      where: { userId: doc1User.id },
      update: {},
      create: {
        userId: doc1User.id,
        specialty: "Endocrinology - Diabetes",
        bio: "Specialist in Type 1 and Type 2 diabetes management.",
        experienceYears: 12,
        rating: 4.8,
        consultationFee: 700,
        consultationModes: "In-clinic, Video, Chat",
        diabetesCareNotes:
          "- Insulin management: Starter basal-bolus plans, dose titration guidance.\n" +
          "- Diet advice: Low glycemic index meal templates, carb counting basics.\n" +
          "- Common tests: HbA1c every 3 months, lipid profile, kidney function.",
      },
    }),
    prisma.doctorProfile.upsert({
      where: { userId: doc2User.id },
      update: {},
      create: {
        userId: doc2User.id,
        specialty: "Endocrinology - Diabetes",
        bio: "Focus on diabetic complications and lifestyle interventions.",
        experienceYears: 9,
        rating: 4.6,
        consultationFee: 600,
        consultationModes: "In-clinic, Video",
        diabetesCareNotes:
          "- Insulin management: Basal insulin onboarding, hypoglycemia prevention.\n" +
          "- Diet advice: Plate method, fiber-rich foods, hydration targets.\n" +
          "- Common tests: Eye exam yearly, foot exam, microalbuminuria.",
      },
    }),
    prisma.doctorProfile.upsert({
      where: { userId: doc1ExampleUser.id },
      update: {},
      create: {
        userId: doc1ExampleUser.id,
        specialty: "Endocrinology - Diabetes",
        bio: "Diabetes specialist for seed testing.",
        experienceYears: 7,
        rating: 4.5,
        consultationFee: 550,
        consultationModes: "In-clinic, Video",
        diabetesCareNotes: "Seed test doctor profile.",
      },
    }),
  ]);

  // Patient profiles
  const [pat1, pat2, pat3, patExample] = await Promise.all([
    prisma.patientProfile.upsert({
      where: { userId: pat1User.id },
      update: {},
      create: { userId: pat1User.id, dateOfBirth: new Date("1990-06-15") },
    }),
    prisma.patientProfile.upsert({
      where: { userId: pat2User.id },
      update: {},
      create: { userId: pat2User.id, dateOfBirth: new Date("1985-11-02") },
    }),
    prisma.patientProfile.upsert({
      where: { userId: pat3User.id },
      update: {},
      create: { userId: pat3User.id, dateOfBirth: new Date("2000-01-22") },
    }),
    prisma.patientProfile.upsert({
      where: { userId: patientExampleUser.id },
      update: {},
      create: { userId: patientExampleUser.id, dateOfBirth: new Date("1995-03-10") },
    }),
  ]);

  // Create appointments with various statuses
  const now = new Date();
  const hoursFromNow = (h: number) => new Date(now.getTime() + h * 60 * 60 * 1000);

  await prisma.appointment.createMany({
    data: [
      // Pending
      {
        doctorId: doc1.id,
        patientId: pat1.id,
        startsAt: hoursFromNow(24),
        endsAt: hoursFromNow(25),
        status: "PENDING",
        notes: "Initial consultation pending confirmation.",
      },
      // Scheduled
      {
        doctorId: doc2.id,
        patientId: pat2.id,
        startsAt: hoursFromNow(48),
        endsAt: hoursFromNow(49),
        status: "SCHEDULED",
        notes: "Follow-up scheduled.",
      },
      // Completed
      {
        doctorId: doc1.id,
        patientId: pat3.id,
        startsAt: hoursFromNow(-72),
        endsAt: hoursFromNow(-71),
        status: "COMPLETED",
        notes: "Completed. Adjusted insulin dosage.",
      },
      // Cancelled
      {
        doctorId: doc2.id,
        patientId: pat1.id,
        startsAt: hoursFromNow(-24),
        endsAt: hoursFromNow(-23),
        status: "CANCELLED",
        notes: "Cancelled by patient.",
      },
      // Additional future scheduled
      {
        doctorId: doc1.id,
        patientId: pat2.id,
        startsAt: hoursFromNow(72),
        endsAt: hoursFromNow(73),
        status: "SCHEDULED",
        notes: "Dietary counseling.",
      },
      // Additional pending
      {
        doctorId: doc2.id,
        patientId: pat3.id,
        startsAt: hoursFromNow(6),
        endsAt: hoursFromNow(7),
        status: "PENDING",
        notes: "Lab review pending.",
      },
    ],
  });

  // Seed sample reports
  await prisma.report.createMany({
    data: [
      {
        doctorId: doc1.id,
        patientId: pat1.id,
        title: "Initial Diabetes Assessment",
        content: "HbA1c: 8.2%. Initiated basal insulin. Diet plan provided.",
      },
      {
        doctorId: doc2.id,
        patientId: pat2.id,
        title: "Follow-up Report",
        content: "Improved fasting glucose levels. Continue current regimen.",
      },
      {
        doctorId: docExample.id,
        patientId: patExample.id,
        title: "Seed Test Report",
        content: "This is a test report for demonstration purposes.",
      },
    ],
  });

  console.log("Seed completed: created admin, 2 doctors, 3 patients, test accounts, 6 appointments, and sample reports.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
