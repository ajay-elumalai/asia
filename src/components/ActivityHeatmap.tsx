'use client';
import React, { useMemo, useState } from 'react';
import { NormalizedPlatformData } from '@/utils/normalizePlatformData';

interface Props {
  cf: NormalizedPlatformData | null;
  ac: NormalizedPlatformData | null;
  lc: NormalizedPlatformData | null;
}

export default function ActivityHeatmap({ cf, ac, lc }: Props) {
  const [hover, setHover] = useState<{ date: string; total: number; cf: number; ac: number; lc: number } | null>(null);

  const { weeks, activeDays, curStreak, bestStreak } = useMemo(() => {
    const cfMap = cf?.activityByDay || {};
    const acMap = ac?.activityByDay || {};
    const lcMap = lc?.activityByDay || {};

    const today = new Date();
    const cells: { date: string; total: number; cf: number; ac: number; lc: number }[] = [];
    for (let i = 363; i >= 0; i--) {
      const dt = new Date(today.getTime() - i * 86400000);
      const key = dt.toISOString().slice(0, 10);
      const c1 = cfMap[key] || 0;
      const c2 = acMap[key] || 0;
      const c3 = lcMap[key] || 0;
      cells.push({ date: key, total: c1 + c2 + c3, cf: c1, ac: c2, lc: c3 });
    }

    let active = 0, best = 0, run = 0;
    for (const c of cells) {
      if (c.total > 0) {
        active++;
        run++;
        if (run > best) best = run;
      } else {
        run = 0;
      }
    }
    let cur = 0;
    for (let i = cells.length - 1; i >= 0; i--) {
      if (cells[i].total > 0) cur++;
      else if (i < cells.length - 1) break;
    }

    const wks: typeof cells[] = [];
    for (let i = 0; i < cells.length; i += 7) wks.push(cells.slice(i, i + 7));
    return { weeks: wks, activeDays: active, curStreak: cur, bestStreak: best };
  }, [cf, ac, lc]);

  const colorFor = (n: number) =>
    n === 0 ? 'bg-slate-100 dark:bg-slate-800' :
    n === 1 ? 'bg-emerald-200 dark:bg-emerald-900' :
    n <= 3 ? 'bg-emerald-400 dark:bg-emerald-700' :
    n <= 5 ? 'bg-emerald-500' :
    'bg-emerald-700';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Unified 365-Day Activity</div>
          <h3 className="font-bold text-base">Multi-Platform Contribution Heatmap</h3>
        </div>
        <div className="flex gap-4 font-mono text-xs text-slate-600 dark:text-slate-300">
          <span>Active: <strong>{activeDays}d</strong></span>
          <span>Current: <strong>{curStreak}d</strong></span>
          <span>Longest: <strong>{bestStreak}d</strong></span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex gap-1">
          {weeks.map((wk, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {wk.map((c) => (
                <div
                  key={c.date}
                  onMouseEnter={() => setHover(c)}
                  onMouseLeave={() => setHover(null)}
                  className={`w-2.5 h-2.5 rounded-sm ${colorFor(c.total)} cursor-pointer`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="text-xs font-mono text-slate-500 h-4">
        {hover ? `${hover.date} — ${hover.total} Submissions (${hover.cf} CF, ${hover.ac} AtCoder, ${hover.lc} LeetCode)` : 'Hover any day cell to inspect multi-platform breakdown'}
      </div>
    </div>
  );
}
