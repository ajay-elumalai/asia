export interface TopicStudyLesson {
  tag: string;
  intuition: string;
  steps: string[];
  complexity: string;
  cpp20: string;
  bugs: string[];
  links: { title: string; url: string }[];
  cphChapter: string;
}

const TOPIC_DB: Record<
  string,
  {
    cpAlgo: string;
    usaco: string;
    cph: string;
    cphPage: number;
    intuition: string;
    steps: string[];
    complexity: string;
    cpp20: string;
    bugs: string[];
  }
> = {
  dp: {
    cpAlgo: 'https://cp-algorithms.com/dynamic_programming/intro-to-dp.html',
    usaco: 'https://usaco.guide/gold/intro-dp',
    cph: 'Chapter 7: Dynamic Programming',
    cphPage: 65,
    intuition: 'Use DP when a problem asks for min/max/count of ways and has overlapping subproblems with optimal substructure.',
    steps: ['Define dp[state] clearly.', 'Identify base cases (dp[0]).', 'Write state transition from smaller subproblems.', 'Iterate in topological order of states.'],
    complexity: 'Time: O(States * Transitions) | Space: O(States)',
    cpp20: `#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n  int n = 10;\n  vector<long long> dp(n + 1, 0);\n  dp[0] = 1; // base case\n  for (int i = 1; i <= n; i++) {\n    dp[i] += dp[i - 1];\n    if (i >= 2) dp[i] += dp[i - 2];\n  }\n  cout << dp[n] << "\\n";\n}`,
    bugs: ['Forgetting base cases like dp[0] = 1.', 'Integer overflow — always use long long.', 'Out-of-bounds access when i < step.'],
  },
  'binary search': {
    cpAlgo: 'https://cp-algorithms.com/num_methods/binary_search.html',
    usaco: 'https://usaco.guide/silver/binary-search',
    cph: 'Chapter 3: Sorting & Binary Search',
    cphPage: 31,
    intuition: 'Use when searching a monotonic predicate f(x) (false...false, true...true) or finding min/max feasible answer.',
    steps: ['Define monotonic check(mid) function.', 'Set lo = min possible, hi = max possible.', 'Shrink [lo, hi] until lo == hi.'],
    complexity: 'Time: O(log(Range) * check) | Space: O(1)',
    cpp20: `#include <bits/stdc++.h>\nusing namespace std;\nbool ok(long long mid) { return mid * mid >= 100; }\nint main() {\n  long long lo = 0, hi = 1e9;\n  while (lo < hi) {\n    long long mid = lo + (hi - lo) / 2;\n    if (ok(mid)) hi = mid;\n    else lo = mid + 1;\n  }\n  cout << lo << "\\n";\n}`,
    bugs: ['Infinite loop when mid = lo + (hi - lo) / 2 with lo = mid.', 'hi not large enough (use 1e18 for sum/time answers).', 'Overflow in mid * mid without long long.'],
  },
  greedy: {
    cpAlgo: 'https://cp-algorithms.com/schedules/schedule_one_machine.html',
    usaco: 'https://usaco.guide/bronze/intro-greedy',
    cph: 'Chapter 6: Greedy Algorithms',
    cphPage: 57,
    intuition: 'Use when sorting by a key (end time, ratio, smallest cost) lets you make locally optimal choices without backtracking.',
    steps: ['Find the right sorting key.', 'Prove exchange argument on 2 adjacent items.', 'Iterate and maintain running state.'],
    complexity: 'Time: O(N log N) | Space: O(1)',
    cpp20: `#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n  vector<pair<long long, long long>> segs = {{1, 3}, {2, 5}, {4, 6}};\n  sort(segs.begin(), segs.end(), [](auto &a, auto &b) { return a.second < b.second; });\n  long long cur = -1e18, cnt = 0;\n  for (auto &[l, r] : segs) if (l >= cur) { cnt++; cur = r; }\n  cout << cnt << "\\n";\n}`,
    bugs: ['Sorting by start time instead of end time.', 'Not handling ties in comparator.', 'Assuming greedy works without testing counterexamples.'],
  },
  'number theory': {
    cpAlgo: 'https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html',
    usaco: 'https://usaco.guide/silver/divisibility',
    cph: 'Chapter 21: Number Theory',
    cphPage: 197,
    intuition: 'Use for divisibility, primes, GCD/LCM, and modular arithmetic under 10^9+7 or 998244353.',
    steps: ['Factorize or sieve up to sqrt(N) or MAXN.', 'Apply std::gcd / std::lcm.', 'Use modular exponentiation for division mod P.'],
    complexity: 'Time: O(N log log N) sieve or O(sqrt(N)) | Space: O(N)',
    cpp20: `#include <bits/stdc++.h>\nusing namespace std;\nlong long modpow(long long a, long long b, long long m) {\n  long long r = 1; a %= m;\n  while (b > 0) { if (b & 1) r = r * a % m; a = a * a % m; b >>= 1; }\n  return r;\n}`,
    bugs: ['Overflow in a * b before % m.', 'Using / instead of modular inverse mod P.', 'Negative modulo in C++: use ((x % m) + m) % m.'],
  },
  graphs: {
    cpAlgo: 'https://cp-algorithms.com/graph/breadth-first-search.html',
    usaco: 'https://usaco.guide/silver/graph-traversal',
    cph: 'Chapter 11-13: Graph Algorithms',
    cphPage: 109,
    intuition: 'Model entities as nodes and relationships/transitions as edges; use BFS for unweighted shortest paths and DFS for components.',
    steps: ['Build adjacency list adj[n + 1].', 'Track visited[] or dist[] array.', 'Run BFS/DFS from source(s).'],
    complexity: 'Time: O(V + E) | Space: O(V + E)',
    cpp20: `#include <bits/stdc++.h>\nusing namespace std;\nvoid bfs(int s, vector<vector<int>> &adj, vector<int> &dist) {\n  queue<int> q; q.push(s); dist[s] = 0;\n  while (!q.empty()) {\n    int u = q.front(); q.pop();\n    for (int v : adj[u]) if (dist[v] == -1) { dist[v] = dist[u] + 1; q.push(v); }\n  }\n}`,
    bugs: ['Forgetting visited check causing infinite loops on cycles.', 'Using 0-indexed vs 1-indexed nodes inconsistently.', 'Stack overflow in deep recursive DFS on 10^5 chain.'],
  },
  trees: {
    cpAlgo: 'https://cp-algorithms.com/graph/lca.html',
    usaco: 'https://usaco.guide/silver/intro-tree',
    cph: 'Chapter 14: Tree Algorithms',
    cphPage: 133,
    intuition: 'A tree has N nodes and N-1 edges with a unique path between any two nodes; pass parent p in DFS to avoid visited[].',
    steps: ['Root tree at node 1.', 'DFS(u, p) to compute subtree sizes / depth / DP.', 'Combine child results into parent u.'],
    complexity: 'Time: O(N) | Space: O(N)',
    cpp20: `#include <bits/stdc++.h>\nusing namespace std;\nvoid dfs(int u, int p, vector<vector<int>> &adj, vector<int> &sub) {\n  sub[u] = 1;\n  for (int v : adj[u]) if (v != p) { dfs(v, u, adj, sub); sub[u] += sub[v]; }\n}`,
    bugs: ['Forgetting v != p check.', 'Not handling N = 1 (single node tree).', 'Overflowing subtree sum in int instead of long long.'],
  },
};

