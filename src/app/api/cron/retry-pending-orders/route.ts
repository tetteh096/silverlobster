import { NextRequest, NextResponse } from "next/server";
import {
  listHangingTransactions,
  updateTransactionFirebaseStatus,
  updateFirebasePostedById,
} from "@/lib/orders-db";
import type { TransactionDocument } from "@/types/order";

const BASE_URL =
  process.env.NEXT_PUBLIC_SMARTSALE_BASE_URL ||
  "https://sserp-webservices-staging-default-rtdb.firebaseio.com";
const ORGANIZATION_UUID =
  process.env.NEXT_PUBLIC_ORGANIZATION_UUID ||
  "6c963bf1-86b8-45bf-b416-db5efaa465fe";

/**
 * POST one transaction's payload to SmartSale/Firebase.
 * Returns { ok: boolean, error?: string }.
 */
async function postOneToFirebase(
  doc: TransactionDocument
): Promise<{ ok: boolean; error?: string }> {
  const payload = doc.smartSalePayload;
  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "No stored payload" };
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
