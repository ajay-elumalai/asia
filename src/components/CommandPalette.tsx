'use client';
import React, { useEffect, useState } from 'react';
import { Search, X, ExternalLink } from 'lucide-react';
import { NormalizedPlatformData } from '@/utils/normalizePlatformData';

interface Props {
  open: boolean;
  onClose: () => void;
  platforms: (NormalizedPlatformData | null)[];
  onNavigate: (view: 'home' | 'codeforces' | 'atcoder' | 'leetcode' | 'cses' | 'about') => void;
}

export default function CommandPalette({ open, onClose, platforms, onNavigate }: Props) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const actions = [
    { label: 'Go to Tools Command Center', view: 'home' as const },
    { label: 'Go to Codeforces Dashboard', view: 'codeforces' as const },
    { label: 'Go to AtCoder Dashboard', view: 'atcoder' as const },
    { label: 'Go to LeetCode Dashboard', view: 'leetcode' as const },
    { label: 'Go to CSES Dashboard', view: 'cses' as const },
    { label: 'Go to About & Backup', view: 'about' as const },
  ].filter((a) => !q || a.label.toLowerCase().includes(q));

  const problems = platforms
    .flatMap((p) => (p ? [...p.solvedProblems, ...p.upsolveProblems, ...p.recommendedProblems].map((prob) => ({ ...prob, plat: p.platform })) : []))
    .filter((prob) => !q || prob.title.toLowerCase().includes(q) || prob.tags.some((t) => t.toLowerCase().includes(q)))
    .slice(0, 12);

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-20 p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-xl w-full shadow-xl overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search problems, tags, or jump to a platform (Esc to close)..."
            className="flex-1 bg-transparent text-sm outline-none"
          />
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 space-y-3 text-xs">
          {actions.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[10px] font-bold uppercase text-slate-400">Quick Navigation</div>
              {actions.map((a) => (
                <button
                  key={a.view}
                  onClick={() => { onNavigate(a.view); onClose(); }}
                  className="w-full text-left px-3 py-2 rounded hover:bg-indigo-50 dark:hover:bg-slate-800 font-medium"
                >
                  {a.label}
                </button>
              ))}
            </div>
          )}

          {problems.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 text-[10px] font-bold uppercase text-slate-400">Problems ({problems.length})</div>
              {problems.map((p, idx) => (
                <a
                  key={`${p.plat}-${p.id}-${idx}`}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex justify-between items-center px-3 py-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span className="font-medium truncate">{p.title}</span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-500 shrink-0">
                    {p.plat} <ExternalLink className="w-3 h-3" />
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
