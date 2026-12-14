// Load .env FIRST, as a side-effect import, so env vars are available when
// other modules (e.g. ./auth.js) read process.env at import time.
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import Razorpay from 'razorpay';
import authRouter from './auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const {
  RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET,
} = process.env;

if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
  console.warn(
    '[razorpay] RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not set. ' +
      'Payment endpoints will return 500 until they are configured.'
  );
}

const razorpay =
  RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET
    ? new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET })
    : null;

// Health check (useful for Railway)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', razorpay: Boolean(razorpay) });
});

// Authentication routes (signup / login / google / me)
app.use('/api/auth', authRouter);

// Expose the PUBLIC key id to the frontend (never the secret)
app.get('/api/razorpay-key', (req, res) => {
  res.json({ keyId: RAZORPAY_KEY_ID || null });
});

// Create a Razorpay order. Amount is expected in rupees from the client;
// we convert to paise and re-validate server-side.
app.post('/api/create-order', async (req, res) => {
  if (!razorpay) {
    return res.status(500).json({ error: 'Payment gateway not configured' });
  }

  const { amount } = req.body;
  const rupees = Number(amount);

  if (!Number.isFinite(rupees) || rupees <= 0) {
    return res.status(400).json({ error: 'Invalid amount' });
  }

  try {
    const order = await razorpay.orders.create({
      amount: Math.round(rupees * 100), // paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error('[razorpay] create-order failed:', err);
    res.status(500).json({ error: 'Could not create order' });
  }
});

// Verify the payment signature after checkout completes.
app.post('/api/verify', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Missing payment fields' });
  }

  const expectedSignature = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const valid =
    expectedSignature.length === razorpay_signature.length &&
    crypto.timingSafeEqual(
      Buffer.from(expectedSignature),
      Buffer.from(razorpay_signature)
    );

  if (!valid) {
    return res.status(400).json({ verified: false });
  }

  // TODO: persist the order here (DB) and trigger fulfilment/email.
  res.json({ verified: true, paymentId: razorpay_payment_id });
});

// In production, serve the built React app from dist/
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));

// SPA fallback: send index.html for any non-API route
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
