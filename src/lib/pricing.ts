export type CabinClass = "economy" | "premium_economy" | "business" | "first";

export interface FlightSearchCriteria {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string | null;
  passengers: number;
  cabinClass: CabinClass;
}

export interface AirlineFare {
  airline: string;
  fare: number;
  cabinClass: CabinClass;
  bookingCode: string;
  includedBags: number;
  fareConditions: string[];
  refundable: boolean;
  changePenalty: number;
}

export interface FlightOption extends AirlineFare {
  eta: string;
  departure: string;
  arrival: string;
  seatsRemaining: number;
  loyaltyEarnings: number;
}

const airlineFleet: Record<string, { baseFare: number; multiplier: number }> = {
  "AeroSwift Airlines": { baseFare: 110, multiplier: 1.05 },
  "Skyway Express": { baseFare: 125, multiplier: 1.08 },
  "GlobalAir": { baseFare: 150, multiplier: 1.12 },
  "TransitAir": { baseFare: 95, multiplier: 1.02 },
  "WorldConnect": { baseFare: 140, multiplier: 1.1 },
};

const cabinClassMultipliers: Record<CabinClass, number> = {
  economy: 1,
  premium_economy: 1.35,
  business: 2.1,
  first: 3.4,
};

const fareConditionsByClass: Record<CabinClass, string[]> = {
  economy: ["1 carry-on bag", "Snacks & beverages available for purchase"],
  premium_economy: ["1 checked bag", "Priority boarding", "Complimentary refreshments"],
  business: ["2 checked bags", "Lounge access", "Lie-flat seating"],
  first: ["3 checked bags", "Private lounge suite", "Onboard fine dining"],
};

const changePenaltyByClass: Record<CabinClass, number> = {
  economy: 150,
  premium_economy: 100,
  business: 50,
  first: 0,
};

const refundableByClass: Record<CabinClass, boolean> = {
  economy: false,
  premium_economy: false,
  business: true,
  first: true,
};

const averageFlightDurationHours = 3.5;

function computeDistanceMultiplier(origin: string, destination: string): number {
  const seed = (origin + destination).split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return 1 + ((seed % 7) - 3) / 20;
}

function calculateFare({
  baseFare,
  multiplier,
  cabin,
  passengers,
}: {
  baseFare: number;
  multiplier: number;
  cabin: CabinClass;
  passengers: number;
}): number {
  const cabinMultiplier = cabinClassMultipliers[cabin];
  return Math.round(baseFare * multiplier * cabinMultiplier * passengers * 100) / 100;
}

function fabricateSchedule(departureDate: string): { departure: string; arrival: string; eta: string } {
  const departure = new Date(departureDate);
  if (Number.isNaN(departure.getTime())) {
    const fallback = new Date();
    return {
      departure: fallback.toISOString(),
      arrival: new Date(fallback.getTime() + averageFlightDurationHours * 3600 * 1000).toISOString(),
      eta: `${averageFlightDurationHours}h`,
    };
  }

  const departureTime = departure.getTime() + 8 * 3600 * 1000;
  const arrivalTime = departureTime + averageFlightDurationHours * 3600 * 1000;

  return {
    departure: new Date(departureTime).toISOString(),
    arrival: new Date(arrivalTime).toISOString(),
    eta: `${averageFlightDurationHours}h`,
  };
}

export function getFlightOptions(criteria: FlightSearchCriteria): FlightOption[] {
  const distanceMultiplier = computeDistanceMultiplier(criteria.origin, criteria.destination);

  return Object.entries(airlineFleet).map(([airline, { baseFare, multiplier }], index) => {
    const fare = calculateFare({
      baseFare,
      multiplier: multiplier * distanceMultiplier,
      cabin: criteria.cabinClass,
      passengers: criteria.passengers,
    });

    const { departure, arrival, eta } = fabricateSchedule(criteria.departureDate);

    return {
      airline,
      fare,
      cabinClass: criteria.cabinClass,
      bookingCode: `${airline.substring(0, 2).toUpperCase()}${(index + 1) * 87}`,
      includedBags: criteria.cabinClass === "economy" ? 1 : criteria.cabinClass === "premium_economy" ? 2 : 3,
      fareConditions: fareConditionsByClass[criteria.cabinClass],
      refundable: refundableByClass[criteria.cabinClass],
      changePenalty: changePenaltyByClass[criteria.cabinClass],
      departure,
      arrival,
      eta,
      seatsRemaining: Math.max(4, 12 - index * 2),
      loyaltyEarnings: Math.round(fare * 0.05),
    };
  });
}

export function selectBestOption(options: FlightOption[]): FlightOption {
  return options.reduce((best, option) => (option.fare < best.fare ? option : best), options[0]);
}
