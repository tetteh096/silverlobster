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
