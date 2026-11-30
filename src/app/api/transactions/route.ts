import { NextRequest, NextResponse } from 'next/server';
import { listAllTransactions, listHangingTransactions, deleteTransactionById } from '@/lib/orders-db';

export const dynamic = 'force-dynamic';

/**
 * GET /api/transactions
 * Query: ?hanging=true for paid-but-not-posted only; ?from=YYYY-MM-DD&to=YYYY-MM-DD; ?limit=N (default 1000).
 */
export async function GET(request: NextRequest) {
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        { success: false, error: 'MongoDB not configured' },
        { status: 503 }
      );
    }
    const { searchParams } = new URL(request.url);
    const hangingOnly = searchParams.get('hanging') === 'true';
    const limit = Number(searchParams.get('limit')) || undefined;
    const from = searchParams.get('from') || undefined;
    const to = searchParams.get('to') || undefined;
    const transactions = hangingOnly
      ? await listHangingTransactions({ limit: limit ?? 500 })
      : await listAllTransactions({ limit, from, to });
    return NextResponse.json({ success: true, transactions });
  } catch (err) {
    console.error('GET /api/transactions error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/transactions?id=<transaction _id>
 */
export async function DELETE(request: NextRequest) {
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        { success: false, error: 'MongoDB not configured' },
        { status: 503 }
      );
    }
    const id = request.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Missing id' },
        { status: 400 }
      );
    }
    const deleted = await deleteTransactionById(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Transaction not found or already deleted' },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/transactions error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to delete transaction' },
      { status: 500 }
    );
  }
}
