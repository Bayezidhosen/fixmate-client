import { Router, Response } from 'express';
import { z } from 'zod';
import { db } from '../db.ts';
import {
  AuthenticatedRequest,
  toPublicUser,
  verifyAdmin,
  verifyToken,
} from '../middleware/auth.ts';
import { isValidObjectId, stripMongoOperators } from '../security.ts';
import { BOOKING_STATUSES, SERVICE_CATEGORIES } from '../types.ts';

const router = Router();

router.use(verifyToken, verifyAdmin);

router.get('/overview', async (_req: AuthenticatedRequest, res: Response) => {
  const [users, services, bookings, payments] = await Promise.all([
    db.users.find({}),
    db.services.find({}),
    db.bookings.find({}),
    db.payments.find({}),
  ]);

  const totalUsers = users.length;
  const totalTechnicians = users.filter((u) => u.role === 'technician').length;
  const pendingServices = services.filter((s) => s.approvalStatus === 'pending').length;
  const totalBookings = bookings.length;
  const totalRevenue = Number(
    payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0).toFixed(2)
  );

  const bookingsByStatus = BOOKING_STATUSES.map((status) => ({
    status,
    count: bookings.filter((b) => b.status === status).length,
  }));

  const categoryBreakdown = SERVICE_CATEGORIES.map((category) => {
    const catServices = services.filter((s) => s.category === category).length;
    const catBookings = bookings.filter((b) => b.category === category).length;
    const catRevenue = Number(
      bookings
        .filter((b) => b.category === category && b.paymentStatus === 'paid')
        .reduce((acc, b) => acc + (Number(b.finalAmount) || 0), 0)
        .toFixed(2)
    );
    return {
      category,
      services: catServices,
      bookings: catBookings,
      revenue: catRevenue,
    };
  });

  res.json({
    metrics: {
      totalUsers,
      totalTechnicians,
      pendingServices,
      totalBookings,
      totalRevenue,
    },
    bookingsByStatus,
    categoryBreakdown,
  });
});

router.get('/users', async (_req: AuthenticatedRequest, res: Response) => {
  const users = await db.users.find({}, { sort: { createdAt: -1 } });
  res.json({ users: users.map(toPublicUser) });
});

router.patch('/users/:id/role', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid user ID.' });
    return;
  }

  // Never allow an admin to change their own role
  if (id === req.user!._id) {
    res.status(403).json({ error: 'You cannot modify your own administrator role.' });
    return;
  }

  const cleanBody = stripMongoOperators(req.body);
  const schema = z.object({
    role: z.enum(['customer', 'technician', 'admin']),
  });
  const parsed = schema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid role selected.' });
    return;
  }

  const target = await db.users.findOne({ _id: id });
  if (!target) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  await db.users.updateOne({ _id: id }, { $set: { role: parsed.data.role } });
  const updated = await db.users.findOne({ _id: id });
  res.json({ user: updated ? toPublicUser(updated) : null });
});

router.get('/services', async (req: AuthenticatedRequest, res: Response) => {
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const filter: Record<string, unknown> = {};
  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    filter.approvalStatus = status;
  }
  const services = await db.services.find(filter, { sort: { createdAt: -1 } });
  res.json({ services });
});

router.patch('/services/:id/approval', async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid service ID.' });
    return;
  }

  const cleanBody = stripMongoOperators(req.body);
  const schema = z.object({
    approvalStatus: z.enum(['approved', 'rejected']),
  });
  const parsed = schema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({ error: 'Approval status must be approved or rejected.' });
    return;
  }

  const existing = await db.services.findOne({ _id: id });
  if (!existing) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }

  await db.services.updateOne(
    { _id: id },
    { $set: { approvalStatus: parsed.data.approvalStatus } }
  );
  const updated = await db.services.findOne({ _id: id });
  res.json({ service: updated });
});

router.get('/bookings', async (req: AuthenticatedRequest, res: Response) => {
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const filter: Record<string, unknown> = {};
  if (status && (BOOKING_STATUSES as readonly string[]).includes(status)) {
    filter.status = status;
  }
  const bookings = await db.bookings.find(filter, { sort: { createdAt: -1 } });
  res.json({ bookings });
});

router.get('/payments', async (_req: AuthenticatedRequest, res: Response) => {
  const payments = await db.payments.find({}, { sort: { paidAt: -1 } });
  const totalRevenue = Number(
    payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0).toFixed(2)
  );
  res.json({ payments, totalRevenue });
});

export default router;
