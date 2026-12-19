export type DiagramId = 'system' | 'orbit' | 'design';

export interface FlowNodeSpec {
  id: string;
  step: string;
  label: string;
  shortLabel: string;
  role: string;
  description: string;
  input: string;
  output: string;
  color: 'violet' | 'orange' | 'lavender' | 'peach';
  position: [number, number, number];
  shape: 'box' | 'cylinder' | 'octahedron' | 'torus';
  jumpTarget: string;
  jumpLabel: string;
}

export interface FlowEdgeSpec {
  from: string;
  to: string;
  label: string;
  color: 'violet' | 'orange';
}

export interface DiagramSpec {
  id: DiagramId;
  title: string;
  subtitle: string;
  summary: string;
  nodes: FlowNodeSpec[];
  edges: FlowEdgeSpec[];
}

export const ARCHITECTURE_DIAGRAMS: DiagramSpec[] = [
  {
    id: 'system',
    title: 'Portfolio System Flow',
    subtitle: 'End-to-end architecture from welcome boot to interactive demos & voice routing',
    summary:
      'Every section communicates smoothly through React state and local storage—keeping navigation instant, offline-ready, and visually synchronized with the 3D stages.',
    nodes: [
      {
        id: 'boot',
        step: '01',
        label: 'Welcome Boot',
        shortLabel: 'Boot',
        role: 'Session Intro & Theme',
        description:
          'Checks saved Light/Dark preference and presents a smooth skippable welcome sequence with optional chime before unveiling the workspace.',
        input: 'localStorage theme + session flag',
        output: 'Active color theme & mounted shell',
        color: 'orange',
        position: [-4.4, 0.3, 0.8],
        shape: 'cylinder',
        jumpTarget: '#about',
        jumpLabel: 'Go to Hero',
      },
      {
        id: 'shell',
        step: '02',
        label: 'Nav & Voice Hub',
        shortLabel: 'Voice Hub',
        role: 'Guidance & Layout Router',
        description:
          'Coordinates header scroll tracking, mobile bottom dock highlights, spoken layout guidance, and microphone command routing.',
        input: 'Scroll position & voice commands',
        output: 'Smooth section jumps & modal actions',
        color: 'violet',
        position: [-2.2, 0.85, -0.7],
        shape: 'octahedron',
        jumpTarget: '#top',
        jumpLabel: 'Back to Top',
      },
      {
        id: 'desk',
        step: '03',
        label: '3D Desk Stage',
        shortLabel: '3D Desk',
        role: 'Three.js PBR Workspace',
        description:
          'Renders the interactive miniature desk with RoomEnvironment reflections, dynamic lighting modes, raycast picking, and damped camera presets.',
        input: 'Pointer orbit, keys 1–5, light mode',
        output: 'Inspector panel & project links',
        color: 'lavender',
        position: [0, 0.4, 1.15],
        shape: 'box',
        jumpTarget: '#workspace-3d',
        jumpLabel: 'Jump to 3D Desk',
      },
      {
        id: 'skills',
        step: '04',
        label: 'Skills Engine',
        shortLabel: 'Skills',
        role: 'Live Search & Filters',
        description:
          'Filters 21 engineering and creative tools across six domains with instant search matching, proficiency bars, and contextual detail notes.',
        input: 'Category tab & search query',
        output: 'Filtered cards & tool breakdown',
        color: 'peach',
        position: [0.3, 0.85, -1.25],
        shape: 'box',
        jumpTarget: '#skills',
        jumpLabel: 'Open Skills Grid',
      },
      {
        id: 'demos',
        step: '05',
        label: 'Demo Sandboxes',
        shortLabel: 'Demos',
        role: 'Orbit · Flow · PixelLab',
        description:
          'Hosts three live in-browser applications inside accessible modal dialogs with both interactive simulation and architecture documentation tabs.',
        input: 'Sliders, sprint tasks, color locks',
        output: 'Live canvas frames & CSS exports',
        color: 'violet',
        position: [2.45, 0.55, 0.6],
        shape: 'torus',
        jumpTarget: '#projects',
        jumpLabel: 'View Projects',
      },
      {
        id: 'contact',
        step: '06',
        label: 'Local Vault',
        shortLabel: 'Contact',
        role: 'Persistence & Farewell',
        description:
          'Stores Flow tasks, saved collaboration notes, and theme preferences locally in the browser, with a graceful shutdown farewell screen.',
        input: 'Collab note form & copy actions',
        output: 'Saved browser entries & mailto draft',
        color: 'orange',
        position: [4.5, 0.3, -0.55],
        shape: 'cylinder',
        jumpTarget: '#contact',
        jumpLabel: 'Go to Contact',
      },
    ],
    edges: [
      { from: 'boot', to: 'shell', label: 'Theme ready', color: 'orange' },
      { from: 'boot', to: 'desk', label: 'Mount WebGL', color: 'violet' },
      { from: 'shell', to: 'skills', label: 'Scroll / voice', color: 'violet' },
      { from: 'shell', to: 'desk', label: 'Keys 1–5', color: 'orange' },
      { from: 'desk', to: 'demos', label: 'Inspect link', color: 'violet' },
      { from: 'skills', to: 'demos', label: 'Stack context', color: 'orange' },
      { from: 'demos', to: 'contact', label: 'Save & share', color: 'violet' },
    ],
  },
  {
    id: 'orbit',
    title: 'Orbit Physics Pipeline',
    subtitle: 'How user sliders drive elliptical Keplerian motion and glowing planet trails',
    summary:
      'Orbit keeps simulation math clean and decoupled from React re-renders by reading slider values through refs inside a smooth requestAnimationFrame loop.',
    nodes: [
      {
        id: 'o-input',
        step: '01',
        label: 'User Controls',
        shortLabel: 'Controls',
        role: 'Speed · Tilt · Trails',
        description: 'Captures speed multiplier (0.2x–3.0x), orbital eccentricity tilt, and motion trail toggle from React state into mutable refs.',
        input: 'Slider & preset button events',
        output: 'Ref values read every frame',
        color: 'orange',
        position: [-4.2, 0.35, 0],
        shape: 'cylinder',
        jumpTarget: '#projects',
        jumpLabel: 'Launch Orbit',
      },
      {
        id: 'o-solver',
        step: '02',
        label: 'Angle Integrator',
        shortLabel: 'Integrator',
        role: 'Orbital Phase Step',
        description: 'Advances the global simulation angle each frame proportional to speed while pausing cleanly without losing planet positions.',
        input: 'speedRef & runningRef flags',
        output: 'Updated simulation angle & day count',
        color: 'violet',
        position: [-2.0, 0.9, -0.8],
        shape: 'octahedron',
        jumpTarget: '#projects',
        jumpLabel: 'Inspect Orbit',
      },
      {
        id: 'o-ellipse',
        step: '03',
        label: 'Ellipse Solver',
        shortLabel: 'Solver',
        role: 'Keplerian Coordinates',
        description: 'Computes x/y positions along three concentric elliptical orbits using eccentricity-scaled vertical radii plus a companion moon path.',
        input: 'Phase angle & tilt eccentricity',
        output: 'Exact planet & moon coordinates',
        color: 'lavender',
        position: [0.2, 0.4, 0.95],
        shape: 'box',
        jumpTarget: '#projects',
        jumpLabel: 'Test Tilt',
      },
      {
        id: 'o-buffer',
        step: '04',
        label: 'Trail Buffer',
        shortLabel: 'Trails',
        role: 'History Ring Queue',
        description: 'Maintains a bounded 28-point rolling history for each planet to draw smooth alpha-fading orbital wakes.',
        input: 'Current frame x/y coordinates',
        output: 'Fading arc segments',
        color: 'peach',
        position: [2.3, 0.85, -0.7],
        shape: 'torus',
        jumpTarget: '#projects',
        jumpLabel: 'Toggle Trails',
      },
      {
        id: 'o-render',
        step: '05',
        label: 'Canvas 2D Frame',
        shortLabel: 'Renderer',
        role: 'Starfield & Glow Draw',
        description: 'Composites the deterministic starfield, radial solar glow, elliptical orbit rings, trails, and colored planets onto the canvas.',
        input: 'Planet coords & trail arcs',
        output: '60fps visual orbit canvas',
        color: 'orange',
        position: [4.3, 0.35, 0.15],
        shape: 'cylinder',
        jumpTarget: '#projects',
        jumpLabel: 'Open Simulator',
      },
    ],
    edges: [
      { from: 'o-input', to: 'o-solver', label: 'Speed ref', color: 'orange' },
      { from: 'o-input', to: 'o-ellipse', label: 'Tilt ref', color: 'violet' },
      { from: 'o-solver', to: 'o-ellipse', label: 'Phase angle', color: 'violet' },
      { from: 'o-ellipse', to: 'o-buffer', label: 'x/y coords', color: 'orange' },
      { from: 'o-buffer', to: 'o-render', label: 'Arc history', color: 'violet' },
      { from: 'o-ellipse', to: 'o-render', label: 'Live bodies', color: 'orange' },
    ],
  },
  {
    id: 'design',
    title: 'Design & Build Pipeline',
    subtitle: 'From Stitch visual tokens to a responsive, dual-theme production web app',
    summary:
      'Every typography pairing, surface delta, and accent color flows deterministically from one central theme stylesheet across desktop and mobile views.',
    nodes: [
      {
        id: 'd-stitch',
        step: '01',
        label: 'Design Tokens',
        shortLabel: 'Tokens',
        role: 'Colors · Type · Radii',
        description: 'Defines Gelasio display serif, Lato body sans, Spline Sans Mono, obsidian dark surfaces, lavender light surfaces, and violet/orange accents.',
        input: 'Stitch desktop & mobile specs',
        output: 'Tailwind v4 @theme palette',
        color: 'violet',
        position: [-4.2, 0.4, 0.5],
        shape: 'box',
        jumpTarget: '#about',
        jumpLabel: 'See Hero Style',
      },
      {
        id: 'd-theme',
        step: '02',
        label: 'Dual-Theme Engine',
        shortLabel: 'Theme',
        role: '@custom-variant dark',
        description: 'Toggles the .dark class on the root element with full light/dark surface pairings and zero brittle inversion overrides.',
        input: 'Theme button or voice command',
        output: 'Accessible WCAG contrast pairs',
        color: 'orange',
        position: [-2.0, 0.85, -0.8],
        shape: 'octahedron',
        jumpTarget: '#top',
        jumpLabel: 'Try Theme Toggle',
      },
      {
        id: 'd-react',
        step: '03',
        label: 'Modular Components',
        shortLabel: 'Components',
        role: 'React 19 + TypeScript',
        description: 'Splits Header, Workspace3D, ArchitectureFlow3D, ProjectModal, VoiceAgent, and ExperienceCurtain into focused, typed modules.',
        input: 'Typed data & React hooks',
        output: 'Interactive UI surfaces',
        color: 'lavender',
        position: [0.15, 0.4, 1.05],
        shape: 'box',
        jumpTarget: '#skills',
        jumpLabel: 'Inspect Stack',
      },
      {
        id: 'd-webgl',
        step: '04',
        label: 'PBR 3D Scenes',
        shortLabel: 'WebGL',
        role: 'Three.js + RoomEnv',
        description: 'Generates procedural canvas textures, studio lighting reflections, and damped camera presets with software-WebGL pacing safeguards.',
        input: 'Geometry & canvas textures',
        output: 'Interactive 3D stages',
        color: 'peach',
        position: [2.25, 0.9, -0.65],
        shape: 'torus',
        jumpTarget: '#workspace-3d',
        jumpLabel: 'View 3D Desk',
      },
      {
        id: 'd-verify',
        step: '05',
        label: 'Typed Build',
        shortLabel: 'Verified',
        role: 'Vite + tsc --noEmit',
        description: 'Compiles TypeScript strictly with zero errors and bundles all local generated artwork and Three.js shaders cleanly.',
        input: 'Source modules & assets',
        output: 'Production-ready bundle',
        color: 'orange',
        position: [4.3, 0.4, 0.2],
        shape: 'cylinder',
        jumpTarget: '#contact',
        jumpLabel: 'Connect With Us',
      },
    ],
    edges: [
      { from: 'd-stitch', to: 'd-theme', label: 'Color vars', color: 'violet' },
      { from: 'd-theme', to: 'd-react', label: 'Styled tokens', color: 'orange' },
      { from: 'd-react', to: 'd-webgl', label: 'Canvas refs', color: 'violet' },
      { from: 'd-react', to: 'd-verify', label: 'Strict TS', color: 'orange' },
      { from: 'd-webgl', to: 'd-verify', label: 'Dispose clean', color: 'violet' },
    ],
  },
];

