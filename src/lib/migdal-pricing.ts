import priceLists from "@/data/price-lists.json";
import { coveredAges, type PassengerSelections } from "@/lib/coverage-selection";
import { skiCoverageDays } from "@/lib/ski-dates";
// https://shukabit.co.il/migdal-lowcost/prices
type DailyRate = {
  ageFrom: number;
  ageTo: number | null;
  price: number;
  maxTripDays: number;
  maxTripDaysNote?: string;
  underwritingRequired?: boolean;
};

type AgeRate = {
  ageFrom: number;
  ageTo: number | null;
  dailyPrice: number;
};

type BasePlan = {
  id: string;
  name: string;
  dailyRates: DailyRate[];
};

type AddOn = {
  id: string;
  name: string;
  coverage?: string;
  dailyPrice?: number;
  dailyRatesByAge?: AgeRate[];
  maximumTripPrice?: number;
};

type IncludedCoverage = {
  name: string;
  dailyValue?: number;
  includedAtNoAdditionalCost?: boolean;
};

type MigdalPriceList = {
  basePlans: (BasePlan & { includedCoverage?: IncludedCoverage[] })[];
  addOns: AddOn[];
};

type MigdalQuoteInput = {
  destination: string;
  departure: string;
  returnDate: string;
  ages: number[];
  planSelectionAges?: number[];
  selectedAddons: string[];
  baggagePassengerCount: number;
  passengerSelections?: PassengerSelections;
  extremeSportsStart?: string;
  extremeSportsEnd?: string;
  skiStart?: string;
  skiEnd?: string;
  removeThirdParty?: boolean;
  removeRescue?: boolean;
};

export type MigdalQuote = {
  planName: string;
  durationDays: number | null;
  price: number | null;
  basePremium?: number;
  addOnsPremium?: number;
  coveragePremium?: number;
  priceLines?: {
    id: string;
    name: string;
    description?: string;
    amount: number;
    includedInBase?: boolean;
  }[];
  error: string | null;
  warnings: string[];
  underwritingRequired: boolean;
};

const tariff = priceLists.priceLists[0] as MigdalPriceList;

const addonIds: Record<string, string> = {
  phone: "phone-gps",
  baggage: "baggage",
  laptop: "tablet-laptop",
  pregnancy: "pregnancy",
  extremeSports: "extreme-sports",
  ski: "winter-sports",
  competitiveSports: "competitive-sports",
  rentalCar: "rental-car-deductible",
  medical: "preexisting-condition",
  cancellation: "trip-cancellation-shortening",
};

const verifiedLowcostAddons = new Set([
  "phone",
  "baggage",
  "extremeSports",
  "cancellation",
]);

const parseDate = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const timestamp = Date.UTC(year, month - 1, day);
  const date = new Date(timestamp);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return timestamp;
};

const ageMatches = (
  age: number,
  range: { ageFrom: number; ageTo: number | null },
) => age >= range.ageFrom && (range.ageTo === null || age <= range.ageTo);

const toCents = (amount: number) => Math.round(amount * 100);

