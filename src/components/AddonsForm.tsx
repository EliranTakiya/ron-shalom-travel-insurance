
"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { coverageInsurerNames, limitedCoverages, passengerAddonIds, type PassengerAddonId, type PassengerSelections } from "@/lib/coverage-selection";
import { skiCoverageDays } from "@/lib/ski-dates";

type AddonsFormProps = {
  addons: string[];
  setAddons: (value: string[]) => void;
  passengerSelections: PassengerSelections;
  setPassengerSelections: Dispatch<SetStateAction<PassengerSelections>>;
  removeThirdParty: boolean;
  setRemoveThirdParty: (value: boolean) => void;
  removeRescue: boolean;
  setRemoveRescue: (value: boolean) => void;
  destination: string;
  departure: string;
  returnDate: string;
  extremeSportsStart: string;
  setExtremeSportsStart: (value: string) => void;
  extremeSportsEnd: string;
  setExtremeSportsEnd: (value: string) => void;
  skiStart: string;
  setSkiStart: (value: string) => void;
  skiEnd: string;
  setSkiEnd: (value: string) => void;
  adults: number;
  children: number;
  babies: number;
  adultAges: (number | null)[];
  childAges: (number | null)[];
  babyAges: (number | null)[];
  onClubMember: (params: URLSearchParams) => void;
};

const addonOptions = [
  {
    id: "cancellation",
    title: "ביטול וקיצור נסיעה",
    description: "כיסוי בהתאם לתנאי הפוליסה",
  },
  {
    id: "phone",
    title: "כיסוי לטלפון נייד",
    description: "כיסוי במקרה של גניבה או נזק",
  },
  {
    id: "baggage",
    title: "כיסוי כבודה",
    description: "כיסוי במקרה של אובדן, גניבה או נזק",
  },
  {
    id: "laptop",
    title: "טאבלט או מחשב נייד",
    description: "כיסוי עד $1,500 עם השתתפות עצמית של $100",
  },
  {
    id: "pregnancy",
    title: "הרחבת הריון",
    description: "המחיר ותנאי הזכאות משתנים לפי חברת הביטוח",
  },
  {
    id: "extremeSports",
    title: "ספורט אתגרי",
    description: "כיסוי לפעילויות ספורט אתגרי",
  },
  {
    id: "ski",
    title: "סקי וספורט חורף",
    description: "כיסוי לפעילויות סקי וספורט חורף",
  },
  {
    id: "competitiveSports",
    title: "ספורט תחרותי",
    description: "תעריף יומי, עד $20 לכל תקופת הנסיעה",
  },
  {
    id: "rentalCar",
    title: "ביטול השתתפות עצמית לרכב שכור",
    description: "כיסוי עד $1,500; ניתן לבחור ימי כיסוי",
  },
  {
    id: "medical",
    title: "מצב רפואי קיים",
    description: "הרחבה בהתאם לתנאי הפוליסה",
  },
  { id: "personalAccident", title: "תאונות אישיות", description: "בהתאם לתנאי חברת הביטוח" },
  { id: "valuableItem", title: "פריט יקר ערך", description: "בהראל נדרש גם כיסוי כבודה" },
  { id: "camera", title: "מצלמה", description: "בהתאם לתנאי חברת הביטוח" },
];

