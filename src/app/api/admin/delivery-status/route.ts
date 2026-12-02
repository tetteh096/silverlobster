import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { checkDeliveryStatus, listBranchesForDeliveryCheck } from '@/lib/delivery-status';
import { NO_STORE } from '@/lib/cdn-cache';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/delivery-status            – list every branch (hidden ones included)
 * GET /api/admin/delivery-status?storeID=x  – live delivery check for one branch
 * Requires sign-in. Always reads SmartSale fresh.
 */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401, headers: NO_STORE });
  }

  const storeID = request.nextUrl.searchParams.get('storeID')?.trim();

  try {
    if (!storeID) {
      const branches = await listBranchesForDeliveryCheck();
      if (!branches) {
        return NextResponse.json({ error: 'Could not reach SmartSale' }, { status: 502, headers: NO_STORE });
      }
      return NextResponse.json({ success: true, branches }, { headers: NO_STORE });
    }

    const report = await checkDeliveryStatus(storeID);
    if (!report) {
      return NextResponse.json({ error: `Branch ${storeID} not found in SmartSale` }, { status: 404, headers: NO_STORE });
    }
    return NextResponse.json({ success: true, report }, { headers: NO_STORE });
  } catch (e) {
    console.error('Delivery status error:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Failed to check delivery status' },
      { status: 500, headers: NO_STORE }
    );
  }
}
