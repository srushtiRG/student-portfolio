import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  isDark: boolean;
  activeSection: string;
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { id: 'about', label: '01. About', href: '#about' },
  { id: 'skills', label: '02. Skills', href: '#skills' },
  { id: 'projects', label: '03. Projects', href: '#projects' },
  { id: 'architecture', label: '04. Flowcharts', href: '#architecture' },
  { id: 'contact', label: '05. Contact', href: '#contact' },
];

export function Header({ isDark, activeSection, onToggleTheme }: HeaderProps) {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-background/95 dark:bg-dark-background/95">
      {/* Subtle compositor-only scroll reading progress line */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full origin-left bg-gradient-to-r from-violet-accent to-orange-accent transition-transform duration-75"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-6 h-14 md:h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand mark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-accent rounded-md"
        >
          <span className="hidden md:inline-flex">
            <BrandLogo accentMode="desktop" />
          </span>
          <span className="md:hidden inline-flex">
            <BrandLogo accentMode="mobile" />
          </span>
          <span className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
            Siddhi &amp; Srushti
          </span>
        </a>

        {/* Zone 2: Primary navigation links with active highlight */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'true' : undefined}
                className={`relative font-mono text-xs py-1 transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-light-primary dark:text-dark-primary font-bold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-orange-accent transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Theme switch + primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full border border-orange-accent md:border-light-outline-variant md:dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-orange-accent md:text-light-on-surface md:dark:text-dark-on-surface transition-colors duration-150 hover:border-violet-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-accent cursor-pointer shrink-0"
          >
            {isDark ? (
              <Sun className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 md:w-5 md:h-5" aria-hidden="true" />
            )}
          </button>

          <a
            href="#contact"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-full bg-orange-accent text-dark-background font-label text-sm font-bold transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-accent whitespace-nowrap shrink-0"
          >
            Say Hello
          </a>
        </div>
      </div>
    </header>
  );
}
