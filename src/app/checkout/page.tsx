"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { addonsForInsurer, limitedCoverages, missingCoverages, parsePassengerSelections, passengerAddonIds } from "@/lib/coverage-selection";
import { countries } from "@/lib/countries";
import { calculateDirectInsuranceQuote } from "@/lib/direct-insurance-pricing";
import { calculateInsurerQuote, type InsurerId } from "@/lib/insurer-pricing";
import { calculateMigdalQuote } from "@/lib/migdal-pricing";
import { type ClubInsurerId } from "@/lib/club-benefits";
import ClubBenefitsDetails from "@/components/ClubBenefits";
import { clubs, compareClubQuotes, readClub } from "@/lib/club-selection";

const addonNames: Record<string, string> = {
  phone: "טלפון נייד",
  "passportcard:phone1600": "פספורטכארד · טלפון עד $1,600",
  baggage: "כבודה",
  laptop: "טאבלט או מחשב נייד",
  pregnancy: "הריון",
  extremeSports: "ספורט אתגרי",
  ski: "סקי וספורט חורף",
  competitiveSports: "ספורט תחרותי",
  rentalCar: "ביטול השתתפות עצמית לרכב שכור",
  medical: "מצב רפואי קיים",
  cancellation: "ביטול וקיצור נסיעה",
  personalAccident: "תאונות אישיות",
  valuableItem: "פריט יקר ערך",
  camera: "מצלמה",
};

const insurerLinks: Record<InsurerId | "migdal", string> = {
  migdal:
    "https://sites.migdal.co.il/NahalApp/#/nahal/newPolicy/firstStep?id=2147",
  harel: "http://www.harel-group.co.il/t/HV2LQ8N9DBKZ",
  menora: "https://ds.menoramivt.co.il/tiny-url/t/e/params?t=8Ap0_RS_",
  passportcard:
    "https://buy.passportcard.co.il/?AffiliateId=JoPS74PdWyQNBvYTXmYFUw%3D%3D",
  clal: "https://www.clalbit.co.il/travelingisurance/claltravel/?txtCompID=1&txtItemID=d155ac57-efcc-45bc-b51d-54d1016b777b",
  phoenix: "",
  direct: "",
};

