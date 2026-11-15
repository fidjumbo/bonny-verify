import { Router } from "express";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { authRoutes } from "./authRoutes.js";
import { userRoutes } from "./userRoutes.js";
import { jobRoutes } from "./jobRoutes.js";
import { opportunityRoutes } from "./opportunityRoutes.js";
import { bookRoutes } from "./bookRoutes.js";
import { complaintRoutes } from "./complaintRoutes.js";
import { notificationRoutes } from "./notificationRoutes.js";
import { searchRoutes } from "./searchRoutes.js";
import { jobOfficeManagerRoutes } from "./jobOfficeManagerRoutes.js";
import { supportRoutes } from "./supportRoutes.js";
import { adminRoutes } from "./adminRoutes.js";


export const apiRoutes = Router();
apiRoutes.get("/health", (req, res) => res.json({ status: "ok", service: "bonny-verify-api", time: new Date().toISOString() }));
apiRoutes.get("/ready", (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? "ready" : "not_ready", database: ready ? "connected" : "disconnected" });
});
apiRoutes.use("/auth", authRoutes);
apiRoutes.use("/users", userRoutes);
apiRoutes.use("/jobs", jobRoutes);
apiRoutes.use("/job-office/managers", jobOfficeManagerRoutes);
apiRoutes.use("/opportunities", opportunityRoutes);
apiRoutes.use("/books", bookRoutes);
apiRoutes.use("/complaints", complaintRoutes);
apiRoutes.use("/notifications", notificationRoutes);
apiRoutes.use("/search", searchRoutes);
apiRoutes.use("/support", supportRoutes);
apiRoutes.use("/admin", adminRoutes);
apiRoutes.get("/", (req, res) => res.json({ name: "Bonny Verify API", version: "v1", docs: "See README.md for the initial route catalogue." }));
