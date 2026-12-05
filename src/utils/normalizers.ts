import { NormalizedPlatformData, ProblemItem } from './normalizePlatformData';

const STUDY_MAP: Record<string, { title: string; url: string; chapter?: string }[]> = {
  dp: [
    { title: 'CP-Algorithms: Intro to DP', url: 'https://cp-algorithms.com/dynamic_programming/intro-to-dp.html' },
    { title: 'CPH: Dynamic Programming (Ch. 7)', url: 'https://cses.fi/book/book.pdf', chapter: 'Chapter 7' },
  ],
  'binary search': [
    { title: 'USACO Guide: Binary Search', url: 'https://usaco.guide/silver/binary-search' },
    { title: 'CPH: Sorting & Binary Search (Ch. 3)', url: 'https://cses.fi/book/book.pdf', chapter: 'Chapter 3' },
  ],
  greedy: [
    { title: 'USACO Guide: Greedy Algorithms', url: 'https://usaco.guide/bronze/intro-greedy' },
    { title: 'CPH: Greedy Algorithms (Ch. 6)', url: 'https://cses.fi/book/book.pdf', chapter: 'Chapter 6' },
  ],
  graphs: [
    { title: 'CP-Algorithms: BFS / DFS', url: 'https://cp-algorithms.com/graph/breadth-first-search.html' },
    { title: 'CPH: Graph Algorithms (Ch. 11-13)', url: 'https://cses.fi/book/book.pdf', chapter: 'Chapter 11' },
  ],
  trees: [
    { title: 'USACO Guide: Tree Algorithms', url: 'https://usaco.guide/silver/intro-tree' },
    { title: 'CPH: Tree Algorithms (Ch. 14)', url: 'https://cses.fi/book/book.pdf', chapter: 'Chapter 14' },
  ],
  'number theory': [
    { title: 'CP-Algorithms: Sieve of Eratosthenes', url: 'https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html' },
    { title: 'CPH: Number Theory (Ch. 21)', url: 'https://cses.fi/book/book.pdf', chapter: 'Chapter 21' },
  ],
  'data structures': [
    { title: 'CP-Algorithms: Fenwick / Segment Tree', url: 'https://cp-algorithms.com/data_structures/fenwick.html' },
    { title: 'CPH: Data Structures (Ch. 4 & 9)', url: 'https://cses.fi/book/book.pdf', chapter: 'Chapter 4' },
  ],
};

function getResources(tag: string) {
  const key = tag.toLowerCase();
  return (
    STUDY_MAP[key] || [
      { title: 'CP-Algorithms Reference', url: 'https://cp-algorithms.com/' },
      { title: 'USACO Guide', url: 'https://usaco.guide/' },
    ]
  );
}

function computeStreaks(timestampsSec: number[]) {
  const activityByDay: Record<string, number> = {};
  for (const t of timestampsSec) {
    if (!t) continue;
    const key = new Date(t * 1000).toISOString().slice(0, 10);
    activityByDay[key] = (activityByDay[key] || 0) + 1;
  }
  const daySet = new Set(Object.keys(activityByDay));
  const days = Array.from(daySet).sort();
  let best = 0;
  let cur = 0;
  let prev: Date | null = null;
  for (const d of days) {
    const dt = new Date(d);
    if (prev && (dt.getTime() - prev.getTime()) / 86400000 === 1) cur++;
    else cur = 1;
    if (cur > best) best = cur;
    prev = dt;
  }
  const today = new Date().toISOString().slice(0, 10);
  const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  let current = 0;
  let check = daySet.has(today) ? new Date(today) : daySet.has(yest) ? new Date(yest) : null;
  while (check && daySet.has(check.toISOString().slice(0, 10))) {
    current++;
    check = new Date(check.getTime() - 86400000);
  }
  return { activeDays: days.length, currentStreak: current, bestStreak: best, activityByDay };
}

