import { createInterface } from "node:readline/promises";
import argon2 from "argon2";
import mongoose from "mongoose";
import { connectDb } from "../config/db.js";
import { registerSchema } from "../modules/auth/auth.schema.js";
import { User } from "../modules/users/user.model.js";

const input = createInterface({ input: process.stdin, output: process.stdout });
const answers = {
  fullName: await input.question("Full name: "),
  email: await input.question("Email: "),
  phone: await input.question("Phone: "),
  password: await input.question("Password (12+ characters, visible as you type): "),
};
input.close();

const { password, ...details } = registerSchema.omit({ accountType: true }).parse(answers);
if (password.length < 12) throw new Error("Use at least 12 characters");

await connectDb();
if (await User.exists({ role: "super_admin" })) {
  console.log("A super admin already exists. Nothing changed.");
} else {
  await User.create({ ...details, role: "super_admin", status: "active", passwordHash: await argon2.hash(password) });
  console.log("Super admin created.");
}
await mongoose.disconnect();