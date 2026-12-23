import * as THREE from 'three';
import { BuildingModelId } from '../types/yantrik';

export type StructuralComponentFilter = 'all' | 'column' | 'beam' | 'slab' | 'facade';

export interface BuildingModelSpec {
  id: BuildingModelId;
  name: string;
  category: string;
  floors: number;
  widthM: number;
  depthM: number;
  heightM: number;
  areaSqft: number;
  description: string;
  structuralSystem: string;
}

export const BUILDING_MODEL_SPECS: BuildingModelSpec[] = [
  {
    id: 'house',
    name: 'Modern Two-Storey Residence',
    category: 'Residential',
    floors: 2,
    widthM: 12,
    depthM: 10,
    heightM: 7.4,
    areaSqft: 2400,
    description: 'Clean contemporary G+1 RCC residence with cantilevered balcony slab, parapet, and rooftop stair cabin.',
    structuralSystem: 'RCC Moment Resisting Frame',
  },
  {
    id: 'villa',
    name: 'Luxury Courtyard Villa',
    category: 'Luxury Architecture',
    floors: 3,
    widthM: 16,
    depthM: 12,
    heightM: 10.6,
    areaSqft: 4600,
    description: 'Multi-wing architectural villa featuring floating sky terrace, pool deck plinth, pergola beams, and glass atrium.',
    structuralSystem: 'Cantilevered RCC + Steel Pergola',
  },
  {
    id: 'commercial',
    name: 'Commercial Plaza Complex',
    category: 'Commercial',
    floors: 5,
    widthM: 18,
    depthM: 13,
    heightM: 18.5,
    areaSqft: 12500,
    description: 'Retail podium with tall ground arcade supporting four commercial office floors and rooftop mechanical screen.',
    structuralSystem: 'RCC Podium + Curtain Wall Frame',
  },
  {
    id: 'highrise',
    name: 'High-Rise Residential Tower',
    category: 'Residential',
    floors: 9,
    widthM: 14,
    depthM: 14,
    heightM: 31.2,
    areaSqft: 34000,
    description: 'Nine-level core-and-perimeter tower with cantilevered balcony wraps, shear core shaft, and crown fin framing.',
    structuralSystem: 'Central Shear Core + RCC Frame',
  },
  {
    id: 'warehouse',
    name: 'Industrial Logistics Warehouse',
    category: 'Industrial',
    floors: 1,
    widthM: 22,
    depthM: 14,
    heightM: 10.8,
    areaSqft: 14200,
    description: 'Long-span pre-engineered steel portal frame warehouse with gable truss roof, loading bays, and clerestory vent.',
    structuralSystem: 'Steel Portal Frames & Roof Trusses',
  },
  {
    id: 'office',
    name: 'Corporate Headquarters Tower',
    category: 'Commercial',
    floors: 6,
    widthM: 17,
    depthM: 12,
    heightM: 22.8,
    areaSqft: 22000,
    description: 'Stepped corporate glass-and-frame headquarters featuring dual wing terraces, central atrium, and luminous crown.',
    structuralSystem: 'Composite Steel-RCC Grid',
  },
];

export interface BuiltBuilding {
  group: THREE.Group;
  floors: THREE.Group[];
  meshesByType: Record<'column' | 'beam' | 'slab' | 'facade', THREE.Mesh[]>;
  edgeLines: THREE.LineSegments[];
  scanPlane: THREE.Mesh;
  maxHeight: number;
  floorBaseYs: number[];
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] };
}

function registerGeo<T extends THREE.BufferGeometry>(g: T, bucket: THREE.BufferGeometry[]): T {
  bucket.push(g);
  return g;
}

function addWireframeEdge(
  mesh: THREE.Mesh,
  color: number,
  opacity: number,
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[],
  edgeList: THREE.LineSegments[]
) {
  const edgeGeo = registerGeo(new THREE.EdgesGeometry(mesh.geometry), geos);
  const edgeMat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  });
  mats.push(edgeMat);
  const lines = new THREE.LineSegments(edgeGeo, edgeMat);
  lines.userData = { ...mesh.userData };
  mesh.add(lines);
  edgeList.push(lines);
}