export function normalizeCodeforces(raw: any): NormalizedPlatformData {
  const u = raw.user;
  const contests = raw.contests || [];
  const subs = raw.submissions || [];
  const catalog = raw.catalog || [];

  const solvedMap = new Map<string, ProblemItem>();
  const failedMap = new Map<string, ProblemItem>();
  const tagCounts: Record<string, number> = {};

  for (const s of subs) {
    if (!s.problem) continue;
    const key = `${s.problem.contestId || 'gym'}-${s.problem.index}`;
    const item: ProblemItem = {
      id: key,
      title: `${s.problem.contestId || ''}${s.problem.index}. ${s.problem.name}`,
      url: `https://codeforces.com/problemset/problem/${s.problem.contestId}/${s.problem.index}`,
      rating: s.problem.rating,
      tags: s.problem.tags || [],
      status: s.verdict === 'OK' ? 'AC' : s.verdict === 'TIME_LIMIT_EXCEEDED' ? 'TLE' : 'WA',
    };
    if (s.verdict === 'OK') {
      if (!solvedMap.has(key)) {
        solvedMap.set(key, item);
        for (const t of item.tags) tagCounts[t] = (tagCounts[t] || 0) + 1;
      }
    } else if (!failedMap.has(key)) {
      failedMap.set(key, item);
    }
  }

  const solvedProblems = Array.from(solvedMap.values());
  const upsolveProblems = Array.from(failedMap.values()).filter((p) => !solvedMap.has(p.id));
  const acCount = subs.filter((s: any) => s.verdict === 'OK').length;
  const streaks = computeStreaks(subs.map((s: any) => s.creationTimeSeconds));
  const rated = solvedProblems.filter((p) => p.rating).map((p) => p.rating as number);

  const buckets = [
    { label: '800', count: rated.filter((r) => r < 1000).length, color: '#64748b' },
    { label: '1000', count: rated.filter((r) => r >= 1000 && r < 1200).length, color: '#10b981' },
    { label: '1200', count: rated.filter((r) => r >= 1200 && r < 1400).length, color: '#06b6d4' },
    { label: '1400', count: rated.filter((r) => r >= 1400 && r < 1600).length, color: '#3b82f6' },
    { label: '1600+', count: rated.filter((r) => r >= 1600).length, color: '#8b5cf6' },
  ];

  const coreTags = ['implementation', 'math', 'greedy', 'constructive algorithms', 'number theory', 'sortings', 'binary search', 'two pointers', 'dp', 'graphs', 'trees', 'strings', 'bitmasks', 'data structures'];
  const strongThresh = Math.max(5, Math.round(solvedProblems.length * 0.1));
  const devThresh = Math.max(2, Math.round(solvedProblems.length * 0.04));
  const tagAnalysis = coreTags.map((tag) => {
    const c = tagCounts[tag] || 0;
    const status: 'Strong' | 'Developing' | 'Needs Work' = c >= strongThresh ? 'Strong' : c >= devThresh ? 'Developing' : 'Needs Work';
    return { tag, solvedCount: c, status, studyResources: getResources(tag) };
  });

  const weakSet = new Set(tagAnalysis.filter((t) => t.status === 'Needs Work').map((t) => t.tag));
  const targetMin = Math.max(800, Math.floor(((u.rating || 900) - 100) / 100) * 100);
  const recPool: ProblemItem[] = catalog
    .filter((p: any) => p.rating && p.contestId && p.rating >= targetMin && p.rating <= targetMin + 300 && !solvedMap.has(`${p.contestId}-${p.index}`))
    .filter((p: any) => weakSet.size === 0 || (p.tags || []).some((t: string) => weakSet.has(t)))
    .slice(0, 15)
    .map((p: any) => ({
      id: `${p.contestId}-${p.index}`,
      title: `${p.contestId}${p.index}. ${p.name}`,
      url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
      rating: p.rating,
      tags: p.tags || [],
      status: 'UNSOLVED' as const,
    }));

  const dailyFiveLadder = [
    ...recPool.slice(0, 4),
    ...upsolveProblems.slice(0, 1),
  ].slice(0, 5);

  return {
    platform: 'codeforces',
    handle: u.handle,
    rankTitle: u.rank || 'unrated',
    currentRating: u.rating || 0,
    maxRating: u.maxRating || 0,
    contestsCount: contests.length,
    bestRank: contests.length ? `#${Math.min(...contests.map((c: any) => c.rank)).toLocaleString()}` : '-',
    globalOrCountryRank: u.country || '-',
    totalSolved: solvedProblems.length,
    acceptanceRate: subs.length ? Math.round((acCount / subs.length) * 100) : 0,
    ...streaks,
    hardestSolved: rated.length ? String(Math.max(...rated)) : '-',
    ratingHistory: contests.map((c: any) => ({
      date: new Date(c.ratingUpdateTimeSeconds * 1000).toISOString().slice(0, 10),
      rating: c.newRating,
      contestName: c.contestName,
      rank: c.rank,
    })),
    difficultyBuckets: buckets,
    solvedProblems,
    upsolveProblems,
    recommendedProblems: recPool,
    dailyFiveLadder,
    tagAnalysis,
  };
}

