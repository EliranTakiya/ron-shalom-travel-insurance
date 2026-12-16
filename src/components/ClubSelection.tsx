"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { clubs, writeClubs, type ClubChoice } from "@/lib/club-selection";
import type { ClubId } from "@/lib/club-benefits";

export default function ClubSelection({
  tripParams,
  onBack,
}: {
  tripParams: string;
  onBack: () => void;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<ClubId[]>([]);
  const [answers, setAnswers] = useState<Partial<Record<ClubId, boolean>>>({});
  const [questionIndex, setQuestionIndex] = useState<number | null>(null);
  const [missingAdult, setMissingAdult] = useState(false);
  const questions = selected.filter((id) => ["teachers", "hitechzone", "elal"].includes(id));
  const club = questionIndex === null ? null : questions[questionIndex];
  const question =
    club === "teachers"
      ? "האם תרכשו את הביטוח באמצעות כרטיס מועדון ארגון המורים?"
      : club === "hitechzone"
        ? "האם יש ברשותכם כרטיס כאל של הייטקזון?"
        : club === "elal"
          ? "קבלת ההטבה מותנית ברכישת כרטיס טיסה מאל על. האם להשתמש בהטבה?"
          : "";
  const submit = (values: Partial<Record<ClubId, boolean>>) => {
    if (!tripParams) return;
    const params = new URLSearchParams(tripParams);
    const choices: ClubChoice[] = selected.map((id) => ({
      club: id,
      flags: id === "teachers" ? { clubCardConfirmed: values[id] }
        : id === "hitechzone" ? { calConfirmed: values[id] }
          : id === "elal" ? { elalEligible: values[id] } : {},
    }));
    writeClubs(params, choices);
    router.push(`/results/?${params.toString()}`);
  };
  const respond = (value: boolean) => {
    if (questionIndex === null || !club) return;
    const next = { ...answers, [club]: value };
    setAnswers(next);
    if (questionIndex + 1 < questions.length) setQuestionIndex(questionIndex + 1);
    else {
      setQuestionIndex(null);
      submit(next);
    }
  };
  return (
    <div id="club-member" className="scroll-mt-24 pb-36">
      <h3 className="text-xl font-bold text-gray-900">בחירת מועדון</h3>
      <fieldset className="mt-5">
        <legend className="font-medium text-gray-700">בחרו את כל המועדונים שבהם אתם חברים</legend>
        <div className="mt-3 grid grid-cols-2 gap-2">
        {clubs.map((item) => (
          <label key={item.id} className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg border border-gray-300 bg-white px-2 py-2 text-sm sm:gap-3 sm:p-3 sm:text-base">
            <input className="shrink-0" type="checkbox" checked={selected.includes(item.id)} onChange={(event) => {
              const next = event.target.checked ? [...selected, item.id] : selected.filter((id) => id !== item.id);
              setSelected(next);
              window.dispatchEvent(new CustomEvent("club-selection-updated", { detail: next.length > 0 }));
              setAnswers({});
            }} />
            <span className="min-w-0 [overflow-wrap:anywhere]">{item.name}</span>
          </label>
        ))}
        </div>
      </fieldset>
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/95 p-3 shadow-[0_-4px_20px_rgba(0,0,0,0.12)] backdrop-blur">
        <div className="mx-auto grid w-full max-w-5xl gap-2">
          <button
            type="button"
            disabled={!tripParams}
            onClick={() => {
              const params = new URLSearchParams(tripParams);
              const adultAges = (params.get("adultAges") ?? "").split(",").filter(Boolean).map(Number);
              if (selected.includes("teachers") && !adultAges.some((age) => Number.isInteger(age) && age >= 18)) {
                setMissingAdult(true);
                return;
              }
              setAnswers({});
              if (questions.length) setQuestionIndex(0);
              else submit({});
            }}
            className="w-full rounded-xl bg-green-600 py-4 text-lg font-bold text-white transition hover:bg-green-700 disabled:bg-gray-300"
          >
            הצג הצעות ביטוח
          </button>
          <button
            type="button"
            onClick={onBack}
            className="w-full rounded-xl border border-gray-300 bg-white py-3 font-bold"
          >
            חזרה להרחבות
          </button>
        </div>
      </div>
      {missingAdult && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="teacher-adult-title" className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 id="teacher-adult-title" className="text-lg font-bold">נדרש בגיר בעל כרטיס</h3>
            <p className="mt-3 text-gray-700">כדי לקבל הצעה עם הטבת ארגון המורים, אחד הנוסעים חייב להיות בגיר בעל כרטיס.</p>
            <button type="button" onClick={() => setMissingAdult(false)} className="mt-5 w-full rounded-lg bg-blue-700 p-3 font-bold text-white">הבנתי</button>
          </section>
        </div>
      )}
      {questionIndex !== null && club && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="club-question"
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
          >
            <h3 id="club-question" className="text-lg font-bold">
              {question}
            </h3>
            {club === "elal" && (
              <p className="mt-2 text-sm text-gray-600">
                האישור הוא הצהרה בלבד. תנאי הטיסה והזכאות חייבים אימות מול חברת
                הביטוח.
              </p>
            )}
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => respond(true)}
                className="flex-1 rounded-lg bg-green-600 p-3 font-bold text-white"
              >
                כן
              </button>
              <button
                type="button"
                onClick={() => respond(false)}
                className="flex-1 rounded-lg border border-gray-300 p-3 font-bold"
              >
                לא
              </button>
            </div>
            <button
              type="button"
              onClick={() => setQuestionIndex(null)}
              className="mt-3 w-full p-2 text-sm underline"
            >
              חזרה לבחירת מועדון
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
