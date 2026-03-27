import { NextRequest, NextResponse } from 'next/server';
import { fetchBranchMenuWithConfig, fetchStoreRegistrations, transformStoreRegistrations } from '@/services/smartsale-api';

export const dynamic = 'force-dynamic';
export const revalidate = 300; // Revalidate every 5 minutes

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const storeID = searchParams.get('storeID');
    const raw = searchParams.get('raw') === 'true'; // Add ?raw=true to get unfiltered data

    if (!storeID) {
      return NextResponse.json(
        { success: false, error: 'storeID parameter is required' },
        { status: 400 }
      );
    }

    // Get store info
    const registrations = await fetchStoreRegistrations();
    let storeInfo = null;
    
    if (registrations && registrations[storeID]) {
      const stores = transformStoreRegistrations(registrations);
      storeInfo = stores.find(s => s.id === storeID);
    }

    // If raw=true, return unfiltered data
    if (raw) {
      const { fetchAllInventory } = await import('@/services/smartsale-api');
      const storeData = registrations?.[storeID];
      const binCount = parseInt(storeData?.inventory?.binCount || '0');
      let binList = storeData?.inventory?.binList || 
        Array.from({ length: binCount }, (_, i) => `bin${i}`);
      
      // Ensure bin IDs are prefixed with "bin" if they're just numbers
      binList = binList.map(binID => {
        if (/^\d+$/.test(binID)) {
          return `bin${binID}`;
        }
        return binID;
      });
      
      console.log(`🔍 Raw mode - Fetching from bins:`, binList);
      console.log(`📊 Store data:`, {
        binCount,
        binList: storeData?.inventory?.binList,
        processedBinList: binList
      });
      
      const rawProducts = await fetchAllInventory(storeID, binList);
      
      console.log(`📦 Raw products fetched:`, rawProducts.length);
      
      return NextResponse.json({
        success: true,
        storeID,
        raw: true,
        totalProducts: rawProducts.length,
        products: rawProducts.slice(0, 100), // Limit to first 100 for readability
        binList: binList,
        storeInfo,
        note: 'This is raw unfiltered data from Firebase. Use ?raw=false or omit raw parameter for filtered menu.'
      });
    }

    // Fetch menu for the store (filtered + operational config)
    const { menu, orderingOpen, orderingStatusReason, deliveryConfig } = await fetchBranchMenuWithConfig(storeID);

    if (storeInfo) {
      storeInfo = {
        ...storeInfo,
        orderingOpen,
        orderingStatusReason,
        deliveryConfig,
      };
    }

    // Log response for debugging
    console.log(`📦 API Response for ${storeID}:`, {
      success: true,
      menuCount: menu.length,
      storeInfo: storeInfo?.name || 'Not found'
    });

    return NextResponse.json({
      success: true,
      storeID,
      menu,
      orderingOpen,
      orderingStatusReason,
      deliveryConfig,
      storeInfo,
    });
  } catch (error) {
    console.error('Menu API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch menu', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
