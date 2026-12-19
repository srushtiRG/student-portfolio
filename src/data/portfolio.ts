export type SkillCategory = 'all' | 'languages' | 'web' | 'design' | 'ai' | 'creative';

export type WorkspaceObjectId = 'laptop' | 'monitor' | 'keyboard' | 'lamp' | 'headphones';

export type LightingMode = 'studio' | 'warm' | 'violet';

export type ProjectId = 'orbit' | 'flow' | 'pixellab';

export type FlowPriority = 'high' | 'normal' | 'low';

export type FlowStream = 'Academic' | 'Club' | 'Build';

export interface CameraPreset {
  theta: number;
  phi: number;
  radius: number;
  tx: number;
  ty: number;
  tz: number;
}

export interface WorkspaceObjectMeta {
  id: WorkspaceObjectId;
  label: string;
  mobileLabel: string;
  tag: string;
  title: string;
  desc: string;
  accent: 'violet' | 'orange';
  relatedProject: ProjectId;
  relatedProjectLabel: string;
  cam: CameraPreset;
}

export interface SkillDetail {
  name: string;
  level: 'Proficient' | 'Building' | 'Exploring';
  progress: number;
  note: string;
}

export interface SkillGroup {
  id: string;
  category: Exclude<SkillCategory, 'all'>;
  title: string;
  accent: 'violet' | 'orange';
  summary: string;
  items: SkillDetail[];
}

export interface ProjectItem {
  id: ProjectId;
  indexLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  modalDesc: string;
  notes: string;
  architecture: string[];
  tags: string[];
  footerLabel: string;
  image?: string;
  imageAlt: string;
  repoHint: string;
}

export interface FlowTask {
  id: string;
  text: string;
  done: boolean;
  priority: FlowPriority;
  stream: FlowStream;
}

export interface CollaboratorProfile {
  id: 'team' | 'siddhi' | 'srushti';
  tabLabel: string;
  heading: string;
  handle: string;
  bio: string;
  focus: string[];
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  handle: string;
  href: string;
  accent: 'violet' | 'orange';
}

export interface QuickMetric {
  value: string;
  label: string;
  context: string;
}

export const STUDENT_AVATAR_URL = '/src/assets/images/avatar_student_1797667343961.jpg';
export const PROJECT_ORBIT_URL = '/src/assets/images/project_orbit_1797667344304.jpg';
export const PROJECT_PIXELLAB_URL = '/src/assets/images/project_pixellab_1797667344735.jpg';

export const CONTACT_EMAIL = 'hello@mitaoe-builders.dev';

export const DEFAULT_CAMERA: CameraPreset = {
  theta: 0.68,
  phi: 1.02,
  radius: 7.4,
  tx: 0,
  ty: 0.55,
  tz: 0,
};

export const COLLABORATOR_PROFILES: CollaboratorProfile[] = [
  {
    id: 'team',
    tabLabel: 'Team',
    heading: 'Siddhi Kadam & Srushti Gawandi',
    handle: '@mitaoe.pune',
    bio: 'We are engineering students at MIT Academy of Engineering (MITAOE), Pune exploring interactive WebGL, thoughtful UI systems, and playful developer tools for campus clubs and hackathons.',
    focus: ['WebGL & 3D', 'Design Systems', 'Campus Tools'],
  },
  {
    id: 'siddhi',
    tabLabel: 'Siddhi',
    heading: 'Siddhi Kadam',
    handle: '@siddhiui',
    bio: 'Leads UI architecture, typography scales, contrast-safe color tooling, and React state design—turning rough hackathon sketches into crisp, responsive web interfaces.',
    focus: ['UI/UX Systems', 'React & TypeScript', 'WCAG Contrast'],
  },
  {
    id: 'srushti',
    tabLabel: 'Srushti',
    heading: 'Srushti Gawandi',
    handle: '@srushti3d',
    bio: 'Focuses on Three.js scenes, procedural Canvas 2D physics, lighting direction, and shader experiments that bring tactile spatial interaction directly to the browser.',
    focus: ['Three.js / WebGL', 'Canvas Physics', 'GLSL Shaders'],
  },
];

