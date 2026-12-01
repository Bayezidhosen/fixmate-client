import { Router, Request, Response } from 'express';
import { db } from '../db.ts';
import {
  AuthenticatedRequest,
  optionalAuth,
  verifyTechnician,
  verifyToken,
} from '../middleware/auth.ts';
import {
  createServiceSchema,
  isValidObjectId,
  sanitizeImageUrl,
  stripMongoOperators,
  updateServiceSchema,
} from '../security.ts';
import { SERVICE_CATEGORIES, SERVICE_MODES } from '../types.ts';

const router = Router();

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/stats', async (_req: Request, res: Response) => {
  const [approvedServices, technicianCount, completedBookings, customerCount, allCompletedWithReviews] =
    await Promise.all([
      db.services.find({ approvalStatus: 'approved', isAvailable: true }),
      db.users.countDocuments({ role: 'technician' }),
      db.bookings.countDocuments({ status: 'completed' }),
      db.users.countDocuments({ role: 'customer' }),
      db.bookings.find({ status: 'completed' }, { sort: { reviewedAt: -1 } }),
    ]);

  const categoryCounts: Record<string, number> = {};
  for (const cat of SERVICE_CATEGORIES) {
    categoryCounts[cat] = approvedServices.filter((s) => s.category === cat).length;
  }

  const testimonials = allCompletedWithReviews
    .filter((b) => typeof b.rating === 'number' && b.reviewComment)
    .slice(0, 4)
    .map((b) => ({
      _id: b._id,
      customerName: b.customerName,
      serviceTitle: b.serviceTitle,
      category: b.category,
      technicianName: b.technicianName,
      rating: b.rating as number,
      comment: b.reviewComment as string,
      reviewedAt: b.reviewedAt || b.createdAt,
    }));

  res.json({
    approvedServicesCount: approvedServices.length,
    verifiedTechniciansCount: technicianCount,
    completedRepairsCount: completedBookings,
    registeredCustomersCount: customerCount,
    categoryCounts,
    testimonials,
  });
});

router.get('/', async (req: Request, res: Response) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const serviceMode =
    typeof req.query.serviceMode === 'string' ? req.query.serviceMode.trim() : '';
  const sortParam = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'newest';

  const page = Math.max(1, Number.parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.min(24, Math.max(1, Number.parseInt(String(req.query.limit || '9'), 10) || 9));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    approvalStatus: 'approved',
    isAvailable: true,
  };

  if (category && (SERVICE_CATEGORIES as readonly string[]).includes(category)) {
    filter.category = category;
  }
  if (serviceMode && (SERVICE_MODES as readonly string[]).includes(serviceMode)) {
    filter.serviceMode = serviceMode;
  }
  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: safeRegex }, { category: safeRegex }, { serviceArea: safeRegex }];
  }

  let sort: Record<string, 1 | -1> = { createdAt: -1 };
  if (sortParam === 'price_asc') sort = { basePrice: 1 };
  else if (sortParam === 'price_desc') sort = { basePrice: -1 };

  const [items, total] = await Promise.all([
    db.services.find(filter, { sort, skip, limit }),
    db.services.countDocuments(filter),
  ]);

  res.json({
    services: items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

router.get('/mine', verifyToken, verifyTechnician, async (req: AuthenticatedRequest, res: Response) => {
  const services = await db.services.find(
    { technicianEmail: req.user!.email },
    { sort: { createdAt: -1 } }
  );
  res.json({ services });
});

router.get('/:id', optionalAuth, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid service ID format.' });
    return;
  }

  const service = await db.services.findOne({ _id: id });
  if (!service) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }

  const isOwner = req.user?.email === service.technicianEmail;
  const isAdmin = req.user?.role === 'admin';
  if ((service.approvalStatus !== 'approved' || !service.isAvailable) && !isOwner && !isAdmin) {
    res.status(404).json({ error: 'Service is not publicly available.' });
    return;
  }

  const techUser = await db.users.findOne({ email: service.technicianEmail });
  const serviceBookings = await db.bookings.find(
    { serviceId: service._id, status: 'completed' },
    { sort: { reviewedAt: -1 } }
  );
  const reviews = serviceBookings
    .filter((b) => typeof b.rating === 'number' && b.reviewComment)
    .map((b) => ({
      _id: b._id,
      customerName: b.customerName,
      rating: b.rating as number,
      comment: b.reviewComment as string,
      reviewedAt: b.reviewedAt || b.createdAt,
    }));

  res.json({
    service,
    technician: techUser
      ? {
          name: techUser.name,
          email: techUser.email,
          image: techUser.image,
          area: techUser.area,
          bio: techUser.bio,
        }
      : {
          name: service.technicianName,
          email: service.technicianEmail,
          image: '',
          area: service.serviceArea,
          bio: '',
        },
    reviews,
  });
});

