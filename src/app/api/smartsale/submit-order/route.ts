import { NextRequest, NextResponse } from 'next/server';
import { fetchInventoryBin } from '@/services/smartsale-api';
import { updateTransactionToPaid, updateTransactionToPaidByPaystackRef, updateTransactionFirebaseStatus, updateFirebaseStatusById, updateTransactionPayload, updateTransactionPayloadById } from '@/lib/orders-db';
import { upsertCustomerFromOrder } from '@/lib/customers-db';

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
  deliveryFee?: number;
  deliveryDistanceKm?: number;
  // GPS coordinates
  gpsLatitude?: number;
  gpsLongitude?: number;
  gpsAccuracy?: number;
  gpsTimestamp?: string;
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
      // GPS location as single coordinate string  
      gpsLocation?: string;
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

async function findDeliveryServiceInInventory(
  storeID: string,
  binList: string[]
): Promise<{ productId: string; product: any; bin: string } | null> {
  for (const binID of binList) {
    try {
      const binData = await fetchInventoryBin(storeID, binID);
      if (!binData) continue;

      for (const [productId, product] of Object.entries(binData)) {
        const name = (product as any)?.name?.toString().trim().toLowerCase();
        const type = (product as any)?.type?.toString().trim().toLowerCase();
        const qty = parseInt((product as any)?.qty || '0');

        if (name === 'delivery' && type === 'service' && qty > 0) {
          return { productId, product, bin: binID };
        }
      }
    } catch (error) {
      console.error(`Error scanning bin ${binID} for delivery service:`, error);
    }
  }

  return null;
}