/*
const companyAddonOptions = [
  { id: "harel:valuableItem", company: "הראל", title: "פריט יקר ערך", description: "$1 ליום; נדרש גם כיסוי כבודה" },
  { id: "harel:personalAccident", company: "הראל", title: "תאונות אישיות", description: "$0.25-$1.08 ליום, עד גיל 70" },
  { id: "harel:extremeSportsAccident", company: "הראל", title: "תאונות אישיות בספורט אתגרי", description: "$0.10-$0.40 ליום, עד גיל 70" },
  { id: "harel:cancellation10k", company: "הראל", title: "ביטול/קיצור עד $10,000", description: "מחליף את רמת הכיסוי הרגילה של הראל" },
  { id: "harel:bicycle2500", company: "הראל", title: "ביטוח אופניים עד $2,500", description: "$1.33 ליום; עד 90 ימים" },
  { id: "harel:bicycle4500", company: "הראל", title: "ביטוח אופניים עד $4,500", description: "$2.46 ליום; עד 90 ימים" },
  { id: "harel:bicycle6000", company: "הראל", title: "ביטוח אופניים עד $6,000", description: "$3.30 ליום; עד 90 ימים" },
  { id: "harel:rentalCarEnhanced", company: "הראל", title: "הרחבת רכב שכור מוגדלת", description: "$26-$88 לכל התקופה; המחיר המדויק דורש בירור מול הראל" },
  { id: "clal:competitiveSports2", company: "כלל", title: "ספורט תחרותי דרגה 2", description: "$4.25 ליום" },
  { id: "phoenix:experienceTicket", company: "הפניקס", title: "כרטיסי חוויה", description: "$5 למבוטח; עד $750 לכרטיסים שלא נוצלו עקב ביטול/קיצור" },
  { id: "phoenix:camera", company: "הפניקס", title: "גניבת מצלמה", description: "$1 ליום; עד $2,000, השתתפות עצמית $100" },
  { id: "phoenix:israelMedical", company: "הפניקס", title: "הוצאות רפואיות בישראל", description: "$0.50 ליום; גבול הכיסוי לא פורסם במחירון" },
  { id: "phoenix:rentalCarJeep", company: "הפניקס", title: "רכב שכור: ג׳יפ או קרוון", description: "$15 ליום; ביטול השתתפות עצמית" },
  { id: "passportcard:valuableItem", company: "פספורטכארד", title: "פריט יקר ערך", description: "$2 ליום; עד $2,000" },
  { id: "passportcard:phone1600", company: "פספורטכארד", title: "טלפון עד $1,600", description: "$2.10 ליום; מחליף את רמת הטלפון הרגילה בפספורטכארד" },
  { id: "passportcard:laptop1500", company: "פספורטכארד", title: "מחשב/מצלמה עד $1,500", description: "$1 ליום" },
  { id: "passportcard:laptop2000", company: "פספורטכארד", title: "מחשב/מצלמה עד $2,000", description: "$1.50 ליום" },
  { id: "passportcard:personalAccident", company: "פספורטכארד", title: "תאונות אישיות", description: "$0.75 ליום; עד $50,000, עד גיל 75" },
  { id: "passportcard:operationalCancellation", company: "פספורטכארד", title: "ביטול עקב פעילות מבצעית", description: "$0.50 ליום; למשרתי כוחות הביטחון בלבד" },
  { id: "direct:tripShortening", company: "ביטוח ישיר", title: "קיצור נסיעה עד $5,000", description: "$0.32-$0.83 ליום לפי גיל" },
  { id: "direct:basicUpgrade", company: "ביטוח ישיר", title: "שדרוג רובד בסיסי", description: "$0.15-$0.51 ליום לפי גיל" },
  { id: "direct:specialPreexistingCondition", company: "ביטוח ישיר", title: "מצב רפואי קודם מיוחד", description: "תעריף לפי גיל ויעד; נדרש אימות תנאי כיסוי" },
];

const exclusiveAddonGroups = [
  ["harel:bicycle2500", "harel:bicycle4500", "harel:bicycle6000"],
  ["passportcard:laptop1500", "passportcard:laptop2000"],
];
*/

