import { NextRequest, NextResponse } from "next/server";
import { savePendingTransaction, refreshPendingTransaction } from "@/lib/orders-db";

/**
 * POST /api/orders/pending
 * Create a MongoDB transaction with status pending_payment when user clicks Pay (before Paystack).
 * Returns { orderId } so frontend can pass it to submit-order after payment success.
 */
export async function POST(request: NextRequest) {
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        { success: false, error: "MongoDB not configured" },
        { status: 503 }
      );
    }

    const body = await request.json();
    const {
      cartItems,
      formData,
      storeID,
      binList,
      paymentAmount,
      originalAmount,
      voucherDiscount,
      promoCode,
      promoName,
      discountPercent,
      existingOrderId, // optional: if provided and still pending, update instead of create
    } = body;

    if (!cartItems || !formData || !storeID) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: cartItems, formData, storeID" },
        { status: 400 }
      );
    }

    // ── Upsert logic ─────────────────────────────────────────────────────────
    // If the client already has a pending order from a previous abandoned attempt,
    // patch it with the latest cart/form data and return the same ID.
    // This prevents duplicate "Pending payment" rows in the dashboard.
    if (existingOrderId) {
      try {
        const updated = await refreshPendingTransaction(existingOrderId, {
          cartItems,
          formData,
          paymentAmount: paymentAmount ?? 0,
          originalAmount: originalAmount ?? 0,
          voucherDiscount: voucherDiscount ?? 0,
          promoCode,
          promoName,
          discountPercent,
          binList: binList ?? [],
        });

        if (updated) {
          return NextResponse.json({ success: true, orderId: existingOrderId, reused: true });
        }
        // Order not found or no longer pending – fall through to create a new one
      } catch (e) {
        console.error("refreshPendingTransaction error, will create new:", e);
      }
    }
    // ─────────────────────────────────────────────────────────────────────────

    const orderId = await savePendingTransaction({
      storeID,
      status: "pending_payment",
      firebase_posted: false,
      paymentAmount: paymentAmount ?? 0,
      originalAmount: originalAmount ?? 0,
      voucherDiscount: voucherDiscount ?? 0,
      paymentType: "CARD",
      promoCode,
      promoName,
      discountPercent,
      cartItems,
      formData,
      binList: binList ?? [],
    });

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: "Failed to create pending order" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, orderId });
  } catch (e) {
    console.error("Create pending order error:", e);
    return NextResponse.json(
      { success: false, error: "Failed to create pending order" },
      { status: 500 }
    );
  }
}