export function calculateMigdalQuote(input: MigdalQuoteInput): MigdalQuote {
  const departure = parseDate(input.departure);
  const returnDate = parseDate(input.returnDate);

  if (departure === null || returnDate === null || returnDate < departure) {
    return {
      planName: "",
      durationDays: null,
      price: null,
      error: "לא ניתן לחשב את המחיר: תאריכי הנסיעה חסרים או אינם תקינים.",
      warnings: [],
      underwritingRequired: false,
    };
  }

  const durationDays = (returnDate - departure) / 86_400_000 + 1;
  const skiDays = skiCoverageDays(input.departure, input.returnDate, input.skiStart, input.skiEnd);
  if (input.selectedAddons.includes("ski") && skiDays === null) {
    return { planName: "", durationDays, price: null, error: "טווח תאריכי הסקי לא תקין או חורג מתאריכי הנסיעה.", warnings: [], underwritingRequired: false };
  }
  const extremeSportsStart = parseDate(input.extremeSportsStart || input.departure);
  const extremeSportsEnd = parseDate(input.extremeSportsEnd || input.returnDate);
  const extremeSportsDays = extremeSportsStart !== null && extremeSportsEnd !== null &&
      extremeSportsStart >= departure && extremeSportsEnd <= returnDate && extremeSportsEnd >= extremeSportsStart
    ? (extremeSportsEnd - extremeSportsStart) / 86_400_000 + 1
    : null;
  const ages = input.ages;

  if (
    ages.length === 0 ||
    ages.some((age) => !Number.isInteger(age) || age < 0)
  ) {
    return {
      planName: "",
      durationDays,
      price: null,
      error: "לא ניתן לחשב את המחיר: חסרים גילאים תקינים של הנוסעים.",
      warnings: [],
      underwritingRequired: false,
    };
  }

  if (
    input.selectedAddons.includes("extremeSports") &&
    (extremeSportsDays === null || extremeSportsDays > durationDays)
  ) {
    return {
      planName: "",
      durationDays,
      price: null,
      error: "טווח תאריכי הספורט האתגרי לא תקין או חורג מתאריכי הנסיעה.",
      warnings: [],
      underwritingRequired: false,
    };
  }

  const includesUs = input.destination
    .split(",")
    .some((country) => country.trim() === "ארצות הברית");
  const lowcostSupportsAllAges = (input.planSelectionAges ?? ages).every((age) => age <= 60);
  const useLowcost = durationDays <= 14 && lowcostSupportsAllAges;
  const planId = useLowcost
    ? includesUs
      ? "lowcost-usa"
      : "lowcost-world"
    : includesUs
      ? "platinum-usa"
      : "platinum-world";
  const plan = tariff.basePlans.find((item) => item.id === planId);

  if (!plan) {
    return {
      planName: "",
      durationDays,
      price: null,
      error: "לא נמצא תעריף מתאים במחירון.",
      warnings: [],
      underwritingRequired: false,
    };
  }

  const baseRates = ages.map((age) =>
    plan.dailyRates.find((rate) => ageMatches(age, rate)),
  );

  if (baseRates.some((rate) => !rate)) {
    return {
      planName: plan.name,
      durationDays,
      price: null,
      error: "לא פורסם במחירון תעריף למסלול הזה עבור אחד מגילי הנוסעים.",
      warnings: [],
      underwritingRequired: false,
    };
  }

  const rates = baseRates as DailyRate[];
  const requires365DayApproval =
    plan.id.startsWith("platinum-") &&
    durationDays > 180 &&
    ages.every((age) => age <= 50);
  const exceedsMaxDuration = rates.some(
    (rate) => durationDays > rate.maxTripDays,
  );

  if (exceedsMaxDuration && !(durationDays <= 365 && requires365DayApproval)) {
    return {
      planName: plan.name,
      durationDays,
      price: null,
      error:
        "משך הנסיעה חורג מתקופת הביטוח המרבית שמופיעה במחירון עבור גיל הנוסעים.",
      warnings: [],
      underwritingRequired: false,
    };
  }

  const grossBasePremiumCents = rates.reduce(
    (sum, rate) => sum + toCents(rate.price) * durationDays,
    0,
  );
  const isLowcost = plan.id.startsWith("lowcost-");
  const removedIncludedCents = (plan.includedCoverage ?? []).reduce((sum, coverage) => {
    const shouldRemove = coverage.name.includes("צד שלישי")
      ? input.removeThirdParty
      : coverage.name.includes("איתור וחילוץ")
        ? input.removeRescue
        : false;
    return shouldRemove
      ? sum + toCents(coverage.dailyValue ?? 0) * durationDays * ages.length
      : sum;
  }, 0);
  const basePremiumCents = grossBasePremiumCents - removedIncludedCents;
  let addOnsPremiumCents = 0;
  let coveragePremiumCents = 0;
  let totalCents = basePremiumCents;
  const priceLines: NonNullable<MigdalQuote["priceLines"]> = [
    {
      id: "base",
      name: `ביטוח בסיס - ${plan.name}`,
      amount: basePremiumCents / 100,
    },
  ];
  const warnings: string[] = [];
  for (const coverage of plan.includedCoverage ?? []) {
    const amount = coverage.dailyValue === undefined
      ? 0
      : toCents(coverage.dailyValue) * durationDays * ages.length / 100;
    const removed = coverage.name.includes("צד שלישי")
      ? input.removeThirdParty
      : coverage.name.includes("איתור וחילוץ")
        ? input.removeRescue
        : false;
    const isAdditionalCharge = false;
    if (isAdditionalCharge) {
      const amountCents = Math.round(amount * 100);
      coveragePremiumCents += amountCents;
      totalCents += amountCents;
    }
    priceLines.push({
      id: `included-${coverage.name}`,
      name: coverage.name,
      description: removed
        ? "הוסר מההצעה"
        : isAdditionalCharge
        ? `$${coverage.dailyValue?.toFixed(2)} ליום לנוסע`
        : coverage.includedAtNoAdditionalCost
        ? "כלול ללא תוספת תשלום"
        : "כלול במחיר הבסיס",
      amount: removed ? 0 : amount,
      includedInBase: !isAdditionalCharge && !removed,
    });
  }

  if (durationDays <= 14 && !lowcostSupportsAllAges) {
    warnings.push(
      "נבחר מסלול פלטינום גם לנסיעה קצרה, כי במחירון לא מופיע תעריף LOWCOST לגיל מעל 60.",
    );
  }

  const selectedAddons = input.selectedAddons.filter((addon) => !addon.includes(":"));
  const hasUnverifiedLowcostAddons = selectedAddons.some(
    (addon) => !verifiedLowcostAddons.has(addon),
  );

  if (isLowcost && hasUnverifiedLowcostAddons) {
    warnings.push(
      "המחיר חושב לפי LOWCOST בתוספת תעריפי ההרחבות שמפורסמים במחירון תחת פלטינום. יש לוודא מול מגדל שההרחבות זמינות גם ב-LOWCOST.",
    );
  }

  if (input.selectedAddons.some((addon) => addon.includes(":"))) {
    warnings.push("הרחבות המשויכות לחברות אחרות אינן כלולות בהצעת מגדל.");
  }

  for (const selectedAddon of selectedAddons) {
    const addonId = addonIds[selectedAddon];
    const addon = tariff.addOns.find((item) => item.id === addonId);
    if (!addon) continue;

    const addonAges = coveredAges(ages, selectedAddon, input.passengerSelections, input.baggagePassengerCount);
    if (addon.dailyRatesByAge) {
      const addonRates = addonAges.map((age) =>
        addon.dailyRatesByAge?.find((rate) => ageMatches(age, rate)),
      );
      if (addonRates.some((rate) => !rate)) {
        return {
          planName: plan.name,
          durationDays,
          price: null,
          error:
            "לא פורסם במחירון תעריף להרחבה שנבחרה עבור אחד מגילי הנוסעים.",
          warnings,
          underwritingRequired: rates.some(
            (rate) => rate.underwritingRequired,
          ),
        };
      }

      const addonPremiumCents = (addonRates as AgeRate[]).reduce((sum, rate) => {
        const addonDurationDays = selectedAddon === "ski" ? skiDays ?? durationDays : selectedAddon === "extremeSports" ? extremeSportsDays ?? durationDays : durationDays;
        const premium = toCents(rate.dailyPrice) * addonDurationDays;
        return (
          sum + Math.min(premium, toCents(addon.maximumTripPrice ?? Infinity))
        );
      }, 0);
      addOnsPremiumCents += addonPremiumCents;
      totalCents += addonPremiumCents;
      priceLines.push({
        id: addon.id,
        name: addon.name,
        description: addon.coverage,
        amount: addonPremiumCents / 100,
      });
    } else if (addon.dailyPrice !== undefined) {
      const coveredCount = addonAges.length;
      const addonDurationDays = selectedAddon === "ski" ? skiDays ?? durationDays : selectedAddon === "extremeSports" ? extremeSportsDays ?? durationDays : durationDays;
      const premium = toCents(addon.dailyPrice) * addonDurationDays * coveredCount;
      const maximum =
        addon.maximumTripPrice === undefined
          ? premium
          : toCents(addon.maximumTripPrice) * coveredCount;
      const addonPremiumCents = Math.min(premium, maximum);
      addOnsPremiumCents += addonPremiumCents;
      totalCents += addonPremiumCents;
      priceLines.push({
        id: addon.id,
        name: addon.name,
        description: addon.coverage,
        amount: addonPremiumCents / 100,
      });
    }
  }

  if (selectedAddons.some((addon) => addon === "extremeSports" || addon === "rentalCar")) {
    warnings.push(
      input.selectedAddons.includes("extremeSports")
        ? `ספורט אתגרי חושב ל-${extremeSportsDays} ימי כיסוי.`
        : "המחיר חושב עבור כל ימי הנסיעה בהרחבה זו. במחירון ניתן לבחור ימים מסוימים לכיסוי.",
    );
  }

  if (selectedAddons.includes("pregnancy") && durationDays > 60) {
    return {
      planName: plan.name,
      durationDays,
      price: null,
      error: "הרחבת ההריון מוגבלת במחירון לתקופה מרבית של 60 ימים.",
      warnings,
      underwritingRequired: rates.some((rate) => rate.underwritingRequired),
    };
  }

  if (requires365DayApproval) {
    warnings.push(
      "נסיעה מעל 180 ימים ועד 365 ימים מחייבת אישור מראש לפי מחירון המקור.",
    );
  }

  return {
    planName: plan.name,
    durationDays,
    price: totalCents / 100,
    basePremium: basePremiumCents / 100,
    addOnsPremium: addOnsPremiumCents / 100,
    coveragePremium: coveragePremiumCents / 100,
    priceLines,
    error: null,
    warnings,
    underwritingRequired: rates.some((rate) => rate.underwritingRequired),
  };
}
