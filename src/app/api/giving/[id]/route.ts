import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jsonError, requireAdmin } from '@/lib/api';
import { isMpesaConfigured, stkQuery } from '@/lib/mpesa';

/**
 * GET /api/giving/{id} — poll an STK push outcome.
 *
 * Public callers get only the transaction status (no PII); admins get the
 * full record. If Daraja's callback has not landed yet, we opportunistically
 * query Daraja once and reconcile the stored status.
 */
export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const giving = await prisma.giving.findUnique({ where: { id } });
  if (!giving) return jsonError('Contribution not found', 404);

  const session = await requireAdmin();

  // Still pending? Query Daraja to reconcile (handles a lost callback).
  if (giving.status === 'PENDING' && giving.checkoutRequestId && isMpesaConfigured()) {
    try {
      const result = await stkQuery(giving.checkoutRequestId);
      if (result.ok && result.resultCode !== undefined) {
        const completed = result.resultCode === '0';
        const updated = await prisma.giving.update({
          where: { id },
          data: { status: completed ? 'COMPLETED' : 'FAILED' },
        });
        return NextResponse.json(publicShape(updated, session));
      }
    } catch (err) {
      console.error('M-Pesa query failed:', err);
    }
  }

  return NextResponse.json(publicShape(giving, session));
}

function publicShape(giving: Record<string, unknown>, session: unknown) {
  if (!session) {
    return {
      id: giving.id,
      status: giving.status,
      amount: giving.amount,
      givingType: giving.givingType,
    };
  }
  return giving;
}
