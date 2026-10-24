
import pino from "pino";
import { env } from "./env.js";

const usePrettyLogs =
  env.NODE_ENV === "development" &&
  process.env.NODE_ENV !== "test";

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      "req.headers.authorization",
      "password",
      "passwordHash",
      "token",
      "refreshToken"
    ],
    censor: "[REDACTED]"
  },
  ...(usePrettyLogs
    ? {
        transport: {
          target: "pino-pretty",
          options: { colorize: true }
        }
      }
    : {})
});
