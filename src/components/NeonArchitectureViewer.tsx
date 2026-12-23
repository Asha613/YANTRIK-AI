import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Maximize2, Minimize2 } from 'lucide-react';
import {
  ArchitectureViewMode,
  BalconyStyle,
  BuildingModelId,
  InteriorRoomId,
  InteriorStyleId,
  RoofStyle,
} from '../types/yantrik';
import {
  BuiltNeonScene,
  StructuralComponentFilter,
  buildNeonBuilding,
  buildNeonInteriorRoom,
  getModeAppearance,
} from '../lib/neonArchitectureEngine';

export type CameraPreset = 'iso' | 'front' | 'side' | 'top';

export interface NeonArchitectureViewerProps {
  kind?: 'building' | 'interior';
  modelId?: BuildingModelId;
  floors?: number;
  widthM?: number;
  depthM?: number;
  exteriorColor?: string;
  roofStyle?: RoofStyle;
  balconyStyle?: BalconyStyle;
  // Interior props
  roomId?: InteriorRoomId;
  variantId?: string;
  interiorStyle?: InteriorStyleId;
  wallColor?: string;
  backWallColor?: string;
  leftWallColor?: string;
  rightWallColor?: string;
  ceilingColor?: string;
  paintFinish?: string;
  floorColor?: string;
  floorMaterial?: string;
  lightingMood?: 'Cool Cyber' | 'Warm Ambient' | 'Daylight Neutral';
  lightingFixture?: string;
  ceilingDesign?: string;
  curtainsEnabled?: boolean;
  curtainColor?: string;
  decorEnabled?: boolean;
  furnitureLayout?: 'Compact' | 'Balanced' | 'Spacious';
  // Common display controls
  viewMode?: ArchitectureViewMode;
  selectedFloor?: number | null;
  highlightComponent?: StructuralComponentFilter;
  explodedAmount?: number;
  autoRotate?: boolean;
  showScanLine?: boolean;
  interactive?: boolean;
  compact?: boolean;
  cameraPreset?: CameraPreset;
  assemblyKey?: number; // Increment to replay lightning assembly sequence
  allowFullscreen?: boolean;
  className?: string;
  onFloorCountChange?: (count: number) => void;
  onPartHover?: (label: string | null) => void;
}

const _pointer = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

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

