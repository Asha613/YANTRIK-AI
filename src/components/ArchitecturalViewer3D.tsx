import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BuildingModelId } from '../types/yantrik';
import {
  BuiltBuilding,
  StructuralComponentFilter,
  buildProceduralBuilding,
} from '../lib/threeBuildings';

export interface ArchitecturalViewer3DProps {
  modelId: BuildingModelId;
  wireframe?: boolean;
  dayMode?: boolean;
  explodedAmount?: number; // 0 to 1
  selectedFloor?: number | null; // null = all
  highlightComponent?: StructuralComponentFilter;
  showScanLine?: boolean;
  autoRotate?: boolean;
  interactive?: boolean;
  compact?: boolean;
  className?: string;
  onFloorCountChange?: (count: number) => void;
  onComponentHover?: (info: string | null) => void;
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

export const ArchitecturalViewer3D: React.FC<ArchitecturalViewer3DProps> = ({
  modelId,
  wireframe = false,
  dayMode = false,
  explodedAmount = 0,
  selectedFloor = null,
  highlightComponent = 'all',
  showScanLine = true,
  autoRotate = true,
  interactive = true,
  compact = false,
  className = '',
  onFloorCountChange,
  onComponentHover,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [webglError, setWebglError] = useState(false);

  // Store latest props in refs so React UI updates never tear down the WebGL context
  const stateRef = useRef({
    modelId,
    wireframe,
    dayMode,
    explodedAmount,
    selectedFloor,
    highlightComponent,
    showScanLine,
    autoRotate,
  });
  stateRef.current = {
    modelId,
    wireframe,
    dayMode,
    explodedAmount,
    selectedFloor,
    highlightComponent,
    showScanLine,
    autoRotate,
  };

  const cbRef = useRef({ onFloorCountChange, onComponentHover });
  cbRef.current = { onFloorCountChange, onComponentHover };

  const rebuildRef = useRef<((id: BuildingModelId) => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(200, container.clientWidth);
    const height = Math.max(200, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(stateRef.current.dayMode ? 0x0f2544 : 0x050a14);
    scene.fog = new THREE.FogExp2(stateRef.current.dayMode ? 0x0f2544 : 0x050a14, 0.018);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 200);
    camera.position.set(16, 11.5, 19);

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
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio reflection environment
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Warm/cool architectural 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0x8cebff, 0x050a14, stateRef.current.dayMode ? 1.45 : 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(stateRef.current.dayMode ? 0xfff5e6 : 0x21d4fd, stateRef.current.dayMode ? 2.2 : 1.7);
    keyLight.position.set(20, 28, 16);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x087bff, 1.35);
    rimLight.position.set(-18, 12, -16);
    scene.add(rimLight);

    // Holographic blueprint ground grid + technical ring
    const grid = new THREE.GridHelper(48, 32, 0x21d4fd, 0x0a2547);
    grid.position.y = -0.02;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.45;
    scene.add(grid);

    const ringGeo = new THREE.RingGeometry(10.8, 11.0, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x21d4fd,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);

    // Subtle floating blueprint particles
    const particleCount = compact ? 55 : 130;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 34;
      pPositions[i * 3 + 1] = Math.random() * 18 + 0.5;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 34;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x8cebff, size: 0.12, transparent: true, opacity: 0.5 });
    const particleCloud = new THREE.Points(pGeo, pMat);
    scene.add(particleCloud);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enabled = interactive;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl && stateRef.current.autoRotate;
    controls.autoRotateSpeed = 0.9;
    controls.minDistance = 8;
    controls.maxDistance = 48;
    controls.maxPolarAngle = Math.PI / 2.04;

    let currentBuilding: BuiltBuilding | null = null;
    const disposeCurrent = () => {
      if (!currentBuilding) return;
      scene.remove(currentBuilding.group);
      currentBuilding.disposables.geometries.forEach((g) => g.dispose());
      currentBuilding.disposables.materials.forEach((m) => m.dispose());
      currentBuilding = null;
    };

    const loadBuilding = (id: BuildingModelId) => {
      disposeCurrent();
      currentBuilding = buildProceduralBuilding(id);
      scene.add(currentBuilding.group);
      cbRef.current.onFloorCountChange?.(currentBuilding.floors.length);
      const targetY = Math.max(3, currentBuilding.maxHeight * 0.42);
      controls.target.set(0, targetY, 0);
      const dist = Math.max(15, currentBuilding.maxHeight * 1.45 + 7);
      camera.position.set(dist * 0.85, targetY + dist * 0.35, dist * 0.92);
      controls.update();
    };

    rebuildRef.current = loadBuilding;
    loadBuilding(stateRef.current.modelId);

