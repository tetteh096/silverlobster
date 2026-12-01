import { NextRequest, NextResponse } from 'next/server';
import { fetchStoreRegistrations, transformStoreRegistrations } from '@/services/smartsale-api';
import { cdnCache, NO_STORE } from '@/lib/cdn-cache';

export const dynamic = 'force-dynamic';
// Branch list barely changes; the header and branch picker each request it on every page view.
const STORES_CDN_SECONDS = 60;

export async function GET(request: NextRequest) {
  try {
    const registrations = await fetchStoreRegistrations();

    if (!registrations) {
      return NextResponse.json(
        { success: false, error: 'Failed to fetch stores' },
        { status: 500, headers: NO_STORE }
      );
    }

    const stores = transformStoreRegistrations(registrations);

    return NextResponse.json({
      success: true,
      stores,
    }, { headers: cdnCache(STORES_CDN_SECONDS) });
  } catch (error) {
    console.error('Stores API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500, headers: NO_STORE }
    );
  }
}
