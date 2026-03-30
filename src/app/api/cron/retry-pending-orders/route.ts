import { NextRequest, NextResponse } from "next/server";
import {
  listHangingTransactions,
  updateTransactionFirebaseStatus,
  updateFirebasePostedById,
  updateTransactionPayload,
} from "@/lib/orders-db";
import { fetchInventoryBin } from "@/services/smartsale-api";
import type { TransactionDocument } from "@/types/order";

const BASE_URL =
  process.env.NEXT_PUBLIC_SMARTSALE_BASE_URL ||
  "https://sserp-webservices-staging-default-rtdb.firebaseio.com";
const ORGANIZATION_UUID =
  process.env.NEXT_PUBLIC_ORGANIZATION_UUID ||
  "6c963bf1-86b8-45bf-b416-db5efaa465fe";

async function findProductInInventory(storeID: string, productId: string, binList: string[]) {
  for (const binID of binList) {
    try {
      const binData = await fetchInventoryBin(storeID, binID);
      if (binData && binData[productId]) {
        return { product: binData[productId], bin: binID };
      }
    } catch {
      // continue
    }
  }
  return null;
}

/** Rebuild SmartSale payload from a transaction doc when missing */
async function buildPayloadFromDoc(doc: TransactionDocument): Promise<Record<string, unknown>> {
  const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, '');
  const pickupOptionMap: Record<string, string> = {
    delivery: 'For Delivery',
    pickup: 'For Pickup',
    'dine-in': 'For Dine-In',
  };
  const paymentTypeMap: Record<string, string> = {
    CARD: 'CARD',
    MOBILE_MONEY: 'MOBILE MONEY',
    BANK: 'BANK TRANSFER',
    CASH: 'CASH',
  };
  const formData = doc.formData || {} as TransactionDocument['formData'];
  const cartItems = doc.cartItems || [];
  const binList = doc.binList || [];
  const storeID = doc.storeID || '';
  const paymentReference = doc.paymentReference || timestamp.replace(/[-:]/g, '').replace('T', '');
  const paymentAmount = typeof doc.paymentAmount === 'number' ? doc.paymentAmount : 0;
  const voucherDiscount = typeof doc.voucherDiscount === 'number' ? doc.voucherDiscount : 0;
  const paymentType = doc.paymentType || 'CARD';
  const promoCode = doc.promoCode || '';
  const promoName = doc.promoName || '';
  const discountPercent = typeof doc.discountPercent === 'number' ? doc.discountPercent : 0;

  const basketItems: Array<Record<string, unknown>> = [];
  let totalSaleValue = 0;

  for (const cartItem of cartItems) {
    let bin = 'bin1';
    let dept = 'FOOD';
    let productType = 'STOCK';
    if (binList.length > 0) {
      const found = await findProductInInventory(storeID, String(cartItem.id), binList);
      if (found) {
        bin = found.bin;
        dept = (found.product as { dept?: string }).dept || 'FOOD';
        productType = (found.product as { type?: string }).type || 'STOCK';
      }
    }
    const extrasTotal = (cartItem.selectedExtras || []).reduce((s, e) => s + (e.price || 0), 0);
    const itemPrice = (cartItem.discountedPrice + extrasTotal) * cartItem.quantity;
    totalSaleValue += itemPrice;
    const options = (cartItem.selectedExtras || []).map((e) => ({ name: e.name || 'Extra', value: e.name || 'Extra' }));
    basketItems.push({
      bin,
      dept,
      id: String(cartItem.id),
      name: cartItem.title,
      options: options.length > 0 ? options : undefined,
      price: (cartItem.discountedPrice + extrasTotal).toFixed(2),
      qty: String(cartItem.quantity),
      type: productType,
    });
  }

  return {
    header: {
      basketClass: 'InventorySale',
      request: 'SubmitPaymentOnNewSale',
      timestamp,
      user: formData.email || 'customer@silverlobster.com',
    },
    request: {
      backOfficeRemarks: {
        address: formData.location || '',
        email: formData.email || '',
        eta: formData.eta || '12:30',
        phone: formData.phone || '',
        pickup_option: pickupOptionMap[formData.orderType] || 'For Delivery',
        promoCode,
        promoName,
        // GPS coordinates
        gpsLatitude: formData.gpsLatitude ? formData.gpsLatitude.toString() : '',
        gpsLongitude: formData.gpsLongitude ? formData.gpsLongitude.toString() : '',
        gpsAccuracy: formData.gpsAccuracy ? formData.gpsAccuracy.toString() : '',
        gpsTimestamp: formData.gpsTimestamp || '',
      },
      basket: basketItems,
      clientName: formData.customerName || 'Walk-In Customer',
      clientNo: '',
      corporateNo: '',
      discountPercent,
      discountValue: voucherDiscount,
      payments: [
        {
          amountRcvd: paymentAmount.toFixed(2),
          changeReturned: '0',
          description: paymentTypeMap[paymentType] || 'CARD',
          hostService: '',
          mobileWallet: '233',
          reference: paymentReference,
          remarks: formData.deliveryNotes || '',
          type: paymentTypeMap[paymentType] || 'CARD',
        },
      ],
      pricingMode: 0,
      printSlip: 'Yes',
      remarks: formData.deliveryNotes || '',
      saleValue: totalSaleValue.toFixed(2),
      sendToBackOffice: 'Yes',
      totalPromoDiscount: voucherDiscount,
      promoCode,
    },
  };
}

