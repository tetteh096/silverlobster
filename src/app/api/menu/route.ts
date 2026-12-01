import { NextRequest, NextResponse } from 'next/server';
import { fetchBranchMenuWithConfig, fetchStoreRegistrations, transformStoreRegistrations } from '@/services/smartsale-api';
import { cdnCache, NO_STORE } from '@/lib/cdn-cache';

export const dynamic = 'force-dynamic';

// Menu pages poll every 30s and the home page loads the menu from several sections at once.
// Caching at the CDN for 15s means all of that traffic costs at most ~4 function runs per
// minute per branch. With a 15s stale window, a sold-out item stays visible for at most ~30s.
const MENU_CDN_SECONDS = 15;
const MENU_STALE_SECONDS = 15;

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const storeID = searchParams.get('storeID');
    const raw = searchParams.get('raw') === 'true'; // Add ?raw=true to get unfiltered data
    // Checkout passes ?fresh=1 to re-check stock and opening status right before payment
    const fresh = searchParams.get('fresh') === '1';

    if (!storeID) {
      return NextResponse.json(
        { success: false, error: 'storeID parameter is required' },
        { status: 400, headers: NO_STORE }
      );
    }

    // Get store info
    const registrations = await fetchStoreRegistrations({ fresh });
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

      const rawProducts = await fetchAllInventory(storeID, binList);

      return NextResponse.json({
        success: true,
        storeID,
        raw: true,
        totalProducts: rawProducts.length,
        products: rawProducts.slice(0, 100), // Limit to first 100 for readability
        binList: binList,
        storeInfo,
        note: 'This is raw unfiltered data from Firebase. Use ?raw=false or omit raw parameter for filtered menu.'
      }, { headers: NO_STORE });
    }

    // Fetch menu for the store (filtered + operational config)
    const { menu, orderingOpen, orderingStatusReason, deliveryConfig, failed } =
      await fetchBranchMenuWithConfig(storeID, { fresh });

    if (storeInfo) {
      storeInfo = {
        ...storeInfo,
        orderingOpen,
        orderingStatusReason,
        deliveryConfig,
      };
    }

    return NextResponse.json({
      success: true,
      storeID,
      menu,
      orderingOpen,
      orderingStatusReason,
      deliveryConfig,
      storeInfo,
    }, {
      // Don't let the CDN hold on to a failed or partial Firebase read
      headers: fresh || failed || !storeInfo
        ? NO_STORE
        : cdnCache(MENU_CDN_SECONDS, MENU_STALE_SECONDS),
    });
  } catch (error) {
    console.error('Menu API error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch menu', details: error instanceof Error ? error.message : String(error) },
      { status: 500, headers: NO_STORE }
    );
  }
}