router.post('/', verifyToken, verifyTechnician, async (req: AuthenticatedRequest, res: Response) => {
  const cleanBody = stripMongoOperators(req.body);
  const parsed = createServiceSchema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid service data',
      issues: parsed.error.issues,
    });
    return;
  }

  const safeImage = sanitizeImageUrl(parsed.data.image);
  if (!safeImage) {
    res.status(400).json({ error: 'Please provide a valid service image.' });
    return;
  }

  const created = await db.services.insertOne({
    title: parsed.data.title,
    category: parsed.data.category,
    description: parsed.data.description,
    image: safeImage,
    basePrice: parsed.data.basePrice,
    estimatedDuration: parsed.data.estimatedDuration,
    serviceMode: parsed.data.serviceMode,
    serviceArea: parsed.data.serviceArea,
    technicianName: req.user!.name,
    technicianEmail: req.user!.email,
    approvalStatus: 'pending',
    isAvailable: true,
    createdAt: new Date().toISOString(),
  });

  res.status(201).json({ service: created });
});

router.patch('/:id', verifyToken, verifyTechnician, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid service ID format.' });
    return;
  }

  const existing = await db.services.findOne({ _id: id });
  if (!existing) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }

  if (existing.technicianEmail !== req.user!.email) {
    res.status(403).json({ error: 'You can only modify your own services.' });
    return;
  }

  const cleanBody = stripMongoOperators(req.body);
  const parsed = updateServiceSchema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid service update data',
    });
    return;
  }

  const data = parsed.data;
  const contentFieldsEdited = Boolean(
    data.title !== undefined ||
      data.category !== undefined ||
      data.description !== undefined ||
      data.image !== undefined ||
      data.basePrice !== undefined ||
      data.estimatedDuration !== undefined ||
      data.serviceMode !== undefined ||
      data.serviceArea !== undefined
  );

  const updates: Record<string, unknown> = {};
  if (data.title !== undefined) updates.title = data.title;
  if (data.category !== undefined) updates.category = data.category;
  if (data.description !== undefined) updates.description = data.description;
  if (data.basePrice !== undefined) updates.basePrice = data.basePrice;
  if (data.estimatedDuration !== undefined) updates.estimatedDuration = data.estimatedDuration;
  if (data.serviceMode !== undefined) updates.serviceMode = data.serviceMode;
  if (data.serviceArea !== undefined) updates.serviceArea = data.serviceArea;
  if (data.isAvailable !== undefined) updates.isAvailable = data.isAvailable;

  if (data.image !== undefined) {
    const safeImage = sanitizeImageUrl(data.image);
    if (!safeImage) {
      res.status(400).json({ error: 'Invalid image URL.' });
      return;
    }
    updates.image = safeImage;
  }

  // Whenever a technician edits a service's details, reset approvalStatus to pending
  if (contentFieldsEdited) {
    updates.approvalStatus = 'pending';
  }

  await db.services.updateOne({ _id: id }, { $set: updates });
  const updated = await db.services.findOne({ _id: id });
  res.json({ service: updated });
});

router.delete('/:id', verifyToken, verifyTechnician, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid service ID format.' });
    return;
  }

  const existing = await db.services.findOne({ _id: id });
  if (!existing) {
    res.status(404).json({ error: 'Service not found.' });
    return;
  }

  if (existing.technicianEmail !== req.user!.email) {
    res.status(403).json({ error: 'You can only delete your own services.' });
    return;
  }

  await db.services.deleteOne({ _id: id });
  res.json({ success: true });
});

export default router;
