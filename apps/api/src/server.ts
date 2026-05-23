import express from "express";
import cors from "cors";
import { intentRoutes } from "./routes/intent.js";
import { planRoutes } from "./routes/plan.js";
import { dashboardRoutes } from "./routes/dashboard.js";
import { activityRoutes } from "./routes/activity.js";
import { agentRoutes } from "./routes/agent.js";

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/intent", intentRoutes);
app.use("/api/plan", planRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/agent", agentRoutes);

app.listen(PORT, () => {
  console.log(`[api] Personal CFO Agent API running on port ${PORT}`);
});
