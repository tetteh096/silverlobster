import { NextRequest, NextResponse } from 'next/server';
import { fetchInventoryBin } from '@/services/smartsale-api';
import {
  getTransactionById,
  getTransactionByPaymentReference,
  saveTransaction,
  updateTransactionFirebaseStatus,
  updateTransactionPayload,
  updateTransactionToPaid,
} from '@/lib/orders-db';

const BASE_URL = process.env.NEXT_PUBLIC_SMARTSALE_BASE_URL || 'https://sserp-webservices-staging-default-rtdb.firebaseio.com';
const ORGANIZATION_UUID = process.env.NEXT_PUBLIC_ORGANIZATION_UUID || '6c963bf1-86b8-45bf-b416-db5efaa465fe';

interface CartItem {
  id: number;
  title: string;
  price: number;
  discountedPrice: number;
  quantity: number;
  selectedExtras?: Array<{
    name: string;
    price: number;
  }>;
}

interface FormData {
  customerName: string;
  phone: string;
  email: string;
  location: string;
  orderType: 'delivery' | 'pickup' | 'dine-in';
  deliveryNotes: string;
  eta?: string;
}

interface SmartSalePayload {
  header: {
    basketClass: string;
    request: string;
    timestamp: string;
    user: string;
  };
  request: {
    backOfficeRemarks: {
      address: string;
      email: string;
      eta: string;
      phone: string;
      pickup_option: string;
      promoCode?: string;
      promoName?: string;
    };
    basket: Array<{
      bin: string;
      dept: string;
      id: string;
      name: string;
      options?: Array<{
        name: string;
        value: string;
      }>;
      price: string;
      qty: string;
      type: string;
    }>;
    clientName: string;
    clientNo: string;
    corporateNo: string;
    discountPercent: number;
    discountValue: number;
    payments: Array<{
      amountRcvd: string;
      changeReturned: string;
      description: string;
      hostService: string;
      mobileWallet: string;
      reference: string;
      remarks: string;
      type: string;
    }>;
    pricingMode: number;
    printSlip: string;
    remarks: string;
    saleValue: string;
    sendToBackOffice: string;
    totalPromoDiscount: number;
    promoCode?: string;
  };
}

/**
 * Find product in SmartSale inventory by searching all bins
 */
