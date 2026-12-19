import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowUpRight, Minus, Pause, Play, Plus, RotateCcw, X } from 'lucide-react';
import {
  DEFAULT_CAMERA,
  WORKSPACE_OBJECTS,
  type CameraPreset,
  type LightingMode,
  type ProjectId,
  type WorkspaceObjectId,
} from '../data/portfolio';

interface Workspace3DProps {
  onOpenProject: (projectId: ProjectId) => void;
}

const LIGHTING_PRESETS: Record<
  LightingMode,
  {
    label: string;
    bg: number;
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    keyColor: number;
    keyIntensity: number;
    rimColor: number;
    rimIntensity: number;
    lampColor: number;
    lampIntensity: number;
  }
> = {
  studio: {
    label: 'Studio',
    bg: 0x0e0e14,
    hemiSky: 0xd2bbff,
    hemiGround: 0x1b1b22,
    hemiIntensity: 0.72,
    keyColor: 0xffffff,
    keyIntensity: 1.15,
    rimColor: 0x7c3aed,
    rimIntensity: 2.2,
    lampColor: 0xf97316,
    lampIntensity: 2.4,
  },
  warm: {
    label: 'Warm',
    bg: 0x14100d,
    hemiSky: 0xffdcc6,
    hemiGround: 0x1b1612,
    hemiIntensity: 0.65,
    keyColor: 0xffe4c4,
    keyIntensity: 0.95,
    rimColor: 0xec6a06,
    rimIntensity: 2.0,
    lampColor: 0xf97316,
    lampIntensity: 3.4,
  },
  violet: {
    label: 'Violet',
    bg: 0x0d0a16,
    hemiSky: 0xc4b5fd,
    hemiGround: 0x130e1f,
    hemiIntensity: 0.62,
    keyColor: 0xe9d5ff,
    keyIntensity: 0.9,
    rimColor: 0x9333ea,
    rimIntensity: 3.4,
    lampColor: 0xfb923c,
    lampIntensity: 1.8,
  },
};

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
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