export function resolveTopicStudy(rawTag: string): TopicStudyLesson {
  const norm = rawTag.trim().toLowerCase();
  const aliasMap: Record<string, string> = {
    'dynamic programming': 'dp',
    'dfs and similar': 'graphs',
    'shortest paths': 'graphs',
    'graph': 'graphs',
    'tree': 'trees',
    'math': 'number theory',
    'combinatorics': 'number theory',
  };
  const key = TOPIC_DB[norm] ? norm : aliasMap[norm] || '';
  const entry = TOPIC_DB[key];
  const encoded = encodeURIComponent(norm);

  if (entry) {
    return {
      tag: rawTag,
      intuition: entry.intuition,
      steps: entry.steps,
      complexity: entry.complexity,
      cpp20: entry.cpp20,
      bugs: entry.bugs,
      cphChapter: `${entry.cph} (p. ${entry.cphPage})`,
      links: [
        { title: `CP-Algorithms: ${rawTag}`, url: entry.cpAlgo },
        { title: `USACO Guide: ${rawTag}`, url: entry.usaco },
        { title: `CPH Book: ${entry.cph}`, url: `https://cses.fi/book/book.pdf#page=${entry.cphPage}` },
        { title: `Codeforces Problemset (${rawTag})`, url: `https://codeforces.com/problemset?tags=${encoded}` },
      ],
    };
  }

  return {
    tag: rawTag,
    intuition: `Identify the core invariant for ${rawTag}, test N = 1, 2, 3 by hand on the Excalidraw canvas, and check constraints for O(N) or O(N log N).`,
    steps: ['Read constraints carefully (N <= 10^5 -> O(N log N)).', 'Trace small examples manually.', 'Verify edge cases (0, 1, duplicates, overflow) before coding.'],
    complexity: 'Time: Target O(N) or O(N log N) | Space: O(N)',
    cpp20: `#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n  ios::sync_with_stdio(false);\n  cin.tie(nullptr);\n  // Practice ${rawTag} problems systematically\n}`,
    bugs: ['Using 32-bit int instead of 64-bit long long.', 'Off-by-one bounds in loops.', 'Missing empty or single-element edge cases.'],
    cphChapter: 'Competitive Programmer\'s Handbook (Full Text)',
    links: [
      { title: `CP-Algorithms Search: ${rawTag}`, url: `https://cp-algorithms.com/?q=${encoded}` },
      { title: `USACO Guide Search: ${rawTag}`, url: `https://usaco.guide/search?q=${encoded}` },
      { title: 'Competitive Programmer\'s Handbook (PDF)', url: 'https://cses.fi/book/book.pdf' },
      { title: `Codeforces Problemset (${rawTag})`, url: `https://codeforces.com/problemset?tags=${encoded}` },
    ],
  };
}
