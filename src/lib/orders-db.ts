import { getDb, TRANSACTIONS_COLLECTION } from './mongodb';
import type { TransactionDocument } from '@/types/order';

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
 */
export async function listHangingTransactions(): Promise<TransactionDocument[]> {
  try {
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const list = await col
      .find({ status: 'paid', firebase_posted: false })
      .sort({ createdAt: -1 })
      .toArray();
    return list;
  } catch (err) {
    console.error('MongoDB listHangingTransactions error:', err);
    return [];
  }
}

/**
 * List all transactions (newest first).
 */
export async function listAllTransactions(): Promise<TransactionDocument[]> {
  try {
    const db = await getDb();
    const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);
    const list = await col
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return list;
  } catch (err) {
    console.error('MongoDB listAllTransactions error:', err);
    return [];
  }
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