function drawLaptopScreen(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = '#0E0E14';
  ctx.fillRect(0, 0, 256, 160);

  ctx.strokeStyle = 'rgba(210, 187, 255, 0.1)';
  ctx.lineWidth = 1;
  for (let y = 32; y < 160; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#7C3AED';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= 256; x += 8) {
    const y = 84 + Math.sin(x * 0.04 + t * 2.5) * 24 + Math.cos(x * 0.09 - t) * 10;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.strokeStyle = 'rgba(249, 115, 22, 0.78)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= 256; x += 8) {
    const y = 88 + Math.cos(x * 0.035 + t * 1.8) * 14;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.fillStyle = '#F97316';
  ctx.fillRect(16, 18, 54, 8);
  ctx.fillStyle = 'rgba(210, 187, 255, 0.45)';
  ctx.fillRect(78, 18, 36, 8);
}

function drawMonitorScreen(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = '#111118';
  ctx.fillRect(0, 0, 320, 200);

  ctx.fillStyle = '#1B1B24';
  ctx.fillRect(0, 0, 320, 18);
  ctx.fillStyle = '#F97316';
  ctx.fillRect(12, 6, 38, 6);
  ctx.fillStyle = '#7C3AED';
  ctx.fillRect(58, 6, 26, 6);

  const colors = ['#7C3AED', '#F97316', '#D2BBFF', '#E4E1EB'];
  for (let row = 0; row < 9; row++) {
    const indent = (row % 3) * 18 + 18;
    const barW = 68 + ((row * 37 + Math.floor(t * 2)) % 140);
    ctx.fillStyle = colors[row % colors.length];
    ctx.fillRect(indent, 30 + row * 17, barW, 8);
  }
}

export function Workspace3D({ onOpenProject }: Workspace3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const camTargetRef = useRef<CameraPreset>({ ...DEFAULT_CAMERA });
  const autoRotateRef = useRef<boolean>(false);
  const lightingModeRef = useRef<LightingMode>('studio');

  const [selectedId, setSelectedId] = useState<WorkspaceObjectId | null>(null);
  const [lightingMode, setLightingMode] = useState<LightingMode>('studio');
  const [autoRotate, setAutoRotate] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const selectedMeta = selectedId
    ? WORKSPACE_OBJECTS.find((o) => o.id === selectedId) ?? null
    : null;

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    lightingModeRef.current = lightingMode;
  }, [lightingMode]);

  const focusObject = (id: WorkspaceObjectId) => {
    const meta = WORKSPACE_OBJECTS.find((o) => o.id === id);
    if (!meta) return;
    setAutoRotate(false);
    camTargetRef.current = { ...meta.cam };
    setSelectedId(id);
  };

  const resetCamera = () => {
    setAutoRotate(false);
    camTargetRef.current = { ...DEFAULT_CAMERA };
    setSelectedId(null);
  };

  const adjustZoom = (delta: number) => {
    camTargetRef.current.radius = THREE.MathUtils.clamp(
      camTargetRef.current.radius + delta,
      3.2,
      10.5
    );
  };

  // Keyboard shortcuts: 1-5 focus objects, R reset camera, L cycle lighting
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const idx = parseInt(e.key, 10);
      if (idx >= 1 && idx <= WORKSPACE_OBJECTS.length) {
        focusObject(WORKSPACE_OBJECTS[idx - 1].id);
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        resetCamera();
      } else if (e.key === 'l' || e.key === 'L') {
        setLightingMode((curr) =>
          curr === 'studio' ? 'warm' : curr === 'warm' ? 'violet' : 'studio'
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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

    const initialW = container.clientWidth || 680;
    const initialH = container.clientHeight || 480;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initialW, initialH);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(LIGHTING_PRESETS.studio.bg);
    scene.background = bgColor;
    const fog = new THREE.Fog(LIGHTING_PRESETS.studio.bg, 14, 28);
    scene.fog = fog;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, initialW / initialH, 0.1, 100);
    const camState: CameraPreset = { ...DEFAULT_CAMERA };

    // Dynamic lighting rig driven by LightingMode
    const hemiLight = new THREE.HemisphereLight(
      LIGHTING_PRESETS.studio.hemiSky,
      LIGHTING_PRESETS.studio.hemiGround,
      LIGHTING_PRESETS.studio.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(
      LIGHTING_PRESETS.studio.keyColor,
      LIGHTING_PRESETS.studio.keyIntensity
    );
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const violetRim = new THREE.PointLight(
      LIGHTING_PRESETS.studio.rimColor,
      LIGHTING_PRESETS.studio.rimIntensity,
      12
    );
    violetRim.position.set(-3.2, 2.8, -2.5);
    scene.add(violetRim);

    const lampLight = new THREE.PointLight(
      LIGHTING_PRESETS.studio.lampColor,
      LIGHTING_PRESETS.studio.lampIntensity,
      7.5
    );
    lampLight.position.set(1.5, 1.85, -0.45);
    scene.add(lampLight);

    const workspace = new THREE.Group();
    scene.add(workspace);

    const clickables: THREE.Mesh[] = [];
    const tagClickable = (obj: THREE.Object3D, id: WorkspaceObjectId) => {
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.userData.interactId = id;
          clickables.push(child);
        }
      });
    };

    const disposables: { dispose: () => void }[] = [envTarget];

    // Radial contact shadow plane
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 16, 128, 128, 120);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
      grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.18)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const groundShadowTex = new THREE.CanvasTexture(shadowCanvas);
    groundShadowTex.colorSpace = THREE.SRGBColorSpace;
    disposables.push(groundShadowTex);
    const groundPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 4.4),
      new THREE.MeshBasicMaterial({
        map: groundShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.78,
      })
    );
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = -1.58;
    workspace.add(groundPlane);

    // Desk + Trim + Mat + Tapered Legs
    const deskMat = new THREE.MeshStandardMaterial({
      color: 0x24212e,
      roughness: 0.58,
      metalness: 0.18,
    });
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 2.4), deskMat);
    deskTop.position.set(0, 0, 0);
    deskTop.receiveShadow = true;
    deskTop.castShadow = true;
    workspace.add(deskTop);

    const deskTrim = new THREE.Mesh(
      new THREE.BoxGeometry(4.82, 0.025, 2.42),
      new THREE.MeshStandardMaterial({ color: 0x3b354d, metalness: 0.65, roughness: 0.35 })
    );
    deskTrim.position.set(0, -0.068, 0);
    workspace.add(deskTrim);

    const matMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.025, 1.25),
      new THREE.MeshStandardMaterial({ color: 0x14131b, roughness: 0.9, metalness: 0.04 })
    );
    matMesh.position.set(-0.1, 0.093, 0.25);
    matMesh.receiveShadow = true;
    workspace.add(matMesh);

    const legMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a24,
      metalness: 0.75,
      roughness: 0.28,
    });
    const legPositions: [number, number][] = [
      [-2.1, -0.9],
      [2.1, -0.9],
      [-2.1, 0.9],
      [2.1, 0.9],
    ];
    legPositions.forEach(([x, z]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 1.5, 14), legMat);
      leg.position.set(x, -0.82, z);
      leg.castShadow = true;
      workspace.add(leg);

      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.03, 14), deskMat);
      foot.position.set(x, -1.565, z);
      workspace.add(foot);
    });

    // Laptop
    const laptopCanvas = document.createElement('canvas');
    laptopCanvas.width = 256;
    laptopCanvas.height = 160;
    const laptopCtx = laptopCanvas.getContext('2d');
    const laptopTex = new THREE.CanvasTexture(laptopCanvas);
    laptopTex.colorSpace = THREE.SRGBColorSpace;
    laptopTex.anisotropy = maxAniso;
    disposables.push(laptopTex);

    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-1.15, 0.11, 0.28);
    laptopGroup.rotation.y = 0.28;
    const aluMat = new THREE.MeshStandardMaterial({
      color: 0x3a3846,
      metalness: 0.72,
      roughness: 0.3,
    });
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.048, 0.8), aluMat);
    laptopBase.castShadow = true;
    laptopBase.receiveShadow = true;
    laptopGroup.add(laptopBase);

    const trackpad = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.008, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x2a2834, metalness: 0.4, roughness: 0.45 })
    );
    trackpad.position.set(0, 0.025, 0.22);
    laptopGroup.add(trackpad);

    const laptopKeys = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.012, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x18171f, roughness: 0.75 })
    );
    laptopKeys.position.set(0, 0.025, -0.09);
    laptopGroup.add(laptopKeys);

    const laptopLid = new THREE.Group();
    laptopLid.position.set(0, 0.03, -0.38);
    laptopLid.rotation.x = -0.32;
    const lidBack = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.74, 0.04), aluMat);
    lidBack.position.set(0, 0.37, 0);
    lidBack.castShadow = true;
    laptopLid.add(lidBack);

    const laptopScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 0.65),
      new THREE.MeshBasicMaterial({ map: laptopTex })
    );
    laptopScreen.position.set(0, 0.37, 0.022);
    laptopLid.add(laptopScreen);
    laptopGroup.add(laptopLid);
    workspace.add(laptopGroup);
    tagClickable(laptopGroup, 'laptop');

    // External Code Monitor
    const codeCanvas = document.createElement('canvas');
    codeCanvas.width = 320;
    codeCanvas.height = 200;
    const codeCtx = codeCanvas.getContext('2d');
    const codeTex = new THREE.CanvasTexture(codeCanvas);
    codeTex.colorSpace = THREE.SRGBColorSpace;
    codeTex.anisotropy = maxAniso;
    disposables.push(codeTex);

    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(0.2, 0.08, -0.58);
    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.42), legMat);
    standBase.castShadow = true;
    standBase.receiveShadow = true;
    monitorGroup.add(standBase);
    const standNeck = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.68, 0.1), legMat);
    standNeck.position.set(0, 0.35, -0.1);
    standNeck.castShadow = true;
    monitorGroup.add(standNeck);

    const monBezel = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 1.05, 0.07),
      new THREE.MeshStandardMaterial({ color: 0x16161e, roughness: 0.4, metalness: 0.3 })
    );
    monBezel.position.set(0, 0.85, 0);
    monBezel.castShadow = true;
    monitorGroup.add(monBezel);

    const monScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.74, 0.94),
      new THREE.MeshBasicMaterial({ map: codeTex })
    );
    monScreen.position.set(0, 0.85, 0.038);
    monitorGroup.add(monScreen);
    workspace.add(monitorGroup);
    tagClickable(monitorGroup, 'monitor');

    // Mechanical Keyboard (65% custom)
    const kbGroup = new THREE.Group();
    kbGroup.position.set(0.15, 0.135, 0.45);
    const kbBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.06, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x22202b, roughness: 0.52, metalness: 0.25 })
    );
    kbBody.castShadow = true;
    kbBody.receiveShadow = true;
    kbGroup.add(kbBody);

    const keyDark = new THREE.MeshStandardMaterial({ color: 0x353242, roughness: 0.48 });
    const keyViolet = new THREE.MeshStandardMaterial({
      color: 0x7c3aed,
      emissive: 0x3f008e,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });
    const keyOrange = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0x783200,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    });

    const keyGeo = new THREE.BoxGeometry(0.075, 0.035, 0.075);
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 11; col++) {
        const isEsc = r === 0 && col === 0;
        const isEnter = r === 3 && col === 10;
        const isArrow = r === 2 && col === 10;
        const mat = isEsc ? keyOrange : isEnter || isArrow ? keyViolet : keyDark;
        const keycap = new THREE.Mesh(keyGeo, mat);
        keycap.position.set(-0.47 + col * 0.094, 0.045, -0.13 + r * 0.088);
        kbGroup.add(keycap);
      }
    }
    workspace.add(kbGroup);
    tagClickable(kbGroup, 'keyboard');

    // Wireless Mouse next to keyboard on desk mat
    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(0.95, 0.125, 0.46);
    const mouseBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.055, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x262432, roughness: 0.38, metalness: 0.3 })
    );
    mouseBody.castShadow = true;
    mouseGroup.add(mouseBody);
    const scrollWheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.04, 12),
      new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
    );
    scrollWheel.rotation.z = Math.PI / 2;
    scrollWheel.position.set(0, 0.032, -0.06);
    mouseGroup.add(scrollWheel);
    workspace.add(mouseGroup);

    // Ceramic Coffee Mug on desk corner
    const mugGroup = new THREE.Group();
    mugGroup.position.set(-1.92, 0.08, 0.48);
    const mugCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.1, 0.24, 18),
      new THREE.MeshStandardMaterial({ color: 0xede0ff, roughness: 0.32, metalness: 0.05 })
    );
    mugCup.position.y = 0.12;
    mugCup.castShadow = true;
    mugGroup.add(mugCup);
    const coffeeTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.02, 16),
      new THREE.MeshStandardMaterial({ color: 0x3e2214, roughness: 0.2 })
    );
    coffeeTop.position.y = 0.232;
    mugGroup.add(coffeeTop);
    const mugHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.016, 8, 16, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xede0ff, roughness: 0.32 })
    );
    mugHandle.rotation.z = -Math.PI / 2;
    mugHandle.position.set(0.11, 0.12, 0);
    mugGroup.add(mugHandle);
    workspace.add(mugGroup);

    // Articulated Desk Lamp
    const lampGroup = new THREE.Group();
    lampGroup.position.set(1.65, 0.08, -0.55);
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 20), legMat);
    lBase.position.y = 0.03;
    lBase.castShadow = true;
    lampGroup.add(lBase);
    const lArm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 12), legMat);
    lArm1.position.set(0.08, 0.45, -0.05);
    lArm1.rotation.z = -0.22;
    lampGroup.add(lArm1);
    const lJoint = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xf97316, metalness: 0.65, roughness: 0.25 })
    );
    lJoint.position.set(0.18, 0.87, -0.05);
    lampGroup.add(lJoint);
    const lArm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.75, 12), legMat);
    lArm2.position.set(-0.04, 1.08, 0.08);
    lArm2.rotation.z = 0.52;
    lampGroup.add(lArm2);
    const lShade = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.3, 24, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x2a2931,
        side: THREE.DoubleSide,
        metalness: 0.55,
        roughness: 0.35,
      })
    );
    lShade.position.set(-0.28, 1.25, 0.16);
    lShade.rotation.z = 0.45;
    lampGroup.add(lShade);
    const lBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xff8d4b })
    );
    lBulb.position.set(-0.24, 1.18, 0.15);
    lampGroup.add(lBulb);
    workspace.add(lampGroup);
    tagClickable(lampGroup, 'lamp');

    // Headphones on Stand
    const hpGroup = new THREE.Group();
    hpGroup.position.set(1.55, 0.08, 0.42);
    const hpStandBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 18), legMat);
    hpStandBase.position.y = 0.02;
    hpGroup.add(hpStandBase);
    const hpStand = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.65, 14), legMat);
    hpStand.position.set(0, 0.34, 0);
    hpStand.castShadow = true;
    hpGroup.add(hpStand);
    const hpBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.03, 12, 28, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.38, metalness: 0.25 })
    );
    hpBand.position.set(0, 0.58, 0);
    hpGroup.add(hpBand);
    [-0.2, 0.2].forEach((ox) => {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.07, 18),
        new THREE.MeshStandardMaterial({ color: 0x1e1928, roughness: 0.45, metalness: 0.2 })
      );
      cup.rotation.z = Math.PI / 2;
      cup.position.set(ox, 0.52, 0);
      cup.castShadow = true;
      hpGroup.add(cup);

      const accentRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.08, 0.01, 8, 18),
        new THREE.MeshStandardMaterial({
          color: 0xf97316,
          emissive: 0x783200,
          emissiveIntensity: 0.4,
        })
      );
      accentRing.rotation.y = Math.PI / 2;
      accentRing.position.set(ox + (ox > 0 ? 0.038 : -0.038), 0.52, 0);
      hpGroup.add(accentRing);
    });
    workspace.add(hpGroup);
    tagClickable(hpGroup, 'headphones');

    // Decorative Potted Plant
    const plantGroup = new THREE.Group();
    plantGroup.position.set(-1.82, 0.08, -0.58);
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.16, 0.32, 18),
      new THREE.MeshStandardMaterial({ color: 0xec6a06, roughness: 0.62, metalness: 0.05 })
    );
    pot.position.y = 0.16;
    pot.castShadow = true;
    plantGroup.add(pot);
    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 0.95 })
    );
    soil.position.y = 0.31;
    plantGroup.add(soil);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.52 });
    for (let lf = 0; lf < 6; lf++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.38, 6), leafMat);
      const ang = (lf / 6) * Math.PI * 2;
      leaf.position.set(Math.cos(ang) * 0.1, 0.44, Math.sin(ang) * 0.1);
      leaf.rotation.z = -Math.cos(ang) * 0.45;
      leaf.rotation.x = Math.sin(ang) * 0.45;
      plantGroup.add(leaf);
    }
    workspace.add(plantGroup);

    // Floating Tech Symbols
    const floater1 = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshStandardMaterial({
        color: 0x7c3aed,
        emissive: 0x5a00c6,
        emissiveIntensity: 0.55,
        metalness: 0.55,
        roughness: 0.2,
      })
    );
    floater1.position.set(-1.65, 1.55, -0.1);
    workspace.add(floater1);

    const floater2 = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.12, 0.035, 48, 8),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0x9d4300,
        emissiveIntensity: 0.48,
        metalness: 0.6,
        roughness: 0.2,
      })
    );
    floater2.position.set(1.25, 1.72, -0.15);
    workspace.add(floater2);

    if (laptopCtx) {
      drawLaptopScreen(laptopCtx, 0);
      laptopTex.needsUpdate = true;
    }
    if (codeCtx) {
      drawMonitorScreen(codeCtx, 0);
      codeTex.needsUpdate = true;
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Reusable color helpers outside animation loop (zero GC)
    const _targetBg = new THREE.Color();
    const _targetHemiSky = new THREE.Color();
    const _targetHemiGround = new THREE.Color();
    const _targetKey = new THREE.Color();
    const _targetRim = new THREE.Color();
    const _targetLamp = new THREE.Color();

    let isDragging = false;
    let pointerMoved = false;
    let prevX = 0;
    let prevY = 0;
    let lastHoverCheck = 0;
    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2();

    const setNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      pointerMoved = false;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
          pointerMoved = true;
          if (autoRotateRef.current) {
            autoRotateRef.current = false;
            setAutoRotate(false);
          }
        }
        camTargetRef.current.theta -= dx * 0.008;
        camTargetRef.current.phi = THREE.MathUtils.clamp(
          camTargetRef.current.phi - dy * 0.008,
          0.45,
          1.42
        );
        prevX = e.clientX;
        prevY = e.clientY;
        return;
      }

      if (e.target === renderer.domElement) {
        const now = performance.now();
        if (now - lastHoverCheck > 60) {
          lastHoverCheck = now;
          setNDC(e.clientX, e.clientY);
          raycaster.setFromCamera(mouseNDC, camera);
          const hits = raycaster.intersectObjects(clickables, false);
          renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && !pointerMoved && e.target === renderer.domElement) {
        setNDC(e.clientX, e.clientY);
        raycaster.setFromCamera(mouseNDC, camera);
        const hits = raycaster.intersectObjects(clickables, false);
        if (hits.length > 0) {
          const id = hits[0].object.userData.interactId as WorkspaceObjectId | undefined;
          if (id) focusObject(id);
        }
      }
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      adjustZoom(e.deltaY * 0.004);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let isSceneVisible = true;
    const visObserver = new IntersectionObserver(
      (entries) => {
        isSceneVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    visObserver.observe(stageEl);

    let frameId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastTime = performance.now();
    let screenTick = 0;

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

      if (isSceneVisible) {
        elapsed += dt;
        const target = camTargetRef.current;

        if (autoRotateRef.current && !isDragging) {
          target.theta += dt * 0.25;
        }

        const dampLambda = isSoftwareGl ? 18 : 6.5;

        camState.theta = THREE.MathUtils.damp(camState.theta, target.theta, dampLambda, dt);
        camState.phi = THREE.MathUtils.damp(camState.phi, target.phi, dampLambda, dt);
        camState.radius = THREE.MathUtils.damp(camState.radius, target.radius, dampLambda, dt);
        camState.tx = THREE.MathUtils.damp(camState.tx, target.tx, dampLambda, dt);
        camState.ty = THREE.MathUtils.damp(camState.ty, target.ty, dampLambda, dt);
        camState.tz = THREE.MathUtils.damp(camState.tz, target.tz, dampLambda, dt);

        camera.position.x =
          camState.tx + camState.radius * Math.sin(camState.phi) * Math.sin(camState.theta);
        camera.position.y = camState.ty + camState.radius * Math.cos(camState.phi);
        camera.position.z =
          camState.tz + camState.radius * Math.sin(camState.phi) * Math.cos(camState.theta);
        camera.lookAt(camState.tx, camState.ty, camState.tz);

        // Smoothly interpolate studio lighting preset
        const preset = LIGHTING_PRESETS[lightingModeRef.current];
        const lLerp = 1 - Math.exp(-5 * dt);
        _targetBg.setHex(preset.bg);
        bgColor.lerp(_targetBg, lLerp);
        fog.color.copy(bgColor);

        _targetHemiSky.setHex(preset.hemiSky);
        _targetHemiGround.setHex(preset.hemiGround);
        hemiLight.color.lerp(_targetHemiSky, lLerp);
        hemiLight.groundColor.lerp(_targetHemiGround, lLerp);
        hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, preset.hemiIntensity, lLerp);

        _targetKey.setHex(preset.keyColor);
        keyLight.color.lerp(_targetKey, lLerp);
        keyLight.intensity = THREE.MathUtils.lerp(keyLight.intensity, preset.keyIntensity, lLerp);

        _targetRim.setHex(preset.rimColor);
        violetRim.color.lerp(_targetRim, lLerp);
        violetRim.intensity = THREE.MathUtils.lerp(violetRim.intensity, preset.rimIntensity, lLerp);

        _targetLamp.setHex(preset.lampColor);
        lampLight.color.lerp(_targetLamp, lLerp);
        lampLight.intensity = THREE.MathUtils.lerp(lampLight.intensity, preset.lampIntensity, lLerp);

        floater1.rotation.y = elapsed * 0.8;
        floater1.position.y = 1.55 + Math.sin(elapsed * 1.8) * 0.08;
        floater2.rotation.x = elapsed * 0.6;
        floater2.rotation.y = elapsed * 0.7;
        floater2.position.y = 1.72 + Math.cos(elapsed * 1.6) * 0.08;

        screenTick++;
        if (screenTick % (isSoftwareGl ? 2 : 3) === 0) {
          if (laptopCtx) {
            drawLaptopScreen(laptopCtx, elapsed);
            laptopTex.needsUpdate = true;
          }
          if (codeCtx) {
            drawMonitorScreen(codeCtx, elapsed);
            codeTex.needsUpdate = true;
          }
        }

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      visObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div id="workspace-3d" className="lg:col-span-7 flex flex-col gap-4">
      <div className="relative rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-dark-surface-container-lowest overflow-hidden">
        {/* Stage Wrapper */}
        <div
          ref={stageRef}
          className="w-full h-[320px] sm:h-[460px] lg:h-[520px] relative"
          aria-label="Interactive 3D miniature developer workspace. Drag to rotate, scroll to zoom, press 1 to 5 to focus objects, R to reset, or L to cycle lighting."
        >
          {/* Isolated WebGL canvas mount */}
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

          {webglUnavailable && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-dark-surface-container-lowest text-dark-on-surface">
              <p className="font-headline text-xl font-semibold">Interactive 3D Desk</p>
              <p className="mt-2 text-sm text-dark-on-surface-variant max-w-sm">
                WebGL is unavailable in this browser context. Use the object buttons below to explore our workspace stack.
              </p>
            </div>
          )}

          {/* Top Overlay Controls (solid surface — no backdrop-blur over WebGL) */}
          <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <span className="pointer-events-auto inline-flex items-center px-3 py-1.5 rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-mono text-xs whitespace-nowrap">
              Drag to orbit · Keys 1–5 inspect · L lighting
            </span>

            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => adjustZoom(-0.8)}
                aria-label="Zoom in"
                title="Zoom in"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-violet-accent transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => adjustZoom(0.8)}
                aria-label="Zoom out"
                title="Zoom out"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-violet-accent transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setAutoRotate((r) => !r)}
                aria-pressed={autoRotate}
                title={autoRotate ? 'Pause auto-orbit' : 'Start auto-orbit'}
                className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-full border font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  autoRotate
                    ? 'border-violet-accent bg-violet-accent text-white'
                    : 'border-dark-outline-variant bg-dark-surface-container text-dark-on-surface hover:border-violet-accent'
                }`}
              >
                {autoRotate ? (
                  <Pause className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Play className="w-3 h-3" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">Orbit</span>
              </button>
              <button
                type="button"
                onClick={resetCamera}
                className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full border border-dark-outline-variant bg-dark-surface-container text-dark-on-surface font-mono text-xs hover:border-orange-accent transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-accent whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Floating Object Inspector Card */}
          {selectedMeta && (
            <div
              role="region"
              aria-live="polite"
              className={`absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-auto sm:w-80 z-10 rounded-xl border ${
                selectedMeta.accent === 'orange' ? 'border-orange-accent' : 'border-violet-accent'
              } bg-dark-surface-container p-4 text-dark-on-surface`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] tracking-wider text-orange-accent">
                    {selectedMeta.tag}
                  </span>
                  <h3 className="font-title text-base font-bold text-dark-on-surface mt-0.5">
                    {selectedMeta.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close object inspector"
                  className="p-1 rounded-md text-dark-on-surface-variant hover:text-dark-on-surface transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <p className="font-body text-sm text-dark-on-surface-variant mt-1.5 leading-relaxed">
                {selectedMeta.desc}
              </p>
              <button
                type="button"
                onClick={() => onOpenProject(selectedMeta.relatedProject)}
                className="mt-3 inline-flex items-center gap-1 font-mono text-xs text-orange-accent hover:text-dark-on-surface transition-colors cursor-pointer"
              >
                <span>{selectedMeta.relatedProjectLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom Focus & Lighting Controls Bar */}
        <div className="border-t border-dark-outline-variant bg-dark-surface-container-low px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-xs text-dark-on-surface-variant mr-1 whitespace-nowrap">
              Inspect:
            </span>
            {WORKSPACE_OBJECTS.map((obj, idx) => {
              const isActive = selectedId === obj.id;
              return (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => focusObject(obj.id)}
                  title={`Press ${idx + 1} to focus ${obj.label}`}
                  className={`px-2.5 py-1.5 rounded-full border font-mono text-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? obj.accent === 'orange'
                        ? 'border-orange-accent bg-orange-accent text-dark-background font-bold'
                        : 'border-violet-accent bg-violet-accent text-white font-bold'
                      : `border-dark-outline-variant bg-dark-surface-container text-dark-on-surface ${
                          obj.accent === 'orange'
                            ? 'hover:border-orange-accent'
                            : 'hover:border-violet-accent'
                        }`
                  }`}
                >
                  <span className="hidden sm:inline">{obj.label}</span>
                  <span className="sm:hidden">{obj.mobileLabel}</span>
                </button>
              );
            })}
          </div>

          <div
            className="flex items-center gap-1 self-start sm:self-auto bg-dark-surface-container p-1 rounded-full border border-dark-outline-variant shrink-0"
            role="group"
            aria-label="3D desk lighting mode"
          >
            {(['studio', 'warm', 'violet'] as LightingMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={lightingMode === mode}
                onClick={() => setLightingMode(mode)}
                className={`px-2.5 py-1 rounded-full font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lightingMode === mode
                    ? mode === 'warm'
                      ? 'bg-orange-accent text-dark-background font-bold'
                      : 'bg-violet-accent text-white font-bold'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {LIGHTING_PRESETS[mode].label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
