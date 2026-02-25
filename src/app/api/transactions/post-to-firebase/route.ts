import { NextRequest, NextResponse } from 'next/server';
import { getTransactionByPaymentReference, updateTransactionFirebaseStatus } from '@/lib/orders-db';

const BASE_URL = process.env.NEXT_PUBLIC_SMARTSALE_BASE_URL || 'https://sserp-webservices-staging-default-rtdb.firebaseio.com';
const ORGANIZATION_UUID = process.env.NEXT_PUBLIC_ORGANIZATION_UUID || '6c963bf1-86b8-45bf-b416-db5efaa465fe';

/**
 * POST /api/transactions/post-to-firebase
 * Body: { paymentReference: string }
 * Re-posts a stored order payload to Firebase (for hanging transactions).
 */
export async function POST(request: NextRequest) {
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        { success: false, error: 'MongoDB not configured' },
        { status: 503 }
      );
    }
    const body = await request.json();
    const { paymentReference } = body;
    if (!paymentReference || typeof paymentReference !== 'string') {
      return NextResponse.json(
        { success: false, error: 'paymentReference required' },
        { status: 400 }
      );
    }

    const doc = await getTransactionByPaymentReference(paymentReference);
    if (!doc) {
      return NextResponse.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      );
    }
    if (doc.firebase_posted) {
      return NextResponse.json(
        { success: false, error: 'Order already posted to Firebase' },
        { status: 400 }
      );
    }
    const payload = doc.smartSalePayload;
    if (!payload || typeof payload !== 'object') {
      return NextResponse.json(
        { success: false, error: 'No stored payload for this transaction (cannot retry)' },
        { status: 400 }
      );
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
        paymentReference,
        false,
        `Manual post failed: ${response.status} - ${errorText.slice(0, 200)}`
      );
      return NextResponse.json(
        { success: false, error: `Firebase post failed: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    await updateTransactionFirebaseStatus(paymentReference, true);
    return NextResponse.json({ success: true, message: 'Order posted to Firebase' });
  } catch (err: any) {
    console.error('POST post-to-firebase error:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to post to Firebase' },
      { status: 500 }
    );
  }
}
