import priceLists from "@/data/price-lists.json";
import { coveredAges, type PassengerSelections } from "@/lib/coverage-selection";
import { isCoverageRemoved } from "@/lib/insurer-pricing";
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

type MaccabiAgeRate = {
  ageFrom: number;
  ageTo: number | null;
  maxTripDays: number;
  worldUpTo14: number;
  usaUpTo14: number;
  worldOver14: number;
  usaOver14: number;
  rescue: number;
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
  passengerSelections?: PassengerSelections & { removeRescue?: number[]; removeThirdParty?: number[] };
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

const maccabiAgeRates: MaccabiAgeRate[] = [
  { ageFrom: 0, ageTo: 17, maxTripDays: 180, worldUpTo14: 1, usaUpTo14: 1.88, worldOver14: 2.48, usaOver14: 3.42, rescue: 0.1 },
  { ageFrom: 18, ageTo: 44, maxTripDays: 180, worldUpTo14: 1, usaUpTo14: 2.03, worldOver14: 2.6, usaOver14: 3.7, rescue: 0.2 },
  { ageFrom: 45, ageTo: 50, maxTripDays: 180, worldUpTo14: 1, usaUpTo14: 2.11, worldOver14: 2.7, usaOver14: 3.79, rescue: 0.2 },
  { ageFrom: 51, ageTo: 60, maxTripDays: 180, worldUpTo14: 1, usaUpTo14: 2.13, worldOver14: 2.7, usaOver14: 3.87, rescue: 0.2 },
  { ageFrom: 61, ageTo: 65, maxTripDays: 120, worldUpTo14: 2.48, usaUpTo14: 3.77, worldOver14: 4.44, usaOver14: 6.87, rescue: 0.2 },
  { ageFrom: 66, ageTo: 70, maxTripDays: 120, worldUpTo14: 3.3, usaUpTo14: 5.63, worldOver14: 6, usaOver14: 10.27, rescue: 0.2 },
  { ageFrom: 71, ageTo: 75, maxTripDays: 120, worldUpTo14: 8.21, usaUpTo14: 11.68, worldOver14: 14.93, usaOver14: 21.25, rescue: 0.2 },
  { ageFrom: 76, ageTo: 80, maxTripDays: 60, worldUpTo14: 13.86, usaUpTo14: 20.61, worldOver14: 26.83, usaOver14: 37.47, rescue: 0.2 },
  { ageFrom: 81, ageTo: 85, maxTripDays: 30, worldUpTo14: 15.7, usaUpTo14: 22.34, worldOver14: 28.54, usaOver14: 40.65, rescue: 0.2 },
  { ageFrom: 86, ageTo: null, maxTripDays: 30, worldUpTo14: 17.71, usaUpTo14: 24.35, worldOver14: 32.17, usaOver14: 44.27, rescue: 0.2 },
];

const maccabiAddonRates: Record<string, AddOn> = {
  baggage: { id: "baggage", name: "כבודה", coverage: "כיסוי מטען אישי", dailyPrice: 0.35 },
  "phone-gps": { id: "phone-gps", name: "מכשיר אלקטרוני", dailyPrice: 0.75 },
  "tablet-laptop": { id: "tablet-laptop", name: "מכשיר אלקטרוני", dailyPrice: 0.75 },
  pregnancy: { id: "pregnancy", name: "הריון עד שבוע 32", dailyPrice: 5.4 },
  "winter-sports": { id: "winter-sports", name: "ספורט חורף", dailyPrice: 6 },
  "extreme-sports": { id: "extreme-sports", name: "ספורט אתגרי", dailyPrice: 0.35 },
  "competitive-sports": {
    id: "competitive-sports",
    name: "ספורט תחרותי",
    dailyRatesByAge: [{ ageFrom: 0, ageTo: 70, dailyPrice: 2.46 }],
  },
  "rental-car-deductible": { id: "rental-car-deductible", name: "ביטול השתתפות עצמית לרכב שכור", dailyPrice: 5.25 },
  "trip-cancellation-shortening": {
    id: "trip-cancellation-shortening",
    name: "ביטול/קיצור נסיעה",
    dailyRatesByAge: [
      { ageFrom: 0, ageTo: 65, dailyPrice: 0.5 },
      { ageFrom: 66, ageTo: 70, dailyPrice: 0.9 },
      { ageFrom: 71, ageTo: 75, dailyPrice: 1.4 },
      { ageFrom: 76, ageTo: 80, dailyPrice: 2.1 },
      { ageFrom: 81, ageTo: null, dailyPrice: 2.4 },
    ],
  },
};

const maccabiMedicalRates = [
  { ageFrom: 0, ageTo: 17, worldUpTo14: 1.45, usaUpTo14: 1.45, worldOver14: 2.2, usaOver14: 2.63 },
  { ageFrom: 18, ageTo: 44, worldUpTo14: 1.62, usaUpTo14: 1.64, worldOver14: 2.95, usaOver14: 2.95 },
  { ageFrom: 45, ageTo: 50, worldUpTo14: 1.62, usaUpTo14: 1.64, worldOver14: 2.95, usaOver14: 2.95 },
  { ageFrom: 51, ageTo: 60, worldUpTo14: 1.91, usaUpTo14: 1.98, worldOver14: 3.47, usaOver14: 3.47 },
  { ageFrom: 61, ageTo: 65, worldUpTo14: 2.51, usaUpTo14: 2.56, worldOver14: 4.56, usaOver14: 4.56 },
  { ageFrom: 66, ageTo: 70, worldUpTo14: 2.86, usaUpTo14: 2.88, worldOver14: 5.2, usaOver14: 5.2 },
  { ageFrom: 71, ageTo: null, worldUpTo14: 0, usaUpTo14: 0, worldOver14: 0, usaOver14: 0 },
];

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

export function calculateMigdalQuote(
  input: MigdalQuoteInput,
  options: { memberClub?: "maccabi" } = {},
): MigdalQuote {
  const maccabi = options.memberClub === "maccabi";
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
  const useLowcost = !maccabi && durationDays <= 14 && lowcostSupportsAllAges;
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

  const maccabiRatesForAges = maccabi
    ? ages.map((age) => maccabiAgeRates.find((rate) => ageMatches(age, rate)))
    : [];
  const baseRates = ages.map((age, index) => {
    if (!maccabi) return plan.dailyRates.find((rate) => ageMatches(age, rate));
    const rate = maccabiRatesForAges[index];
    if (!rate) return undefined;
    const usa = includesUs;
    const shortTrip = durationDays <= 14;
    return {
      ageFrom: rate.ageFrom,
      ageTo: rate.ageTo,
      maxTripDays: rate.maxTripDays,
      price: shortTrip
        ? usa ? rate.usaUpTo14 : rate.worldUpTo14
        : usa ? rate.usaOver14 : rate.worldOver14,
    };
  });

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
    !maccabi &&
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
    (sum, rate, index) =>
      sum +
      (toCents(rate.price) +
        (maccabi && !isCoverageRemoved(input, "removeRescue", index)
          ? toCents(maccabiRatesForAges[index]?.rescue ?? 0)
          : 0)) *
        durationDays,
    0,
  );
  const isLowcost = !maccabi && plan.id.startsWith("lowcost-");
  const removedIncludedCents = maccabi ? 0 : (plan.includedCoverage ?? []).reduce((sum, coverage) => {
    const removal = coverage.name.includes("צד שלישי")
      ? "removeThirdParty"
      : coverage.name.includes("איתור וחילוץ")
        ? "removeRescue"
        : null;
    const removedCount = removal ? ages.filter((_, index) => isCoverageRemoved(input, removal, index)).length : 0;
    return sum + toCents(coverage.dailyValue ?? 0) * durationDays * removedCount;
  }, 0);
  const basePremiumCents = grossBasePremiumCents - removedIncludedCents;
  let addOnsPremiumCents = 0;
  let coveragePremiumCents = 0;
  let totalCents = basePremiumCents;
  const priceLines: NonNullable<MigdalQuote["priceLines"]> = [
    {
      id: "base",
      name: `ביטוח בסיס - ${maccabi ? "מגדל מסע עולמי | מכבי" : plan.name}`,
      amount: basePremiumCents / 100,
    },
  ];
  const warnings: string[] = maccabi
    ? ["תעריפי מכבי חושבו לפי המחירון שסופק; יש לאמת זכאות ותנאי כיסוי מול מגדל."]
    : [];
  for (const coverage of plan.includedCoverage ?? []) {
    const removal = coverage.name.includes("צד שלישי")
      ? "removeThirdParty"
      : coverage.name.includes("איתור וחילוץ") ? "removeRescue" : null;
    const coveredIndexes = ages.flatMap((_, index) =>
      !removal || !isCoverageRemoved(input, removal, index) ? [index] : [],
    );
    const amount = maccabi && coverage.name.includes("איתור וחילוץ")
      ? coveredIndexes.reduce((sum, index) => sum + toCents(maccabiRatesForAges[index]?.rescue ?? 0) * durationDays, 0) / 100
      : maccabi
        ? 0
        : coverage.dailyValue === undefined
          ? 0
              : toCents(coverage.dailyValue) * durationDays * coveredIndexes.length / 100;
            const removed = coveredIndexes.length === 0;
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
        : coveredIndexes.length < ages.length
        ? "כלול עבור חלק מהנוסעים"
        : isAdditionalCharge
        ? `$${coverage.dailyValue?.toFixed(2)} ליום לנוסע`
        : coverage.includedAtNoAdditionalCost
        ? "כלול ללא תוספת תשלום"
        : "כלול במחיר הבסיס",
      amount: removed ? 0 : amount,
      includedInBase: !isAdditionalCharge && !removed,
    });
  }

  if (!maccabi && durationDays <= 14 && !lowcostSupportsAllAges) {
    warnings.push(
      "נבחר מסלול פלטינום גם לנסיעה קצרה, כי במחירון לא מופיע תעריף LOWCOST לגיל מעל 60.",
    );
  }

  const selectedAddons = input.selectedAddons.filter((addon) => !addon.includes(":"));
  // הודעה שהוסרה מהתצוגה: המחיר חושב לפי LOWCOST בתוספת תעריפי ההרחבות שמפורסמים במחירון תחת פלטינום. יש לוודא מול מגדל שההרחבות זמינות גם ב-LOWCOST.

  if (input.selectedAddons.some((addon) => addon.includes(":"))) {
    warnings.push("הרחבות המשויכות לחברות אחרות אינן כלולות בהצעת מגדל.");
  }

  for (const selectedAddon of selectedAddons) {
    const addonId = addonIds[selectedAddon];
    const standardAddon = tariff.addOns.find((item) => item.id === addonId);
    let addon = maccabi
      ? maccabiAddonRates[addonId] ?? standardAddon
      : standardAddon;
    if (maccabi && addonId === "preexisting-condition") {
      const shortTrip = durationDays <= 14;
      const isUsa = includesUs;
      addon = {
        id: "preexisting-condition",
        name: "החמרה למצב רפואי קודם",
        coverage: "$350,000",
        dailyRatesByAge: maccabiMedicalRates.map((rate) => ({
          ageFrom: rate.ageFrom,
          ageTo: rate.ageTo,
          dailyPrice: shortTrip
            ? isUsa ? rate.usaUpTo14 : rate.worldUpTo14
            : isUsa ? rate.usaOver14 : rate.worldOver14,
        })),
      };
    }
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

  if (!maccabi && selectedAddons.includes("pregnancy") && durationDays > 60) {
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
