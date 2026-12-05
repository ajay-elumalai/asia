'use client';
import React, { useEffect, useState } from 'react';
import { Calendar, ExternalLink, Radio } from 'lucide-react';

interface Contest {
  id: string;
  platform: 'Codeforces' | 'AtCoder' | 'LeetCode';
  name: string;
  startTimeSeconds: number;
  durationSeconds: number;
  url: string;
}

function toGCalUrl(c: Contest) {
  const fmt = (sec: number) => new Date(sec * 1000).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const dates = `${fmt(c.startTimeSeconds)}/${fmt(c.startTimeSeconds + c.durationSeconds)}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`[${c.platform}] ${c.name}`)}&dates=${dates}&details=${encodeURIComponent(c.url)}`;
}

export default function ContestRadar() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    fetch('/api/contests')
      .then((r) => r.json())
      .then((d) => setContests(d.contests || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const id = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const next = contests[0];
  const diff = next ? Math.max(0, next.startTimeSeconds - nowSec) : 0;
  const d = Math.floor(diff / 86400);
  const h = Math.floor((diff % 86400) / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-emerald-600" />
          <h3 className="font-bold text-base">Live Upcoming Contests Radar</h3>
        </div>
        {next && (
          <span className="font-mono text-xs px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800 font-semibold">
            Next in {d}d : {String(h).padStart(2, '0')}h : {String(m).padStart(2, '0')}m : {String(s).padStart(2, '0')}s
          </span>
        )}
      </div>

      {loading ? (
        <p className="text-xs text-slate-500">Fetching live contest schedule...</p>
      ) : contests.length === 0 ? (
        <p className="text-xs text-slate-500">No upcoming contests found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {contests.slice(0, 6).map((c) => {
            const badgeCls =
              c.platform === 'Codeforces'
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                : c.platform === 'AtCoder'
                ? 'bg-teal-50 text-teal-700 border-teal-200'
                : 'bg-amber-50 text-amber-700 border-amber-200';
            return (
              <div key={c.id} className="p-3 rounded border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-2 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${badgeCls}`}>{c.platform}</span>
                    <span className="font-mono text-[10px] text-slate-500">{Math.round(c.durationSeconds / 60)}m</span>
                  </div>
                  <div className="font-semibold text-slate-800 dark:text-slate-100 line-clamp-2">{c.name}</div>
                  <div className="text-[11px] text-slate-500 font-mono">{new Date(c.startTimeSeconds * 1000).toLocaleString()}</div>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 font-semibold inline-flex items-center gap-1 hover:underline">
                    Open <ExternalLink className="w-3 h-3" />
                  </a>
                  <a href={toGCalUrl(c)} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-indigo-600 inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Google Cal
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
