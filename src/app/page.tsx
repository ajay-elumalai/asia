'use client';
import React, { useEffect, useState } from 'react';
import { Menu, X, Moon, Sun, LogOut, Search } from 'lucide-react';
import PlatformDashboard from '@/components/PlatformDashboard';
import VirtualContestModal from '@/components/VirtualContestModal';
import AboutSection from '@/components/AboutSection';
import ContestRadar from '@/components/ContestRadar';
import ActivityHeatmap from '@/components/ActivityHeatmap';
import ProblemVault from '@/components/ProblemVault';
import CommandPalette from '@/components/CommandPalette';
import BackupRestore from '@/components/BackupRestore';
import Whiteboard from '@/components/Whiteboard';
import { NormalizedPlatformData } from '@/utils/normalizePlatformData';
import { normalizeCodeforces, normalizeAtCoder, normalizeLeetCode, normalizeCSES } from '@/utils/normalizers';

type View = 'home' | 'codeforces' | 'atcoder' | 'leetcode' | 'cses' | 'about';
type Platform = 'codeforces' | 'atcoder' | 'leetcode' | 'cses';

const LogoAE = ({ size = 36 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-sm shrink-0">
    <rect x="1.5" y="1.5" width="37" height="37" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
    <rect x="4" y="4" width="32" height="32" rx="7.5" fill="#ffffff" stroke="#f1f5f9" strokeWidth="1" />
    <text x="20" y="24.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="800" fontSize="14" letterSpacing="-0.5" fill="#000000">{'{AE}'}</text>
  </svg>
);

export default function AsiaApp() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginInput, setLoginInput] = useState('');
  const [primaryHandle, setPrimaryHandle] = useState('');
  const [view, setView] = useState<View>('home');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [dark, setDark] = useState(false);
  const [toolsVirtualPlatform, setToolsVirtualPlatform] = useState<'codeforces' | 'atcoder' | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [vaultFocus, setVaultFocus] = useState<{ id: string; title: string; url: string } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const [dataMap, setDataMap] = useState<Record<Platform, NormalizedPlatformData | null>>({
    codeforces: null,
    atcoder: null,
    leetcode: null,
    cses: null,
  });
  const [errMap, setErrMap] = useState<Record<Platform, string | null>>({
    codeforces: null,
    atcoder: null,
    leetcode: null,
    cses: null,
  });
  const [loadMap, setLoadMap] = useState<Record<Platform, boolean>>({
    codeforces: false,
    atcoder: false,
    leetcode: false,
    cses: false,
  });

  useEffect(() => {
    if (localStorage.getItem('asia_theme') === 'dark') {
      setDark(true);
      document.documentElement.classList.add('dark');
    }
    const saved = localStorage.getItem('asia_handle');
    if (saved) {
      handleLogin(saved);
    }
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('asia_theme', next ? 'dark' : 'light');
  };

  const fetchPlatform = async (platform: Platform, handle: string) => {
    setLoadMap((p) => ({ ...p, [platform]: true }));
    setErrMap((p) => ({ ...p, [platform]: null }));
    try {
      if (platform === 'cses') {
        const res = await fetch('/api/cses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: handle }),
        });
        const json = await res.json();
        const localSaved = JSON.parse(localStorage.getItem(`asia_cses_done_${handle}`) || '[]');
        const mergedIds = Array.from(new Set([...(json.solvedIds || []), ...localSaved]));
        const norm = normalizeCSES(handle, mergedIds, json.catalog || []);
        setDataMap((p) => ({ ...p, cses: norm }));
      } else {
        const res = await fetch(`/api/${platform}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ handle }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || `Failed to load ${platform}`);
        const norm =
          platform === 'codeforces' ? normalizeCodeforces(json) :
          platform === 'atcoder' ? normalizeAtCoder(json) :
          normalizeLeetCode(json);
        setDataMap((p) => ({ ...p, [platform]: norm }));
      }
    } catch (e: any) {
      setErrMap((p) => ({ ...p, [platform]: e.message || 'Fetch error' }));
    } finally {
      setLoadMap((p) => ({ ...p, [platform]: false }));
    }
  };

  const handleLogin = (handle: string) => {
    localStorage.setItem('asia_handle', handle);
    setPrimaryHandle(handle);
    setLoggedIn(true);
    setView('home'); // Stay on Tools tab after login
    fetchPlatform('codeforces', handle);
    fetchPlatform('atcoder', handle);
    fetchPlatform('leetcode', handle);
    fetchPlatform('cses', handle);
  };

  const handleLogout = () => {
    localStorage.removeItem('asia_handle');
    setLoggedIn(false);
    setPrimaryHandle('');
    setLoginInput('');
  };

  // Unified ASIA Rating (0 to 100 scale)
  const cf = dataMap.codeforces;
  const ac = dataMap.atcoder;
  const lc = dataMap.leetcode;
  const cses = dataMap.cses;
  const totalSolved = (cf?.totalSolved || 0) + (ac?.totalSolved || 0) + (lc?.totalSolved || 0) + (cses?.totalSolved || 0);
  const cfR = cf?.currentRating || 0;
  const acR = ac?.currentRating || 0;
  const lcR = lc?.currentRating || 0;
  const maxContestR = Math.max(cfR, acR, lcR ? Math.round(lcR * 0.85) : 0);
  const volPts = Math.min(30, Math.round(Math.log10(totalSolved + 1) * 12));
  const ratingPts = maxContestR > 0 ? Math.min(35, Math.round(((Math.max(400, maxContestR) - 400) / 2000) * 35)) : 0;
  const masteredTags = (cf?.tagAnalysis || []).filter((t) => t.status === 'Strong').length;
  const breadthPts = Math.min(20, Math.round((masteredTags / 8) * 20));
  const streakPts = Math.min(15, Math.round(((cf?.currentStreak || 0) + (lc?.currentStreak || 0)) * 0.8 + ((cf?.acceptanceRate || 0) / 100) * 8));
  const asiaScore = Math.max(0, Math.min(100, volPts + ratingPts + breadthPts + streakPts));

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-[#f4f5f7] dark:bg-slate-950 grid place-items-center p-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-7 max-w-sm w-full shadow-sm">
          <div className="flex justify-center mb-3">
            <LogoAE size={80} />
          </div>
          <h2 className="text-xl font-bold text-center text-slate-900 dark:text-white mb-4">Asia CP Trainer</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (loginInput.trim()) handleLogin(loginInput.trim());
            }}
            className="space-y-3"
          >
            <input
              type="text"
              value={loginInput}
              onChange={(e) => setLoginInput(e.target.value)}
              placeholder="Enter your Handle"
              required
              className="w-full px-3.5 py-2.5 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
            />
            <button type="submit" className="w-full py-2.5 text-sm font-semibold rounded bg-[#3b5998] hover:bg-[#2d4373] text-white">
              Login In
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navItems: [View, string][] = [
    ['home', 'Tools'],
    ['codeforces', 'Codeforces'],
    ['atcoder', 'AtCoder'],
    ['leetcode', 'LeetCode'],
    ['cses', 'CSES'],
    ['about', 'About'],
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f5f7] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <button onClick={() => setView('home')} className="cursor-pointer"><LogoAE size={36} /></button>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(([k, label]) => (
              <button
                key={k}
                onClick={() => setView(k)}
                className={`px-3 py-1.5 text-sm font-medium rounded whitespace-nowrap ${view === k ? 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button onClick={() => setPaletteOpen(true)} className="px-2.5 py-1 text-xs font-medium rounded border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 inline-flex items-center gap-1" title="Search (Ctrl+K)">
              <Search className="w-3.5 h-3.5" /> Ctrl+K
            </button>
            <span
              title={`Volume: ${volPts}/30 | Rating: ${ratingPts}/35 | Breadth: ${breadthPts}/20 | Consistency: ${streakPts}/15 | Solved: ${totalSolved}`}
              className="px-2.5 py-1 text-xs font-semibold rounded bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800 whitespace-nowrap"
            >
              ASIA Rating: {asiaScore} / 100
            </span>
            <span className="text-xs text-slate-500">@{primaryHandle}</span>
            <button onClick={toggleTheme} className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300" title="Toggle Theme">
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={handleLogout} className="px-2.5 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>

          <button onClick={() => setMobileMenu((m) => !m)} className="md:hidden p-1.5 rounded border border-slate-200 dark:border-slate-700">
            {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="md:hidden px-4 pb-3 space-y-2 border-t border-slate-200 dark:border-slate-800 pt-2">
            <div className="flex flex-col gap-1">
              {navItems.map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => { setView(k); setMobileMenu(false); }}
                  className={`text-left px-3 py-1.5 text-sm font-medium rounded ${view === k ? 'bg-slate-100 dark:bg-slate-800 font-semibold' : 'text-slate-600 dark:text-slate-400'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-indigo-600">ASIA Rating: {asiaScore} / 100</span>
              <div className="flex gap-2">
                <button onClick={toggleTheme} className="px-2 py-1 text-xs border rounded">{dark ? 'Light' : 'Dark'}</button>
                <button onClick={handleLogout} className="px-2 py-1 text-xs border rounded">Logout</button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-7">
        {view === 'home' && (
          <div className="space-y-6">
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <h1 className="text-2xl font-bold">Competitive Programming Tools</h1>
              <p className="text-sm text-slate-500 mt-1">Select a platform tool below to inspect profiles, track solved problems, and plan practice.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {([
                ['codeforces', 'Codeforces'],
                ['atcoder', 'AtCoder'],
                ['leetcode', 'LeetCode'],
                ['cses', 'CSES'],
              ] as [Platform, string][]).map(([p, label]) => (
                <button
                  key={p}
                  onClick={() => setView(p)}
                  className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 rounded-lg p-5 space-y-1.5 transition"
                >
                  <h3 className="font-bold text-lg">{label}</h3>
                  <p className="text-sm text-slate-500">Analyze your profile</p>
                </button>
              ))}
            </div>

            {/* System A: Virtual Contest Simulator Quick-Launch in Tools */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Virtual Contest Simulator</div>
                <h3 className="font-bold text-base">2-Hour Live Practice &amp; Auto-Upsolve</h3>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setToolsVirtualPlatform('codeforces')} className="px-3 py-1.5 text-xs font-semibold rounded bg-indigo-600 text-white hover:bg-indigo-700">Launch CF Virtual</button>
                <button onClick={() => setToolsVirtualPlatform('atcoder')} className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800">Launch AtCoder Virtual</button>
              </div>
            </div>

            {/* System E: Pattern Mastery Roadmap (800 -> 2400+ Skill Tree) */}
            <ContestRadar />
            <ActivityHeatmap cf={cf} ac={ac} lc={lc} />
            <ProblemVault onLaunchFocus={(item) => setVaultFocus({ id: item.id, title: item.title, url: item.url })} />
            {vaultFocus && (
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span>Vault Focus Mode: <a href={vaultFocus.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline">{vaultFocus.title}</a></span>
                  <button onClick={() => setVaultFocus(null)} className="text-slate-500 hover:text-slate-800">Close Focus</button>
                </div>
                <Whiteboard storageKey={`vault-${vaultFocus.id}`} activeProblem={vaultFocus} />
              </div>
            )}
            <BackupRestore />

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Pattern Mastery Roadmap</div>
                  <h3 className="font-bold text-lg">800 → 2400+ Grandmaster Skill Tree</h3>
                </div>
                <span className="text-xs font-mono text-indigo-600 font-semibold">Combined Solved: {totalSolved}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { tier: '800 • Foundations', target: 30, desc: 'Implementation, Math, Strings' },
                  { tier: '1000 • Core Patterns', target: 60, desc: 'Greedy, Two Pointers, Sorting' },
                  { tier: '1200 • Algorithmic Thinking', target: 100, desc: 'Binary Search, Bitmasks' },
                  { tier: '1400 • Intermediate Core', target: 150, desc: 'Intro DP, BFS/DFS, Graphs' },
                  { tier: '1600 • Expert Track', target: 220, desc: 'Trees, DSU, Combinatorics' },
                  { tier: '1900 • Candidate Master', target: 300, desc: 'Segment Trees, Tree DP' },
                  { tier: '2100 • Master Track', target: 400, desc: 'Game Theory, Flows, HLD' },
                  { tier: '2400+ • Grandmaster', target: 550, desc: 'FFT/NTT, Advanced Math' },
                ].map((t) => {
                  const pct = Math.min(100, Math.round((totalSolved / t.target) * 100));
                  const isCurrent = pct < 100 && totalSolved >= Math.max(0, t.target - 60);
                  return (
                    <div key={t.tier} className={`p-3 rounded border ${isCurrent ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/30' : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50'} space-y-1.5`}>
                      <div className="flex justify-between items-center text-xs font-bold">
                        <span>{t.tier}</span>
                        <span className="font-mono text-indigo-600">{pct}%</span>
                      </div>
                      <div className="text-[11px] text-slate-500">{t.desc}</div>
                      <div className="h-1.5 bg-slate-200 dark:bg-slate-700 rounded overflow-hidden">
                        <div className="h-full bg-indigo-600 rounded" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {view === 'codeforces' && (
          <PlatformDashboard platformLabel="Codeforces" data={dataMap.codeforces} error={errMap.codeforces} loading={loadMap.codeforces} onSwitchHandle={(h) => fetchPlatform('codeforces', h)} />
        )}
        {view === 'atcoder' && (
          <PlatformDashboard platformLabel="AtCoder" data={dataMap.atcoder} error={errMap.atcoder} loading={loadMap.atcoder} onSwitchHandle={(h) => fetchPlatform('atcoder', h)} />
        )}
        {view === 'leetcode' && (
          <PlatformDashboard platformLabel="LeetCode" data={dataMap.leetcode} error={errMap.leetcode} loading={loadMap.leetcode} onSwitchHandle={(h) => fetchPlatform('leetcode', h)} />
        )}
        {view === 'cses' && (
          <PlatformDashboard platformLabel="CSES" data={dataMap.cses} error={errMap.cses} loading={loadMap.cses} onSwitchHandle={(h) => fetchPlatform('cses', h)} />
        )}

        {view === 'about' && <AboutSection />}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-4 text-center text-xs text-slate-500">
        &copy; ASIA 2026
      </footer>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        platforms={[cf, ac, lc, cses]}
        onNavigate={(v) => setView(v)}
      />

      {toolsVirtualPlatform && (
        <VirtualContestModal
          platform={toolsVirtualPlatform}
          onClose={() => setToolsVirtualPlatform(null)}
          onAutoUpsolve={(item) => {
            const existing = JSON.parse(localStorage.getItem('asia_virtual_upsolves') || '[]');
            localStorage.setItem('asia_virtual_upsolves', JSON.stringify([item, ...existing.filter((x: any) => x.id !== item.id)]));
            setView(toolsVirtualPlatform);
          }}
        />
      )}
    </div>
  );
}