async function findProductInInventory(storeID: string, productId: string, binList: string[]): Promise<{
  product: any;
  bin: string;
} | null> {
  for (const binID of binList) {
    try {
      const binData = await fetchInventoryBin(storeID, binID);
      if (binData && binData[productId]) {
        return {
          product: binData[productId],
          bin: binID,
        };
      }
    } catch (error) {
      console.error(`Error fetching bin ${binID}:`, error);
    }
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      cartItems,
      formData,
      storeID,
      binList,
      paymentReference,
      pendingOrderId,
      paymentAmount,
      originalAmount,
      voucherDiscount,
      paymentType = 'CARD', // CARD, MOBILE_MONEY, etc.
      promoCode,
      promoName,
      discountPercent,
    } = body;

    if (!cartItems || !formData || !storeID) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!paymentReference) {
      return NextResponse.json(
        { success: false, error: 'paymentReference is required (from Paystack onSuccess)' },
        { status: 400 }
      );
    }

    // If we have a pending order (created when user clicked Pay), update it to paid. Otherwise create a new doc.
    if (pendingOrderId && process.env.MONGODB_URI) {
      try {
        const updated = await updateTransactionToPaid(pendingOrderId, paymentReference);
        if (!updated) {
          console.error('Failed to update pending order to paid:', pendingOrderId);
          // Continue anyway: we can still save a new transaction below for backwards compat
        }
        // Idempotency: if this order was already posted to Firebase (e.g. double submit or webhook already ran), skip posting again
        const docAfterUpdate = await getTransactionById(pendingOrderId);
        if (docAfterUpdate?.firebase_posted) {
          return NextResponse.json({
            success: true,
            data: { status: 'already_posted' },
            message: 'Order already posted to Firebase',
          });
        }
      } catch (mongoErr) {
        console.error('MongoDB update pending to paid failed:', mongoErr);
      }
    }

    // If no pending order (e.g. old client or pending API failed), ensure we have a doc: create only if none exists for this reference
    if (!pendingOrderId && process.env.MONGODB_URI) {
      const existingByRef = await getTransactionByPaymentReference(paymentReference);
      if (existingByRef?.firebase_posted) {
        return NextResponse.json({
          success: true,
          data: { status: 'already_posted' },
          message: 'Order already posted to Firebase',
        });
      }
      if (!existingByRef) {
        try {
          await saveTransaction({
            paymentReference,
            storeID,
            status: 'paid',
            firebase_posted: false,
            paymentAmount: paymentAmount ?? 0,
            originalAmount: originalAmount ?? 0,
            voucherDiscount: voucherDiscount ?? 0,
            paymentType: paymentType ?? 'CARD',
            promoCode,
            promoName,
            discountPercent,
            cartItems,
            formData,
            binList: binList ?? [],
          });
        } catch (mongoErr) {
          console.error('MongoDB save order (pre-Firebase) failed:', mongoErr);
        }
      }
    }

    // Generate timestamp
    const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, '');

    // Map order type to pickup_option
    const pickupOptionMap: Record<string, string> = {
      'delivery': 'For Delivery',
      'pickup': 'For Pickup',
      'dine-in': 'For Dine-In',
    };

    // Build basket items
    const basketItems = [];
    let totalSaleValue = 0;

    for (const cartItem of cartItems) {
      // Try to find product in inventory
      let productData: any = null;
      let bin = 'bin1'; // Default bin
      let dept = 'FOOD'; // Default department
      let productType = 'STOCK'; // Default type

      if (binList && binList.length > 0) {
        const found = await findProductInInventory(storeID, cartItem.id.toString(), binList);
        if (found) {
          productData = found.product;
          bin = found.bin;
          dept = found.product.dept || 'FOOD';
          productType = found.product.type || 'STOCK';
        }
      }

      // Calculate item total including extras
      const extrasTotal = (cartItem.selectedExtras || []).reduce(
        (sum: number, extra: any) => sum + (extra.price || 0),
        0
      );
      const itemPrice = (cartItem.discountedPrice + extrasTotal) * cartItem.quantity;
      totalSaleValue += itemPrice;

      // Build options from selectedExtras
      const options = (cartItem.selectedExtras || []).map((extra: any) => ({
        name: extra.name || 'Extra',
        value: extra.name || 'Extra',
      }));

      basketItems.push({
        bin: bin,
        dept: dept,
        id: cartItem.id.toString(),
        name: cartItem.title,
        options: options.length > 0 ? options : undefined,
        price: (cartItem.discountedPrice + extrasTotal).toFixed(2),
        qty: cartItem.quantity.toString(),
        type: productType,
      });
    }

    // Map payment type
    const paymentTypeMap: Record<string, string> = {
      'CARD': 'CARD',
      'MOBILE_MONEY': 'MOBILE MONEY',
      'BANK': 'BANK TRANSFER',
      'CASH': 'CASH',
    };

    // Build SmartSale payload
    const payload: SmartSalePayload = {
      header: {
        basketClass: 'InventorySale',
        request: 'SubmitPaymentOnNewSale',
        timestamp: timestamp,
        user: formData.email || 'customer@silverlobster.com',
      },
      request: {
        backOfficeRemarks: {
          address: formData.location || '',
          email: formData.email || '',
          eta: formData.eta || '12:30', // Use calculated ETA from form, fallback to default
          phone: formData.phone || '',
          pickup_option: pickupOptionMap[formData.orderType] || 'For Delivery',
          promoCode: promoCode || '',
          promoName: promoName || '',
        },
        basket: basketItems,
        clientName: formData.customerName || 'Walk-In Customer',
        clientNo: '',
        corporateNo: '',
        discountPercent: discountPercent || 0,
        discountValue: voucherDiscount || 0,
        payments: [
          {
            amountRcvd: paymentAmount.toFixed(2),
            changeReturned: '0',
            description: paymentTypeMap[paymentType] || 'CARD',
            hostService: '',
            mobileWallet: '233', // Ghana country code
            reference: paymentReference || timestamp.replace(/[-:]/g, '').replace('T', ''),
            remarks: formData.deliveryNotes || '',
            type: paymentTypeMap[paymentType] || 'CARD',
          },
        ],
        pricingMode: 0,
        printSlip: 'Yes',
        remarks: formData.deliveryNotes || '',
        saleValue: totalSaleValue.toFixed(2),
        sendToBackOffice: 'Yes',
        totalPromoDiscount: voucherDiscount || 0,
        promoCode: promoCode || '',
      },
    };

    // Store payload in Mongo so manual "Post to Firebase" can retry without rebuilding
    if (paymentReference && process.env.MONGODB_URI) {
      try {
        await updateTransactionPayload(paymentReference, payload);
      } catch (_) {}
    }

    // Submit to SmartSale API
    // Post order to server_requests endpoint
    const smartSaleUrl = `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/server_requests.json`;
    
    console.log('Submitting order to SmartSale:', {
      url: smartSaleUrl,
      payload: JSON.stringify(payload, null, 2),
    });

    const response = await fetch(smartSaleUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('SmartSale API error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });
      if (paymentReference && process.env.MONGODB_URI) {
        try {
          await updateTransactionFirebaseStatus(
            paymentReference,
            false,
            `SmartSale API ${response.status}: ${errorText.slice(0, 200)}`
          );
        } catch (_) {}
      }
      // If endpoint doesn't exist (404), log error
      if (response.status === 404) {
        console.error('SmartSale server_requests endpoint not found. Please verify the endpoint URL and storeID.');
        return NextResponse.json({
          success: false,
          error: 'SmartSale endpoint not found - please verify storeID and endpoint configuration',
          payload: payload, // Return payload for debugging
        }, { status: 404 });
      }

      return NextResponse.json(
        { 
          success: false, 
          error: `SmartSale API error: ${response.status}`,
          details: errorText,
          payload: payload, // Include payload for debugging
        },
        { status: response.status }
      );
    }

    let responseData;
    try {
      responseData = await response.json();
    } catch (e) {
      // If response is not JSON, treat as success (Firebase might return empty response)
      responseData = { status: 'success' };
    }

    // Mark as posted in MongoDB; retry a few times so we don't leave firebase_posted false when we actually posted (avoids duplicate retries / double-post)
    if (paymentReference && process.env.MONGODB_URI) {
      const maxAttempts = 3;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const ok = await updateTransactionFirebaseStatus(paymentReference, true);
          if (ok) break;
        } catch (_) {}
        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 300 * attempt));
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: responseData,
      payload: payload, // Include payload for debugging
    });

  } catch (error: any) {
    console.error('Submit order error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to submit order to SmartSale',
      },
      { status: 500 }
    );
  }
}
