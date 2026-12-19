import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  BarChart3,
  Check,
  Code2,
  Copy,
  Cpu,
  Dribbble,
  ExternalLink,
  Github,
  Globe,
  HelpCircle,
  Hexagon,
  Linkedin,
  PenTool,
  Power,
  RotateCcw,
  Search,
  Send,
  Star,
  X,
} from 'lucide-react';
import {
  COLLABORATOR_PROFILES,
  CONTACT_EMAIL,
  HERO_METRICS,
  PROJECTS,
  SKILL_FILTERS,
  SKILL_GROUPS,
  SOCIAL_LINKS,
  STUDENT_AVATAR_URL,
  type ProjectId,
  type ProjectItem,
  type SkillCategory,
  type SkillDetail,
} from './data/portfolio';
import { TOUR_STEPS } from './data/diagrams';
import { Header } from './components/Header';
import { Workspace3D } from './components/Workspace3D';
import { FlowArtwork } from './components/FlowArtwork';
import { ProjectModal } from './components/ProjectModal';
import { BrandLogo } from './components/BrandLogo';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ArchitectureFlow3D } from './components/ArchitectureFlow3D';
import { ExperienceCurtain, type CurtainMode } from './components/ExperienceCurtain';
import { QuickGuideModal } from './components/QuickGuideModal';
import { VoiceAgent } from './components/VoiceAgent';
import { playChime } from './utils/audioChime';

const THEME_STORAGE_KEY = 'mitaoe_portfolio_theme';
const SENT_NOTES_STORAGE_KEY = 'mitaoe_sent_notes_v1';
const INTRO_SEEN_SESSION_KEY = 'mitaoe_intro_seen_v1';

