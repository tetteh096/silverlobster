import { NextRequest, NextResponse } from "next/server";
import { savePendingTransaction } from "@/lib/orders-db";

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
    } = body;

    if (!cartItems || !formData || !storeID) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: cartItems, formData, storeID" },
        { status: 400 }
      );
    }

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
