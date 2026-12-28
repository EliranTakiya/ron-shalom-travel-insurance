import type { ClubId, ClubInsurerId } from "@/lib/club-benefits";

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
    text: "בנסיעות מעל שמונה ימים: 15% הנחה מיתרת פרמיית הבסיס והכבודה שנבחרה, מהיום התשיעי.",
    saving: true,
  },
  {
    text: "עד 15% הנחה נוספת על יתרת דמי הביטוח של נוסעים נוספים זכאים: בעל הכרטיס, בגיר נוסף אחד לכל היותר וילדים מתחת לגיל 18.",
    saving: true,
  },
  {
    text: "5% הנחה נוספת מיתרת ההצעה ניתנת בחישוב רק לאחר אישור כרטיס המועדון.",
    saving: true,
  },
  {
    text: "כיסויים והרחבות נוספות עשויים לקבל 15% הנחה עבור ימים זכאים מהיום התשיעי; הדבר תלוי בסוג ההרחבה וביכולת לחשב את חלקה היומי.",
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
  {
    insurerId: "menora",
    insurerName: "מנורה מבטחים",
    benefits: teachersBenefits,
  },
  { insurerId: "clal", insurerName: "כלל", benefits: teachersBenefits },
  { insurerId: "phoenix", insurerName: "הפניקס", benefits: teachersBenefits },
  {
    insurerId: "passportcard",
    insurerName: "פספורטכארד",
    benefits: teachersBenefits,
  },
  {
    insurerId: "direct",
    insurerName: "ביטוח ישיר",
    benefits: teachersBenefits,
  },
  { insurerId: "migdal", insurerName: "מגדל", benefits: teachersBenefits },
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
        { text: "15% הנחה מיתרת ההרחבות בתשלום שנבחרו.", saving: true },
        {
          text: "ביטול עקב פעילות מבצעית עשוי להינתן כהטבה; תקופת הכיסוי והזכאות דורשות אישור חברת הביטוח.",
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
          text: "כבודה לכל הנוסעים וביטול וקיצור נסיעה מסיבות רפואיות מוצגים כהטבות מועדון משוערות; יש לאמת את הכיסוי והתנאים מול החברה.",
          saving: false,
        },
      ],
    },
  ],
  hot: [
    {
      insurerId: "clal",
      insurerName: "כלל",
      benefits: [{ text: "25% הנחה מסך הפרמיות בתשלום בהצעה.", saving: true }],
    },
    {
      insurerId: "menora",
      insurerName: "מנורה מבטחים",
      benefits: [{ text: "22% הנחה מסך הפרמיות בתשלום בהצעה.", saving: true }],
    },
    {
      insurerId: "harel",
      insurerName: "הראל",
      benefits: [
        {
          text: "איתור וחילוץ עשויים להינתן ללא עלות, בהתאם לכיסוי שנבחר ולאפשרות לחשב את הפרמיה.",
          saving: true,
        },
        { text: "15% הנחה מסך הפרמיות בתשלום לאחר הטבת החילוץ.", saving: true },
        { text: "50% הנחה מיתרת פרמיית ספורט אתגרי שנבחרה.", saving: true },
      ],
    },
    {
      insurerId: "phoenix",
      insurerName: "הפניקס",
      benefits: [
        { text: "פרמיית כבודה שנבחרה אינה מחויבת בחישוב.", saving: true },
        {
          text: "כבודה לכל הנוסעים מוצגת כהטבת מועדון משוערת, בכפוף לתנאי הפוליסה ולאישור החברה.",
          saving: false,
        },
      ],
    },
    {
      insurerId: "migdal",
      insurerName: "מגדל",
      benefits: [
        {
          text: "פרמיית כבודה שנבחרה אינה מחויבת בחישוב; הכיסוי עצמו כפוף לאישור החברה.",
          saving: true,
        },
        {
          text: "איתור וחילוץ עשויים להינתן ללא עלות, בהתאם לכיסוי שנבחר ולאפשרות לחשב את הפרמיה.",
          saving: true,
        },
        {
          text: "בנסיעות מעל 14 ימים: 19% הנחה מיתרת פרמיית הבסיס.",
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
          text: "איתור וחילוץ עשויים להינתן ללא עלות, בהתאם לכיסוי שנבחר ולאפשרות לחשב את הפרמיה.",
          saving: true,
        },
        { text: "20% הנחה מסך הפרמיות בתשלום לאחר הטבת החילוץ.", saving: true },
      ],
    },
    {
      insurerId: "clal",
      insurerName: "כלל",
      benefits: [{ text: "20% הנחה מסך הפרמיות בתשלום בהצעה.", saving: true }],
    },
  ],
  adif: [
    {
      insurerId: "migdal",
      insurerName: "מגדל",
      benefits: [
        {
          text: "20% הנחה מסך הפרמיות בתשלום, למעט הרחבת ביטול וקיצור נסיעה.",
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
          text: "15% הנחה מפרמיית הבסיס של נוסעים מגיל 18 ומעלה.",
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
          text: "לרוכשי כבודה: הטבות משוערות לטלפון נייד, למחשב נייד ולספורט אתגרי; יש לאמת זכאות ותנאים מול החברה.",
          saving: false,
        },
        {
          text: "אם נבחרו הרחבות טלפון, מחשב או ספורט אתגרי, הפרמיה המתאימה עשויה להתבטל עבור רוכשי הכבודה הזכאים, בכפוף ליכולת החישוב ולאימות.",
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
        { text: "50% הנחה על פרמיית ספורט אתגרי שנבחרה.", saving: true },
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
          text: "חמשת ימי הבסיס הראשונים ללא תשלום ועד 10% הנחה על ימי הבסיס 6–10, עבור הבגיר הראשון והילד הראשון בלבד.",
          saving: true,
        },
        {
          text: "כבודה שנבחרה עבור הנוסעים הזכאים: חמשת הימים הראשונים ללא תשלום ועד 10% הנחה על ימים 6–10.",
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
          text: "הזכאות מחייבת אישור ונקשרת לרכישת כרטיס טיסה מאל על; האתר אינו מאמת את רכישת הכרטיס עצמה.",
          saving: false,
        },
      ],
    },
  ],
  ashmoret: [
    {
      insurerId: "menora",
      insurerName: "מנורה מבטחים",
      benefits: [{ text: "22% הנחה מסך הפרמיות בתשלום בהצעה.", saving: true }],
    },
    {
      insurerId: "harel",
      insurerName: "הראל",
      benefits: [
        {
          text: "איתור וחילוץ עשויים להינתן ללא עלות, בהתאם לכיסוי שנבחר ולאפשרות לחשב את הפרמיה.",
          saving: true,
        },
        { text: "15% הנחה מסך הפרמיות בתשלום לאחר הטבת החילוץ.", saving: true },
        { text: "50% הנחה מיתרת פרמיית ספורט אתגרי שנבחרה.", saving: true },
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
          text: "התעריף כולל רכיב איתור וחילוץ בהתאם לגיל ולתנאי התמחור; הזכאות והכיסוי כפופים לאימות מול מגדל.",
          saving: false,
        },
      ],
    },
  ],
};

export const clubBenefitNotes = [
  "הפירוט מציג את כללי ההטבות שמודל ההשוואה מכיר. הוא אינו אישור לכיסוי או לזכאות מצד חברת הביטוח.",
  "הנחה מחושבת רק כאשר הכיסוי נבחר וניתן לחשב את הפרמיה המתאימה; כיסוי שמוצג כהטבה משוערת אינו מתווסף אוטומטית לפוליסה.",
] as const;
