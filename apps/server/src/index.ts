import cors from "cors";
import express from "express";
import { adminRoutes } from "./routes/adminRoutes.js";
import { authRoutes } from "./routes/authRoutes.js";
import { bookingRoutes } from "./routes/bookingRoutes.js";
import { publicRoutes } from "./routes/publicRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { config } from "./utils/config.js";

console.log("Initializing API server...");
const app = express();

app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api", publicRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`API server is running on http://localhost:${config.port}`);
});
