# AeroFare Voice Agent Studio

Generate airline fare comparisons, payment links, and deployment-ready JSON blueprints for a flight-booking voice AI agent. Built with Next.js so it can be deployed directly to Vercel.

## Features

- Interactive UI to collect itinerary details and preview results.
- Mock fare engine that compares multiple virtual airlines and surfaces the best rate.
- Secure payment link generator with configurable checkout base URL.
- Email webhook integration that sends or queues a payment email for the traveler.
- `/api/agent` endpoint that returns a complete JSON description of the voice AI agent.
- Downloadable agent blueprint for use in downstream tooling.

## Requirements

- Node.js 18+ and npm
- Optional: `BOOKING_MAIL_WEBHOOK` environment variable that points to an email/webhook service able to deliver payment emails.
- Optional: `PAYMENT_LINK_BASE_URL` environment variable to override the default mock payment URL.

## Local Development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to use the UI. Submit an itinerary to receive:

1. The best fare across the mock partner airlines.
2. A generated payment link (with a 24-hour expiry window).
3. Email delivery status from the webhook integration (queued if no webhook is configured).
4. Agent prompts suitable for a voice-first experience.

## API Overview

- `GET /api/agent` — returns the JSON configuration for the AeroFare voice agent, including intents, dialogue prompts, compliance metadata, and integration endpoints.
- `POST /api/quote` — accepts itinerary details and returns fare comparisons, the selected best option, a payment link, and email delivery status.

`POST /api/quote` expects a JSON payload:

```json
{
  "origin": "JFK",
  "destination": "LAX",
  "departureDate": "2025-04-04",
  "returnDate": "2025-04-12",
  "passengers": 2,
  "cabinClass": "economy",
  "customerName": "Jamie Rivera",
  "customerEmail": "jamie@example.com",
  "currency": "USD"
}
```

## Email & Payment Configuration

- Set `BOOKING_MAIL_WEBHOOK` to a POST endpoint that can translate the provided payload into an email (e.g., an automation platform, SendGrid function, or custom webhook).
- Set `PAYMENT_LINK_BASE_URL` to your payment provider’s checkout page root. The app appends `bookingId`, `amount`, and `currency` query parameters.

If `BOOKING_MAIL_WEBHOOK` is not set, the app logs the email payload and reports a `queued` status to the UI.

## Production Build

```bash
npm run build
npm start
```

## Deploying to Vercel

The project is Vercel-ready. From this directory:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-2ddc7b3f
```

The provided production domain is `https://agentic-2ddc7b3f.vercel.app`. After deploying, verify the deployment:

```bash
curl https://agentic-2ddc7b3f.vercel.app
```

## License

MIT © 2025 Flight Concierge Team
