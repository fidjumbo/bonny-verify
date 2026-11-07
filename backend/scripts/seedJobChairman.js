import "dotenv/config";
import mongoose from "mongoose";
import { User } from "../src/models/User.js";
import { env } from "../src/config/env.js";

async function seedJobChairman() {
  const firstName = process.env.JOB_CHAIRMAN_FIRST_NAME?.trim();
  const surname = process.env.JOB_CHAIRMAN_SURNAME?.trim();
  const email = process.env.JOB_CHAIRMAN_EMAIL?.trim().toLowerCase();
  const phone = process.env.JOB_CHAIRMAN_PHONE?.trim() || "";
  const dateOfBirth = process.env.JOB_CHAIRMAN_DOB;
  const password = process.env.JOB_CHAIRMAN_PASSWORD;

  if (!firstName || !surname || !email || !dateOfBirth || !password) {
    throw new Error("Missing required JOB_CHAIRMAN_* environment variables.");
  }

  if (password.length < 12) {
    throw new Error("Chairman password must be at least 12 characters.");
  }

  await mongoose.connect(env.MONGODB_URI);

  const existingChairman = await User.findOne({
    role: "job_manager",
    jobOfficePosition: "chairman",
  });

  if (existingChairman) {
    throw new Error("A Job Office Chairman already exists.");
  }

  const existingEmail = await User.findOne({ email });

  if (existingEmail) {
    throw new Error("This email is already registered. Use a different email.");
  }

  const passwordHash = await User.hashPassword(password);

  await User.create({
    firstName,
    surname,
    email,
    phone,
    dateOfBirth: new Date(dateOfBirth),
    employmentStatus: "employed",
    passwordHash,
    role: "job_manager",
    jobOfficePosition: "chairman",
    status: "active",
    emailVerifiedAt: new Date(),
    indigeneStatus: "undisclosed",
  });

  console.log("Job Office Chairman created successfully.");
}

seedJobChairman()
  .catch((error) => {
    console.error("Chairman seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });