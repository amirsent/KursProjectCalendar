import { Request, Response } from "express";
import { BookingStatus, SlotStatus } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../utils/prisma.js";

const createBookingSchema = z.object({
  slotId: z.string(),
  notes: z.string().optional()
});

export async function createBooking(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: "Требуется авторизация" });
  }

  const data = createBookingSchema.parse(req.body);

  const booking = await prisma.$transaction(async (tx) => {
    const slot = await tx.timeSlot.findUnique({
      where: { id: data.slotId },
      include: { booking: true }
    });

    if (!slot || slot.status !== SlotStatus.AVAILABLE || slot.booking) {
      throw new Error("SLOT_NOT_AVAILABLE");
    }

    await tx.timeSlot.update({
      where: { id: slot.id },
      data: { status: SlotStatus.BOOKED }
    });

    return tx.booking.create({
      data: {
        userId: req.user!.id,
        slotId: slot.id,
        notes: data.notes,
        status: BookingStatus.CONFIRMED
      },
      include: {
        slot: {
          include: { service: true, employee: true, business: true }
        }
      }
    });
  });

  return res.status(201).json({ booking });
}

export async function getMyBookings(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: "Требуется авторизация" });
  }

  const bookings = await prisma.booking.findMany({
    where: { userId: req.user.id, status: BookingStatus.CONFIRMED },
    include: {
      slot: {
        include: { service: true, employee: true, business: true }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return res.json({ bookings });
}

export async function cancelBooking(req: Request, res: Response) {
  if (!req.user) {
    return res.status(401).json({ message: "Требуется авторизация" });
  }

  const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });

  if (!booking || booking.userId !== req.user.id) {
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
