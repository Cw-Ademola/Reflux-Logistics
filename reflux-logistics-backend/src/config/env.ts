import "dotenv/config";
import { z } from "zod";

export const env = z.object({
  PORT: z.coerce.number().default(4000),
  MONGODB_URI: z.string().startsWith("mongodb"),
  FRONTEND_URL: z.url(),
  JWT_SECRET: z.string().min(32),
  NODE_ENV: z.string().default("development"),
    // 1000 = 10%
  COMMISSION_BPS: z.coerce.number().int().min(0).max(10000).default(1000),
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
}).parse(process.env);