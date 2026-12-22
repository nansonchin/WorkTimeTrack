// scripts/seed.ts
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma.js";

// Local test account only
const password = "Password123!";
const passwordHash = await bcrypt.hash(password, 12);

await prisma.user.upsert({
  where: { email: "john@worktrack.test" },
  update: {},
  create: {
    employeeNo: "EMP001",
    email: "john@worktrack.test",
    passwordHash,
    name: "John",
    department: "Engineering",
    position: "Developer",
  },
});

console.log(`Seeded john@worktrack.test / ${password}`);
await prisma.$disconnect();
