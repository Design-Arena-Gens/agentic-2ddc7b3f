'use client';

import { useCallback, useState } from "react";

import styles from "./page.module.css";

type CabinClass = "economy" | "premium_economy" | "business" | "first";

type FlightOption = {
  airline: string;
  fare: number;
  cabinClass: CabinClass;
  bookingCode: string;
  includedBags: number;
  fareConditions: string[];
  refundable: boolean;
  changePenalty: number;
  departure: string;
  arrival: string;
  eta: string;
  seatsRemaining: number;
  loyaltyEarnings: number;
};

type QuoteSuccess = {
  success: true;
  criteria: {
    origin: string;
    destination: string;
    departureDate: string;
    returnDate?: string;
    passengers: number;
    cabinClass: CabinClass;
    customerEmail?: string;
    customerName?: string;
    currency: string;
  };
  bestOption: FlightOption;
  options: FlightOption[];
  payment: {
    bookingId: string;
    url: string;
    currency: string;
    amount: number;
    expiresAt: string;
  };
  email: {
    status: "sent" | "queued" | "skipped" | "failed";
    detail: string;
  };
  agentHints: {
    voiceSummary: string;
    followUpPrompt: string;
  };
};

type QuoteError = {
  success: false;
  error: string;
  details?: unknown;
};

const cabinClassOptions: { value: CabinClass; label: string }[] = [
  { value: "economy", label: "Economy" },
  { value: "premium_economy", label: "Premium Economy" },
  { value: "business", label: "Business" },
  { value: "first", label: "First" },
];

const defaultFormState = {
  origin: "JFK",
  destination: "LAX",
  departureDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  returnDate: "",
  passengers: 1,
  cabinClass: "economy" as CabinClass,
  customerName: "",
  customerEmail: "",
  currency: "USD",
};

