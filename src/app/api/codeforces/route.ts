import { NextResponse } from 'next/server';

const cache = new Map<string, { ts: number; data: unknown }>();
const TTL = 5 * 60 * 1000;

export async function POST(req: Request) {
  try {
    const { handle } = await req.json();
    if (!handle) return NextResponse.json({ error: 'Handle is required' }, { status: 400 });

    const key = handle.toLowerCase();
    const hit = cache.get(key);
    if (hit && Date.now() - hit.ts < TTL) {
      return NextResponse.json(hit.data);
    }

    const [infoRes, ratingRes, statusRes, probRes] = await Promise.all([
      fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`),
      fetch(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`),
      fetch(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=3000`),
      fetch('https://codeforces.com/api/problemset.problems').catch(() => null),
    ]);

    const [info, rating, status] = await Promise.all([infoRes.json(), ratingRes.json(), statusRes.json()]);
    if (info.status !== 'OK') {
      return NextResponse.json({ error: info.comment || 'User not found' }, { status: 404 });
    }
    const probJson = probRes && probRes.ok ? await probRes.json() : null;
    const catalog = probJson?.status === 'OK' ? probJson.result.problems.slice(0, 1500) : [];

    const data = {
      user: info.result[0],
      contests: rating.status === 'OK' ? rating.result : [],
      submissions: status.status === 'OK' ? status.result : [],
      catalog,
    };
    cache.set(key, { ts: Date.now(), data });
    return NextResponse.json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Codeforces API error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
