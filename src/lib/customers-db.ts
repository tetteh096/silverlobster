import { getDb, TRANSACTIONS_COLLECTION } from '@/lib/mongodb';
import type { CustomerDocument, CustomerProfile } from '@/types/customer';
import type { OrderFormData, TransactionDocument } from '@/types/order';
import {
  isEmailQuery,
  normalizeEmail,
  normalizePhone,
  phoneLookupVariants,
} from '@/lib/customer-utils';

export const CUSTOMERS_COLLECTION = 'customers';

let indexesEnsured = false;

async function ensureCustomerIndexes() {
  if (indexesEnsured) return;
  try {
    const db = await getDb();
    const col = db.collection(CUSTOMERS_COLLECTION);
    await col.createIndex({ phoneNormalized: 1 }, { unique: true, sparse: true });
    await col.createIndex({ emailNormalized: 1 });
    indexesEnsured = true;
  } catch (err) {
    console.warn('Customer index ensure skipped:', err);
  }
}

function docToProfile(doc: CustomerDocument, source: CustomerProfile['source']): CustomerProfile {
  return {
    customerName: doc.customerName,
    phone: doc.phone,
    email: doc.email,
    location: doc.defaultLocation,
    orderType: doc.orderType,
    deliveryNotes: doc.deliveryNotes,
    gpsLatitude: doc.gpsLatitude,
    gpsLongitude: doc.gpsLongitude,
    source,
  };
}

function transactionToProfile(tx: TransactionDocument): CustomerProfile {
  const fd = tx.formData;
  return {
    customerName: fd.customerName,
    phone: fd.phone,
    email: fd.email,
    location: fd.location?.startsWith('N/A') ? undefined : fd.location,
    orderType: fd.orderType,
    deliveryNotes: fd.deliveryNotes,
    gpsLatitude: fd.gpsLatitude,
    gpsLongitude: fd.gpsLongitude,
    source: 'order_history',
  };
}

async function findLatestFromTransactions(
  phoneNormalized: string | null,
  emailNormalized: string | null
): Promise<CustomerProfile | null> {
  const db = await getDb();
  const col = db.collection<TransactionDocument>(TRANSACTIONS_COLLECTION);

  const orClauses: Record<string, unknown>[] = [];
  if (emailNormalized) {
    orClauses.push({ 'formData.email': { $regex: new RegExp(`^${escapeRegex(emailNormalized)}$`, 'i') } });
  }
  if (phoneNormalized) {
    for (const variant of phoneLookupVariants(phoneNormalized)) {
      orClauses.push({ 'formData.phone': variant });
    }
  }
  if (orClauses.length === 0) return null;

  const doc = await col
    .find({
      status: 'paid',
      $or: orClauses,
    })
    .sort({ createdAt: -1 })
    .limit(1)
    .next();

  if (!doc) return null;
  return transactionToProfile(doc);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Look up a returning customer by phone or email (single input field).
 */
export async function lookupCustomerByQuery(query: string): Promise<CustomerProfile | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  await ensureCustomerIndexes();

  const emailNormalized = isEmailQuery(trimmed) ? normalizeEmail(trimmed) : null;
  const phoneNormalized = !emailNormalized ? normalizePhone(trimmed) : null;

  if (!emailNormalized && !phoneNormalized) return null;

  const db = await getDb();
  const col = db.collection<CustomerDocument>(CUSTOMERS_COLLECTION);

  const filter = emailNormalized
    ? { emailNormalized }
    : { phoneNormalized: phoneNormalized! };

  const customer = await col.findOne(filter);
  if (customer) {
    return docToProfile(customer, 'customers');
  }

  return findLatestFromTransactions(phoneNormalized, emailNormalized);
}

/**
 * Create or update customer profile after a successful order.
 */
export async function upsertCustomerFromOrder(formData: OrderFormData): Promise<void> {
  const phoneNormalized = normalizePhone(formData.phone);
  const emailNormalized = normalizeEmail(formData.email);
  // Checkout always requires a phone; profiles are keyed by normalized phone.
  if (!phoneNormalized) return;

  await ensureCustomerIndexes();

  const now = new Date().toISOString();
  const location =
    formData.location && !formData.location.startsWith('N/A') ? formData.location : undefined;

  const setFields: Partial<CustomerDocument> = {
    customerName: formData.customerName,
    phone: formData.phone,
    email: formData.email,
    phoneNormalized,
    emailNormalized: emailNormalized || '',
    updatedAt: now,
    lastOrderedAt: now,
    orderType: formData.orderType,
    deliveryNotes: formData.deliveryNotes || undefined,
    defaultLocation: location,
    gpsLatitude: formData.gpsLatitude,
    gpsLongitude: formData.gpsLongitude,
  };

  const db = await getDb();
  const col = db.collection<CustomerDocument>(CUSTOMERS_COLLECTION);

  await col.updateOne(
    { phoneNormalized },
    {
      $set: setFields,
      $setOnInsert: {
        createdAt: now,
        orderCount: 0,
      },
      $inc: { orderCount: 1 },
    },
    { upsert: true }
  );
}
