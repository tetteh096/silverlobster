import { NextRequest, NextResponse } from 'next/server';
import { requireSession } from '@/lib/require-session';
import {
  listHangingTransactions,
  listTransactionsPage,
  deleteTransactionById,
  type TxStatusFilter,
  type TxOrderTypeFilter,
} from '@/lib/orders-db';

export const dynamic = 'force-dynamic';

const STATUSES: TxStatusFilter[] = ['all', 'posted', 'paid_not_posted', 'pending_payment', 'failed'];
const ORDER_TYPES: TxOrderTypeFilter[] = ['all', 'delivery', 'pickup', 'dine-in'];

/**
 * GET /api/transactions
 * Paginated + filtered in MongoDB:
 *   ?page=1&pageSize=10&status=all|posted|paid_not_posted|pending_payment|failed
 *   &type=all|delivery|pickup|dine-in&q=<search>&from=YYYY-MM-DD&to=YYYY-MM-DD
 * Returns { transactions, total, page, pageSize, counts }.
 * ?hanging=true returns only paid-but-not-posted transactions (max 500).
 */
export async function GET(request: NextRequest) {
  const unauthorized = await requireSession();
  if (unauthorized) return unauthorized;
  try {
    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        { success: false, error: 'MongoDB not configured' },
        { status: 503 }
      );
    }
    const sp = new URL(request.url).searchParams;
    if (sp.get('hanging') === 'true') {
      const transactions = await listHangingTransactions({ limit: 500 });
      return NextResponse.json({ success: true, transactions });
    }
    const statusParam = sp.get('status') as TxStatusFilter | null;
    const typeParam = sp.get('type') as TxOrderTypeFilter | null;
    const page = Number(sp.get('page')) || 1;
    const pageSize = Number(sp.get('pageSize')) || 10;
    const result = await listTransactionsPage({
      page,
      pageSize,
      status: statusParam && STATUSES.includes(statusParam) ? statusParam : 'all',
      orderType: typeParam && ORDER_TYPES.includes(typeParam) ? typeParam : 'all',
      q: sp.get('q') || undefined,
      from: sp.get('from') || undefined,
      to: sp.get('to') || undefined,
    });
    return NextResponse.json({ success: true, page, pageSize, ...result });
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
  const unauthorized = await requireSession();
  if (unauthorized) return unauthorized;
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
