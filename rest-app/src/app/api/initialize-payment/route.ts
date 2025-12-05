import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email, amount, metadata, channels } = await request.json();

    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!paystackSecretKey) {
      throw new Error('Paystack secret key not configured');
    }

    // Initialize Paystack transaction
    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount, // Amount in pesewas (GH₵1 = 100 pesewas)
        currency: 'GHS',
        channels: channels || ['card', 'mobile_money'],
        metadata: {
          ...metadata,
          custom_fields: [
            {
              display_name: 'Customer Name',
              variable_name: 'customer_name',
              value: metadata.customerName,
            },
            {
              display_name: 'Phone Number',
              variable_name: 'phone',
              value: metadata.phone,
            },
          ],
        },
        callback_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/payment/verify`,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Paystack error:', error);
      throw new Error(error.message || 'Failed to initialize payment');
    }

    const data = await response.json();

    if (!data.status) {
      throw new Error('Payment initialization failed');
    }

    return NextResponse.json({
      authorization_url: data.data.authorization_url,
      access_code: data.data.access_code,
      reference: data.data.reference,
    });

  } catch (error) {
    console.error('Initialize payment error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to initialize payment' 
      },
      { status: 500 }
    );
  }
}

