import { NextRequest, NextResponse } from 'next/server';

const PAYSTACK_BASE = 'https://api.paystack.co';

/**
 * GET /api/paystack/recover?email=&amountPesewas=&withinMinutes=
 *
 * Searches the last N minutes of Paystack transactions for a successful charge
 * matching (email + amount).  Used when the onSuccess callback was lost due to
 * a network drop.  Does NOT require a webhook – it simply polls Paystack's
 * List Transactions API with the secret key.
 *
 * Example:
 *   /api/paystack/recover?email=foo@bar.com&amountPesewas=3000&withinMinutes=30
 *
 * Returns:
 *   { found: true,  reference, amount, currency, paidAt }
 *   { found: false }
 */
export async function GET(request: NextRequest) {
  try {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) {
      return NextResponse.json(
        { success: false, error: 'Paystack secret key not configured' },
        { status: 500 }
      );
    }

    const sp = request.nextUrl.searchParams;
    const email = sp.get('email');
    const amountPesewas = parseInt(sp.get('amountPesewas') || '0', 10);
    const withinMinutes = parseInt(sp.get('withinMinutes') || '30', 10);

    if (!email || !amountPesewas) {
      return NextResponse.json(
        { success: false, error: 'email and amountPesewas are required' },
        { status: 400 }
      );
    }

    // Fetch the customer's most recent 20 transactions from Paystack.
    // Paystack returns newest first.
    const url = new URL(`${PAYSTACK_BASE}/transaction`);
    url.searchParams.set('customer', email);
    url.searchParams.set('status', 'success');
    url.searchParams.set('perPage', '20');
    url.searchParams.set('page', '1');

    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return NextResponse.json(
        { success: false, error: err.message || 'Paystack API error', status: res.status },
        { status: res.status }
      );
    }

    const body = await res.json();
    const transactions: any[] = body.data ?? [];

    const cutoff = Date.now() - withinMinutes * 60 * 1000;

    // Find the most recent successful transaction that matches the expected amount.
    // Allow a small tolerance (±1 pesewa) for floating-point rounding.
    const match = transactions.find((tx) => {
      if (tx.status !== 'success') return false;
      const txTime = new Date(tx.paid_at || tx.created_at).getTime();
      if (txTime < cutoff) return false;
      return Math.abs(tx.amount - amountPesewas) <= 1;
    });

    if (!match) {
      return NextResponse.json({ success: true, found: false });
    }

    return NextResponse.json({
      success: true,
      found: true,
      reference: match.reference,
      amount: match.amount,
      currency: match.currency,
      paidAt: match.paid_at,
      channel: match.channel,
      metadata: match.metadata,
    });
  } catch (err: any) {
    console.error('Payment recovery error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Recovery check failed' },
      { status: 500 }
    );
  }
}
