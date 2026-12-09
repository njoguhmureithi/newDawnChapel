import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseCallback, type StkCallbackBody } from '@/lib/mpesa';

/**
 * POST /api/mpesa/callback — Daraja STK push result callback.
 *
 * Daraja requires an immediate acknowledgement, so this handler always
 * answers { ResultCode: 0 } and does the bookkeeping inline (fast DB updates
 * only). Processing is idempotent: a completed transaction is never updated
 * twice, and replays of the same callback are harmless.
 */
export async function POST(request: Request) {
  let body: StkCallbackBody;
  try {
    body = (await request.json()) as StkCallbackBody;
  } catch {
    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }

  const callback = parseCallback(body);
  if (!callback.checkoutRequestId) {
    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }

  const completed = callback.resultCode === 0;

  try {
    // Find the matching transaction in either table. Idempotency: the
    // checkoutRequestId is unique and we only ever transition PENDING →
    // terminal state, so duplicate callbacks cannot double-count.
    const [giving, purchase] = await Promise.all([
      prisma.giving.findUnique({ where: { checkoutRequestId: callback.checkoutRequestId } }),
      prisma.bookPurchase.findUnique({
        where: { checkoutRequestId: callback.checkoutRequestId },
      }),
    ]);

    if (giving && giving.status === 'PENDING') {
      await prisma.giving.update({
        where: { id: giving.id },
        data: {
          status: completed ? 'COMPLETED' : 'FAILED',
          mpesaReceipt: callback.receipt,
        },
      });
    }

    if (purchase && purchase.status === 'PENDING') {
      await prisma.bookPurchase.update({
        where: { id: purchase.id },
        data: {
          status: completed ? 'COMPLETED' : 'FAILED',
          mpesaReceipt: callback.receipt,
        },
      });
    }
  } catch (err) {
    console.error('M-Pesa callback processing failed:', err);
  }

  // Always acknowledge to Daraja.
  return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
}
