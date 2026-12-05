import { NextResponse } from 'next/server';

export interface UpcomingContest {
  id: string;
  platform: 'Codeforces' | 'AtCoder' | 'LeetCode';
  name: string;
  startTimeSeconds: number;
  durationSeconds: number;
  url: string;
}

let cache: { ts: number; contests: UpcomingContest[] } = { ts: 0, contests: [] };
const TTL = 15 * 60 * 1000;

export async function GET() {
  if (cache.contests.length && Date.now() - cache.ts < TTL) {
    return NextResponse.json({ contests: cache.contests });
  }

  const results: UpcomingContest[] = [];

  // 1. Codeforces
  try {
    const res = await fetch('https://codeforces.com/api/contest.list?gym=false');
    const json = await res.json();
    if (json.status === 'OK' && Array.isArray(json.result)) {
      for (const c of json.result) {
        if (c.phase === 'BEFORE') {
          results.push({
            id: `cf-${c.id}`,
            platform: 'Codeforces',
            name: c.name,
            startTimeSeconds: c.startTimeSeconds,
            durationSeconds: c.durationSeconds,
            url: `https://codeforces.com/contests/${c.id}`,
          });
        }
      }
    }
  } catch {}

  // 2. AtCoder
  try {
    const res = await fetch('https://atcoder.jp/contests/', {
      headers: { 'User-Agent': 'ASIA-CP-Trainer/1.0' },
    });
    if (res.ok) {
      const html = await res.text();
      const upcomingBlock = html.split('id="contest-table-upcoming"')[1]?.split('</table>')[0] || '';
      const rowMatches = upcomingBlock.matchAll(/<tr[\s\S]*?<\/tr>/g);
      for (const rm of rowMatches) {
        const row = rm[0];
        const timeMatch = row.match(/iso=([^"&]+)/);
        const linkMatch = row.match(/href="(\/contests\/[^"]+)"[^>]*>([^<]+)<\/a>/);
        const durMatch = row.match(/<td class="text-center">(\d+:\d+)<\/td>/);
        if (timeMatch && linkMatch) {
          const iso = decodeURIComponent(timeMatch[1]);
          const parsedMs = Date.parse(iso.replace(/(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/, '$1-$2-$3T$4:$5:00+09:00'));
          let durSec = 6000;
          if (durMatch) {
            const [hh, mm] = durMatch[1].split(':').map(Number);
            durSec = (hh * 60 + mm) * 60;
          }
          if (!Number.isNaN(parsedMs)) {
            results.push({
              id: `ac-${linkMatch[1]}`,
              platform: 'AtCoder',
              name: linkMatch[2].trim(),
              startTimeSeconds: Math.floor(parsedMs / 1000),
              durationSeconds: durSec,
              url: `https://atcoder.jp${linkMatch[1]}`,
            });
          }
        }
      }
    }
  } catch {}

  // 3. LeetCode
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com', 'User-Agent': 'Mozilla/5.0' },
      body: JSON.stringify({
        query: `query { topTwoContests { title titleSlug startTime duration } }`,
      }),
    });
    const json = await res.json();
    for (const c of json.data?.topTwoContests || []) {
      results.push({
        id: `lc-${c.titleSlug}`,
        platform: 'LeetCode',
        name: c.title,
        startTimeSeconds: c.startTime,
        durationSeconds: c.duration,
        url: `https://leetcode.com/contest/${c.titleSlug}/`,
      });
    }
  } catch {}

  results.sort((a, b) => a.startTimeSeconds - b.startTimeSeconds);
  cache = { ts: Date.now(), contests: results.slice(0, 12) };
  return NextResponse.json({ contests: cache.contests });
}