export default function Home() {
  const [form, setForm] = useState(defaultFormState);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<QuoteSuccess | QuoteError | null>(null);
  const [agentConfig, setAgentConfig] = useState<Record<string, unknown> | null>(null);

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = event.target;
      setForm((prev) => ({
        ...prev,
        [name]: name === "passengers" ? Number(value) || 1 : value,
      }));
    },
    [],
  );

  const formatCurrency = useCallback(
    (amount: number, currency: string) =>
      new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount),
    [],
  );

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setLoading(true);
      setResult(null);

      try {
        const response = await fetch("/api/quote", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(form),
        });

        const data = (await response.json()) as QuoteSuccess | QuoteError;

        if (!response.ok) {
          setResult(data);
          return;
        }

        setResult(data);

        if (!agentConfig) {
          fetch("/api/agent")
            .then((res) => res.json())
            .then(setAgentConfig)
            .catch(() => {
              setAgentConfig(null);
            });
        }
      } catch (error) {
        setResult({
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      } finally {
        setLoading(false);
      }
    },
    [agentConfig, form],
  );

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.hero}>
          <h1>AeroFare Voice Agent Studio</h1>
          <p>
            Prototype a voice-first flight concierge that compares airline fares, recommends the best deal,
            and emails a secure payment link so travelers can check out instantly.
          </p>
        </section>

        <section className={styles.card}>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.fieldGroup}>
              <label htmlFor="origin">Origin Airport</label>
              <input
                id="origin"
                name="origin"
                value={form.origin}
                onChange={handleChange}
                placeholder="E.g. JFK"
                required
              />
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="destination">Destination Airport</label>
              <input
                id="destination"
                name="destination"
                value={form.destination}
                onChange={handleChange}
                placeholder="E.g. LAX"
                required
              />
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="departureDate">Departure Date</label>
              <input
                id="departureDate"
                name="departureDate"
                type="date"
                value={form.departureDate}
                onChange={handleChange}
                required
              />
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="returnDate">
                Return Date <span>(optional)</span>
              </label>
              <input
                id="returnDate"
                name="returnDate"
                type="date"
                value={form.returnDate}
                onChange={handleChange}
              />
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="passengers">Passengers</label>
              <input
                id="passengers"
                name="passengers"
                type="number"
                min={1}
                max={9}
                value={form.passengers}
                onChange={handleChange}
                required
              />
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="cabinClass">Cabin Class</label>
              <select id="cabinClass" name="cabinClass" value={form.cabinClass} onChange={handleChange}>
                {cabinClassOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="currency">Currency</label>
              <input
                id="currency"
                name="currency"
                value={form.currency}
                onChange={handleChange}
                maxLength={3}
                placeholder="USD"
              />
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="customerName">
                Traveler Name <span>(optional)</span>
              </label>
              <input
                id="customerName"
                name="customerName"
                value={form.customerName}
                onChange={handleChange}
                placeholder="Jamie Rivera"
              />
            </div>
            <div className={styles.fieldGroup}>
              <label htmlFor="customerEmail">
                Traveler Email <span>(for payment link)</span>
              </label>
              <input
                id="customerEmail"
                name="customerEmail"
                type="email"
                value={form.customerEmail}
                onChange={handleChange}
                placeholder="traveler@example.com"
              />
            </div>

            <button className={styles.submit} type="submit" disabled={loading}>
              {loading ? "Searching fares…" : "Generate best fare & payment link"}
            </button>
          </form>
        </section>

        {result && (
          <section className={styles.results}>
            {"success" in result && result.success ? (
              <>
                <div className={styles.summary}>
                  <h2>Best Option</h2>
                  <p>
                    {result.agentHints.voiceSummary} Payment expires on{" "}
                    {new Intl.DateTimeFormat("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(result.payment.expiresAt))}
                    .
                  </p>
                  <a className={styles.paymentLink} href={result.payment.url} target="_blank" rel="noreferrer">
                    View payment link
                  </a>
                  <p className={styles.emailStatus}>
                    Email status: <strong>{result.email.status}</strong> — {result.email.detail}
                  </p>
                </div>

                <div className={styles.tableWrapper}>
                  <table>
                    <thead>
                      <tr>
                        <th>Airline</th>
                        <th>Fare</th>
                        <th>Bags</th>
                        <th>Change Penalty</th>
                        <th>Seats Left</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.options.map((option) => (
                        <tr key={option.bookingCode}>
                          <td>
                            <span className={styles.airline}>{option.airline}</span>
                            <span className={styles.bookingCode}>{option.bookingCode}</span>
                          </td>
                          <td>{formatCurrency(option.fare, result.payment.currency)}</td>
                          <td>{option.includedBags}</td>
                          <td>
                            {option.refundable
                              ? "Refundable"
                              : `${formatCurrency(option.changePenalty, result.payment.currency)} fee`}
                          </td>
                          <td>{option.seatsRemaining}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className={styles.agentHints}>
                  <h3>Voice Agent Prompts</h3>
                  <code>{result.agentHints.followUpPrompt}</code>
                </div>
              </>
            ) : (
              <div className={styles.error}>
                <h2>We ran into an issue</h2>
                <p>{result?.error ?? "Unknown error"}</p>
              </div>
            )}
          </section>
        )}

        {agentConfig && (
          <section className={styles.agentConfig}>
            <div className={styles.agentHeader}>
              <h2>Agent Blueprint</h2>
              <button
                type="button"
                onClick={() => {
                  const blob = new Blob([JSON.stringify(agentConfig, null, 2)], { type: "application/json" });
                  const url = URL.createObjectURL(blob);
                  const anchor = document.createElement("a");
                  anchor.href = url;
                  anchor.download = "voice-agent.json";
                  anchor.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Download JSON
              </button>
            </div>
            <pre>{JSON.stringify(agentConfig, null, 2)}</pre>
          </section>
        )}
      </main>
    </div>
  );
}
