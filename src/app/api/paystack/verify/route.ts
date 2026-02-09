import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const reference = searchParams.get('reference');

    if (!reference) {
      return NextResponse.json(
        { success: false, error: 'Reference is required' },
        { status: 400 }
      );
    }

    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!paystackSecretKey) {
      console.error('PAYSTACK_SECRET_KEY not configured in environment variables');
      return NextResponse.json(
        { success: false, error: 'Paystack secret key not configured' },
        { status: 500 }
      );
    }

    console.log('Verifying Paystack transaction:', {
      reference,
      secretKeyLength: paystackSecretKey.length,
      secretKeyPrefix: paystackSecretKey.substring(0, 10)
    });

    // Verify Paystack transaction
    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Paystack verification error:', {
        status: response.status,
        statusText: response.statusText,
        error: error
      });
      return NextResponse.json(
        { success: false, error: error.message || 'Failed to verify payment' },
        { status: response.status }
      );
    }

    const data = await response.json();

    if (!data.status) {
      return NextResponse.json(
        { success: false, error: 'Payment verification failed' },
        { status: 500 }
      );
    }

    const transaction = data.data;

    return NextResponse.json({
      success: true,
      status: transaction.status,
      reference: transaction.reference,
      amount: transaction.amount,
      currency: transaction.currency,
      customer: transaction.customer,
      metadata: transaction.metadata,
    });

  } catch (error: any) {
    console.error('Verify payment error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error.message || 'An error occurred while verifying payment'
      },
      { status: 500 }
    );
  }
}