export const HERO_METRICS: QuickMetric[] = [
  { value: '03', label: 'Interactive Demos', context: 'Orbit, Flow & PixelLab' },
  { value: '06', label: 'Core Skill Areas', context: '21 tools & topics tracked' },
  { value: '05', label: '3D Desk Objects', context: 'Click or press keys 1–5' },
  { value: '2026', label: 'MITAOE Pune', context: 'B.Tech CS & Design cohort' },
];

export const WORKSPACE_OBJECTS: WorkspaceObjectMeta[] = [
  {
    id: 'laptop',
    label: 'Laptop',
    mobileLabel: 'Laptop',
    tag: 'WEBGL & CREATIVE CODING',
    title: 'Laptop — Orbit & PixelLab',
    desc: 'Where we prototype Three.js scenes, GLSL shaders, and interactive UI demos.',
    accent: 'violet',
    relatedProject: 'orbit',
    relatedProjectLabel: 'Open Orbit Demo',
    cam: { theta: 0.32, phi: 1.08, radius: 4.5, tx: -1.1, ty: 0.45, tz: 0.2 },
  },
  {
    id: 'monitor',
    label: 'Code Monitor',
    mobileLabel: 'Monitor',
    tag: 'SYSTEMS & TYPE-SAFE CODE',
    title: 'Code Monitor — TypeScript & Python',
    desc: 'Wide workspace for building React dashboards, PyTorch notebooks, and APIs.',
    accent: 'violet',
    relatedProject: 'flow',
    relatedProjectLabel: 'Open Flow Demo',
    cam: { theta: 0.08, phi: 1.15, radius: 4.4, tx: 0.2, ty: 0.85, tz: -0.4 },
  },
  {
    id: 'keyboard',
    label: 'Keyboard',
    mobileLabel: 'Keyboard',
    tag: 'TACTILE WORKFLOW',
    title: 'Custom Mechanical Keyboard',
    desc: '65% custom-lubed board with violet & orange accent caps for fast vim-style navigation.',
    accent: 'violet',
    relatedProject: 'flow',
    relatedProjectLabel: 'Try Flow Shortcuts',
    cam: { theta: 0.45, phi: 0.82, radius: 3.8, tx: 0.15, ty: 0.18, tz: 0.4 },
  },
  {
    id: 'lamp',
    label: 'Desk Lamp',
    mobileLabel: 'Lamp',
    tag: 'VISUAL DIRECTION',
    title: 'Warm Desk Lamp',
    desc: 'Balances obsidian dark-mode focus with warm ambient contrast during late-night builds.',
    accent: 'orange',
    relatedProject: 'pixellab',
    relatedProjectLabel: 'Open PixelLab',
    cam: { theta: 0.92, phi: 1.05, radius: 4.6, tx: 1.4, ty: 0.75, tz: -0.3 },
  },
  {
    id: 'headphones',
    label: 'Headphones',
    mobileLabel: 'Audio',
    tag: 'AUDIO & DEEP FOCUS',
    title: 'Studio Headphones',
    desc: 'Synthwave playlists and Web Audio API experiments for interactive feedback.',
    accent: 'orange',
    relatedProject: 'pixellab',
    relatedProjectLabel: 'Explore Color Lab',
    cam: { theta: 1.05, phi: 1.05, radius: 4.2, tx: 1.45, ty: 0.5, tz: 0.35 },
  },
];

