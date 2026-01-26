import { NextRequest, NextResponse } from 'next/server';
import { fetchStoreRegistrations, transformStoreRegistrations } from '@/services/smartsale-api';

export const dynamic = 'force-dynamic';
export const revalidate = 300; // Revalidate every 5 minutes

export async function GET(request: NextRequest) {
  try {
    const registrations = await fetchStoreRegistrations();

    if (!registrations) {
      return NextResponse.json(
        { success: false, error: 'Failed to fetch stores' },
        { status: 500 }
      );
    }

    const stores = transformStoreRegistrations(registrations);

    return NextResponse.json({
      success: true,
      stores,
    });
  } catch (error) {
    console.error('Stores API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
