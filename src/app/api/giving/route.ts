import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jsonError, parseBody, parsePagination, requireAdmin } from '@/lib/api';
import { givingInputSchema } from '@/lib/validation';
import { sanitizeText } from '@/lib/sanitize';
import { limitPublicWrite } from '@/lib/rate-limit';
import { isMpesaConfigured, mpesaNotConfiguredError, normalizeKenyanPhone, stkPush } from '@/lib/mpesa';

/**
 * POST /api/giving — public: initiate an M-Pesa STK push for a contribution.
 * GET  /api/giving — admin: contribution list.
 */
export async function POST(request: Request) {
  const limit = limitPublicWrite(request, 'giving', 5, 60_000);
  if (!limit.ok) {
    return jsonError('Too many requests. Please try again in a minute.', 429, {
      retryAfterSeconds: limit.retryAfterSeconds,
    });
  }

  if (!isMpesaConfigured()) {
    const { error, status } = mpesaNotConfiguredError();
    return jsonError(error, status);
  }

  const parsed = await parseBody(request, givingInputSchema);
  if (!parsed.ok) return parsed.response;

  const phone = normalizeKenyanPhone(parsed.data.phone);
  if (!phone) return jsonError('Enter a valid Kenyan M-Pesa phone number.', 400);

  const name = sanitizeText(parsed.data.name ?? '') || 'Anonymous';
  const amount = parsed.data.amount;
  const givingType = sanitizeText(parsed.data.givingType ?? '') || 'Offering';

  try {
    const push = await stkPush({
      phone,
      amount,
      accountReference: 'NDC GIVING',
      description: givingType.slice(0, 20),
    });

    if (!push.ok || !push.checkoutRequestId) {
      return jsonError(
        push.errorMessage ??
          'M-Pesa could not send the STK push. Please verify your number and try again.',
        502,
      );
    }

    // Idempotency: checkoutRequestId is unique, so a replayed push cannot
    // create a second contribution record for the same Daraja transaction.
    const giving = await prisma.giving.upsert({
      where: { checkoutRequestId: push.checkoutRequestId },
      create: {
        name,
        phone,
        amount,
        givingType,
        status: 'PENDING',
        checkoutRequestId: push.checkoutRequestId,
      },
      update: {},
    });

    return NextResponse.json(
      {
        ok: true,
        givingId: giving.id,
        customerMessage: push.customerMessage ?? 'STK push sent. Enter your M-Pesa PIN.',
      },
      { status: 201 },
    );
  } catch (err) {
    console.error('M-Pesa STK push failed:', err);
    return jsonError('M-Pesa is unreachable right now. Please try again shortly.', 502);
  }
}

export async function GET(request: Request) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const { skip, take, page, pageSize } = parsePagination(request, 50, 500);
  const [rows, total, completedTotal] = await Promise.all([
    prisma.giving.findMany({ orderBy: { createdAt: 'desc' }, skip, take }),
    prisma.giving.count(),
    prisma.giving.aggregate({ where: { status: 'COMPLETED' }, _sum: { amount: true } }),
  ]);

  return NextResponse.json({
    items: rows,
    total,
    completedTotal: completedTotal._sum.amount ?? 0,
    page,
    pageSize,
  });
}
