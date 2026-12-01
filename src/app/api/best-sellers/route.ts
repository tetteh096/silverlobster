import { NextRequest, NextResponse } from 'next/server';
import { getDb, TRANSACTIONS_COLLECTION } from '@/lib/mongodb';
import { cdnCache, NO_STORE } from '@/lib/cdn-cache';

export const dynamic = 'force-dynamic';

// Rankings move slowly, and this aggregation scans every paid order, so it gets more
// expensive as the business grows. Recompute at most every 10 minutes per URL.
const BEST_SELLERS_CDN_SECONDS = 600;

/**
 * GET /api/best-sellers?storeID=xxx&limit=10
 * Aggregates MongoDB order history to find the most-ordered items by exact cart item id.
 * Optionally scoped to a specific storeID.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const storeID = searchParams.get('storeID') || null;
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50);

    const db = await getDb();
    const col = db.collection(TRANSACTIONS_COLLECTION);

    const matchStage: Record<string, unknown> = {
      // Include both paid orders AND pending ones that have cart items
      // (pending_payment means user saw the cart but may not have paid yet — exclude those)
      status: { $in: ['paid'] },
      'cartItems.0': { $exists: true },
    };
    // storeID filter is optional — if omitted, aggregate across all branches
    // This gives better results since all Silver Lobster branches share the same menu
    if (storeID) {
      matchStage.storeID = storeID;
    }

    const pipeline = [
      { $match: matchStage },
      { $unwind: '$cartItems' },
      {
        $group: {
          _id: { $toString: '$cartItems.id' },
          title: { $last: '$cartItems.title' },
          totalOrdered: { $sum: '$cartItems.quantity' },
          orderCount: { $sum: 1 },
          lastPrice: { $last: '$cartItems.price' },
        },
      },
      { $sort: { totalOrdered: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 0,
          itemId: '$_id',
          title: '$title',
          totalOrdered: 1,
          orderCount: 1,
          lastPrice: 1,
        },
      },
    ];

    const results = await col.aggregate(pipeline).toArray();

    return NextResponse.json(
      { success: true, bestSellers: results },
      { headers: cdnCache(BEST_SELLERS_CDN_SECONDS, 3600) }
    );
  } catch (err) {
    console.error('best-sellers API error:', err);
    return NextResponse.json({ success: false, error: 'Failed to fetch best sellers' }, { status: 500, headers: NO_STORE });
  }
}
