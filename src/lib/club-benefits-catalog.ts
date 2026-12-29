import type { ClubId, ClubInsurerId } from "@/lib/club-benefits";
import { clubDiscountRates } from "@/lib/club-discount-rates";

export type ClubCatalogBenefit = {
  text: string;
  saving?: boolean;
};

export type ClubInsurerBenefits = {
  insurerId: ClubInsurerId;
  insurerName: string;
  benefits: readonly ClubCatalogBenefit[];
};

const teachersBenefits: readonly ClubCatalogBenefit[] = [
  {
    text: "שמונה ימי ביטוח בסיסיים ללא תשלום; בנסיעה קצרה יותר, עד תום הנסיעה.",
    saving: true,
  },
  {
    text: "בימים 1–8, פרמיית כבודה מופחתת רק עבור נוסעים שכבודה נבחרה עבורם.",
    saving: true,
  },
  {
    text: `בנסיעות מעל שמונה ימים: ${clubDiscountRates.teachers.dayNine}% הנחה מיתרת פרמיית הבסיס והכבודה שנבחרה, מהיום התשיעי.`,
    saving: true,
  },
  {
    text: `עד ${clubDiscountRates.teachers.additionalTravelers}% הנחה נוספת על יתרת דמי הביטוח של נוסעים נוספים זכאים: בעל הכרטיס, בגיר נוסף אחד לכל היותר וילדים מתחת לגיל 18.`,
    saving: true,
  },
  {
    text: `${clubDiscountRates.teachers.confirmedClubCard}% הנחה נוספת מיתרת ההצעה ניתנת בחישוב רק לאחר אישור כרטיס המועדון.`,
    saving: true,
  },
  {
    text: `כיסויים והרחבות נוספות עשויים לקבל ${clubDiscountRates.teachers.dayNine}% הנחה עבור ימים זכאים מהיום התשיעי; הדבר תלוי בסוג ההרחבה וביכולת לחשב את חלקה היומי.`,
    saving: true,
  },
];

const teachersNotes: readonly ClubCatalogBenefit[] = [
  {
    text: "הטבת הנוסעים הנוספים מיועדת לבני משפחה; הקשר המשפחתי אינו נבדק בנתוני האתר.",
    saving: false,
  },
  {
    text: "הנחת כבודה חלה על כבודה שנבחרה בלבד ואינה מוסיפה כיסוי לנוסעים שלא נבחרה עבורם.",
    saving: false,
  },
  {
    text: "הנחות על הרחבות נוספות אינן מחושבות כאשר לא ניתן לשחזר את התעריף או את ימי הכיסוי במדויק.",
    saving: false,
  },
];

const teachersAddonScopes: Record<ClubInsurerId, string> = {
  harel:
    "בהראל ההרחבות שמוגדרות לחישוב הן טלפון, מחשב נייד, ביטול נסיעה, מצב רפואי קודם, הריון, ספורט אתגרי, סקי, ספורט תחרותי, רכב שכור, חפץ יקר, תאונות אישיות, תאונות אישיות בספורט אתגרי, ביטול עד 10,000 דולר ואופניים בתקרות 2,500, 4,500 או 6,000 דולר.",
  menora:
    "במנורה מבטחים ההרחבות שמוגדרות לחישוב הן טלפון, מחשב נייד, ביטול נסיעה, מצב רפואי קודם, הריון, ספורט אתגרי, סקי ורכב שכור.",
  clal: "בכלל ההרחבות שמוגדרות לחישוב הן איתור וחילוץ, מכשירים, ביטול נסיעה, מצב רפואי קודם, הריון, ספורט אתגרי, סקי, ספורט תחרותי ורכב שכור.",
  phoenix:
    "בהפניקס ההרחבות שמוגדרות לחישוב הן טלפון, מחשב נייד, ביטול נסיעה, מצב רפואי קודם, הריון, ספורט אתגרי, סקי, ספורט תחרותי, רכב שכור, מצלמה, כרטיס חוויה, הוצאות רפואיות בישראל ורכב שטח שכור.",
  passportcard:
    "בפספורטכארד ההרחבות שמוגדרות לחישוב הן טלפון, מחשב נייד, מצלמה, ביטול נסיעה, מצב רפואי קודם, הריון, ספורט אתגרי, סקי, רכב שכור, חפץ יקר, טלפון עד 1,600 דולר, מחשב עד 1,500 או 2,000 דולר, תאונות אישיות, תאונות אישיות בספורט אתגרי וביטול עקב פעילות מבצעית.",
  direct:
    "בביטוח ישיר ההרחבות שמוגדרות לחישוב הן איתור וחילוץ, קיצור נסיעה, ביטול נסיעה, ספורט אתגרי, סקי, רכב שכור, ספורט תחרותי, הריון, טלפון, מחשב נייד, מצב רפואי קודם, שדרוג בסיס ומצב רפואי קודם מיוחד.",
  migdal:
    "במגדל ההרחבות שמוגדרות לחישוב הן טלפון/GPS, טאבלט או מחשב נייד, הריון, ספורט אתגרי, ספורט חורף, ספורט תחרותי, ביטול/קיצור נסיעה, ביטול השתתפות עצמית לרכב שכור ומצב רפואי קודם.",
};

