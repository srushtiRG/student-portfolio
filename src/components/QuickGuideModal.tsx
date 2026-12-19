import { useEffect, useRef } from 'react';
import { Box, Layers, Mic, Search, X } from 'lucide-react';

interface QuickGuideModalProps {
  open: boolean;
  onClose: () => void;
  onStartTour: () => void;
}

const GUIDE_CARDS = [
  {
    step: '01',
    title: 'Explore the 3D Desk',
    desc: 'Drag anywhere on the desk to orbit, scroll or use + / − to zoom, click objects to inspect them, press keys 1–5 to focus, and press L to cycle lighting.',
    icon: Box,
    accent: 'text-violet-accent',
  },
  {
    step: '02',
    title: 'Search & Inspect Skills',
    desc: 'Filter tools by category or type directly into the search bar. Click any skill row to reveal its proficiency level and where we use it.',
    icon: Search,
    accent: 'text-orange-accent',
  },
  {
    step: '03',
    title: 'Read 3D Flowcharts',
    desc: 'Switch between System Flow, Orbit Engine, and Design Pipeline. Toggle Top-Down View for crisp blueprint reading or click any glowing node to trace inputs and outputs.',
    icon: Layers,
    accent: 'text-violet-accent',
  },
  {
    step: '04',
    title: 'Use the Voice Guide',
    desc: 'Tap the Voice Guide button in the bottom-right corner to hear directions, start a step-by-step layout tour, or speak commands like "Open Orbit" or "Shut Down".',
    icon: Mic,
    accent: 'text-orange-accent',
  },
];

export function QuickGuideModal({ open, onClose, onStartTour }: QuickGuideModalProps) {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open && typeof dialog.showModal === 'function') dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    dialog.addEventListener('cancel', onCancel);
    return () => dialog.removeEventListener('cancel', onCancel);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="quick-guide-title"
      className="w-[94%] max-w-2xl rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface p-0 m-auto shadow-2xl"
    >
      <div className="p-5 sm:p-6">
        <header className="flex items-start justify-between gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div>
            <span className="font-mono text-xs text-orange-accent">Easy navigation guide</span>
            <h2 id="quick-guide-title" className="font-headline text-2xl font-semibold mt-1">
              How to explore this portfolio
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant hover:border-orange-accent transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5">
          {GUIDE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.step}
                className="rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high p-4 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-orange-accent tabular-nums">
                    {card.step}
                  </span>
                  <Icon className={`w-4 h-4 ${card.accent}`} aria-hidden="true" />
                </div>
                <h3 className="font-title text-base font-bold">{card.title}</h3>
                <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartTour();
            }}
            className="px-5 py-2.5 rounded-full bg-light-primary dark:bg-violet-accent text-light-on-primary font-label text-sm font-bold hover:-translate-y-0.5 transition-transform cursor-pointer"
          >
            Start Guided Voice Tour
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-label text-sm font-bold hover:border-orange-accent transition-colors cursor-pointer"
          >
            Got it
          </button>
        </footer>
      </div>
    </dialog>
  );
}
