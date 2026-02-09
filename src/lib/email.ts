interface PaymentEmailPayload {
  customerEmail: string;
  customerName?: string;
  paymentLink: string;
  itinerarySummary: string;
  amount: number;
  currency: string;
}

interface PaymentEmailResult {
  status: "sent" | "queued" | "skipped" | "failed";
  detail: string;
}

const webhookUrlEnv = "BOOKING_MAIL_WEBHOOK";

export async function sendPaymentEmail(payload: PaymentEmailPayload): Promise<PaymentEmailResult> {
  if (!payload.customerEmail) {
    return {
      status: "skipped",
      detail: "Customer email not provided; email not sent.",
    };
  }

  const webhookUrl = process.env[webhookUrlEnv];

  if (!webhookUrl) {
    console.info(
      "[booking-email] No webhook configured. Email composed but not dispatched.",
      JSON.stringify(payload),
    );
    return {
      status: "queued",
      detail: "Email queued locally. Set BOOKING_MAIL_WEBHOOK to dispatch via webhook.",
    };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        template: "flight-booking-payment",
        to: payload.customerEmail,
        subject: "Complete your flight booking payment",
        variables: {
          customerName: payload.customerName ?? "Traveler",
          paymentLink: payload.paymentLink,
          itinerarySummary: payload.itinerarySummary,
          amount: payload.amount,
          currency: payload.currency,
        },
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      return {
        status: "failed",
        detail: `Webhook responded with ${response.status}: ${text}`,
      };
    }

    return {
      status: "sent",
      detail: "Payment email dispatched through webhook.",
    };
  } catch (error) {
    return {
      status: "failed",
      detail: error instanceof Error ? error.message : "Unknown error while sending email.",
    };
  }
}
