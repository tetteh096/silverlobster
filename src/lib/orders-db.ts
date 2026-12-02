import { getDb, TRANSACTIONS_COLLECTION } from './mongodb';
import type { TransactionDocument, OrderCartItem, OrderFormData } from '@/types/order';

/**
 * Save a new transaction (order) to MongoDB. Call this when payment is verified, before or after posting to Firebase.
 */
export async function saveTransaction(doc: Omit<TransactionDocument, 'createdAt' | 'updatedAt'>): Promise<string | null> {
  try {
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const now = new Date().toISOString();
    const fullDoc: TransactionDocument = {
      ...doc,
      createdAt: now,
      updatedAt: now,
    };
    const result = await col.insertOne(fullDoc as TransactionDocument);
    return result.insertedId?.toString() ?? null;
  } catch (err) {
    console.error('MongoDB saveTransaction error:', err);
    return null;
  }
}

/**
 * Update transaction after Firebase post (success or failure). Use paymentReference to find the doc.
 */
/**
 * Mark a transaction as firebase_posted by its MongoDB _id.
 * More reliable than matching by paymentReference (which may be empty/mismatched).
 */
export async function updateFirebasePostedById(
  id: string,
  firebase_posted: boolean
): Promise<boolean> {
  try {
    const { ObjectId } = await import('mongodb');
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const now = new Date().toISOString();
    const result = await col.updateOne(
      { _id: new ObjectId(id) } as unknown as import('mongodb').Filter<TransactionDocument>,
      { $set: { firebase_posted, firebase_posted_at: now, updatedAt: now } }
    );
    return result.matchedCount > 0;
  } catch (err) {
    console.error('MongoDB updateFirebasePostedById error:', err);
    return false;
  }
}

export async function updateTransactionFirebaseStatus(
  paymentReference: string,
  firebase_posted: boolean,
  firebase_error?: string
): Promise<boolean> {
  try {
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const now = new Date().toISOString();
    const update: Partial<TransactionDocument> = {
      firebase_posted,
      updatedAt: now,
    };
    if (firebase_posted) {
      update.firebase_posted_at = now;
      update.firebase_error = undefined;
    } else if (firebase_error) {
      update.firebase_error = firebase_error;
    }
    const result = await col.updateOne(
      { paymentReference },
      { $set: update }
    );
    return result.matchedCount > 0;
  } catch (err) {
    console.error('MongoDB updateTransactionFirebaseStatus error:', err);
    return false;
  }
}

/**
 * Create a pending transaction (before Paystack). Call when user clicks Pay.
 * Returns Mongo _id so frontend can pass it back when payment succeeds.
 */
export async function savePendingTransaction(doc: Omit<TransactionDocument, 'createdAt' | 'updatedAt' | 'paymentReference'>): Promise<string | null> {
  try {
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const now = new Date().toISOString();
    const fullDoc: TransactionDocument = {
      ...doc,
      paymentReference: 'PENDING', // replaced when payment succeeds
      status: 'pending_payment',
      createdAt: now,
      updatedAt: now,
    } as TransactionDocument;
    const result = await col.insertOne(fullDoc);
    return result.insertedId?.toString() ?? null;
  } catch (err) {
    console.error('MongoDB savePendingTransaction error:', err);
    return null;
  }
}

/**
 * Find transaction by Mongo _id.
 */
export async function getTransactionById(id: string): Promise<TransactionDocument | null> {
  try {
    const { ObjectId } = await import('mongodb');
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const doc = await col.findOne({ _id: new ObjectId(id) } as unknown as import('mongodb').Filter<TransactionDocument>);
    return doc;
  } catch (err) {
    console.error('MongoDB getTransactionById error:', err);
    return null;
  }
}

/**
 * Update a pending transaction to paid and set real payment reference.
 */
/**
 * Fallback: mark a pending_payment order as paid by looking it up via paystackReference.
 * Used when pendingOrderId is not available (e.g. old code path or edge-case).
 */
export async function updateTransactionToPaidByPaystackRef(paystackReference: string): Promise<boolean> {
  try {
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const result = await col.updateOne(
      { paystackReference, status: 'pending_payment' } as unknown as import('mongodb').Filter<TransactionDocument>,
      { $set: { paymentReference: paystackReference, status: 'paid', updatedAt: new Date().toISOString() } }
    );
    return result.matchedCount > 0;
  } catch (err) {
    console.error('MongoDB updateTransactionToPaidByPaystackRef error:', err);
    return false;
  }
}

