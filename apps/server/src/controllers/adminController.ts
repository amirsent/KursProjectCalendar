import { Request, Response } from "express";
import { addMinutes } from "date-fns";
import { BookingStatus, SlotStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../utils/prisma.js";

const serviceSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  durationMin: z.number().int().min(15),
  price: z.number().int().min(0)
});

const employeeSchema = z.object({
  name: z.string().min(2),
  position: z.string().min(2)
});

const slotSchema = z.object({
  startsAt: z.string().datetime(),
  serviceId: z.string(),
  employeeId: z.string().optional()
});

const businessSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  logoUrl: z.string().url()
});

async function getAdminBusiness(userId: string) {
  const business = await prisma.business.findUnique({ where: { ownerId: userId } });

  if (!business) {
    throw new Error("BUSINESS_NOT_FOUND");
  }

  return business;
}

export async function getDashboard(req: Request, res: Response) {
  const business = await getAdminBusiness(req.user!.id);
  const [services, employees, slots, bookings] = await Promise.all([
    prisma.service.findMany({ where: { businessId: business.id }, orderBy: { name: "asc" } }),
    prisma.employee.findMany({ where: { businessId: business.id }, orderBy: { name: "asc" } }),
    prisma.timeSlot.findMany({
      where: { businessId: business.id },
      include: { service: true, employee: true, booking: { include: { user: true } } },
      orderBy: { startsAt: "asc" }
    }),
    prisma.booking.findMany({
      where: { status: BookingStatus.CONFIRMED, slot: { businessId: business.id } },
      include: { user: true, slot: { include: { service: true, employee: true } } },
      orderBy: { createdAt: "desc" }
    })
  ]);

  return res.json({ business, services, employees, slots, bookings });
}

export async function updateBusiness(req: Request, res: Response) {
  const business = await getAdminBusiness(req.user!.id);
  const data = businessSchema.parse(req.body);
  const updatedBusiness = await prisma.business.update({
    where: { id: business.id },
    data
  });

  return res.json({ business: updatedBusiness });
}

export async function createService(req: Request, res: Response) {
  const business = await getAdminBusiness(req.user!.id);
  const data = serviceSchema.parse(req.body);
  const service = await prisma.service.create({ data: { ...data, businessId: business.id } });

  return res.status(201).json({ service });
}

export async function createEmployee(req: Request, res: Response) {
  const business = await getAdminBusiness(req.user!.id);
  const data = employeeSchema.parse(req.body);
  const employee = await prisma.employee.create({ data: { ...data, businessId: business.id } });

  return res.status(201).json({ employee });
}

export async function createSlot(req: Request, res: Response) {
  const business = await getAdminBusiness(req.user!.id);
  const data = slotSchema.parse(req.body);
  const service = await prisma.service.findFirst({
    where: { id: data.serviceId, businessId: business.id }
  });

  if (!service) {
    return res.status(404).json({ message: "Услуга не найдена" });
  }

  if (data.employeeId) {
    const employee = await prisma.employee.findFirst({
      where: { id: data.employeeId, businessId: business.id }
    });

    if (!employee) {
      return res.status(404).json({ message: "Мастер не найден" });
    }
  }

  const startsAt = new Date(data.startsAt);
  const slot = await prisma.timeSlot.create({
    data: {
      startsAt,
      endsAt: addMinutes(startsAt, service.durationMin),
      businessId: business.id,
      serviceId: service.id,
      employeeId: data.employeeId,
      status: SlotStatus.AVAILABLE
    },
    include: { service: true, employee: true }
  });

  return res.status(201).json({ slot });
}

export async function closeSlot(req: Request, res: Response) {
  const business = await getAdminBusiness(req.user!.id);
  const slot = await prisma.timeSlot.findFirst({
    where: { id: req.params.id, businessId: business.id },
    include: { booking: true }
  });

  if (!slot) {
    return res.status(404).json({ message: "Слот не найден" });
  }

  if (slot.booking) {
    return res.status(409).json({ message: "Нельзя закрыть забронированный слот" });
  }

  await prisma.timeSlot.update({
    where: { id: slot.id },
    data: { status: SlotStatus.CLOSED }
  });

  return res.status(204).send();
}

export async function cancelBusinessBooking(req: Request, res: Response) {
  const business = await getAdminBusiness(req.user!.id);
  const booking = await prisma.booking.findFirst({
    where: {
      id: req.params.id,
      status: BookingStatus.CONFIRMED,
      slot: { businessId: business.id }
    }
  });

  if (!booking) {
    return res.status(404).json({ message: "Бронирование не найдено" });
  }

  await prisma.$transaction([
    prisma.booking.delete({
      where: { id: booking.id }
    }),
    prisma.timeSlot.update({
      where: { id: booking.slotId },
      data: { status: SlotStatus.AVAILABLE }
    })
  ]);

  return res.json({ bookingId: booking.id, slotId: booking.slotId });
}
