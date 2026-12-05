'use client';
import React, { useEffect, useState } from 'react';
import { Copy, Check, X } from 'lucide-react';

type CalcTab = 'basic' | 'cp' | 'modbits';

function parseBig(val: string, radix = 10): bigint {
  try {
    const clean = val.trim().replace(/\s+/g, '');
    if (!clean) return 0n;
    if (radix === 10) return BigInt(clean);
    if (radix === 16) return BigInt('0x' + clean.replace(/^0x/i, ''));
    if (radix === 2) return BigInt('0b' + clean.replace(/^0b/i, ''));
    return BigInt(clean);
  } catch {
    return 0n;
  }
}

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  if (mod <= 0n) return 0n;
  let res = 1n;
  base = ((base % mod) + mod) % mod;
  while (exp > 0n) {
    if (exp & 1n) res = (res * base) % mod;
    base = (base * base) % mod;
    exp >>= 1n;
  }
  return res;
}

function gcdBig(a: bigint, b: bigint): bigint {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
}

function getDivisorDetails(n: number) {
  if (!Number.isInteger(n) || n <= 0) return { isPrime: false, divs: '-', count: 0, factors: '-' };
  if (n > 10000000) return { isPrime: false, divs: 'N <= 10^7', count: 0, factors: 'Too large' };
  const small: number[] = [];
  const large: number[] = [];
  for (let i = 1; i * i <= n; i++) {
    if (n % i === 0) {
      small.push(i);
      if (i * i !== n) large.push(n / i);
    }
  }
  const all = [...small, ...large.reverse()];
  let x = n;
  const fParts: string[] = [];
  for (let p = 2; p * p <= x; p++) {
    if (x % p === 0) {
      let c = 0;
      while (x % p === 0) { x /= p; c++; }
      fParts.push(c > 1 ? `${p}^${c}` : `${p}`);
    }
  }
  if (x > 1) fParts.push(`${x}`);
  return {
    isPrime: all.length === 2,
    divs: all.slice(0, 16).join(', ') + (all.length > 16 ? '...' : ''),
    count: all.length,
    factors: fParts.join(' × ') || '1',
  };
}

function factorialBig(n: number): string {
  if (n < 0 || n > 100) return '0–100 only';
  let res = 1n;
  for (let i = 2n; i <= BigInt(n); i++) res *= i;
  return res.toString();
}

