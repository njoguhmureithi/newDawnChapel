import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jsonError, parseBody, requireAdmin } from '@/lib/api';
import { z } from 'zod';
import { isMpesaConfigured, stkQuery } from '@/lib/mpesa';
import { sendBookDownloadLink, isMailConfigured } from '@/lib/mail';

/**
 * GET    /api/book-purchases/{id} — poll status. Public callers receive only
 *        the transaction status (no buyer PII); admins get the full record.
 *        A still-pending M-Pesa purchase triggers a Daraja status query.
 * PATCH  /api/book-purchases/{id} — admin: approve a purchase and email the
 *        download link (cash purchases, or failed email retries).
 */
export async function GET(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const purchase = await prisma.bookPurchase.findUnique({ where: { id } });
  if (!purchase) return jsonError('Purchase not found', 404);

  const session = await requireAdmin();

  if (purchase.status === 'PENDING' && purchase.paymentMethod === 'MPESA') {
    if (purchase.checkoutRequestId && isMpesaConfigured()) {
      try {
        const result = await stkQuery(purchase.checkoutRequestId);
        if (result.ok && result.resultCode !== undefined) {
          const completed = result.resultCode === '0';
          const updated = await prisma.bookPurchase.update({
            where: { id },
            data: { status: completed ? 'COMPLETED' : 'FAILED' },
          });
          return NextResponse.json(shape(updated, Boolean(session)));
        }
      } catch (err) {
        console.error('M-Pesa query failed:', err);
      }
    }
  }

  return NextResponse.json(shape(purchase, Boolean(session)));
}

const patchSchema = z.object({ approve: z.boolean() });

export async function PATCH(request: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin();
  if (!session) return jsonError('Unauthorized', 401);

  const { id } = await ctx.params;
  const parsed = await parseBody(request, patchSchema);
  if (!parsed.ok) return parsed.response;
  if (!parsed.data.approve) {
    return jsonError('Only approve=true is supported', 400);
  }

  const purchase = await prisma.bookPurchase.findUnique({
    where: { id },
    include: { book: true },
  });
  if (!purchase) return jsonError('Purchase not found', 404);

  if (purchase.status === 'FAILED') {
    return jsonError('This purchase failed and cannot be approved.', 409);
  }

  const downloadUrl = purchase.book?.buyUrl ?? null;
  if (!downloadUrl) {
    return jsonError(
      'This book has no buy URL attached. Add one in Books before approving.',
      409,
    );
  }

  if (!isMailConfigured()) {
    return jsonError(
      'Email is not configured (SMTP_* variables). Configure it and try again.',
      503,
    );
  }

  try {
    await sendBookDownloadLink({
      to: purchase.email,
      buyerName: purchase.buyerName,
      bookTitle: purchase.bookTitle,
      downloadUrl,
      buyUrl: null,
    });
  } catch (err) {
    console.error('Download-link email failed:', err);
    return jsonError('Could not send the email. Please try again.', 502);
  }

  const updated = await prisma.bookPurchase.update({
    where: { id },
    data: {
      // M-Pesa purchases are already COMPLETED via the callback; cash ones
      // are now verified by the admin.
      status: purchase.status === 'PENDING' ? 'COMPLETED' : purchase.status,
      downloadSentAt: new Date(),
    },
  });

  return NextResponse.json(shape(updated, true));
}

function shape(purchase: Record<string, unknown>, isAdmin: boolean) {
  if (!isAdmin) {
    return {
      id: purchase.id,
      status: String(purchase.status).toLowerCase(),
      bookTitle: purchase.bookTitle,
    };
  }
  return {
    ...purchase,
    paymentMethod: String(purchase.paymentMethod).toLowerCase(),
    status: String(purchase.status).toLowerCase(),
  };
}
