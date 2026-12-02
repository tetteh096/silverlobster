import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/require-session';
import { getTransactionById, getTransactionByPaymentReference, updateFirebaseStatusById, updateTransactionPayloadById } from '@/lib/orders-db';
import { fetchInventoryBin } from '@/services/smartsale-api';
import type { TransactionDocument } from '@/types/order';

const BASE_URL = process.env.NEXT_PUBLIC_SMARTSALE_BASE_URL || 'https://sserp-webservices-staging-default-rtdb.firebaseio.com';
const ORGANIZATION_UUID = process.env.NEXT_PUBLIC_ORGANIZATION_UUID || '6c963bf1-86b8-45bf-b416-db5efaa465fe';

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
 * POST /api/transactions/post-to-firebase
 * Body: { paymentReference: string }
 * Re-posts a stored order payload to Firebase (for hanging transactions).
 */
export async function POST(request: NextRequest) {
  const unauthorized = await requireSession();
  if (unauthorized) return unauthorized;
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        { success: false, error: 'MongoDB not configured' },
        { status: 503 }
      );
    }
    const body = await request.json();
    const { paymentReference, transactionId } = body;
    if (!transactionId && (!paymentReference || typeof paymentReference !== 'string')) {
      return NextResponse.json(
        { success: false, error: 'transactionId or paymentReference required' },
        { status: 400 }
      );
    }

    // Prefer _id: paymentReference is not unique across orders.
    const doc = transactionId
      ? await getTransactionById(String(transactionId))
      : await getTransactionByPaymentReference(paymentReference);
    if (!doc) {
      return NextResponse.json(
        { success: false, error: 'Transaction not found' },
        { status: 404 }
      );
    }
    if (doc.firebase_posted) {
      return NextResponse.json(
        { success: false, error: 'Order already posted to Firebase' },
        { status: 400 }
      );
    }
    const docId = doc._id!.toString();
    let payload = doc.smartSalePayload;
    if (!payload || typeof payload !== 'object') {
      // Payload missing - rebuild it from transaction data
      console.log(`Rebuilding missing payload for transaction ${docId}`);
      try {
        payload = await buildPayloadFromDoc(doc);
        // Store the rebuilt payload for future use
        await updateTransactionPayloadById(docId, payload);
        console.log(`Successfully rebuilt and stored payload for ${docId}`);
      } catch (rebuildError) {
        console.error('Failed to rebuild payload:', rebuildError);
        return NextResponse.json(
          { success: false, error: 'No stored payload and failed to rebuild from transaction data' },
          { status: 400 }
        );
      }
    }

    const storeID = doc.storeID;
    const smartSaleUrl = `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/server_requests.json`;

    const response = await fetch(smartSaleUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      await updateFirebaseStatusById(
        docId,
        false,
        `Manual post failed: ${response.status} - ${errorText.slice(0, 200)}`
      );
      return NextResponse.json(
        { success: false, error: `Firebase post failed: ${response.status}`, details: errorText },
        { status: response.status }
      );
    }

    await updateFirebaseStatusById(docId, true);
    return NextResponse.json({ success: true, message: 'Order posted to Firebase' });
  } catch (err: any) {
    console.error('POST post-to-firebase error:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to post to Firebase' },
      { status: 500 }
    );
  }
}
