import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email());

export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email,
  // Stored in one format, so 080... and +23480... count as the same number.
  phone: z.string().trim().regex(/^(\+234|0)[789][01]\d{8}$/, "Enter a Nigerian phone number")
    .transform((phone) => phone.replace(/^0/, "+234")),
  password: z.string().min(8).max(128),
  // Staff and admin roles are deliberately not allowed here.
  accountType: z.enum(["customer", "driver", "restaurant"]),
});

export const loginSchema = z.object({ email, password: z.string().min(1).max(128) });