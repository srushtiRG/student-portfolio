import { useEffect, useState } from 'react';
import { Power, RotateCcw, Sparkles } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export type CurtainMode = 'none' | 'intro' | 'shutdown';

interface ExperienceCurtainProps {
  mode: CurtainMode;
  onFinishIntro: () => void;
  onWakeFromShutdown: () => void;
  sectionsVisitedCount: number;
  demosOpenedCount: number;
  secondsSpent: number;
}

export function ExperienceCurtain({
  mode,
  onFinishIntro,
  onWakeFromShutdown,
  sectionsVisitedCount,
  demosOpenedCount,
  secondsSpent,
}: ExperienceCurtainProps) {
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  // Smooth fast opening boot intro (~1.7s, skippable immediately)
  useEffect(() => {
    if (mode !== 'intro') {
      setProgress(0);
      setFadingOut(false);
      return;
    }

    setProgress(8);
    const t1 = window.setTimeout(() => setProgress(54), 220);
    const t2 = window.setTimeout(() => setProgress(92), 780);
    const t3 = window.setTimeout(() => setProgress(100), 1180);
    const t4 = window.setTimeout(() => setFadingOut(true), 1400);
    const t5 = window.setTimeout(() => {
      onFinishIntro();
    }, 1820);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, [mode, onFinishIntro]);

  if (mode === 'none') return null;

  const formattedTime =
    secondsSpent >= 60
      ? `${Math.floor(secondsSpent / 60)}m ${secondsSpent % 60}s`
      : `${secondsSpent}s`;

  if (mode === 'intro') {
    return (
      <div
        role="dialog"
        aria-label="Opening welcome screen"
        className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0B11] text-[#E4E1EB] px-6 transition-opacity duration-400 ${
          fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* Subtle violet & orange atmospheric glow */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-violet-accent/20 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-orange-accent/20 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 flex flex-col items-center text-center max-w-md gap-5">
          <div className="transform transition-transform duration-500 scale-100">
            <BrandLogo className="w-16 h-16" accentMode="desktop" />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-xs text-orange-accent tracking-wider">
              MITAOE Pune · Interactive Portfolio
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F2EFFA] text-balance">
              Siddhi Kadam &amp; Srushti Gawandi
            </h1>
            <p className="font-body text-sm text-[#CCC3D8]">
              Preparing 3D desk, animated flowcharts, and voice navigation guide…
            </p>
          </div>

          {/* Sleek boot progress track */}
          <div className="w-64 h-1.5 rounded-full bg-[#221F2E] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-accent to-orange-accent transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          <button
            type="button"
            onClick={onFinishIntro}
            className="mt-1 px-4 py-1.5 rounded-full border border-[#4A4455] font-mono text-xs text-[#CCC3D8] hover:border-orange-accent hover:text-white transition-colors cursor-pointer"
          >
            Enter immediately
          </button>
        </div>
      </div>
    );
  }

  // Graceful Shutdown Farewell Experience
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Session paused farewell screen"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090E] text-[#E4E1EB] px-6"
    >
      <div
        aria-hidden="true"
        className="w-full max-w-2xl h-[1px] bg-gradient-to-r from-transparent via-orange-accent/60 to-transparent mb-10"
      />

      <div className="flex flex-col items-center text-center max-w-lg gap-5">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl border border-orange-accent/60 bg-[#1B1B22] text-orange-accent">
          <Power className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs text-orange-accent">
            Session paused · Thank you for exploring
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F2EFFA] text-balance">
            See you on the next build.
          </h2>
          <p className="font-body text-sm sm:text-base text-[#CCC3D8] leading-relaxed">
            Your preferences, Flow sprint tasks, and saved collaboration notes stay safely in this browser. Come back anytime to explore the 3D desk and flowcharts.
          </p>
        </div>

        {/* Real session summary numbers */}
        <div className="w-full grid grid-cols-3 gap-3 py-4 border-y border-[#34343C]">
          <div className="flex flex-col gap-0.5">
            <span className="font-display text-2xl font-bold tabular-nums text-[#F2EFFA]">
              {sectionsVisitedCount}/5
            </span>
            <span className="font-mono text-[11px] text-[#CCC3D8]">Sections</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-display text-2xl font-bold tabular-nums text-orange-accent">
              {demosOpenedCount}
            </span>
            <span className="font-mono text-[11px] text-[#CCC3D8]">Demos opened</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-display text-2xl font-bold tabular-nums text-[#D2BBFF]">
              {formattedTime}
            </span>
            <span className="font-mono text-[11px] text-[#CCC3D8]">Time spent</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onWakeFromShutdown}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-orange-accent text-[#0E0E14] font-label text-sm font-bold hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Re-open Portfolio</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onWakeFromShutdown();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#4A4455] text-[#E4E1EB] font-mono text-xs hover:border-violet-accent transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Top</span>
          </button>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="w-full max-w-2xl h-[1px] bg-gradient-to-r from-transparent via-violet-accent/60 to-transparent mt-10"
      />
    </div>
  );
}
