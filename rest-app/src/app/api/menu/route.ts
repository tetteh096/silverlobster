import { NextRequest, NextResponse } from 'next/server';
import { fetchBranchMenu, fetchStoreRegistrations, transformStoreRegistrations } from '@/services/smartsale-api';

export const dynamic = 'force-dynamic';
export const revalidate = 300; // Revalidate every 5 minutes

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const storeID = searchParams.get('storeID');

    if (!storeID) {
      return NextResponse.json(
        { success: false, error: 'storeID parameter is required' },
        { status: 400 }
      );
    }

    // Fetch menu for the store
    const menu = await fetchBranchMenu(storeID);

    // Get store info
    const registrations = await fetchStoreRegistrations();
    let storeInfo = null;
    
    if (registrations && registrations[storeID]) {
      const stores = transformStoreRegistrations(registrations);
      storeInfo = stores.find(s => s.id === storeID);
    }

    return NextResponse.json({
      success: true,
      storeID,
      menu,
      storeInfo,
    });
  } catch (error) {
    console.error('Menu API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch menu' },
      { status: 500 }
    );
  }
}
