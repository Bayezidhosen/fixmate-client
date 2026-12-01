import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import { db } from '../db.ts';
import {
  AuthenticatedRequest,
  clearSessionCookie,
  optionalAuth,
  setSessionCookie,
  toPublicUser,
} from '../middleware/auth.ts';
import {
  bootstrapAdminSchema,
  hashPassword,
  loginSchema,
  registerSchema,
  signJwt,
  stripMongoOperators,
  verifyPassword,
} from '../security.ts';

const router = Router();

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

router.get('/session', optionalAuth, async (req: AuthenticatedRequest, res: Response) => {
  const existingAdmin = await db.users.findOne({ role: 'admin' });
  const envAdminConfigured = Boolean(
    process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim()
  );

  res.json({
    user: req.user || null,
    adminClaimRequired: !existingAdmin && !envAdminConfigured,
  });
});

router.post('/register', authRateLimiter, async (req: Request, res: Response) => {
  const cleanBody = stripMongoOperators(req.body);
  const parsed = registerSchema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid registration data',
      issues: parsed.error.issues,
    });
    return;
  }

  const { name, email, password, role, phone, area } = parsed.data;

  // Never allow public admin registration
  if ((role as string) === 'admin') {
    res.status(403).json({ error: 'Public admin registration is not permitted.' });
    return;
  }

  const existing = await db.users.findOne({ email });
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const created = await db.users.insertOne({
    name,
    email,
    passwordHash: hashPassword(password),
    image: '',
    role,
    phone: phone || '',
    area: area || '',
    bio: '',
    createdAt: new Date().toISOString(),
  });

  const publicUser = toPublicUser(created);
  const token = signJwt({
    sub: publicUser._id,
    email: publicUser.email,
    role: publicUser.role,
    name: publicUser.name,
  });

  setSessionCookie(req, res, token);
  res.status(201).json({ user: publicUser, token });
});

router.post('/login', authRateLimiter, async (req: Request, res: Response) => {
  const cleanBody = stripMongoOperators(req.body);
  const parsed = loginSchema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid login credentials',
    });
    return;
  }

  const { email, password } = parsed.data;
  const user = await db.users.findOne({ email });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const publicUser = toPublicUser(user);
  const token = signJwt({
    sub: publicUser._id,
    email: publicUser.email,
    role: publicUser.role,
    name: publicUser.name,
  });

  setSessionCookie(req, res, token);
  res.json({ user: publicUser, token });
});

router.post('/logout', (req: Request, res: Response) => {
  clearSessionCookie(req, res);
  res.json({ success: true });
});

router.post('/bootstrap-admin', authRateLimiter, async (req: Request, res: Response) => {
  const envAdminConfigured = Boolean(
    process.env.ADMIN_EMAIL?.trim() && process.env.ADMIN_PASSWORD?.trim()
  );
  if (envAdminConfigured) {
    res.status(403).json({
      error: 'Admin account is managed via server environment variables.',
    });
    return;
  }

  const existingAdmin = await db.users.findOne({ role: 'admin' });
  if (existingAdmin) {
    res.status(403).json({ error: 'An administrator account has already been claimed.' });
    return;
  }

  const cleanBody = stripMongoOperators(req.body);
  const parsed = bootstrapAdminSchema.safeParse(cleanBody);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid admin setup input',
    });
    return;
  }

  const { name, email, password } = parsed.data;
  const emailTaken = await db.users.findOne({ email });
  if (emailTaken) {
    res.status(409).json({ error: 'Email is already used by another account.' });
    return;
  }

  const created = await db.users.insertOne({
    name,
    email,
    passwordHash: hashPassword(password),
    image: '',
    role: 'admin',
    phone: '',
    area: 'Headquarters',
    bio: 'Platform administrator',
    createdAt: new Date().toISOString(),
  });

  const publicUser = toPublicUser(created);
  const token = signJwt({
    sub: publicUser._id,
    email: publicUser.email,
    role: publicUser.role,
    name: publicUser.name,
  });

  setSessionCookie(req, res, token);
  res.status(201).json({ user: publicUser, token });
});

export default router;