    // Lightweight hover raycaster throttled to 60ms
    let lastRaycast = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || !currentBuilding) return;
      const now = performance.now();
      if (now - lastRaycast < 60) return;
      lastRaycast = now;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.layers.set(1);
      _raycaster.setFromCamera(_pointer, camera);
      const hits = _raycaster.intersectObjects(currentBuilding.group.children, true);
      const firstMesh = hits.find((h) => h.object instanceof THREE.Mesh && h.object.userData?.label);
      const label = firstMesh ? String(firstMesh.object.userData.label) : null;
      setHoverLabel(label);
      cbRef.current.onComponentHover?.(label);
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      const w = Math.max(200, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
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
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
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

      const s = stateRef.current;

      // Update day/night atmosphere smoothly
      const targetBg = s.dayMode ? 0x0e2545 : 0x050a14;
      (scene.background as THREE.Color).lerp(new THREE.Color(targetBg), 1 - Math.exp(-5 * dt));
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scene.background as THREE.Color);
      }
      keyLight.color.setHex(s.dayMode ? 0xfff3dc : 0x21d4fd);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, s.dayMode ? 2.2 : 1.7, 5, dt);
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, s.dayMode ? 1.5 : 0.78, 5, dt);

      controls.autoRotate = !isSoftwareGl && s.autoRotate;
      controls.update();

      if (currentBuilding) {
        // Vertical holographic scanning beam
        currentBuilding.scanPlane.visible = s.showScanLine;
        if (s.showScanLine) {
          const scanH = currentBuilding.maxHeight * (1 + s.explodedAmount * 0.7);
          const wave = (Math.sin(elapsed * 0.85) + 1) / 2;
          currentBuilding.scanPlane.position.y = 0.25 + wave * scanH;
        }

        // Smooth exploded-view & floor isolation
        currentBuilding.floors.forEach((fg, idx) => {
          const baseY = currentBuilding!.floorBaseYs[idx] || 0;
          const targetY = baseY + idx * s.explodedAmount * 2.15;
          fg.position.y = THREE.MathUtils.damp(fg.position.y, targetY, 6, dt);
        });

        // Apply wireframe / highlight component / floor selection opacities
        (['column', 'beam', 'slab', 'facade'] as const).forEach((type) => {
          const list = currentBuilding!.meshesByType[type];
          for (let i = 0; i < list.length; i++) {
            const mesh = list[i];
            const mat = mesh.material as THREE.MeshStandardMaterial;
            const floorIdx = mesh.userData.floorIndex as number;
            const inFloor = s.selectedFloor === null || floorIdx === s.selectedFloor;
            const inType = s.highlightComponent === 'all' || s.highlightComponent === type;

            mat.wireframe = s.wireframe && type !== 'facade';
            const baseOpacity =
              s.wireframe
                ? type === 'facade' ? 0.04 : 0.22
                : type === 'facade' ? 0.25 : 0.86;
            const targetOp = inFloor && inType ? baseOpacity : 0.08;
            mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOp, 8, dt);

            if (s.highlightComponent === type && inFloor) {
              mat.emissive.setHex(0x21d4fd);
              mat.emissiveIntensity = 0.55;
            } else {
              mat.emissiveIntensity = 0.2;
            }
          }
        });

        // Update edge wireframe visibility
        for (let i = 0; i < currentBuilding.edgeLines.length; i++) {
          const el = currentBuilding.edgeLines[i];
          const lmat = el.material as THREE.LineBasicMaterial;
          const floorIdx = el.userData.floorIndex as number;
          const ctype = el.userData.componentType as string;
          const inFloor = s.selectedFloor === null || floorIdx === s.selectedFloor;
          const inType = s.highlightComponent === 'all' || s.highlightComponent === ctype;
          lmat.opacity = inFloor && inType ? (s.wireframe ? 0.98 : 0.72) : 0.12;
        }
      }

      particleCloud.rotation.y += dt * 0.03;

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
      disposeCurrent();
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

  // Swap procedural building cleanly when modelId changes without tearing down renderer
  useEffect(() => {
    rebuildRef.current?.(modelId);
  }, [modelId]);

  return (
    <div className={`relative w-full h-full ${className}`} data-cursor="3d">
      {webglError ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#050A14] engineering-grid p-6 text-center">
          <p className="font-mono text-xs text-[#21D4FD] mb-1">3D PREVIEW UNAVAILABLE</p>
          <p className="text-xs text-[#94A9BF] max-w-xs">
            Interactive WebGL rendering is disabled or unsupported in this browser environment.
          </p>
        </div>
      ) : (
        <div ref={mountRef} className="w-full h-full" />
      )}
      {hoverLabel && interactive && !webglError && (
        <div
          className="pointer-events-none absolute top-4 left-4 px-3 py-1.5 rounded-md border border-[#21D4FD]/50 text-xs font-mono text-[#8CEBFF]"
          style={{ backgroundColor: 'rgba(5, 10, 20, 0.88)' }}
        >
          {hoverLabel}
        </div>
      )}
    </div>
  );
};
