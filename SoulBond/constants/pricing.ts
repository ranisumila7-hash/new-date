export const SUBSCRIPTION_PLANS = [
  {
    id: 'gold_1month',
    name: 'SoulBond Gold',
    duration: '1 Month',
    price: 499,
    monthlyPrice: 499,
    discount: 0,
    benefits: [
      'Unlimited likes',
      'See who liked you',
      'Basic video calls',
      'Profile boost once',
    ],
    popular: false,
  },
  {
    id: 'gold_3months',
    name: 'SoulBond Gold',
    duration: '3 Months',
    price: 1199,
    monthlyPrice: 399,
    discount: 20,
    benefits: [
      'Unlimited likes',
      'See who liked you',
      'Advanced filters',
      'Video calls unlimited',
      'Profile boost 3x',
    ],
    popular: true,
  },
  {
    id: 'platinum_6months',
    name: 'SoulBond Platinum',
    duration: '6 Months',
    price: 1999,
    monthlyPrice: 333,
    discount: 33,
    benefits: [
      'Everything in Gold',
      'Priority message access',
      'Video date scheduling',
      'Weekly profile boosts',
      'AI match suggestions',
      'Premium support',
    ],
    popular: false,
  },
];

export const COIN_PACKS = [
  {
    id: 'coins_50',
    coins: 50,
    price: 49,
    discount: 0,
  },
  {
    id: 'coins_200',
    coins: 200,
    price: 149,
    discount: 10,
  },
  {
    id: 'coins_500',
    coins: 500,
    price: 299,
    discount: 25,
  },
  {
    id: 'coins_1500',
    coins: 1500,
    price: 799,
    discount: 40,
  },
];

export const FEATURE_COSTS = {
  profileBoost: { coins: 99, name: 'Profile Boost (30 mins)', desc: 'Get featured on top of feeds' },
  superLikePack: { coins: 149, name: 'Super Like Pack (5)', desc: 'Show special interest' },
  priorityMessage: { coins: 79, name: 'Priority Message', desc: 'Message before matching' },
  videoCallMins: { coins: 129, name: 'Extra Video Call (30 mins)', desc: 'Premium call time' },
  icebreakers: { coins: 29, name: 'Icebreaker Pack', desc: 'Premium conversation starters' },
};

export const REFERRAL_REWARDS = {
  referrerCoins: 50,
  referredCoins: 50,
  referralCode: 'SOULBOND',
};

export const GST_RATE = 0.18; // 18% GST for India
