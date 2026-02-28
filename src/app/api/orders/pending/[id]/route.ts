import { NextRequest, NextResponse } from 'next/server';
import { setTransactionPaystackReference } from '@/lib/orders-db';

/**
 * PATCH /api/orders/pending/:id
 * Body: { paystackReference: string }
 *
 * Called immediately after the checkout page generates a Paystack reference
 * and before opening the payment popup.  Stores the reference on the MongoDB
 * pending order so the server-side cron can verify it even when the customer
 * closes the tab without completing checkout.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        { success: false, error: 'MongoDB not configured' },
        { status: 503 }
      );
    }

    const { id } = await params;
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Order id is required' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { paystackReference } = body;

    if (!paystackReference) {
      return NextResponse.json(
        { success: false, error: 'paystackReference is required' },
        { status: 400 }
      );
    }

    const updated = await setTransactionPaystackReference(id, paystackReference);

    if (!updated) {
      // Order not found or already paid — not an error, just log it
      return NextResponse.json({ success: true, updated: false });
    }

    return NextResponse.json({ success: true, updated: true });
  } catch (err: any) {
    console.error('PATCH pending order error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to update order' },
      { status: 500 }
    );
  }
}
