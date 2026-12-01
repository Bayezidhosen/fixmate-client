import { Router, Response } from 'express';
import { z } from 'zod';
import { db } from '../db.ts';
import {
  AuthenticatedRequest,
  verifyCustomer,
  verifyTechnician,
  verifyToken,
} from '../middleware/auth.ts';
import {
  createBookingSchema,
  isValidObjectId,
  reviewBookingSchema,
  stripMongoOperators,
} from '../security.ts';
import { BookingStatus } from '../types.ts';

const router = Router();

const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  requested: ['accepted', 'rejected'],
  accepted: ['in-progress'],
  'in-progress': ['completed'],
  completed: [],
  rejected: [],
  cancelled: [],
};

const updateStatusSchema = z.object({
  status: z.enum(['accepted', 'rejected', 'in-progress', 'completed']),
  finalAmount: z.coerce.number().positive('Final amount must be greater than zero').max(50000).optional(),
  note: z.string().trim().max(300).optional(),
});

router.post('/', verifyToken, verifyCustomer, async (req: AuthenticatedRequest, res: Response) => {
  const cleanBody = stripMongoOperators(req.body);
  const parsed = createBookingSchema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid booking data',
      issues: parsed.error.issues,
    });
    return;
  }

  const { serviceId, customerPhone, address, preferredDate, problemDescription } = parsed.data;

  const service = await db.services.findOne({ _id: serviceId });
  if (!service || service.approvalStatus !== 'approved' || !service.isAvailable) {
    res.status(404).json({ error: 'Requested service is not currently available.' });
    return;
  }

  // Defensive rule: technician cannot request their own service
  if (service.technicianEmail === req.user!.email) {
    res.status(403).json({ error: 'You cannot book your own repair service.' });
    return;
  }

  // Prevent duplicate active bookings for the same customer and service
  const duplicateActive = await db.bookings.findOne({
    serviceId: service._id,
    customerEmail: req.user!.email,
    status: { $in: ['requested', 'accepted', 'in-progress'] },
  });

  if (duplicateActive) {
    res.status(409).json({
      error: 'You already have an active repair booking for this service.',
    });
    return;
  }

  const nowIso = new Date().toISOString();
  const booking = await db.bookings.insertOne({
    serviceId: service._id,
    serviceTitle: service.title,
    serviceImage: service.image,
    category: service.category,
    basePrice: service.basePrice,
    technicianName: service.technicianName,
    technicianEmail: service.technicianEmail,
    customerName: req.user!.name,
    customerEmail: req.user!.email,
    customerPhone,
    address,
    preferredDate,
    problemDescription,
    status: 'requested',
    finalAmount: null,
    paymentStatus: 'unpaid',
    statusHistory: [
      {
        status: 'requested',
        timestamp: nowIso,
        actor: req.user!.email,
      },
    ],
    createdAt: nowIso,
  });

  res.status(201).json({ booking });
});

router.get('/my', verifyToken, verifyCustomer, async (req: AuthenticatedRequest, res: Response) => {
  const bookings = await db.bookings.find(
    { customerEmail: req.user!.email },
    { sort: { createdAt: -1 } }
  );
  res.json({ bookings });
});

router.patch('/:id/cancel', verifyToken, verifyCustomer, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid booking ID.' });
    return;
  }

  const booking = await db.bookings.findOne({ _id: id });
  if (!booking) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }

  if (booking.customerEmail !== req.user!.email) {
    res.status(403).json({ error: 'You can only cancel your own bookings.' });
    return;
  }

  if (booking.status !== 'requested') {
    res.status(400).json({
      error: 'Only bookings with status "requested" can be cancelled.',
    });
    return;
  }

  const nowIso = new Date().toISOString();
  await db.bookings.updateOne(
    { _id: id },
    {
      $set: { status: 'cancelled' },
      $push: {
        statusHistory: {
          status: 'cancelled',
          timestamp: nowIso,
          actor: req.user!.email,
          note: 'Cancelled by customer',
        },
      },
    }
  );

  const updated = await db.bookings.findOne({ _id: id });
  res.json({ booking: updated });
});

router.post('/:id/review', verifyToken, verifyCustomer, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid booking ID.' });
    return;
  }

  const booking = await db.bookings.findOne({ _id: id });
  if (!booking) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }

  if (booking.customerEmail !== req.user!.email) {
    res.status(403).json({ error: 'You can only review your own bookings.' });
    return;
  }

  if (booking.status !== 'completed') {
    res.status(400).json({ error: 'Only completed repairs can be reviewed.' });
    return;
  }

  const cleanBody = stripMongoOperators(req.body);
  const parsed = reviewBookingSchema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid review input' });
    return;
  }

  await db.bookings.updateOne(
    { _id: id },
    {
      $set: {
        rating: parsed.data.rating,
        reviewComment: parsed.data.reviewComment,
        reviewedAt: new Date().toISOString(),
      },
    }
  );

  const updated = await db.bookings.findOne({ _id: id });
  res.json({ booking: updated });
});

router.get('/technician', verifyToken, verifyTechnician, async (req: AuthenticatedRequest, res: Response) => {
  const bookings = await db.bookings.find(
    { technicianEmail: req.user!.email },
    { sort: { createdAt: -1 } }
  );
  res.json({ bookings });
});

router.patch('/:id/status', verifyToken, verifyTechnician, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid booking ID.' });
    return;
  }

  const booking = await db.bookings.findOne({ _id: id });
  if (!booking) {
    res.status(404).json({ error: 'Booking not found.' });
    return;
  }

  if (booking.technicianEmail !== req.user!.email) {
    res.status(403).json({ error: 'You can only manage bookings assigned to you.' });
    return;
  }

  const cleanBody = stripMongoOperators(req.body);
  const parsed = updateStatusSchema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid status update payload',
    });
    return;
  }

  const nextStatus = parsed.data.status;
  const allowedNext = ALLOWED_TRANSITIONS[booking.status] || [];
  if (!allowedNext.includes(nextStatus)) {
    res.status(400).json({
      error: `Invalid transition from "${booking.status}" to "${nextStatus}".`,
    });
    return;
  }

  const updateFields: Record<string, unknown> = { status: nextStatus };

  if (nextStatus === 'completed') {
    if (typeof parsed.data.finalAmount !== 'number' || parsed.data.finalAmount <= 0) {
      res.status(400).json({
        error: 'A valid final amount greater than zero is required to complete a repair.',
      });
      return;
    }
    updateFields.finalAmount = Number(parsed.data.finalAmount.toFixed(2));
  }

  await db.bookings.updateOne(
    { _id: id },
    {
      $set: updateFields,
      $push: {
        statusHistory: {
          status: nextStatus,
          timestamp: new Date().toISOString(),
          actor: req.user!.email,
          note: parsed.data.note,
        },
      },
    }
  );

  const updated = await db.bookings.findOne({ _id: id });
  res.json({ booking: updated });
});

export default router;
