import { Request, Response } from "express";
import { SlotStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../utils/prisma.js";

const slotsQuerySchema = z.object({
  businessId: z.string(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  serviceId: z.string().optional(),
  employeeId: z.string().optional()
});

export async function getBusinesses(_req: Request, res: Response) {
  const businesses = await prisma.business.findMany({
    include: {
      services: { orderBy: { name: "asc" } },
      employees: { orderBy: { name: "asc" } }
    },
    orderBy: { createdAt: "asc" }
  });

  return res.json({ businesses });
}

export async function getSlots(req: Request, res: Response) {
  const query = slotsQuerySchema.parse(req.query);
  const slots = await prisma.timeSlot.findMany({
    where: {
      businessId: query.businessId,
      status: SlotStatus.AVAILABLE,
      startsAt: {
        gte: query.from ? new Date(query.from) : undefined,
        lte: query.to ? new Date(query.to) : undefined
      },
      serviceId: query.serviceId,
      employeeId: query.employeeId
    },
    include: {
      service: true,
      employee: true,
      business: true
    },
    orderBy: { startsAt: "asc" }
  });

  return res.json({ slots });
}
