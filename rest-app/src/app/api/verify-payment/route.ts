import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const reference = searchParams.get('reference');

    if (!reference) {
      throw new Error('Payment reference not provided');
    }

    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!paystackSecretKey) {
      throw new Error('Paystack secret key not configured');
    }

    // Verify transaction with Paystack
    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${paystackSecretKey}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Paystack verification error:', error);
      throw new Error('Failed to verify payment');
    }

    const data = await response.json();

    if (!data.status) {
      throw new Error('Payment verification failed');
    }

    return NextResponse.json({
      success: true,
      data: data.data,
    });

  } catch (error) {
    console.error('Verify payment error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to verify payment' 
      },
      { status: 500 }
    );
  }
}

