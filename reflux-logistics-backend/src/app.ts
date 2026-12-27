import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { applications } from "./modules/admin/application.routes.js";
import { auth } from "./modules/auth/auth.routes.js";
import { documents } from "./modules/documents/document.routes.js";
import { health } from "./routes/health.js";
import { me } from "./routes/me.js";

export const app = express();

app.use(pinoHttp({ redact: ["req.headers.authorization", "req.headers.cookie", 'res.headers["set-cookie"]'] }));
app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.use("/health", health);
app.use("/api/v1/auth", auth);
app.use("/api/v1/me", me);
app.use("/api/v1/documents", documents);
app.use("/api/v1/admin/applications", applications);
app.use(notFound);
app.use(errorHandler);