/**
 * M-Pesa Daraja (STK push) client for giving and book purchases.
 *
 * Credentials come from env vars; when they are missing `isMpesaConfigured()`
 * returns false and endpoints surface a clear "not configured" error instead
 * of a dead form.
 *
 * Docs: https://developer.safaricom.co.ke/APIs
 */

const environment = process.env.MPESA_ENVIRONMENT === 'production' ? 'production' : 'sandbox';
const BASE_URL =
  environment === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';

const CONSUMER_KEY = process.env.MPESA_CONSUMER_KEY ?? '';
const CONSUMER_SECRET = process.env.MPESA_CONSUMER_SECRET ?? '';
const SHORTCODE = process.env.MPESA_SHORTCODE ?? '';
const PASSKEY = process.env.MPESA_PASSKEY ?? '';
const CALLBACK_URL = process.env.MPESA_CALLBACK_URL ?? '';

export function isMpesaConfigured(): boolean {
  return Boolean(CONSUMER_KEY && CONSUMER_SECRET && SHORTCODE && PASSKEY && CALLBACK_URL);
}

export function mpesaNotConfiguredError() {
  return {
    error:
      'M-Pesa is not configured on this deployment. Set the MPESA_* environment variables.',
    status: 503 as const,
  };
}

// ---------------------------------------------------------------------------
// OAuth token (cached until shortly before expiry)
// ---------------------------------------------------------------------------

let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.value;
  }
  const auth = Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString('base64');
  const res = await fetch(`${BASE_URL}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`M-Pesa auth failed (${res.status})`);
  }
  const data = (await res.json()) as { access_token: string; expires_in: string };
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + Number(data.expires_in || '3599') * 1000,
  };
  return cachedToken.value;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Normalize any common Kenyan phone format to 2547XXXXXXXX / 2541XXXXXXXX. */
export function normalizeKenyanPhone(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  if (/^0[17]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^254[17]\d{8}$/.test(digits)) return digits;
  if (/^[17]\d{8}$/.test(digits)) return `254${digits}`;
  return null;
}

function darajaTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  );
}

// ---------------------------------------------------------------------------
// STK push
// ---------------------------------------------------------------------------

export interface StkPushResult {
  ok: boolean;
  checkoutRequestId?: string;
  merchantRequestId?: string;
  customerMessage?: string;
  errorMessage?: string;
}

export async function stkPush(options: {
  phone: string; // normalized 254...
  amount: number;
  accountReference: string; // max 12 chars
  description: string; // max ~20 chars
}): Promise<StkPushResult> {
  const timestamp = darajaTimestamp();
  const password = Buffer.from(`${SHORTCODE}${PASSKEY}${timestamp}`).toString('base64');
  const token = await getAccessToken();

  const res = await fetch(`${BASE_URL}/mpesa/stkpush/v1/processrequest`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
    body: JSON.stringify({
      BusinessShortCode: SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: options.amount,
      PartyA: options.phone,
      PartyB: SHORTCODE,
      PhoneNumber: options.phone,
      CallBackURL: CALLBACK_URL,
      AccountReference: options.accountReference.slice(0, 12),
      TransactionDesc: options.description.slice(0, 20),
    }),
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, string>;

  if (!res.ok || data.ResponseCode !== '0') {
    return {
      ok: false,
      errorMessage:
        data.errorMessage || data.ResponseDescription || `M-Pesa request failed (${res.status})`,
    };
  }

  return {
    ok: true,
    checkoutRequestId: data.CheckoutRequestID,
    merchantRequestId: data.MerchantRequestID,
    customerMessage: data.CustomerMessage,
  };
}

export interface StkQueryResult {
  ok: boolean;
  resultCode?: string;
  resultDesc?: string;
  errorMessage?: string;
}

/** Query the status of an earlier STK push (used while polling). */
export async function stkQuery(checkoutRequestId: string): Promise<StkQueryResult> {
  const timestamp = darajaTimestamp();
  const password = Buffer.from(`${SHORTCODE}${PASSKEY}${timestamp}`).toString('base64');
  const token = await getAccessToken();

  const res = await fetch(`${BASE_URL}/mpesa/stkpushquery/v1/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
    body: JSON.stringify({
      BusinessShortCode: SHORTCODE,
      Password: password,
      Timestamp: timestamp,
      CheckoutRequestID: checkoutRequestId,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, string>;
  if (!res.ok) {
    return { ok: false, errorMessage: data.errorMessage || `Query failed (${res.status})` };
  }
  return {
    ok: true,
    resultCode: data.ResultCode,
    resultDesc: data.ResultDesc,
  };
}

// ---------------------------------------------------------------------------
// Callback payload types
// ---------------------------------------------------------------------------

export interface StkCallbackItem {
  Name: string;
  Value?: number | string;
}

export interface StkCallback {
  MerchantRequestID?: string;
  CheckoutRequestID?: string;
  ResultCode?: number;
  ResultDesc?: string;
  CallbackMetadata?: { Item?: StkCallbackItem[] };
}

export interface StkCallbackBody {
  Body?: { stkCallback?: StkCallback };
}

export interface ParsedCallback {
  checkoutRequestId: string | null;
  resultCode: number | null;
  resultDesc: string | null;
  receipt: string | null;
  amount: number | null;
}

export function parseCallback(body: StkCallbackBody): ParsedCallback {
  const cb = body.Body?.stkCallback;
  let receipt: string | null = null;
  let amount: number | null = null;
  for (const item of cb?.CallbackMetadata?.Item ?? []) {
    if (item.Name === 'MpesaReceiptNumber' && typeof item.Value === 'string') {
      receipt = item.Value;
    }
    if (item.Name === 'Amount' && typeof item.Value === 'number') {
      amount = item.Value;
    }
  }
  return {
    checkoutRequestId: cb?.CheckoutRequestID ?? null,
    resultCode: typeof cb?.ResultCode === 'number' ? cb.ResultCode : null,
    resultDesc: cb?.ResultDesc ?? null,
    receipt,
    amount,
  };
}
