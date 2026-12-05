'use client';
import React, { useState } from 'react';
import { Code2, Github, Linkedin, ExternalLink } from 'lucide-react';
import BackupRestore from './BackupRestore';

const PROFILE_LINKS = [
  { label: 'Codeforces', url: 'https://codeforces.com/profile/ajay_elumalai' },
  { label: 'AtCoder', url: 'https://atcoder.jp/users/ajay_elumalai' },
  { label: 'LeetCode', url: 'https://leetcode.com/u/ajay_elumalai' },
  { label: 'GitHub', url: 'https://github.com/ajay-elumalai', icon: 'github' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/ajayelumalai', icon: 'linkedin' },
  { label: 'X (Twitter)', url: 'https://x.com/ajay_elumalai' },
];

export default function AboutSection() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center shadow-sm space-y-4">
        {!imgFailed ? (
          <img
            src="/profile.jpg"
            alt="Ajay Elumalai"
            onError={() => setImgFailed(true)}
            className="w-32 h-32 rounded-full mx-auto object-cover object-top ring-4 ring-indigo-500/20 shadow-lg"
          />
        ) : (
          <div className="w-32 h-32 rounded-full mx-auto bg-indigo-600 text-white flex items-center justify-center font-mono text-3xl font-bold ring-4 ring-indigo-500/20 shadow-lg">
            AE
          </div>
        )}

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Ajay Elumalai</h1>
          <p className="text-sm text-slate-500 mt-1">
            Competitive Programmer &bull; Aspiring Engineering Student &bull; Creator of ASIA
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          {PROFILE_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
            >
              {item.icon === 'github' ? (
                <Github className="w-3.5 h-3.5" />
              ) : item.icon === 'linkedin' ? (
                <Linkedin className="w-3.5 h-3.5" />
              ) : (
                <Code2 className="w-3.5 h-3.5 text-indigo-600" />
              )}
              <span>{item.label}</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2 shadow-sm">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">About ASIA</div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Unified Competitive Programming Cognitive Trainer</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          ASIA unifies Codeforces, AtCoder, LeetCode, and CSES analytics with cognitive training tools — including the 20-Minute Thinking Protocol, Excalidraw Whiteboard, Visual Bitwise &amp; CP Calculator, Virtual Contest Simulator, and Spaced Repetition Upsolving — to guide programmers from Newbie (800) to Grandmaster (2400+).
        </p>
      </div>

      <BackupRestore />
    </div>
  );
}
