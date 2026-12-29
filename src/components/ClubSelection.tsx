"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "@/components/club-selection.module.css";
import type { ClubId } from "@/lib/club-benefits";
import { type ClubChoice, clubs, writeClubs } from "@/lib/club-selection";

const STORAGE_KEY = "ron-shalom-club-selection";
const questionClubIds: ClubId[] = ["teachers", "hitechzone", "elal"];

type Answers = Partial<Record<ClubId, boolean>>;

type SavedSelection = {
  selected?: unknown;
  answers?: unknown;
  noClub?: unknown;
};

export default function ClubSelection({
  tripParams,
  onBack,
}: {
  tripParams: string;
  onBack: () => void;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<ClubId[]>([]);
  const [answers, setAnswers] = useState<Answers>({});
  const [noClub, setNoClub] = useState(false);
  const [questionIndex, setQuestionIndex] = useState<number | null>(null);
  const [missingAdult, setMissingAdult] = useState(false);
  const [restored, setRestored] = useState(false);
  const questions = selected.filter((id) => questionClubIds.includes(id));
  const canContinue = Boolean(tripParams && (selected.length || noClub));
  const club =
    questionIndex === null ? null : (questions[questionIndex] ?? null);
  const question =
    club === "teachers"
      ? "האם תרכשו את הביטוח באמצעות כרטיס מועדון ארגון המורים?"
      : club === "hitechzone"
        ? "האם יש ברשותכם כרטיס כאל של הייטקזון?"
        : club === "elal"
          ? "קבלת ההטבה מותנית ברכישת כרטיס טיסה מאל על. האם להשתמש בהטבה?"
          : "";

  useEffect(() => {
    try {
      const saved = JSON.parse(
        sessionStorage.getItem(STORAGE_KEY) ?? "null",
      ) as SavedSelection | null;
      if (saved) {
        const validClubs = new Set(clubs.map((item) => item.id));
        const savedClubs = Array.isArray(saved.selected)
          ? saved.selected.filter(
              (id): id is ClubId =>
                typeof id === "string" && validClubs.has(id as ClubId),
            )
          : [];
        const savedAnswers =
          saved.answers && typeof saved.answers === "object"
            ? Object.fromEntries(
                Object.entries(saved.answers).filter(
                  ([id, value]) =>
                    validClubs.has(id as ClubId) && typeof value === "boolean",
                ),
              )
            : {};
        setSelected(savedClubs);
        setAnswers(savedAnswers as Answers);
        setNoClub(saved.noClub === true && savedClubs.length === 0);
      }
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ selected, answers, noClub }),
    );
    window.dispatchEvent(
      new CustomEvent("club-selection-updated", {
        detail: selected.length > 0,
      }),
    );
  }, [answers, noClub, restored, selected]);

  const submit = (values: Answers) => {
    if (!tripParams) return;
    const params = new URLSearchParams(tripParams);
    const choices: ClubChoice[] = selected.map((id) => ({
      club: id,
      flags:
        id === "teachers"
          ? { clubCardConfirmed: values[id] }
          : id === "hitechzone"
            ? { calConfirmed: values[id] }
            : id === "elal"
              ? { elalEligible: values[id] }
              : {},
    }));
    writeClubs(params, choices);
    router.push(`/results/?${params.toString()}`);
  };

  const respond = (value: boolean) => {
    if (questionIndex === null || !club) return;
    const next = { ...answers, [club]: value };
    setAnswers(next);
    const nextQuestionIndex = questions.findIndex(
      (id, index) => index > questionIndex && next[id] === undefined,
    );
    if (nextQuestionIndex >= 0) setQuestionIndex(nextQuestionIndex);
    else {
      setQuestionIndex(null);
      submit(next);
    }
  };

  const continueToQuotes = () => {
    if (!tripParams || (!selected.length && !noClub)) return;
    const params = new URLSearchParams(tripParams);
    const adultAges = (params.get("adultAges") ?? "")
      .split(",")
      .filter(Boolean)
      .map(Number);
    if (
      selected.includes("teachers") &&
      !adultAges.some((age) => Number.isInteger(age) && age >= 18)
    ) {
      setMissingAdult(true);
      return;
    }
    const firstUnanswered = questions.findIndex(
      (id) => answers[id] === undefined,
    );
    if (firstUnanswered >= 0) setQuestionIndex(firstUnanswered);
    else submit(answers);
  };

  const toggleClub = (id: ClubId) => {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id],
    );
    setNoClub(false);
    setAnswers({});
    setQuestionIndex(null);
  };

  const chooseNoClub = () => {
    setSelected([]);
    setAnswers({});
    setQuestionIndex(null);
    setNoClub((current) => !current);
  };

  return (
    <section
      id="club-member"
      className={`${styles.selection} ${canContinue ? styles.selectionWithSticky : ""}`}
    >
      <h3 className={styles.title}>בחירת מועדון</h3>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>
          בחרו את כל המועדונים שבהם אתם חברים
        </legend>
        <p className={styles.counter} aria-live="polite" aria-atomic="true">
          נבחרו {selected.length} מועדונים
        </p>
        <div className={styles.grid}>
          {clubs.map((item) => {
            const isSelected = selected.includes(item.id);
            return (
              <button
                aria-pressed={isSelected}
                className={`${styles.clubCard} ${isSelected ? styles.clubCardSelected : ""}`}
                key={item.id}
                onClick={() => toggleClub(item.id)}
                type="button"
              >
                <span className={styles.clubName}>{item.name}</span>
                <span aria-hidden="true" className={styles.checkmark}>
                  {isSelected ? "✓" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <button
        aria-pressed={noClub}
        className={`${styles.noClub} ${noClub ? styles.noClubSelected : ""}`}
        onClick={chooseNoClub}
        type="button"
      >
        <span className={styles.clubName}>אינני חבר במועדון</span>
        <span aria-hidden="true" className={styles.checkmark}>
          {noClub ? "✓" : ""}
        </span>
      </button>

      <div className={styles.actions}>
        {!canContinue && (
          <button
            className={styles.continueButton}
            disabled
            onClick={continueToQuotes}
            type="button"
          >
            הצג הצעות ביטוח
          </button>
        )}
        <button className={styles.backButton} onClick={onBack} type="button">
          חזרה להרחבות
        </button>
      </div>

      {canContinue && (
        <div className={styles.stickyActions}>
          <button
            className={styles.continueButton}
            onClick={continueToQuotes}
            type="button"
          >
            הצג הצעות ביטוח
          </button>
        </div>
      )}

      {missingAdult && (
        <div className={styles.modalBackdrop}>
          <section
            aria-labelledby="teacher-adult-title"
            aria-modal="true"
            className={styles.modal}
            role="dialog"
          >
            <h3 id="teacher-adult-title">נדרש בגיר בעל כרטיס</h3>
            <p>
              כדי לקבל הצעה עם הטבת ארגון המורים, אחד הנוסעים חייב להיות בגיר
              בעל כרטיס.
            </p>
            <button
              className={styles.modalPrimary}
              onClick={() => setMissingAdult(false)}
              type="button"
            >
              הבנתי
            </button>
          </section>
        </div>
      )}

      {questionIndex !== null && club && (
        <div className={styles.modalBackdrop}>
          <section
            aria-labelledby="club-question"
            aria-modal="true"
            className={styles.modal}
            role="dialog"
          >
            <h3 id="club-question">{question}</h3>
            {club === "elal" && (
              <p>
                האישור הוא הצהרה בלבד. תנאי הטיסה והזכאות חייבים אימות מול חברת
                הביטוח.
              </p>
            )}
            <div className={styles.modalChoices}>
              <button
                className={styles.modalPrimary}
                onClick={() => respond(true)}
                type="button"
              >
                כן
              </button>
              <button
                className={styles.modalSecondary}
                onClick={() => respond(false)}
                type="button"
              >
                לא
              </button>
            </div>
            <button
              className={styles.modalBack}
              onClick={() => setQuestionIndex(null)}
              type="button"
            >
              חזרה לבחירת מועדון
            </button>
          </section>
        </div>
      )}
    </section>
  );
}
