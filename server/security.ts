import crypto from 'crypto';
import { z } from 'zod';
import {
  SERVICE_CATEGORIES,
  SERVICE_MODES,
  UserRole,
} from './types.ts';

// Ephemeral in-memory fallback for preview when JWT_SECRET is not set in env
const EPHEMERAL_JWT_SECRET = crypto.randomBytes(32).toString('hex');

function getJwtSecret(): string {
  return process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : EPHEMERAL_JWT_SECRET;
}

export function isValidObjectId(id: unknown): id is string {
  return typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id);
}

export function generateObjectId(): string {
  return crypto.randomBytes(12).toString('hex');
}

/**
 * Recursively strips MongoDB operator keys ($...) and prototype-pollution keys
 * from untrusted request payloads and query objects.
 */
export function stripMongoOperators<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((item) => stripMongoOperators(item)) as unknown as T;
  }
  if (input !== null && typeof input === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
      if (
        key.startsWith('$') ||
        key.includes('.') ||
        key === '__proto__' ||
        key === 'constructor' ||
        key === 'prototype'
      ) {
        continue;
      }
      clean[key] = stripMongoOperators(value);
    }
    return clean as T;
  }
  return input;
}

export function sanitizeImageUrl(url: string | undefined | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/api/uploads/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  name: string;
  iat: number;
  exp: number;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padLen = (4 - (input.length % 4)) % 4;
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function signJwt(
  payload: Omit<JwtPayload, 'iat' | 'exp'>,
  expiresInSeconds = 60 * 60 * 24 * 7
): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds,
  };
  const headerB64 = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadB64 = base64UrlEncode(JSON.stringify(fullPayload));
  const data = `${headerB64}.${payloadB64}`;
  const sig = crypto
    .createHmac('sha256', getJwtSecret())
    .update(data)
    .digest();
  return `${data}.${base64UrlEncode(sig)}`;
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;
    const data = `${headerB64}.${payloadB64}`;
    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', getJwtSecret()).update(data).digest()
    );
    const sigBuf = Buffer.from(sigB64);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
    const parsed = JSON.parse(base64UrlDecode(payloadB64)) as JwtPayload;
    if (!parsed.sub || !parsed.email || !parsed.role) return null;
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export const passwordSchema = z
  .string()
  .min(6, 'Password must be at least 6 characters')
  .max(128, 'Password is too long')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: passwordSchema,
  role: z.enum(['customer', 'technician']).default('customer'),
  phone: z.string().trim().max(30).optional().default(''),
  area: z.string().trim().max(100).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const bootstrapAdminSchema = z.object({
  name: z.string().trim().min(2).max(80).default('Platform Admin'),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: passwordSchema,
});

export const createServiceSchema = z.object({
  title: z.string().trim().min(4, 'Title must be at least 4 characters').max(120),
  category: z.enum(SERVICE_CATEGORIES),
  description: z.string().trim().min(20, 'Description must be at least 20 characters').max(2000),
  image: z.string().trim().min(1, 'Service image is required'),
  basePrice: z.coerce.number().positive('Base price must be greater than zero').max(50000),
  estimatedDuration: z.string().trim().min(2, 'Estimated duration is required').max(60),
  serviceMode: z.enum(SERVICE_MODES),
  serviceArea: z.string().trim().min(2, 'Service area is required').max(120),
});

export const updateServiceSchema = createServiceSchema.partial().extend({
  isAvailable: z.boolean().optional(),
});

export const createBookingSchema = z.object({
  serviceId: z.string().refine(isValidObjectId, 'Invalid service ID'),
  customerPhone: z.string().trim().min(6, 'Valid phone number is required').max(30),
  address: z.string().trim().min(6, 'Service address is required').max(300),
  preferredDate: z.string().refine((val) => {
    const parsed = new Date(val);
    if (Number.isNaN(parsed.getTime())) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return parsed >= today;
  }, 'Preferred date cannot be in the past'),
  problemDescription: z
    .string()
    .trim()
    .min(20, 'Problem description must be at least 20 characters')
    .max(2000),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  phone: z.string().trim().max(30).optional().default(''),
  area: z.string().trim().max(100).optional().default(''),
  bio: z.string().trim().max(600).optional().default(''),
  image: z.string().trim().optional().default(''),
});

export const reviewBookingSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  reviewComment: z.string().trim().min(4).max(500),
});
