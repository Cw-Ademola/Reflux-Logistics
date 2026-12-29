import { app } from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";
import { assignDrivers } from "./modules/delivery/assign.js";

await connectDb();
app.listen(env.PORT, () => console.log(`API running on http://localhost:${env.PORT}`));

// Looks for drivers every 5 seconds, never two runs at once.
async function loop() {
  await assignDrivers().catch((error) => console.error("Assignment failed", error));
  setTimeout(loop, 5000);
}
loop();