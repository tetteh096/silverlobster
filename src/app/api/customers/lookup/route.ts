import { NextRequest, NextResponse } from 'next/server';
import { lookupCustomerByQuery } from '@/lib/customers-db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const query = typeof body?.query === 'string' ? body.query.trim() : '';

    if (!query || query.length < 3) {
      return NextResponse.json(
        { success: false, error: 'Enter your phone number or email to continue.' },
        { status: 400 }
      );
    }

    if (query.length > 120) {
      return NextResponse.json(
        { success: false, error: 'That lookup value is too long.' },
        { status: 400 }
      );
    }

    const profile = await lookupCustomerByQuery(query);

    if (!profile) {
      return NextResponse.json({
        success: true,
        found: false,
        message: 'No saved details yet — fill in the form below and we will remember you next time.',
      });
    }

    return NextResponse.json({
      success: true,
      found: true,
      customer: profile,
    });
  } catch (err) {
    console.error('Customer lookup error:', err);
    return NextResponse.json(
      { success: false, error: 'Could not look up your details. Please try again.' },
      { status: 500 }
    );
  }
}
