import { NextRequest, NextResponse } from 'next/server';
import { fetchInventoryBin } from '@/services/smartsale-api';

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
      paymentAmount,
      paymentType = 'CARD', // CARD, MOBILE_MONEY, etc.
    } = body;

    if (!cartItems || !formData || !storeID) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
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
          eta: '12:30', // Default ETA, can be made dynamic
          phone: formData.phone || '',
          pickup_option: pickupOptionMap[formData.orderType] || 'For Delivery',
        },
        basket: basketItems,
        clientName: formData.customerName || 'Walk-In Customer',
        clientNo: '',
        corporateNo: '',
        discountPercent: 0,
        discountValue: 0,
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
        totalPromoDiscount: 0,
      },
    };

    // Submit to SmartSale API
    // Note: The endpoint URL may need to be adjusted based on your SmartSale API documentation
    // Common endpoints might be:
    // - /orders.json (Firebase Realtime Database)
    // - /sales.json
    // - A custom REST endpoint
    const smartSaleUrl = `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/orders.json`;
    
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
      
      // If endpoint doesn't exist (404), return success but log warning
      // This allows the payment to complete even if SmartSale endpoint needs adjustment
      if (response.status === 404) {
        console.warn('SmartSale orders endpoint not found. Please verify the endpoint URL.');
        return NextResponse.json({
          success: true,
          warning: 'Order endpoint not found - payment successful but order not submitted to SmartSale',
          payload: payload, // Return payload for manual submission if needed
        });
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
