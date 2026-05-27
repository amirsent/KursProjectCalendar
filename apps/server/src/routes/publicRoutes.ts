import { Router } from "express";
import { getBusinesses, getSlots } from "../controllers/publicController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const publicRoutes = Router();

publicRoutes.get("/businesses", asyncHandler(getBusinesses));
publicRoutes.get("/slots", asyncHandler(getSlots));
