"use client";

import { Plane, Search } from "lucide-react";
import { useState } from "react";
import styles from "@/app/clubs/club-benefits.module.css";
import type { ClubId } from "@/lib/club-benefits";
import type {
  ClubCatalogBenefit,
  ClubInsurerBenefits,
} from "@/lib/club-benefits-catalog";

type ClubCardData = {
  id: ClubId;
  name: string;
  insurers: readonly ClubInsurerBenefits[];
};

function normalized(value: string) {
  return value.trim().toLocaleLowerCase("he").normalize("NFC");
}

function BenefitList({
  benefits,
}: {
  benefits: readonly ClubCatalogBenefit[];
}) {
  return (
    <ul className={styles.benefitList}>
      {benefits.map((benefit, index) => (
        <li
          className={benefit.saving ? styles.savingBenefit : styles.noteBenefit}
          key={`${benefit.text}-${index}`}
        >
          {benefit.text}
        </li>
      ))}
    </ul>
  );
}

export default function ClubsBenefitsView({
  clubs,
  notes,
}: {
  clubs: readonly ClubCardData[];
  notes: readonly string[];
}) {
  const [query, setQuery] = useState("");
  const search = normalized(query);
  const visibleClubs = clubs.filter(
    (club) =>
      normalized(club.name).includes(search) ||
      club.insurers.some((insurer) =>
        normalized(insurer.insurerName).includes(search),
      ),
  );

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <section className={styles.hero} aria-labelledby="clubs-title">
          <h1 id="clubs-title">מועדונים והטבות</h1>
          <Plane
            className={styles.plane}
            aria-hidden="true"
            strokeWidth={1.5}
          />
          <p className={styles.tagline}>המועדון שלכם. ההטבה שלכם.</p>
          <p className={styles.subtitle}>
            כל ההטבות לביטוח הנסיעות לחו״ל במקום אחד
          </p>
        </section>

        <div className={styles.searchArea}>
          <label className={styles.searchBox}>
            <Search
              className={styles.searchIcon}
              aria-hidden="true"
              size={21}
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="חיפוש מועדון או חברת ביטוח…"
              aria-label="חיפוש מועדון או חברת ביטוח"
            />
          </label>
          <p className={styles.resultCount} aria-live="polite">
            {visibleClubs.length} מועדונים
          </p>
        </div>

        {visibleClubs.length > 0 ? (
          <section className={styles.grid} aria-label="רשימת מועדונים והטבות">
            {visibleClubs.map((club) => (
              <article className={styles.clubCard} key={club.id}>
                <header className={styles.cardHeader}>
                  <h2>{club.name}</h2>
                  <span className={styles.goldRule} aria-hidden="true" />
                </header>
                <div className={styles.cardBody}>
                  {club.insurers.map((insurer) => (
                    <section className={styles.insurer} key={insurer.insurerId}>
                      <h3>{insurer.insurerName}</h3>
                      <BenefitList benefits={insurer.benefits} />
                    </section>
                  ))}
                </div>
              </article>
            ))}
          </section>
        ) : (
          <output className={styles.emptyState}>
            לא נמצאו מועדונים או חברות ביטוח התואמים לחיפוש.
          </output>
        )}

        <aside className={styles.disclaimer} aria-label="הערות על ההטבות">
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </aside>
      </div>
    </div>
  );
}
