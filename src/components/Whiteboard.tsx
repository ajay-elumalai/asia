'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Maximize2, Download, Undo2, Redo2, Trash2, Grid } from 'lucide-react';

type Tool = 'pen' | 'line' | 'arrow' | 'rect' | 'diamond' | 'circle' | 'text' | 'eraser';

interface Stroke {
  tool: Tool;
  color: string;
  width: number;
  opacity: number;
  points?: { x: number; y: number }[];
  text?: string;
  x?: number;
  y?: number;
}

export default function Whiteboard({ storageKey }: { storageKey: string }) {
  const [seconds, setSeconds] = useState(20 * 60);
  const [running, setRunning] = useState(false);

  const wsRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState('#0F172A');
  const [width, setWidth] = useState(3.5);
  const [opacity, setOpacity] = useState(1);
  const [grid, setGrid] = useState(true);

  const strokesRef = useRef<Stroke[]>([]);
  const redoRef = useRef<Stroke[]>([]);
  const drawingRef = useRef(false);
  const activeRef = useRef<Stroke | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const redraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);

    for (const s of strokesRef.current) {
      if (s.tool === 'text' && s.text && s.x !== undefined && s.y !== undefined) {
        ctx.save();
        ctx.globalAlpha = s.opacity;
        ctx.fillStyle = s.color;
        ctx.font = `600 ${Math.max(14, s.width * 4)}px "JetBrains Mono", monospace`;
        ctx.fillText(s.text, s.x * rect.width, s.y * rect.height);
        ctx.restore();
        continue;
      }
      if (!s.points || s.points.length === 0) continue;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = s.tool === 'eraser' ? s.width * 3 : s.width;
      ctx.globalAlpha = s.opacity;
      ctx.globalCompositeOperation = s.tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.strokeStyle = s.color;
      ctx.beginPath();

      const pts = s.points.map((p) => ({ x: p.x * rect.width, y: p.y * rect.height }));
      if (s.tool === 'line' && pts.length >= 2) {
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      } else if (s.tool === 'arrow' && pts.length >= 2) {
        const p0 = pts[0], p1 = pts[pts.length - 1];
        const ang = Math.atan2(p1.y - p0.y, p1.x - p0.x);
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineTo(p1.x - 12 * Math.cos(ang - Math.PI / 6), p1.y - 12 * Math.sin(ang - Math.PI / 6));
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p1.x - 12 * Math.cos(ang + Math.PI / 6), p1.y - 12 * Math.sin(ang + Math.PI / 6));
      } else if (s.tool === 'rect' && pts.length >= 2) {
        const p0 = pts[0], p1 = pts[pts.length - 1];
        ctx.rect(p0.x, p0.y, p1.x - p0.x, p1.y - p0.y);
      } else if (s.tool === 'diamond' && pts.length >= 2) {
        const p0 = pts[0], p1 = pts[pts.length - 1];
        const cx = (p0.x + p1.x) / 2, cy = (p0.y + p1.y) / 2;
        const rx = Math.abs(p1.x - p0.x) / 2, ry = Math.abs(p1.y - p0.y) / 2;
        ctx.moveTo(cx, cy - ry);
        ctx.lineTo(cx + rx, cy);
        ctx.lineTo(cx, cy + ry);
        ctx.lineTo(cx - rx, cy);
        ctx.closePath();
      } else if (s.tool === 'circle' && pts.length >= 2) {
        const p0 = pts[0], p1 = pts[pts.length - 1];
        ctx.arc(p0.x, p0.y, Math.hypot(p1.x - p0.x, p1.y - p0.y), 0, Math.PI * 2);
      } else {
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      }
      ctx.stroke();
      ctx.restore();
    }
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`asia_wb_${storageKey}`);
      strokesRef.current = saved ? JSON.parse(saved) : [];
    } catch {
      strokesRef.current = [];
    }
    redraw();
  }, [storageKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      const ctx = canvas.getContext('2d');
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    return () => ro.disconnect();
  }, []);

  const persist = () => {
    try {
      localStorage.setItem(`asia_wb_${storageKey}`, JSON.stringify(strokesRef.current.slice(-150)));
    } catch {}
  };

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pos = getPos(e);
    if (tool === 'text') {
      const txt = prompt('Enter label text:');
      if (txt) {
        strokesRef.current.push({ tool: 'text', text: txt, x: pos.x, y: pos.y, color, width, opacity });
        redoRef.current = [];
        persist();
        redraw();
      }
      return;
    }
    drawingRef.current = true;
    redoRef.current = [];
    const s: Stroke = { tool, color, width, opacity, points: [pos] };
    activeRef.current = s;
    strokesRef.current.push(s);
    redraw();
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !activeRef.current) return;
    activeRef.current.points?.push(getPos(e));
    redraw();
  };

  const onUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    activeRef.current = null;
    persist();
  };

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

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
        </div>
      </div>

      {/* Excalidraw-style Floating Tool Dock */}
      <div className="flex flex-wrap items-center justify-center gap-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-1.5">
        {(['pen', 'line', 'arrow', 'rect', 'diamond', 'circle', 'text', 'eraser'] as Tool[]).map((t) => (
          <button
            key={t}
            onClick={() => setTool(t)}
            className={`px-2 py-1 text-xs rounded capitalize font-medium ${tool === t ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
          >
            {t}
          </button>
        ))}
        <button onClick={() => setGrid((g) => !g)} className="px-2 py-1 text-xs rounded text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1"><Grid className="w-3 h-3" /> Grid</button>
        <button onClick={() => { if (strokesRef.current.length) { redoRef.current.push(strokesRef.current.pop()!); persist(); redraw(); } }} className="px-2 py-1 text-xs rounded text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"><Undo2 className="w-3.5 h-3.5" /></button>
        <button onClick={() => { if (redoRef.current.length) { strokesRef.current.push(redoRef.current.pop()!); persist(); redraw(); } }} className="px-2 py-1 text-xs rounded text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"><Redo2 className="w-3.5 h-3.5" /></button>
        <button onClick={() => { strokesRef.current = []; redoRef.current = []; persist(); redraw(); }} className="px-2 py-1 text-xs rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"><Trash2 className="w-3.5 h-3.5" /></button>
        <button onClick={() => { if (!document.fullscreenElement) wsRef.current?.requestFullscreen?.(); else document.exitFullscreen?.(); }} className="px-2 py-1 text-xs rounded text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"><Maximize2 className="w-3.5 h-3.5" /></button>
        <button onClick={() => { const a = document.createElement('a'); a.download = `asia-${storageKey}.png`; a.href = canvasRef.current?.toDataURL() || ''; a.click(); }} className="px-2 py-1 text-xs rounded text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"><Download className="w-3.5 h-3.5" /></button>
      </div>

      {/* Excalidraw-style Left Properties + Canvas */}
      <div className="flex flex-col md:flex-row gap-2.5 flex-1">
        <div className="md:w-32 flex md:flex-col flex-wrap gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5">
          <div className="text-[10px] font-bold uppercase text-slate-500">Stroke</div>
          <div className="flex gap-1.5">
            {['#0F172A', '#E11D48', '#059669', '#2563EB', '#D97706'].map((c) => (
              <button key={c} onClick={() => { setColor(c); if (tool === 'eraser') setTool('pen'); }} style={{ background: c }} className={`w-4 h-4 rounded-full border-2 ${color === c ? 'border-indigo-600 scale-110' : 'border-transparent'}`} />
            ))}
          </div>
          <div className="text-[10px] font-bold uppercase text-slate-500 mt-1">Width</div>
          <select value={width} onChange={(e) => setWidth(Number(e.target.value))} className="text-xs border border-slate-200 dark:border-slate-700 rounded px-1.5 py-1 bg-white dark:bg-slate-900">
            <option value={2}>Thin</option>
            <option value={3.5}>Medium</option>
            <option value={6}>Thick</option>
          </select>
          <div className="text-[10px] font-bold uppercase text-slate-500 mt-1">Opacity</div>
          <input type="range" min={10} max={100} value={Math.round(opacity * 100)} onChange={(e) => setOpacity(Number(e.target.value) / 100)} className="w-full" />
        </div>

        <canvas
          ref={canvasRef}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          className={`w-full h-64 md:h-auto min-h-[250px] border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 touch-none cursor-crosshair ${grid ? 'dot-grid' : ''}`}
        />
      </div>
    </div>
  );
}
