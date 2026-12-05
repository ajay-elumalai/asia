'use client';
import React, { useState } from 'react';
import { ExternalLink, X, Trophy, ChevronDown, ChevronUp } from 'lucide-react';
import { NormalizedPlatformData } from '@/utils/normalizePlatformData';
import { resolveTopicStudy } from '@/utils/topicResolver';
import Whiteboard from './Whiteboard';
import VirtualContestModal from './VirtualContestModal';

interface Props {
  platformLabel: string;
  data: NormalizedPlatformData | null;
  error: string | null;
  loading: boolean;
  onSwitchHandle: (handle: string) => void;
}

type SubTab = 'solved' | 'upsolve' | 'recommended' | 'train' | 'blindspots';

export default function PlatformDashboard({ platformLabel, data, error, loading, onSwitchHandle }: Props) {
  const [subTab, setSubTab] = useState<SubTab>('solved');
  const [handleInput, setHandleInput] = useState(data?.handle || '');
  const [filterText, setFilterText] = useState('');
  const [modalTag, setModalTag] = useState<NormalizedPlatformData['tagAnalysis'][0] | null>(null);
  const [hoverPoint, setHoverPoint] = useState<{ contestName: string; rating: number; rank: number; date: string } | null>(null);
  const [showAudit, setShowAudit] = useState(false);
  const [showVirtual, setShowVirtual] = useState(false);
  const [revisionDue, setRevisionDue] = useState<{ id: string; title: string; url: string; reason: string; dueAt: number }[]>([]);
  const [virtualUpsolves, setVirtualUpsolves] = useState<{ id: string; title: string; url: string }[]>([]);

  React.useEffect(() => {
    setSubTab('solved');
    setHandleInput(data?.handle || '');
    setHoverPoint(null);
    try {
      const revs = JSON.parse(localStorage.getItem('asia_revision_queue') || '[]');
      setRevisionDue(revs.filter((r: any) => r.dueAt <= Date.now()));
      setVirtualUpsolves(JSON.parse(localStorage.getItem('asia_virtual_upsolves') || '[]'));
    } catch {}
  }, [data?.platform, data?.handle]);

  const handleReflection = (tag: string, prob?: { id: string; title: string; url: string }) => {
    if (!prob || tag === 'Clean AC') return;
    const dueAt = Date.now() + 3 * 24 * 60 * 60 * 1000;
    const existing = JSON.parse(localStorage.getItem('asia_revision_queue') || '[]');
    const updated = [{ id: prob.id, title: prob.title, url: prob.url, reason: tag, dueAt }, ...existing.filter((x: any) => x.id !== prob.id)];
    localStorage.setItem('asia_revision_queue', JSON.stringify(updated));
  };

  const submitHandle = (e: React.FormEvent) => {
    e.preventDefault();
    if (handleInput.trim()) onSwitchHandle(handleInput.trim());
  };

  return (
    <div className="space-y-5">
      {/* Header + Inline Handle Override */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{platformLabel}</h1>
          <span className={`px-2.5 py-0.5 text-xs font-semibold rounded border ${data && !error ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800' : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800'}`}>
            {loading ? 'Loading...' : data && !error ? `@${data.handle}` : 'Login Failed'}
          </span>
        </div>

        <form onSubmit={submitHandle} className="flex gap-2">
          {(data?.platform === 'codeforces' || data?.platform === 'atcoder') && (
            <button type="button" onClick={() => setShowVirtual(true)} className="px-3 py-1.5 text-sm font-semibold rounded border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5" /> Virtual Contest
            </button>
          )}
          <input
            type="text"
            value={handleInput}
            onChange={(e) => setHandleInput(e.target.value)}
            placeholder={`Enter ${platformLabel} handle...`}
            className="px-3 py-1.5 text-sm rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
          <button type="submit" className="px-3 py-1.5 text-sm font-semibold rounded bg-indigo-600 text-white hover:bg-indigo-700">
            Connect
          </button>
        </form>
      </div>

      {error && (
        <div className="p-3 rounded border border-rose-200 bg-rose-50 text-rose-700 text-sm dark:bg-rose-950 dark:border-rose-800 dark:text-rose-300">
          Login Failed: {error}
        </div>
      )}

      {data && (
        <>
          {/* 3-Column Bento Analytics Header */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Column 1: Profile & Rating Ring */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex justify-between gap-4">
              <div className="space-y-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{platformLabel}</div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white">{data.handle}</div>
                  <div className="text-xs text-slate-500 capitalize">{data.rankTitle}</div>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div><div className="text-slate-500">MAX</div><div className="font-mono font-bold">{data.maxRating || '-'}</div></div>
                  <div><div className="text-slate-500">CONTESTS</div><div className="font-mono font-bold">{data.contestsCount}</div></div>
                  <div><div className="text-slate-500">BEST</div><div className="font-mono font-bold">{data.bestRank}</div></div>
                  <div><div className="text-slate-500">SOLVED</div><div className="font-mono font-bold">{data.totalSolved}</div></div>
                  <div><div className="text-slate-500">AC RATE</div><div className="font-mono font-bold">{data.acceptanceRate}%</div></div>
                  <div><div className="text-slate-500">RANK</div><div className="font-mono font-bold">{data.globalOrCountryRank}</div></div>
                </div>
              </div>
              <div className="flex flex-col items-center justify-center min-w-[96px]">
                <div className="w-20 h-20 rounded-full border-4 border-indigo-600 flex flex-col items-center justify-center">
                  <span className="font-mono text-lg font-bold">{data.currentRating || data.totalSolved}</span>
                  <span className="text-[10px] text-slate-500">{data.currentRating ? 'rating' : 'solved'}</span>
                </div>
              </div>
            </div>

            {/* Column 2: Rating History Chart */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Rating History</div>
                  <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">{data.handle}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-lg font-bold">{data.currentRating || '-'}</div>
                  <div className="text-[11px] text-slate-500">max {data.maxRating} in {data.contestsCount}</div>
                </div>
              </div>
              <div className="mt-3 bg-slate-50 dark:bg-slate-800 rounded p-2 h-28 flex flex-col items-center justify-center relative">
                {hoverPoint && (
                  <div className="text-[10px] font-mono text-indigo-600 dark:text-indigo-300 truncate max-w-full mb-1">
                    {hoverPoint.contestName} • {hoverPoint.rating} (#{hoverPoint.rank})
                  </div>
                )}
                {data.ratingHistory.length > 0 ? (
                  <svg viewBox="0 0 300 90" className="w-full h-full">
                    {(() => {
                      const rs = data.ratingHistory.map((r) => r.rating);
                      const minR = Math.min(...rs) - 50;
                      const maxR = Math.max(...rs) + 50;
                      const coords = data.ratingHistory.map((r, i) => ({
                        x: 10 + (i / Math.max(1, data.ratingHistory.length - 1)) * 280,
                        y: 80 - ((r.rating - minR) / Math.max(1, maxR - minR)) * 70,
                        r,
                      }));
                      const pts = coords.map((c) => `${c.x},${c.y}`).join(' ');
                      return (
                        <>
                          <polyline fill="none" stroke="#4F46E5" strokeWidth="2" points={pts} />
                          {coords.map((c, idx) => (
                            <circle
                              key={idx}
                              cx={c.x}
                              cy={c.y}
                              r={3}
                              fill="#4F46E5"
                              className="cursor-pointer"
                              onMouseEnter={() => setHoverPoint(c.r)}
                              onMouseLeave={() => setHoverPoint(null)}
                            />
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                ) : (
                  <span className="text-xs text-slate-400">No rated contests yet</span>
                )}
              </div>
            </div>

            {/* Column 3: Difficulty & Streak Circles */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
              <div className="flex justify-between items-center gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Problems &amp; Streak</div>
                  <div className="text-xs text-slate-500">Active: {data.activeDays}d • Best: {data.bestStreak}d • Hardest: {data.hardestSolved}</div>
                </div>
                <div className="w-11 h-11 rounded-full border-2 border-emerald-500 flex flex-col items-center justify-center shrink-0" title="Current Streak">
                  <span className="font-mono text-xs font-bold">{data.currentStreak}d</span>
                </div>
              </div>
              <div className="space-y-1.5">
                {data.difficultyBuckets.map((b) => {
                  const maxB = Math.max(1, ...data.difficultyBuckets.map((x) => x.count));
                  return (
                    <div key={b.label} className="grid grid-cols-[54px_1fr_32px] items-center gap-2 text-xs font-mono">
                      <span className="text-slate-500 truncate">{b.label}</span>
                      <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded overflow-hidden">
                        <div className="h-full rounded" style={{ width: `${Math.round((b.count / maxB) * 100)}%`, background: b.color }} />
                      </div>
                      <span className="text-right">{b.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Contest Speed & Penalty Audit (CF & AtCoder) */}
          {(data.platform === 'codeforces' || data.platform === 'atcoder') && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
              <button onClick={() => setShowAudit((s) => !s)} className="w-full flex justify-between items-center text-sm font-semibold">
                <span>Contest Speed &amp; Penalty Audit ({data.contestsCount} contests • {data.upsolveProblems.length} unsolved attempts)</span>
                {showAudit ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showAudit && (
                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800">
                    <div className="text-slate-500 font-semibold">ACCEPTANCE EFFICIENCY</div>
                    <div className="font-mono text-base font-bold mt-1">{data.acceptanceRate}% AC Rate</div>
                  </div>
                  <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800">
                    <div className="text-slate-500 font-semibold">STUCK / WA PENALTY ITEMS</div>
                    <div className="font-mono text-base font-bold mt-1 text-rose-600">{data.upsolveProblems.length} problems</div>
                  </div>
                  <div className="p-2.5 rounded bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200">
                    <div className="font-semibold">SPEED DIAGNOSIS</div>
                    <p className="mt-1">Verify edge cases (0, 1, duplicates, long long) on the Excalidraw canvas before submitting to cut WA penalty minutes.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Strict Mutually-Exclusive Sub-Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
            {([
              ['solved', `Solved (${data.solvedProblems.length})`],
              ['upsolve', `Upsolve (${data.upsolveProblems.length})`],
              ['recommended', `Recommended (${data.recommendedProblems.length})`],
              ['train', 'Train Me (5 Daily)'],
              ['blindspots', 'Blindspots & Tags'],
            ] as [SubTab, string][]).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setSubTab(key)}
                className={`px-3 py-1.5 text-sm font-medium rounded ${subTab === key ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {subTab === 'solved' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h4 className="font-semibold">Solved Problems</h4>
                <input value={filterText} onChange={(e) => setFilterText(e.target.value)} placeholder="Filter by name or tag..." className="px-3 py-1 text-sm border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-800" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto">
                {data.solvedProblems.filter((p) => !filterText || p.title.toLowerCase().includes(filterText.toLowerCase()) || p.tags.some((t) => t.toLowerCase().includes(filterText.toLowerCase()))).slice(0, 60).map((p) => (
                  <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" className="p-3 rounded border border-slate-200 dark:border-slate-800 hover:border-indigo-400 flex flex-col gap-1">
                    <div className="font-medium text-sm flex justify-between gap-2"><span>{p.title}</span><ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" /></div>
                    <div className="text-xs text-slate-500 flex justify-between"><span>{p.rating ? `Rating: ${p.rating}` : 'Solved'}</span><span className="truncate max-w-[140px]">{p.tags.slice(0, 2).join(', ')}</span></div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {subTab === 'upsolve' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
              {virtualUpsolves.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2 text-indigo-700">Virtual Contest Upsolve Queue</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {virtualUpsolves.map((v) => (
                      <a key={v.id} href={v.url} target="_blank" rel="noopener noreferrer" className="p-3 rounded border border-indigo-200 bg-indigo-50/50 hover:border-indigo-400 flex flex-col gap-1">
                        <div className="font-medium text-sm">{v.title}</div>
                        <span className="text-[10px] font-mono font-bold text-indigo-600">Virtual Contest Upsolve</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <h4 className="font-semibold mb-3">Unsolved / Upsolve Queue</h4>
                {data.upsolveProblems.length === 0 ? (
                  <p className="text-sm text-slate-500">No unsolved attempted problems found.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {data.upsolveProblems.slice(0, 40).map((p) => (
                      <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" className="p-3 rounded border border-slate-200 dark:border-slate-800 hover:border-rose-400 flex flex-col gap-1">
                        <div className="font-medium text-sm">{p.title}</div>
                        <div className="text-xs text-rose-600 font-mono">{p.status} • {p.rating || 'Unrated'}</div>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {subTab === 'recommended' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
              <h4 className="font-semibold mb-3">Recommended Problems</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {data.recommendedProblems.map((p) => (
                  <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" className="p-3 rounded border border-slate-200 dark:border-slate-800 hover:border-indigo-400 flex flex-col gap-1">
                    <div className="font-medium text-sm">{p.title}</div>
                    <div className="text-xs text-indigo-600 font-semibold">{p.rating ? `Rating: ${p.rating}` : 'Practice'}</div>
                    <div className="text-xs text-amber-600 truncate">{p.tags.join(', ')}</div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {subTab === 'train' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-4">
                {revisionDue.length > 0 && (
                  <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-lg p-4 space-y-2">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">Revision Due Today ({revisionDue.length})</div>
                    {revisionDue.slice(0, 3).map((r) => (
                      <a key={r.id} href={r.url} target="_blank" rel="noopener noreferrer" className="flex justify-between items-center p-2 rounded bg-white dark:bg-slate-900 border border-amber-200 text-xs">
                        <span className="font-medium">{r.title}</span>
                        <span className="text-rose-600 font-mono">{r.reason}</span>
                      </a>
                    ))}
                  </div>
                )}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">5-Problem Daily Micro-Ladder</div>
                  <h4 className="font-semibold">Today&apos;s {platformLabel} Training Set</h4>
                  <div className="space-y-2">
                    {data.dailyFiveLadder.map((p, idx) => (
                      <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" className="flex justify-between items-center p-2.5 rounded border border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-sm">
                        <span className="font-medium">{idx + 1}. {p.title}</span>
                        <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">{p.rating || p.status}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
              <Whiteboard
                storageKey={`${data.platform}-${data.dailyFiveLadder[0]?.id || 'daily'}`}
                activeProblem={data.dailyFiveLadder[0]}
                onReflection={handleReflection}
              />
            </div>
          )}

          {subTab === 'blindspots' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Blindspot Diagnostic</div>
                <h4 className="font-semibold mt-1">Click any tag below to open its Study Resources</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Weakest topics: {data.tagAnalysis.filter((t) => t.status === 'Needs Work').slice(0, 4).map((t) => t.tag).join(', ') || 'None'}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {data.tagAnalysis.map((t) => (
                  <button
                    key={t.tag}
                    onClick={() => setModalTag(t)}
                    className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 flex justify-between items-center text-left text-sm"
                  >
                    <span className="font-medium capitalize">{t.tag} ({t.solvedCount})</span>
                    <span className={`text-xs font-semibold ${t.status === 'Strong' ? 'text-emerald-600' : t.status === 'Developing' ? 'text-amber-600' : 'text-rose-600'}`}>
                      {t.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {modalTag && (() => {
        const lesson = resolveTopicStudy(modalTag.tag);
        return (
          <div className="fixed inset-0 bg-black/50 z-50 grid place-items-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg max-w-2xl w-full max-h-[85vh] overflow-y-auto p-5 space-y-3">
              <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-2">
                <div>
                  <h3 className="font-bold capitalize text-lg">Study Lesson: {lesson.tag}</h3>
                  <span className="text-xs text-slate-500">Solved: {modalTag.solvedCount} ({modalTag.status}) • {lesson.cphChapter}</span>
                </div>
                <button onClick={() => setModalTag(null)} className="p-1 text-slate-500 hover:text-slate-900"><X className="w-4 h-4" /></button>
              </div>
              <div className="text-sm"><strong>Core Intuition:</strong> {lesson.intuition}</div>
              <div className="text-xs font-mono text-indigo-600 font-semibold">{lesson.complexity}</div>
              <div className="text-xs space-y-1">
                <div className="font-bold uppercase text-slate-500">Step-by-Step Breakdown</div>
                <ul className="list-disc pl-5 space-y-0.5 text-slate-600 dark:text-slate-300">
                  {lesson.steps.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div className="text-xs">
                <div className="font-bold uppercase text-slate-500 mb-1">Modern C++20 Template</div>
                <pre className="p-3 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-x-auto font-mono text-[11px]"><code>{lesson.cpp20}</code></pre>
              </div>
              <div className="text-xs space-y-1">
                <div className="font-bold uppercase text-rose-600">Top 3 Common Bugs</div>
                <ul className="list-disc pl-5 space-y-0.5 text-slate-600 dark:text-slate-300">
                  {lesson.bugs.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs font-bold uppercase text-slate-500 mb-1">Exact Topic Deep-Links</div>
                <ul className="space-y-1 text-sm">
                  {lesson.links.map((r) => (
                    <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">{r.title}</a></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      })()}

      {showVirtual && (data?.platform === 'codeforces' || data?.platform === 'atcoder') && (
        <VirtualContestModal
          platform={data.platform}
          onClose={() => setShowVirtual(false)}
          onAutoUpsolve={(item) => {
            const next = [item, ...virtualUpsolves.filter((x) => x.id !== item.id)];
            setVirtualUpsolves(next);
            localStorage.setItem('asia_virtual_upsolves', JSON.stringify(next));
            setSubTab('upsolve');
          }}
        />
      )}
    </div>
  );
}
