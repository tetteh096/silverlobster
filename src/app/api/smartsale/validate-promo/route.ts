import { NextRequest, NextResponse } from 'next/server';

const BASE_URL = process.env.NEXT_PUBLIC_SMARTSALE_BASE_URL || 'https://sserp-webservices-staging-default-rtdb.firebaseio.com';
const ORGANIZATION_UUID = process.env.NEXT_PUBLIC_ORGANIZATION_UUID || '6c963bf1-86b8-45bf-b416-db5efaa465fe';

interface ValidatePromoRequest {
  promoCode: string;
  saleValue: number;
  storeID: string;
  userEmail?: string;
}

interface ValidatePromoResponse {
  data: {
    amountPayable: number;
    clientName: string;
    discount: number;
    discountPercent: number;
    discountValue: number;
    promoCode: string;
    promoName: string;
  };
  message: string;
  saleValue: number;
  success: string;
}

/**
 * POST /api/smartsale/validate-promo
 * Validates a promo code with SmartSale Firebase
 */
export async function POST(request: NextRequest) {
  try {
    const body: ValidatePromoRequest = await request.json();
    const { promoCode, saleValue, storeID, userEmail } = body;

    console.log('Received promo validation request:', { promoCode, saleValue, storeID, userEmail });

    // Validate required fields
    if (!promoCode || !saleValue || !storeID) {
      console.error('Missing required fields:', { promoCode, saleValue, storeID });
      return NextResponse.json(
        { success: false, error: 'Missing required fields: promoCode, saleValue, or storeID' },
        { status: 400 }
      );
    }

    // Generate timestamp in required format
    const timestamp = new Date().toISOString().slice(0, 19);

    // Build the request payload
    const payload = {
      header: {
        request: "ValidatePromoCode",
        timestamp: timestamp,
        user: userEmail || "guest@example.com"
      },
      request: {
        promoCode: promoCode,
        saleValue: saleValue
      }
    };

    // POST to server_requests endpoint
    const requestUrl = `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/server_requests.json`;
    
    console.log('Posting promo validation to:', requestUrl);
    console.log('Payload:', JSON.stringify(payload, null, 2));

    const postResponse = await fetch(requestUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!postResponse.ok) {
      throw new Error(`Failed to post request: ${postResponse.statusText}`);
    }

    const postData = await postResponse.json();
    const postId = postData.name; // Firebase returns { "name": "generated-id" }

    console.log('Request posted with ID:', postId);

    // Listen for response at server_responses endpoint
    const responseUrl = `${BASE_URL}/${ORGANIZATION_UUID}/onlinestores/${storeID}/server_responses/${postId}.json`;
    
    console.log('Listening for response at:', responseUrl);

    // Poll for response (max 10 seconds, check every 500ms)
    let attempts = 0;
    const maxAttempts = 20;
    let responseData: ValidatePromoResponse | null = null;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log(`Polling attempt ${attempts + 1}/${maxAttempts}...`);
      const checkResponse = await fetch(responseUrl);
      
      if (checkResponse.ok) {
        const data = await checkResponse.json();
        console.log('Polling response data:', data);
        
        if (data && data.success !== undefined) {
          responseData = data;
          console.log('Valid response received:', JSON.stringify(data, null, 2));
          break;
        }
      } else {
        console.log('Response not ready yet, status:', checkResponse.status);
      }
      
      attempts++;
    }

    console.log('Final response data after polling:', responseData);

    if (!responseData) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Timeout waiting for promo code validation response',
          message: 'The promo code validation is taking longer than expected. Please try again.'
        },
        { status: 408 }
      );
    }

    // Return the validation result
    console.log('Processing response, success value:', responseData.success, 'type:', typeof responseData.success);
    
    if (responseData.success === "true" || (responseData.success as any) === true) {
      console.log('Promo code valid, returning success response');
      return NextResponse.json({
        success: true,
        data: responseData.data,
        message: responseData.message,
        saleValue: responseData.saleValue
      });
    } else {
      console.log('Promo code invalid or error, returning error response');
      return NextResponse.json({
        success: false,
        message: responseData.message || 'Invalid promo code',
        saleValue: responseData.saleValue,
        rawResponse: responseData
      }, { status: 400 });
    }

  } catch (error: any) {
    console.error('Promo validation error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to validate promo code', 
        details: error.message 
      },
      { status: 500 }
    );
  }
}