export function normalizeAtCoder(raw: any): NormalizedPlatformData {
  const subs = raw.submissions || [];
  const history = raw.history || [];
  const problems = raw.problems || [];
  const models = raw.models || {};

  const probTitleMap = new Map<string, { title: string; contest_id: string }>();
  for (const p of problems) probTitleMap.set(p.id, { title: p.title, contest_id: p.contest_id });

  const suffixToTags = (id: string): string[] => {
    if (id.endsWith('_a')) return ['implementation'];
    if (id.endsWith('_b')) return ['implementation', 'math'];
    if (id.endsWith('_c')) return ['greedy', 'constructive algorithms'];
    if (id.endsWith('_d')) return ['dp', 'binary search'];
    if (id.endsWith('_e')) return ['graphs', 'data structures'];
    if (id.endsWith('_f') || id.endsWith('_g')) return ['trees', 'dp'];
    return ['math'];
  };

  const solvedMap = new Map<string, ProblemItem>();
  const failedMap = new Map<string, ProblemItem>();
  const tagCounts: Record<string, number> = {};

  for (const s of subs) {
    const meta = probTitleMap.get(s.problem_id);
    const diff = models[s.problem_id]?.difficulty;
    const tags = suffixToTags(s.problem_id);
    const item: ProblemItem = {
      id: s.problem_id,
      title: meta ? meta.title : s.problem_id,
      url: `https://atcoder.jp/contests/${s.contest_id}/tasks/${s.problem_id}`,
      rating: typeof diff === 'number' ? Math.max(0, Math.round(diff)) : undefined,
      tags,
      status: s.result === 'AC' ? 'AC' : s.result === 'TLE' ? 'TLE' : 'WA',
    };
    if (s.result === 'AC') {
      if (!solvedMap.has(s.problem_id)) {
        solvedMap.set(s.problem_id, item);
        for (const t of tags) tagCounts[t] = (tagCounts[t] || 0) + 1;
      }
    } else if (!failedMap.has(s.problem_id)) {
      failedMap.set(s.problem_id, item);
    }
  }

  const solvedProblems = Array.from(solvedMap.values());
  const upsolveProblems = Array.from(failedMap.values()).filter((p) => !solvedMap.has(p.id));
  const acCount = subs.filter((s: any) => s.result === 'AC').length;
  const streaks = computeStreaks(subs.map((s: any) => s.epoch_second));
  const rated = solvedProblems.filter((p) => typeof p.rating === 'number').map((p) => p.rating as number);

  const latestRating = history.length ? history[history.length - 1].NewRating : 0;
  const maxRating = history.length ? Math.max(...history.map((h: any) => h.NewRating)) : 0;
  const rankTitle = latestRating >= 2000 ? 'Yellow+' : latestRating >= 1600 ? 'Blue' : latestRating >= 1200 ? 'Cyan' : latestRating >= 800 ? 'Green' : latestRating >= 400 ? 'Brown' : 'Gray';

  const buckets = [
    { label: 'Gray', count: rated.filter((r) => r < 400).length, color: '#64748b' },
    { label: 'Brown', count: rated.filter((r) => r >= 400 && r < 800).length, color: '#a16207' },
    { label: 'Green', count: rated.filter((r) => r >= 800 && r < 1200).length, color: '#10b981' },
    { label: 'Cyan', count: rated.filter((r) => r >= 1200 && r < 1600).length, color: '#06b6d4' },
    { label: 'Blue+', count: rated.filter((r) => r >= 1600).length, color: '#3b82f6' },
  ];

  const coreTags = ['implementation', 'math', 'greedy', 'constructive algorithms', 'number theory', 'sortings', 'binary search', 'two pointers', 'dp', 'graphs', 'trees', 'strings', 'bitmasks', 'data structures'];
  const strongThresh = Math.max(3, Math.round(solvedProblems.length * 0.15));
  const tagAnalysis = coreTags.map((tag) => {
    const c = tagCounts[tag] || 0;
    const status: 'Strong' | 'Developing' | 'Needs Work' = c >= strongThresh ? 'Strong' : c >= 1 ? 'Developing' : 'Needs Work';
    return { tag, solvedCount: c, status, studyResources: getResources(tag) };
  });

  const targetSuffix = solvedProblems.length < 30 ? '_b' : solvedProblems.length < 80 ? '_c' : '_d';
  const recPool: ProblemItem[] = problems
    .filter((p: any) => p.contest_id?.startsWith('abc') && p.id?.endsWith(targetSuffix) && !solvedMap.has(p.id))
    .slice(-15)
    .map((p: any) => ({
      id: p.id,
      title: p.title,
      url: `https://atcoder.jp/contests/${p.contest_id}/tasks/${p.id}`,
      rating: typeof models[p.id]?.difficulty === 'number' ? Math.max(0, Math.round(models[p.id].difficulty)) : undefined,
      tags: suffixToTags(p.id),
      status: 'UNSOLVED' as const,
    }));

  return {
    platform: 'atcoder',
    handle: raw.handle,
    rankTitle,
    currentRating: latestRating,
    maxRating,
    contestsCount: history.length,
    bestRank: history.length ? `#${Math.min(...history.map((h: any) => h.Place)).toLocaleString()}` : '-',
    globalOrCountryRank: raw.acRank?.rank ? `#${raw.acRank.rank.toLocaleString()}` : '-',
    totalSolved: solvedProblems.length,
    acceptanceRate: subs.length ? Math.round((acCount / subs.length) * 100) : 0,
    ...streaks,
    hardestSolved: rated.length ? String(Math.max(...rated)) : '-',
    ratingHistory: history.map((h: any) => ({
      date: (h.EndTime || '').slice(0, 10),
      rating: h.NewRating,
      contestName: h.ContestName,
      rank: h.Place,
    })),
    difficultyBuckets: buckets,
    solvedProblems,
    upsolveProblems,
    recommendedProblems: recPool,
    dailyFiveLadder: [...recPool.slice(0, 4), ...upsolveProblems.slice(0, 1)].slice(0, 5),
    tagAnalysis,
  };
}

