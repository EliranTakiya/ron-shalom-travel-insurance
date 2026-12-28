import type { Metadata } from "next";
import ClubsBenefitsView from "@/components/ClubsBenefitsView";
import {
  clubBenefitNotes,
  clubBenefitsCatalog,
} from "@/lib/club-benefits-catalog";
import { clubs } from "@/lib/club-selection";

export const metadata: Metadata = {
  title: "מועדונים והטבות | סוכנות רון שלום",
  description: "הטבות ביטוח נסיעות לפי מועדון וחברת ביטוח.",
};

export default function ClubsPage() {
  const items = clubs.map((club) => ({
    ...club,
    insurers: clubBenefitsCatalog[club.id],
  }));

  return <ClubsBenefitsView clubs={items} notes={clubBenefitNotes} />;
}