/**
 * Generates rich, composite multi-part architectural buildings using glowing
 * blueprint cyan edges, structural columns, beams, slabs, and glazed curtain walls.
 * Bottom-center pivot sits cleanly at y = 0.
 */
export function buildProceduralBuilding(modelId: BuildingModelId): BuiltBuilding {
  const group = new THREE.Group();
  const floors: THREE.Group[] = [];
  const floorBaseYs: number[] = [];
  const edgeLines: THREE.LineSegments[] = [];
  const meshesByType: Record<'column' | 'beam' | 'slab' | 'facade', THREE.Mesh[]> = {
    column: [],
    beam: [],
    slab: [],
    facade: [],
  };
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const makeSlabMat = () => {
    const m = new THREE.MeshStandardMaterial({
      color: 0x0e2a52,
      emissive: 0x041630,
      roughness: 0.42,
      metalness: 0.65,
      transparent: true,
      opacity: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    mats.push(m);
    return m;
  };
  const makeColumnMat = () => {
    const m = new THREE.MeshStandardMaterial({
      color: 0x1e60a8,
      emissive: 0x063066,
      roughness: 0.25,
      metalness: 0.85,
      transparent: true,
      opacity: 0.88,
    });
    mats.push(m);
    return m;
  };
  const makeBeamMat = () => {
    const m = new THREE.MeshStandardMaterial({
      color: 0x1482c4,
      emissive: 0x062d52,
      roughness: 0.3,
      metalness: 0.8,
      transparent: true,
      opacity: 0.85,
    });
    mats.push(m);
    return m;
  };
  const makeFacadeMat = () => {
    const m = new THREE.MeshPhysicalMaterial({
      color: 0x104c8a,
      emissive: 0x062244,
      roughness: 0.12,
      metalness: 0.4,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    mats.push(m);
    return m;
  };

  const addPart = (
    parent: THREE.Group,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    floorIndex: number,
    componentType: 'column' | 'beam' | 'slab' | 'facade',
    label: string,
    edgeColor = 0x21d4fd,
    edgeOpacity = 0.85
  ) => {
    registerGeo(geo, geos);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = componentType !== 'facade';
    mesh.receiveShadow = componentType === 'slab';
    mesh.layers.enable(1);
    mesh.userData = { floorIndex, componentType, label };
    parent.add(mesh);
    meshesByType[componentType].push(mesh);
    addWireframeEdge(mesh, edgeColor, edgeOpacity, geos, mats, edgeLines);
    return mesh;
  };

  // Helper to assemble a realistic multi-part structural floor bay
  const addStructuralFloor = (
    floorIdx: number,
    baseY: number,
    w: number,
    d: number,
    h: number,
    colsX: number,
    colsZ: number,
    hasBalcony = false,
    balconyOffset = 0.9,
    labelPrefix = `Level ${floorIdx + 1}`
  ) => {
    const fg = new THREE.Group();
    fg.position.y = baseY;
    fg.userData = { floorIndex: floorIdx };
    floors.push(fg);
    floorBaseYs.push(baseY);
    group.add(fg);

    const slabT = 0.22;
    const beamH = 0.26;
    const colSize = modelId === 'highrise' ? 0.34 : 0.28;

    // Floor Slab
    const slabW = hasBalcony ? w + balconyOffset * 2 : w;
    const slabD = hasBalcony ? d + balconyOffset * 2 : d;
    addPart(fg, new THREE.BoxGeometry(slabW, slabT, slabD), makeSlabMat(), 0, slabT / 2, 0, floorIdx, 'slab', `${labelPrefix} — RCC Floor Slab`, 0x21d4fd, 0.9);

    // Column grid
    for (let ix = 0; ix < colsX; ix++) {
      for (let iz = 0; iz < colsZ; iz++) {
        const cx = -w / 2 + 0.35 + (ix * (w - 0.7)) / Math.max(1, colsX - 1);
        const cz = -d / 2 + 0.35 + (iz * (d - 0.7)) / Math.max(1, colsZ - 1);
        // Keep interior open slightly for large floors
        if (colsX >= 4 && colsZ >= 3 && ix > 0 && ix < colsX - 1 && iz > 0 && iz < colsZ - 1 && floorIdx > 0) continue;
        addPart(
          fg,
          new THREE.BoxGeometry(colSize, h - slabT, colSize),
          makeColumnMat(),
          cx,
          slabT + (h - slabT) / 2,
          cz,
          floorIdx,
          'column',
          `${labelPrefix} — Structural Column`,
          0x8cebff,
          0.95
        );
      }
    }

    // Perimeter Tie Beams at ceiling level
    const beamY = h - beamH / 2;
    addPart(fg, new THREE.BoxGeometry(w - 0.1, beamH, 0.24), makeBeamMat(), 0, beamY, -d / 2 + 0.35, floorIdx, 'beam', `${labelPrefix} — Perimeter Beam`, 0x087bff, 0.9);
    addPart(fg, new THREE.BoxGeometry(w - 0.1, beamH, 0.24), makeBeamMat(), 0, beamY, d / 2 - 0.35, floorIdx, 'beam', `${labelPrefix} — Perimeter Beam`, 0x087bff, 0.9);
    addPart(fg, new THREE.BoxGeometry(0.24, beamH, d - 0.1), makeBeamMat(), -w / 2 + 0.35, beamY, 0, floorIdx, 'beam', `${labelPrefix} — Side Tie Beam`, 0x087bff, 0.9);
    addPart(fg, new THREE.BoxGeometry(0.24, beamH, d - 0.1), makeBeamMat(), w / 2 - 0.35, beamY, 0, floorIdx, 'beam', `${labelPrefix} — Side Tie Beam`, 0x087bff, 0.9);

    // Translucent holographic glass curtain facade
    const facadeH = h - slabT - beamH - 0.04;
    addPart(
      fg,
      new THREE.BoxGeometry(w - 0.55, facadeH, d - 0.55),
      makeFacadeMat(),
      0,
      slabT + facadeH / 2,
      0,
      floorIdx,
      'facade',
      `${labelPrefix} — Curtain Wall / Envelope`,
      0x21d4fd,
      0.38
    );

    if (hasBalcony) {
      // Minimalist glass railing strip around balcony perimeter
      const railMat = makeFacadeMat();
      addPart(fg, new THREE.BoxGeometry(slabW - 0.1, 0.55, 0.06), railMat, 0, slabT + 0.275, slabD / 2 - 0.05, floorIdx, 'facade', `${labelPrefix} — Balcony Guardrail`, 0x8cebff, 0.65);
    }

    return fg;
  };

  let maxHeight = 0;

  if (modelId === 'house') {
    // Foundation plinth
    addStructuralFloor(0, 0, 10.2, 7.6, 3.0, 3, 2, false, 0, 'Ground Floor');
    addStructuralFloor(1, 3.0, 9.2, 6.8, 2.9, 3, 2, true, 0.85, 'First Floor');
    // Rooftop stair cabin + parapet
    const roofGrp = new THREE.Group();
    roofGrp.position.y = 5.9;
    roofGrp.userData = { floorIndex: 2 };
    floors.push(roofGrp);
    floorBaseYs.push(5.9);
    group.add(roofGrp);
    addPart(roofGrp, new THREE.BoxGeometry(9.5, 0.24, 7.1), makeSlabMat(), 0, 0.12, 0, 2, 'slab', 'Roof Slab', 0x21d4fd, 0.95);
    addPart(roofGrp, new THREE.BoxGeometry(2.8, 1.5, 2.6), makeColumnMat(), -2.0, 0.99, -1.2, 2, 'facade', 'Staircase Headroom', 0x8cebff, 0.9);
    maxHeight = 7.6;
  } else if (modelId === 'villa') {
    addStructuralFloor(0, 0, 13.0, 8.8, 3.1, 4, 3, false, 0, 'Ground Deck & Pool Plinth');
    addStructuralFloor(1, 3.1, 10.4, 7.4, 3.0, 3, 2, true, 1.0, 'Upper Living Suite');
    const roofGrp = new THREE.Group();
    roofGrp.position.y = 6.1;
    roofGrp.userData = { floorIndex: 2 };
    floors.push(roofGrp);
    floorBaseYs.push(6.1);
    group.add(roofGrp);
    addPart(roofGrp, new THREE.BoxGeometry(11.6, 0.26, 8.4), makeSlabMat(), 0, 0.13, 0, 2, 'slab', 'Sky Terrace Roof Slab', 0x21d4fd, 0.95);
    // Steel pergola beams on terrace
    for (let i = -3; i <= 3; i++) {
      addPart(roofGrp, new THREE.BoxGeometry(0.16, 0.22, 4.6), makeBeamMat(), i * 0.95, 1.85, 0, 2, 'beam', 'Pergola Louver Beam', 0x8cebff, 0.9);
    }
    addPart(roofGrp, new THREE.BoxGeometry(0.22, 1.6, 0.22), makeColumnMat(), -3.0, 1.0, -2.0, 2, 'column', 'Pergola Post', 0x8cebff, 0.9);
    addPart(roofGrp, new THREE.BoxGeometry(0.22, 1.6, 0.22), makeColumnMat(), 3.0, 1.0, -2.0, 2, 'column', 'Pergola Post', 0x8cebff, 0.9);
    addPart(roofGrp, new THREE.BoxGeometry(0.22, 1.6, 0.22), makeColumnMat(), -3.0, 1.0, 2.0, 2, 'column', 'Pergola Post', 0x8cebff, 0.9);
    addPart(roofGrp, new THREE.BoxGeometry(0.22, 1.6, 0.22), makeColumnMat(), 3.0, 1.0, 2.0, 2, 'column', 'Pergola Post', 0x8cebff, 0.9);
    maxHeight = 8.4;
  } else if (modelId === 'commercial') {
    addStructuralFloor(0, 0, 13.6, 9.6, 3.2, 4, 3, false, 0, 'Retail Podium');
    for (let f = 1; f < 5; f++) {
      addStructuralFloor(f, 3.2 + (f - 1) * 2.5, 11.4, 8.2, 2.5, 4, 3, f === 1, 0.65, `Commercial Level ${f + 1}`);
    }
    const crown = new THREE.Group();
    crown.position.y = 13.2;
    floors.push(crown);
    floorBaseYs.push(13.2);
    group.add(crown);
    addPart(crown, new THREE.BoxGeometry(11.8, 0.28, 8.6), makeSlabMat(), 0, 0.14, 0, 5, 'slab', 'Roof Deck', 0x21d4fd, 0.95);
    addPart(crown, new THREE.BoxGeometry(6.5, 1.2, 4.0), makeBeamMat(), 0, 0.88, -0.8, 5, 'facade', 'MEP Rooftop Enclosure', 0x8cebff, 0.85);
    maxHeight = 14.8;
  } else if (modelId === 'highrise') {
    const count = 8;
    for (let f = 0; f < count; f++) {
      addStructuralFloor(f, f * 2.15, 8.4, 8.4, 2.15, 3, 3, f % 2 === 1, 0.55, `Apartment Level ${f + 1}`);
    }
    const crown = new THREE.Group();
    crown.position.y = count * 2.15;
    floors.push(crown);
    floorBaseYs.push(count * 2.15);
    group.add(crown);
    addPart(crown, new THREE.BoxGeometry(8.8, 0.26, 8.8), makeSlabMat(), 0, 0.13, 0, count, 'slab', 'Tower Crown Slab', 0x21d4fd, 0.95);
    // Central core spire fins
    addPart(crown, new THREE.BoxGeometry(3.2, 2.4, 3.2), makeColumnMat(), 0, 1.33, 0, count, 'column', 'Shear Core Overrun', 0x8cebff, 0.95);
    addPart(crown, new THREE.CylinderGeometry(0.08, 0.18, 2.8, 8), makeBeamMat(), 0, 3.9, 0, count, 'beam', 'Communication Spire', 0x21d4fd, 0.95);
    maxHeight = count * 2.15 + 5.2;
  } else if (modelId === 'warehouse') {
    const fg = new THREE.Group();
    fg.position.y = 0;
    floors.push(fg);
    floorBaseYs.push(0);
    group.add(fg);

    const w = 15.5;
    const d = 10.0;
    const wallH = 5.4;
    addPart(fg, new THREE.BoxGeometry(w + 1.0, 0.3, d + 1.0), makeSlabMat(), 0, 0.15, 0, 0, 'slab', 'VDF Industrial Floor Slab', 0x21d4fd, 0.95);

    // Portal steel frame bays
    const bays = 5;
    for (let i = 0; i < bays; i++) {
      const bx = -w / 2 + 0.6 + (i * (w - 1.2)) / (bays - 1);
      addPart(fg, new THREE.BoxGeometry(0.3, wallH, 0.3), makeColumnMat(), bx, wallH / 2 + 0.15, -d / 2 + 0.35, 0, 'column', 'Steel Portal Column', 0x8cebff, 0.95);
      addPart(fg, new THREE.BoxGeometry(0.3, wallH, 0.3), makeColumnMat(), bx, wallH / 2 + 0.15, d / 2 - 0.35, 0, 'column', 'Steel Portal Column', 0x8cebff, 0.95);
      // Gable rafters
      const rafterLen = Math.hypot(d / 2, 2.1);
      const rafterAngle = Math.atan2(2.1, d / 2);
      const r1 = addPart(fg, new THREE.BoxGeometry(0.2, 0.28, rafterLen), makeBeamMat(), bx, wallH + 1.2, -d / 4 + 0.1, 0, 'beam', 'Steel Roof Rafter', 0x21d4fd, 0.95);
      r1.rotation.x = -rafterAngle;
      const r2 = addPart(fg, new THREE.BoxGeometry(0.2, 0.28, rafterLen), makeBeamMat(), bx, wallH + 1.2, d / 4 - 0.1, 0, 'beam', 'Steel Roof Rafter', 0x21d4fd, 0.95);
      r2.rotation.x = rafterAngle;
    }
    // Longitudinal purlins
    addPart(fg, new THREE.BoxGeometry(w - 0.6, 0.22, 0.24), makeBeamMat(), 0, wallH + 2.25, 0, 0, 'beam', 'Ridge Beam', 0x8cebff, 0.95);
    addPart(fg, new THREE.BoxGeometry(w - 0.8, wallH - 0.4, d - 0.8), makeFacadeMat(), 0, wallH / 2 + 0.2, 0, 0, 'facade', 'Cladding Envelope', 0x087bff, 0.35);
    maxHeight = wallH + 3.0;
  } else {
    // Office Headquarters stepped geometry
    addStructuralFloor(0, 0, 13.0, 9.0, 2.8, 4, 3, false, 0, 'Lobby & Reception Atrium');
    addStructuralFloor(1, 2.8, 12.2, 8.6, 2.4, 4, 3, false, 0, 'Engineering Floor 2');
    addStructuralFloor(2, 5.2, 11.4, 8.2, 2.4, 4, 3, true, 0.6, 'Executive Floor 3');
    addStructuralFloor(3, 7.6, 9.4, 7.2, 2.4, 3, 2, false, 0, 'Innovation Wing 4');
    addStructuralFloor(4, 10.0, 8.4, 6.4, 2.4, 3, 2, true, 0.55, 'Boardroom Deck 5');
    const crown = new THREE.Group();
    crown.position.y = 12.4;
    floors.push(crown);
    floorBaseYs.push(12.4);
    group.add(crown);
    addPart(crown, new THREE.BoxGeometry(8.6, 0.3, 6.6), makeSlabMat(), 0, 0.15, 0, 5, 'slab', 'Illuminated Roof Crown', 0x8cebff, 0.95);
    maxHeight = 13.6;
  }

  // Animated vertical scanning plane
  const scanGeo = registerGeo(new THREE.PlaneGeometry(18, 16), geos);
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x21d4fd,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  mats.push(scanMat);
  const scanPlane = new THREE.Mesh(scanGeo, scanMat);
  scanPlane.rotation.x = Math.PI / 2;
  scanPlane.position.y = 1.0;
  const scanEdges = registerGeo(new THREE.EdgesGeometry(scanGeo), geos);
  const scanLineMat = new THREE.LineBasicMaterial({ color: 0x8cebff, transparent: true, opacity: 0.8 });
  mats.push(scanLineMat);
  scanPlane.add(new THREE.LineSegments(scanEdges, scanLineMat));
  group.add(scanPlane);

  return {
    group,
    floors,
    meshesByType,
    edgeLines,
    scanPlane,
    maxHeight,
    floorBaseYs,
    disposables: { geometries: geos, materials: mats },
  };
}
