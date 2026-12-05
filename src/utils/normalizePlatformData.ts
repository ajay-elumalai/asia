export interface ProblemItem {
  id: string;
  title: string;
  url: string;
  rating?: number;
  tags: string[];
  status?: 'AC' | 'WA' | 'TLE' | 'UNSOLVED';
}

export interface NormalizedPlatformData {
  platform: 'codeforces' | 'atcoder' | 'leetcode' | 'cses';
  handle: string;
  rankTitle: string;
  currentRating: number;
  maxRating: number;
  contestsCount: number;
  bestRank: string;
  globalOrCountryRank: string;
  totalSolved: number;
  acceptanceRate: number;
  currentStreak: number;
  bestStreak: number;
  activeDays: number;
  hardestSolved: string;
  activityByDay?: Record<string, number>;
  ratingHistory: { date: string; rating: number; contestName: string; rank: number }[];
  difficultyBuckets: { label: string; count: number; color: string }[];
  solvedProblems: ProblemItem[];
  upsolveProblems: ProblemItem[];
  recommendedProblems: ProblemItem[];
  dailyFiveLadder: ProblemItem[];
  tagAnalysis: {
    tag: string;
    solvedCount: number;
    status: 'Strong' | 'Developing' | 'Needs Work';
    studyResources: { title: string; url: string; chapter?: string }[];
  }[];
}
