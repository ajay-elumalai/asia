'use client';
import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Play, Pause, RotateCcw, Maximize2, Calculator } from 'lucide-react';
import ProgrammerCalculator from './ProgrammerCalculator';

const Excalidraw = dynamic(
  async () => (await import('@excalidraw/excalidraw')).Excalidraw,
  { ssr: false }
);

export default function Whiteboard({
  storageKey,
  activeProblem,
  onReflection,
}: {
  storageKey: string;
  activeProblem?: { id: string; title: string; url: string };
  onReflection?: (tag: string, problem?: { id: string; title: string; url: string }) => void;
}) {
  const [seconds, setSeconds] = useState(20 * 60);
  const [running, setRunning] = useState(false);
  const [initialData, setInitialData] = useState<any>(null);
  const [ready, setReady] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [mistakes, setMistakes] = useState<Record<string, number>>({});
  const wsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      setMistakes(JSON.parse(localStorage.getItem('asia_mistake_counts') || '{}'));
    } catch {}
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    setReady(false);
    try {
      const saved = localStorage.getItem(`asia_excalidraw_${storageKey}`);
      setInitialData(saved ? JSON.parse(saved) : { elements: [], appState: { gridSize: 20 } });
    } catch {
      setInitialData({ elements: [], appState: { gridSize: 20 } });
    }
    setReady(true);
  }, [storageKey]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  const elapsed = 20 * 60 - seconds;
  const protocol =
    elapsed < 5 * 60
      ? { phase: '00:00–05:00 • Constraints & Small Cases', text: 'Did you read N constraints (N <= 10^5 -> O(N log N))? Did you draw N = 1, 2, 3 on the Excalidraw canvas?' }
      : elapsed < 12 * 60
      ? { phase: '05:00–12:00 • Invariant & Pattern Check', text: 'What stays constant during an operation? Does sorting, prefix sums, or greedy choice simplify the problem?' }
      : { phase: '12:00–20:00 • Edge Cases & Proof', text: 'What breaks your greedy logic? Check 0, 1, duplicates, and long long overflow before coding.' };

  const reflectionTags = ['Clean AC', 'Overflow', 'Missed Edge Case', 'Wrong Greedy / Logic', 'TLE / Complexity', 'Needed Editorial'];
  const totalMistakes = Object.values(mistakes).reduce((a, b) => a + b, 0);

  const logReflection = (tag: string) => {
    const next = { ...mistakes, [tag]: (mistakes[tag] || 0) + 1 };
    setMistakes(next);
    localStorage.setItem('asia_mistake_counts', JSON.stringify(next));
    onReflection?.(tag, activeProblem);
  };

  return (
    <div ref={wsRef} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Focus Mode</div>
          <div className="font-mono text-2xl font-bold text-slate-900 dark:text-slate-100">{mm}:{ss}</div>
        </div>
        <div className="flex gap-1.5">
          <button onClick={() => setRunning(true)} className="px-2.5 py-1.5 text-xs font-semibold rounded bg-indigo-600 text-white flex items-center gap-1"><Play className="w-3.5 h-3.5" /> Start</button>
          <button onClick={() => setRunning(false)} className="px-2.5 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1"><Pause className="w-3.5 h-3.5" /> Pause</button>
          <button onClick={() => { setRunning(false); setSeconds(20 * 60); }} className="px-2.5 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
          <button onClick={() => setShowCalc((c) => !c)} className={`px-2.5 py-1.5 text-xs font-semibold rounded border flex items-center gap-1 ${showCalc ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'}`}><Calculator className="w-3.5 h-3.5" /> Calc</button>
          <button onClick={() => { if (!document.fullscreenElement) wsRef.current?.requestFullscreen?.(); else document.exitFullscreen?.(); }} className="px-2.5 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1"><Maximize2 className="w-3.5 h-3.5" /> Fullscreen</button>
        </div>
      </div>

      <div className="p-2.5 rounded bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs">
        <div className="font-bold text-indigo-700 dark:text-indigo-300">{protocol.phase}</div>
        <div className="text-slate-600 dark:text-slate-300 mt-0.5">{protocol.text}</div>
      </div>

      <div className={`w-full ${isFullscreen ? 'flex-1 min-h-0' : 'h-[360px]'} flex flex-col lg:flex-row gap-3`}>
        <div className="flex-1 min-h-0 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-white">
          {ready && (
            <Excalidraw
              key={storageKey}
              theme="light"
              initialData={initialData}
              UIOptions={{
                canvasActions: {
                  loadScene: false,
                  saveToActiveFile: false,
                  toggleTheme: false,
                },
              }}
              onChange={(elements, appState) => {
                try {
                  localStorage.setItem(
                    `asia_excalidraw_${storageKey}`,
                    JSON.stringify({ elements, appState: { gridSize: appState.gridSize } })
                  );
                } catch {}
              }}
            />
          )}
        </div>
        {showCalc && <ProgrammerCalculator onClose={() => setShowCalc(false)} />}
      </div>

      {/* Post-Solve Reflection Pills & Mistake Breakdown */}
      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Post-Solve Reflection (Adds to Revision Queue)</div>
        <div className="flex flex-wrap gap-1.5">
          {reflectionTags.map((t) => (
            <button key={t} onClick={() => logReflection(t)} className={`px-2 py-1 text-[11px] font-medium rounded border ${t === 'Clean AC' ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>
              {t}
            </button>
          ))}
        </div>
        {totalMistakes > 0 && (
          <div className="flex flex-wrap gap-2 text-[10px] font-mono text-slate-500">
            {Object.entries(mistakes).map(([k, v]) => (
              <span key={k} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">{k}: {Math.round((v / totalMistakes) * 100)}%</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
