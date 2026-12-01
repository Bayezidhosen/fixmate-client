import { Request, Response, NextFunction } from 'express';
import { db } from '../db.ts';
import { verifyJwt } from '../security.ts';
import { PublicUser, UserDoc, UserRole } from '../types.ts';

export const SESSION_COOKIE_NAME = 'fixmate_session';

export interface AuthenticatedRequest extends Request {
  user?: PublicUser;
}

export function toPublicUser(user: UserDoc): PublicUser {
  const { passwordHash: _removed, ...rest } = user;
  return rest;
}

export function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production';

  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${60 * 60 * 24 * 7}`,
  ];

  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }

  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production';

  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
  ];

  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }

  res.setHeader('Set-Cookie', parts.join('; '));
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }
  return null;
}

export function verifyCsrfIfCookieAuth(req: Request, res: Response, next: NextFunction): void {
  const mutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase());
  if (!mutating) return next();

  // Stripe webhook verifies cryptographic Stripe-Signature instead of Origin
  if (req.originalUrl.startsWith('/api/payments/webhook')) return next();

  const hasAuthHeader = Boolean(req.headers.authorization?.startsWith('Bearer '));
  const hasCookie = Boolean(req.cookies?.[SESSION_COOKIE_NAME]);

  if (!hasAuthHeader && hasCookie) {
    const origin = req.headers.origin;
    const xRequestedWith = req.headers['x-requested-with'];
    const host = (req.headers['x-forwarded-host'] || req.headers.host || '') as string;

    if (origin) {
      try {
        const originHost = new URL(origin).host;
        if (host && originHost !== host) {
          res.status(403).json({ error: 'Cross-origin request blocked' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'Invalid origin header' });
        return;
      }
    } else if (!xRequestedWith) {
      res.status(403).json({ error: 'Missing request verification header' });
      return;
    }
  }

  next();
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractToken(req);
  if (!token) return next();

  const payload = verifyJwt(token);
  if (!payload) return next();

  const user = await db.users.findOne({ _id: payload.sub });
  if (user) {
    req.user = toPublicUser(user);
  }
  next();
}

export async function verifyToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  const payload = verifyJwt(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  const user = await db.users.findOne({ _id: payload.sub });
  if (!user) {
    res.status(401).json({ error: 'Account no longer exists.' });
    return;
  }

  req.user = toPublicUser(user);
  next();
}

function requireRole(allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
      return;
    }
    next();
  };
}

export const verifyCustomer = requireRole(['customer']);
export const verifyTechnician = requireRole(['technician']);
export const verifyAdmin = requireRole(['admin']);