interface SavedCollabNote {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

function SkillIcon({ id, accent }: { id: string; accent: 'violet' | 'orange' }) {
  const colorClass = accent === 'orange' ? 'text-orange-accent' : 'text-violet-accent';
  switch (id) {
    case 'programming':
      return <Code2 className={`w-5 h-5 ${colorClass} shrink-0`} aria-hidden="true" />;
    case 'web-dev':
      return <Globe className={`w-5 h-5 ${colorClass} shrink-0`} aria-hidden="true" />;
    case 'ui-ux':
      return <PenTool className={`w-5 h-5 ${colorClass} shrink-0`} aria-hidden="true" />;
    case 'ai':
      return <Cpu className={`w-5 h-5 ${colorClass} shrink-0`} aria-hidden="true" />;
    case 'data-science':
      return <BarChart3 className={`w-5 h-5 ${colorClass} shrink-0`} aria-hidden="true" />;
    default:
      return <Star className={`w-5 h-5 ${colorClass} shrink-0`} aria-hidden="true" />;
  }
}

function SocialIcon({ id, accent }: { id: string; accent: 'violet' | 'orange' }) {
  const colorClass = accent === 'orange' ? 'text-orange-accent' : 'text-violet-accent';
  switch (id) {
    case 'github':
      return <Github className={`w-5 h-5 ${colorClass} shrink-0`} aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin className={`w-5 h-5 ${colorClass} shrink-0`} aria-hidden="true" />;
    case 'dribbble':
      return <Dribbble className={`w-5 h-5 ${colorClass} shrink-0`} aria-hidden="true" />;
    default:
      return <Hexagon className={`w-5 h-5 ${colorClass} shrink-0`} aria-hidden="true" />;
  }
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) !== 'light';
    } catch {
      return true;
    }
  });
  const [activeProfileId, setActiveProfileId] = useState<'team' | 'siddhi' | 'srushti'>('team');
  const [activeSkillCategory, setActiveSkillCategory] = useState<SkillCategory>('all');
  const [skillQuery, setSkillQuery] = useState('');
  const [expandedSkill, setExpandedSkill] = useState<{ groupId: string; detail: SkillDetail } | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('about');
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const heroTextRef = useRef<HTMLDivElement | null>(null);

  // Opening intro, graceful shutdown, voice agent, guide, and session tracking
  const [curtainMode, setCurtainMode] = useState<CurtainMode>(() => {
    try {
      return sessionStorage.getItem(INTRO_SEEN_SESSION_KEY) === '1' ? 'none' : 'intro';
    } catch {
      return 'intro';
    }
  });
  const [guideOpen, setGuideOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [tourActive, setTourActive] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);
  const [voiceExternalMessage, setVoiceExternalMessage] = useState<string | null>(null);
  const [visitedSections, setVisitedSections] = useState<Record<string, boolean>>({ about: true });
  const [demosOpenedCount, setDemosOpenedCount] = useState(0);
  const [secondsSpent, setSecondsSpent] = useState(0);

  // Track elapsed session time
  useEffect(() => {
    if (curtainMode === 'shutdown') return;
    const id = window.setInterval(() => setSecondsSpent((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [curtainMode]);

  // Quick collaboration message form state
  const [noteName, setNoteName] = useState('');
  const [noteEmail, setNoteEmail] = useState('');
  const [noteTopic, setNoteTopic] = useState('Campus Hackathon');
  const [noteMessage, setNoteMessage] = useState('');
  const [noteError, setNoteError] = useState('');
  const [noteSent, setNoteSent] = useState(false);
  const [savedNotesCount, setSavedNotesCount] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(SENT_NOTES_STORAGE_KEY);
      if (!raw) return 0;
      const parsed = JSON.parse(raw) as SavedCollabNote[];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  });

  // Sync Tailwind dark class and persist preference
  useEffect(() => {
    const html = document.documentElement;
    if (isDark) html.classList.add('dark');
    else html.classList.remove('dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  // Subtle mouse parallax on desktop hero text column
  useEffect(() => {
    const el = heroTextRef.current;
    if (!el) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMove = (e: MouseEvent) => {
      if (mq.matches || window.innerWidth < 1024) {
        el.style.transform = '';
        return;
      }
      const x = (e.clientX / window.innerWidth - 0.5) * 6;
      const y = (e.clientY / window.innerHeight - 0.5) * 6;
      el.style.transform = `translate3d(${(-x).toFixed(1)}px, ${(-y).toFixed(1)}px, 0)`;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Track active section for header underline and mobile bottom nav highlight
  useEffect(() => {
    const sectionIds = ['about', 'skills', 'projects', 'architecture', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            setActiveSection(id);
            setVisitedSections((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
          }
        }
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0.05 }
    );
    sectionIds.forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  const activeProfile =
    COLLABORATOR_PROFILES.find((p) => p.id === activeProfileId) ?? COLLABORATOR_PROFILES[0];

  const scrollToSelector = (selector: string) => {
    if (selector === '#top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.querySelector(selector);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openProjectById = (id: ProjectId) => {
    const match = PROJECTS.find((p) => p.id === id) ?? null;
    if (match) {
      setDemosOpenedCount((c) => c + 1);
      setSelectedProject(match);
    }
  };

  const handleFinishIntro = () => {
    setCurtainMode('none');
    try {
      sessionStorage.setItem(INTRO_SEEN_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    playChime('startup', voiceEnabled);
  };

  const handleReplayIntro = () => {
    setCurtainMode('intro');
    playChime('startup', voiceEnabled);
  };

  const handleShutdown = () => {
    setSelectedProject(null);
    setGuideOpen(false);
    setTourActive(false);
    setCurtainMode('shutdown');
    playChime('shutdown', voiceEnabled);
  };

  const handleStartTour = () => {
    setVoiceOpen(true);
    setTourActive(true);
    setTourStepIndex(0);
    const step = TOUR_STEPS[0];
    scrollToSelector(step.target);
    setVoiceExternalMessage(`${step.spoken}`);
  };

  const handleNextTourStep = () => {
    if (tourStepIndex + 1 >= TOUR_STEPS.length) {
      setTourActive(false);
      setVoiceExternalMessage('Guided tour complete! Feel free to ask for any section or try the demos.');
      return;
    }
    const nextIdx = tourStepIndex + 1;
    setTourStepIndex(nextIdx);
    const step = TOUR_STEPS[nextIdx];
    scrollToSelector(step.target);
    setVoiceExternalMessage(step.spoken);
  };

  const handleCopyEmail = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(CONTACT_EMAIL).catch(() => {});
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2000);
  };

  const filteredSkillGroups = useMemo(() => {
    const q = skillQuery.trim().toLowerCase();
    return SKILL_GROUPS.filter(
      (group) => activeSkillCategory === 'all' || group.category === activeSkillCategory
    )
      .map((group) => {
        if (!q) return group;
        const matchesGroup =
          group.title.toLowerCase().includes(q) || group.summary.toLowerCase().includes(q);
        const items = matchesGroup
          ? group.items
          : group.items.filter(
              (item) =>
                item.name.toLowerCase().includes(q) ||
                item.note.toLowerCase().includes(q) ||
                item.level.toLowerCase().includes(q)
            );
        return { ...group, items };
      })
      .filter((group) => group.items.length > 0);
  }, [activeSkillCategory, skillQuery]);

  const totalShownSkills = useMemo(
    () => filteredSkillGroups.reduce((sum, g) => sum + g.items.length, 0),
    [filteredSkillGroups]
  );

  const handleNoteSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!noteName.trim() || !noteEmail.trim() || !noteMessage.trim()) {
      setNoteError('Please fill in your name, email, and a short message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(noteEmail.trim())) {
      setNoteError('Please enter a valid email address.');
      return;
    }

    setNoteError('');
    const newEntry: SavedCollabNote = {
      id: `note-${Date.now()}`,
      name: noteName.trim(),
      email: noteEmail.trim(),
      topic: noteTopic,
      message: noteMessage.trim(),
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    try {
      const raw = localStorage.getItem(SENT_NOTES_STORAGE_KEY);
      const existing = raw ? (JSON.parse(raw) as SavedCollabNote[]) : [];
      const updated = [newEntry, ...existing];
      localStorage.setItem(SENT_NOTES_STORAGE_KEY, JSON.stringify(updated));
      setSavedNotesCount(updated.length);
    } catch {
      setSavedNotesCount((c) => c + 1);
    }

    setNoteSent(true);
    setNoteName('');
    setNoteEmail('');
    setNoteMessage('');
  };

  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `[MITAOE Portfolio] ${noteTopic}`
  )}`;

  return (
    <div id="top" className="min-h-screen flex flex-col">
      <Header
        isDark={isDark}
        activeSection={activeSection}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main className="flex-1">
        {/* SECTION 1: HERO & INTERACTIVE 3D WORKSPACE */}
        <section
          id="about"
          className="max-w-7xl mx-auto px-4 md:px-6 pt-8 pb-12 lg:pt-10 lg:pb-16"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Editorial Introduction & Interactive Student Bio */}
            <div
              ref={heroTextRef}
              className="lg:col-span-5 flex flex-col gap-5 transition-transform duration-150"
            >
              <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wide">
                MITAOE Pune <span aria-hidden="true">·</span> B.Tech CS &amp; Design
              </p>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-[58px] xl:leading-[64px] font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface text-balance">
                Building curious interfaces in code &amp; 3D.
              </h1>

              {/* Interactive Collaborator Profile Card */}
              <div className="rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container p-4 sm:p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
                  <div
                    className="flex items-center gap-1"
                    role="tablist"
                    aria-label="Select collaborator profile"
                  >
                    {COLLABORATOR_PROFILES.map((profile) => {
                      const active = activeProfileId === profile.id;
                      return (
                        <button
                          key={profile.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveProfileId(profile.id)}
                          className={`px-3 py-1 rounded-full font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-orange-accent md:bg-light-primary md:dark:bg-violet-accent text-dark-background md:text-light-on-primary font-bold'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                          }`}
                        >
                          {profile.tabLabel}
                        </button>
                      );
                    })}
                  </div>
                  <span className="font-mono text-xs text-light-primary dark:text-dark-primary truncate">
                    {activeProfile.handle}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  {!avatarFailed ? (
                    <img
                      src={STUDENT_AVATAR_URL}
                      alt="Portrait of Siddhi Kadam and Srushti Gawandi, engineering students at MITAOE Pune"
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-16 h-16 md:w-20 md:h-20 rounded-xl object-cover shrink-0 border-2 border-orange-accent md:border md:border-violet-accent"
                    />
                  ) : (
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl shrink-0 border border-violet-accent bg-gradient-to-br from-violet-accent/30 to-orange-accent/30 flex items-center justify-center font-display font-bold text-lg text-light-on-surface dark:text-dark-on-surface">
                      S&amp;S
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5 min-w-0">
                    <h2 className="font-title text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
                      {activeProfile.heading}
                    </h2>
                    <p className="font-body text-sm sm:text-[15px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {activeProfile.bio}
                    </p>
                    <p className="font-mono text-xs text-orange-accent pt-1">
                      {activeProfile.focus.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#workspace-3d"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-orange-accent md:bg-light-primary md:dark:bg-violet-accent text-dark-background md:text-light-on-primary font-label text-sm font-bold transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-accent whitespace-nowrap shrink-0"
                >
                  <span>Explore 3D Desk</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <a
                  href="#projects"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-sm font-bold transition-colors duration-150 hover:border-orange-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-accent whitespace-nowrap shrink-0"
                >
                  View Projects
                </a>
              </div>
            </div>

            {/* Right Column: Interactive 3D Developer Workspace */}
            <Workspace3D onOpenProject={openProjectById} />
          </div>

          {/* Full-width 4-column summary metrics strip below hero split */}
          <div className="mt-10 pt-8 border-t border-light-outline-variant dark:border-dark-outline-variant grid grid-cols-2 lg:grid-cols-4 gap-6">
            {HERO_METRICS.map((metric) => (
              <div key={metric.label} className="flex flex-col gap-1">
                <span className="font-display text-3xl sm:text-4xl font-bold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {metric.value}
                </span>
                <span className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface">
                  {metric.label}
                </span>
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {metric.context}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: SKILLS & INTERESTS */}
        <section
          id="skills"
          className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="flex flex-col gap-2 max-w-xl">
                <span className="font-mono text-xs text-light-secondary dark:text-dark-secondary">
                  Capabilities &amp; Curiosities
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface text-balance">
                  Skills we are learning &amp; building with.
                </h2>
              </div>

              {/* Search + Count toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search
                    className="w-4 h-4 text-light-outline dark:text-dark-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={skillQuery}
                    onChange={(e) => setSkillQuery(e.target.value)}
                    placeholder="Filter tools (e.g. Three.js)"
                    aria-label="Search skills and tools"
                    className="w-full rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container pl-10 pr-8 py-2 font-body text-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none focus:border-violet-accent"
                  />
                  {skillQuery && (
                    <button
                      type="button"
                      onClick={() => setSkillQuery('')}
                      aria-label="Clear skill search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-light-outline dark:text-dark-outline hover:text-orange-accent cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <span className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                  {totalShownSkills} skills shown
                </span>
              </div>
            </div>

            {/* Category filter row */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter skills by category"
            >
              {SKILL_FILTERS.map((filter) => {
                const active = activeSkillCategory === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveSkillCategory(filter.id)}
                    className={`px-3.5 py-2 rounded-full font-mono text-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-orange-accent md:bg-light-primary md:dark:bg-violet-accent text-dark-background md:text-light-on-primary font-bold'
                        : `border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant ${
                            filter.id === 'creative'
                              ? 'hover:border-orange-accent'
                              : 'hover:border-violet-accent'
                          }`
                    }`}
                  >
                    <span className="hidden sm:inline">{filter.label}</span>
                    <span className="sm:hidden">{filter.mobileLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected skill detail note */}
            {expandedSkill && (
              <div
                role="region"
                aria-live="polite"
                className="rounded-xl border border-violet-accent/60 bg-light-surface-container-lowest dark:bg-dark-surface-container p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-title text-base font-bold text-light-on-surface dark:text-dark-on-surface">
                      {expandedSkill.detail.name}
                    </span>
                    <span className="font-mono text-xs text-orange-accent tabular-nums">
                      {expandedSkill.detail.level} · {expandedSkill.detail.progress}%
                    </span>
                  </div>
                  <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {expandedSkill.detail.note}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setExpandedSkill(null)}
                  aria-label="Close skill detail"
                  className="p-1.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-orange-accent cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Skill Category Cards Grid */}
            {filteredSkillGroups.length === 0 ? (
              <div className="rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-10 text-center flex flex-col items-center gap-3">
                <p className="font-body text-base text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No skills match &ldquo;{skillQuery}&rdquo; in this category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSkillQuery('');
                    setActiveSkillCategory('all');
                  }}
                  className="px-4 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-on-surface dark:text-dark-on-surface hover:border-orange-accent cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {filteredSkillGroups.map((group) => (
                  <article
                    key={group.id}
                    className="rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 flex flex-col gap-4"
                  >
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-title text-lg font-bold text-light-on-surface dark:text-dark-on-surface">
                          {group.title}
                        </h3>
                        <SkillIcon id={group.id} accent={group.accent} />
                      </div>
                      <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                        {group.summary}
                      </p>
                    </div>

                    <div className="flex flex-col divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
                      {group.items.map((item) => {
                        const isSelected =
                          expandedSkill?.groupId === group.id &&
                          expandedSkill?.detail.name === item.name;
                        return (
                          <button
                            key={item.name}
                            type="button"
                            onClick={() =>
                              setExpandedSkill(
                                isSelected ? null : { groupId: group.id, detail: item }
                              )
                            }
                            className="py-2.5 flex flex-col gap-1.5 text-left group cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2 w-full">
                              <span
                                className={`font-mono text-xs transition-colors ${
                                  isSelected
                                    ? 'text-orange-accent font-bold'
                                    : 'text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary'
                                }`}
                              >
                                {item.name}
                              </span>
                              <span className="font-mono text-[11px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {item.level} · {item.progress}%
                              </span>
                            </div>
                            <div className="h-1 w-full rounded-full bg-light-surface-container-highest dark:bg-dark-surface-container-high overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  group.accent === 'orange' ? 'bg-orange-accent' : 'bg-violet-accent'
                                }`}
                                style={{ width: `${item.progress}%` }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SECTION 3: PROJECT SHOWCASE */}
        <section id="projects" className="max-w-7xl mx-auto px-4 md:px-6 py-16 lg:py-20">
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-2 max-w-2xl">
              <span className="font-mono text-xs text-light-primary dark:text-dark-primary">
                Selected Mini-Projects
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface text-balance">
                Three interactive builds with live demos.
              </h2>
              <p className="font-body text-base sm:text-[17px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Open any project card to test live simulations, inspect engineering notes, and explore token pairings.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {PROJECTS.map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-violet-accent"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => openProjectById(project.id)}
                      aria-label={`Open live demo for ${project.title}`}
                      className="block w-full aspect-video overflow-hidden bg-dark-surface-container-lowest cursor-pointer group"
                    >
                      {project.id === 'flow' ? (
                        <div className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]">
                          <FlowArtwork />
                        </div>
                      ) : project.image && !failedImages[project.id] ? (
                        <img
                          src={project.image}
                          alt={project.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [project.id]: true }))
                          }
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-dark-surface-container via-violet-accent/25 to-orange-accent/20 flex items-center justify-center">
                          <span className="font-headline text-2xl text-dark-on-surface">
                            {project.title}
                          </span>
                        </div>
                      )}
                    </button>

                    <div className="p-6 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-headline text-2xl font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {project.title}
                        </h3>
                        <span className="font-mono text-xs text-orange-accent whitespace-nowrap">
                          {project.indexLabel}
                        </span>
                      </div>

                      <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {project.description}
                      </p>

                      <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1">
                        {project.tags.join(' · ')}
                      </p>
                    </div>
                  </div>

                  <footer className="px-6 py-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {project.footerLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => openProjectById(project.id)}
                      className="inline-flex items-center px-4 py-2 rounded-full bg-orange-accent md:bg-light-primary md:dark:bg-violet-accent text-dark-background md:text-light-on-primary font-label text-sm font-bold whitespace-nowrap shrink-0 hover:-translate-y-0.5 transition-transform duration-150 cursor-pointer"
                    >
                      Inspect Project
                    </button>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4: INTERACTIVE 3D DIAGRAMS & ANIMATED FLOWCHARTS */}
        <ArchitectureFlow3D onJumpToTarget={scrollToSelector} />

        {/* SECTION 5: CONTACT, MESSAGE FORM & SOCIAL */}
        <section
          id="contact"
          className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-6">
            <div className="rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left Column: Direct Email + Socials */}
              <div className="lg:col-span-6 flex flex-col gap-5">
                <span className="font-mono text-xs text-orange-accent">
                  Open for club collabs &amp; internships
                </span>
                <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface text-balance">
                  Let us build something memorable together.
                </h2>
                <p className="font-body text-base sm:text-[17px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                  Whether you are organizing a campus hackathon, recruiting for a student design-engineering club, or want to swap notes on Three.js and UI craft, our inbox is open.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <span className="font-mono text-sm px-4 py-2.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface select-all">
                    {CONTACT_EMAIL}
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-orange-accent text-dark-background font-label text-sm font-bold transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-accent whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {emailCopied ? (
                      <>
                        <Check className="w-4 h-4" strokeWidth={2.5} aria-hidden="true" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="pt-3 flex flex-col gap-3">
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Connect elsewhere
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {SOCIAL_LINKS.map((link) => (
                      <a
                        key={link.id}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${link.platform} profile (${link.handle})`}
                        className="flex items-center justify-between gap-2 p-3.5 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high hover:border-violet-accent transition-colors duration-150"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <SocialIcon id={link.id} accent={link.accent} />
                          <span className="font-label text-sm font-bold text-light-on-surface dark:text-dark-on-surface">
                            {link.platform}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {link.handle}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Quick Collaboration Note Form */}
              <form
                onSubmit={handleNoteSubmit}
                noValidate
                className="lg:col-span-6 rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high p-5 sm:p-6 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-headline text-xl font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Drop a quick note
                  </h3>
                  {savedNotesCount > 0 && (
                    <span className="font-mono text-xs tabular-nums text-light-primary dark:text-dark-primary">
                      {savedNotesCount} saved locally
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Name
                    </span>
                    <input
                      type="text"
                      value={noteName}
                      onChange={(e) => {
                        setNoteName(e.target.value);
                        setNoteSent(false);
                      }}
                      placeholder="Your name"
                      className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-violet-accent"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Email
                    </span>
                    <input
                      type="email"
                      value={noteEmail}
                      onChange={(e) => {
                        setNoteEmail(e.target.value);
                        setNoteSent(false);
                      }}
                      placeholder="you@example.com"
                      className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-violet-accent"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Topic
                  </span>
                  <select
                    value={noteTopic}
                    onChange={(e) => setNoteTopic(e.target.value)}
                    className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-violet-accent"
                  >
                    <option value="Campus Hackathon">Campus Hackathon</option>
                    <option value="Internship Opportunity">Internship Opportunity</option>
                    <option value="Three.js & UI Feedback">Three.js &amp; UI Feedback</option>
                    <option value="Club Collaboration">Club Collaboration</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Message
                  </span>
                  <textarea
                    rows={3}
                    value={noteMessage}
                    onChange={(e) => {
                      setNoteMessage(e.target.value);
                      setNoteSent(false);
                    }}
                    placeholder="Share a project idea, event date, or question..."
                    className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-3.5 py-2.5 font-body text-sm text-light-on-surface dark:text-dark-on-surface resize-none focus:outline-none focus:border-violet-accent"
                  />
                </label>

                {noteError && (
                  <p role="alert" className="font-mono text-xs text-orange-accent">
                    {noteError}
                  </p>
                )}

                {noteSent && (
                  <p
                    role="status"
                    className="font-mono text-xs text-light-primary dark:text-dark-primary flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Note saved locally in this browser. You can also launch your email app directly.</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-orange-accent transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open in email app</span>
                  </a>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary dark:bg-violet-accent text-light-on-primary font-label text-sm font-bold hover:-translate-y-0.5 transition-transform duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Save Note</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with Replay Intro, Guide, Shut Down & Back to Top */}
      <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-background dark:bg-dark-background py-8">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="w-6 h-6 shrink-0" accentMode="footer" />
            <span className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Handcrafted by Siddhi Kadam &amp; Srushti Gawandi · MITAOE Pune
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-xs hover:border-violet-accent transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Guide</span>
            </button>
            <button
              type="button"
              onClick={handleReplayIntro}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-xs hover:border-violet-accent transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Replay Intro</span>
            </button>
            <button
              type="button"
              onClick={handleShutdown}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-orange-accent/60 bg-light-surface-container-low dark:bg-dark-surface-container text-orange-accent font-mono text-xs hover:bg-orange-accent hover:text-dark-background transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Power className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Shut Down</span>
            </button>
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-mono text-xs hover:border-orange-accent transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Top</span>
            </a>
          </div>
        </div>
      </footer>

      <MobileBottomNav activeSection={activeSection} />

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      <QuickGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onStartTour={handleStartTour}
      />

      <VoiceAgent
        open={voiceOpen}
        onOpenChange={setVoiceOpen}
        tourActive={tourActive}
        tourStepIndex={tourStepIndex}
        onStartTour={handleStartTour}
        onNextTourStep={handleNextTourStep}
        onStopTour={() => setTourActive(false)}
        voiceEnabled={voiceEnabled}
        onToggleVoice={() => setVoiceEnabled((v) => !v)}
        onNavigate={scrollToSelector}
        onOpenProject={openProjectById}
        onSelectProfile={setActiveProfileId}
        onFilterSkills={(cat, query) => {
          setActiveSkillCategory(cat);
          if (typeof query === 'string') setSkillQuery(query);
        }}
        onSetTheme={setIsDark}
        onOpenGuide={() => setGuideOpen(true)}
        onShutdown={handleShutdown}
        externalMessage={voiceExternalMessage}
      />

      <ExperienceCurtain
        mode={curtainMode}
        onFinishIntro={handleFinishIntro}
        onWakeFromShutdown={() => {
          setCurtainMode('none');
          playChime('startup', voiceEnabled);
        }}
        sectionsVisitedCount={Object.keys(visitedSections).length}
        demosOpenedCount={demosOpenedCount}
        secondsSpent={secondsSpent}
      />
    </div>
  );
}
