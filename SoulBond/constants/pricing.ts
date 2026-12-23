export const CURRENCY = {
  code: 'USD',
  symbol: '$',
  coinsPerDollar: 100, // 100 Coins = .00
};

export const SUBSCRIPTION_PLANS = [
  {
    id: 'gold_1month',
    name: 'SoulBond Gold',
    duration: '1 Month',
    price: 9.99,
    monthlyPrice: 9.99,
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
    price: 24.99,
    monthlyPrice: 8.33,
    discount: 17,
    benefits: [
      'Unlimited likes',
      'See who liked you',
      'Advanced filters',
      'Video calls unlimited',
      'Profile boost 3x',
    ],
    popular: true,
  },
];

export const COIN_PACKS = [
  { id: 'coins_500', coins: 500, price: 5, discount: 0 },
  { id: 'coins_1000', coins: 1000, price: 10, discount: 0, popular: true },
  { id: 'coins_2500', coins: 2500, price: 25, discount: 5 },
  { id: 'coins_5000', coins: 5000, price: 50, discount: 10 },
];

export const VIRTUAL_GIFTS = [
  { id: 'rose', name: 'Red Rose', icon: '🌹', coins: 100, usdValue: 1 },
  { id: 'heart', name: 'Golden Heart', icon: '💛', coins: 500, usdValue: 5 },
  { id: 'diamond', name: 'Soul Diamond', icon: '💎', coins: 1000, usdValue: 10 }, //  Admin,  Cashback,  Creator
  { id: 'crown', name: 'Royal Crown', icon: '👑', coins: 5000, usdValue: 50 },
];

export const PAYOUT_CONFIG = {
  minimumWithdrawalUsd: 10.00,
  adminCutPercent: 40,      //  on 
  senderCashbackPercent: 10, //  (100 coins) back to sender
  creatorSharePercent: 50,   //  to creator
  supportedMethods: ['Payoneer', 'Wise', 'USDT (TRC20)'],
};

export const REFERRAL_REWARDS = {
  referrerCoins: 50,
  referredCoins: 50,
  referralCode: 'SOULBOND',
};
