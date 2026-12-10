import { create } from 'zustand';
import { supabase } from '../services/database/supabase';

export type User = {
  id: string;
  full_name: string;
  age: number;
  gender: string;
  city: string;
  profile_photos: string[];
  is_verified: boolean;
  relationship_intent: string;
  compatibility_score?: number;
  [key: string]: any;
};

export type Match = {
  id: string;
  user_id_1: string;
  user_id_2: string;
  is_exclusive: boolean;
  created_at: string;
};

type AuthStore = {
  user: any;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: any) => void;
  setIsAuthenticated: (value: boolean) => void;
  setIsLoading: (value: boolean) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setIsAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
  setIsLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, isAuthenticated: false }),
}));

type ProfileStore = {
  profile: any;
  isComplete: boolean;
  setProfile: (profile: any) => void;
  updateProfile: (updates: any) => void;
  setIsComplete: (value: boolean) => void;
};

export const useProfileStore = create<ProfileStore>((set, get) => ({
  profile: null,
  isComplete: false,
  setProfile: (profile) => set({ profile }),
  updateProfile: (updates) => {
    const current = get().profile;
    set({ profile: { ...current, ...updates } });
  },
  setIsComplete: (isComplete) => set({ isComplete }),
}));

type DiscoveryStore = {
  discoveryFeed: User[];
  currentUserIndex: number;
  isLoading: boolean;
  setDiscoveryFeed: (feed: User[]) => void;
  setCurrentUserIndex: (index: number) => void;
  setIsLoading: (value: boolean) => void;
  nextProfile: () => void;
};

export const useDiscoveryStore = create<DiscoveryStore>((set, get) => ({
  discoveryFeed: [],
  currentUserIndex: 0,
  isLoading: false,
  setDiscoveryFeed: (feed) => set({ discoveryFeed: feed }),
  setCurrentUserIndex: (index) => set({ currentUserIndex: index }),
  setIsLoading: (value) => set({ isLoading: value }),
  nextProfile: () => {
    const { currentUserIndex, discoveryFeed } = get();
    if (currentUserIndex < discoveryFeed.length - 1) {
      set({ currentUserIndex: currentUserIndex + 1 });
    }
  },
}));

type MatchStore = {
  matches: Match[];
  selectedMatch: Match | null;
  unreadCount: number;
  setMatches: (matches: Match[]) => void;
  setSelectedMatch: (match: Match | null) => void;
  setUnreadCount: (count: number) => void;
  addMatch: (match: Match) => void;
};

export const useMatchStore = create<MatchStore>((set, get) => ({
  matches: [],
  selectedMatch: null,
  unreadCount: 0,
  setMatches: (matches) => set({ matches }),
  setSelectedMatch: (match) => set({ selectedMatch: match }),
  setUnreadCount: (count) => set({ unreadCount: count }),
  addMatch: (match) => {
    const { matches } = get();
    if (!matches.find((m) => m.id === match.id)) {
      set({ matches: [match, ...matches] });
    }
  },
}));

type WalletStore = {
  soulCoins: number;
  totalEarned: number;
  totalSpent: number;
  setSoulCoins: (coins: number) => void;
  addCoins: (coins: number) => void;
  spendCoins: (coins: number) => void;
};

export const useWalletStore = create<WalletStore>((set, get) => ({
  soulCoins: 0,
  totalEarned: 0,
  totalSpent: 0,
  setSoulCoins: (coins) => set({ soulCoins: coins }),
  addCoins: (coins) => {
    const { soulCoins, totalEarned } = get();
    set({ soulCoins: soulCoins + coins, totalEarned: totalEarned + coins });
  },
  spendCoins: (coins) => {
    const { soulCoins, totalSpent } = get();
    set({ soulCoins: soulCoins - coins, totalSpent: totalSpent + coins });
  },
}));

type SubscriptionStore = {
  isSubscribed: boolean;
  subscriptionPlan: string | null;
  subscriptionEnd: string | null;
  setSubscribed: (subscribed: boolean) => void;
  setPlan: (plan: string) => void;
  setSubscriptionEnd: (date: string) => void;
};

export const useSubscriptionStore = create<SubscriptionStore>((set) => ({
  isSubscribed: false,
  subscriptionPlan: null,
  subscriptionEnd: null,
  setSubscribed: (subscribed) => set({ isSubscribed: subscribed }),
  setPlan: (plan) => set({ subscriptionPlan: plan }),
  setSubscriptionEnd: (date) => set({ subscriptionEnd: date }),
}));

type ChatStore = {
  messages: any[];
  newMessage: (message: any) => void;
  setMessages: (messages: any[]) => void;
  clearMessages: () => void;
};

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  newMessage: (message) => {
    const { messages } = get();
    set({ messages: [...messages, message] });
  },
  setMessages: (messages) => set({ messages }),
  clearMessages: () => set({ messages: [] }),
}));
