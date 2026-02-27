import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  getTransactionByPaymentReference,
  updateTransactionFirebaseStatus,
  updateTransactionToPaid,
} from '@/lib/orders-db';

const BASE_URL = process.env.NEXT_PUBLIC_SMARTSALE_BASE_URL || 'https://sserp-webservices-staging-default-rtdb.firebaseio.com';
const ORGANIZATION_UUID = process.env.NEXT_PUBLIC_ORGANIZATION_UUID || '6c963bf1-86b8-45bf-b416-db5efaa465fe';

/**
 * Verify Paystack webhook signature (HMAC SHA512 of raw body).
 */
function verifyPaystackSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature || !secret) return false;
  const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
  if (signature.length !== hash.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(signature, 'utf8'), Buffer.from(hash, 'utf8'));
  } catch {
    return false;
  }
}

/**
 * POST /api/paystack/webhook
 * Paystack sends charge.success etc. We use it to ensure paid orders get posted to Firebase
 * even if the client closed the tab before submit-order completed.
 * Always return 200 so Paystack doesn't retry unnecessarily.
 */
export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-paystack-signature') ?? null;
    const secret = process.env.PAYSTACK_SECRET_KEY;

    if (!secret) {
      console.error('Paystack webhook: PAYSTACK_SECRET_KEY not set');
      return NextResponse.json({ received: true }, { status: 200 });
    }

    if (!verifyPaystackSignature(rawBody, signature, secret)) {
      console.error('Paystack webhook: invalid signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    let event: { event?: string; data?: { reference?: string; metadata?: any } };
    try {
      event = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    if (event.event !== 'charge.success' || !event.data?.reference) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const reference = event.data.reference;
    const pendingOrderId = event.data.metadata?.pendingOrderId as string | undefined;

    if (!process.env.MONGODB_URI) {
      console.error('Paystack webhook: MongoDB not configured');
      return NextResponse.json({ received: true }, { status: 200 });
    }

    // Extra safety: if we know which pending order this belongs to, upgrade it to paid using the Paystack reference
    if (pendingOrderId) {
      try {
        const upgraded = await updateTransactionToPaid(pendingOrderId, reference);
        if (!upgraded) {
          console.error('Paystack webhook: failed to upgrade pending order to paid', {
            pendingOrderId,
            reference,
          });
        }
      } catch (err) {
        console.error('Paystack webhook: error upgrading pending order to paid', err);
      }
    }

    const doc = await getTransactionByPaymentReference(reference);
    if (!doc) {
      // Order not in DB yet (e.g. client never called submit-order). Nothing we can do from webhook alone.
      return NextResponse.json({ received: true }, { status: 200 });
    }
    if (doc.firebase_posted) {
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const payload = doc.smartSalePayload;
    if (!payload || typeof payload !== 'object') {
      // Doc exists but no payload (submit-order may not have run yet). Acknowledge and let cron/client retry later.
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const storeID = doc.storeID;
    const smartSaleUrl = `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/server_requests.json`;

    const response = await fetch(smartSaleUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      await updateTransactionFirebaseStatus(
        reference,
        false,
        `Webhook post failed: ${response.status} - ${errorText.slice(0, 200)}`
      );
      return NextResponse.json({ received: true }, { status: 200 });
    }

    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const ok = await updateTransactionFirebaseStatus(reference, true);
        if (ok) break;
      } catch (_) {}
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 300 * attempt));
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err: unknown) {
    console.error('Paystack webhook error:', err);
    return NextResponse.json({ received: true }, { status: 200 });
  }
}
