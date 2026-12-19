import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowRight, Compass, Layers, Pause, Play, RotateCcw } from 'lucide-react';
import {
  ARCHITECTURE_DIAGRAMS,
  type DiagramId,
  type FlowNodeSpec,
} from '../data/diagrams';

const NODE_COLORS = {
  violet: { hex: 0x7c3aed, emissive: 0x4c1d95, css: '#7C3AED' },
  orange: { hex: 0xf97316, emissive: 0x9a3412, css: '#F97316' },
  lavender: { hex: 0xd2bbff, emissive: 0x6d28d9, css: '#D2BBFF' },
  peach: { hex: 0xffb690, emissive: 0xc2410c, css: '#FFB690' },
};

function detectSoftwareWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createLabelSprite(step: string, title: string, accentHex: string, maxAniso: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 76;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Crisp rounded dark pill card
    ctx.fillStyle = 'rgba(20, 20, 28, 0.94)';
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 60, 14);
    ctx.fill();
    ctx.stroke();

    // Step number
    ctx.fillStyle = accentHex;
    ctx.font = '700 20px "Spline Sans Mono", monospace';
    ctx.fillText(step, 24, 46);

    // Title
    ctx.fillStyle = '#F2EFFA';
    ctx.font = '700 22px "Lato", sans-serif';
    ctx.fillText(title.slice(0, 14), 64, 46);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAniso;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.75, 0.52, 1);
  return { sprite, texture, material };
}

interface ArchitectureFlow3DProps {
  onJumpToTarget: (selector: string) => void;
}