export const TOUR_STEPS = [
  {
    id: 'about',
    title: 'Welcome & Collaborators',
    target: '#about',
    spoken: 'Welcome to Siddhi and Srushti’s MITAOE Pune portfolio. Use the Team, Siddhi, or Srushti tabs to inspect each builder.',
  },
  {
    id: 'workspace-3d',
    title: 'Interactive 3D Desk',
    target: '#workspace-3d',
    spoken: 'Here is the interactive 3D developer desk. Drag to rotate, press keys 1 through 5 to focus items, or switch between Studio, Warm, and Violet lighting.',
  },
  {
    id: 'skills',
    title: 'Searchable Skills Grid',
    target: '#skills',
    spoken: 'In the skills section, you can filter by category, search any tool, and click any skill row to see its proficiency bar and project notes.',
  },
  {
    id: 'projects',
    title: 'Live Project Demos',
    target: '#projects',
    spoken: 'Open Orbit for live orbital physics, Flow for a persistent task sprint manager with a focus timer, or PixelLab for contrast-safe color palettes.',
  },
  {
    id: 'architecture',
    title: '3D Flowcharts & Diagrams',
    target: '#architecture',
    spoken: 'This 3D architecture diagram shows animated data packets flowing between modules. Switch diagrams, toggle top-down schematic mode, or click any glowing node.',
  },
  {
    id: 'contact',
    title: 'Contact & Farewell',
    target: '#contact',
    spoken: 'Finally, copy the team email, drop a quick collaboration note saved locally, or ask me to shut down when you are ready to leave.',
  },
];
