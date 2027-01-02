import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Made-up settings, so tests never touch your real database or accounts.
    env: {
      MONGODB_URI: "mongodb://unused", FRONTEND_URL: "http://localhost:3000",
      JWT_SECRET: "test-secret-test-secret-test-secret",
      CLOUDINARY_CLOUD_NAME: "test", CLOUDINARY_API_KEY: "test", CLOUDINARY_API_SECRET: "test",
    },
    fileParallelism: false,
    hookTimeout: 300_000,
    testTimeout: 30_000,
  },
});