import { Router } from 'express';
import { BookingStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/requireAuth';
import { requireRole } from '../middleware/requireRole';

const createBookingSchema = z.object({
  requestedFor: z.string().datetime(),
  notes: z.string().max(1000).optional(),
});

const updateStatusSchema = z.object({
  status: z.nativeEnum(BookingStatus),
});

export const bookingRoutes = Router();
bookingRoutes.use(requireAuth);

bookingRoutes.post('/', async (req, res) => {
  const payload = createBookingSchema.parse(req.body);
  const createdBooking = await prisma.booking.create({
    data: {
      userId: req.authUser!.userId,
      requestedFor: new Date(payload.requestedFor),
      notes: payload.notes,
    },
  });

  return res.status(201).json(createdBooking);
});

bookingRoutes.get('/mine', async (req, res) => {
  const bookings = await prisma.booking.findMany({
    where: { userId: req.authUser!.userId },
    orderBy: { createdAt: 'desc' },
  });
  return res.status(200).json(bookings);
});

bookingRoutes.get('/all', requireRole('PROVIDER', 'ADMIN'), async (_req, res) => {
  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { id: true, email: true, fullName: true } } },
  });
  return res.status(200).json(bookings);
});

bookingRoutes.patch('/:bookingId/status', requireRole('PROVIDER', 'ADMIN'), async (req, res) => {
  const bookingId = typeof req.params.bookingId === 'string' ? req.params.bookingId : req.params.bookingId?.[0];
  if (!bookingId) {
    return res.status(400).json({ message: 'Missing booking id' });
  }
  const payload = updateStatusSchema.parse(req.body);
  const updatedBooking = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: payload.status },
  });
  return res.status(200).json(updatedBooking);
});