const teachersInsurers: readonly ClubInsurerBenefits[] = [
  { insurerId: "harel", insurerName: "הראל", benefits: teachersBenefits },
];

export const clubBenefitsCatalog: Record<
  ClubId,
  readonly ClubInsurerBenefits[]
> = {
  hever: [
    {
      insurerId: "passportcard",
      insurerName: "פספורטכארד",
      benefits: [
        {
          text: `${clubDiscountRates.hever.passportcardAddons}% הנחה מיתרת ההרחבות בתשלום שנבחרו.`,
          saving: true,
        },
        {
          text: "כיסוי ביטול עקב פעילות מבצעית ניתן ללא תשלום.",
          saving: false,
        },
      ],
    },
    {
      insurerId: "phoenix",
      insurerName: "הפניקס",
      benefits: [
        {
          text: "פרמיית כבודה וביטול נסיעה שנבחרו אינה מחויבת בחישוב.",
          saving: true,
        },
        {
          text: "כיסוי כבודה לכל הנוסעים וביטול וקיצור נסיעה מסיבות רפואיות ניתנים ללא תשלום.",
          saving: false,
        },
      ],
    },
  ],
  hot: [
    {
      insurerId: "clal",
      insurerName: "כלל",
      benefits: [
        {
          text: `${clubDiscountRates.hot.clalTotal}% הנחה מסך הפרמיות בתשלום בהצעה.`,
          saving: true,
        },
      ],
    },
    {
      insurerId: "menora",
      insurerName: "מנורה מבטחים",
      benefits: [
        {
          text: `${clubDiscountRates.hot.menoraTotal}% הנחה מסך הפרמיות בתשלום בהצעה.`,
          saving: true,
        },
      ],
    },
    {
      insurerId: "harel",
      insurerName: "הראל",
      benefits: [
        {
          text: "כיסוי איתור וחילוץ ניתן ללא תשלום.",
          saving: true,
        },
        {
          text: `${clubDiscountRates.hot.harelTotal}% הנחה מסך הפרמיות בתשלום לאחר הטבת החילוץ.`,
          saving: true,
        },
        {
          text: `${clubDiscountRates.hot.harelExtremeSports}% הנחה מיתרת פרמיית ספורט אתגרי שנבחרה.`,
          saving: true,
        },
      ],
    },
    {
      insurerId: "phoenix",
      insurerName: "הפניקס",
      benefits: [
        { text: "פרמיית כבודה שנבחרה אינה מחויבת בחישוב.", saving: true },
        {
          text: "כיסוי כבודה לכל הנוסעים ניתן ללא תשלום.",
          saving: false,
        },
      ],
    },
    {
      insurerId: "migdal",
      insurerName: "מגדל",
      benefits: [
        {
          text: "כיסוי כבודה לכל הנוסעים ניתן ללא תשלום.",
          saving: true,
        },
        {
          text: "כיסוי איתור וחילוץ ניתן ללא תשלום.",
          saving: true,
        },
        {
          text: `בנסיעות מעל 14 ימים: ${clubDiscountRates.hot.migdalBaseOverFourteenDays}% הנחה מיתרת פרמיית הבסיס.`,
          saving: true,
        },
      ],
    },
  ],
  doctors: [
    {
      insurerId: "harel",
      insurerName: "הראל",
      benefits: [
        {
          text: "כיסוי איתור וחילוץ ניתן ללא תשלום.",
          saving: true,
        },
        {
          text: `${clubDiscountRates.doctors.total}% הנחה מסך הפרמיות בתשלום לאחר הטבת החילוץ.`,
          saving: true,
        },
      ],
    },
    {
      insurerId: "clal",
      insurerName: "כלל",
      benefits: [
        {
          text: `${clubDiscountRates.doctors.total}% הנחה מסך הפרמיות בתשלום בהצעה.`,
          saving: true,
        },
      ],
    },
  ],
  adif: [
    {
      insurerId: "migdal",
      insurerName: "מגדל",
      benefits: [
        {
          text: `${clubDiscountRates.adif.migdalTotal}% הנחה מסך הפרמיות בתשלום, למעט הרחבת ביטול וקיצור נסיעה.`,
          saving: true,
        },
      ],
    },
  ],
  teachers: teachersInsurers.map((insurer) => ({
    ...insurer,
    benefits: [
      ...insurer.benefits,
      { text: teachersAddonScopes[insurer.insurerId], saving: false },
      ...teachersNotes,
    ],
  })),
  mami: [
    {
      insurerId: "menora",
      insurerName: "מנורה מבטחים",
      benefits: [
        {
          text: `${clubDiscountRates.mami.adultBase}% הנחה מפרמיית הבסיס של נוסעים מגיל 18 ומעלה.`,
          saving: true,
        },
      ],
    },
  ],
  uniq: [
    {
      insurerId: "migdal",
      insurerName: "מגדל",
      benefits: [
        {
          text: "רוכשי כבודה מקבלים כיסוי לטלפון נייד, למחשב נייד ולספורט אתגרי ללא תשלום.",
          saving: false,
        },
        {
          text: "אם נבחרו הרחבות טלפון, מחשב או ספורט אתגרי, הפרמיות המתאימות אינן מחויבות לרוכשי הכבודה.",
          saving: true,
        },
        {
          text: "רכישת כבודה היא תנאי להטבות; הכיסוי אינו מתווסף להצעה באופן אוטומטי.",
          saving: false,
        },
      ],
    },
  ],
  hitechzone: [
    {
      insurerId: "harel",
      insurerName: "הראל",
      benefits: [
        {
          text: "חמישה ימי ביטוח בסיסיים ללא תשלום לאחר אישור כרטיס כאל.",
          saving: true,
        },
        {
          text: `${clubDiscountRates.hitechzone.extremeSports}% הנחה על פרמיית ספורט אתגרי שנבחרה.`,
          saving: true,
        },
        {
          text: "איתור וחילוץ או צד ג׳ עשויים להיכלל ללא עלות בהתאם לכיסוי שנבחר וליכולת לחשב את הפרמיה; הסרת כיסוי אינה מוסיפה אותו מחדש.",
          saving: false,
        },
      ],
    },
  ],
  diners_cal: [
    {
      insurerId: "harel",
      insurerName: "הראל",
      benefits: [
        {
          text: `חמשת ימי הבסיס הראשונים ללא תשלום ועד ${clubDiscountRates.dinersCal.daySixToTen}% הנחה על ימי הבסיס 6–10, עבור הבגיר הראשון והילד הראשון בלבד.`,
          saving: true,
        },
        {
          text: `כבודה שנבחרה עבור הנוסעים הזכאים: חמשת הימים הראשונים ללא תשלום ועד ${clubDiscountRates.dinersCal.daySixToTen}% הנחה על ימים 6–10.`,
          saving: true,
        },
        {
          text: "הטבת הכבודה מוגבלת לבגיר הראשון ולילד הראשון, אם יש; לאחר היום החמישי היא חלה רק על מי שכבודה נבחרה עבורו.",
          saving: false,
        },
      ],
    },
  ],
  elal: [
    {
      insurerId: "phoenix",
      insurerName: "הפניקס",
      benefits: [
        { text: "10 דולר הנחה, עד גובה מחיר ההצעה.", saving: true },
        {
          text: "ההטבה מותנית ברכישת כרטיס טיסה מאל על.",
          saving: false,
        },
      ],
    },
  ],
  ashmoret: [
    {
      insurerId: "menora",
      insurerName: "מנורה מבטחים",
      benefits: [
        {
          text: `${clubDiscountRates.ashmoret.menoraTotal}% הנחה מסך הפרמיות בתשלום בהצעה.`,
          saving: true,
        },
      ],
    },
    {
      insurerId: "harel",
      insurerName: "הראל",
      benefits: [
        {
          text: "כיסוי איתור וחילוץ ניתן ללא תשלום.",
          saving: true,
        },
        {
          text: `${clubDiscountRates.ashmoret.harelTotal}% הנחה מסך הפרמיות בתשלום לאחר הטבת החילוץ.`,
          saving: true,
        },
        {
          text: `${clubDiscountRates.ashmoret.harelExtremeSports}% הנחה מיתרת פרמיית ספורט אתגרי שנבחרה.`,
          saving: true,
        },
      ],
    },
  ],
  maccabi: [
    {
      insurerId: "migdal",
      insurerName: "מגדל",
      benefits: [
        {
          text: "תעריף חברי מכבי ייעודי במקום תעריף הבסיס הרגיל; המחיר משתנה לפי גיל, יעד ומשך הנסיעה, ולכן אין שיעור הנחה אחיד.",
          saving: true,
        },
        {
          text: "תעריפי חברים ייעודיים מחושבים גם להרחבות שנבחרו, בהן כבודה, מכשירים אלקטרוניים, הריון, ספורט חורף ואתגרי, ספורט תחרותי, רכב שכור, ביטול/קיצור ומצב רפואי קודם.",
          saving: true,
        },
        {
          text: "תעריף החברים כולל רכיב איתור וחילוץ בהתאם לגיל ולתנאי התמחור.",
          saving: false,
        },
      ],
    },
  ],
  behatzda: [
    {
      insurerId: "clal",
      insurerName: "כלל",
      benefits: [
        {
          text: `${clubDiscountRates.behatzda.clalTotal}% הנחה מפרמיות הביטוח, ובנוסף פרמיית הרחבת ספורט אתגרי שנבחרה אינה מחויבת בחישוב.`,
          saving: true,
        },
        {
          text: "כיסוי ספורט אתגרי לכל הנוסעים ניתן ללא תשלום.",
          saving: false,
        },
      ],
    },
    {
      insurerId: "phoenix",
      insurerName: "הפניקס",
      benefits: [
        {
          text: `${clubDiscountRates.behatzda.phoenixTotal}% הנחה מפרמיות הביטוח, ובנוסף פרמיית כבודה שנבחרה אינה מחויבת בחישוב.`,
          saving: true,
        },
        {
          text: "כיסוי כבודה לכל הנוסעים ניתן ללא תשלום.",
          saving: false,
        },
      ],
    },
    {
      insurerId: "harel",
      insurerName: "הראל",
      benefits: [
        {
          text: `${clubDiscountRates.behatzda.harelTotal}% הנחה מפרמיות הביטוח לאחר הטבת איתור וחילוץ.`,
          saving: true,
        },
        {
          text: `${clubDiscountRates.behatzda.harelExtremeSports}% הנחה מיתרת פרמיית הרחבת ספורט אתגרי שנבחרה.`,
          saving: true,
        },
        {
          text: "איתור וחילוץ ניתנים ללא תשלום.",
          saving: false,
        },
      ],
    },
  ],
};

export const clubBenefitNotes = [
  "ההטבות המוצגות בכרטיסים חלות על המועדונים, חברות הביטוח והכיסויים המפורטים בהם.",
  "הנחות על הרחבות מחושבות לפי בחירת ההרחבה והנוסעים שהוגדרו בהצעת הביטוח.",
] as const;
