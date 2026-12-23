import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowRight, Building2, CheckCircle2, ShieldCheck, Calculator, Zap } from 'lucide-react';
import { YantrikLogo } from './YantrikLogo';

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface BuildPart {
  mesh: THREE.Object3D;
  targetY: number;
  startY: number;
  delay: number;
  duration: number;
  mode: 'rise' | 'drop' | 'scaleY' | 'fade';
  baseScaleY: number;
}

interface PulseEdge {
  line: THREE.LineSegments;
  phase: number;
  speed: number;
  elevation: number;
}

const PHASE_LABELS: { threshold: number; text: string }[] = [
  { threshold: 0.0, text: 'Preparing blueprint grid & site plinth' },
  { threshold: 0.14, text: 'Casting podium foundation & reflecting pool' },
  { threshold: 0.28, text: 'Erecting glazed core & structural columns' },
  { threshold: 0.44, text: 'Locking primary beams & cantilevered slabs' },
  { threshold: 0.62, text: 'Installing curtain-wall glass & sky terraces' },
  { threshold: 0.8, text: 'Mounting bronze fins, pergola & roof crown' },
  { threshold: 0.96, text: 'Construction complete' },
];

function createTravertineTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#c8c3b8';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal stone striations
  for (let y = 0; y < 256; y += 2) {
    const shade = 185 + Math.floor(Math.sin(y * 0.19) * 10 + (Math.random() - 0.5) * 12);
    ctx.fillStyle = `rgb(${shade + 6}, ${shade + 2}, ${shade - 8})`;
    ctx.fillRect(0, y, 256, 2);
  }
  // Architectural panel seams
  ctx.strokeStyle = 'rgba(72, 78, 88, 0.28)';
  ctx.lineWidth = 1.5;
  for (let y = 0; y <= 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x <= 256; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function createCurtainGlassTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#0f2d52');
  grad.addColorStop(0.55, '#194978');
  grad.addColorStop(1, '#0b203a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle warm interior light bands to suggest lived-in architectural floors
  for (let row = 0; row < 4; row++) {
    const ry = row * 64;
    for (let col = 0; col < 4; col++) {
      const cx = col * 64;
      const lit = (row + col * 3) % 4 === 0 || (row === 1 && col === 2);
      if (lit) {
        const glow = ctx.createLinearGradient(cx, ry + 16, cx, ry + 56);
        glow.addColorStop(0, 'rgba(255, 224, 178, 0.22)');
        glow.addColorStop(1, 'rgba(255, 198, 128, 0.52)');
        ctx.fillStyle = glow;
        ctx.fillRect(cx + 4, ry + 10, 56, 48);
      } else {
        ctx.fillStyle = 'rgba(110, 210, 255, 0.08)';
        ctx.fillRect(cx + 4, ry + 6, 56, 24);
      }
    }
  }

  // Mullions and transoms
  ctx.fillStyle = '#091526';
  for (let x = 0; x <= 256; x += 64) {
    ctx.fillRect(x - 2, 0, 4, 256);
  }
  ctx.fillRect(0, 0, 256, 5);
  for (let y = 64; y < 256; y += 64) {
    ctx.fillRect(0, y - 1.5, 256, 3);
  }

  // Subtle diagonal sky sheen
  ctx.fillStyle = 'rgba(170, 232, 255, 0.09)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(140, 0);
  ctx.lineTo(60, 256);
  ctx.lineTo(0, 256);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function createTimberSoffitTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#8b6240';
  ctx.fillRect(0, 0, 256, 128);
  for (let x = 0; x < 256; x += 12) {
    const shade = 120 + Math.floor((Math.sin(x * 0.45) + 1) * 16);
    ctx.fillStyle = `rgb(${shade + 22}, ${Math.floor(shade * 0.72)}, ${Math.floor(shade * 0.46)})`;
    ctx.fillRect(x, 0, 10, 128);
    ctx.fillStyle = 'rgba(42, 24, 12, 0.55)';
    ctx.fillRect(x + 10, 0, 2, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

/**
 * Dedicated Split-Layout Cinematic 3D Welcome Homepage.
 * - Left panel: Brand identity, value proposition, static build progress, ENTER YANTRIK AI CTA.
 * - Right panel: Unobstructed interactive 3D architectural landmark showcase (zero overlapping UI).
 * - Animation plays once bottom-to-top and permanently locks in the completed state.
 *   No Rebuild/Replay button. Leaving and returning mounts fresh and plays again.
 */
export const CinematicIntro3D: React.FC<{
  onEnter: () => void;
  reducedMotion?: boolean;
}> = ({ onEnter, reducedMotion = false }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [complete, setComplete] = useState(false);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSw = detectSoftwareWebGL();
    const sysReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fastMode = reducedMotion || sysReduce;

    const width = Math.max(260, container.clientWidth);
    const height = Math.max(260, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050e22);
    scene.fog = new THREE.FogExp2(0x050e22, 0.0155);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 220);
    camera.position.set(22, 11.8, 25);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSw,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFallback(true);
      setComplete(true);
      setProgressPct(100);
      setPhaseIdx(PHASE_LABELS.length - 1);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSw ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSw;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAniso = isSw ? 1 : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSw;
    controls.dampingFactor = 0.06;
    controls.minDistance = 14;
    controls.maxDistance = 44;
    controls.maxPolarAngle = Math.PI / 2.04;
    controls.target.set(0, 5.4, 0);
    controls.enablePan = false;

    // 3-point warm/cool architectural showcase lighting
    const hemi = new THREE.HemisphereLight(0x9bd8ff, 0x0a1628, 0.72);
    scene.add(hemi);

    const warmKey = new THREE.DirectionalLight(0xffe1bd, 2.35);
    warmKey.position.set(20, 26, 18);
    warmKey.castShadow = !isSw;
    warmKey.shadow.mapSize.set(1024, 1024);
    warmKey.shadow.camera.left = -16;
    warmKey.shadow.camera.right = 16;
    warmKey.shadow.camera.top = 20;
    warmKey.shadow.camera.bottom = -6;
    warmKey.shadow.bias = -0.0005;
    warmKey.shadow.normalBias = 0.025;
    scene.add(warmKey);

    const coolRim = new THREE.DirectionalLight(0x21d4fd, 1.45);
    coolRim.position.set(-20, 14, -18);
    scene.add(coolRim);

    const blueUplight = new THREE.DirectionalLight(0x087bff, 0.85);
    blueUplight.position.set(0, -4, 14);
    scene.add(blueUplight);

    // Subtle ground glow inside lobby area
    const lobbyGlow = new THREE.PointLight(0xffcb88, 3.2, 12, 1.5);
    lobbyGlow.position.set(1.2, 1.8, 3.4);
    scene.add(lobbyGlow);

    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];
    const parts: BuildPart[] = [];
    const pulseEdges: PulseEdge[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geos.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      mats.push(m);
      return m;
    };

    const travertineTex = createTravertineTexture(maxAniso);
    const glassTex = createCurtainGlassTexture(maxAniso);
    const timberTex = createTimberSoffitTexture(maxAniso);
    textures.push(travertineTex, glassTex, timberTex);

    // Materials
    const stoneMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: travertineTex,
        color: 0xd9d4ca,
        roughness: 0.72,
        metalness: 0.08,
        envMapIntensity: 0.45,
      })
    );
    const darkConcreteMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1b2940,
        roughness: 0.65,
        metalness: 0.25,
        envMapIntensity: 0.55,
      })
    );
    const bronzeFinMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8f7356,
        roughness: 0.32,
        metalness: 0.78,
        envMapIntensity: 1.0,
      })
    );
    const titaniumMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8fa3b8,
        roughness: 0.28,
        metalness: 0.82,
        envMapIntensity: 1.1,
      })
    );
    const timberMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: timberTex,
        color: 0xc29368,
        roughness: 0.68,
        metalness: 0.05,
      })
    );
    const curtainGlassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        map: glassTex,
        color: 0x99d6ff,
        roughness: 0.14,
        metalness: 0.15,
        transmission: 0.0,
        transparent: true,
        opacity: 0.9,
        reflectivity: 0.9,
        envMapIntensity: 1.25,
        emissive: 0x092440,
        emissiveIntensity: 0.35,
      })
    );
    const railGlassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7fdcff,
        transparent: true,
        opacity: 0.32,
        roughness: 0.12,
        metalness: 0.25,
        emissive: 0x115e8c,
        emissiveIntensity: 0.35,
        depthWrite: false,
      })
    );
    const waterMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0e6b9c,
        roughness: 0.08,
        metalness: 0.65,
        emissive: 0x0c4f7a,
        emissiveIntensity: 0.55,
        envMapIntensity: 1.35,
      })
    );
    const planterSoilMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x26211c, roughness: 0.95, metalness: 0 })
    );
    const foliageMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0x2d6b58, roughness: 0.85, metalness: 0.02 })
    );
    const warmWindowMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffe4bd,
        emissive: 0xffb866,
        emissiveIntensity: 1.15,
        roughness: 0.3,
      })
    );
    const cyanStripMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x21d4fd,
        transparent: true,
        opacity: 0.92,
      })
    );

    const addPart = (
      mesh: THREE.Object3D,
      delay: number,
      duration: number,
      mode: BuildPart['mode'] = 'rise',
      offset = 2.6
    ) => {
      const targetY = mesh.position.y;
      parts.push({
        mesh,
        targetY,
        startY: mode === 'drop' ? targetY + offset : mode === 'rise' ? targetY - offset : targetY,
        delay,
        duration,
        mode,
        baseScaleY: mesh.scale.y,
      });
    };

    const addEdgePulse = (
      geo: THREE.BufferGeometry,
      parent: THREE.Object3D,
      x: number,
      y: number,
      z: number,
      elevation: number,
      color = 0x21d4fd,
      opacity = 0.72,
      speed = 1.0,
      phase = Math.random()
    ) => {
      const eGeo = trackGeo(new THREE.EdgesGeometry(geo));
      const eMat = trackMat(
        new THREE.LineBasicMaterial({ color, transparent: true, opacity })
      );
      const line = new THREE.LineSegments(eGeo, eMat);
      line.position.set(x, y, z);
      parent.add(line);
      pulseEdges.push({ line, phase, speed, elevation });
      return line;
    };

    // --- Architectural Blueprint Site ---
    const grid = new THREE.GridHelper(64, 44, 0x21d4fd, 0x0b264d);
    grid.position.y = -0.02;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.42;
    scene.add(grid);

    const outerRingGeo = trackGeo(new THREE.RingGeometry(12.6, 12.82, 96));
    const outerRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x21d4fd,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
      })
    );
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.01;
    scene.add(outerRing);

    const innerRingGeo = trackGeo(new THREE.RingGeometry(9.8, 9.9, 96));
    const innerRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x087bff,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
      })
    );
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.015;
    scene.add(innerRing);

    const buildingGroup = new THREE.Group();
    scene.add(buildingGroup);

    const addBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      delay: number,
      duration: number,
      options?: {
        mode?: BuildPart['mode'];
        edgeColor?: number;
        edgeOpacity?: number;
        castShadow?: boolean;
        receiveShadow?: boolean;
        offset?: number;
      }
    ) => {
      const geo = trackGeo(new THREE.BoxGeometry(w, h, d));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = options?.castShadow ?? !isSw;
      mesh.receiveShadow = options?.receiveShadow ?? !isSw;
      buildingGroup.add(mesh);
      addPart(mesh, delay, duration, options?.mode ?? 'rise', options?.offset ?? 1.8);

      if (options?.edgeOpacity !== 0) {
        const line = addEdgePulse(
          geo,
          buildingGroup,
          x,
          y,
          z,
          y / 14,
          options?.edgeColor ?? 0x21d4fd,
          options?.edgeOpacity ?? 0.52,
          0.85 + Math.random() * 0.55
        );
        addPart(line, delay, duration, options?.mode ?? 'rise', options?.offset ?? 1.8);
      }
      return mesh;
    };

    // 1. Podium & Landscape Terrace
    addBox(14.6, 0.42, 11.4, 0, 0.21, 0, darkConcreteMat, 0.05, 0.14, { edgeColor: 0x087bff, edgeOpacity: 0.72 });
    addBox(13.2, 0.34, 9.8, -0.3, 0.59, -0.2, stoneMat, 0.1, 0.14, { edgeColor: 0x21d4fd, edgeOpacity: 0.5 });

    // Front travertine steps
    for (let s = 0; s < 3; s++) {
      addBox(4.8, 0.12, 0.55, 1.3, 0.48 + s * 0.1, 4.9 - s * 0.32, stoneMat, 0.12 + s * 0.015, 0.1, {
        edgeOpacity: 0.25,
      });
    }

    // Reflecting water pool terrace (front-right)
    addBox(5.2, 0.14, 2.2, 3.8, 0.45, 4.15, waterMat, 0.14, 0.13, {
      edgeColor: 0x8cebff,
      edgeOpacity: 0.85,
      castShadow: false,
    });
    // Pool rim LED strip
    addBox(5.26, 0.05, 0.06, 3.8, 0.52, 5.26, cyanStripMat, 0.16, 0.12, { edgeOpacity: 0, castShadow: false });

    // Landscaped planters & stylized trees
    const addPlanterTree = (px: number, pz: number, h: number, delay: number) => {
      addBox(1.5, 0.36, 1.5, px, 0.6, pz, stoneMat, delay, 0.12, { edgeOpacity: 0.2 });
      addBox(1.26, 0.08, 1.26, px, 0.79, pz, planterSoilMat, delay + 0.01, 0.1, { edgeOpacity: 0 });
      const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.12, h * 0.55, 8));
      const trunk = new THREE.Mesh(trunkGeo, bronzeFinMat);
      trunk.position.set(px, 0.82 + h * 0.275, pz);
      trunk.castShadow = !isSw;
      buildingGroup.add(trunk);
      addPart(trunk, delay + 0.02, 0.12, 'scaleY');

      const crownGeo = trackGeo(new THREE.IcosahedronGeometry(0.56, 1));
      const crown = new THREE.Mesh(crownGeo, foliageMat);
      crown.scale.set(1.05, 0.82, 1.05);
      crown.position.set(px, 0.85 + h * 0.68, pz);
      crown.castShadow = !isSw;
      buildingGroup.add(crown);
      addPart(crown, delay + 0.04, 0.12, 'drop', 0.9);
    };
    addPlanterTree(-5.6, 3.8, 1.9, 0.18);
    addPlanterTree(-5.8, -3.5, 1.7, 0.2);
    addPlanterTree(5.8, -3.6, 1.8, 0.22);

    // 2. Vertical Glazed Stair & Elevator Core Spine (rear-left structural anchor)
    const coreH = 13.8;
    addBox(2.5, coreH, 2.7, -3.6, 0.76 + coreH / 2, -1.8, darkConcreteMat, 0.2, 0.26, {
      mode: 'scaleY',
      edgeColor: 0x21d4fd,
      edgeOpacity: 0.78,
    });
    // Vertical glazed slit on core front face
    addBox(0.72, coreH - 0.8, 0.12, -3.6, 0.76 + coreH / 2, -0.42, cyanStripMat, 0.34, 0.24, {
      mode: 'scaleY',
      edgeOpacity: 0,
      castShadow: false,
    });
    // Core crown collar
    addBox(2.8, 0.3, 3.0, -3.6, 0.76 + coreH + 0.15, -1.8, titaniumMat, 0.78, 0.12, {
      mode: 'drop',
      edgeColor: 0x8cebff,
      edgeOpacity: 0.82,
    });

    // 3. Asymmetric Contemporary Multi-Level Floors (6 levels)
    const levels = [
      // Level 0: Double-height Lobby & Podium Wing
      { x: 0.6, z: -0.2, w: 9.2, d: 6.4, h: 2.35, soffit: true, canopy: true },
      // Level 1: Wide Podium Deck
      { x: 0.4, z: -0.35, w: 9.6, d: 6.8, h: 1.9, soffit: false, terraceRail: 'front' as const },
      // Level 2: Cantilevered Left Sky-Deck
      { x: -0.4, z: 0.15, w: 9.8, d: 5.8, h: 1.9, soffit: true, terraceRail: 'all' as const },
      // Level 3: Recessed Mid-Tower
      { x: 0.55, z: -0.45, w: 7.8, d: 5.4, h: 1.85, soffit: false, terraceRail: 'left' as const },
      // Level 4: Right-Shifted Executive Cantilever
      { x: 1.15, z: -0.25, w: 7.6, d: 5.2, h: 1.85, soffit: true, terraceRail: 'front' as const },
      // Level 5: Penthouse Pavilion
      { x: 0.8, z: -0.5, w: 5.8, d: 4.5, h: 1.95, soffit: true, terraceRail: 'all' as const },
    ];

    let curY = 0.76;
    const levelYs: number[] = [];

    levels.forEach((lv, i) => {
      levelYs.push(curY);
      const tStart = 0.24 + i * 0.082;
      const glassW = lv.w - 0.72;
      const glassD = lv.d - 0.72;

      // Perimeter structural columns
      const colOffsets: [number, number][] = [
        [-lv.w / 2 + 0.35, -lv.d / 2 + 0.35],
        [lv.w / 2 - 0.35, -lv.d / 2 + 0.35],
        [-lv.w / 2 + 0.35, lv.d / 2 - 0.35],
        [lv.w / 2 - 0.35, lv.d / 2 - 0.35],
        [0, lv.d / 2 - 0.35],
        [0, -lv.d / 2 + 0.35],
      ];
      colOffsets.forEach(([ox, oz]) => {
        addBox(0.28, lv.h - 0.24, 0.28, lv.x + ox, curY + (lv.h - 0.24) / 2, lv.z + oz, titaniumMat, tStart, 0.14, {
          mode: 'scaleY',
          edgeColor: 0x087bff,
          edgeOpacity: 0.45,
        });
      });

      // Floor / Ceiling Slab (travertine fascia + optional warm timber soffit underneath)
      const slabY = curY + lv.h - 0.14;
      addBox(lv.w + 0.45, 0.28, lv.d + 0.45, lv.x, slabY, lv.z, stoneMat, tStart + 0.08, 0.13, {
        mode: 'drop',
        edgeColor: 0x21d4fd,
        edgeOpacity: 0.65,
        offset: 1.4,
      });

      if (lv.soffit) {
        addBox(lv.w + 0.28, 0.06, lv.d + 0.28, lv.x, slabY - 0.16, lv.z, timberMat, tStart + 0.09, 0.11, {
          mode: 'drop',
          edgeOpacity: 0,
          offset: 1.2,
          castShadow: false,
        });
      }

      // Recessed electric-blue architectural fascia light line along front edge
      addBox(lv.w + 0.46, 0.05, 0.06, lv.x, slabY - 0.06, lv.z + lv.d / 2 + 0.23, cyanStripMat, tStart + 0.11, 0.12, {
        edgeOpacity: 0,
        castShadow: false,
      });

      // Curtain-wall recessed glass volume
      const glassMatClone = curtainGlassMat;
      addBox(glassW, lv.h - 0.28, glassD, lv.x, curY + (lv.h - 0.28) / 2, lv.z, glassMatClone, tStart + 0.1, 0.16, {
        mode: 'rise',
        edgeColor: 0x8cebff,
        edgeOpacity: 0.42,
        offset: 0.85,
      });

      // Warm lit interior floor core band for realistic architectural depth
      addBox(glassW * 0.68, lv.h * 0.42, glassD * 0.56, lv.x, curY + lv.h * 0.36, lv.z, warmWindowMat, tStart + 0.11, 0.15, {
        edgeOpacity: 0,
        castShadow: false,
      });

      // Chamfered vertical bronze facade fins along front & side facades
      const finCount = i <= 1 ? 5 : 4;
      for (let f = 0; f < finCount; f++) {
        const fx = lv.x - glassW / 2 + 0.4 + (f / Math.max(1, finCount - 1)) * (glassW - 0.8);
        addBox(0.11, lv.h - 0.26, 0.28, fx, curY + (lv.h - 0.26) / 2, lv.z + glassD / 2 + 0.11, bronzeFinMat, tStart + 0.13, 0.13, {
          mode: 'scaleY',
          edgeOpacity: 0.16,
        });
      }

      // Balcony glass railings & metallic top handrail
      const addRailing = (rx: number, rz: number, rw: number, rd: number) => {
        const rY = curY + 0.44;
        addBox(rw, 0.66, rd, rx, rY, rz, railGlassMat, tStart + 0.15, 0.12, {
          mode: 'rise',
          edgeColor: 0x8cebff,
          edgeOpacity: 0.5,
          castShadow: false,
          offset: 0.5,
        });
        addBox(
          rw > rd ? rw + 0.04 : 0.08,
          0.06,
          rd > rw ? rd + 0.04 : 0.08,
          rx,
          rY + 0.35,
          rz,
          titaniumMat,
          tStart + 0.16,
          0.11,
          { edgeOpacity: 0, castShadow: false }
        );
      };
      if (lv.terraceRail === 'front' || lv.terraceRail === 'all') {
        addRailing(lv.x, lv.z + lv.d / 2 + 0.16, lv.w + 0.34, 0.06);
      }
      if (lv.terraceRail === 'left' || lv.terraceRail === 'all') {
        addRailing(lv.x - lv.w / 2 - 0.16, lv.z, 0.06, lv.d + 0.26);
      }
      if (lv.terraceRail === 'all') {
        addRailing(lv.x + lv.w / 2 + 0.16, lv.z, 0.06, lv.d + 0.26);
      }

      // Entrance lobby doors & cantilevered steel-and-glass canopy on Level 0
      if (lv.canopy) {
        addBox(2.4, 1.82, 0.14, 1.3, curY + 0.91, lv.z + glassD / 2 + 0.06, warmWindowMat, tStart + 0.14, 0.12, {
          edgeColor: 0x21d4fd,
          edgeOpacity: 0.6,
          castShadow: false,
        });
        addBox(0.1, 1.86, 0.16, 1.3, curY + 0.93, lv.z + glassD / 2 + 0.09, bronzeFinMat, tStart + 0.15, 0.1, {
          edgeOpacity: 0,
        });
        // Cantilevered canopy slab
        addBox(4.8, 0.14, 2.35, 1.3, curY + 2.15, lv.z + glassD / 2 + 1.12, darkConcreteMat, tStart + 0.17, 0.14, {
          mode: 'drop',
          edgeColor: 0x21d4fd,
          edgeOpacity: 0.85,
          offset: 1.0,
        });
        // Diagonal canopy V-struts
        [-1.6, 1.6].forEach((sx) => {
          const strutGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 2.35, 8));
          const strut = new THREE.Mesh(strutGeo, titaniumMat);
          strut.position.set(1.3 + sx, curY + 1.1, lv.z + glassD / 2 + 1.4);
          strut.rotation.x = 0.26;
          buildingGroup.add(strut);
          addPart(strut, tStart + 0.16, 0.12, 'scaleY');
        });
      }

      curY += lv.h;
    });

    // 4. Rooftop Sky-Garden Pergola, Sculpted Wing Crown & Illuminated Spire
    const roofY = curY;
    // Sky-garden pergola beams over penthouse front deck
    for (let p = 0; p < 5; p++) {
      addBox(0.18, 0.22, 4.9, -1.2 + p * 1.1, roofY + 0.72, -0.4, bronzeFinMat, 0.74, 0.13, {
        mode: 'drop',
        edgeOpacity: 0.35,
      });
    }
    // Pergola side support columns
    [-1.4, 3.2].forEach((px) => {
      addBox(0.22, 0.72, 0.22, px, roofY + 0.36, 1.75, titaniumMat, 0.72, 0.12, { mode: 'scaleY', edgeOpacity: 0.3 });
    });

    // Sweeping angled architectural crown roof wing
    const crownWingGeo = trackGeo(new THREE.BoxGeometry(7.2, 0.32, 5.6));
    const crownWing = new THREE.Mesh(crownWingGeo, darkConcreteMat);
    crownWing.position.set(0.95, roofY + 1.15, -0.5);
    crownWing.rotation.z = -0.055;
    crownWing.castShadow = !isSw;
    buildingGroup.add(crownWing);
    addPart(crownWing, 0.79, 0.14, 'drop', 2.0);
    const wingLine = addEdgePulse(crownWingGeo, buildingGroup, 0.95, roofY + 1.15, -0.5, 0.94, 0x8cebff, 0.92, 1.25);
    wingLine.rotation.z = -0.055;
    addPart(wingLine, 0.79, 0.14, 'drop', 2.0);

    // Rooftop luminous edge strip
    addBox(7.22, 0.06, 0.08, 0.95, roofY + 1.0, 2.31, cyanStripMat, 0.82, 0.12, {
      edgeOpacity: 0,
      castShadow: false,
    });

    // Twin illuminated architectural spire masts on core
    const addSpire = (sx: number, sz: number, sh: number, delay: number) => {
      const geo = trackGeo(new THREE.CylinderGeometry(0.035, 0.09, sh, 10));
      const spire = new THREE.Mesh(geo, titaniumMat);
      spire.position.set(sx, 0.76 + coreH + 0.3 + sh / 2, sz);
      buildingGroup.add(spire);
      addPart(spire, delay, 0.14, 'scaleY');

      const tipGeo = trackGeo(new THREE.SphereGeometry(0.11, 12, 12));
      const tipMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x8cebff }));
      const tip = new THREE.Mesh(tipGeo, tipMat);
      tip.position.set(sx, 0.76 + coreH + 0.3 + sh + 0.08, sz);
      buildingGroup.add(tip);
      addPart(tip, delay + 0.04, 0.1, 'fade');
    };
    addSpire(-3.3, -1.8, 3.1, 0.83);
    addSpire(-3.95, -2.0, 2.1, 0.85);

    // Diagonal lightning energy bracing along the tall vertical core side
    const bracePts: number[] = [];
    for (let i = 0; i < 6; i++) {
      const y0 = 0.8 + i * 2.15;
      const y1 = y0 + 2.15;
      bracePts.push(-4.88, y0, -3.15, -4.88, y1, -0.45);
      bracePts.push(-4.88, y0, -0.45, -4.88, y1, -3.15);
    }
    const braceGeo = trackGeo(new THREE.BufferGeometry());
    braceGeo.setAttribute('position', new THREE.Float32BufferAttribute(bracePts, 3));
    const braceMat = trackMat(
      new THREE.LineBasicMaterial({ color: 0x21d4fd, transparent: true, opacity: 0.78 })
    );
    const braces = new THREE.LineSegments(braceGeo, braceMat);
    buildingGroup.add(braces);
    addPart(braces, 0.42, 0.3, 'scaleY');
    pulseEdges.push({ line: braces, phase: 0.15, speed: 1.7, elevation: 0.5 });

    // Ambient floating blueprint particles
    const pCount = 96;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 34;
      pPos[i * 3 + 1] = Math.random() * 19 + 0.6;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 34;
    }
    const pGeo = trackGeo(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = trackMat(
      new THREE.PointsMaterial({ color: 0x8cebff, size: 0.12, transparent: true, opacity: 0.48 })
    );
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Subtle upward laser scan ring during construction (fades out once completed)
    const scanRingGeo = trackGeo(new THREE.RingGeometry(8.1, 8.35, 64));
    const scanRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x21d4fd,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
    );
    const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
    scanRing.rotation.x = -Math.PI / 2;
    scene.add(scanRing);

    const onResize = () => {
      const w = Math.max(240, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const buildDuration = fastMode ? 450 : 5200;
    const startTime = performance.now();
    let elapsed = 0;
    let lastTime = performance.now();
    let lastUiPct = -1;
    let lastPhase = -1;
    let finishedLocked = false;
    let userDragging = false;
    let frameId = 0;
    let disposed = false;

    const onPointerDown = () => {
      userDragging = true;
    };
    const onPointerUp = () => {
      userDragging = false;
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const applyParts = (norm: number) => {
      for (let i = 0; i < parts.length; i++) {
        const pt = parts[i];
        const raw = (norm - pt.delay) / pt.duration;
        const p = Math.max(0, Math.min(1, raw));
        const ease = 1 - Math.pow(1 - p, 3);
        pt.mesh.visible = p > 0.005;
        if (pt.mode === 'scaleY') {
          pt.mesh.scale.y = Math.max(0.01, pt.baseScaleY * ease);
        } else if (pt.mode === 'fade') {
          pt.mesh.scale.setScalar(0.2 + 0.8 * ease);
        } else {
          pt.mesh.position.y = pt.startY + (pt.targetY - pt.startY) * ease;
        }
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Once completed, permanently stay at norm = 1 (never restarts automatically)
      const norm = finishedLocked ? 1 : Math.min(1, (now - startTime) / buildDuration);
      if (norm >= 1 && !finishedLocked) {
        finishedLocked = true;
        applyParts(1);
        setProgressPct(100);
        setPhaseIdx(PHASE_LABELS.length - 1);
        setComplete(true);
      } else if (!finishedLocked) {
        applyParts(norm);
        const pct = Math.round(norm * 100);
        if (pct !== lastUiPct) {
          lastUiPct = pct;
          setProgressPct(pct);
        }
        let nextPhase = 0;
        for (let i = PHASE_LABELS.length - 1; i >= 0; i--) {
          if (norm >= PHASE_LABELS[i].threshold) {
            nextPhase = i;
            break;
          }
        }
        if (nextPhase !== lastPhase) {
          lastPhase = nextPhase;
          setPhaseIdx(nextPhase);
        }
      }

      // Scan ring rises during build and fades away cleanly once finished
      if (!finishedLocked) {
        scanRing.visible = true;
        scanRing.position.y = 0.25 + norm * 14.5;
        scanRingMat.opacity = Math.sin(norm * Math.PI) * 0.55;
      } else {
        scanRing.visible = false;
      }

      // Smooth upward cyan/electric-blue lightning energy pulses along structural edges
      if (!fastMode) {
        for (let i = 0; i < pulseEdges.length; i++) {
          const pe = pulseEdges[i];
          const lm = pe.line.material as THREE.LineBasicMaterial;
          const travel = Math.sin(elapsed * 3.1 * pe.speed - pe.elevation * 5.2 + pe.phase * 8);
          if (travel > 0.72) {
            lm.color.setHex(0x8cebff);
            lm.opacity = 0.96;
          } else if (travel > 0.25) {
            lm.color.setHex(0x21d4fd);
            lm.opacity = 0.62;
          } else {
            lm.color.setHex(0x087bff);
            lm.opacity = 0.28;
          }
        }
        particles.rotation.y += dt * 0.028;
        outerRing.rotation.z += dt * 0.035;
      }

      // Smooth showcase camera orbit (never fights user drag)
      if (!userDragging && !fastMode) {
        const angle = elapsed * 0.13 + 0.65;
        const radius = finishedLocked ? 25.5 : 27.5 - norm * 2.0;
        const targetCamX = Math.sin(angle) * radius;
        const targetCamZ = Math.cos(angle) * radius;
        const targetCamY = finishedLocked ? 10.6 + Math.sin(elapsed * 0.35) * 0.7 : 9.4 + norm * 1.4;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 2.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 2.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 2.2, dt);
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSw) {
        frameId = window.setTimeout(tick, 90);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      className="fixed inset-0 z-[95] bg-[#06132B] overflow-y-auto lg:overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(circle at 75% 42%, rgba(8, 123, 255, 0.14), transparent 52%), radial-gradient(circle at 18% 18%, rgba(33, 212, 253, 0.1), transparent 44%)',
      }}
    >
      {/* Subtle architectural blueprint background lines */}
      <div className="pointer-events-none absolute inset-0 engineering-grid opacity-30" />

      <div className="relative z-10 w-full min-h-full lg:h-full max-w-[1480px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 p-5 sm:p-8 lg:p-10 items-center">
        {/* LEFT SIDE: Clear, unobstructed introduction & CTA */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-5 flex flex-col justify-center gap-5 lg:pr-4"
        >
          <div className="flex items-center gap-3">
            <YantrikLogo size={48} />
            <div>
              <p className="text-xl sm:text-2xl font-bold tracking-wider text-[#F4FAFF] leading-none">
                YANTRIK <span className="text-[#21D4FD]">AI</span>
              </p>
              <p className="text-[11px] font-mono text-[#8CEBFF] tracking-wider uppercase mt-1">
                Engineering Intelligence. Building Tomorrow.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <p className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#21D4FD]">
              <Zap className="w-3.5 h-3.5 shrink-0" />
              Architectural Intelligence Platform
            </p>
            <h1 className="text-3xl sm:text-4xl xl:text-[46px] font-extrabold tracking-tight text-[#F4FAFF] leading-[1.08]">
              Build From{' '}
              <span className="bg-gradient-to-r from-[#21D4FD] via-[#60A5FA] to-[#8CEBFF] bg-clip-text text-transparent">
                Blueprint to Reality
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[#B6D0E8] leading-relaxed max-w-lg">
              Plan projects, inspect construction safety and structural cracks with AI, design interactive 3D
              interiors in five curated styles, and calculate real INR budgets inside one unified studio.
            </p>
          </div>

          {/* Static Build Progress Readout (no pulsating dots) */}
          <div className="rounded-xl border border-[#21D4FD]/30 bg-[#0A1F3D]/85 p-4 space-y-2.5 max-w-lg">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#8CEBFF]">
                {complete ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Building2 className="w-3.5 h-3.5 text-[#21D4FD] shrink-0" />
                )}
                {PHASE_LABELS[phaseIdx]?.text}
              </span>
              <span className="text-xs font-mono font-bold text-[#F4FAFF] tabular-nums shrink-0">
                {progressPct}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-[#06132B] overflow-hidden border border-[#21D4FD]/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#087BFF] to-[#21D4FD] transition-all duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Compact capability highlights */}
          <div className="flex flex-wrap gap-2 max-w-lg">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#21D4FD]/25 bg-[#081A36] text-[11px] font-mono text-[#D6E8F8]">
              <Building2 className="w-3.5 h-3.5 text-[#21D4FD]" /> 3D Twin & Interiors
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#21D4FD]/25 bg-[#081A36] text-[11px] font-mono text-[#D6E8F8]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#21D4FD]" /> CISA Safety Scanners
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#21D4FD]/25 bg-[#081A36] text-[11px] font-mono text-[#D6E8F8]">
              <Calculator className="w-3.5 h-3.5 text-[#21D4FD]" /> INR Cost Engine
            </span>
          </div>

          <div className="pt-1 flex items-center gap-4">
            <button
              type="button"
              onClick={onEnter}
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#087BFF] to-[#21D4FD] text-[#050A14] font-bold text-sm tracking-wide shadow-[0_0_28px_rgba(33,212,253,0.38)] hover:brightness-110 transition-all cursor-pointer"
            >
              <span>ENTER YANTRIK AI</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </motion.div>

        {/* RIGHT SIDE: Dedicated unobstructed 3D Building Viewport */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-7 flex items-center justify-center"
        >
          <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[calc(100vh-80px)] lg:max-h-[760px] rounded-2xl border border-[#21D4FD]/30 bg-[#050E22] overflow-hidden shadow-[0_0_64px_rgba(8,123,255,0.16)]">
            {webglFallback ? (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#06132B] engineering-grid p-8 text-center">
                <Building2 className="w-12 h-12 text-[#21D4FD] mb-3" />
                <p className="text-sm font-mono text-[#8CEBFF] uppercase tracking-wider mb-1">
                  Interactive 3D Preview Unavailable
                </p>
                <p className="text-xs text-[#94A9BF] max-w-sm">
                  WebGL is disabled or unsupported in this browser. Click Enter YANTRIK AI to access the full
                  platform.
                </p>
              </div>
            ) : (
              <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
