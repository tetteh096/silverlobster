import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/require-session';
import {
  getTransactionById,
  updateTransactionToPaidWithAudit,
} from '@/lib/orders-db';

const ALLOWED_REASONS = [
  'payment_confirmed_dashboard',
  'payment_confirmed_email',
  'payment_confirmed_customer',
  'other',
] as const;

/**
 * POST /api/transactions/manual-confirm-only
 * Admin confirms a pending_payment order as paid (marks it in MongoDB) but does
 * NOT post to SmartSale / Firebase.  The order stays on the dashboard with
 * status "paid" (not posted) so staff can post it to the kitchen later.
 *
 * Body: { transactionId: string, paymentReference: string, reason: string }
 */
export async function POST(request: NextRequest) {
  const unauthorized = await requireSession();
  if (unauthorized) return unauthorized;
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json({ success: false, error: 'MongoDB not configured' }, { status: 503 });
    }

    const body = await request.json();
    const { transactionId, paymentReference, reason } = body;

    if (!transactionId || typeof transactionId !== 'string') {
      return NextResponse.json({ success: false, error: 'transactionId is required' }, { status: 400 });
    }
    if (!paymentReference || typeof paymentReference !== 'string' || paymentReference.trim().length < 5) {
      return NextResponse.json({ success: false, error: 'Paystack transaction/reference ID is required' }, { status: 400 });
    }
    if (!reason || !ALLOWED_REASONS.includes(reason as typeof ALLOWED_REASONS[number])) {
      return NextResponse.json(
        { success: false, error: `reason must be one of: ${ALLOWED_REASONS.join(', ')}` },
        { status: 400 }
      );
    }

    const doc = await getTransactionById(transactionId);
    if (!doc) {
      return NextResponse.json({ success: false, error: 'Transaction not found' }, { status: 404 });
    }
    if (doc.status !== 'pending_payment') {
      return NextResponse.json(
        { success: false, error: 'Only pending payment orders can be confirmed.' },
        { status: 400 }
      );
    }

    const refTrimmed = paymentReference.trim();
    const updated = await updateTransactionToPaidWithAudit(transactionId, refTrimmed, {
      reason,
      referenceSuffix: refTrimmed.slice(-5),
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Failed to update transaction' }, { status: 500 });
    }

    // firebase_posted remains false — this order will appear as "Failed to post"
    // (paid but not sent to kitchen) so staff can post it manually later.
    return NextResponse.json({ success: true, message: 'Payment confirmed. Order saved to dashboard — not yet sent to kitchen.' });
  } catch (err: unknown) {
    console.error('Manual confirm only error:', err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Failed to confirm payment' },
      { status: 500 }
    );
  }
}