function nCrBig(n: number, r: number): string {
  if (r < 0 || r > n || n > 200) return 'Invalid';
  const k = Math.min(r, n - r);
  let res = 1n;
  for (let i = 1; i <= k; i++) res = (res * BigInt(n - k + i)) / BigInt(i);
  return res.toString();
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className="p-1 text-slate-400 hover:text-indigo-600 shrink-0"
      title="Copy answer"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

export default function ProgrammerCalculator({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<CalcTab>('basic');

  // Tab 1: Basic
  const [expr, setExpr] = useState('');
  const [ans, setAns] = useState('0');
  const [history, setHistory] = useState<string[]>([]);

  const evaluateBasic = (raw = expr) => {
    try {
      const sanitized = raw
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/Ans/g, `(${ans})`)
        .replace(/\^/g, '**');
      if (!/^[0-9+\-*/().%\s*eE]+$/.test(sanitized)) return;
      // eslint-disable-next-line no-new-func
      const val = Function(`"use strict"; return (${sanitized})`)();
      if (typeof val === 'number' && Number.isFinite(val)) {
        const out = String(Number(val.toFixed(10)));
        setAns(out);
        setExpr(out);
        setHistory((h) => [out, ...h.slice(0, 7)]);
      }
    } catch {}
  };

  const applyUnary = (fn: (x: number) => number) => {
    const val = Number(expr || ans);
    if (!Number.isFinite(val)) return;
    const out = String(Number(fn(val).toFixed(10)));
    setAns(out);
    setExpr(out);
    setHistory((h) => [out, ...h.slice(0, 7)]);
  };

  useEffect(() => {
    if (tab !== 'basic') return;
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (/^[0-9+\-*/().%]$/.test(e.key)) setExpr((p) => p + e.key);
      else if (e.key === 'Enter') { e.preventDefault(); evaluateBasic(); }
      else if (e.key === 'Backspace') setExpr((p) => p.slice(0, -1));
      else if (e.key === 'Escape') setExpr('');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, expr, ans]);

  // Tab 2: CP Helpers
  const [divN, setDivN] = useState('36');
  const divInfo = getDivisorDetails(Number(divN) || 0);

  const [gcdA, setGcdA] = useState('12');
  const [gcdB, setGcdB] = useState('18');
  const gA = parseBig(gcdA), gB = parseBig(gcdB);
  const gcdVal = gcdBig(gA, gB);
  const lcmVal = gcdVal === 0n ? 0n : (gA * gB) / gcdVal;

  const [logN, setLogN] = useState('100000');
  const logNum = Math.max(1, Number(logN) || 1);
  const pow2Val = logNum <= 200 ? (1n << BigInt(Math.floor(logNum))).toString() : 'N <= 200';

  const [tleN, setTleN] = useState('200000');
  const arrN = Math.max(1, Number(tleN) || 1);
  const opsNLogN = Math.round(arrN * Math.log2(arrN));
  const opsNSq = arrN <= 100000 ? arrN * arrN : Infinity;
  const badgeFor = (ops: number) =>
    ops <= 1e7 ? { txt: 'Safe', cls: 'bg-emerald-50 text-emerald-700' } :
    ops <= 1e8 ? { txt: 'Risky', cls: 'bg-amber-50 text-amber-700' } :
    { txt: 'TLE!', cls: 'bg-rose-50 text-rose-700' };

  const [combN, setCombN] = useState('5');
  const [combR, setCombR] = useState('2');
  const factOut = factorialBig(Number(combN) || 0);
  const ncrOut = nCrBig(Number(combN) || 0, Number(combR) || 0);

  // Tab 3: Mod & Bits + Visual Bitwise Playground
  const [mA, setMA] = useState('1000000000');
  const [mB, setMB] = useState('500000000');
  const [mMod, setMMod] = useState('1000000007');
  const bigA = parseBig(mA), bigB = parseBig(mB), bigM = parseBig(mMod) || 1000000007n;
  const modAdd = (((bigA + bigB) % bigM) + bigM) % bigM + '';
  const modSub = (((bigA - bigB) % bigM) + bigM) % bigM + '';
  const modMul = (((bigA * bigB) % bigM) + bigM) % bigM + '';
  const modPowOut = modPow(bigA, bigB < 0n ? 0n : bigB, bigM).toString();

  const [bitA, setBitA] = useState('42');
  const [bitB, setBitB] = useState('15');
  const [bitOp, setBitOp] = useState<'AND' | 'OR' | 'XOR' | 'NOT'>('AND');
  const [shiftDir, setShiftDir] = useState<'<<' | '>>'>('<<');
  const [shiftK, setShiftK] = useState(2);
  const [condK, setCondK] = useState(1);
  const [customCond, setCustomCond] = useState('(A ^ B) == 0');

  const b1 = parseBig(bitA), b2 = parseBig(bitB);
  const aNum = Number(b1 & 255n);
  const bNum8 = Number(b2 & 255n);
  const bitRes8 = bitOp === 'AND' ? (aNum & bNum8) : bitOp === 'OR' ? (aNum | bNum8) : bitOp === 'XOR' ? (aNum ^ bNum8) : (~aNum & 255);
  const shiftRes = shiftDir === '<<' ? (aNum << shiftK) : (aNum >> shiftK);
  const u1 = BigInt.asUintN(64, b1);

  const evalCustomCond = () => {
    try {
      if (!/^[A-Za-z0-9_+\-*/%&|^~<>!=()\s]+$/.test(customCond)) return { ok: false, val: 'Invalid' };
      // eslint-disable-next-line no-new-func
      const res = Function('A', 'B', 'k', `"use strict"; return (${customCond});`)(Number(b1), Number(b2), condK);
      return { ok: true, bool: Boolean(res), val: String(res) };
    } catch {
      return { ok: false, val: 'Syntax err' };
    }
  };
  const customEval = evalCustomCond();

  return (
    <div className="w-full lg:w-80 shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3 flex flex-col gap-2.5 shadow-sm text-xs overflow-y-auto max-h-full">
      <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-1.5">
        <span className="font-bold text-slate-800 dark:text-slate-100">CP Calculator</span>
        <button onClick={onClose} className="p-0.5 text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
      </div>

      <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded">
        {([['basic', 'Basic'], ['cp', 'CP Helpers'], ['modbits', 'Mod & Bits']] as [CalcTab, string][]).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`py-1 rounded font-semibold ${tab === k ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-500'}`}>{l}</button>
        ))}
      </div>

      {tab === 'basic' && (
        <div className="space-y-2">
          <div className="text-[11px] text-slate-500">Everyday math with keyboard input &amp; history.</div>
          <div className="flex items-center gap-1 p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
            <input value={expr} onChange={(e) => setExpr(e.target.value)} placeholder="0" className="flex-1 bg-transparent font-mono text-right text-base font-bold outline-none" />
            <CopyBtn text={expr || ans} />
          </div>
          {history.length > 0 && (
            <div className="flex gap-1 overflow-x-auto pb-1">
              {history.map((h, i) => (
                <button key={i} onClick={() => setExpr((p) => p + h)} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[10px] shrink-0">{h}</button>
              ))}
            </div>
          )}
          <div className="grid grid-cols-3 gap-1 font-mono">
            <button onClick={() => applyUnary((x) => x * x)} className="py-1 rounded border border-slate-200">x²</button>
            <button onClick={() => applyUnary((x) => Math.sqrt(x))} className="py-1 rounded border border-slate-200">√x</button>
            <button onClick={() => setExpr((p) => p + '^')} className="py-1 rounded border border-slate-200">xʸ</button>
            <button onClick={() => applyUnary((x) => Math.floor(x))} className="py-1 rounded border border-slate-200">⌊x⌋</button>
            <button onClick={() => applyUnary((x) => Math.ceil(x))} className="py-1 rounded border border-slate-200">⌈x⌉</button>
            <button onClick={() => applyUnary((x) => Math.abs(x))} className="py-1 rounded border border-slate-200">|x|</button>
          </div>
          <div className="grid grid-cols-4 gap-1 font-mono">
            {['AC', '(', ')', '⌫', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '-', '0', '.', '%', '+', 'Ans'].map((k) => (
              <button key={k} onClick={() => { if (k === 'AC') setExpr(''); else if (k === '⌫') setExpr((p) => p.slice(0, -1)); else setExpr((p) => p + k); }} className="py-2 rounded border border-slate-200 hover:bg-slate-100 font-semibold">{k}</button>
            ))}
            <button onClick={() => evaluateBasic()} className="col-span-3 py-2 rounded bg-indigo-600 text-white font-bold">=</button>
          </div>
        </div>
      )}

      {tab === 'cp' && (
        <div className="space-y-2.5">
          {/* Card A */}
          <div className="p-2 rounded border border-slate-200 dark:border-slate-700 space-y-1">
            <div className="font-bold">Divisors &amp; Prime Check</div>
            <div className="text-[10px] text-slate-500">Check if N is prime &amp; list all divisors.</div>
            <input value={divN} onChange={(e) => setDivN(e.target.value)} placeholder="e.g. 36" className="w-full font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
            <div className="flex justify-between items-center font-mono text-[11px]">
              <span>Prime: <strong>{divInfo.isPrime ? 'Yes' : 'No'}</strong> ({divInfo.count} divs)</span>
              <CopyBtn text={divInfo.divs} />
            </div>
            <div className="text-[10px] font-mono text-slate-600 truncate">Divs: {divInfo.divs}</div>
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-600">
              <span className="truncate">Factors: {divInfo.factors}</span>
              <CopyBtn text={divInfo.factors} />
            </div>
          </div>

          {/* Card B */}
          <div className="p-2 rounded border border-slate-200 dark:border-slate-700 space-y-1">
            <div className="font-bold">GCD &amp; LCM</div>
            <div className="text-[10px] text-slate-500">Find greatest common divisor &amp; least common multiple.</div>
            <div className="flex gap-1">
              <input value={gcdA} onChange={(e) => setGcdA(e.target.value)} placeholder="e.g. 12" className="w-1/2 font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
              <input value={gcdB} onChange={(e) => setGcdB(e.target.value)} placeholder="e.g. 18" className="w-1/2 font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
            </div>
            <div className="flex justify-between items-center font-mono text-[11px]"><span>GCD: <strong>{gcdVal.toString()}</strong></span><CopyBtn text={gcdVal.toString()} /></div>
            <div className="flex justify-between items-center font-mono text-[11px]"><span>LCM: <strong>{lcmVal.toString()}</strong></span><CopyBtn text={lcmVal.toString()} /></div>
          </div>

          {/* Card C */}
          <div className="p-2 rounded border border-slate-200 dark:border-slate-700 space-y-1">
            <div className="font-bold">Log2 &amp; Powers</div>
            <div className="text-[10px] text-slate-500">Useful for binary search steps &amp; tree height.</div>
            <input value={logN} onChange={(e) => setLogN(e.target.value)} placeholder="e.g. 100000" className="w-full font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
            <div className="flex justify-between items-center font-mono text-[11px]"><span>log2(N) = <strong>{Math.log2(logNum).toFixed(2)}</strong></span><CopyBtn text={Math.log2(logNum).toFixed(2)} /></div>
            <div className="flex justify-between items-center font-mono text-[11px]"><span className="truncate">2^N = <strong>{pow2Val}</strong></span><CopyBtn text={pow2Val} /></div>
          </div>

          {/* Card D */}
          <div className="p-2 rounded border border-slate-200 dark:border-slate-700 space-y-1">
            <div className="font-bold">1-Second TLE Checker</div>
            <div className="text-[10px] text-slate-500">Check if your algorithm fits in 10^8 ops/sec.</div>
            <input value={tleN} onChange={(e) => setTleN(e.target.value)} placeholder="e.g. 200000" className="w-full font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
            <div className="flex justify-between items-center font-mono text-[11px]"><span>O(N): {arrN.toLocaleString()}</span><span className={`px-1.5 rounded ${badgeFor(arrN).cls}`}>{badgeFor(arrN).txt}</span></div>
            <div className="flex justify-between items-center font-mono text-[11px]"><span>O(N log N): {opsNLogN.toLocaleString()}</span><span className={`px-1.5 rounded ${badgeFor(opsNLogN).cls}`}>{badgeFor(opsNLogN).txt}</span></div>
            <div className="flex justify-between items-center font-mono text-[11px]"><span>O(N²): {opsNSq === Infinity ? '>1e10' : opsNSq.toLocaleString()}</span><span className={`px-1.5 rounded ${badgeFor(opsNSq).cls}`}>{badgeFor(opsNSq).txt}</span></div>
          </div>

          {/* Card E */}
          <div className="p-2 rounded border border-slate-200 dark:border-slate-700 space-y-1">
            <div className="font-bold">nCr &amp; Factorial</div>
            <div className="text-[10px] text-slate-500">Count ways to choose R items from N.</div>
            <div className="flex gap-1">
              <input value={combN} onChange={(e) => setCombN(e.target.value)} placeholder="N e.g. 5" className="w-1/2 font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
              <input value={combR} onChange={(e) => setCombR(e.target.value)} placeholder="R e.g. 2" className="w-1/2 font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
            </div>
            <div className="flex justify-between items-center font-mono text-[11px]"><span className="truncate">N! = <strong>{factOut}</strong></span><CopyBtn text={factOut} /></div>
            <div className="flex justify-between items-center font-mono text-[11px]"><span className="truncate">nCr = <strong>{ncrOut}</strong></span><CopyBtn text={ncrOut} /></div>
          </div>
        </div>
      )}

      {tab === 'modbits' && (
        <div className="space-y-2.5">
          <div className="p-2 rounded border border-slate-200 dark:border-slate-700 space-y-1.5">
            <div className="font-bold">Large Number Modulo (% 10^9 + 7)</div>
            <div className="text-[10px] text-slate-500">Use when problem says &quot;Print answer modulo 1000000007&quot;.</div>
            <div className="flex gap-1">
              <input value={mA} onChange={(e) => setMA(e.target.value)} placeholder="A e.g. 100" className="w-1/2 font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
              <input value={mB} onChange={(e) => setMB(e.target.value)} placeholder="B e.g. 25" className="w-1/2 font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
            </div>
            <div className="flex gap-1">
              <input value={mMod} onChange={(e) => setMMod(e.target.value)} placeholder="M e.g. 1000000007" className="flex-1 min-w-0 font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
              <button onClick={() => setMMod('1000000007')} className="px-1.5 rounded border text-[10px] font-mono">1e9+7</button>
              <button onClick={() => setMMod('998244353')} className="px-1.5 rounded border text-[10px] font-mono">998244353</button>
            </div>
            <div className="flex justify-between items-center font-mono text-[11px]"><span className="truncate">(A+B) mod M: <strong>{modAdd}</strong></span><CopyBtn text={modAdd} /></div>
            <div className="flex justify-between items-center font-mono text-[11px]"><span className="truncate">(A-B) mod M: <strong>{modSub}</strong></span><CopyBtn text={modSub} /></div>
            <div className="flex justify-between items-center font-mono text-[11px]"><span className="truncate">(A×B) mod M: <strong>{modMul}</strong></span><CopyBtn text={modMul} /></div>
            <div className="flex justify-between items-center font-mono text-[11px]"><span className="truncate">A^B mod M: <strong>{modPowOut}</strong></span><CopyBtn text={modPowOut} /></div>
          </div>

          {/* Section B: Visual Bitwise & Condition Playground */}
          <div className="p-2 rounded border border-slate-200 dark:border-slate-700 space-y-2.5">
            <div className="font-bold">Visual Bitwise &amp; Condition Playground</div>
            <div className="text-[10px] text-slate-500">Click any bit (0/1) to toggle A &amp; B live, inspect shifts, and test C++ conditions.</div>
            <div className="flex gap-1">
              <input value={bitA} onChange={(e) => setBitA(e.target.value)} placeholder="A e.g. 42" className="w-1/2 font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
              <input value={bitB} onChange={(e) => setBitB(e.target.value)} placeholder="B e.g. 15" className="w-1/2 font-mono px-2 py-1 rounded border border-slate-200 bg-slate-50 dark:bg-slate-800" />
            </div>

            {/* 1. Clickable 8-Bit Boxes for A and B */}
            {[['A', aNum, (nv: number) => setBitA(String(nv))], ['B', bNum8, (nv: number) => setBitB(String(nv))]] .map(([lbl, num, setter]) => (
              <div key={lbl as string} className="space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-slate-500">
                  <span>{lbl as string} = {num as number} (0x{(num as number).toString(16).toUpperCase()})</span>
                  <CopyBtn text={(num as number).toString(2).padStart(8, '0')} />
                </div>
                <div className="grid grid-cols-8 gap-0.5">
                  {[7, 6, 5, 4, 3, 2, 1, 0].map((idx) => {
                    const isOn = (((num as number) >> idx) & 1) === 1;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => (setter as (v: number) => void)((num as number) ^ (1 << idx))}
                        className={`py-1 rounded font-mono flex flex-col items-center leading-tight border ${isOn ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}
                        title={`Bit ${idx} (2^${idx} = ${1 << idx})`}
                      >
                        <span className="text-[11px] font-bold">{isOn ? '1' : '0'}</span>
                        <span className="text-[8px] opacity-75">{1 << idx}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* 2. Bit-by-Bit Truth Comparison */}
            <div className="p-1.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-[10px]">Bit-by-Bit: A {bitOp} {bitOp === 'NOT' ? '' : 'B'} = {bitRes8}</span>
                <div className="flex gap-0.5">
                  {(['AND', 'OR', 'XOR', 'NOT'] as const).map((op) => (
                    <button key={op} onClick={() => setBitOp(op)} className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${bitOp === op ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-900 border'}`}>{op}</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-8 gap-0.5 text-center font-mono text-[10px]">
                {[7, 6, 5, 4, 3, 2, 1, 0].map((idx) => (
                  <div key={idx} className="space-y-0.5">
                    <div className="text-slate-500">{(aNum >> idx) & 1}</div>
                    {bitOp !== 'NOT' && <div className="text-slate-500">{(bNum8 >> idx) & 1}</div>}
                    <div className={`font-bold rounded ${((bitRes8 >> idx) & 1) ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600'}`}>{(bitRes8 >> idx) & 1}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Visual Shift Simulator */}
            <div className="p-1.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-semibold text-[10px]">Shift: {aNum} {shiftDir} {shiftK} = {shiftRes}</span>
                <div className="flex gap-1 items-center">
                  <button onClick={() => setShiftDir('<<')} className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${shiftDir === '<<' ? 'bg-indigo-600 text-white' : 'border'}`}>&lt;&lt;</button>
                  <button onClick={() => setShiftDir('>>')} className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${shiftDir === '>>' ? 'bg-indigo-600 text-white' : 'border'}`}>&gt;&gt;</button>
                  <input type="number" min={0} max={7} value={shiftK} onChange={(e) => setShiftK(Math.max(0, Math.min(7, Number(e.target.value) || 0)))} className="w-10 px-1 py-0.5 text-[10px] font-mono border rounded bg-white dark:bg-slate-900" />
                </div>
              </div>
              <div className="grid grid-cols-8 gap-0.5 text-center font-mono text-[10px]">
                {[7, 6, 5, 4, 3, 2, 1, 0].map((idx) => {
                  const isInserted = shiftDir === '<<' ? idx < shiftK : idx > 7 - shiftK;
                  const b = ((shiftRes & 255) >> idx) & 1;
                  return <div key={idx} className={`py-0.5 rounded ${isInserted ? 'bg-amber-200 text-amber-900 font-bold' : b ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>{b}</div>;
                })}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-400">
                {shiftDir === '<<' ? `Multiplies ${aNum} by 2^${shiftK} (${1 << shiftK}).` : `Divides ${aNum} by 2^${shiftK} (${1 << shiftK}), dropping remainder.`}
              </div>
            </div>

            {/* 4. if / else Condition Tester & CP Bit Tricks */}
            <div className="p-1.5 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-[10px]">if / else Condition Tester</span>
                <label className="text-[10px] font-mono">k=<input type="number" min={0} max={7} value={condK} onChange={(e) => setCondK(Math.max(0, Math.min(7, Number(e.target.value) || 0)))} className="w-8 ml-1 px-1 border rounded bg-white dark:bg-slate-900" /></label>
              </div>
              {[
                ['(A & 1) == 0 (Even?)', (aNum & 1) === 0],
                ['(A & (A-1)) == 0 && A > 0 (Pow2?)', aNum > 0 && (aNum & (aNum - 1)) === 0],
                [`(A & (1 << ${condK})) != 0 (Bit k ON?)`, (aNum & (1 << condK)) !== 0],
              ].map(([label, ok]) => (
                <div key={label as string} className="flex justify-between items-center font-mono text-[10px]">
                  <span className="truncate">{label as string}</span>
                  <span className={`px-1.5 rounded font-bold ${ok ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{ok ? 'TRUE' : 'FALSE'}</span>
                </div>
              ))}
              <div className="grid grid-cols-2 gap-1 font-mono text-[10px] pt-1 border-t border-slate-200">
                <span>Set k: {aNum | (1 << condK)}</span>
                <span>Clear k: {aNum & ~(1 << condK)}</span>
                <span>Flip k: {aNum ^ (1 << condK)}</span>
                <span>LSB (A&amp;-A): {aNum & -aNum}</span>
              </div>
              <div className="pt-1 flex gap-1 items-center">
                <input value={customCond} onChange={(e) => setCustomCond(e.target.value)} placeholder="e.g. (A ^ B) == 0" className="flex-1 min-w-0 font-mono px-1.5 py-0.5 text-[10px] border rounded bg-white dark:bg-slate-900" />
                <span className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${customEval.ok && customEval.bool ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {customEval.ok ? (customEval.bool ? 'TRUE' : 'FALSE') : customEval.val}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
