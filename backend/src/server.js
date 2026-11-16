import { app } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { connectDB, disconnectDB } from "./db/connect.js";

let server;
async function start() {
  await connectDB();
  server = app.listen(env.PORT, () =>
    logger.info(
      { port: env.PORT, env: env.NODE_ENV },
      "Bonny Verify API listening",
    ),
  );
}
async function shutdown(signal) {
  logger.info({ signal }, "Graceful shutdown started");
  if (server) await new Promise((resolve) => server.close(resolve));
  await disconnectDB();
  process.exit(0);
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (err) => {
  logger.error({ err }, "Unhandled rejection");
  if (server) server.close(() => process.exit(1));
  else process.exit(1);
});
start().catch((err) => {
  logger.fatal({ err }, "Server startup failed");
  process.exit(1);
});
