import { NextResponse } from "next/server";

export const dynamic = "force-static";

export async function GET() {
  const agentConfig = {
    name: "AeroFare Voice Agent",
    version: "1.0.0",
    language: "en-US",
    description:
      "Conversational voice assistant that compares airline fares in real time, recommends the best option, and emails a secure payment link to the traveler.",
    modalities: {
      input: ["speech", "dtmf"],
      output: ["speech", "email"],
    },
    intents: [
      {
        name: "collect_itinerary",
        goal: "Gather travel details including origin, destination, travel dates, passenger count, and preferred cabin class.",
        sampleUtterances: [
          "I need a flight from Boston to San Francisco next Monday.",
          "Book 2 tickets from JFK to LAX leaving May 5th and coming back May 12th.",
        ],
      },
      {
        name: "compare_fares",
        goal: "Query partner airline fares, explain the options, and highlight the best value choice.",
        sampleUtterances: [
          "Which airline is cheapest?",
          "Do any flights include luggage for free?",
        ],
      },
      {
        name: "confirm_and_invoice",
        goal: "Confirm the passenger details, generate a payment link, and email it directly to the traveler.",
        sampleUtterances: [
          "Send me the payment link.",
          "Yes, proceed with the cheapest nonstop flight.",
        ],
      },
    ],
    dialogue: {
      openingPrompt:
        "Hi, this is AeroFare, your flight assistant. Where are you flying from and to, and when would you like to travel?",
      confirmationTemplate:
        "Great choice! The best fare I found is with {{airline}} at {{currency}} {{fare}}. Shall I email you a secure payment link?",
      escalation:
        "I'm having trouble completing this booking. Let me connect you with a human travel specialist for further assistance.",
    },
    integrations: {
      pricingAPI: "/api/quote",
      paymentWebhook: process.env.BOOKING_MAIL_WEBHOOK ?? null,
    },
    compliance: {
      pii: ["full_name", "email", "payment_link"],
      consentPrompt:
        "To complete your booking I will send a secure payment link to your email. Do I have your permission to proceed?",
      auditTrail: true,
    },
    metadata: {
      generatedAt: new Date().toISOString(),
      owner: "Flight Concierge Team",
    },
  };

  return NextResponse.json(agentConfig);
}
