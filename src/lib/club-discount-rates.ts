const sharedRates = {
  fivePercent: 5,
  tenPercent: 10,
  fifteenPercent: 15,
  nineteenPercent: 19,
  twentyPercent: 20,
  twentyTwoPercent: 22,
  twentyFivePercent: 25,
  fiftyPercent: 50,
  elAlDiscountUsd: 10,
} as const;

export const clubDiscountRates = {
  hever: {
    passportcardAddons: sharedRates.fifteenPercent,
  },
  hot: {
    clalTotal: sharedRates.twentyFivePercent,
    menoraTotal: sharedRates.twentyTwoPercent,
    harelTotal: sharedRates.fifteenPercent,
    harelExtremeSports: sharedRates.fiftyPercent,
    migdalBaseOverFourteenDays: sharedRates.nineteenPercent,
  },
  ashmoret: {
    menoraTotal: sharedRates.twentyTwoPercent,
    harelTotal: sharedRates.fifteenPercent,
    harelExtremeSports: sharedRates.fiftyPercent,
  },
  doctors: {
    total: sharedRates.twentyPercent,
  },
  adif: {
    migdalTotal: sharedRates.twentyPercent,
  },
  teachers: {
    freeBaseDays: 8,
    dayNine: sharedRates.fifteenPercent,
    additionalTravelers: sharedRates.fifteenPercent,
    confirmedClubCard: sharedRates.fivePercent,
  },
  mami: {
    adultBase: sharedRates.fifteenPercent,
  },
  hitechzone: {
    freeBaseDays: 5,
    extremeSports: sharedRates.fiftyPercent,
  },
  dinersCal: {
    freeBaseDays: 5,
    discountThroughDay: 10,
    daySixToTen: sharedRates.tenPercent,
  },
  elal: {
    discountUsd: sharedRates.elAlDiscountUsd,
  },
  behatzda: {
    clalTotal: sharedRates.twentyPercent,
    phoenixTotal: sharedRates.tenPercent,
    harelTotal: sharedRates.fifteenPercent,
    harelExtremeSports: sharedRates.fiftyPercent,
  },
} as const;