export function normalizeLeetCode(raw: any): NormalizedPlatformData {
  const u = raw.matchedUser;
  const contest = raw.userContestRanking;
  const hist = (raw.userContestRankingHistory || []).filter((h: any) => h.attended);
  const recent = raw.recentSubmissionList || [];
  const catalog = raw.problemsetQuestionList?.questions || [];

  const acNums = u.submitStatsGlobal?.acSubmissionNum || [];
  const totNums = u.submitStatsGlobal?.totalSubmissionNum || [];
  const getCount = (arr: any[], diff: string) => arr.find((x) => x.difficulty === diff)?.count || 0;
  const getSubs = (arr: any[], diff: string) => arr.find((x) => x.difficulty === diff)?.submissions || 0;

  const totalSolved = getCount(acNums, 'All');
  const acSubs = getSubs(acNums, 'All');
  const allSubs = getSubs(totNums, 'All');

  const tagCounts: Record<string, number> = {};
  const allTagGroups = [
    ...(u.tagProblemCounts?.fundamental || []),
    ...(u.tagProblemCounts?.intermediate || []),
    ...(u.tagProblemCounts?.advanced || []),
  ];
  for (const t of allTagGroups) {
    tagCounts[t.tagName.toLowerCase()] = t.problemsSolved;
  }

  const canonicalLC = [
    'array', 'hash table', 'two pointers', 'sliding window', 'binary search',
    'stack', 'dynamic programming', 'greedy', 'graph', 'tree',
    'backtracking', 'heap (priority queue)', 'bit manipulation', 'math', 'trie', 'union find',
  ];
  const tagAnalysis = canonicalLC.map((tag) => {
    const c = tagCounts[tag] || 0;
    const status: 'Strong' | 'Developing' | 'Needs Work' = c >= 12 ? 'Strong' : c >= 3 ? 'Developing' : 'Needs Work';
    return { tag, solvedCount: c, status, studyResources: getResources(tag) };
  });

  const solvedProblems: ProblemItem[] = recent
    .filter((s: any) => s.statusDisplay === 'Accepted')
    .map((s: any) => ({
      id: s.titleSlug,
      title: s.title,
      url: `https://leetcode.com/problems/${s.titleSlug}/`,
      tags: [s.lang || 'Accepted'],
      status: 'AC' as const,
    }));

  const upsolveProblems: ProblemItem[] = recent
    .filter((s: any) => s.statusDisplay !== 'Accepted')
    .map((s: any) => ({
      id: s.titleSlug,
      title: s.title,
      url: `https://leetcode.com/problems/${s.titleSlug}/`,
      tags: [s.statusDisplay],
      status: 'WA' as const,
    }));

  const solvedSlugs = new Set(solvedProblems.map((p) => p.id));
  const recPool: ProblemItem[] = catalog
    .filter((q: any) => !solvedSlugs.has(q.titleSlug))
    .slice(0, 15)
    .map((q: any) => ({
      id: q.frontendQuestionId,
      title: `${q.frontendQuestionId}. ${q.title}`,
      url: `https://leetcode.com/problems/${q.titleSlug}/`,
      rating: q.difficulty === 'Easy' ? 1000 : q.difficulty === 'Medium' ? 1500 : 2000,
      tags: (q.topicTags || []).map((t: any) => t.name),
      status: 'UNSOLVED' as const,
    }));

  const curRating = contest?.rating ? Math.round(contest.rating) : 0;
  const lcActivity: Record<string, number> = {};
  try {
    const calObj = JSON.parse(u.userCalendar?.submissionCalendar || '{}');
    for (const [ts, cnt] of Object.entries(calObj)) {
      const key = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
      lcActivity[key] = (lcActivity[key] || 0) + Number(cnt);
    }
  } catch {}
  return {
    platform: 'leetcode',
    handle: u.username,
    rankTitle: curRating >= 2100 ? 'Guardian' : curRating >= 1850 ? 'Knight' : 'Competitor',
    currentRating: curRating,
    maxRating: hist.length ? Math.max(...hist.map((h: any) => Math.round(h.rating))) : curRating,
    contestsCount: contest?.attendedContestsCount || 0,
    bestRank: hist.length ? `#${Math.min(...hist.map((h: any) => h.ranking)).toLocaleString()}` : '-',
    globalOrCountryRank: u.profile?.ranking ? `#${u.profile.ranking.toLocaleString()}` : '-',
    totalSolved,
    acceptanceRate: allSubs ? Math.round((acSubs / allSubs) * 100) : 0,
    currentStreak: u.userCalendar?.streak || 0,
    bestStreak: u.userCalendar?.streak || 0,
    activeDays: u.userCalendar?.totalActiveDays || 0,
    hardestSolved: getCount(acNums, 'Hard') > 0 ? 'Hard' : getCount(acNums, 'Medium') > 0 ? 'Medium' : 'Easy',
    activityByDay: lcActivity,
    ratingHistory: hist.map((h: any) => ({
      date: new Date((h.contest?.startTime || 0) * 1000).toISOString().slice(0, 10),
      rating: Math.round(h.rating),
      contestName: h.contest?.title || 'Contest',
      rank: h.ranking,
    })),
    difficultyBuckets: [
      { label: 'Easy', count: getCount(acNums, 'Easy'), color: '#10b981' },
      { label: 'Medium', count: getCount(acNums, 'Medium'), color: '#f59e0b' },
      { label: 'Hard', count: getCount(acNums, 'Hard'), color: '#ef4444' },
    ],
    solvedProblems,
    upsolveProblems,
    recommendedProblems: recPool,
    dailyFiveLadder: [...recPool.slice(0, 4), ...upsolveProblems.slice(0, 1)].slice(0, 5),
    tagAnalysis,
  };
}

