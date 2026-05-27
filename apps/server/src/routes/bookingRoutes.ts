import { Router } from "express";
import { cancelBooking, createBooking, getMyBookings } from "../controllers/bookingController.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const bookingRoutes = Router();

bookingRoutes.use(requireAuth);
bookingRoutes.get("/", asyncHandler(getMyBookings));
bookingRoutes.post("/", asyncHandler(createBooking));
bookingRoutes.patch("/:id/cancel", asyncHandler(cancelBooking));
