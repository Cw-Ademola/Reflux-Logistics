import { model, Schema } from "mongoose";

const userSchema = new Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, required: true,
    enum: ["customer", "driver", "restaurant_owner", "restaurant_staff", "dispatcher", "admin", "super_admin"] },
    status: { type: String, required: true, enum: ["active", "pending", "rejected", "suspended"] },
  rejectionReason: { type: String },
}, { timestamps: true });

export const User = model("User", userSchema);