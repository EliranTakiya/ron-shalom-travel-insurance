import {
  calculateClubBenefits,
  type ClubBenefitFlags,
  type ClubId,
  type ClubInsurerId,
  type ClubQuote,
} from "@/lib/club-benefits";
import type { InsurerQuoteInput } from "@/lib/insurer-pricing";

export const clubs: { id: ClubId; name: string }[] = [
  { id: "hever", name: "חבר" },
  { id: "hot", name: "הוט" },
  { id: "doctors", name: "יחד מועדון צרכנות לרופאים בע״מ" },
  { id: "adif", name: "עדיף" },
  { id: "teachers", name: "ארגון המורים" },
  { id: "mami", name: "מאמי" },
  { id: "uniq", name: "uniq" },
  { id: "hitechzone", name: "הייטקזון" },
  { id: "diners_cal", name: "דיינרס / כאל" },
  { id: "elal", name: "אל על" },
  { id: "ashmoret", name: "אשמורת" },
  { id: "maccabi", name: "מכבי" },
  { id: "behatzda", name: "בהצדעה" },
];

export type ClubChoice = { club: ClubId; flags: ClubBenefitFlags };

const flagKeys = {
  teachers: "clubCardConfirmed",
  hitechzone: "calConfirmed",
  elal: "elalEligible",
} as const;

export function readClub(params: Pick<URLSearchParams, "getAll" | "has">): ClubChoice[] {
  const multi = params.has("clubs");
  const values = params.getAll(multi ? "clubs" : "club");
  return clubs.flatMap(({ id }) => {
    if (!values.includes(id)) return [];
    const key = flagKeys[id as keyof typeof flagKeys];
    const answers = key ? params.getAll(multi ? `clubFlag.${id}.${key}` : key) : [];
    const answer = answers.length > 0 && answers.every((value) => value === answers[0])
      && (answers[0] === "true" || answers[0] === "false")
      ? answers[0] === "true" : undefined;
    return [{ club: id, flags: key && answer !== undefined ? { [key]: answer } : {} }];
  });
}

export function writeClubs(params: URLSearchParams, choices: ClubChoice[]): void {
  params.delete("club");
  params.delete("clubs");
  for (const [id, key] of Object.entries(flagKeys)) {
    params.delete(key);
    params.delete(`clubFlag.${id}.${key}`);
  }
  for (const { club, flags } of choices) {
    params.append("clubs", club);
    const key = flagKeys[club as keyof typeof flagKeys];
    if (key && typeof flags[key] === "boolean")
      params.set(`clubFlag.${club}.${key}`, String(flags[key]));
  }
}

export function compareClubQuotes<Quote extends ClubQuote>(
  insurer: ClubInsurerId,
  original: Quote,
  input: InsurerQuoteInput,
  choices: ClubChoice[],
) {
  const alternatives = choices.map(({ club, flags }) =>
    calculateClubBenefits(insurer, original, input, club, flags),
  );
  const comparisonUncertain = alternatives.some((quote) =>
    quote.benefits?.messages.some((message) => message.status === "unimplemented"),
  );
  const coversGifts = (first: (typeof alternatives)[number], second: (typeof alternatives)[number]) =>
    (second.benefits?.gifts ?? []).every((gift) =>
      (first.benefits?.gifts ?? []).some((candidate) =>
        candidate.id === gift.id &&
        gift.passengerIndexes.every((index) => candidate.passengerIndexes.includes(index)) &&
        (candidate.startDate === gift.startDate || (candidate.startDate !== null && gift.startDate !== null && candidate.startDate <= gift.startDate)) &&
        (candidate.endDate === gift.endDate || (candidate.endDate !== null && gift.endDate !== null && candidate.endDate >= gift.endDate)),
      ),
    );
  const eligible = alternatives.filter((quote) =>
    quote.price !== null && Number.isFinite(quote.price) &&
    ((quote.benefits?.savings ?? 0) > 0 || (quote.benefits?.gifts.length ?? 0) > 0 ||
      (insurer === "migdal" && quote.benefits?.clubId === "maccabi")),
  );
  const lowest = Math.min(...eligible.map((quote) => quote.price ?? Infinity));
  let tied = eligible.filter((quote) => quote.price === lowest);
  if (tied.some((quote) => !quote.benefits?.messages.some((item) => item.status === "unimplemented")))
    tied = tied.filter((quote) => !quote.benefits?.messages.some((item) => item.status === "unimplemented"));
  const undominated = tied.filter((quote) => !tied.some((other) =>
    other !== quote && coversGifts(other, quote) && !coversGifts(quote, other),
  ));
  undominated.sort((first, second) =>
    clubs.findIndex((club) => club.id === first.benefits?.clubId) - clubs.findIndex((club) => club.id === second.benefits?.clubId),
  );
  const quote = undominated[0] ?? original;
  const incomplete = quote.benefits?.messages.some((message) => message.status === "unimplemented") ?? false;
  return { quote, alternatives, incomplete, comparisonUncertain };
}