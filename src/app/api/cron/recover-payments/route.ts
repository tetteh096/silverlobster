import { NextRequest, NextResponse } from 'next/server';
import {
  listRecoverablePendingOrders,
  listOrphanedPendingOrders,
  updateTransactionToPaid,
  updateFirebaseStatusById,
  setTransactionPaystackReference,
  setOrderLastCheckedAt,
} from '@/lib/orders-db';

// Verifying with Paystack + submitting to SmartSale takes a while per order.
export const maxDuration = 60;
export const dynamic = 'force-dynamic';

/**
 * GET /api/cron/recover-payments
 *
 * Server-side recovery for customers who paid but closed the tab before
 * onSuccess fired (so the browser-side recovery hook never ran).
 *
 * What it does:
 *  1. Finds pending_payment orders with a paystackReference older than 5 min
 *  2. Calls Paystack verify for each
 *  3. If paid → calls submit-order to post to SmartSale → marks order paid
 *
 * Security: requires Authorization: Bearer <CRON_SECRET> header.
 * On Vercel, configure a Cron Job at vercel.json pointing to this route
 * every 5 minutes with the secret.
 *
 * vercel.json example:
 * {
 *   "crons": [{ "path": "/api/cron/recover-payments", "schedule": "* /5 * * * *" }]
 * }
 * (Vercel injects the CRON_SECRET automatically for you.)
 */
