import { NextRequest, NextResponse } from 'next/server';
import { fetchBranchMenuWithConfig } from '@/services/smartsale-api';
import { cdnCache, NO_STORE } from '@/lib/cdn-cache';

export const dynamic = 'force-dynamic';
const PROMOS_CDN_SECONDS = 30;
const PROMOS_STALE_SECONDS = 30;

/**
 * GET /api/promos?storeID=xxx
 * Returns promo items whose name/description explicitly indicate a promo campaign.
 * If none found, returns { hasPromos: false, items: [] }
 */
export async function GET(request: NextRequest) {
  try {
    const storeID = request.nextUrl.searchParams.get('storeID');
    if (!storeID) {
      return NextResponse.json({ success: false, error: 'storeID required' }, { status: 400 });
    }

    const result = await fetchBranchMenuWithConfig(storeID);
    const menuItems = result?.menu ?? [];
    if (menuItems.length === 0) {
      return NextResponse.json(
        { success: true, hasPromos: false, items: [] },
        { headers: result?.failed ? NO_STORE : cdnCache(PROMOS_CDN_SECONDS, PROMOS_STALE_SECONDS) }
      );
    }

    const PROMO_KEYWORDS = ['promo', 'special', 'deal', 'offer', 'discount', 'combo', 'sunday'];

    const promoItems = menuItems
      .filter((item: any) => {
        const nameLower = String(item.name || '').toLowerCase();
        const descLower = String(item.description || '').toLowerCase();
        const categoryLower = String(item.originalCategory || item.category || '').toLowerCase();
        const typeUpper = String(item.type || '').toUpperCase();
        const price = Number(item.price || 0);
        const wholesale = Number(item.otherPrices?.wholesale || 0);
        const hasDiscount = wholesale > price && price > 0;

        if (!item.id || !item.image || price <= 0) return false;
        if (typeUpper === 'RAW MATERIAL' || typeUpper === 'SERVICE') return false;
        if (nameLower.startsWith('extra ') || categoryLower === 'extras') return false;

        const hasKeyword = PROMO_KEYWORDS.some((kw) =>
          nameLower.includes(kw) || descLower.includes(kw) || categoryLower.includes(kw)
        );

        return hasKeyword || hasDiscount;
      })
      .slice(0, 6);

    return NextResponse.json({
      success: true,
      hasPromos: promoItems.length > 0,
      items: promoItems.map((item: any) => {
        const price = Number(item.price || 0);
        const originalPrice = Number(item.otherPrices?.wholesale || 0);
        const hasDiscount = originalPrice > price && price > 0;
        const discountPercent = hasDiscount
          ? Math.round(((originalPrice - price) / originalPrice) * 100)
          : 0;

        return {
        id: item.id,
        name: item.name,
        price,
        originalPrice: hasDiscount ? originalPrice : null,
        discountPercent: hasDiscount ? discountPercent : null,
        image: item.image || null,
        description: item.description || '',
        originalCategory: item.originalCategory || item.category,
        };
      }),
    }, { headers: result.failed ? NO_STORE : cdnCache(PROMOS_CDN_SECONDS, PROMOS_STALE_SECONDS) });
  } catch (err) {
    console.error('promos API error:', err);
    return NextResponse.json({ success: false, hasPromos: false, items: [] }, { headers: NO_STORE });
  }
}
