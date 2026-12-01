import { Router, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import Stripe from 'stripe';
import { z } from 'zod';
import { db } from '../db.ts';
import {
  AuthenticatedRequest,
  verifyCustomer,
  verifyToken,
} from '../middleware/auth.ts';
import {
  generateObjectId,
  isValidObjectId,
  stripMongoOperators,
} from '../security.ts';

const router = Router();

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many payment requests. Please wait a moment.' },
});

interface PreviewSession {
  id: string;
  bookingId: string;
  customerEmail: string;
  amount: number;
  serviceTitle: string;
  technicianName: string;
  paid: boolean;
  transactionId: string;
  createdAt: number;
}

const previewSessions = new Map<string, PreviewSession>();

function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  return new Stripe(key);
}

function resolveOrigin(req: Request): string {
  const configured = process.env.CLIENT_URL?.trim() || process.env.APP_URL?.trim();
  if (configured && configured.startsWith('http')) {
    return configured.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || 'localhost:3000';
  return `${proto}://${host}`;
}

async function finalizeBookingPayment(params: {
  bookingId: string;
  stripeSessionId: string;
  transactionId: string;
  paidAmount: number;
}) {
  const { bookingId, stripeSessionId, transactionId, paidAmount } = params;

  const existingBySession = await db.payments.findOne({ stripeSessionId });
  if (existingBySession) {
    return { payment: existingBySession, alreadyRecorded: true };
  }

  const existingByBooking = await db.payments.findOne({ bookingId });
  if (existingByBooking) {
    return { payment: existingByBooking, alreadyRecorded: true };
  }

  const booking = await db.bookings.findOne({ _id: bookingId });
  if (!booking) {
    throw new Error('Booking not found during payment recording');
  }

  const payment = await db.payments.insertOne({
    bookingId: booking._id,
    serviceTitle: booking.serviceTitle,
    customerName: booking.customerName,
    customerEmail: booking.customerEmail,
    technicianName: booking.technicianName,
    technicianEmail: booking.technicianEmail,
    amount: paidAmount,
    currency: 'usd',
    transactionId,
    stripeSessionId,
    paymentStatus: 'paid',
    paidAt: new Date().toISOString(),
  });

  await db.bookings.updateOne(
    { _id: booking._id },
    { $set: { paymentStatus: 'paid' } }
  );

  return { payment, alreadyRecorded: false };
}

router.post(
  '/create-checkout-session',
  paymentLimiter,
  verifyToken,
  verifyCustomer,
  async (req: AuthenticatedRequest, res: Response) => {
    const cleanBody = stripMongoOperators(req.body);
    const schema = z.object({
      bookingId: z.string().refine(isValidObjectId, 'Invalid booking ID'),
    });

    const parsed = schema.safeParse(cleanBody);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid booking ID' });
      return;
    }

    const booking = await db.bookings.findOne({ _id: parsed.data.bookingId });
    if (!booking) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    if (booking.customerEmail !== req.user!.email) {
      res.status(403).json({ error: 'You can only pay for your own bookings.' });
      return;
    }

    if (booking.status !== 'completed') {
      res.status(400).json({ error: 'Payment is only available after the repair is completed.' });
      return;
    }

    if (booking.paymentStatus === 'paid') {
      res.status(409).json({ error: 'This booking has already been paid.' });
      return;
    }

    const existingPayment = await db.payments.findOne({ bookingId: booking._id });
    if (existingPayment) {
      await db.bookings.updateOne({ _id: booking._id }, { $set: { paymentStatus: 'paid' } });
      res.status(409).json({ error: 'This booking has already been paid.' });
      return;
    }

    if (typeof booking.finalAmount !== 'number' || booking.finalAmount <= 0) {
      res.status(400).json({ error: 'Final repair amount is missing or invalid.' });
      return;
    }

    const origin = resolveOrigin(req);
    const stripe = getStripeClient();

    if (stripe) {
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        customer_email: req.user!.email,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'usd',
              unit_amount: Math.round(booking.finalAmount * 100),
              product_data: {
                name: booking.serviceTitle,
                description: `Repair by ${booking.technicianName} · Booking ${booking._id.slice(-6).toUpperCase()}`,
              },
            },
          },
        ],
        metadata: {
          bookingId: booking._id,
          customerEmail: req.user!.email,
        },
        success_url: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/payment/cancel?booking_id=${booking._id}`,
      });

      res.json({
        mode: 'stripe',
        sessionId: session.id,
        url: session.url,
      });
      return;
    }

    // Preview Test Mode checkout when STRIPE_SECRET_KEY is not configured
    const sessionId = `cs_test_${generateObjectId()}`;
    previewSessions.set(sessionId, {
      id: sessionId,
      bookingId: booking._id,
      customerEmail: req.user!.email,
      amount: booking.finalAmount,
      serviceTitle: booking.serviceTitle,
      technicianName: booking.technicianName,
      paid: false,
      transactionId: `TXN-${generateObjectId().slice(0, 10).toUpperCase()}`,
      createdAt: Date.now(),
    });

    res.json({
      mode: 'preview',
      sessionId,
      url: `${origin}/payment/checkout?session_id=${encodeURIComponent(sessionId)}`,
    });
  }
);

router.get('/preview-session/:sessionId', verifyToken, verifyCustomer, (req: AuthenticatedRequest, res: Response) => {
  const { sessionId } = req.params;
  const session = previewSessions.get(sessionId);
  if (!session || session.customerEmail !== req.user!.email) {
    res.status(404).json({ error: 'Checkout session not found or expired.' });
    return;
  }
  res.json({
    session: {
      id: session.id,
      bookingId: session.bookingId,
      amount: session.amount,
      serviceTitle: session.serviceTitle,
      technicianName: session.technicianName,
      paid: session.paid,
    },
  });
});

router.post(
  '/confirm-preview-checkout',
  paymentLimiter,
  verifyToken,
  verifyCustomer,
  async (req: AuthenticatedRequest, res: Response) => {
    const cleanBody = stripMongoOperators(req.body);
    const schema = z.object({
      sessionId: z.string().min(6),
      cardLast4: z.string().regex(/^\d{4}$/, 'Invalid test card number'),
    });
    const parsed = schema.safeParse(cleanBody);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid checkout confirmation' });
      return;
    }

    const session = previewSessions.get(parsed.data.sessionId);
    if (!session || session.customerEmail !== req.user!.email) {
      res.status(404).json({ error: 'Checkout session not found.' });
      return;
    }

    session.paid = true;
    await finalizeBookingPayment({
      bookingId: session.bookingId,
      stripeSessionId: session.id,
      transactionId: session.transactionId,
      paidAmount: session.amount,
    });

    res.json({
      success: true,
      redirectUrl: `/payment/success?session_id=${encodeURIComponent(session.id)}`,
    });
  }
);

router.get('/verify', verifyToken, verifyCustomer, async (req: AuthenticatedRequest, res: Response) => {
  const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id.trim() : '';
  if (!sessionId) {
    res.status(400).json({ error: 'Missing session_id query parameter.' });
    return;
  }

  // Check if payment already recorded idempotently
  const recorded = await db.payments.findOne({ stripeSessionId: sessionId });
  if (recorded) {
    if (recorded.customerEmail !== req.user!.email) {
      res.status(403).json({ error: 'Access denied to this payment record.' });
      return;
    }
    res.json({ payment: recorded, verified: true });
    return;
  }

  const stripe = getStripeClient();
  if (stripe && !sessionId.startsWith('cs_test_')) {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      res.status(400).json({ error: 'Stripe payment has not been completed.' });
      return;
    }

    const bookingId = session.metadata?.bookingId;
    if (!bookingId || !isValidObjectId(bookingId)) {
      res.status(400).json({ error: 'Booking metadata missing on Stripe session.' });
      return;
    }

    const booking = await db.bookings.findOne({ _id: bookingId });
    if (!booking || booking.customerEmail !== req.user!.email) {
      res.status(403).json({ error: 'Access denied to verify this payment.' });
      return;
    }

    const paidAmount = typeof session.amount_total === 'number'
      ? Number((session.amount_total / 100).toFixed(2))
      : Number(booking.finalAmount || 0);

    const txnId =
      typeof session.payment_intent === 'string'
        ? session.payment_intent
        : `PI-${generateObjectId().slice(0, 10).toUpperCase()}`;

    const { payment } = await finalizeBookingPayment({
      bookingId: booking._id,
      stripeSessionId: session.id,
      transactionId: txnId,
      paidAmount,
    });

    res.json({ payment, verified: true });
    return;
  }

  const preview = previewSessions.get(sessionId);
  if (!preview || !preview.paid || preview.customerEmail !== req.user!.email) {
    res.status(404).json({ error: 'Payment session not found or not yet completed.' });
    return;
  }

  const { payment } = await finalizeBookingPayment({
    bookingId: preview.bookingId,
    stripeSessionId: preview.id,
    transactionId: preview.transactionId,
    paidAmount: preview.amount,
  });

  res.json({ payment, verified: true });
});

router.get('/my', verifyToken, verifyCustomer, async (req: AuthenticatedRequest, res: Response) => {
  const payments = await db.payments.find(
    { customerEmail: req.user!.email },
    { sort: { paidAt: -1 } }
  );
  res.json({ payments });
});

// Raw body webhook handler (mounted before express.json in server.ts)
export async function stripeWebhookHandler(req: Request, res: Response): Promise<void> {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!stripe || !webhookSecret) {
    res.status(200).json({ received: true, mode: 'webhook_unconfigured' });
    return;
  }

  const sig = req.headers['stripe-signature'];
  if (!sig || typeof sig !== 'string') {
    res.status(400).send('Missing Stripe-Signature header');
    return;
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body as Buffer, sig, webhookSecret);
  } catch (err: any) {
    res.status(400).send(`Webhook verification failed: ${err.message}`);
    return;
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const bookingId = session.metadata?.bookingId;
    if (bookingId && isValidObjectId(bookingId) && session.payment_status === 'paid') {
      const booking = await db.bookings.findOne({ _id: bookingId });
      if (booking) {
        const paidAmount =
          typeof session.amount_total === 'number'
            ? Number((session.amount_total / 100).toFixed(2))
            : Number(booking.finalAmount || 0);
        const txnId =
          typeof session.payment_intent === 'string'
            ? session.payment_intent
            : `PI-${generateObjectId().slice(0, 10).toUpperCase()}`;

        await finalizeBookingPayment({
          bookingId: booking._id,
          stripeSessionId: session.id,
          transactionId: txnId,
          paidAmount,
        });
      }
    }
  }

  res.json({ received: true });
}

export default router;