export async function updateTransactionToPaid(orderId: string, paymentReference: string): Promise<boolean> {
  try {
    const { ObjectId } = await import('mongodb');
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const result = await col.updateOne(
      { _id: new ObjectId(orderId) } as unknown as import('mongodb').Filter<TransactionDocument>,
      { $set: { paymentReference, status: 'paid', updatedAt: new Date().toISOString() } }
    );
    return result.matchedCount > 0;
  } catch (err) {
    console.error('MongoDB updateTransactionToPaid error:', err);
    return false;
  }
}

/**
 * Update a pending transaction to paid with full reference and optional audit fields (manual admin confirm).
 */
export async function updateTransactionToPaidWithAudit(
  orderId: string,
  paymentReference: string,
  audit: { reason: string; referenceSuffix?: string }
): Promise<boolean> {
  try {
    const { ObjectId } = await import('mongodb');
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const now = new Date().toISOString();
    const update: Record<string, unknown> = {
      paymentReference,
      status: 'paid',
      updatedAt: now,
      manualConfirmReason: audit.reason,
    };
    if (audit.referenceSuffix != null && audit.referenceSuffix !== '') {
      update.manualConfirmReferenceSuffix = audit.referenceSuffix;
    }
    const result = await col.updateOne(
      { _id: new ObjectId(orderId) } as unknown as import('mongodb').Filter<TransactionDocument>,
      { $set: update }
    );
    return result.matchedCount > 0;
  } catch (err) {
    console.error('MongoDB updateTransactionToPaidWithAudit error:', err);
    return false;
  }
}

/**
 * Find transaction by Paystack payment reference.
 */
export async function getTransactionByPaymentReference(paymentReference: string): Promise<TransactionDocument | null> {
  try {
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const doc = await col.findOne({ paymentReference });
    return doc;
  } catch (err) {
    console.error('MongoDB getTransactionByPaymentReference error:', err);
    return null;
  }
}

/**
 * List hanging transactions (paid but not posted to Firebase).
 * `maxAgeHours` limits how far back we look (the cron only auto-retries recent
 * orders so it never mass-reposts old ones that may already be in SmartSale).
 */
export async function listHangingTransactions(
  opts: { limit?: number; maxAgeHours?: number } = {}
): Promise<TransactionDocument[]> {
  try {
    await ensureTransactionIndexes();
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const filter: Record<string, unknown> = { status: 'paid', firebase_posted: { $ne: true } };
    if (opts.maxAgeHours) {
      filter.createdAt = { $gte: new Date(Date.now() - opts.maxAgeHours * 3600 * 1000).toISOString() };
    }
    let cursor = col.find(filter as any).sort({ createdAt: -1 });
    if (opts.limit) cursor = cursor.limit(opts.limit);
    return await cursor.toArray();
  } catch (err) {
    console.error('MongoDB listHangingTransactions error:', err);
    return [];
  }
}

/**
 * Find pending_payment orders that have a paystackReference stored and were
 * created more than `olderThanMinutes` minutes ago.
 * Used by the server-side cron to recover payments when the customer closed the tab.
 */
export async function listRecoverablePendingOrders(olderThanMinutes = 5): Promise<TransactionDocument[]> {
  try {
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    
    // Older than 5 minutes, but NO OLDER than 24 hours.
    const cutoff = new Date(Date.now() - olderThanMinutes * 60 * 1000).toISOString();
    const olderLimit = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    
    // Cooldown: Ignore anything checked in the last 15 minutes
    const checkCooldown = new Date(Date.now() - 15 * 60 * 1000).toISOString();

    const list = await col
      .find({
        status: 'pending_payment',
        paystackReference: { $exists: true, $ne: null, $not: { $eq: '' } },
        createdAt: { $lte: cutoff, $gte: olderLimit }, // 24-hr max age
        $or: [
          { lastCheckedAt: { $exists: false } },      // Never checked yet
          { lastCheckedAt: { $lte: checkCooldown } }  // Or checked > 15 mins ago
        ]
      } as any)
      .sort({ createdAt: -1 })
      .limit(30) // Cap to 30 to avoid timeout/spam
      .toArray();
    return list;
  } catch (err) {
    console.error('MongoDB listRecoverablePendingOrders error:', err);
    return [];
  }
}

