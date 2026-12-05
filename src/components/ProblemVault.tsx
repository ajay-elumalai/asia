'use client';
import React, { useEffect, useState } from 'react';
import { BookmarkPlus, ExternalLink, Play, Trash2 } from 'lucide-react';

export interface VaultItem {
  id: string;
  title: string;
  platform: string;
  url: string;
  status: 'To Solve' | 'In Progress' | 'Mastered';
}

export default function ProblemVault({ onLaunchFocus }: { onLaunchFocus: (item: VaultItem) => void }) {
  const [items, setItems] = useState<VaultItem[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem('asia_problem_vault') || '[]'));
    } catch {}
  }, []);

  const save = (next: VaultItem[]) => {
    setItems(next);
    localStorage.setItem('asia_problem_vault', JSON.stringify(next));
  };

  const addProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch('/api/problem-meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput.trim() }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to resolve URL');
      save([json, ...items]);
      setUrlInput('');
    } catch (e: any) {
      setErr(e.message || 'Invalid URL');
    } finally {
      setLoading(false);
    }
  };

  const cycleStatus = (id: string) => {
    const order: VaultItem['status'][] = ['To Solve', 'In Progress', 'Mastered'];
    save(
      items.map((it) =>
        it.id === id ? { ...it, status: order[(order.indexOf(it.status) + 1) % order.length] } : it
      )
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Custom Problem Vault</div>
        <h3 className="font-bold text-base">Bookmark Any Problem URL (CF, AtCoder, LeetCode, CSES, SPOJ)</h3>
      </div>

      <form onSubmit={addProblem} className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="Paste problem URL (e.g. https://codeforces.com/problemset/problem/1955/C)"
          required
          className="flex-1 px-3 py-1.5 text-sm rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
        />
        <button type="submit" disabled={loading} className="px-3 py-1.5 text-xs font-semibold rounded bg-indigo-600 text-white hover:bg-indigo-700 inline-flex items-center gap-1 justify-center">
          <BookmarkPlus className="w-3.5 h-3.5" /> {loading ? 'Resolving...' : 'Add to Vault'}
        </button>
      </form>
      {err && <div className="text-xs text-rose-600">{err}</div>}

      {items.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
          {items.map((it) => (
            <div key={it.id} className="p-3 rounded border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600">{it.platform}</span>
                  <a href={it.url} target="_blank" rel="noopener noreferrer" className="font-semibold truncate hover:text-indigo-600 inline-flex items-center gap-1">
                    {it.title} <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => cycleStatus(it.id)} className={`px-2 py-0.5 rounded text-[10px] font-semibold ${it.status === 'Mastered' ? 'bg-emerald-50 text-emerald-700' : it.status === 'In Progress' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                  {it.status}
                </button>
                <button onClick={() => onLaunchFocus(it)} className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold inline-flex items-center gap-1" title="Launch in Focus Mode">
                  <Play className="w-3 h-3" /> Focus
                </button>
                <button onClick={() => save(items.filter((x) => x.id !== it.id))} className="p-1 text-slate-400 hover:text-rose-600" title="Remove">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
