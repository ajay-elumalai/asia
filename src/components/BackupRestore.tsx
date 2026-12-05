'use client';
import React, { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';

export default function BackupRestore() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const exportBackup = () => {
    const data: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('asia_')) {
        data[k] = localStorage.getItem(k) || '';
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `asia-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setMsg('Backup exported.');
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (typeof parsed !== 'object' || !parsed) throw new Error('Invalid JSON');
        Object.entries(parsed).forEach(([k, v]) => {
          if (k.startsWith('asia_') && typeof v === 'string') localStorage.setItem(k, v);
        });
        setMsg('Backup restored! Reloading...');
        setTimeout(() => location.reload(), 800);
      } catch {
        setMsg('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 flex flex-wrap justify-between items-center gap-3">
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Data Portability</div>
        <h3 className="font-bold text-base">Backup &amp; Restore Progress (.json)</h3>
        {msg && <p className="text-xs text-emerald-600 mt-0.5">{msg}</p>}
      </div>
      <div className="flex gap-2">
        <button onClick={exportBackup} className="px-3 py-1.5 text-xs font-semibold rounded bg-indigo-600 text-white hover:bg-indigo-700 inline-flex items-center gap-1">
          <Download className="w-3.5 h-3.5" /> Export Backup
        </button>
        <button onClick={() => fileRef.current?.click()} className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1">
          <Upload className="w-3.5 h-3.5" /> Import Backup
        </button>
        <input ref={fileRef} type="file" accept=".json" onChange={importBackup} className="hidden" />
      </div>
    </div>
  );
}
