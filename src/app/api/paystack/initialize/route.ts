import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email, amount, metadata, channels } = await request.json();

    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!paystackSecretKey) {
      return NextResponse.json(
        { success: false, error: 'Paystack secret key not configured' },
        { status: 500 }
      );
    }

    // Validate required fields
    if (!email || !amount) {
      return NextResponse.json(
        { success: false, error: 'Email and amount are required' },
        { status: 400 }
      );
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
        channels: channels || ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer'],
        metadata: {
          ...metadata,
          custom_fields: [
            {
              display_name: 'Customer Name',
              variable_name: 'customer_name',
              value: metadata?.customerName || '',
            },
            {
              display_name: 'Phone Number',
              variable_name: 'phone',
              value: metadata?.phone || '',
            },
          ],
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Paystack error:', error);
      return NextResponse.json(
        { success: false, error: error.message || 'Failed to initialize payment' },
        { status: response.status }
      );
    }

    const data = await response.json();

    if (!data.status) {
      return NextResponse.json(
        { success: false, error: 'Payment initialization failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      access_code: data.data.access_code,
      reference: data.data.reference,
    });

  } catch (error: any) {
    console.error('Initialize payment error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'An error occurred while initializing payment'
      },
      { status: 500 }
    );
  }
}
