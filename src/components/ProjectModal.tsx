import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Lock,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import {
  INITIAL_FLOW_TASKS,
  PIXELLAB_PALETTES,
  type FlowPriority,
  type FlowStream,
  type FlowTask,
  type ProjectItem,
} from '../data/portfolio';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function contrastBadge(ratio: number): string {
  if (ratio >= 7) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA Large';
  return 'Low';
}

function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const sat = s / 100;
  const lig = l / 100;
  const k = (n: number) => (n + hue / 30) % 12;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => lig - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) =>
    Math.round(255 * x)
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`.toUpperCase();
}

function OrbitDemo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const speedRef = useRef(1.0);
  const eccRef = useRef(0.5);
  const trailsRef = useRef(true);
  const runningRef = useRef(true);

  const [speed, setSpeed] = useState(1.0);
  const [eccentricity, setEccentricity] = useState(0.5);
  const [trails, setTrails] = useState(true);
  const [running, setRunning] = useState(true);
  const [simDays, setSimDays] = useState(0);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);
  useEffect(() => {
    eccRef.current = eccentricity;
  }, [eccentricity]);
  useEffect(() => {
    trailsRef.current = trails;
  }, [trails]);
  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    let angle = 0;
    let frameCount = 0;
    let rafId = 0;

    const trailHistory: { x: number; y: number }[][] = [[], [], []];

    const stars = Array.from({ length: 56 }, (_, i) => ({
      x: (i * 97 + 19) % w,
      y: (i * 61 + 31) % h,
      r: i % 3 === 0 ? 1.4 : 0.8,
      a: 0.18 + ((i * 17) % 52) / 100,
    }));

    const render = () => {
      ctx.fillStyle = '#0E0E14';
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        ctx.fillStyle = `rgba(228, 225, 235, ${s.a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (runningRef.current) {
        angle += 0.02 * speedRef.current;
        frameCount++;
        if (frameCount % 8 === 0) {
          setSimDays((d) => d + Math.max(1, Math.round(speedRef.current)));
        }
      }

      const ryFactor = Math.max(0.32, 0.85 - eccRef.current * 0.52);
      const rxFactor = 1.45;
      const orbits = [
        { rx: 52 * rxFactor, ry: 52 * ryFactor, ring: 'rgba(124, 58, 237, 0.48)', body: '#D2BBFF', size: 6.5, rate: 1.5, phase: 0 },
        { rx: 92 * rxFactor, ry: 92 * ryFactor, ring: 'rgba(249, 115, 22, 0.42)', body: '#7C3AED', size: 9.5, rate: 0.8, phase: 2 },
        { rx: 132 * rxFactor, ry: 132 * ryFactor, ring: 'rgba(210, 187, 255, 0.25)', body: '#FFB690', size: 6, rate: 0.45, phase: 4.3 },
      ];

      orbits.forEach((o) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, o.rx, o.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = o.ring;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });

      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
      glow.addColorStop(0, 'rgba(249, 115, 22, 0.9)');
      glow.addColorStop(0.5, 'rgba(249, 115, 22, 0.25)');
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#F97316';
      ctx.fill();

      orbits.forEach((o, idx) => {
        const px = cx + Math.cos(angle * o.rate + o.phase) * o.rx;
        const py = cy + Math.sin(angle * o.rate + o.phase) * o.ry;

        if (runningRef.current) {
          trailHistory[idx].push({ x: px, y: py });
          if (trailHistory[idx].length > 28) trailHistory[idx].shift();
        }

        if (trailsRef.current && trailHistory[idx].length > 2) {
          const hist = trailHistory[idx];
          for (let i = 1; i < hist.length; i++) {
            const alpha = (i / hist.length) * 0.65;
            ctx.strokeStyle =
              idx === 0
                ? `rgba(210, 187, 255, ${alpha})`
                : idx === 1
                ? `rgba(124, 58, 237, ${alpha})`
                : `rgba(255, 182, 144, ${alpha})`;
            ctx.lineWidth = (i / hist.length) * (o.size * 0.7);
            ctx.beginPath();
            ctx.moveTo(hist[i - 1].x, hist[i - 1].y);
            ctx.lineTo(hist[i].x, hist[i].y);
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(px, py, o.size, 0, Math.PI * 2);
        ctx.fillStyle = o.body;
        ctx.fill();

        if (idx === 1) {
          const moonX = px + Math.cos(angle * 3.8) * 18;
          const moonY = py + Math.sin(angle * 3.8) * 11;
          ctx.beginPath();
          ctx.arc(moonX, moonY, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#FFB690';
          ctx.fill();
        }
      });

      rafId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="flex flex-col gap-3.5">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={560}
          height={235}
          className="w-full rounded-xl border border-dark-outline-variant bg-dark-surface-container-lowest"
          aria-label="Live Keplerian orbital mechanics simulation canvas"
        />
        <span className="absolute top-2.5 right-3 font-mono text-[11px] text-dark-on-surface-variant bg-dark-surface-container/90 px-2.5 py-1 rounded-full border border-dark-outline-variant tabular-nums">
          Day {simDays}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
        <label className="flex items-center justify-between gap-2 font-mono text-xs text-light-on-surface dark:text-dark-on-surface">
          <span className="whitespace-nowrap">Speed</span>
          <input
            type="range"
            min="0.2"
            max="3.0"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="flex-1 max-w-[140px] accent-violet-accent cursor-pointer"
          />
          <span className="tabular-nums text-orange-accent w-8 text-right">{speed.toFixed(1)}x</span>
        </label>

        <label className="flex items-center justify-between gap-2 font-mono text-xs text-light-on-surface dark:text-dark-on-surface">
          <span className="whitespace-nowrap">Tilt</span>
          <input
            type="range"
            min="0.05"
            max="0.95"
            step="0.05"
            value={eccentricity}
            onChange={(e) => setEccentricity(parseFloat(e.target.value))}
            className="flex-1 max-w-[140px] accent-orange-accent cursor-pointer"
          />
          <span className="tabular-nums text-violet-accent dark:text-dark-primary w-8 text-right">
            {eccentricity.toFixed(2)}
          </span>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {[0.5, 1.0, 2.2].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setSpeed(val)}
              className={`px-2.5 py-1.5 rounded-full border font-mono text-[11px] tabular-nums transition-colors cursor-pointer ${
                Math.abs(speed - val) < 0.05
                  ? 'border-orange-accent bg-orange-accent text-dark-background font-bold'
                  : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-violet-accent'
              }`}
            >
              {val.toFixed(1)}x
            </button>
          ))}
          <button
            type="button"
            aria-pressed={trails}
            onClick={() => setTrails((t) => !t)}
            className={`px-2.5 py-1.5 rounded-full border font-mono text-[11px] transition-colors cursor-pointer ${
              trails
                ? 'border-violet-accent bg-violet-accent/15 text-light-primary dark:text-dark-primary font-bold'
                : 'border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Trails: {trails ? 'On' : 'Off'}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-primary dark:bg-violet-accent text-light-on-primary font-mono text-xs hover:-translate-y-0.5 transition-transform duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {running ? (
            <>
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Resume</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

const FLOW_STORAGE_KEY = 'mitaoe_flow_tasks_v2';
type FlowFilter = 'all' | 'active' | 'done';

function FlowDemo() {
  const [tasks, setTasks] = useState<FlowTask[]>(() => {
    try {
      const saved = localStorage.getItem(FLOW_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<FlowTask>[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((t, i) => ({
            id: t.id ?? `migrated-${i}`,
            text: t.text ?? 'Untitled task',
            done: Boolean(t.done),
            priority: t.priority === 'high' || t.priority === 'low' ? t.priority : 'normal',
            stream: t.stream === 'Academic' || t.stream === 'Club' ? t.stream : 'Build',
          }));
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_FLOW_TASKS;
  });

  const [inputValue, setInputValue] = useState('');
  const [priority, setPriority] = useState<FlowPriority>('normal');
  const [stream, setStream] = useState<FlowStream>('Build');
  const [filter, setFilter] = useState<FlowFilter>('all');

  // Compact 25-minute focus timer
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(FLOW_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage errors
    }
  }, [tasks]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  const visibleTasks = tasks.filter((t) => {
    if (filter === 'active') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  });

  const addTask = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      { id: `task-${Date.now()}`, text: trimmed, done: false, priority, stream },
      ...prev,
    ]);
    setInputValue('');
  };

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    setTasks((prev) => prev.filter((t) => !t.done));
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Progress & Focus Timer Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-7 p-3.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface">
              Sprint Progress
            </span>
            <span className="font-mono text-xs tabular-nums text-orange-accent">
              {doneCount}/{tasks.length} ({pct}%)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-lowest overflow-hidden">
            <div
              className="h-full rounded-full bg-violet-accent transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="sm:col-span-5 p-3.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              Focus block
            </span>
            <span className="font-mono text-base font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              aria-label={timerRunning ? 'Pause focus timer' : 'Start focus timer'}
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-accent text-dark-background cursor-pointer"
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(25 * 60);
              }}
              aria-label="Reset focus timer"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-violet-accent cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          addTask();
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add a study or club task..."
          aria-label="New task name"
          className="flex-1 min-w-0 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3 py-2 font-body text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none focus:border-violet-accent"
        />
        <div className="flex items-center gap-2 shrink-0">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as FlowPriority)}
            aria-label="Task priority"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-2 py-2 font-mono text-xs text-light-on-surface dark:text-dark-on-surface"
          >
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>
          <select
            value={stream}
            onChange={(e) => setStream(e.target.value as FlowStream)}
            aria-label="Task stream"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-2 py-2 font-mono text-xs text-light-on-surface dark:text-dark-on-surface"
          >
            <option value="Academic">Academic</option>
            <option value="Club">Club</option>
            <option value="Build">Build</option>
          </select>
          <button
            type="submit"
            className="px-3.5 py-2 rounded-lg bg-orange-accent text-dark-background font-label text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Add
          </button>
        </div>
      </form>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-light-surface-container-low dark:bg-dark-surface-container-high p-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant">
          {(['all', 'active', 'done'] as FlowFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full font-mono text-[11px] capitalize transition-colors cursor-pointer ${
                filter === f
                  ? 'bg-light-primary dark:bg-violet-accent text-light-on-primary font-bold'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {doneCount > 0 && (
          <button
            type="button"
            onClick={clearCompleted}
            className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-orange-accent transition-colors cursor-pointer"
          >
            Clear completed ({doneCount})
          </button>
        )}
      </div>

      {visibleTasks.length === 0 ? (
        <p className="text-center py-6 font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No matching tasks in this view.
        </p>
      ) : (
        <ul className="flex flex-col gap-2 max-h-52 overflow-y-auto pr-1">
          {visibleTasks.map((task) => (
            <li
              key={task.id}
              className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest"
            >
              <button
                type="button"
                onClick={() => toggleTask(task.id)}
                className="flex items-center gap-2.5 text-left flex-1 min-w-0 cursor-pointer"
              >
                <span
                  className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 transition-colors ${
                    task.done
                      ? 'bg-violet-accent border-violet-accent text-white'
                      : 'border-light-outline dark:border-dark-outline'
                  }`}
                >
                  {task.done && <Check className="w-3 h-3" strokeWidth={3} aria-hidden="true" />}
                </span>
                <div className="min-w-0 flex-1">
                  <span
                    className={`block truncate font-body text-sm ${
                      task.done
                        ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {task.text}
                  </span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {task.stream} ·{' '}
                    <span
                      className={
                        task.priority === 'high' ? 'text-orange-accent' : undefined
                      }
                    >
                      {task.priority} priority
                    </span>
                  </span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => removeTask(task.id)}
                aria-label={`Remove task: ${task.text}`}
                className="p-1.5 rounded-md text-light-outline dark:text-dark-outline hover:text-orange-accent transition-colors shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type HarmonyMode = 'obsidian' | 'complementary' | 'analogous' | 'triadic';

function generateHarmony(mode: HarmonyMode, baseHue: number): string[] {
  switch (mode) {
    case 'complementary':
      return [
        hslToHex(baseHue, 24, 7),
        hslToHex(baseHue, 82, 58),
        hslToHex(baseHue + 180, 92, 56),
        hslToHex(baseHue, 22, 92),
      ];
    case 'analogous':
      return [
        hslToHex(baseHue, 22, 8),
        hslToHex(baseHue, 78, 56),
        hslToHex(baseHue + 34, 88, 60),
        hslToHex(baseHue + 15, 28, 92),
      ];
    case 'triadic':
      return [
        hslToHex(baseHue, 24, 7),
        hslToHex(baseHue, 78, 58),
        hslToHex(baseHue + 120, 76, 56),
        hslToHex(baseHue + 240, 28, 91),
      ];
    default:
      return PIXELLAB_PALETTES[Math.floor(Math.random() * PIXELLAB_PALETTES.length)];
  }
}

function PixelLabDemo() {
  const [colors, setColors] = useState<string[]>(PIXELLAB_PALETTES[0]);
  const [locked, setLocked] = useState<boolean[]>([false, false, false, false]);
  const [mode, setMode] = useState<HarmonyMode>('obsidian');
  const [statusMessage, setStatusMessage] = useState('Click any swatch to copy hex · Lock favorites');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [cssCopied, setCssCopied] = useState(false);

  const baseDark = colors[0];
  const primary = colors[1];
  const accent = colors[2];
  const ink = colors[3];

  const handleCopy = (hex: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setCopiedHex(hex);
    setStatusMessage(`Copied ${hex} to clipboard`);
    window.setTimeout(() => setCopiedHex((curr) => (curr === hex ? null : curr)), 1500);
  };

  const handleGenerate = () => {
    const baseHue = Math.floor(Math.random() * 360);
    const candidate =
      mode === 'obsidian'
        ? PIXELLAB_PALETTES[
            (PIXELLAB_PALETTES.findIndex((p) => p[1] === colors[1]) + 1) % PIXELLAB_PALETTES.length
          ]
        : generateHarmony(mode, baseHue);

    setColors((prev) => prev.map((c, idx) => (locked[idx] ? c : candidate[idx])));
    setStatusMessage(`Generated ${mode} harmony`);
  };

  const toggleLock = (idx: number) => {
    setLocked((prev) => prev.map((val, i) => (i === idx ? !val : val)));
  };

  const copyCssVars = () => {
    const css = `:root {\n  --surface-base: ${baseDark};\n  --brand-primary: ${primary};\n  --brand-accent: ${accent};\n  --text-primary: ${ink};\n}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(css).catch(() => {});
    }
    setCssCopied(true);
    setStatusMessage('Copied CSS custom properties to clipboard');
    window.setTimeout(() => setCssCopied(false), 1800);
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Harmony mode selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 bg-light-surface-container-low dark:bg-dark-surface-container-high p-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant">
          {(['obsidian', 'complementary', 'analogous', 'triadic'] as HarmonyMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-2.5 py-1 rounded-full font-mono text-[11px] capitalize transition-colors cursor-pointer ${
                mode === m
                  ? 'bg-light-primary dark:bg-violet-accent text-light-on-primary font-bold'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={copyCssVars}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-on-surface dark:text-dark-on-surface hover:border-orange-accent transition-colors cursor-pointer whitespace-nowrap"
        >
          {cssCopied ? <Check className="w-3.5 h-3.5 text-orange-accent" /> : <Code2 className="w-3.5 h-3.5" />}
          <span>{cssCopied ? 'Copied CSS' : 'Copy CSS'}</span>
        </button>
      </div>

      {/* Swatch grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {colors.map((hex, i) => {
          const ratio = i === 0 ? contrastRatio(hex, ink) : contrastRatio(hex, baseDark);
          const isCopied = copiedHex === hex;
          const isLocked = locked[i];
          const labels = ['Surface', 'Primary', 'Accent', 'Ink'];
          return (
            <div
              key={`${i}-${hex}`}
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => handleCopy(hex)}
                className="h-16 w-full relative group cursor-pointer"
                style={{ backgroundColor: hex }}
                aria-label={`Copy ${labels[i]} color ${hex}`}
              >
                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/50 text-white font-mono text-[10px]">
                  {labels[i]}
                </span>
                <span className="absolute top-1.5 right-1.5 p-1 rounded bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </span>
              </button>
              <div className="p-2 bg-light-surface-container-low dark:bg-dark-surface-container-high flex items-center justify-between gap-1">
                <div className="min-w-0">
                  <span className="font-mono text-[11px] block text-light-on-surface dark:text-dark-on-surface">
                    {hex}
                  </span>
                  <span className="font-mono text-[10px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {ratio.toFixed(1)}:1 · {contrastBadge(ratio)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleLock(i)}
                  aria-label={isLocked ? `Unlock ${labels[i]} swatch` : `Lock ${labels[i]} swatch`}
                  title={isLocked ? 'Unlock swatch' : 'Lock swatch'}
                  className={`p-1 rounded transition-colors cursor-pointer shrink-0 ${
                    isLocked
                      ? 'text-orange-accent'
                      : 'text-light-outline dark:text-dark-outline hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Token Preview Strip */}
      <div
        className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-wrap items-center justify-between gap-3"
        style={{ backgroundColor: baseDark, color: ink }}
      >
        <div>
          <span className="font-mono text-[11px] block" style={{ color: accent }}>
            Live pairing preview
          </span>
          <span className="font-headline text-base font-semibold">
            High-contrast dark surface sample
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="px-3 py-1.5 rounded-full font-label text-xs font-bold"
            style={{ backgroundColor: primary, color: '#FFFFFF' }}
          >
            Primary
          </span>
          <span
            className="px-3 py-1.5 rounded-full font-label text-xs font-bold"
            style={{ backgroundColor: accent, color: '#0E0E14' }}
          >
            Accent
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant">
        <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {statusMessage}
        </span>
        <button
          type="button"
          onClick={handleGenerate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-light-primary dark:bg-violet-accent text-light-on-primary font-label text-xs font-bold hover:-translate-y-0.5 transition-transform duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Generate Harmony</span>
        </button>
      </div>
    </div>
  );
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [activeTab, setActiveTab] = useState<'demo' | 'architecture'>('demo');

  useEffect(() => {
    setActiveTab('demo');
  }, [project?.id]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener('cancel', onCancel);
    return () => dialog.removeEventListener('cancel', onCancel);
  }, [onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClick={handleBackdropClick}
      aria-labelledby="modal-project-title"
      aria-describedby="modal-project-desc"
      className="w-[94%] max-w-2xl rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface p-0 m-auto shadow-2xl"
    >
      {project && (
        <div className="p-5 sm:p-6">
          <header className="flex items-start justify-between gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <span className="font-mono text-xs text-orange-accent">{project.eyebrow}</span>
              <h2
                id="modal-project-title"
                className="font-headline text-2xl font-semibold text-light-on-surface dark:text-dark-on-surface mt-1"
              >
                {project.title}
              </h2>
              <p
                id="modal-project-desc"
                className="font-body text-sm sm:text-[15px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1"
              >
                {project.modalDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project modal"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-orange-accent transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </header>

          {/* Demo / Architecture tab switcher */}
          <div className="pt-4 flex items-center gap-1.5 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={() => setActiveTab('demo')}
              className={`px-3.5 py-2 font-mono text-xs border-b-2 transition-colors cursor-pointer ${
                activeTab === 'demo'
                  ? 'border-orange-accent text-light-on-surface dark:text-dark-on-surface font-bold'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Live Demo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('architecture')}
              className={`px-3.5 py-2 font-mono text-xs border-b-2 transition-colors cursor-pointer ${
                activeTab === 'architecture'
                  ? 'border-violet-accent text-light-on-surface dark:text-dark-on-surface font-bold'
                  : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Architecture &amp; Notes
            </button>
          </div>

          <div className="py-5 flex flex-col gap-4">
            {activeTab === 'demo' ? (
              <>
                {project.id === 'orbit' && <OrbitDemo />}
                {project.id === 'flow' && <FlowDemo />}
                {project.id === 'pixellab' && <PixelLabDemo />}
              </>
            ) : (
              <div className="flex flex-col gap-4">
                <p className="font-body text-sm sm:text-[15px] leading-relaxed text-light-on-surface dark:text-dark-on-surface">
                  {project.notes}
                </p>
                <div className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high p-4 flex flex-col gap-2.5">
                  <span className="font-mono text-xs text-orange-accent">
                    Key implementation notes
                  </span>
                  <ul className="flex flex-col gap-2 font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {project.architecture.map((line, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs text-violet-accent dark:text-dark-primary mt-0.5 tabular-nums">
                          0{i + 1}.
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Stack: {project.tags.join(' · ')}
                </p>
              </div>
            )}
          </div>

          <footer className="flex items-center justify-end gap-2 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-label text-sm font-bold text-light-on-surface dark:text-dark-on-surface hover:border-violet-accent transition-colors cursor-pointer"
            >
              Close Preview
            </button>
          </footer>
        </div>
      )}
    </dialog>
  );
}