export const SKILL_FILTERS: { id: SkillCategory; label: string; mobileLabel: string }[] = [
  { id: 'all', label: 'All', mobileLabel: 'All' },
  { id: 'languages', label: 'Languages', mobileLabel: 'Languages' },
  { id: 'web', label: 'Web Dev', mobileLabel: 'Web' },
  { id: 'design', label: 'UI/UX Design', mobileLabel: 'UI/UX' },
  { id: 'ai', label: 'AI & Data', mobileLabel: 'AI & Data' },
  { id: 'creative', label: 'Creative', mobileLabel: 'Creative' },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'programming',
    category: 'languages',
    title: 'Programming Languages',
    accent: 'violet',
    summary: 'Strongly-typed application code, algorithm practice, and systems fundamentals.',
    items: [
      { name: 'TypeScript', level: 'Proficient', progress: 88, note: 'Powers Flow, Orbit, and this portfolio architecture.' },
      { name: 'Python', level: 'Proficient', progress: 84, note: 'Used for coursework labs, data wrangling, and ML prototypes.' },
      { name: 'C++', level: 'Building', progress: 72, note: 'DSA problem solving and competitive coding sprints.' },
      { name: 'Rust (Basics)', level: 'Exploring', progress: 42, note: 'Learning ownership and WebAssembly fundamentals.' },
    ],
  },
  {
    id: 'web-dev',
    category: 'web',
    title: 'Web Development',
    accent: 'orange',
    summary: 'Fast, responsive frontends with tactile 3D canvases and clean state flows.',
    items: [
      { name: 'React & Next.js', level: 'Proficient', progress: 90, note: 'Component architecture, custom hooks, and state machines.' },
      { name: 'Three.js / WebGL', level: 'Building', progress: 78, note: 'Drives the interactive 3D developer desk with PBR lighting.' },
      { name: 'Tailwind CSS', level: 'Proficient', progress: 92, note: 'Semantic dual-theme token systems and responsive grids.' },
      { name: 'Node.js', level: 'Building', progress: 68, note: 'Lightweight API routes and build tooling scripts.' },
    ],
  },
  {
    id: 'ui-ux',
    category: 'design',
    title: 'UI/UX Design',
    accent: 'violet',
    summary: 'Accessible contrast systems, modular tokens, and deliberate visual hierarchy.',
    items: [
      { name: 'Figma', level: 'Proficient', progress: 88, note: 'Interactive wireframes, auto-layout grids, and handoff specs.' },
      { name: 'Design Systems', level: 'Building', progress: 82, note: 'Tokenized spacing, typography scales, and dark/light pairings.' },
      { name: 'Prototyping', level: 'Proficient', progress: 85, note: 'Rapid usability testing for campus hackathon pitches.' },
      { name: 'Micro-motion', level: 'Building', progress: 74, note: 'Compositor-friendly hover, focus, and state feedback.' },
    ],
  },
  {
    id: 'ai',
    category: 'ai',
    title: 'Artificial Intelligence',
    accent: 'orange',
    summary: 'Hands-on computer vision experiments and practical ML workflows.',
    items: [
      { name: 'PyTorch', level: 'Building', progress: 66, note: 'Training small CNN classifiers for lab projects.' },
      { name: 'Computer Vision', level: 'Exploring', progress: 58, note: 'Image preprocessing and real-time landmark experiments.' },
      { name: 'LLM Tooling', level: 'Building', progress: 72, note: 'Prompt engineering and structured output evaluation.' },
    ],
  },
  {
    id: 'data-science',
    category: 'ai',
    title: 'Data Science',
    accent: 'violet',
    summary: 'Turning raw campus and research datasets into clear visual stories.',
    items: [
      { name: 'Pandas & NumPy', level: 'Proficient', progress: 80, note: 'Cleaning and summarizing tabular experiment logs.' },
      { name: 'D3.js Charts', level: 'Exploring', progress: 54, note: 'Custom SVG scales and interactive axis transitions.' },
      { name: 'SQL', level: 'Building', progress: 70, note: 'Relational queries, joins, and schema design.' },
    ],
  },
  {
    id: 'creative',
    category: 'creative',
    title: 'Creative Interests',
    accent: 'orange',
    summary: 'Late-night playgrounds blending math, astronomy, sound, and hardware.',
    items: [
      { name: 'GLSL Shaders', level: 'Exploring', progress: 56, note: 'Procedural gradients, noise fields, and rim glow studies.' },
      { name: 'Astronomy Club', level: 'Proficient', progress: 86, note: 'Inspired the Orbit simulator for campus stargazing nights.' },
      { name: 'Custom Keyboards', level: 'Building', progress: 76, note: '65% tactile builds with violet and orange keycap accents.' },
      { name: 'Web Audio', level: 'Exploring', progress: 48, note: 'Synthesizing subtle UI chimes and oscillator loops.' },
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'orbit',
    indexLabel: '01 · SIMULATOR',
    eyebrow: '01 · SPACE EXPLORATION SIMULATOR',
    title: 'Orbit',
    description:
      'Interactive space exploration simulator visualizing Keplerian orbits, planetary velocities, and gravitational slingshots.',
    modalDesc: 'Interactive orbital mechanics sandbox for campus astronomy club workshops.',
    notes:
      'Built to help first-year students visualize how orbital velocity, eccentricity, and radius relate without heavy math walls.',
    architecture: [
      'Fixed-step Canvas 2D renderer with DPR scaling and pooled starfield coordinates.',
      'Elliptical Keplerian path solver supporting live eccentricity and speed warping.',
      'Optional fading trajectory trails using alpha-blended ring history buffers.',
    ],
    tags: ['Canvas 2D', 'Physics', 'TypeScript'],
    footerLabel: 'Live Orbit Controls',
    image: PROJECT_ORBIT_URL,
    imageAlt: 'Orbit interactive space exploration simulator artwork showing glowing orange sun and violet orbital ellipses',
    repoHint: 'src/components/ProjectModal.tsx',
  },
  {
    id: 'flow',
    indexLabel: '02 · PRODUCTIVITY',
    eyebrow: '02 · INTELLIGENT PRODUCTIVITY',
    title: 'Flow',
    description:
      'Intelligent student productivity dashboard that balances assignment deadlines, club sprints, and focus blocks.',
    modalDesc: 'Lightweight task planner balancing coursework, labs, and club sprints.',
    notes:
      'Designed around quick keyboard entry, priority tags, a built-in focus timer, and immediate progress feedback saved locally.',
    architecture: [
      'Client-side state persisted to localStorage with safe JSON parsing fallbacks.',
      'Multi-facet filtering by completion state plus Academic, Club, and Build streams.',
      'Integrated Pomodoro-style 25-minute countdown timer synchronized with sprint tasks.',
    ],
    tags: ['React', 'Tailwind', 'State Machine'],
    footerLabel: 'Interactive Task Demo',
    imageAlt: 'Flow student productivity dashboard showing structured focus blocks and progress timelines',
    repoHint: 'src/components/ProjectModal.tsx',
  },
  {
    id: 'pixellab',
    indexLabel: '03 · DESIGN TOOL',
    eyebrow: '03 · CREATIVE DESIGN PLAYGROUND',
    title: 'PixelLab',
    description:
      'Creative design playground for generating contrast-safe obsidian color harmonies and testing UI token pairings.',
    modalDesc: 'Color harmony generator tuned for high-contrast dark and light UI surfaces.',
    notes:
      'Helps student builders pick saturated violet and orange accents while verifying WCAG contrast ratios and exporting clean CSS tokens.',
    architecture: [
      'HSL harmony engine supporting Obsidian, Complementary, Analogous, and Triadic modes.',
      'Live swatch locking so favorite colors stay anchored while generating new accents.',
      'Real-time WCAG 2.1 relative luminance and contrast ratio calculator with CSS export.',
    ],
    tags: ['Color Math', 'SVG', 'WCAG AA'],
    footerLabel: 'Palette Generator',
    image: PROJECT_PIXELLAB_URL,
    imageAlt: 'PixelLab creative design playground artwork with layered violet, lavender, and orange glass prisms',
    repoHint: 'src/components/ProjectModal.tsx',
  },
];

