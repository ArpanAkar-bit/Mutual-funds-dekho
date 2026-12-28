/**
 * Client-side localStorage persistence helpers for the clearly labelled
 * frontend prototype dashboard, saved calculations, goals, watchlist, and inquiries.
 * Zero fake portfolio balances or invented user records are seeded.
 */

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  riskProfile: 'Conservative' | 'Moderate' | 'Moderately Aggressive' | 'Aggressive';
  signedInAt: string;
}

export interface ManualHolding {
  id: string;
  schemeName: string;
  category: 'Equity' | 'Hybrid' | 'Debt' | 'Gold / SGB' | 'NPS' | 'Other';
  investedAmount: number;
  currentValue: number;
  purchaseDate: string; // YYYY-MM-DD
}

export interface SavedGoal {
  id: string;
  name: string;
  category: 'Retirement' | 'Dream Home' | "Children's Education" | "Child's Wedding" | 'Wealth Creation' | 'Custom';
  targetAmountToday: number;
  existingCorpus: number;
  targetYears: number;
  inflationPct: number;
  expectedReturnPct: number;
  requiredMonthlySip: number;
  futureTargetAmount: number;
  createdAt: string;
}

export interface WatchlistItem {
  schemeCode: number;
  name: string;
  category: string;
  addedAt: string;
}

export interface SavedCalculation {
  id: string;
  calculatorName: string;
  summary: string;
  investedAmount: number;
  totalValue: number;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  type: 'Appointment' | 'Callback' | 'Contact' | 'Service Inquiry';
  name: string;
  email: string;
  phone: string;
  service?: string;
  preferredDate?: string;
  message: string;
  createdAt: string;
}

const KEYS = {
  profile: 'mfd_profile_v1',
  holdings: 'mfd_holdings_v1',
  goals: 'mfd_goals_v1',
  watchlist: 'mfd_watchlist_v1',
  calcs: 'mfd_saved_calcs_v1',
  inquiries: 'mfd_inquiries_v1',
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, val: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export const storage = {
  getProfile: (): UserProfile | null => readJSON<UserProfile | null>(KEYS.profile, null),
  setProfile: (p: UserProfile | null) => {
    if (!p) {
      window.localStorage.removeItem(KEYS.profile);
    } else {
      writeJSON(KEYS.profile, p);
    }
  },
  getHoldings: (): ManualHolding[] => readJSON<ManualHolding[]>(KEYS.holdings, []),
  setHoldings: (items: ManualHolding[]) => writeJSON(KEYS.holdings, items),
  getGoals: (): SavedGoal[] => readJSON<SavedGoal[]>(KEYS.goals, []),
  setGoals: (items: SavedGoal[]) => writeJSON(KEYS.goals, items),
  getWatchlist: (): WatchlistItem[] => readJSON<WatchlistItem[]>(KEYS.watchlist, []),
  setWatchlist: (items: WatchlistItem[]) => writeJSON(KEYS.watchlist, items),
  getSavedCalcs: (): SavedCalculation[] => readJSON<SavedCalculation[]>(KEYS.calcs, []),
  setSavedCalcs: (items: SavedCalculation[]) => writeJSON(KEYS.calcs, items),
  getInquiries: (): ContactSubmission[] => readJSON<ContactSubmission[]>(KEYS.inquiries, []),
  addInquiry: (item: ContactSubmission) => {
    const existing = readJSON<ContactSubmission[]>(KEYS.inquiries, []);
    writeJSON(KEYS.inquiries, [item, ...existing]);
  },
};
