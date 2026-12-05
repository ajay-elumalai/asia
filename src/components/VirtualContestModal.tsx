'use client';
import React, { useEffect, useState } from 'react';
import { Play, X, CheckCircle2, Trophy } from 'lucide-react';

interface Props {
  platform: 'codeforces' | 'atcoder';
  onClose: () => void;
  onAutoUpsolve: (item: { id: string; title: string; url: string }) => void;
}

const SAMPLE_CONTESTS = {
  codeforces: [
    { id: '1985', name: 'Codeforces Round 952 (Div. 4)', prefix: 'https://codeforces.com/contest/1985/problem/' },
    { id: '1971', name: 'Codeforces Round 944 (Div. 4)', prefix: 'https://codeforces.com/contest/1971/problem/' },
    { id: '1955', name: 'Codeforces Round 938 (Div. 3)', prefix: 'https://codeforces.com/contest/1955/problem/' },
  ],
  atcoder: [
    { id: 'abc355', name: 'AtCoder Beginner Contest 355', prefix: 'https://atcoder.jp/contests/abc355/tasks/abc355_' },
    { id: 'abc354', name: 'AtCoder Beginner Contest 354', prefix: 'https://atcoder.jp/contests/abc354/tasks/abc354_' },
  ],
};

export default function VirtualContestModal({ platform, onClose, onAutoUpsolve }: Props) {
  const contests = SAMPLE_CONTESTS[platform];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [started, setStarted] = useState(false);
  const [secLeft, setSecLeft] = useState(2 * 60 * 60);
  const [solved, setSolved] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!started) return;
    const id = setInterval(() => setSecLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [started]);

  const contest = contests[selectedIdx];
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

  const finishContest = () => {
    let highestIdx = -1;
    letters.forEach((l, idx) => { if (solved[l]) highestIdx = idx; });
    const nextIdx = Math.min(letters.length - 1, highestIdx + 1);
    const targetLetter = letters[nextIdx];
    const probUrl = platform === 'codeforces'
      ? `${contest.prefix}${targetLetter}`
      : `${contest.prefix}${targetLetter.toLowerCase()}`;
    onAutoUpsolve({
      id: `${contest.id}-${targetLetter}`,
      title: `${contest.name} - Problem ${targetLetter}`,
      url: probUrl,
    });
    onClose();
  };

  const hh = String(Math.floor(secLeft / 3600)).padStart(2, '0');
  const mm = String(Math.floor((secLeft % 3600) / 60)).padStart(2, '0');
  const ss = String(secLeft % 60).padStart(2, '0');

  return (
    <div className="fixed inset-0 bg-black/50 z-50 grid place-items-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg max-w-lg w-full p-5 space-y-4">
        <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
          <div className="flex items-center gap-2 font-bold"><Trophy className="w-4 h-4 text-indigo-600" /> Virtual Contest Simulator ({platform})</div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
        </div>

        <select
          value={selectedIdx}
          onChange={(e) => setSelectedIdx(Number(e.target.value))}
          disabled={started}
          className="w-full px-3 py-2 text-sm rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
        >
          {contests.map((c, i) => <option key={c.id} value={i}>{c.name}</option>)}
        </select>

        <div className="flex items-center justify-between p-3 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <span className="font-mono text-2xl font-bold">{hh}:{mm}:{ss}</span>
          {!started ? (
            <button onClick={() => setStarted(true)} className="px-3 py-1.5 text-xs font-semibold rounded bg-indigo-600 text-white flex items-center gap-1">
              <Play className="w-3.5 h-3.5" /> Start 2h Virtual
            </button>
          ) : (
            <button onClick={finishContest} className="px-3 py-1.5 text-xs font-semibold rounded bg-emerald-600 text-white">
              Finish &amp; Auto-Upsolve
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-500">Mark problems you solved during the virtual contest:</div>
          <div className="grid grid-cols-3 gap-2">
            {letters.map((l) => {
              const url = platform === 'codeforces' ? `${contest.prefix}${l}` : `${contest.prefix}${l.toLowerCase()}`;
              return (
                <div key={l} className="flex items-center justify-between p-2 rounded border border-slate-200 dark:border-slate-700 text-xs">
                  <a href={url} target="_blank" rel="noopener noreferrer" className="font-mono font-bold text-indigo-600 hover:underline">Prob {l}</a>
                  <button
                    onClick={() => setSolved((s) => ({ ...s, [l]: !s[l] }))}
                    className={`p-1 rounded ${solved[l] ? 'text-emerald-600' : 'text-slate-300'}`}
                    title="Toggle Solved"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