export const INITIAL_FLOW_TASKS: FlowTask[] = [
  { id: 't1', text: 'Finish WebGL shader lab', done: true, priority: 'high', stream: 'Academic' },
  { id: 't2', text: 'Prepare astronomy club slides', done: false, priority: 'normal', stream: 'Club' },
  { id: 't3', text: 'Refactor Flow state machine', done: false, priority: 'low', stream: 'Build' },
];

export const PIXELLAB_PALETTES: string[][] = [
  ['#0E0E14', '#7C3AED', '#F97316', '#E4E1EB'],
  ['#13131A', '#9333EA', '#FB923C', '#F2EFFA'],
  ['#1B1B22', '#630ED4', '#EA580C', '#EDE0FF'],
  ['#0F172A', '#8B5CF6', '#F59E0B', '#F8FAFC'],
  ['#14111D', '#A855F7', '#FB7185', '#F4F1FA'],
];

export const SOCIAL_LINKS: SocialLinkItem[] = [
  { id: 'github', platform: 'GitHub', handle: '@siddhi-srushti', href: 'https://github.com', accent: 'violet' },
  { id: 'linkedin', platform: 'LinkedIn', handle: '/in/mitaoe', href: 'https://linkedin.com', accent: 'orange' },
  { id: 'dribbble', platform: 'Dribbble', handle: '/siddhiui', href: 'https://dribbble.com', accent: 'violet' },
  { id: 'codepen', platform: 'CodePen', handle: '@srushti3d', href: 'https://codepen.io', accent: 'orange' },
];
