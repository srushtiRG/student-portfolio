import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  HelpCircle,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { TOUR_STEPS } from '../data/diagrams';
import type { ProjectId, SkillCategory } from '../data/portfolio';
import { playChime } from '../utils/audioChime';

interface VoiceAgentProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tourActive: boolean;
  tourStepIndex: number;
  onStartTour: () => void;
  onNextTourStep: () => void;
  onStopTour: () => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onNavigate: (selector: string) => void;
  onOpenProject: (id: ProjectId) => void;
  onSelectProfile: (id: 'team' | 'siddhi' | 'srushti') => void;
  onFilterSkills: (cat: SkillCategory, query?: string) => void;
  onSetTheme: (dark: boolean) => void;
  onOpenGuide: () => void;
  onShutdown: () => void;
  externalMessage?: string | null;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function VoiceAgent({
  open,
  onOpenChange,
  tourActive,
  tourStepIndex,
  onStartTour,
  onNextTourStep,
  onStopTour,
  voiceEnabled,
  onToggleVoice,
  onNavigate,
  onOpenProject,
  onSelectProfile,
  onFilterSkills,
  onSetTheme,
  onOpenGuide,
  onShutdown,
  externalMessage,
}: VoiceAgentProps) {
  const [commandInput, setCommandInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [reply, setReply] = useState(
    'Tap the mic or pick a destination below. I can guide you to any section, demo, or flowchart.'
  );
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const speak = (text: string) => {
    setReply(text);
    if (!voiceEnabled) return;
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 1.02;
        utter.pitch = 1.0;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Ignore synthesis failure gracefully
    }
  };

  // Speak tour narration whenever externalMessage updates
  useEffect(() => {
    if (externalMessage) {
      speak(externalMessage);
    }
  }, [externalMessage]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const routeCommand = (raw: string) => {
    const text = raw.trim().toLowerCase();
    if (!text) return;

    playChime('navigate', voiceEnabled);

    if (
      text.includes('shut down') ||
      text.includes('shutdown') ||
      text.includes('sleep') ||
      text.includes('goodbye') ||
      text.includes('bye') ||
      text.includes('exit') ||
      text.includes('close site')
    ) {
      speak('Shutting down gently. Thank you for exploring Siddhi and Srushti’s portfolio.');
      window.setTimeout(() => onShutdown(), 350);
      return;
    }

    if (text.includes('tour') || text.includes('walkthrough')) {
      onStartTour();
      return;
    }

    if (text.includes('guide') || text.includes('help') || text.includes('how to')) {
      onOpenGuide();
      speak('Opening the quick visitor guide with simple instructions for every feature.');
      return;
    }

    if (text.includes('orbit')) {
      onNavigate('#projects');
      onOpenProject('orbit');
      speak('Opening the Orbit simulator. Adjust speed, orbital tilt, and glowing motion trails.');
      return;
    }

    if (text.includes('pixellab') || text.includes('pixel') || text.includes('color') || text.includes('palette')) {
      onNavigate('#projects');
      onOpenProject('pixellab');
      speak('Opening PixelLab. Lock swatches, switch harmony modes, or copy CSS variables.');
      return;
    }

    if (text.includes('flowchart') || text.includes('diagram') || text.includes('architecture') || text.includes('pipeline')) {
      onNavigate('#architecture');
      speak('Taking you to the 3D Flowcharts and Diagrams. Click any glowing node to trace inputs and outputs.');
      return;
    }

    if (text.includes('flow') && !text.includes('chart')) {
      onNavigate('#projects');
      onOpenProject('flow');
      speak('Opening Flow, our sprint task manager with priorities and a 25-minute focus timer.');
      return;
    }

    if (text.includes('project') || text.includes('demo') || text.includes('build')) {
      onNavigate('#projects');
      speak('Here are the three interactive builds: Orbit, Flow, and PixelLab.');
      return;
    }

    if (text.includes('desk') || text.includes('3d') || text.includes('workspace') || text.includes('lamp') || text.includes('laptop')) {
      onNavigate('#workspace-3d');
      speak('Focusing on the 3D developer desk. Drag to orbit or press keys 1 through 5 to inspect items.');
      return;
    }

    if (text.includes('siddhi')) {
      onSelectProfile('siddhi');
      onNavigate('#about');
      speak('Showing Siddhi Kadam’s profile focusing on UI architecture and design systems.');
      return;
    }

    if (text.includes('srushti')) {
      onSelectProfile('srushti');
      onNavigate('#about');
      speak('Showing Srushti Gawandi’s profile focusing on Three.js, Canvas physics, and GLSL shaders.');
      return;
    }

    if (text.includes('light mode') || text.includes('light theme')) {
      onSetTheme(false);
      speak('Switched to light lavender mode.');
      return;
    }

    if (text.includes('dark mode') || text.includes('dark theme')) {
      onSetTheme(true);
      speak('Switched to obsidian dark mode.');
      return;
    }

    if (text.includes('python') || text.includes('typescript') || text.includes('rust') || text.includes('c++')) {
      const kw = text.includes('python')
        ? 'Python'
        : text.includes('typescript')
        ? 'TypeScript'
        : text.includes('rust')
        ? 'Rust'
        : 'C++';
      onFilterSkills('languages', kw);
      onNavigate('#skills');
      speak(`Filtering skills for ${kw}. Tap the row to inspect proficiency details.`);
      return;
    }

    if (text.includes('skill') || text.includes('stack') || text.includes('tool')) {
      onFilterSkills('all', '');
      onNavigate('#skills');
      speak('Showing the skills grid. Filter by category or search any tool directly.');
      return;
    }

    if (text.includes('contact') || text.includes('email') || text.includes('hire') || text.includes('note') || text.includes('message')) {
      onNavigate('#contact');
      speak('Scrolling to Contact. Copy the team email or drop a quick collaboration note.');
      return;
    }

    if (text.includes('home') || text.includes('about') || text.includes('top') || text.includes('start')) {
      onSelectProfile('team');
      onNavigate('#top');
      speak('Taking you back to the top welcome section.');
      return;
    }

    speak(
      `I heard "${raw}". Try saying "3D Desk", "Skills", "Open Orbit", "Flowcharts", "Contact", or "Shut Down".`
    );
  };

  const toggleListening = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      speak('Voice mic is unavailable in this browser. Type a destination below or tap a quick button.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript ?? '';
        setIsListening(false);
        if (transcript) {
          routeCommand(transcript);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        speak('Could not hear a command clearly. Try again or tap one of the destination buttons.');
      };
      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      setReply('Listening… say "Go to Projects", "3D Flowcharts", "Open Orbit", or "Contact".');
      recognition.start();
    } catch {
      setIsListening(false);
      speak('Microphone permission was unavailable. Use the quick buttons or type below.');
    }
  };

  const quickCommands = [
    { label: '3D Desk', cmd: '3d desk' },
    { label: 'Skills', cmd: 'skills' },
    { label: '3D Flowcharts', cmd: 'flowchart' },
    { label: 'Open Orbit', cmd: 'open orbit' },
    { label: 'Contact', cmd: 'contact' },
    { label: 'Shut Down', cmd: 'shut down' },
  ];

  const currentTourStep = tourActive ? TOUR_STEPS[tourStepIndex] : null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 flex flex-col items-end gap-2.5">
      {open && (
        <div
          role="region"
          aria-label="Voice navigation guide"
          className="w-[310px] sm:w-[344px] rounded-2xl border border-violet-accent bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-2 bg-light-surface-container-low dark:bg-dark-surface-container-high">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-orange-accent" aria-hidden="true" />
              <span className="font-title text-sm font-bold">Voice Layout Guide</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onOpenGuide}
                aria-label="Open layout instructions"
                title="Quick guide"
                className="p-1.5 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-orange-accent cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onToggleVoice}
                aria-label={voiceEnabled ? 'Mute voice audio' : 'Unmute voice audio'}
                title={voiceEnabled ? 'Mute voice' : 'Unmute voice'}
                className="p-1.5 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-violet-accent cursor-pointer"
              >
                {voiceEnabled ? (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-orange-accent" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Minimize voice guide"
                className="p-1.5 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="p-4 flex flex-col gap-3">
            {/* Active Guided Tour Banner */}
            {currentTourStep && (
              <div className="rounded-lg border border-orange-accent/60 bg-orange-accent/10 p-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono text-[10px] text-orange-accent tabular-nums block">
                    Tour step {tourStepIndex + 1} / {TOUR_STEPS.length}
                  </span>
                  <span className="font-title text-xs font-bold truncate block">
                    {currentTourStep.title}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={onNextTourStep}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-accent text-dark-background font-mono text-[11px] font-bold cursor-pointer"
                  >
                    <span>{tourStepIndex + 1 < TOUR_STEPS.length ? 'Next' : 'Done'}</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={onStopTour}
                    className="px-2 py-1 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface cursor-pointer"
                  >
                    Stop
                  </button>
                </div>
              </div>
            )}

            {/* Agent Response Line */}
            <p
              aria-live="polite"
              className="font-body text-xs sm:text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-low dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant/60 rounded-lg p-3"
            >
              {reply}
            </p>

            {/* Primary Mic & Guided Tour Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleListening}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-full font-label text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  isListening
                    ? 'bg-orange-accent text-dark-background'
                    : 'bg-light-primary dark:bg-violet-accent text-light-on-primary'
                }`}
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4" aria-hidden="true" />
                    <span>Listening… Tap Stop</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    <span>Speak Destination</span>
                  </>
                )}
              </button>

              {!tourActive && (
                <button
                  type="button"
                  onClick={onStartTour}
                  className="px-3.5 py-2.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs hover:border-orange-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Start Tour
                </button>
              )}
            </div>

            {/* Typed Command Fallback */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!commandInput.trim()) return;
                routeCommand(commandInput);
                setCommandInput('');
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder="Type e.g. Open Orbit, Flowcharts..."
                aria-label="Type a navigation command"
                className="flex-1 min-w-0 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-lowest px-3.5 py-1.5 font-body text-xs text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-violet-accent"
              />
              <button
                type="submit"
                aria-label="Run navigation command"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-orange-accent text-dark-background shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </form>

            {/* Quick Destination Buttons */}
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {quickCommands.map((q) => (
                <button
                  key={q.cmd}
                  type="button"
                  onClick={() => routeCommand(q.cmd)}
                  className="px-2.5 py-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high font-mono text-[11px] hover:border-orange-accent transition-colors whitespace-nowrap cursor-pointer"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        aria-label={open ? 'Hide Voice Layout Guide' : 'Open Voice Layout Guide'}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border font-label text-sm font-bold shadow-lg transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap ${
          open
            ? 'border-orange-accent bg-dark-surface-container text-dark-on-surface'
            : 'border-violet-accent bg-light-primary dark:bg-violet-accent text-light-on-primary'
        }`}
      >
        <Mic className="w-4 h-4" aria-hidden="true" />
        <span>Voice Guide</span>
      </button>
    </div>
  );
}
