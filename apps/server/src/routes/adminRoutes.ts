import { Router } from "express";
import { Role } from "@prisma/client";
import {
  cancelBusinessBooking,
  closeSlot,
  createEmployee,
  createService,
  createSlot,
  getDashboard,
  updateBusiness
} from "../controllers/adminController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const adminRoutes = Router();

adminRoutes.use(requireAuth, requireRole(Role.ADMIN));
adminRoutes.get("/dashboard", asyncHandler(getDashboard));
adminRoutes.patch("/business", asyncHandler(updateBusiness));
adminRoutes.patch("/bookings/:id/cancel", asyncHandler(cancelBusinessBooking));
adminRoutes.post("/services", asyncHandler(createService));
adminRoutes.post("/employees", asyncHandler(createEmployee));
adminRoutes.post("/slots", asyncHandler(createSlot));
adminRoutes.patch("/slots/:id/close", asyncHandler(closeSlot));
