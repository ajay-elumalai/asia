import { NextResponse } from 'next/server';

let acCache: { ts: number; problems: unknown[]; models: Record<string, { difficulty?: number }> } = {
  ts: 0,
  problems: [],
  models: {},
};
const AC_TTL = 60 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const { handle } = await req.json();
    if (!handle) return NextResponse.json({ error: 'Handle is required' }, { status: 400 });

    const headers = { 'User-Agent': 'ASIA-CP-Trainer/1.0', Accept: 'application/json' };

    if (!acCache.problems.length || Date.now() - acCache.ts > AC_TTL) {
      const [pRes, mRes] = await Promise.all([
        fetch('https://kenkoooo.com/atcoder/resources/problems.json', { headers }).catch(() => null),
        fetch('https://kenkoooo.com/atcoder/resources/problem-models.json', { headers }).catch(() => null),
      ]);
      acCache = {
        ts: Date.now(),
        problems: pRes && pRes.ok ? await pRes.json() : [],
        models: mRes && mRes.ok ? await mRes.json() : {},
      };
    }

    const [rankRes, histRes, subRes] = await Promise.all([
      fetch(`https://kenkoooo.com/atcoder/atcoder-api/v3/user/ac_rank?user=${encodeURIComponent(handle)}`, { headers }).catch(() => null),
      fetch(`https://atcoder.jp/users/${encodeURIComponent(handle)}/history/json`, { headers }).catch(() => null),
      fetch(`https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${encodeURIComponent(handle)}&from_second=0`, { headers }).catch(() => null),
    ]);

    const submissions = subRes && subRes.ok ? await subRes.json() : [];
    const acRank = rankRes && rankRes.ok ? await rankRes.json() : null;
    const history = histRes && histRes.ok ? await histRes.json() : [];

    if ((!rankRes || !rankRes.ok) && (!histRes || !histRes.ok) && (!Array.isArray(submissions) || submissions.length === 0)) {
      return NextResponse.json({ error: 'AtCoder user not found' }, { status: 404 });
    }

    return NextResponse.json({
      handle,
      submissions: Array.isArray(submissions) ? submissions : [],
      acRank,
      history: Array.isArray(history) ? history : [],
      problems: acCache.problems,
      models: acCache.models,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'AtCoder API error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
