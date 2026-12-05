import { NextResponse } from 'next/server';

interface CsesTask {
  id: string;
  title: string;
  cat: string;
}

let csesCatalogCache: { ts: number; tasks: CsesTask[] } = { ts: 0, tasks: [] };
const CATALOG_TTL = 60 * 60 * 1000;

async function getLiveCsesCatalog(): Promise<CsesTask[]> {
  if (csesCatalogCache.tasks.length && Date.now() - csesCatalogCache.ts < CATALOG_TTL) {
    return csesCatalogCache.tasks;
  }
  try {
    const res = await fetch('https://cses.fi/problemset/', {
      headers: { 'User-Agent': 'ASIA-CP-Trainer/1.0' },
    });
    if (!res.ok) return csesCatalogCache.tasks;
    const html = await res.text();
    const tasks: CsesTask[] = [];
    // Split by category headings <h2>Category</h2>
    const sections = html.split(/<h2>/);
    for (const sec of sections.slice(1)) {
      const catMatch = sec.match(/^([^<]+)<\/h2>/);
      const cat = catMatch ? catMatch[1].trim() : 'General';
      if (cat === 'General') continue;
      for (const m of sec.matchAll(/href="\/problemset\/task\/(\d+)"[^>]*>([^<]+)<\/a>/g)) {
        tasks.push({ id: m[1], title: m[2].trim(), cat });
      }
    }
    if (tasks.length) {
      csesCatalogCache = { ts: Date.now(), tasks };
    }
    return csesCatalogCache.tasks;
  } catch {
    return csesCatalogCache.tasks;
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();
    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    const catalog = await getLiveCsesCatalog();

    if (!/^\d+$/.test(String(userId))) {
      return NextResponse.json({ userId, mode: 'manual', solvedIds: [], catalog });
    }

    const res = await fetch(`https://cses.fi/user/${userId}`, {
      headers: { 'User-Agent': 'ASIA-CP-Trainer/1.0' },
    });
    if (!res.ok) {
      return NextResponse.json({ userId, mode: 'manual', solvedIds: [], catalog });
    }
    const html = await res.text();
    const solvedIds = Array.from(
      new Set([...html.matchAll(/\/problemset\/task\/(\d+)/g)].map((m) => m[1]))
    );
    return NextResponse.json({ userId, mode: 'synced', solvedIds, catalog });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'CSES fetch error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
