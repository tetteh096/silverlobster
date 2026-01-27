import { NextRequest, NextResponse } from 'next/server';

const BASE_URL = process.env.NEXT_PUBLIC_SMARTSALE_BASE_URL || 'https://sserp-webservices-staging-default-rtdb.firebaseio.com';
const ORGANIZATION_UUID = process.env.NEXT_PUBLIC_ORGANIZATION_UUID || '6c963bf1-86b8-45bf-b416-db5efaa465fe';

/**
 * Test endpoint to verify SmartSale order submission
 * This creates a test order payload and attempts to POST it
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { storeID } = body;

    if (!storeID) {
      return NextResponse.json(
        { success: false, error: 'storeID is required' },
        { status: 400 }
      );
    }

    // Generate timestamp
    const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, '');

    // Create test payload matching the structure you provided
    const testPayload = {
      header: {
        basketClass: "InventorySale",
        request: "SubmitPaymentOnNewSale",
        timestamp: timestamp,
        user: "htettey@hotmail.com"
      },
      request: {
        backOfficeRemarks: {
          address: "123 Test Street, Accra",
          email: "test@silverlobster.com",
          eta: "12:30",
          phone: "0245390893",
          pickup_option: "For Pickup"
        },
        basket: [
          {
            bin: "bin1",
            dept: "FOOD",
            id: "25",
            name: "EXTRA FUFU",
            options: [
              {
                name: "1/2 / Full",
                value: "1/2 fufu"
              }
            ],
            price: "10",
            qty: "1",
            type: "STOCK"
          }
        ],
        clientName: "Walk-In Customer",
        clientNo: "",
        corporateNo: "",
        discountPercent: 0,
        discountValue: 0,
        payments: [
          {
            amountRcvd: "10",
            changeReturned: "0",
            description: "CASH",
            hostService: "",
            mobileWallet: "233",
            reference: timestamp.replace(/[-:]/g, '').replace('T', ''),
            remarks: "",
            type: "CASH"
          }
        ],
        pricingMode: 0,
        printSlip: "Yes",
        remarks: "",
        saleValue: "10.00",
        sendToBackOffice: "Yes",
        totalPromoDiscount: 0
      }
    };

    // Try different possible endpoints
    const endpoints = [
      `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/orders.json`,
      `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/sales.json`,
      `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/transactions.json`,
    ];

    const results = [];

    for (const endpoint of endpoints) {
      try {
        console.log(`Testing endpoint: ${endpoint}`);
        
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(testPayload),
        });

        const status = response.status;
        let responseData;
        
        try {
          responseData = await response.text();
          // Try to parse as JSON
          try {
            responseData = JSON.parse(responseData);
          } catch {
            // Keep as text if not JSON
          }
        } catch {
          responseData = 'No response body';
        }

        results.push({
          endpoint,
          status,
          statusText: response.statusText,
          success: status >= 200 && status < 300,
          response: responseData,
        });

        // If successful, return early
        if (status >= 200 && status < 300) {
          return NextResponse.json({
            success: true,
            message: 'Test order submitted successfully!',
            endpoint,
            status,
            payload: testPayload,
            response: responseData,
            allResults: results,
          });
        }
      } catch (error: any) {
        results.push({
          endpoint,
          error: error.message,
          success: false,
        });
      }
    }

    // If no endpoint worked, return all results
    return NextResponse.json({
      success: false,
      message: 'Test order submission attempted on multiple endpoints',
      payload: testPayload,
      results: results,
      note: 'Check the results above to see which endpoint (if any) accepted the request',
    });

  } catch (error: any) {
    console.error('Test order error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to test order submission',
      },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint to test the connection and show available stores
 */
export async function GET(request: NextRequest) {
  try {
    // Test GET request to verify connection
    const storesUrl = `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/registrations.json`;
    
    console.log(`Testing GET request to: ${storesUrl}`);
    
    const response = await fetch(storesUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: `GET request failed: ${response.status} ${response.statusText}`,
        url: storesUrl,
      });
    }

    const storesData = await response.json();
    const storeIDs = Object.keys(storesData || {});

    return NextResponse.json({
      success: true,
      message: 'GET request successful!',
      baseUrl: BASE_URL,
      organizationUUID: ORGANIZATION_UUID,
      storesUrl: storesUrl,
      availableStores: storeIDs,
      storeCount: storeIDs.length,
      note: 'Use POST with {"storeID": "your_store_id"} to test order submission',
    });

  } catch (error: any) {
    console.error('Test GET error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to test GET request',
      },
      { status: 500 }
    );
  }
}