export async function GET(request: NextRequest) {
  // ── Auth ────────────────────────────────────────────────────────────────────
  // Accepts the secret either as ?secret=xxx in the URL (cron-job.org style)
  // or as Authorization: Bearer xxx header (Vercel Cron style).
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const urlSecret = request.nextUrl.searchParams.get('secret') ?? '';
    const auth = request.headers.get('authorization') ?? '';
    const headerToken = auth.startsWith('Bearer ') ? auth.slice(7) : auth;
    if (urlSecret !== cronSecret && headerToken !== cronSecret) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ error: 'MongoDB not configured' }, { status: 503 });
  }
  if (!process.env.PAYSTACK_SECRET_KEY) {
    return NextResponse.json({ error: 'Paystack secret key not configured' }, { status: 503 });
  }

  // Build the internal base URL so we can call /api/smartsale/submit-order
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXTAUTH_URL ||
    `https://${request.headers.get('host')}`;

  const results: Array<{ orderId: string; status: string; ref: string }> = [];

  // ── Find candidates ─────────────────────────────────────────────────────────
  const pending = await listRecoverablePendingOrders(5);

  for (const order of pending) {
    const orderId = order._id?.toString() ?? '';
    const ref = order.paystackReference!;

    try {
      // Set timestamp so it enters cooldown and we don't recheck it for 15 mins
      await setOrderLastCheckedAt(orderId);

      // ── 1. Verify with Paystack ─────────────────────────────────────────────
      const verRes = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`,
        {
          headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!verRes.ok) {
        const errorText = await verRes.text();
        console.error(`Paystack verify for ${ref} failed with status ${verRes.status}: ${errorText}`);
        results.push({ orderId, ref, status: `verify_error_${verRes.status}` });
        continue;
      }

      const verBody = await verRes.json();
      const tx = verBody.data;

      if (!tx || tx.status !== 'success') {
        // Still pending or failed – leave it alone
        results.push({ orderId, ref, status: `not_paid:${tx?.status ?? 'unknown'}` });
        continue;
      }

      // ── 2. Mark paid in MongoDB ────────────────────────────────────────────
      await updateTransactionToPaid(orderId, ref);

      // ── 3. Submit to SmartSale via internal API ────────────────────────────
      const paymentTypeMap: Record<string, string> = {
        card: 'CARD', mobile_money: 'MOBILE_MONEY',
        bank: 'BANK', bank_transfer: 'BANK', ussd: 'MOBILE_MONEY', qr: 'CARD',
      };
      const paymentType = paymentTypeMap[tx.channel ?? ''] || 'CARD';

      const submitRes = await fetch(`${appUrl}/api/smartsale/submit-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cartItems: order.cartItems,
          formData: order.formData,
          storeID: order.storeID,
          binList: order.binList ?? [],
          paymentReference: ref,
          pendingOrderId: orderId,
          paymentAmount: order.paymentAmount,
          originalAmount: order.originalAmount,
          voucherDiscount: order.voucherDiscount,
          promoCode: order.promoCode,
          promoName: order.promoName,
          discountPercent: order.discountPercent,
          paymentType,
        }),
      });

      const submitData = await submitRes.json().catch(() => ({}));

      if (submitData.success) {
        await updateFirebaseStatusById(orderId, true);
        results.push({ orderId, ref, status: 'recovered' });
      } else {
        await updateFirebaseStatusById(orderId, false, submitData.error ?? 'submit failed');
        results.push({ orderId, ref, status: 'submit_failed' });
      }
    } catch (err: any) {
      console.error(`Cron recovery error for order ${orderId}:`, err);
      results.push({ orderId, ref, status: `error:${err.message}` });
    }
  }

  // ── Pass 2: orphaned orders (no reference stored) ─────────────────────────
  // For orders where the PATCH never stored a reference, search Paystack by
  // email + amount within a generous time window.
  const orphans = await listOrphanedPendingOrders(10);
  const orphanResults: Array<{ orderId: string; status: string }> = [];

  for (const order of orphans) {
    const orderId = order._id?.toString() ?? '';
    const email = order.formData?.email;
    const amountPesewas = Math.round((order.paymentAmount ?? 0) * 100);

    if (!email || !amountPesewas) {
      orphanResults.push({ orderId, status: 'skipped:no_email_or_amount' });
      continue;
    }

    try {
      await setOrderLastCheckedAt(orderId);

      // Search Paystack for a successful charge matching email + amount in the last 60 min
      const createdAt = new Date(order.createdAt ?? 0).getTime();
      const ageMinutes = Math.ceil((Date.now() - createdAt) / 60000) + 5;

      const psUrl = new URL('https://api.paystack.co/transaction');
      psUrl.searchParams.set('customer', email);
      psUrl.searchParams.set('status', 'success');
      psUrl.searchParams.set('perPage', '20');

      const psRes = await fetch(psUrl.toString(), {
        headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
      });

      if (!psRes.ok) { orphanResults.push({ orderId, status: 'paystack_error' }); continue; }

      const psBody = await psRes.json();
      const txList: any[] = psBody.data ?? [];
      const cutoffMs = createdAt - 2 * 60 * 1000; // allow 2 min before order creation

      const match = txList.find((tx: any) => {
        if (tx.status !== 'success') return false;
        const txTime = new Date(tx.paid_at || tx.created_at).getTime();
        if (txTime < cutoffMs) return false;
        return Math.abs(tx.amount - amountPesewas) <= 1;
      });

      if (!match) {
        orphanResults.push({ orderId, status: 'not_paid' });
        continue;
      }

      const ref: string = match.reference;

      // Store the found reference on the order
      await setTransactionPaystackReference(orderId, ref);

      // Mark paid
      await updateTransactionToPaid(orderId, ref);

      // Submit to SmartSale
      const paymentTypeMap: Record<string, string> = {
        card: 'CARD', mobile_money: 'MOBILE_MONEY',
        bank: 'BANK', bank_transfer: 'BANK', ussd: 'MOBILE_MONEY', qr: 'CARD',
      };
      const paymentType = paymentTypeMap[match.channel ?? ''] || 'CARD';

      const submitRes = await fetch(`${appUrl}/api/smartsale/submit-order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cartItems: order.cartItems,
          formData: order.formData,
          storeID: order.storeID,
          binList: order.binList ?? [],
          paymentReference: ref,
          pendingOrderId: orderId,
          paymentAmount: order.paymentAmount,
          originalAmount: order.originalAmount,
          voucherDiscount: order.voucherDiscount,
          promoCode: order.promoCode,
          promoName: order.promoName,
          discountPercent: order.discountPercent,
          paymentType,
        }),
      });

      const submitData = await submitRes.json().catch(() => ({}));
      if (submitData.success) {
        await updateFirebaseStatusById(orderId, true);
        orphanResults.push({ orderId, status: 'recovered_orphan' });
      } else {
        await updateFirebaseStatusById(orderId, false, submitData.error ?? 'submit failed');
        orphanResults.push({ orderId, status: 'submit_failed_orphan' });
      }
    } catch (err: any) {
      console.error(`Orphan recovery error for order ${orderId}:`, err);
      orphanResults.push({ orderId, status: `error:${err.message}` });
    }
  }

  return NextResponse.json({
    success: true,
    checked: pending.length,
    results,
    orphansChecked: orphans.length,
    orphanResults,
  });
}
