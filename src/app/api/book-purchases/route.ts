import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { jsonError, parseBody, parsePagination, requireAdmin } from '@/lib/api';
import { bookPurchaseInputSchema } from '@/lib/validation';
import { sanitizeText } from '@/lib/sanitize';
import { limitPublicWrite } from '@/lib/rate-limit';
import {
  isMpesaConfigured,
  mpesaNotConfiguredError,
  normalizeKenyanPhone,
  stkPush,
} from '@/lib/mpesa';

/**
 * POST /api/book-purchases — public checkout.
 *   paymentMethod=mpesa → initiates a real STK push and stores a PENDING row.
 *   paymentMethod=cash  → stores a PENDING row for admin approval.
 * GET  /api/book-purchases — admin list.
 */
export async function POST(request: Request) {
  const limit = limitPublicWrite(request, 'book-purchase', 5, 60_000);
  if (!limit.ok) {
    return jsonError('Too many requests. Please try again in a minute.', 429, {
      retryAfterSeconds: limit.retryAfterSeconds,
    });
  }

  const parsed = await parseBody(request, bookPurchaseInputSchema);
  if (!parsed.ok) return parsed.response;
  const data = parsed.data;

  const book = await prisma.book.findUnique({ where: { id: data.bookId } });
  if (!book || !book.published) return jsonError('Book not found', 404);

  const priceMatch = /(\d[\d,]*)/.exec(book.price ?? '');
  const amount = priceMatch
    ? Number(priceMatch[1].replace(/,/g, ''))
    : 0;
  if (!amount || amount <= 0) {
    return jsonError('This book is not available for online purchase.', 400);
  }

  const buyerName = sanitizeText(data.buyerName ?? '') || 'Anonymous';
  const email = data.email.toLowerCase();

  if (data.paymentMethod === 'cash') {
    const purchase = await prisma.bookPurchase.create({
      data: {
        bookId: book.id,
        bookTitle: book.title,
        buyerName,
        email,
        phone: data.phone ?? null,
        amount,
        paymentMethod: 'CASH',
        status: 'PENDING',
      },
    });
    return NextResponse.json(
      {
        ok: true,
        purchaseId: purchase.id,
        status: purchase.status,
        message:
          'Cash request received. Pay at the church office; the download link will be emailed after verification.',
      },
      { status: 201 },
    );
  }

  // M-Pesa flow — a real STK push to the buyer's phone.
  if (!isMpesaConfigured()) {
    const { error, status } = mpesaNotConfiguredError();
    return jsonError(error, status);
  }

  const phone = normalizeKenyanPhone(data.phone ?? '');
  if (!phone) return jsonError('Enter a valid Kenyan M-Pesa phone number.', 400);

  try {
    const push = await stkPush({
      phone,
      amount,
      accountReference: book.title.slice(0, 12),
      description: 'Book purchase',
    });

    if (!push.ok || !push.checkoutRequestId) {
      return jsonError(
        push.errorMessage ??
          'M-Pesa could not send the STK push. Please verify your number and try again.',
        502,
      );
    }

    // Idempotent on Daraja's CheckoutRequestID.
    const purchase = await prisma.bookPurchase.upsert({
      where: { checkoutRequestId: push.checkoutRequestId },
      create: {
        bookId: book.id,
        bookTitle: book.title,
        buyerName,
        email,
        phone,
        amount,
        paymentMethod: 'MPESA',
        status: 'PENDING',
        checkoutRequestId: push.checkoutRequestId,
      },
      update: {},
    });

    return NextResponse.json(
      {
        ok: true,
        purchaseId: purchase.id,
        status: purchase.status,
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
  const [rows, total] = await Promise.all([
    prisma.bookPurchase.findMany({ orderBy: { createdAt: 'desc' }, skip, take }),
    prisma.bookPurchase.count(),
  ]);

  return NextResponse.json({
    items: rows.map((r) => ({
      ...r,
      paymentMethod: r.paymentMethod.toLowerCase(),
      status: r.status.toLowerCase(),
    })),
    total,
    page,
    pageSize,
  });
}