export const NeonArchitectureViewer: React.FC<NeonArchitectureViewerProps> = ({
  kind = 'building',
  modelId = 'independent_house',
  floors,
  widthM,
  depthM,
  exteriorColor = '#1e60a8',
  roofStyle,
  balconyStyle,
  roomId = 'living',
  variantId,
  interiorStyle = 'Modern',
  wallColor = '#e8f1fb',
  backWallColor,
  leftWallColor,
  rightWallColor,
  ceilingColor,
  paintFinish,
  floorColor = '#cbd5e1',
  floorMaterial,
  lightingMood = 'Cool Cyber',
  lightingFixture,
  ceilingDesign,
  curtainsEnabled,
  curtainColor,
  decorEnabled,
  furnitureLayout = 'Balanced',
  viewMode = 'neon',
  selectedFloor = null,
  highlightComponent = 'all',
  explodedAmount = 0,
  autoRotate = true,
  showScanLine = true,
  interactive = true,
  compact = false,
  cameraPreset = 'iso',
  assemblyKey = 0,
  allowFullscreen = false,
  className = '',
  onFloorCountChange,
  onPartHover,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [webglError, setWebglError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const propsRef = useRef({
    kind,
    modelId,
    floors,
    widthM,
    depthM,
    exteriorColor,
    roofStyle,
    balconyStyle,
    roomId,
    variantId,
    interiorStyle,
    wallColor,
    backWallColor,
    leftWallColor,
    rightWallColor,
    ceilingColor,
    paintFinish,
    floorColor,
    floorMaterial,
    lightingMood,
    lightingFixture,
    ceilingDesign,
    curtainsEnabled,
    curtainColor,
    decorEnabled,
    furnitureLayout,
    viewMode,
    selectedFloor,
    highlightComponent,
    explodedAmount,
    autoRotate,
    showScanLine,
    cameraPreset,
  });
  propsRef.current = {
    kind,
    modelId,
    floors,
    widthM,
    depthM,
    exteriorColor,
    roofStyle,
    balconyStyle,
    roomId,
    variantId,
    interiorStyle,
    wallColor,
    backWallColor,
    leftWallColor,
    rightWallColor,
    ceilingColor,
    paintFinish,
    floorColor,
    floorMaterial,
    lightingMood,
    lightingFixture,
    ceilingDesign,
    curtainsEnabled,
    curtainColor,
    decorEnabled,
    furnitureLayout,
    viewMode,
    selectedFloor,
    highlightComponent,
    explodedAmount,
    autoRotate,
    showScanLine,
    cameraPreset,
  };

  const cbRef = useRef({ onFloorCountChange, onPartHover });
  cbRef.current = { onFloorCountChange, onPartHover };

  const rebuildRef = useRef<(() => void) | null>(null);
  const setCamPresetRef = useRef<((p: CameraPreset) => void) | null>(null);
  const replayAssemblyRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = Math.max(180, container.clientWidth);
    const height = Math.max(160, container.clientHeight);

    const scene = new THREE.Scene();
    const initMode = getModeAppearance(propsRef.current.viewMode);
    scene.background = new THREE.Color(initMode.bgHex);
    scene.fog = new THREE.FogExp2(initMode.bgHex, initMode.fogDensity);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 220);
    camera.position.set(16, 11, 18);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const hemiLight = new THREE.HemisphereLight(0x8cebff, 0x050a14, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0x21d4fd, 1.85);
    keyLight.position.set(20, 28, 16);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x087bff, 1.4);
    rimLight.position.set(-18, 12, -16);
    scene.add(rimLight);

    // Signature blueprint grid + energy ring
    const grid = new THREE.GridHelper(46, 30, 0x21d4fd, 0x0b264d);
    grid.position.y = -0.36;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.44;
    scene.add(grid);

    const ringGeo = new THREE.RingGeometry(10.6, 10.85, 72);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x21d4fd,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.34;
    scene.add(ring);

    // Electric-blue floating energy particles
    const pCount = compact ? 42 : 110;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 32;
      pPos[i * 3 + 1] = Math.random() * 17 + 0.3;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x8cebff, size: 0.13, transparent: true, opacity: 0.55 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enabled = interactive;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl && !reduceMotion && propsRef.current.autoRotate;
    controls.autoRotateSpeed = 0.85;
    controls.minDistance = 6.5;
    controls.maxDistance = 48;
    controls.maxPolarAngle = Math.PI / 2.02;

    let currentScene: BuiltNeonScene | null = null;
    let assemblyStart = performance.now();
    let assemblyDuration = reduceMotion ? 0 : 1250;
    let hoveredMesh: THREE.Mesh | null = null;

    const disposeScene = () => {
      if (!currentScene) return;
      scene.remove(currentScene.group);
      currentScene.disposables.geometries.forEach((g) => g.dispose());
      currentScene.disposables.materials.forEach((m) => m.dispose());
      currentScene.disposables.textures?.forEach((t) => t.dispose());
      currentScene = null;
      hoveredMesh = null;
    };

    const applyCameraPreset = (preset: CameraPreset) => {
      if (!currentScene) return;
      const isRoom = propsRef.current.kind === 'interior';
      const targetY = isRoom ? 1.5 : Math.max(2.6, currentScene.maxHeight * 0.42);
      const dist = isRoom ? 11.2 : Math.max(14.5, currentScene.maxHeight * 1.42 + 6.5);
      controls.target.set(0, targetY, 0);
      if (preset === 'front') {
        camera.position.set(0, targetY + dist * 0.12, dist);
      } else if (preset === 'side') {
        camera.position.set(dist, targetY + dist * 0.15, 0.2);
      } else if (preset === 'top') {
        camera.position.set(0.2, targetY + dist * 1.15, dist * 0.25);
      } else {
        camera.position.set(dist * 0.82, targetY + dist * (isRoom ? 0.48 : 0.36), dist * 0.92);
      }
      controls.update();
    };

    const buildNow = () => {
      disposeScene();
      const p = propsRef.current;
      if (p.kind === 'interior') {
        currentScene = buildNeonInteriorRoom({
          roomId: p.roomId,
          variantId: p.variantId,
          style: p.interiorStyle,
          wallColor: p.wallColor,
          backWallColor: p.backWallColor,
          leftWallColor: p.leftWallColor,
          rightWallColor: p.rightWallColor,
          ceilingColor: p.ceilingColor,
          paintFinish: p.paintFinish,
          floorColor: p.floorColor,
          floorMaterial: p.floorMaterial,
          lightingFixture: p.lightingFixture,
          ceilingDesign: p.ceilingDesign,
          curtainsEnabled: p.curtainsEnabled,
          curtainColor: p.curtainColor,
          decorEnabled: p.decorEnabled,
          furnitureLayout: p.furnitureLayout,
        });
      } else {
        currentScene = buildNeonBuilding(p.modelId, {
          floors: p.floors,
          widthM: p.widthM,
          depthM: p.depthM,
          exteriorColor: p.exteriorColor,
          roofStyle: p.roofStyle,
          balconyStyle: p.balconyStyle,
        });
      }
      scene.add(currentScene.group);
      cbRef.current.onFloorCountChange?.(currentScene.floors.length);
      applyCameraPreset(p.cameraPreset);
      assemblyStart = performance.now();
    };

    rebuildRef.current = buildNow;
    setCamPresetRef.current = applyCameraPreset;
    replayAssemblyRef.current = () => {
      assemblyStart = performance.now();
      assemblyDuration = reduceMotion ? 0 : 1550;
    };

    buildNow();

    // Throttled raycaster hover highlight
    let lastCast = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || !currentScene) return;
      const now = performance.now();
      if (now - lastCast < 65) return;
      lastCast = now;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.layers.set(1);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(currentScene.group.children, true);
      const hit = hits.find((h) => h.object instanceof THREE.Mesh && h.object.userData?.label);
      hoveredMesh = hit ? (hit.object as THREE.Mesh) : null;
      const label = hoveredMesh ? String(hoveredMesh.userData.label) : null;
      setHoverLabel(label);
      cbRef.current.onPartHover?.(label);
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      const w = Math.max(180, container.clientWidth);
      const h = Math.max(160, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 85);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) frameId = window.setTimeout(poll, 8);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 8);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const s = propsRef.current;
      const modeStyle = getModeAppearance(s.viewMode);

      // Update atmosphere & lighting mood
      (scene.background as THREE.Color).lerp(new THREE.Color(modeStyle.bgHex), 1 - Math.exp(-5 * dt));
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scene.background as THREE.Color);
        scene.fog.density = modeStyle.fogDensity;
      }

      if (s.kind === 'interior') {
        keyLight.color.setHex(
          s.lightingMood === 'Warm Ambient'
            ? 0xffd2a1
            : s.lightingMood === 'Daylight Neutral'
            ? 0xf4faff
            : 0x21d4fd
        );
        keyLight.intensity = s.lightingMood === 'Daylight Neutral' ? 2.15 : 1.75;
      } else {
        keyLight.color.setHex(s.viewMode === 'realistic' ? 0xfff5e4 : 0x21d4fd);
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, s.viewMode === 'realistic' ? 2.25 : 1.8, 5, dt);
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, s.viewMode === 'realistic' ? 1.4 : 0.85, 5, dt);
      }

      controls.autoRotate = !isSoftwareGl && !reduceMotion && s.autoRotate;
      controls.update();

      if (currentScene) {
        const prog = assemblyDuration === 0 ? 1 : Math.min(1, (now - assemblyStart) / assemblyDuration);

        // Animated floor assembly & exploded view
        const count = currentScene.floors.length;
        currentScene.floors.forEach((fg, idx) => {
          const floorStart = (idx / Math.max(1, count)) * 0.65;
          const localP = Math.max(0, Math.min(1, (prog - floorStart) / 0.35));
          const ease = 1 - Math.pow(1 - localP, 3);
          fg.visible = localP > 0.01;
          const baseY = currentScene!.floorBaseYs[idx] || 0;
          const targetY = baseY + idx * s.explodedAmount * 2.05;
          const dropOffset = (1 - ease) * -1.4;
          fg.position.y = THREE.MathUtils.damp(fg.position.y, targetY + dropOffset, 8, dt);
          fg.scale.setScalar(0.94 + 0.06 * ease);
        });

        // Scanning beam
        currentScene.scanPlane.visible = s.showScanLine && modeStyle.scanAllowed;
        if (currentScene.scanPlane.visible) {
          const span = currentScene.maxHeight * (1 + s.explodedAmount * 0.65);
          currentScene.scanPlane.position.y = 0.2 + ((Math.sin(elapsed * 0.9) + 1) / 2) * span;
        }

        // Meshes styling for mode / floor isolation / component filter / hover glow
        (['column', 'beam', 'slab', 'facade', 'roof'] as const).forEach((type) => {
          const list = currentScene!.meshesByType[type];
          for (let i = 0; i < list.length; i++) {
            const mesh = list[i];
            const mat = mesh.material as THREE.MeshStandardMaterial;
            const floorIdx = mesh.userData.floorIndex as number;
            const inFloor = s.selectedFloor === null || floorIdx === s.selectedFloor;
            const inType = s.highlightComponent === 'all' || s.highlightComponent === type;
            const isHovered = hoveredMesh === mesh;

            mat.wireframe = modeStyle.wire && type !== 'facade';
            const targetCol =
              s.viewMode === 'realistic' || s.viewMode === 'hybrid'
                ? mat.userData.realisticColor
                : mat.userData.baseColor;
            mat.color.setHex(targetCol);

            const baseOp =
              type === 'facade'
                ? s.viewMode === 'realistic'
                  ? 0.62
                  : s.viewMode === 'hybrid'
                  ? 0.44
                  : s.viewMode === 'blueprint'
                  ? 0.06
                  : 0.24
                : Math.min(0.98, modeStyle.meshOpacityBoost);
            const targetOp = inFloor && inType ? baseOp : 0.07;
            mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOp, 8, dt);

            if (isHovered) {
              mat.emissive.setHex(0x21d4fd);
              mat.emissiveIntensity = 0.85;
            } else if (s.highlightComponent === type && inFloor) {
              mat.emissive.setHex(0x21d4fd);
              mat.emissiveIntensity = 0.55;
            } else {
              mat.emissive.setHex(s.viewMode === 'realistic' ? 0x081326 : 0x052852);
              mat.emissiveIntensity = s.viewMode === 'realistic' ? 0.08 : 0.25;
            }
          }
        });

        // Edge glow intensity
        for (let i = 0; i < currentScene.edgeLines.length; i++) {
          const seg = currentScene.edgeLines[i];
          const lm = seg.material as THREE.LineBasicMaterial;
          const floorIdx = seg.userData.floorIndex as number;
          const ctype = seg.userData.componentType as string;
          const inFloor = s.selectedFloor === null || floorIdx === s.selectedFloor;
          const inType = s.highlightComponent === 'all' || s.highlightComponent === ctype;
          lm.opacity = inFloor && inType ? modeStyle.edgeOpacity : 0.09;
        }

        // Signature lightning-like cyan energy pulses along edges
        if (!reduceMotion) {
          for (let i = 0; i < currentScene.pulses.length; i++) {
            const p = currentScene.pulses[i];
            const lm = p.line.material as THREE.LineBasicMaterial;
            const wave = Math.sin(elapsed * 4.2 * p.speed + p.phase * 10);
            const activePulse = wave > 0.45 ? 1.0 : 0.2;
            lm.opacity = modeStyle.pulseOpacity * activePulse;
            lm.color.setHex(wave > 0.8 ? 0xf4faff : 0x21d4fd);
          }
        }
      }

      particles.rotation.y += dt * 0.032;
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      disposeScene();
      pGeo.dispose();
      pMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [compact, interactive]);

  // Rebuild geometry whenever building/interior structure options change
  useEffect(() => {
    rebuildRef.current?.();
  }, [
    kind,
    modelId,
    floors,
    widthM,
    depthM,
    exteriorColor,
    roofStyle,
    balconyStyle,
    roomId,
    variantId,
    interiorStyle,
    wallColor,
    backWallColor,
    leftWallColor,
    rightWallColor,
    ceilingColor,
    paintFinish,
    floorColor,
    floorMaterial,
    lightingFixture,
    ceilingDesign,
    curtainsEnabled,
    curtainColor,
    decorEnabled,
    furnitureLayout,
  ]);

  useEffect(() => {
    setCamPresetRef.current?.(cameraPreset);
  }, [cameraPreset]);

  useEffect(() => {
    if (assemblyKey > 0) replayAssemblyRef.current?.();
  }, [assemblyKey]);

  const innerContent = (
    <div
      className={`relative w-full h-full ${isFullscreen ? 'fixed inset-0 z-[90] bg-[#050A14]' : ''} ${className}`}
      data-cursor="3d"
    >
      {webglError ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#050A14] engineering-grid p-6 text-center">
          <p className="font-mono text-xs text-[#21D4FD] mb-1">3D BLUEPRINT PREVIEW UNAVAILABLE</p>
          <p className="text-xs text-[#94A9BF] max-w-xs">
            Interactive WebGL rendering is disabled or unsupported in this browser environment.
          </p>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full" />
      )}

      {hoverLabel && interactive && !webglError && (
        <div
          className="pointer-events-none absolute top-3 left-3 px-3 py-1.5 rounded-md border border-[#21D4FD]/60 text-[11px] font-mono text-[#8CEBFF]"
          style={{ backgroundColor: 'rgba(5, 10, 20, 0.90)' }}
        >
          {hoverLabel}
        </div>
      )}

      {allowFullscreen && !webglError && (
        <button
          type="button"
          onClick={() => setIsFullscreen((f) => !f)}
          className="absolute top-3 right-3 p-2 rounded-lg border border-[#21D4FD]/40 text-[#8CEBFF] hover:text-white hover:border-[#21D4FD] transition-colors"
          style={{ backgroundColor: 'rgba(5, 10, 20, 0.88)' }}
          aria-label={isFullscreen ? 'Exit fullscreen 3D view' : 'Fullscreen 3D view'}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      )}
    </div>
  );

  return innerContent;
};
