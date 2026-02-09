import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { sendPaymentEmail } from "@/lib/email";
import { generatePaymentLink } from "@/lib/payment";
import { getFlightOptions, selectBestOption } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const requestSchema = z.object({
  origin: z.string().trim().min(3),
  destination: z.string().trim().min(3),
  departureDate: z.string().trim().min(4),
  returnDate: z.string().trim().min(4).optional(),
  passengers: z.coerce.number().int().min(1).max(9),
  cabinClass: z.enum(["economy", "premium_economy", "business", "first"]).default("economy"),
  customerEmail: z.string().email().optional(),
  customerName: z.string().trim().min(1).optional(),
  currency: z.string().trim().length(3).transform((code) => code.toUpperCase()).default("USD"),
});

export async function POST(request: NextRequest) {
  let payload: z.infer<typeof requestSchema>;

  try {
    const json = await request.json();
    payload = requestSchema.parse(json);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "validation_error",
          details: error.flatten(),
        },
        { status: 422 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "invalid_json",
      },
      { status: 400 },
    );
  }

  const options = getFlightOptions({
    origin: payload.origin,
    destination: payload.destination,
    departureDate: payload.departureDate,
    returnDate: payload.returnDate,
    passengers: payload.passengers,
    cabinClass: payload.cabinClass,
  });

  const bestOption = selectBestOption(options);

  const paymentLink = generatePaymentLink(bestOption.fare, payload.currency);

  const itinerarySummary = `${payload.origin.toUpperCase()} → ${payload.destination.toUpperCase()} on ${payload.departureDate} for ${payload.passengers} passenger${
    payload.passengers > 1 ? "s" : ""
  } (${payload.cabinClass.replace("_", " ")} class)`;

  const emailResult = await sendPaymentEmail({
    customerEmail: payload.customerEmail ?? "",
    customerName: payload.customerName,
    paymentLink: paymentLink.url,
    itinerarySummary,
    amount: paymentLink.amount,
    currency: paymentLink.currency,
  });

  return NextResponse.json({
    success: true,
    criteria: payload,
    bestOption,
    options,
    payment: paymentLink,
    email: emailResult,
    agentHints: {
      voiceSummary: `The lowest fare is ${paymentLink.currency} ${bestOption.fare} with ${bestOption.airline}.`,
      followUpPrompt: "Would you like me to email you the payment link so you can secure this fare?",
    },
  });
}
