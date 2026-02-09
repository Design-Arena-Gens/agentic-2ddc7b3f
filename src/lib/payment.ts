import crypto from "node:crypto";

export interface PaymentLinkDetails {
  bookingId: string;
  url: string;
  currency: string;
  amount: number;
  expiresAt: string;
}

export function generatePaymentLink(amount: number, currency = "USD"): PaymentLinkDetails {
  const bookingId = crypto.randomUUID();
  const normalizedAmount = Math.round(amount * 100) / 100;
  const baseUrl = process.env.PAYMENT_LINK_BASE_URL || "https://payments.example.com/checkout";

  const url = `${baseUrl}?bookingId=${bookingId}&amount=${normalizedAmount}&currency=${currency}`;
  const expiresAt = new Date(Date.now() + 24 * 3600 * 1000).toISOString();

  return {
    bookingId,
    url,
    currency,
    amount: normalizedAmount,
    expiresAt,
  };
}