function CheckoutContent() {
  const searchParams = useSearchParams();
  const choices = readClub(searchParams);

  const companyId = searchParams.get("companyId") || "migdal";
  const company = searchParams.get("company") || "לא נבחרה חברה";
  const offerUrl = insurerLinks[companyId as InsurerId | "migdal"];

  const destination = searchParams.get("destination") || "";
  const departure = searchParams.get("departure") || "";
  const returnDate = searchParams.get("returnDate") || "";

  const adults = Number(searchParams.get("adults") || 0);
  const children = Number(searchParams.get("children") || 0);
  const babies = Number(searchParams.get("babies") || 0);

  const adultAgesParam = searchParams.get("adultAges") || "";
  const childAgesParam = searchParams.get("childAges") || "";
  const babyAgesParam = searchParams.get("babyAges") || "";

  const adultAges = adultAgesParam
    ? adultAgesParam
        .split(",")
        .filter((age) => age !== "")
        .map(Number)
    : [];

  const childAges = childAgesParam
    ? childAgesParam
        .split(",")
        .filter((age) => age !== "")
        .map(Number)
    : [];

  const babyAges = babyAgesParam
    ? babyAgesParam
        .split(",")
        .filter((age) => age !== "")
        .map(Number)
    : [];

  const addonsParam = searchParams.get("addons") || "";

  const selectedAddons = addonsParam
    ? addonsParam.split(",").filter(Boolean)
    : [];
  const needsSportsAgent = missingCoverages(selectedAddons, companyId).includes("competitiveSports");

  // נוסעים שנבחרו לכיסוי כבודה
  const baggagePassengersParam = searchParams.get("baggagePassengers") || "";

  const baggagePassengers = baggagePassengersParam
    ? baggagePassengersParam.split("|").filter(Boolean)
    : [];
  const extremeSportsStart =
    searchParams.get("extremeSportsStart") || departure;
  const extremeSportsEnd = searchParams.get("extremeSportsEnd") || returnDate;
  const skiStart = searchParams.get("skiStart") ?? undefined;
  const skiEnd = searchParams.get("skiEnd") ?? undefined;
  const skiDatesAbsent = !skiStart && !skiEnd;
  const removeThirdParty = searchParams.get("removeThirdParty") === "true";
  const removeRescue = searchParams.get("removeRescue") === "true";

  const passengerAges = [...adultAges, ...childAges, ...babyAges];
  const passengerSelections = parsePassengerSelections(searchParams);
  const quoteInput = {
    destination,
    departure,
    returnDate,
    ages: passengerAges,
    selectedAddons: addonsForInsurer(selectedAddons, companyId),
    baggagePassengerCount: baggagePassengers.length,
    passengerSelections,
    extremeSportsStart,
    extremeSportsEnd,
    skiStart,
    skiEnd,
    removeThirdParty,
    removeRescue,
  };
  const supportedInsurers: InsurerId[] = [
    "harel",
    "menora",
    "passportcard",
    "clal",
    "phoenix",
  ];
  const originalQuote =
    companyId === "direct"
      ? calculateDirectInsuranceQuote(quoteInput)
      : supportedInsurers.includes(companyId as InsurerId)
        ? calculateInsurerQuote(companyId as InsurerId, quoteInput)
        : calculateMigdalQuote(quoteInput);
  const validCompanyId: ClubInsurerId = companyId === "migdal" || companyId === "direct" || supportedInsurers.includes(companyId as InsurerId) ? companyId as ClubInsurerId : "migdal";
  const comparison = compareClubQuotes(validCompanyId, originalQuote, quoteInput, choices);
  const quote = comparison.quote;
  const club = quote.benefits?.clubId;
  const changedQuote = searchParams.has("quotedPrice") && (searchParams.get("quotedPrice") !== quote.price?.toFixed(2) || searchParams.get("appliedClub") !== (club ?? ""));

  // תמיכה במספר יעדים
  const selectedCountries = destination
    .split(",")
    .map((country) => country.trim())
    .filter(Boolean)
    .map((countryName) =>
      countries.find((country) => country.value === countryName),
    )
    .filter(
      (country): country is (typeof countries)[number] => country !== undefined,
    );

  const destinationNames = destination
    .split(",")
    .map((country) => country.trim())
    .filter(Boolean);

  const destinationName =
    destinationNames.length > 0 ? destinationNames.join(", ") : "לא נבחר";

  const formatDate = (date: string) => {
    if (!date) return "לא נבחר";

    const parts = date.split("-");

    if (parts.length !== 3) return date;

    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  return (
    <main className="min-h-screen bg-slate-50" dir="rtl">
      {/* Title */}
      <section className="bg-blue-700 py-10 text-white">
        <div className="mx-auto max-w-4xl px-6">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="mb-5 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium transition hover:bg-white/20"
          >
            ← חזרה לתוצאות
          </button>

          <h1 className="text-3xl font-bold">אישור בחירת הביטוח</h1>

          <p className="mt-2 text-blue-100">בדקו את הפרטים לפני המשך להצעה</p>
        </div>
      </section>

      {/* Main */}
      <section className="mx-auto max-w-4xl px-6 py-8">
        <div className="space-y-6">
          {/* Company */}
          <div className="rounded-2xl bg-white p-6 shadow-xl">
            {changedQuote && <p role="alert" className="mb-4 bg-amber-100 p-3 font-bold text-amber-950">המחיר או המועדון השתנו מאז התוצאות; יש לחזור ולבדוק את ההצעה.</p>}
            {comparison.incomplete && <p role="alert" className="mb-4 bg-amber-100 p-3 font-bold text-amber-950">חלק מהטבות המועדונים לא חושבו; לא ניתן להבטיח שהמועדון המוצג הוא הזול ביותר.</p>}
            {companyId === "passportcard" && selectedAddons.includes("passportcard:phone1600") && choices.some(({ club }) => club === "teachers") && <p role="alert" className="mb-4 bg-amber-100 p-3 font-bold text-amber-950">חישוב הטבת מועדון המורים לשדרוג הטלפון עשוי שלא לשקף במדויק את בחירת הנוסעים. יש לוודא את המחיר מול חברת הביטוח.</p>}
            {missingCoverages(selectedAddons, companyId).length > 0 && <p role="alert" className="mb-4 rounded-lg bg-amber-50 p-3 font-bold text-amber-900">הצעה זו אינה כוללת: {missingCoverages(selectedAddons, companyId).map((id) => limitedCoverages[id].name).join(", ")}</p>}
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-gray-500">חברת הביטוח שנבחרה</p>

                <h2 className="mt-1 text-2xl font-extrabold text-gray-900">
                  {company}
                </h2>

                <p className="mt-1 text-sm text-gray-500">ביטוח נסיעות לחו״ל</p>
              </div>

              <div className="text-right md:text-left">
                <div className="text-sm text-gray-500">מחיר משוער</div>

                <div className="text-3xl font-extrabold text-blue-700">
                  {quote.price === null
                    ? "לא זמין"
                    : `$${quote.price.toFixed(2)}`}
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  {quote.planName} · {quote.durationDays ?? "לא ידוע"} ימי נסיעה
                  · דולר ארצות הברית
                </p>
                {quote.priceLines && (
                  <div className="mt-3 space-y-2 text-xs text-gray-600">
                    {quote.priceLines.map((line) => (
                      <div key={line.id} className="flex justify-between gap-4">
                        <span>{line.name}</span>
                        <span className="shrink-0">
                          ${line.amount.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {quote.error && (
                  <p
                    role="alert"
                    className="mt-2 text-sm font-medium text-red-700"
                  >
                    {quote.error}
                  </p>
                )}
                {quote.warnings.map((warning) => (
                  <p key={warning} className="mt-2 text-xs text-amber-700">
                    {warning}
                  </p>
                ))}
                <ClubBenefitsDetails benefits={quote.benefits} passengerCount={passengerAges.length} />
                {"sourceNote" in quote &&
                  typeof quote.sourceNote === "string" && (
                    <p className="mt-2 text-xs text-gray-500">
                      {quote.sourceNote}
                    </p>
                  )}
              </div>
            </div>
          </div>

          {/* Trip details */}
          <div className="rounded-2xl bg-white p-6 shadow-md">
            <h2 className="text-xl font-bold text-gray-900">פרטי הנסיעה</h2>
            {club && <p className="mt-3 text-sm font-bold text-gray-700">מועדון: {clubs.find((item) => item.id === club)?.name}</p>}

            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {/* Destination */}
              <div className="rounded-xl bg-gray-50 p-4">
                <div className="text-sm text-gray-500">יעד</div>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {selectedCountries.map((country) => (
                    <div
                      key={country.value}
                      className="flex items-center gap-2 rounded-lg bg-white px-2 py-1 shadow-sm"
                    >
                      <Image
                        src={`https://flagcdn.com/w80/${country.flag}.png`}
                        alt={`דגל ${country.value}`}
                        width={36}
                        height={24}
                        unoptimized
                        className="h-6 w-9 rounded object-cover"
                      />

                      <span className="font-bold text-gray-900">
                        {country.value}
                      </span>
                    </div>
                  ))}

                  {selectedCountries.length === 0 && (
                    <span className="font-bold text-gray-900">
                      {destinationName}
                    </span>
                  )}
                </div>
              </div>

              {/* Dates */}
              <div className="rounded-xl bg-gray-50 p-4 text-right">
                <div className="text-sm text-gray-500">תאריכים</div>

                <div dir="ltr" className="mt-2 font-bold text-gray-900">
                  {formatDate(departure)} - {formatDate(returnDate)}
                </div>
              </div>
            </div>
          </div>

          {/* Passengers */}
          <div className="rounded-2xl bg-white p-6 shadow-md">
            <h2 className="text-xl font-bold text-gray-900">נוסעים</h2>

            <div className="mt-5 space-y-4">
              {adults > 0 && (
                <div className="rounded-xl bg-gray-50 p-4">
                  <div className="font-bold text-gray-900">
                    {adults} מבוגרים
                  </div>

                  {adultAges.length > 0 && (
                    <div className="mt-1 text-sm text-gray-500">
                      גילאים: {adultAges.join(", ")}
                    </div>
                  )}
                </div>
              )}

              {children > 0 && (
                <div className="rounded-xl bg-gray-50 p-4">
                  <div className="font-bold text-gray-900">
                    {children} ילדים
                  </div>

                  {childAges.length > 0 && (
                    <div className="mt-1 text-sm text-gray-500">
                      גילאים: {childAges.join(", ")}
                    </div>
                  )}
                </div>
              )}

              {babies > 0 && (
                <div className="rounded-xl bg-gray-50 p-4">
                  <div className="font-bold text-gray-900">
                    {babies} תינוקות
                  </div>

                  {babyAges.length > 0 && (
                    <div className="mt-1 text-sm text-gray-500">
                      גילאים:{" "}
                      {babyAges
                        .map((age) => (age === 0 ? "פחות משנה" : "שנה"))
                        .join(", ")}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Baggage passengers */}
          {selectedAddons.includes("baggage") &&
            baggagePassengers.length > 0 && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-6 shadow-md">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🧳</span>

                  <h2 className="text-xl font-bold text-green-900">
                    כיסוי כבודה
                  </h2>
                </div>

                <p className="mt-2 text-sm text-green-700">
                  כיסוי הכבודה נבחר עבור הנוסעים הבאים:
                </p>

                <div className="mt-4 space-y-2">
                  {baggagePassengers.map((passenger) => (
                    <div
                      key={passenger}
                      className="rounded-xl bg-white px-4 py-3 font-bold text-green-900 shadow-sm"
                    >
                      🧳 {passenger}
                    </div>
                  ))}
                </div>
              </div>
            )}

          {/* Addons */}
          <div className="rounded-2xl bg-white p-6 shadow-md">
            <h2 className="text-xl font-bold text-gray-900">הרחבות שנבחרו</h2>

            {quoteInput.selectedAddons.length > 0 ? (
              <div className="mt-5 flex flex-wrap gap-3">
                {quoteInput.selectedAddons.map((addon) => (
                  <div
                    key={addon}
                    className="rounded-full bg-green-100 px-4 py-2 text-sm font-bold text-green-700"
                  >
                    ✓ {addonNames[addon] || addon}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-gray-500">לא נבחרו הרחבות</p>
            )}
            {selectedAddons.includes("extremeSports") && <p className="mt-3 text-sm text-gray-700">ספורט אתגרי: {formatDate(extremeSportsStart)} - {formatDate(extremeSportsEnd)}</p>}
            {selectedAddons.includes("ski") && <p className="mt-3 text-sm text-gray-700">סקי וספורט חורף: {formatDate(skiDatesAbsent ? departure : skiStart || "")} - {formatDate(skiDatesAbsent ? returnDate : skiEnd || "")}</p>}
            {(["removeThirdParty", "removeRescue"] as const).map((id) => {
              const indexes = passengerSelections[id] ?? (id === "removeThirdParty" ? removeThirdParty : removeRescue);
              const removed = Array.isArray(indexes) ? indexes : indexes ? passengerAges.map((_, index) => index) : [];
              return removed.length > 0 ? <p key={id} className="mt-3 text-sm text-amber-900">{id === "removeThirdParty" ? "צד ג׳" : "איתור וחילוץ"} הוסר מהבקשה לנוסעים {removed.map((index) => index + 1).join(", ")}; כיסויים במתנה מפורטים בהטבות המועדון.</p> : null;
            })}
            {passengerAddonIds.filter((id) => quoteInput.selectedAddons.includes(id) && quoteInput.passengerSelections[id]?.length).map((id) => <p key={id} className="mt-2 text-sm text-gray-700">{addonNames[id]}: נוסעים {(quoteInput.passengerSelections[id] ?? []).map((index) => index + 1).join(", ")} לפי סדר הנוסעים המוצג</p>)}
            {companyId === "passportcard" && selectedAddons.includes("passportcard:phone1600") && passengerSelections.phone1600?.length ? <p className="mt-2 text-sm text-gray-700">שדרוג טלפון עד $1,600: נוסעים {passengerSelections.phone1600.map((index) => index + 1).join(", ")}</p> : null}
          </div>

          {/* Continue */}
          <div className="rounded-2xl bg-white p-6 shadow-md">
            {!needsSportsAgent && <button
              type="button"
              onClick={() => {
                if (offerUrl) window.location.assign(offerUrl);
              }}
              disabled={!offerUrl || quote.price === null}
              className="w-full rounded-xl bg-green-500 py-4 text-lg font-bold text-white transition hover:bg-green-600 disabled:bg-gray-300"
            >
              {offerUrl ? "מעבר לאתר חברת הביטוח" : "אין קישור זמין לחברת הביטוח"}
            </button>}

            {(!offerUrl || needsSportsAgent) && <a href="/#contact" className="mt-4 block w-full rounded-xl bg-blue-700 px-4 py-3 text-center font-bold text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500">פנו לנציג להשלמת הרכישה</a>}

            {offerUrl && !needsSportsAgent && <p className="mt-3 text-center text-xs text-gray-500">
              פרטי הנסיעה והטבות המועדון אינם מועברים לאתר החברה. יש להזין אותם מחדש ולוודא זכאות, כיסויים ומחיר סופי מול החברה לפני רכישה.
            </p>}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main
          className="flex min-h-screen items-center justify-center bg-slate-50"
          dir="rtl"
        >
          <div className="text-lg font-bold text-gray-700">טוען...</div>
        </main>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