/**
 * POST one transaction's payload to SmartSale/Firebase.
 * Returns { ok: boolean, error?: string }.
 */
async function postOneToFirebase(
  doc: TransactionDocument
): Promise<{ ok: boolean; error?: string }> {
  let payload = doc.smartSalePayload;
  if (!payload || typeof payload !== "object") {
    // Payload missing - rebuild it from transaction data
    console.log(`[CRON] Rebuilding missing payload for transaction ${doc.paymentReference}`);
    try {
      payload = await buildPayloadFromDoc(doc);
      // Store the rebuilt payload for future use
      if (doc.paymentReference) {
        await updateTransactionPayload(doc.paymentReference, payload);
        console.log(`[CRON] Successfully rebuilt and stored payload for ${doc.paymentReference}`);
      }
    } catch (rebuildError) {
      console.error('[CRON] Failed to rebuild payload:', rebuildError);
      return { ok: false, error: "No stored payload and failed to rebuild from transaction data" };
    }
  }
  const storeID = doc.storeID;
  const url = `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/server_requests.json`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const text = await res.text();
      await updateTransactionFirebaseStatus(
        doc.paymentReference,
        false,
        `Cron post failed: ${res.status} - ${text.slice(0, 200)}`
      );
      return { ok: false, error: `${res.status}: ${text.slice(0, 100)}` };
    }
    // Update by _id first (guaranteed match), then by paymentReference as well.
    // The _id update prevents infinite re-posting when paymentReference is
    // empty or mismatched (which caused the same order to post dozens of times).
    const docId = doc._id?.toString();
    if (docId) await updateFirebasePostedById(docId, true);
    if (doc.paymentReference) await updateTransactionFirebaseStatus(doc.paymentReference, true);
    return { ok: true };
  } catch (err: any) {
    const msg = err?.message || String(err);
    await updateTransactionFirebaseStatus(
      doc.paymentReference,
      false,
      `Cron post error: ${msg.slice(0, 200)}`
    );
    return { ok: false, error: msg };
  }
}

/**
 * GET /api/cron/retry-pending-orders?secret=<CRON_SECRET>
 *
 * For use with cron-job.org: runs every 15 min, finds paid-but-not-posted
 * orders and retries posting them to SmartSale. Secured by CRON_SECRET.
 */
export async function GET(request: NextRequest) {
  try {
    const secret = request.nextUrl.searchParams.get("secret");
    const expected = process.env.CRON_SECRET;
    if (!expected || secret !== expected) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        { success: false, error: "MongoDB not configured" },
        { status: 503 }
      );
    }

    const hanging = await listHangingTransactions();
    if (hanging.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No pending orders to post",
        processed: 0,
        posted: 0,
        failed: 0,
      });
    }

    let posted = 0;
    let failed = 0;
    const errors: { paymentReference: string; error: string }[] = [];

    for (const doc of hanging) {
      const result = await postOneToFirebase(doc);
      if (result.ok) {
        posted += 1;
      } else {
        failed += 1;
        errors.push({
          paymentReference: doc.paymentReference,
          error: result.error || "Unknown",
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: `Processed ${hanging.length} pending order(s): ${posted} posted, ${failed} failed`,
      processed: hanging.length,
      posted,
      failed,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (err: any) {
    console.error("Cron retry-pending-orders error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err?.message || "Cron job failed",
      },
      { status: 500 }
    );
  }
}