export function ArchitectureFlow3D({ onJumpToTarget }: ArchitectureFlow3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [activeDiagramId, setActiveDiagramId] = useState<DiagramId>('system');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('boot');
  const [viewMode, setViewMode] = useState<'orbit3d' | 'topdown'>('orbit3d');
  const [isPlaying, setIsPlaying] = useState(true);
  const [flowSpeed, setFlowSpeed] = useState(1.0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const activeDiagram =
    ARCHITECTURE_DIAGRAMS.find((d) => d.id === activeDiagramId) ?? ARCHITECTURE_DIAGRAMS[0];
  const selectedNode: FlowNodeSpec =
    activeDiagram.nodes.find((n) => n.id === selectedNodeId) ?? activeDiagram.nodes[0];

  const isPlayingRef = useRef(isPlaying);
  const flowSpeedRef = useRef(flowSpeed);
  const camTargetRef = useRef({ theta: 0.25, phi: 1.02, radius: 10.6, tx: 0, ty: 0.4, tz: 0 });
  const selectedNodeIdRef = useRef(selectedNode.id);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    flowSpeedRef.current = flowSpeed;
  }, [flowSpeed]);
  useEffect(() => {
    selectedNodeIdRef.current = selectedNode.id;
  }, [selectedNode.id]);

  // Keep selected node valid when changing diagrams
  const handleSelectDiagram = (id: DiagramId) => {
    setActiveDiagramId(id);
    const next = ARCHITECTURE_DIAGRAMS.find((d) => d.id === id);
    if (next && next.nodes.length > 0) {
      setSelectedNodeId(next.nodes[0].id);
    }
    camTargetRef.current =
      viewMode === 'topdown'
        ? { theta: 0, phi: 0.14, radius: 11.4, tx: 0, ty: 0.2, tz: 0 }
        : { theta: 0.25, phi: 1.02, radius: 10.6, tx: 0, ty: 0.4, tz: 0 };
  };

  const handleViewMode = (mode: 'orbit3d' | 'topdown') => {
    setViewMode(mode);
    if (mode === 'topdown') {
      camTargetRef.current = { theta: 0, phi: 0.14, radius: 11.4, tx: 0, ty: 0.2, tz: 0 };
    } else {
      camTargetRef.current = { theta: 0.25, phi: 1.02, radius: 10.6, tx: 0, ty: 0.4, tz: 0 };
    }
  };

  const handleFocusNode = (node: FlowNodeSpec) => {
    setSelectedNodeId(node.id);
    setViewMode('orbit3d');
    camTargetRef.current = {
      theta: THREE.MathUtils.clamp(node.position[0] * 0.08, -0.45, 0.45),
      phi: 0.96,
      radius: 8.6,
      tx: node.position[0] * 0.55,
      ty: node.position[1] * 0.65,
      tz: node.position[2] * 0.55,
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    const stageEl = stageRef.current;
    if (!container || !stageEl) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const w = container.clientWidth || 920;
    const h = container.clientHeight || 420;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0b11);
    scene.fog = new THREE.Fog(0x0b0b11, 16, 32);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    const camState = { ...camTargetRef.current };

    // Lighting rig
    scene.add(new THREE.HemisphereLight(0xd2bbff, 0x15141e, 0.78));
    const key = new THREE.DirectionalLight(0xffffff, 1.05);
    key.position.set(5, 9, 6);
    scene.add(key);
    const rimV = new THREE.PointLight(0x7c3aed, 2.5, 18);
    rimV.position.set(-5.5, 3.2, -3);
    scene.add(rimV);
    const rimO = new THREE.PointLight(0xf97316, 2.2, 18);
    rimO.position.set(5.5, 2.8, 3.5);
    scene.add(rimO);

    // Subtle blueprint grid floor
    const grid = new THREE.GridHelper(16, 24, 0x4a4455, 0x221f2e);
    grid.position.y = -0.75;
    scene.add(grid);

    const diagramGroup = new THREE.Group();
    scene.add(diagramGroup);

    const clickables: THREE.Mesh[] = [];
    const nodeMeshes: { id: string; core: THREE.Mesh; ring: THREE.Mesh; baseY: number }[] = [];
    const packets: {
      mesh: THREE.Mesh;
      curve: THREE.CatmullRomCurve3;
      offset: number;
      speed: number;
    }[] = [];
    const disposables: { dispose: () => void }[] = [envTarget];

    const nodeMap = new Map<string, FlowNodeSpec>();
    activeDiagram.nodes.forEach((n) => nodeMap.set(n.id, n));

    // Build 3D nodes
    activeDiagram.nodes.forEach((node) => {
      const palette = NODE_COLORS[node.color];
      const group = new THREE.Group();
      group.position.set(node.position[0], node.position[1], node.position[2]);

      // Pedestal shadow column connecting to grid floor
      const columnH = node.position[1] + 0.75;
      const column = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.14, columnH, 12),
        new THREE.MeshStandardMaterial({
          color: 0x232030,
          metalness: 0.65,
          roughness: 0.38,
        })
      );
      column.position.y = -columnH / 2;
      group.add(column);

      // Grounded base disc on blueprint floor
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.62, 0.06, 24),
        new THREE.MeshStandardMaterial({
          color: 0x1d1b28,
          metalness: 0.55,
          roughness: 0.35,
        })
      );
      disc.position.y = -node.position[1] - 0.72;
      group.add(disc);

      // Glowing collar ring
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.58, 0.032, 10, 32),
        new THREE.MeshStandardMaterial({
          color: palette.hex,
          emissive: palette.hex,
          emissiveIntensity: 0.65,
          roughness: 0.25,
          metalness: 0.5,
        })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -0.26;
      group.add(ring);

      // Core node geometry
      let coreGeo: THREE.BufferGeometry;
      if (node.shape === 'cylinder') {
        coreGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.44, 24);
      } else if (node.shape === 'octahedron') {
        coreGeo = new THREE.OctahedronGeometry(0.42, 0);
      } else if (node.shape === 'torus') {
        coreGeo = new THREE.TorusGeometry(0.31, 0.12, 16, 32);
      } else {
        coreGeo = new THREE.BoxGeometry(0.66, 0.46, 0.66);
      }

      const coreMat = new THREE.MeshStandardMaterial({
        color: palette.hex,
        emissive: palette.emissive,
        emissiveIntensity: 0.5,
        metalness: 0.42,
        roughness: 0.26,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.userData.nodeId = node.id;
      group.add(core);
      clickables.push(core);

      // Floating high-contrast Canvas label above node
      const label = createLabelSprite(node.step, node.shortLabel, palette.css, maxAniso);
      label.sprite.position.set(0, 0.78, 0);
      group.add(label.sprite);
      disposables.push(label.texture, label.material);

      diagramGroup.add(group);
      nodeMeshes.push({ id: node.id, core, ring, baseY: 0 });
    });

    // Build curved 3D pathway tubes + animated data packet spheres
    const packetGeo = new THREE.SphereGeometry(0.085, 12, 12);
    activeDiagram.edges.forEach((edge, idx) => {
      const fromNode = nodeMap.get(edge.from);
      const toNode = nodeMap.get(edge.to);
      if (!fromNode || !toNode) return;

      const start = new THREE.Vector3(...fromNode.position);
      const end = new THREE.Vector3(...toNode.position);
      const mid = start.clone().lerp(end, 0.5);
      mid.y += 0.42 + (idx % 2) * 0.28;

      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.032, 8, false);
      const tubeColor = edge.color === 'orange' ? 0xf97316 : 0x7c3aed;
      const tubeMat = new THREE.MeshStandardMaterial({
        color: tubeColor,
        emissive: tubeColor,
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.72,
        roughness: 0.35,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      diagramGroup.add(tube);

      // Two flowing data pulses per edge
      const pktMat = new THREE.MeshBasicMaterial({
        color: edge.color === 'orange' ? 0xffd0b0 : 0xe9d5ff,
      });
      for (let p = 0; p < 2; p++) {
        const pkt = new THREE.Mesh(packetGeo, pktMat);
        diagramGroup.add(pkt);
        packets.push({
          mesh: pkt,
          curve,
          offset: (p * 0.5 + idx * 0.13) % 1,
          speed: 0.22 + (idx % 3) * 0.04,
        });
      }
    });

    if (!isSoftwareGl) renderer.compile(scene, camera);

    // Orbit + click raycast
    let isDragging = false;
    let moved = false;
    let px = 0;
    let py = 0;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const setMouse = (cx: number, cy: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((cx - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((cy - rect.top) / rect.height) * 2 + 1;
    };

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      moved = false;
      px = e.clientX;
      py = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - px;
        const dy = e.clientY - py;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) moved = true;
        camTargetRef.current.theta -= dx * 0.008;
        camTargetRef.current.phi = THREE.MathUtils.clamp(
          camTargetRef.current.phi - dy * 0.008,
          0.12,
          1.38
        );
        px = e.clientX;
        py = e.clientY;
        return;
      }
      if (e.target === renderer.domElement) {
        setMouse(e.clientX, e.clientY);
        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObjects(clickables, false);
        renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      }
    };
    const onUp = (e: PointerEvent) => {
      if (isDragging && !moved && e.target === renderer.domElement) {
        setMouse(e.clientX, e.clientY);
        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObjects(clickables, false);
        if (hits.length > 0) {
          const nid = hits[0].object.userData.nodeId as string | undefined;
          if (nid) setSelectedNodeId(nid);
        }
      }
      isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camTargetRef.current.radius = THREE.MathUtils.clamp(
        camTargetRef.current.radius + e.deltaY * 0.005,
        5.5,
        16
      );
    };

    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const resizeObs = new ResizeObserver(() => {
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw > 0 && nh > 0) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    });
    resizeObs.observe(container);

    let visible = true;
    const visObs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    visObs.observe(stageEl);

    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastTime = performance.now();
    const _pktPos = new THREE.Vector3();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (visible) {
        if (isPlayingRef.current) {
          elapsed += dt * flowSpeedRef.current;
        }

        const t = camTargetRef.current;
        const dampLambda = isSoftwareGl ? 18 : 6.5;
        camState.theta = THREE.MathUtils.damp(camState.theta, t.theta, dampLambda, dt);
        camState.phi = THREE.MathUtils.damp(camState.phi, t.phi, dampLambda, dt);
        camState.radius = THREE.MathUtils.damp(camState.radius, t.radius, dampLambda, dt);
        camState.tx = THREE.MathUtils.damp(camState.tx, t.tx, dampLambda, dt);
        camState.ty = THREE.MathUtils.damp(camState.ty, t.ty, dampLambda, dt);
        camState.tz = THREE.MathUtils.damp(camState.tz, t.tz, dampLambda, dt);

        camera.position.x =
          camState.tx + camState.radius * Math.sin(camState.phi) * Math.sin(camState.theta);
        camera.position.y = camState.ty + camState.radius * Math.cos(camState.phi);
        camera.position.z =
          camState.tz + camState.radius * Math.sin(camState.phi) * Math.cos(camState.theta);
        camera.lookAt(camState.tx, camState.ty, camState.tz);

        // Animate cores & highlight selected node
        nodeMeshes.forEach((entry, i) => {
          const isSelected = entry.id === selectedNodeIdRef.current;
          entry.core.rotation.y = elapsed * (isSelected ? 1.1 : 0.45) + i * 0.5;
          entry.core.position.y = entry.baseY + Math.sin(elapsed * 1.4 + i) * 0.06;
          const targetScale = isSelected ? 1.24 : 1.0;
          entry.core.scale.setScalar(
            THREE.MathUtils.lerp(entry.core.scale.x, targetScale, 0.14)
          );
          const ringMat = entry.ring.material as THREE.MeshStandardMaterial;
          ringMat.emissiveIntensity = isSelected ? 1.35 : 0.42;
        });

        // Move glowing data packets along curves
        packets.forEach((pkt) => {
          const u = (elapsed * pkt.speed + pkt.offset) % 1;
          pkt.curve.getPointAt(u, _pktPos);
          pkt.mesh.position.copy(_pktPos);
        });

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObs.disconnect();
      visObs.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('wheel', onWheel);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [activeDiagram]);

  return (
    <section
      id="architecture"
      className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low py-16 lg:py-20"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col gap-6">
        {/* Section Heading & Diagram Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-mono text-xs text-orange-accent">
              3D Diagrams &amp; Animated Flowcharts
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface text-balance">
              Explore how every layer connects in 3D.
            </h2>
            <p className="font-body text-base text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Drag to orbit the animated flowchart, switch between 3D and top-down schematic views, or click any node to inspect inputs, outputs, and live destination links.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5 bg-light-surface-container-lowest dark:bg-dark-surface-container p-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant self-start lg:self-auto"
            role="tablist"
            aria-label="Choose 3D diagram"
          >
            {ARCHITECTURE_DIAGRAMS.map((d) => {
              const active = d.id === activeDiagramId;
              return (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectDiagram(d.id)}
                  className={`px-3.5 py-1.5 rounded-full font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-light-primary dark:bg-violet-accent text-light-on-primary font-bold'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {d.title.replace(' Flow', '').replace(' Pipeline', '')}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Canvas Stage */}
        <div className="rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-[#0B0B11] overflow-hidden">
          <div ref={stageRef} className="relative w-full h-[360px] sm:h-[430px] lg:h-[460px]">
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

            {webglUnavailable && (
              <div className="absolute inset-0 flex items-center justify-center p-6 text-center bg-[#0B0B11] text-dark-on-surface">
                <p className="font-body text-sm text-dark-on-surface-variant">
                  Interactive 3D diagram requires WebGL. Use the schematic flowchart steps below to inspect every stage.
                </p>
              </div>
            )}

            {/* Top control bar */}
            <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-mono text-xs">
                <Layers className="w-3.5 h-3.5 text-orange-accent" aria-hidden="true" />
                <span>{activeDiagram.title}</span>
              </div>

              <div className="pointer-events-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleViewMode(viewMode === 'orbit3d' ? 'topdown' : 'orbit3d')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-mono text-xs hover:border-violet-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{viewMode === 'orbit3d' ? 'Top-Down View' : '3D Orbit View'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-mono text-xs hover:border-orange-accent transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleViewMode('orbit3d')}
                  aria-label="Reset diagram camera"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-orange-accent transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Selected node info drawer pinned bottom-left */}
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-auto sm:w-96 z-10 rounded-xl border border-violet-accent bg-dark-surface-container p-4 text-dark-on-surface">
              <div>
                <span className="font-mono text-[11px] text-orange-accent tabular-nums">
                  Step {selectedNode.step} · {selectedNode.role}
                </span>
                <h3 className="font-title text-base font-bold text-dark-on-surface mt-0.5">
                  {selectedNode.label}
                </h3>
              </div>
              <p className="font-body text-xs sm:text-sm text-dark-on-surface-variant mt-1.5 leading-relaxed">
                {selectedNode.description}
              </p>
              <div className="mt-3 pt-2.5 border-t border-dark-outline-variant/60 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-dark-on-surface-variant">
                  In: <span className="text-dark-on-surface">{selectedNode.input}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onJumpToTarget(selectedNode.jumpTarget)}
                  className="inline-flex items-center gap-1 font-mono text-xs text-orange-accent hover:text-dark-on-surface transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{selectedNode.jumpLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Flow Speed & Synchronized Step Legend */}
          <div className="border-t border-dark-outline-variant bg-dark-surface-container-low px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-xs text-dark-on-surface-variant">
              Out: <span className="text-dark-on-surface">{selectedNode.output}</span>
            </span>

            <label className="flex items-center gap-2.5 font-mono text-xs text-dark-on-surface">
              <span>Flow speed</span>
              <input
                type="range"
                min="0.4"
                max="2.5"
                step="0.1"
                value={flowSpeed}
                onChange={(e) => setFlowSpeed(parseFloat(e.target.value))}
                className="w-28 accent-orange-accent cursor-pointer"
              />
              <span className="tabular-nums text-orange-accent w-8 text-right">
                {flowSpeed.toFixed(1)}x
              </span>
            </label>
          </div>
        </div>

        {/* Synchronized 2D Interactive Schematic Strip (easy step-by-step reading) */}
        <div className="rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Step-by-step flowchart path · Click any step to focus in 3D
            </span>
            <span className="font-mono text-xs text-light-primary dark:text-dark-primary tabular-nums">
              {activeDiagram.nodes.length} nodes · {activeDiagram.edges.length} data links
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-stretch gap-2.5 overflow-x-auto pb-1">
            {activeDiagram.nodes.map((node, idx) => {
              const isSelected = node.id === selectedNode.id;
              return (
                <div key={node.id} className="flex md:flex-row flex-col items-center gap-2.5 flex-1 min-w-[140px]">
                  <button
                    type="button"
                    onClick={() => handleFocusNode(node)}
                    className={`w-full h-full rounded-xl border p-3.5 text-left transition-all duration-150 cursor-pointer flex flex-col gap-1 ${
                      isSelected
                        ? node.color === 'orange' || node.color === 'peach'
                          ? 'border-orange-accent bg-orange-accent/10'
                          : 'border-violet-accent bg-violet-accent/10'
                        : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-high hover:border-violet-accent'
                    }`}
                  >
                    <span className="font-mono text-[11px] tabular-nums text-orange-accent">
                      {node.step}
                    </span>
                    <span className="font-title text-sm font-bold text-light-on-surface dark:text-dark-on-surface">
                      {node.shortLabel}
                    </span>
                    <span className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-snug">
                      {node.role}
                    </span>
                  </button>

                  {idx < activeDiagram.nodes.length - 1 && (
                    <ArrowRight
                      className="w-4 h-4 text-light-outline dark:text-dark-outline shrink-0 rotate-90 md:rotate-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
