import { Router, Response } from 'express';
import { db } from '../db.ts';
import {
  AuthenticatedRequest,
  setSessionCookie,
  toPublicUser,
  verifyToken,
} from '../middleware/auth.ts';
import {
  sanitizeImageUrl,
  signJwt,
  stripMongoOperators,
  updateProfileSchema,
} from '../security.ts';

const router = Router();

router.patch('/profile', verifyToken, async (req: AuthenticatedRequest, res: Response) => {
  const cleanBody = stripMongoOperators(req.body);
  const parsed = updateProfileSchema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid profile update data',
    });
    return;
  }

  const { name, phone, area, bio, image } = parsed.data;
  const safeImage = image ? sanitizeImageUrl(image) : '';
  if (image && !safeImage) {
    res.status(400).json({ error: 'Invalid profile image URL.' });
    return;
  }

  await db.users.updateOne(
    { _id: req.user!._id },
    {
      $set: {
        name,
        phone: phone || '',
        area: area || '',
        bio: bio || '',
        image: safeImage,
      },
    }
  );

  // Propagate updated technician/customer name onto related records
  if (name !== req.user!.name) {
    if (req.user!.role === 'technician') {
      await db.services.updateMany(
        { technicianEmail: req.user!.email },
        { $set: { technicianName: name } }
      );
      await db.bookings.updateMany(
        { technicianEmail: req.user!.email },
        { $set: { technicianName: name } }
      );
    } else if (req.user!.role === 'customer') {
      await db.bookings.updateMany(
        { customerEmail: req.user!.email },
        { $set: { customerName: name } }
      );
    }
  }

  const updated = await db.users.findOne({ _id: req.user!._id });
  if (!updated) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }

  const publicUser = toPublicUser(updated);
  const token = signJwt({
    sub: publicUser._id,
    email: publicUser.email,
    role: publicUser.role,
    name: publicUser.name,
  });
  setSessionCookie(req, res, token);

  res.json({ user: publicUser, token });
});

export default router;
