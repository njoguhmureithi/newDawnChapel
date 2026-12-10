import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

type CallbackItem = { Name: string; Value?: string | number };
type StkCallback = {
  ResultCode: number;
  CallbackMetadata?: { Item?: CallbackItem[] };
};

export async function POST(req: NextRequest) {
  const body = await req.json();
  const callback: StkCallback | undefined = body?.Body?.stkCallback;
  if (callback && callback.ResultCode === 0) {
    const items = callback.CallbackMetadata?.Item ?? [];
    const phoneItem = items.find((i) => i.Name === 'PhoneNumber');
    const phone = phoneItem?.Value;
    if (phone) {
      const purchase = await prisma.bookPurchase.findFirst({
        where: { phone: String(phone), status: 'pending' },
        orderBy: { createdAt: 'desc' },
      });
      if (purchase) {
        await prisma.bookPurchase.update({
          where: { id: purchase.id },
          data: { status: 'approved' },
        });
      }
    }
  }
  return Response.json({ status: 'ok' });
}