/**
 * Find pending_payment orders that have NO paystackReference stored.
 * These are orders where the customer may have paid but the reference was
 * never stored (e.g. network drop during the PATCH, or pre-reference code).
 * We'll attempt to recover them by searching Paystack by email + amount.
 */
export async function listOrphanedPendingOrders(olderThanMinutes = 10): Promise<TransactionDocument[]> {
  try {
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    
    const cutoff = new Date(Date.now() - olderThanMinutes * 60 * 1000).toISOString();
    const olderLimit = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const checkCooldown = new Date(Date.now() - 15 * 60 * 1000).toISOString();

    const list = await col
      .find({
        status: 'pending_payment',
        createdAt: { $lte: cutoff, $gte: olderLimit }, // 24-hr max age
        $or: [
          { paystackReference: { $exists: false } },
          { paystackReference: null },
          { paystackReference: '' },
        ],
        $and: [
          {
            $or: [
              { lastCheckedAt: { $exists: false } },
              { lastCheckedAt: { $lte: checkCooldown } }
            ]
          }
        ]
      } as any)
      .sort({ createdAt: -1 })
      .limit(20) // Cap to 20 orphans
      .toArray();
    return list;
  } catch (err) {
    console.error('MongoDB listOrphanedPendingOrders error:', err);
    return [];
  }
}

/**
 * List transactions (newest first) for the admin dashboard.
 * Never returns the whole collection: capped by `limit` and optional date range,
 * and the heavy smartSalePayload field is left out.
 */
export async function listAllTransactions(
  opts: { limit?: number; from?: string; to?: string } = {}
): Promise<TransactionDocument[]> {
  try {
    await ensureTransactionIndexes();
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const createdAt: Record<string, string> = {};
    if (opts.from) createdAt.$gte = new Date(opts.from).toISOString();
    if (opts.to) {
      const end = new Date(opts.to);
      end.setUTCHours(23, 59, 59, 999);
      createdAt.$lte = end.toISOString();
    }
    const filter = Object.keys(createdAt).length ? { createdAt } : {};
    const list = await col
      .find(filter as any, { projection: { smartSalePayload: 0 } })
      .sort({ createdAt: -1 })
      .limit(Math.min(Math.max(opts.limit ?? 1000, 1), 5000))
      .toArray();
    return list;
  } catch (err) {
    console.error('MongoDB listAllTransactions error:', err);
    return [];
  }
}

export type TxStatusFilter = 'all' | 'posted' | 'paid_not_posted' | 'pending_payment' | 'failed';
export type TxOrderTypeFilter = 'all' | 'delivery' | 'pickup' | 'dine-in';

/**
 * One page of transactions for the admin dashboard, filtered and counted in MongoDB
 * so the browser only ever receives the rows it shows.
 */
