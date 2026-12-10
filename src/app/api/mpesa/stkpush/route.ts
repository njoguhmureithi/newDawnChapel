import { NextRequest } from 'next/server';
import { mpesaStkPushSchema } from '@/lib/validations';
import { stkPush } from '@/lib/mpesa';

export async function POST(req: NextRequest) {
  const body = mpesaStkPushSchema.parse(await req.json());
  const result = await stkPush({
    phoneNumber: body.phoneNumber,
    amount: body.amount,
    accountReference: body.accountReference ?? 'Payment',
    description: body.description ?? 'M-Pesa payment',
  });
  return Response.json(result, { status: result.success ? 200 : 400 });
}
