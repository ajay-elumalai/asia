import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { url } = await req.json();
    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Valid URL is required' }, { status: 400 });
    }

    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase();
    const platform = host.includes('codeforces')
      ? 'Codeforces'
      : host.includes('atcoder')
      ? 'AtCoder'
      : host.includes('leetcode')
      ? 'LeetCode'
      : host.includes('cses')
      ? 'CSES'
      : host.includes('spoj')
      ? 'SPOJ'
      : 'Web';

    let title = parsed.pathname.split('/').filter(Boolean).pop() || url;
    try {
      const res = await fetch(parsed.toString(), {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ASIA-CP-Trainer/1.0)' },
      });
      if (res.ok) {
        const html = await res.text();
        const m = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        if (m && m[1]) {
          title = m[1]
            .replace(/\s*[-|]\s*(Codeforces|LeetCode|AtCoder|CSES|SPOJ).*$/i, '')
            .trim();
        }
      }
    } catch {}

    return NextResponse.json({
      id: `${platform.toLowerCase()}-${Date.now()}`,
      title,
      platform,
      url: parsed.toString(),
      status: 'To Solve',
    });
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }
}