export function normalizeCSES(
  handle: string,
  solvedIds: string[],
  catalog: { id: string; title: string; cat: string }[] = []
): NormalizedPlatformData {
  const solvedSet = new Set(solvedIds);
  const solvedProblems: ProblemItem[] = catalog
    .filter((t) => solvedSet.has(t.id))
    .map((t) => ({ id: t.id, title: t.title, url: `https://cses.fi/problemset/task/${t.id}`, tags: [t.cat], status: 'AC' }));
  const unsolved: ProblemItem[] = catalog
    .filter((t) => !solvedSet.has(t.id))
    .map((t) => ({ id: t.id, title: t.title, url: `https://cses.fi/problemset/task/${t.id}`, tags: [t.cat], status: 'UNSOLVED' }));

  const cats = Array.from(new Set(catalog.map((t) => t.cat)));
  const tagAnalysis = cats.map((cat) => {
    const c = solvedProblems.filter((p) => p.tags.includes(cat)).length;
    const status: 'Strong' | 'Developing' | 'Needs Work' = c >= 5 ? 'Strong' : c >= 1 ? 'Developing' : 'Needs Work';
    return { tag: cat, solvedCount: c, status, studyResources: getResources(cat) };
  });

  return {
    platform: 'cses',
    handle,
    rankTitle: 'CSES Learner',
    currentRating: solvedProblems.length * 10,
    maxRating: solvedProblems.length * 10,
    contestsCount: 0,
    bestRank: '-',
    globalOrCountryRank: '-',
    totalSolved: solvedProblems.length,
    acceptanceRate: solvedProblems.length ? 100 : 0,
    currentStreak: 0,
    bestStreak: 0,
    activeDays: 0,
    hardestSolved: solvedProblems.length ? solvedProblems[solvedProblems.length - 1].title : '-',
    ratingHistory: [],
    difficultyBuckets: cats.slice(0, 5).map((cat) => ({
      label: cat.split(' ')[0],
      count: solvedProblems.filter((p) => p.tags.includes(cat)).length,
      color: '#d97706',
    })),
    solvedProblems,
    upsolveProblems: [],
    recommendedProblems: unsolved,
    dailyFiveLadder: unsolved.slice(0, 5),
    tagAnalysis,
  };
}
