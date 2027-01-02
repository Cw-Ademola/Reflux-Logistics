import { SignJWT } from "jose";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { app } from "../src/app.js";
import { User } from "../src/modules/users/user.model.js";

let server: MongoMemoryReplSet;
let count = 0;

export async function startDatabase() {
  server = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(server.getUri("reflux-test"));
  // Build the unique indexes before testing them.
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}

export async function stopDatabase() {
  await mongoose.disconnect();
  await server?.stop();
}

type Role = "customer" | "driver" | "restaurant_owner" | "admin";

export async function makeUser(role: Role, extra: { town?: string; online?: boolean } = {}) {
  count++;
  return User.create({
    fullName: `Test ${role} ${count}`, email: `user${count}@test.local`, phone: `+23480000${String(count).padStart(5, "0")}`,
    passwordHash: "not-used", role, status: "active", ...extra,
  });
}

// A request already logged in as this user.
export async function as(user: { id: string }) {
  const token = await new SignJWT().setProtectedHeader({ alg: "HS256" }).setSubject(user.id)
    .setExpirationTime("5m").sign(new TextEncoder().encode(process.env.JWT_SECRET));
  const auth = { Authorization: `Bearer ${token}` };
  return {
    get: (url: string) => request(app).get(url).set(auth),
    post: (url: string) => request(app).post(url).set(auth),
  };
}