export default function AddonsForm({
  addons,
  setAddons,
  passengerSelections: savedPassengerSelections,
  setPassengerSelections,
  removeThirdParty,
  setRemoveThirdParty,
  removeRescue,
  setRemoveRescue,
  destination,
  departure,
  returnDate,
  extremeSportsStart,
  setExtremeSportsStart,
  extremeSportsEnd,
  setExtremeSportsEnd,
  skiStart,
  setSkiStart,
  skiEnd,
  setSkiEnd,
  adults,
  children,
  babies,
  adultAges,
  childAges,
  babyAges,
  onClubMember,
}: AddonsFormProps) {
  const router = useRouter();

  const [showClubQuestion, setShowClubQuestion] = useState(false);
  const [showBaggageNotice, setShowBaggageNotice] = useState(false);
  const [showBaggagePassenger, setShowBaggagePassenger] = useState(false);
  const [activeSport, setActiveSport] = useState<"extremeSports" | "ski" | null>(null);
  const [limitedNotice, setLimitedNotice] = useState<string | null>(null);
  const [passengerDialog, setPassengerDialog] = useState<PassengerAddonId | null>(null);
  const [removalDialog, setRemovalDialog] = useState<"removeThirdParty" | "removeRescue" | null>(null);
  const [removalDraft, setRemovalDraft] = useState<number[]>([]);
  const passengerSelections: PassengerSelections = adults + children + babies === 1
    ? { ...savedPassengerSelections, ...Object.fromEntries(passengerAddonIds.filter((id) => addons.includes(id)).map((id) => [id, [0]])) }
    : savedPassengerSelections;
  const [sportsCalendarMonth, setSportsCalendarMonth] = useState(() => new Date());
  const [sportsRangeStep, setSportsRangeStep] = useState<"start" | "end">("start");
  const sportsStart = activeSport === "ski" ? skiStart : extremeSportsStart;
  const sportsEnd = activeSport === "ski" ? skiEnd : extremeSportsEnd;
  const setSportsStart = activeSport === "ski" ? setSkiStart : setExtremeSportsStart;
  const setSportsEnd = activeSport === "ski" ? setSkiEnd : setExtremeSportsEnd;
  const validSkiRange = !!skiStart && !!skiEnd && skiCoverageDays(departure, returnDate, skiStart, skiEnd) !== null;

  const weekDays = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];
  const monthNames = [
    "ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני",
    "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר",
  ];

  const formatDateValue = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  const getSportsCalendarDays = () => {
    const year = sportsCalendarMonth.getFullYear();
    const month = sportsCalendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return [
      ...Array.from({ length: firstWeekday }, () => null),
      ...Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1)),
    ];
  };

  const previousSportsMonth = () => {
    const previous = new Date(sportsCalendarMonth.getFullYear(), sportsCalendarMonth.getMonth() - 1, 1);
    const firstTripMonth = departure ? new Date(Number(departure.slice(0, 4)), Number(departure.slice(5, 7)) - 1, 1) : null;
    if (!firstTripMonth || previous >= firstTripMonth) setSportsCalendarMonth(previous);
  };

  const nextSportsMonth = () => {
    const next = new Date(sportsCalendarMonth.getFullYear(), sportsCalendarMonth.getMonth() + 1, 1);
    const lastTripMonth = returnDate ? new Date(Number(returnDate.slice(0, 4)), Number(returnDate.slice(5, 7)) - 1, 1) : null;
    if (!lastTripMonth || next <= lastTripMonth) setSportsCalendarMonth(next);
  };

  const selectSportsDate = (date: Date) => {
    const value = formatDateValue(date);
    if (sportsRangeStep === "start") {
      setSportsStart(value);
      setSportsEnd("");
      setSportsRangeStep("end");
      return;
    }
    if (value < sportsStart) {
      setSportsStart(value);
      setSportsEnd("");
      return;
    }
    setSportsEnd(value);
    setSportsRangeStep("start");
  };

  // עכשיו אפשר לבחור כמה נוסעים לכבודה
  const [baggagePassengers, setBaggagePassengers] = useState<string[]>([]);

  useEffect(() => {
    const tripStart = departure ? new Date(`${departure}T00:00:00`) : new Date();
    setSportsCalendarMonth(new Date(tripStart.getFullYear(), tripStart.getMonth(), 1));
  }, [departure, returnDate]);

  const toggleAddon = (id: string) => {
    if (addons.includes(id)) {
      setAddons(addons.filter((addon) => addon !== id));

      if (passengerAddonIds.includes(id as PassengerAddonId)) {
        setPassengerSelections((current) => ({ ...current, [id]: [] }));
        setPassengerDialog(null);
      }
      if (id === "baggage") {
        setBaggagePassengers([]);
        setShowBaggagePassenger(false);
        setShowBaggageNotice(false);
      }

      if (id === "extremeSports" || id === "ski") {
        setActiveSport(null);
        if (id === "ski") { setSkiStart(""); setSkiEnd(""); }
      }

      return;
    }

    setAddons([...addons, id]);

    if (passengerAddonIds.includes(id as PassengerAddonId)) {
      if (adults + children + babies === 1) {
        setPassengerSelections((current) => ({ ...current, [id]: [0] }));
      } else {
        setPassengerDialog(id as PassengerAddonId);
      }
    }
    if (limitedCoverages[id]) setLimitedNotice(id);

    if (id === "extremeSports" || id === "ski") {
      if (id === "ski") { setSkiStart(departure); setSkiEnd(returnDate); }
      else { setExtremeSportsStart(departure); setExtremeSportsEnd(returnDate); }
        const tripStart = departure ? new Date(`${departure}T00:00:00`) : new Date();
        setSportsCalendarMonth(new Date(tripStart.getFullYear(), tripStart.getMonth(), 1));
        setSportsRangeStep("start");
      setActiveSport(id);
    }
  };

  const canCompare =
    destination !== "" &&
    departure !== "" &&
    returnDate !== "" &&
    adults > 0 &&
    adultAges.length === adults &&
    adultAges.every((age) => age !== null) &&
    childAges.length === children &&
    childAges.every((age) => age !== null) &&
    babyAges.length === babies &&
    babyAges.every((age) => age !== null) &&
    (!addons.includes("ski") || validSkiRange) &&
    (!addons.includes("extremeSports") || (
      extremeSportsStart >= departure &&
      extremeSportsEnd <= returnDate &&
      extremeSportsEnd >= extremeSportsStart
    ));

  const handleBaggageNoticeConfirm = () => {
    setShowBaggageNotice(false);
    setShowBaggagePassenger(true);
  };

  const openRemoval = (id: "removeThirdParty" | "removeRescue") => {
    const legacy = id === "removeThirdParty" ? removeThirdParty : removeRescue;
    setRemovalDraft(savedPassengerSelections[id] ?? (legacy ? Array.from({ length: adults + children + babies }, (_, index) => index) : []));
    setRemovalDialog(id);
  };

  const getPassengerOptions = () => {
    const passengers: string[] = [];

    for (let i = 0; i < adults; i++) {
      const age = adultAges[i];

      passengers.push(
        age !== null
          ? `מבוגר ${i + 1} — גיל ${age}`
          : `מבוגר ${i + 1}`
      );
    }

    for (let i = 0; i < children; i++) {
      const age = childAges[i];

      passengers.push(
        age !== null
          ? `ילד ${i + 1} — גיל ${age}`
          : `ילד ${i + 1}`
      );
    }

    for (let i = 0; i < babies; i++) {
      const age = babyAges[i];

      let ageText = "";

      if (age === 0) {
        ageText = "פחות משנה";
      } else if (age === 1) {
        ageText = "שנה";
      }

      passengers.push(
        ageText
          ? `תינוק ${i + 1} — ${ageText}`
          : `תינוק ${i + 1}`
      );
    }

    return passengers;
  };

  const toggleBaggagePassenger = (passenger: string) => {
    setBaggagePassengers((current) => {
      if (current.includes(passenger)) {
        return current.filter((item) => item !== passenger);
      }

      return [...current, passenger];
    });
  };

  const buildResultsParams = () => new URLSearchParams({
      destination,
      departure,
      returnDate,

      adults: adults.toString(),
      children: children.toString(),
      babies: babies.toString(),

      adultAges: adultAges
        .map((age) => age?.toString() ?? "")
        .join(","),

      childAges: childAges
        .map((age) => age?.toString() ?? "")
        .join(","),

      babyAges: babyAges
        .map((age) => age?.toString() ?? "")
        .join(","),

      addons: addons.join(","),
      extremeSportsStart,
      extremeSportsEnd,
      skiStart,
      skiEnd,
      removeThirdParty: removeThirdParty.toString(),
      removeRescue: removeRescue.toString(),

      // כל הנוסעים שנבחרו לכבודה
      baggagePassengers: (passengerSelections.baggage ?? []).map((index) => getPassengerOptions()[index]).filter(Boolean).join("|"),
      ...Object.fromEntries(passengerAddonIds.map((id) => [`${id}PassengerIndexes`, (passengerSelections[id] ?? []).join(",")])),
      ...Object.fromEntries((["removeRescue", "removeThirdParty"] as const).flatMap((id) => savedPassengerSelections[id] === undefined ? [] : [[`${id}PassengerIndexes`, savedPassengerSelections[id].join(",")]])),
    });

  const handleCompare = () => {
    if (!canCompare) return;

    const missingPassengerAddon = passengerAddonIds.find((id) => addons.includes(id) && !passengerSelections[id]?.length);
    if (missingPassengerAddon) {
      setPassengerDialog(missingPassengerAddon);
      return;
    }

    setShowClubQuestion(true);
  };

  const handleClubYes = () => {
    setShowClubQuestion(false);
    onClubMember(buildResultsParams());
  };

  const handleClubNo = () => {
    setShowClubQuestion(false);
    router.push(`/results/?${buildResultsParams().toString()}`);
  };

  const passengerOptions = getPassengerOptions();

  return (
    <>
      <div className="mt-6 rounded-2xl bg-white p-6 pb-28 shadow-xl">
        <h2 className="text-2xl font-bold text-gray-900">
          הרחבות ביטוח
        </h2>

        <p className="mt-2 text-gray-500">
          בחר את הכיסויים שחשובים לך
        </p>

        <section className="mt-5 border-b-2 border-slate-200 pb-8" aria-labelledby="base-coverage-title">
          <h3 id="base-coverage-title" className="text-lg font-bold text-gray-900">
            כיסויי בסיס
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            אפשר להסיר כיסויים ולחשב מחדש את ההצעות לפי תנאי כל חברה
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <button
              type="button"
              aria-pressed={removeThirdParty || (savedPassengerSelections.removeThirdParty?.length ?? 0) > 0}
              onClick={() => openRemoval("removeThirdParty")}
              className={`rounded-xl border-2 p-4 text-right transition ${
                removeThirdParty || (savedPassengerSelections.removeThirdParty?.length ?? 0) > 0
                  ? "border-amber-500 bg-amber-50"
                  : "border-gray-200 bg-white hover:border-blue-300"
              }`}
            >
              <span className="block font-bold text-gray-900">
                {removeThirdParty || (savedPassengerSelections.removeThirdParty?.length ?? 0) > 0 ? "✓ הסר צד ג׳" : "צד ג׳ כלול"}
              </span>
              <span className="mt-1 block text-sm text-gray-500">
                החיסכון יחול רק בחברות שגובות תשלום עבור הכיסוי.
              </span>
            </button>
            <button
              type="button"
              aria-pressed={removeRescue || (savedPassengerSelections.removeRescue?.length ?? 0) > 0}
              onClick={() => openRemoval("removeRescue")}
              className={`rounded-xl border-2 p-4 text-right transition ${
                removeRescue || (savedPassengerSelections.removeRescue?.length ?? 0) > 0
                  ? "border-amber-500 bg-amber-50"
                  : "border-gray-200 bg-white hover:border-blue-300"
              }`}
            >
              <span className="block font-bold text-gray-900">
                {removeRescue || (savedPassengerSelections.removeRescue?.length ?? 0) > 0 ? "✓ הסר איתור וחילוץ" : "איתור וחילוץ כלול"}
              </span>
              <span className="mt-1 block text-sm text-gray-500">
                המחיר יופחת לפי הסכום שכל חברה מייחסת לכיסוי.
              </span>
            </button>
          </div>
        </section>

        <section className="mt-7 border-t border-slate-200 pt-6" aria-labelledby="paid-addons-title">
          <h3 id="paid-addons-title" className="text-lg font-bold text-gray-900">
            הרחבות בתוספת תשלום
          </h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {addonOptions.map((addon) => {
            const selected = addons.includes(addon.id);

            return (
              <button
                key={addon.id}
                type="button"
                onClick={() => toggleAddon(addon.id)}
                className={`rounded-xl border-2 p-4 text-right transition ${
                  selected
                    ? "border-green-500 bg-green-50"
                    : "border-gray-200 bg-white hover:border-blue-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                      selected
                        ? "border-green-500 bg-green-500 text-white"
                        : "border-gray-300"
                    }`}
                  >
                    {selected && "✓"}
                  </div>

                  <div>
                    <div className="font-bold text-gray-900">
                      {addon.title}
                    </div>

                    <div className="mt-1 text-sm text-gray-500">
                      {addon.description}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {addons.includes("extremeSports") && activeSport !== "extremeSports" && (
          <button
            type="button"
            onClick={() => { setSportsRangeStep("start"); setActiveSport("extremeSports"); }}
            className="mt-3 text-sm font-semibold text-blue-700 underline"
          >
            שינוי תאריכי כיסוי לספורט אתגרי
          </button>
        )}
        {addons.includes("ski") && activeSport !== "ski" && (
          <button type="button" onClick={() => { setSportsRangeStep("start"); setActiveSport("ski"); }} className="mt-3 block text-sm font-semibold text-blue-700 underline">
            שינוי תאריכי כיסוי לסקי וספורט חורף
          </button>
        )}
        {addons.includes("ski") && !validSkiRange && (
          <p role="alert" className="mt-2 text-sm font-medium text-red-700">יש לבחור טווח סקי תקין בתוך תאריכי הנסיעה.</p>
        )}
        {addons.includes("extremeSports") && !canCompare && extremeSportsStart && extremeSportsEnd && (
          <p role="alert" className="mt-2 text-sm font-medium text-red-700">יש לבחור טווח ספורט אתגרי תקין בתוך תאריכי הנסיעה.</p>
        )}

        {/*
        <h3 className="mt-8 text-lg font-bold text-gray-900">
          הרחבות מיוחדות לפי חברה
        </h3>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {companyAddonOptions.map((addon) => {
            const selected = addons.includes(addon.id);

            return (
              <button
                key={addon.id}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleAddon(addon.id)}
                className={`rounded-xl border-2 p-4 text-right transition ${
                  selected
                    ? "border-green-500 bg-green-50"
                    : "border-gray-200 bg-white hover:border-blue-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                      selected
                        ? "border-green-500 bg-green-500 text-white"
                        : "border-gray-300"
                    }`}
                  >
                    {selected && "✓"}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-blue-700">{addon.company}</div>
                    <div className="mt-1 font-bold text-gray-900">{addon.title}</div>
                    <div className="mt-1 text-sm text-gray-500">{addon.description}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        */}
        </section>

        {passengerAddonIds.filter((id) => addons.includes(id) && passengerSelections[id]?.length).map((id) => (
          <div key={id} className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4">
            <div className="font-bold text-green-900">{addonOptions.find((option) => option.id === id)?.title}: {(passengerSelections[id] ?? []).map((index) => passengerOptions[index]).filter(Boolean).join(", ")}</div>
            {passengerOptions.length > 1 && <button type="button" className="mt-2 text-sm font-bold text-blue-700 underline" onClick={() => setPassengerDialog(id)}>שינוי מבוטחים</button>}
          </div>
        ))}

        {/* הצגת המבוטחים שאליהם משויכת הכבודה */}
        {addons.includes("baggage") &&
          baggagePassengers.length > 0 && (
            <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4">
              <div className="text-sm font-medium text-green-700">
                הרחבת כבודה משויכת ל:
              </div>

              <div className="mt-2 space-y-1">
                {baggagePassengers.map((passenger) => (
                  <div
                    key={passenger}
                    className="font-bold text-green-900"
                  >
                    🧳 {passenger}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowBaggagePassenger(true)}
                className="mt-3 text-sm font-bold text-blue-600 underline hover:text-blue-800"
              >
                שינוי מבוטחים
              </button>
            </div>
          )}

        <div className="mt-6 rounded-xl bg-blue-50 p-4 text-center">
          <span className="font-bold text-blue-800">
            נבחרו {addons.length} הרחבות
          </span>
        </div>
      </div>

      {/* כפתור השוואה Sticky */}
      {canCompare && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/95 p-3 shadow-[0_-4px_20px_rgba(0,0,0,0.12)] backdrop-blur">
          <button
            type="button"
            onClick={handleCompare}
            className="mx-auto block w-full max-w-5xl rounded-xl bg-green-600 py-4 text-lg font-bold text-white transition hover:bg-green-700"
          >
            השווה לי ביטוחים →
          </button>
        </div>
      )}

      {/* פופאפ - הודעה חשובה לגבי כבודה */}
      {limitedNotice && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/60 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="limited-coverage-title" className="w-full max-w-md rounded-xl bg-white p-6 text-center shadow-xl">
            <h3 id="limited-coverage-title" className="text-xl font-bold">שים לב</h3>
            <p className="mt-4 text-gray-700">לפי המידע במערכת, {limitedCoverages[limitedNotice].insurers.length} חברות מציעות את הכיסוי {limitedCoverages[limitedNotice].name}: {limitedCoverages[limitedNotice].insurers.map((id) => coverageInsurerNames[id]).join(", ")}. במסך התוצאות יוצגו תחילה הצעות מהחברות שמבטחות את הכיסוי, ולאחריהן הצעות ללא הכיסוי.</p>
            <button type="button" onClick={() => setLimitedNotice(null)} className="mt-6 w-full rounded-lg bg-blue-700 px-4 py-3 font-bold text-white">הראה במסך התוצאות</button>
          </section>
        </div>
      )}
      {passengerDialog && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="passenger-selection-title" className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <h3 id="passenger-selection-title" className="text-xl font-bold">עבור אילו מבוטחים? {addonOptions.find((option) => option.id === passengerDialog)?.title}</h3>
            <label className="mt-4 flex items-center gap-3 rounded-lg border p-3 font-bold"><input type="checkbox" checked={passengerOptions.length > 0 && passengerOptions.every((_, index) => (passengerSelections[passengerDialog] ?? []).includes(index))} onChange={(event) => setPassengerSelections((current) => ({ ...current, [passengerDialog]: event.target.checked ? passengerOptions.map((_, index) => index) : [] }))} /> כל הנוסעים</label>
            <div className="mt-4 space-y-2">
              {passengerOptions.map((passenger, index) => {
                const selected = (passengerSelections[passengerDialog] ?? []).includes(index);
                return <button key={passenger} type="button" aria-pressed={selected} onClick={() => setPassengerSelections((current) => ({ ...current, [passengerDialog]: selected ? (current[passengerDialog] ?? []).filter((item) => item !== index) : [...(current[passengerDialog] ?? []), index] }))} className={`w-full rounded-lg border-2 p-3 text-right ${selected ? "border-green-500 bg-green-50" : "border-gray-200"}`}>{selected ? "✓ " : ""}{passenger}</button>;
              })}
            </div>
            <button type="button" disabled={!passengerSelections[passengerDialog]?.length} onClick={() => setPassengerDialog(null)} className="mt-5 w-full rounded-lg bg-green-600 p-3 font-bold text-white disabled:bg-gray-300">אישור בחירה</button>
            <button type="button" onClick={() => { if (!passengerSelections[passengerDialog]?.length) setAddons(addons.filter((id) => id !== passengerDialog)); setPassengerDialog(null); }} className="mt-2 w-full rounded-lg border p-3">ביטול</button>
          </section>
        </div>
      )}
      {removalDialog && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="removal-selection-title" className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
            <h3 id="removal-selection-title" className="text-xl font-bold">למי להסיר {removalDialog === "removeRescue" ? "איתור וחילוץ" : "צד ג׳"}?</h3>
            <label className="mt-4 flex items-center gap-3 rounded-lg border p-3 font-bold"><input type="checkbox" checked={passengerOptions.length > 0 && passengerOptions.every((_, index) => removalDraft.includes(index))} onChange={(event) => setRemovalDraft(event.target.checked ? passengerOptions.map((_, index) => index) : [])} /> כל הנוסעים</label>
            <div className="mt-4 space-y-2">
              {passengerOptions.map((passenger, index) => <label key={passenger} className="flex items-center gap-3 rounded-lg border p-3"><input type="checkbox" checked={removalDraft.includes(index)} onChange={(event) => setRemovalDraft(event.target.checked ? [...removalDraft, index] : removalDraft.filter((item) => item !== index))} /> {passenger}</label>)}
            </div>
            <button type="button" onClick={() => { setPassengerSelections((current) => ({ ...current, [removalDialog]: removalDraft })); if (removalDialog === "removeRescue") setRemoveRescue(false); else setRemoveThirdParty(false); setRemovalDialog(null); }} className="mt-5 w-full rounded-lg bg-green-600 p-3 font-bold text-white">אישור בחירה</button>
            <button type="button" onClick={() => setRemovalDialog(null)} className="mt-2 w-full rounded-lg border p-3">ביטול</button>
          </section>
        </div>
      )}
      {showBaggageNotice && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowBaggageNotice(false)}
        >
          <div
            dir="rtl"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-3xl">
              🧳
            </div>

            <h3 className="mt-4 text-center text-2xl font-extrabold text-gray-900">
              שים לב
            </h3>

            <p className="mt-4 text-center text-lg leading-8 text-gray-700">
              בהרחבת כיסוי כבודה,
              <br />
              <span className="font-extrabold text-gray-900">
                חובה לקשר את המזוודה למבוטח עצמו.
              </span>
            </p>

            <p className="mt-3 text-center text-sm leading-6 text-gray-500">
              בשלב הבא ניתן לבחור עבור איזה מבוטח או מבוטחים
              נרכשת הרחבת הכבודה.
            </p>

            <button
              type="button"
              onClick={handleBaggageNoticeConfirm}
              className="mt-6 w-full rounded-xl bg-blue-600 py-4 text-lg font-bold text-white transition hover:bg-blue-700"
            >
              הבנתי
            </button>
          </div>
        </div>
      )}

      {/* בחירת המבוטחים לכבודה */}
      {showBaggagePassenger && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowBaggagePassenger(false)}
        >
          <div
            dir="rtl"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-3xl">
              🧳
            </div>

            <h3 className="mt-4 text-center text-2xl font-extrabold text-gray-900">
              עבור איזה מבוטחים?
            </h3>

            <p className="mt-2 text-center text-gray-500">
              ניתן לבחור מבוטח אחד או כמה מבוטחים
            </p>

            <div className="mt-6 space-y-3">
              {passengerOptions.map((passenger) => {
                const selected =
                  baggagePassengers.includes(passenger);

                return (
                  <button
                    key={passenger}
                    type="button"
                    onClick={() =>
                      toggleBaggagePassenger(passenger)
                    }
                    className={`w-full rounded-xl border-2 p-4 text-right font-bold transition ${
                      selected
                        ? "border-green-500 bg-green-50 text-green-800"
                        : "border-gray-200 bg-white text-gray-800 hover:border-blue-400 hover:bg-blue-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{passenger}</span>

                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-md border-2 ${
                          selected
                            ? "border-green-500 bg-green-500 text-white"
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {selected && "✓"}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                if (baggagePassengers.length === 0) return;

                setShowBaggagePassenger(false);
              }}
              disabled={baggagePassengers.length === 0}
              className={`mt-5 w-full rounded-xl py-3 font-bold transition ${
                baggagePassengers.length > 0
                  ? "bg-green-600 text-white hover:bg-green-700"
                  : "cursor-not-allowed bg-gray-200 text-gray-400"
              }`}
            >
              אישור בחירה
            </button>

            <button
              type="button"
              onClick={() => setShowBaggagePassenger(false)}
              className="mt-3 w-full rounded-xl border-2 border-gray-200 bg-white py-3 font-bold text-gray-700 transition hover:bg-gray-50"
            >
              ביטול
            </button>
          </div>
        </div>
      )}

      {activeSport && addons.includes(activeSport) && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="extreme-sports-dates-title"
            dir="rtl"
            className="max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h3 id="extreme-sports-dates-title" className="text-center text-xl font-bold text-gray-900">
              {activeSport === "ski" ? "תאריכי כיסוי לסקי וספורט חורף" : "תאריכי כיסוי לספורט אתגרי"}
            </h3>
            <p className="mt-2 text-center text-sm text-gray-600">
              בחרו את התקופה שבה תרצו את הכיסוי. {activeSport === "extremeSports" && "בפספורטכארד התעריף מחושב לכל הנסיעה."}
            </p>
            <div className="mx-auto mt-5 max-w-sm rounded-2xl border border-gray-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={nextSportsMonth}
                  aria-label="החודש הבא"
                  className="rounded-lg px-3 py-2 text-xl text-gray-600 hover:bg-gray-100"
                >
                  ←
                </button>
                <div className="text-lg font-bold text-gray-900">
                  {monthNames[sportsCalendarMonth.getMonth()]} {sportsCalendarMonth.getFullYear()}
                </div>
                <button
                  type="button"
                  onClick={previousSportsMonth}
                  aria-label="החודש הקודם"
                  className="rounded-lg px-3 py-2 text-xl text-gray-600 hover:bg-gray-100"
                >
                  →
                </button>
              </div>
              <div className="mb-3 rounded-xl bg-blue-50 p-2 text-center text-sm text-blue-800">
                {sportsRangeStep === "start" ? "בחרו תאריך התחלה" : "עכשיו בחרו תאריך סיום"}
              </div>
              <div className="mb-1 grid grid-cols-7">
                {weekDays.map((day) => (
                  <div key={day} className="py-2 text-center text-xs font-bold text-gray-400">{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {getSportsCalendarDays().map((date, index) => {
                  if (!date) return <div key={`empty-${index}`} className="h-10" />;
                  const value = formatDateValue(date);
                  const disabled = value < departure || value > returnDate;
                  const isStart = value === sportsStart;
                  const isEnd = value === sportsEnd;
                  const inRange = sportsStart && sportsEnd && value > sportsStart && value < sportsEnd;
                  return (
                    <button
                      key={value}
                      type="button"
                      disabled={disabled}
                      onClick={() => selectSportsDate(date)}
                      className={`flex h-10 w-full items-center justify-center rounded-lg text-sm transition ${
                        disabled
                          ? "cursor-not-allowed text-gray-300"
                          : isStart || isEnd
                            ? "bg-blue-600 font-bold text-white ring-2 ring-blue-300"
                            : inRange
                              ? "bg-blue-100 text-blue-800"
                              : "text-gray-700 hover:bg-blue-50"
                      }`}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
              {sportsStart && sportsEnd && (
                <p className="mt-3 text-center text-sm font-medium text-gray-700">
                  {sportsStart} — {sportsEnd}
                </p>
              )}
            </div>
            {(!sportsStart || !sportsEnd || skiCoverageDays(departure, returnDate, sportsStart, sportsEnd) === null) && (
              <p role="alert" className="mt-3 text-sm font-medium text-red-700">
                יש לבחור טווח תקין בתוך תאריכי הנסיעה.
              </p>
            )}
            <div className="mt-6 grid gap-3">
              <button
                type="button"
                disabled={!sportsStart || !sportsEnd || skiCoverageDays(departure, returnDate, sportsStart, sportsEnd) === null}
                onClick={() => setActiveSport(null)}
                className="w-full rounded-xl bg-green-600 py-3 font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                אישור תאריכים
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddons(addons.filter((addon) => addon !== activeSport));
                  if (activeSport === "ski") { setSkiStart(""); setSkiEnd(""); }
                  setActiveSport(null);
                }}
                className="w-full rounded-xl border-2 border-gray-200 bg-white py-3 font-bold text-gray-700 transition hover:bg-gray-50"
              >
                ביטול ההרחבה
              </button>
            </div>
          </section>
        </div>
      )}

      {/* חלונית חבר מועדון */}
      {showClubQuestion && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div
            dir="rtl"
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setShowClubQuestion(false)}
              className="absolute right-4 top-4 rounded-lg px-2 py-1 text-sm font-bold text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
            >
              סגור
            </button>
            <h3 className="text-center text-2xl font-bold text-gray-900">
              חבר מועדון
            </h3>

            <p className="mt-4 text-center text-lg text-gray-700">
              האם יש ברשותך כרטיס חבר מועדון לצורך הנחה?
            </p>

            <div className="mt-6 grid gap-3">
              <button
                type="button"
                onClick={handleClubYes}
                className="w-full rounded-xl bg-green-600 py-4 text-lg font-bold text-white transition hover:bg-green-700"
              >
                כן, יש לי כרטיס מועדון
              </button>

              <button
                type="button"
                onClick={handleClubNo}
                className="w-full rounded-xl border-2 border-gray-200 bg-white py-4 text-lg font-bold text-gray-700 transition hover:border-gray-300 hover:bg-gray-50"
              >
                לא, אין לי
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