function getCostPerKmRate(deliveryProduct: any): number | null {
  const locationAttr = deliveryProduct?.attributes?.find?.(
    (attr: any) => (attr?.name || '').toString().trim().toLowerCase() === 'location'
  );
  const costPerKmOption = locationAttr?.options?.find?.(
    (option: any) => (option?.value || '').toString().trim().toLowerCase() === 'cost per km'
  );

  const rate = Number(costPerKmOption?.priceChange);
  if (!Number.isFinite(rate)) return null;
  return rate;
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
      originalAmount,
      voucherDiscount,
      paymentType = 'CARD', // CARD, MOBILE_MONEY, etc.
      promoCode,
      promoName,
      discountPercent,
      pendingOrderId, // optional: if provided, marks the pending order as paid in MongoDB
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

    if (formData.orderType === 'delivery') {
      // Get delivery configuration using the new delivery config approach  
      // Use request headers to get the correct host
      const host = request.nextUrl.origin || process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001';
      
      console.log('Calling menu API at:', `${host}/api/menu?storeID=${storeID}`);
      const menuResponse = await fetch(`${host}/api/menu?storeID=${storeID}`);
      
      if (!menuResponse.ok) {
        const errorText = await menuResponse.text();
        console.error('Menu API error:', menuResponse.status, errorText);
        return NextResponse.json(
          { success: false, error: 'Failed to verify delivery availability. Please try again.' },
          { status: 500 }
        );
      }
      
      const menuData = await menuResponse.json();
      const deliveryConfig = menuData?.deliveryConfig;

      if (!deliveryConfig?.enabled) {
        return NextResponse.json(
          { success: false, error: 'Delivery is not available for this branch.' },
          { status: 400 }
        );
      }

      // Handle delivery fee calculation
      let deliveryFee = 0;
      let deliveryItemId = 'default_delivery';
      let deliveryItemSku = 'DELIVERY_DEFAULT';
      let deliveryItemBin = 'bin1';

      if (deliveryConfig.deliveryItemId === 'default_delivery') {
        // Using default delivery config (free delivery)
        deliveryFee = deliveryConfig.basePrice || 0;
        deliveryItemId = 'default_delivery';
        deliveryItemSku = 'DELIVERY_DEFAULT';

        // For free delivery, ensure detailed address is provided
        if (!formData.location || formData.location.trim().length < 15) {
          return NextResponse.json(
            { success: false, error: 'Please provide a more detailed delivery address with area and landmarks. Example: "House 15B, Abdul Diuof Street, Near Central Mosque, Kumasi"' },
            { status: 400 }
          );
        }
        
        // Check if address has sufficient detail (at least 2 parts)
        const addressParts = formData.location.split(',').map((part: string) => part.trim()).filter((part: string) => part.length > 0);
        if (addressParts.length < 2) {
          return NextResponse.json(
            { success: false, error: 'Please provide a more detailed address including your area or nearby landmarks. Just the street name is not enough for accurate delivery.' },
            { status: 400 }
          );
        }
      } else {
        // Using actual delivery service from inventory
        if (!deliveryConfig.locationPickerEnabled) {
          // If location picker is disabled but we have a real delivery service, 
          // it means it's a fixed price delivery
          deliveryFee = deliveryConfig.basePrice || 0;
        } else {
          // Location picker enabled, calculate based on distance
          const distanceKm = Number(formData.deliveryDistanceKm);
          if (!Number.isFinite(distanceKm) || distanceKm < 0) {
            return NextResponse.json(
              { success: false, error: 'Please pick your delivery location from the map to calculate delivery fee.' },
              { status: 400 }
            );
          }
          
          const basePrice = deliveryConfig.basePrice || 0;
          const pricePerKm = deliveryConfig.pricePerKm || 0;
          deliveryFee = Number((basePrice + (pricePerKm * distanceKm)).toFixed(2));
        }
        
        deliveryItemId = deliveryConfig.deliveryItemId!;
        deliveryItemSku = deliveryConfig.deliveryItemSku || 'DELIVERY';
        deliveryItemBin = deliveryConfig.deliveryItemBin || 'bin1';
      }

      // Add delivery item to basket
      basketItems.push({
        bin: deliveryItemBin, // Bin the DELIVERY service actually lives in
        dept: 'DELIVERY',
        id: deliveryItemId,
        name: 'DELIVERY',
        options: deliveryConfig.locationPickerEnabled ? [
          {
            name: 'location',
            value: 'cost per km',
          },
        ] : [],
        price: deliveryFee.toFixed(2),
        qty: '1',
        type: 'SERVICE',
      });

      totalSaleValue += deliveryFee;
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
          // GPS location as single coordinate string (6 decimal places to match UI)
          gpsLocation: (formData.gpsLatitude && formData.gpsLongitude) 
            ? `${Number(formData.gpsLatitude).toFixed(6)}, ${Number(formData.gpsLongitude).toFixed(6)}` 
            : '',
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

    // Store payload for retry purposes BEFORE attempting API call
    if (pendingOrderId || paymentReference) {
      try {
        // By _id when we have it: at this point the pending order's paymentReference
        // is still "PENDING", so updating by reference would match nothing.
        if (pendingOrderId) await updateTransactionPayloadById(pendingOrderId, payload);
        else await updateTransactionPayload(paymentReference, payload);
        console.log(`Stored payload for transaction ${paymentReference} before SmartSale API call`);
      } catch (payloadError) {
        console.error('Failed to store payload:', payloadError);
        // Continue with API call even if payload storage fails
      }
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

    console.log('SmartSale API response status:', response.status, response.statusText);

    if (!response.ok) {
      let errorText: string;
      try {
        errorText = await response.text();
      } catch (textError) {
        errorText = `Failed to read error response: ${textError}`;
      }
      
      console.error('SmartSale API error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText.substring(0, 500), // Limit log size
        contentType: response.headers.get('content-type'),
      });
      
      // Store the error status so transaction can be retried later
      if (pendingOrderId || paymentReference) {
        try {
          const errMsg = `SmartSale API error: ${response.status} - ${errorText.slice(0, 200)}`;
          // Prefer _id: paymentReference is not unique across orders.
          if (pendingOrderId) await updateFirebaseStatusById(pendingOrderId, false, errMsg);
          else await updateTransactionFirebaseStatus(
            paymentReference, 
            false, 
            `SmartSale API error: ${response.status} - ${errorText.slice(0, 200)}`
          );
        } catch (dbErr) {
          console.error('Failed to store error status:', dbErr);
        }
      }
      
      // If endpoint doesn't exist (404), log error
      if (response.status === 404) {
        console.error('SmartSale server_requests endpoint not found. Please verify the endpoint URL and storeID.');
        return NextResponse.json({
          success: false,
          error: 'SmartSale endpoint not found - please verify storeID and endpoint configuration',
          details: errorText,
          payload: payload, // Return payload for debugging
        }, { status: 404 });
      }

      // Check if response is HTML (error page)
      const isHtml = errorText.trim().startsWith('<!DOCTYPE') || errorText.includes('<html');
      
      return NextResponse.json(
        { 
          success: false, 
          error: isHtml 
            ? `SmartSale returned error page (${response.status}). Possible payload issue or server configuration problem.`
            : `SmartSale API error: ${response.status}`,
          details: errorText.substring(0, 1000), // Limit response size
          payload: payload, // Include payload for debugging
        },
        { status: response.status }
      );
    }

    let responseData;
    try {
      const responseText = await response.text();
      console.log('SmartSale response text:', responseText.substring(0, 200));
      
      if (!responseText.trim()) {
        // Empty response - treat as success
        responseData = { status: 'success' };
      } else {
        responseData = JSON.parse(responseText);
      }
    } catch (e) {
      console.error('Failed to parse SmartSale response as JSON:', e);
      // If response is not JSON, treat as success (Firebase might return empty response)
      responseData = { status: 'success' };
    }

    // Mark the pending order as paid + firebase_posted in MongoDB so the cron
    // doesn't pick it up and post it a second time.
    if (pendingOrderId || paymentReference) {
      try {
        if (pendingOrderId) {
          await updateTransactionToPaid(pendingOrderId, paymentReference || '');
        } else if (paymentReference) {
          // Fallback: pendingOrderId not supplied — find the order by paystackReference.
          // This handles edge cases where the ref was cleared before onSuccess fired.
          await updateTransactionToPaidByPaystackRef(paymentReference);
        }
        if (pendingOrderId) {
          await updateFirebaseStatusById(pendingOrderId, true);
        } else if (paymentReference) {
          await updateTransactionFirebaseStatus(paymentReference, true);
        }
      } catch (dbErr) {
        // Non-fatal: log but don't fail the response
        console.error('submit-order: failed to update MongoDB after SmartSale post:', dbErr);
      }
    }

    try {
      await upsertCustomerFromOrder(formData);
    } catch (customerErr) {
      console.error('submit-order: failed to save customer profile:', customerErr);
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