export async function listTransactionsPage(opts: {
  page?: number;
  pageSize?: number;
  status?: TxStatusFilter;
  orderType?: TxOrderTypeFilter;
  q?: string;
  from?: string;
  to?: string;
}): Promise<{
  transactions: TransactionDocument[];
  total: number;
  counts: { total: number; posted: number; unposted: number; pending: number };
}> {
  await ensureTransactionIndexes();
  const { ObjectId } = await import('mongodb');
  const db = await getDb();
  const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
  const pageSize = Math.min(Math.max(Number(opts.pageSize) || 10, 1), 5000);
  const page = Math.max(Number(opts.page) || 1, 1);

  // Base filter (date + order type + search) – used for the stat counters.
  const base: Record<string, unknown>[] = [];
  const createdAt: Record<string, string> = {};
  if (opts.from) createdAt.$gte = new Date(`${opts.from}T00:00:00.000Z`).toISOString();
  if (opts.to) createdAt.$lte = new Date(`${opts.to}T23:59:59.999Z`).toISOString();
  if (Object.keys(createdAt).length) base.push({ createdAt });
  if (opts.orderType && opts.orderType !== 'all') base.push({ 'formData.orderType': opts.orderType });
  const q = opts.q?.trim();
  if (q) {
    const esc = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = { $regex: esc, $options: 'i' };
    const or: Record<string, unknown>[] = [
      { paymentReference: rx },
      { paystackReference: rx },
      { storeID: { $regex: esc.replace(/\s+/g, '[ _]'), $options: 'i' } },
      { 'formData.customerName': rx },
      { 'formData.email': rx },
      { 'formData.phone': rx },
    ];
    if (ObjectId.isValid(q) && q.length === 24) or.push({ _id: new ObjectId(q) });
    base.push({ $or: or });
  }
  const baseFilter = base.length ? { $and: base } : {};

  // "Unposted" means the customer paid but SmartSale never got the order. Cancelled and
  // still-unpaid orders are excluded so they never show up as money owed to a customer.
  const UNPOSTED = { firebase_posted: { $ne: true }, status: { $nin: ['pending_payment', 'cancelled'] } };
  const statusClause: Record<TxStatusFilter, Record<string, unknown> | null> = {
    all: null,
    posted: { firebase_posted: true },
    paid_not_posted: UNPOSTED,
    failed: UNPOSTED,
    pending_payment: { status: 'pending_payment' },
  };
  const sc = statusClause[opts.status ?? 'all'] ?? null;
  const listFilter = sc ? { $and: [...base, sc] } : baseFilter;

  const [transactions, total, countAgg] = await Promise.all([
    col
      .find(listFilter as any, { projection: { smartSalePayload: 0 } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .toArray(),
    col.countDocuments(listFilter as any),
    col
      .aggregate([
        { $match: baseFilter },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            posted: { $sum: { $cond: [{ $eq: ['$firebase_posted', true] }, 1, 0] } },
            pending: { $sum: { $cond: [{ $eq: ['$status', 'pending_payment'] }, 1, 0] } },
            unposted: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $ne: ['$firebase_posted', true] },
                      { $not: [{ $in: ['$status', ['pending_payment', 'cancelled']] }] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ])
      .toArray(),
  ]);
  const c = countAgg[0] ?? { total: 0, posted: 0, unposted: 0, pending: 0 };
  return {
    transactions,
    total,
    counts: { total: c.total, posted: c.posted, unposted: c.unposted, pending: c.pending },
  };
}

/**
 * Update firebase status by Mongo _id. Use this instead of
 * updateTransactionFirebaseStatus whenever the _id is known: paymentReference
 * is NOT unique (manual confirms reuse refs like "sl_17944"), so updating by
 * reference can mark the wrong order as posted.
 */
export async function updateFirebaseStatusById(
  id: string,
  firebase_posted: boolean,
  firebase_error?: string
): Promise<boolean> {
  try {
    const { ObjectId } = await import('mongodb');
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const now = new Date().toISOString();
    const set: Record<string, unknown> = { firebase_posted, updatedAt: now };
    const update: Record<string, unknown> = { $set: set };
    if (firebase_posted) {
      set.firebase_posted_at = now;
      update.$unset = { firebase_error: '' };
    } else if (firebase_error) {
      set.firebase_error = firebase_error;
    }
    const result = await col.updateOne(
      { _id: new ObjectId(id) } as unknown as import('mongodb').Filter<TransactionDocument>,
      update
    );
    return result.matchedCount > 0;
  } catch (err) {
    console.error('MongoDB updateFirebaseStatusById error:', err);
    return false;
  }
}

/** Store SmartSale payload on a transaction by Mongo _id. */
export async function updateTransactionPayloadById(id: string, smartSalePayload: unknown): Promise<boolean> {
  try {
    const { ObjectId } = await import('mongodb');
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const result = await col.updateOne(
      { _id: new ObjectId(id) } as unknown as import('mongodb').Filter<TransactionDocument>,
      { $set: { smartSalePayload, updatedAt: new Date().toISOString() } }
    );
    return result.matchedCount > 0;
  } catch (err) {
    console.error('MongoDB updateTransactionPayloadById error:', err);
    return false;
  }
}

let indexesReady: Promise<void> | null = null;
/** Create the indexes the dashboard and crons rely on (once per server instance). */
export function ensureTransactionIndexes(): Promise<void> {
  if (!indexesReady) {
    indexesReady = (async () => {
      const db = await getDb();
      const col = db.collection(TRANSACTIONS_COLLECTION);
      await col.createIndexes([
        { key: { createdAt: -1 } },
        { key: { status: 1, firebase_posted: 1, createdAt: -1 } },
        { key: { paymentReference: 1 } },
        { key: { paystackReference: 1 } },
      ]);
    })().catch((err) => {
      console.error('MongoDB ensureTransactionIndexes error:', err);
      indexesReady = null;
    });
  }
  return indexesReady;
}

/**
 * Delete a transaction by _id (MongoDB ObjectId string).
 */
export async function deleteTransactionById(id: string): Promise<boolean> {
  try {
    const { ObjectId } = await import('mongodb');
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    // _id in DB is ObjectId; TransactionDocument types _id as string for API responses
    const result = await col.deleteOne(
      { _id: new ObjectId(id) } as unknown as import('mongodb').Filter<TransactionDocument>
    );
    return result.deletedCount > 0;
  } catch (err) {
    console.error('MongoDB deleteTransactionById error:', err);
    return false;
  }
}

/**
 * Updates the lastCheckedAt timestamp for recovery attempts
 */
export async function setOrderLastCheckedAt(id: string): Promise<void> {
  try {
    const { ObjectId } = await import('mongodb');
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    await col.updateOne(
      { _id: new ObjectId(id) } as unknown as import('mongodb').Filter<TransactionDocument>,
      { $set: { lastCheckedAt: new Date().toISOString() } } as any
    );
  } catch (err) {
    console.error('MongoDB setOrderLastCheckedAt error:', err);
  }
}

/**
 * Store the Paystack reference generated just before opening the payment popup.
 * This lets the server-side cron verify the payment even if the browser tab was closed.
 */
export async function setTransactionPaystackReference(
  id: string,
  paystackReference: string
): Promise<boolean> {
  try {
    const { ObjectId } = await import('mongodb');
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const result = await col.updateOne(
      { _id: new ObjectId(id), status: 'pending_payment' } as unknown as import('mongodb').Filter<TransactionDocument>,
      { $set: { paystackReference, updatedAt: new Date().toISOString() } }
    );
    return result.matchedCount > 0;
  } catch (err) {
    console.error('MongoDB setTransactionPaystackReference error:', err);
    return false;
  }
}

/**
 * Refresh (update) an existing pending_payment transaction with new cart/form data.
 * Used to avoid creating duplicate pending orders when a user re-attempts checkout.
 * Returns true if the order existed with status pending_payment and was updated.
 */
export async function refreshPendingTransaction(
  id: string,
  data: {
    cartItems: OrderCartItem[];
    formData: OrderFormData;
    paymentAmount: number;
    originalAmount: number;
    voucherDiscount: number;
    promoCode?: string;
    promoName?: string;
    discountPercent?: number;
    binList?: string[];
  }
): Promise<boolean> {
  try {
    const { ObjectId } = await import('mongodb');
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);

    // Guard: only patch if the existing order belongs to the same customer (email).
    // Prevents a shared browser/device from patching a previous customer's pending order.
    const existing = await col.findOne(
      { _id: new ObjectId(id), status: 'pending_payment' } as unknown as import('mongodb').Filter<TransactionDocument>
    );
    if (!existing) return false;
    if (existing.formData?.email?.toLowerCase() !== data.formData?.email?.toLowerCase()) {
      // Different customer — do not patch; caller will create a new order.
      return false;
    }

    const result = await col.updateOne(
      { _id: new ObjectId(id), status: 'pending_payment' } as unknown as import('mongodb').Filter<TransactionDocument>,
      {
        $set: {
          cartItems: data.cartItems,
          formData: data.formData,
          paymentAmount: data.paymentAmount,
          originalAmount: data.originalAmount,
          voucherDiscount: data.voucherDiscount,
          promoCode: data.promoCode,
          promoName: data.promoName,
          discountPercent: data.discountPercent,
          binList: data.binList,
          updatedAt: new Date().toISOString(),
        },
      }
    );
    return result.matchedCount > 0;
  } catch (err) {
    console.error('MongoDB refreshPendingTransaction error:', err);
    return false;
  }
}

/**
 * Store SmartSale payload on transaction (for manual "Post to Firebase" retry).
 */
export async function updateTransactionPayload(
  paymentReference: string,
  smartSalePayload: unknown
): Promise<boolean> {
  try {
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const result = await col.updateOne(
      { paymentReference },
      { $set: { smartSalePayload, updatedAt: new Date().toISOString() } }
    );
    return result.matchedCount > 0;
  } catch (err) {
    console.error('MongoDB updateTransactionPayload error:', err);
    return false;
  }
}
