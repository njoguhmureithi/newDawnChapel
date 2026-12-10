/**
 * M-Pesa STK Push integration (Safaricom Daraja API).
 * In production, set the MPESA_* env vars and this will make real API calls.
 * In development without credentials, calls will fail gracefully.
 */

const BASE_URL =
  process.env.MPESA_ENV === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';

async function getAccessToken(): Promise<string | null> {
  const { MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET } = process.env;
  if (!MPESA_CONSUMER_KEY || !MPESA_CONSUMER_SECRET) return null;

  const auth = Buffer.from(`${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`).toString('base64');
  const res = await fetch(`${BASE_URL}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` },
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.access_token;
}

export async function stkPush(params: {
  phoneNumber: string;
  amount: number;
  accountReference: string;
  description: string;
}): Promise<{ success: boolean; checkoutRequestId?: string; error?: string }> {
  const token = await getAccessToken();
  if (!token) {
    return { success: false, error: 'M-Pesa not configured. Set MPESA_* env vars.' };
  }

  const { MPESA_SHORTCODE, MPESA_PASSKEY, MPESA_CALLBACK_URL } = process.env;
  if (!MPESA_SHORTCODE || !MPESA_PASSKEY || !MPESA_CALLBACK_URL) {
    return { success: false, error: 'M-Pesa shortcode/passkey/callback not configured.' };
  }

  const timestamp = new Date()
    .toISOString()
    .replace(/[-:T]/g, '')
    .slice(0, 14);
  const password = Buffer.from(`${MPESA_SHORTCODE}${MPESA_PASSKEY}${timestamp}`).toString('base64');

  // Normalize phone to 254XXXXXXXXX
  let phone = params.phoneNumber.replace(/\s/g, '');
  if (phone.startsWith('0')) phone = '254' + phone.slice(1);
  if (phone.startsWith('+')) phone = phone.slice(1);

  const res = await fetch(`${BASE_URL}/mpesa/stkpush/v1/processrequest`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      BusinessShortCode: MPESA_SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: params.amount,
      PartyA: phone,
      PartyB: MPESA_SHORTCODE,
      PhoneNumber: phone,
      CallBackURL: MPESA_CALLBACK_URL,
      AccountReference: params.accountReference,
      TransactionDesc: params.description,
    }),
  });

  const data = await res.json();
  if (data.ResponseCode === '0') {
    return { success: true, checkoutRequestId: data.CheckoutRequestID };
  }
  return { success: false, error: data.errorMessage || data.ResponseDescription || 'STK push failed' };
}
