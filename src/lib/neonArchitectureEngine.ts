import * as THREE from 'three';
import {
  ArchitectureViewMode,
  BalconyStyle,
  BuildingModelId,
  InteriorRoomId,
  InteriorStyleId,
  RoofStyle,
} from '../types/yantrik';

export type StructuralComponentFilter = 'all' | 'column' | 'beam' | 'slab' | 'facade' | 'roof';

export interface BuildingModelSpec {
  id: BuildingModelId;
  name: string;
  shortLabel: string;
  category: 'Residential' | 'Villas' | 'Apartments' | 'Commercial' | 'Industrial' | 'Custom';
  defaultFloors: number;
  defaultAreaSqft: number;
  defaultBedrooms: number;
  defaultBathrooms: number;
  widthM: number;
  depthM: number;
  description: string;
  structuralSystem: string;
  architecturalSignature: string;
  defaultRoof: RoofStyle;
  defaultBalcony: BalconyStyle;
}

export const PROJECT_BUILDING_CATALOG: BuildingModelSpec[] = [
  {
    id: 'independent_house',
    name: 'Independent House',
    shortLabel: 'Independent House',
    category: 'Residential',
    defaultFloors: 2,
    defaultAreaSqft: 2200,
    defaultBedrooms: 3,
    defaultBathrooms: 3,
    widthM: 11.2,
    depthM: 8.6,
    description: 'Standalone family home with covered entrance portico, raised plinth, side parking porch, and rooftop stair cabin.',
    structuralSystem: 'RCC Moment Frame',
    architecturalSignature: 'Front Portico + Carport Wing',
    defaultRoof: 'flat',
    defaultBalcony: 'cantilever',
  },
  {
    id: '1bhk',
    name: '1 BHK Compact Home',
    shortLabel: '1 BHK',
    category: 'Residential',
    defaultFloors: 1,
    defaultAreaSqft: 650,
    defaultBedrooms: 1,
    defaultBathrooms: 1,
    widthM: 7.4,
    depthM: 6.2,
    description: 'Space-efficient single-bedroom home featuring a shaded sit-out veranda and clean sloped overhang roof.',
    structuralSystem: 'Compact RCC / Masonry',
    architecturalSignature: 'Compact Veranda + Mono-Pitch Roof',
    defaultRoof: 'sloped',
    defaultBalcony: 'none',
  },
  {
    id: '2bhk',
    name: '2 BHK Family Home',
    shortLabel: '2 BHK',
    category: 'Residential',
    defaultFloors: 1,
    defaultAreaSqft: 1150,
    defaultBedrooms: 2,
    defaultBathrooms: 2,
    widthM: 10.2,
    depthM: 8.0,
    description: 'Practical L-shaped layout separating living and bedroom zones around a sunlit recessed front patio.',
    structuralSystem: 'RCC Frame + AAC Blocks',
    architecturalSignature: 'L-Shaped Plan + Gable Roof',
    defaultRoof: 'gable',
    defaultBalcony: 'glass',
  },
  {
    id: '3bhk',
    name: '3 BHK Residence',
    shortLabel: '3 BHK',
    category: 'Residential',
    defaultFloors: 2,
    defaultAreaSqft: 1850,
    defaultBedrooms: 3,
    defaultBathrooms: 3,
    widthM: 11.0,
    depthM: 8.2,
    description: 'Modern two-storey family home with protruding cantilevered upper bay, vertical facade louver fins, and parking bay.',
    structuralSystem: 'RCC Moment Resisting Frame',
    architecturalSignature: 'Cantilever Bay + Louver Fins',
    defaultRoof: 'flat',
    defaultBalcony: 'glass',
  },
  {
    id: '4bhk',
    name: '4 BHK Grand Home',
    shortLabel: '4 BHK',
    category: 'Residential',
    defaultFloors: 2,
    defaultAreaSqft: 2950,
    defaultBedrooms: 4,
    defaultBathrooms: 4,
    widthM: 13.4,
    depthM: 9.2,
    description: 'Spacious twin-wing residence anchored by a tall double-height central glass atrium foyer and sky balcony.',
    structuralSystem: 'RCC Frame + Cantilever Wings',
    architecturalSignature: 'Twin Wings + Double-Height Atrium',
    defaultRoof: 'pergola',
    defaultBalcony: 'wrap',
  },
  {
    id: 'duplex',
    name: 'Duplex House',
    shortLabel: 'Duplex House',
    category: 'Residential',
    defaultFloors: 2,
    defaultAreaSqft: 2450,
    defaultBedrooms: 3,
    defaultBathrooms: 3,
    widthM: 10.4,
    depthM: 8.8,
    description: 'Distinctive two-level home organized around a dramatic full-height vertical glazed stair tower spine.',
    structuralSystem: 'Stepped RCC Frame',
    architecturalSignature: 'Vertical Stair Spine + Offset Deck',
    defaultRoof: 'sloped',
    defaultBalcony: 'cantilever',
  },
  {
    id: 'villa',
    name: 'Luxury Courtyard Villa',
    shortLabel: 'Luxury Villa',
    category: 'Villas',
    defaultFloors: 3,
    defaultAreaSqft: 4600,
    defaultBedrooms: 5,
    defaultBathrooms: 5,
    widthM: 14.6,
    depthM: 10.4,
    description: 'Resort-style compound villa with luminous infinity pool terrace, floating upper suites, and steel pergola pavilion.',
    structuralSystem: 'Cantilevered RCC + Steel Pergola',
    architecturalSignature: 'Pool Terrace + Floating Sky Pavilion',
    defaultRoof: 'pergola',
    defaultBalcony: 'wrap',
  },
  {
    id: 'apartment',
    name: 'Apartment Block',
    shortLabel: 'Apartment',
    category: 'Apartments',
    defaultFloors: 6,
    defaultAreaSqft: 18500,
    defaultBedrooms: 3,
    defaultBathrooms: 2,
    widthM: 12.6,
    depthM: 9.2,
    description: 'Multi-storey residential tower built around a central elevator shear core with alternating corner balconies.',
    structuralSystem: 'Central Shear Core + RCC Frame',
    architecturalSignature: 'Shear Core + Alternating Balconies',
    defaultRoof: 'flat',
    defaultBalcony: 'wrap',
  },
  {
    id: 'commercial',
    name: 'Commercial Building',
    shortLabel: 'Commercial',
    category: 'Commercial',
    defaultFloors: 5,
    defaultAreaSqft: 12500,
    defaultBedrooms: 0,
    defaultBathrooms: 6,
    widthM: 14.6,
    depthM: 9.8,
    description: 'Retail arcade podium topped by cantilevered curtain-wall office blocks, vertical signage fin, and roof screen.',
    structuralSystem: 'RCC Podium + Curtain Wall Frame',
    architecturalSignature: 'Arcade Canopy + Vertical Blade Fin',
    defaultRoof: 'flat',
    defaultBalcony: 'glass',
  },
  {
    id: 'custom',
    name: 'Custom Project',
    shortLabel: 'Custom Project',
    category: 'Custom',
    defaultFloors: 3,
    defaultAreaSqft: 3200,
    defaultBedrooms: 3,
    defaultBathrooms: 3,
    widthM: 12.0,
    depthM: 9.0,
    description: 'Parametric modular blueprint pavilion that dynamically adapts to your floor count, roof, balcony, and finish tone.',
    structuralSystem: 'Hybrid Configurable Frame',
    architecturalSignature: 'Modular Twin-Bay Pavilion',
    defaultRoof: 'pergola',
    defaultBalcony: 'glass',
  },
];

export const EXTRA_PORTFOLIO_SPECS: Record<string, BuildingModelSpec> = {
  office: {
    id: 'office',
    name: 'Corporate Headquarters',
    shortLabel: 'Office HQ',
    category: 'Commercial',
    defaultFloors: 6,
    defaultAreaSqft: 22000,
    defaultBedrooms: 0,
    defaultBathrooms: 10,
    widthM: 13.8,
    depthM: 9.6,
    description: 'Sleek stepped corporate headquarters with diagonal glass setback terraces and illuminated sky-well crown.',
    structuralSystem: 'Composite Steel-RCC Grid',
    architecturalSignature: 'Stepped Setback Terraces + Sky Crown',
    defaultRoof: 'flat',
    defaultBalcony: 'glass',
  },
  warehouse: {
    id: 'warehouse',
    name: 'Industrial Warehouse',
    shortLabel: 'Warehouse',
    category: 'Industrial',
    defaultFloors: 1,
    defaultAreaSqft: 14200,
    defaultBedrooms: 0,
    defaultBathrooms: 2,
    widthM: 16.4,
    depthM: 10.6,
    description: 'Long-span pre-engineered steel portal frame warehouse with gable trusses, ridge ventilator, and loading dock bays.',
    structuralSystem: 'Steel Portal Frames & Trusses',
    architecturalSignature: 'Gable Truss + Ridge Monitor + Docks',
    defaultRoof: 'gable',
    defaultBalcony: 'none',
  },
};

export function getBuildingSpec(id: BuildingModelId): BuildingModelSpec {
  const normalized = id === 'house' ? 'independent_house' : id === 'highrise' ? 'apartment' : id;
  return (
    PROJECT_BUILDING_CATALOG.find((b) => b.id === normalized) ||
    EXTRA_PORTFOLIO_SPECS[normalized] ||
    PROJECT_BUILDING_CATALOG[0]
  );
}

export interface BuildingCustomizeOptions {
  floors?: number;
  widthM?: number;
  depthM?: number;
  exteriorColor?: string;
  roofStyle?: RoofStyle;
  balconyStyle?: BalconyStyle;
}

export interface EnergyPulse {
  line: THREE.Line;
  points: THREE.Vector3[];
  speed: number;
  phase: number;
}

export interface BuiltNeonScene {
  group: THREE.Group;
  floors: THREE.Group[];
  floorBaseYs: number[];
  meshesByType: Record<'column' | 'beam' | 'slab' | 'facade' | 'roof', THREE.Mesh[]>;
  edgeLines: THREE.LineSegments[];
  pulses: EnergyPulse[];
  scanPlane: THREE.Mesh;
  maxHeight: number;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures?: THREE.Texture[];
  };
}

function regGeo<T extends THREE.BufferGeometry>(g: T, bucket: THREE.BufferGeometry[]): T {
  bucket.push(g);
  return g;
}

function attachGlowEdge(
  mesh: THREE.Mesh,
  color: number,
  opacity: number,
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[],
  edgeList: THREE.LineSegments[]
) {
  const eGeo = regGeo(new THREE.EdgesGeometry(mesh.geometry), geos);
  const eMat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  });
  mats.push(eMat);
  const segs = new THREE.LineSegments(eGeo, eMat);
  segs.userData = { ...mesh.userData };
  mesh.add(segs);
  edgeList.push(segs);
}

function createEnergyPulse(
  parent: THREE.Object3D,
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  speed: number,
  phase: number,
  geos: THREE.BufferGeometry[],
  mats: THREE.Material[],
  pulses: EnergyPulse[]
) {
  const g = regGeo(new THREE.BufferGeometry().setFromPoints([p0.clone(), p1.clone()]), geos);
  const m = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.95,
  });
  mats.push(m);
  const line = new THREE.Line(g, m);
  parent.add(line);
  pulses.push({ line, points: [p0.clone(), p1.clone()], speed, phase });
}

/**
 * YANTRIK NEON ARCHITECTURE ENGINE
 * Each building model generates distinct, recognizable architectural geometry
 * sharing one signature electric-blue wireframe & cyan lightning identity.
 */
export function buildNeonBuilding(
  modelId: BuildingModelId,
  opts: BuildingCustomizeOptions = {}
): BuiltNeonScene {
  const spec = getBuildingSpec(modelId);
  const nid = modelId === 'house' ? 'independent_house' : modelId === 'highrise' ? 'apartment' : modelId;

  const targetFloors = Math.max(1, Math.min(12, Math.round(opts.floors ?? spec.defaultFloors)));
  const wBase = Math.max(6.4, Math.min(17.5, opts.widthM ?? spec.widthM));
  const dBase = Math.max(5.6, Math.min(13.0, opts.depthM ?? spec.depthM));
  const roofStyle: RoofStyle = opts.roofStyle ?? spec.defaultRoof;
  const balconyStyle: BalconyStyle = opts.balconyStyle ?? spec.defaultBalcony;
  const extColorHex = new THREE.Color(opts.exteriorColor || '#1d76e2').getHex();

  const group = new THREE.Group();
  const floors: THREE.Group[] = [];
  const floorBaseYs: number[] = [];
  const edgeLines: THREE.LineSegments[] = [];
  const pulses: EnergyPulse[] = [];
  const meshesByType: Record<'column' | 'beam' | 'slab' | 'facade' | 'roof', THREE.Mesh[]> = {
    column: [],
    beam: [],
    slab: [],
    facade: [],
    roof: [],
  };
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const makeMat = (type: 'column' | 'beam' | 'slab' | 'facade' | 'roof', customHex?: number) => {
    const cHex =
      customHex !== undefined
        ? customHex
        : type === 'slab'
        ? 0x164a8a
        : type === 'column'
        ? extColorHex
        : type === 'beam'
        ? 0x1aa4e8
        : type === 'roof'
        ? 0x155296
        : 0x1c79c7;

    const m = new THREE.MeshStandardMaterial({
      color: cHex,
      emissive: type === 'facade' ? 0x0a498f : 0x08346e,
      emissiveIntensity: 0.34,
      roughness: type === 'facade' ? 0.14 : 0.32,
      metalness: type === 'facade' ? 0.32 : 0.72,
      transparent: true,
      opacity: type === 'facade' ? 0.28 : 0.84,
      depthWrite: type !== 'facade',
      side: type === 'facade' ? THREE.DoubleSide : THREE.FrontSide,
      polygonOffset: type === 'slab',
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    m.userData = {
      baseColor: cHex,
      realisticColor:
        customHex !== undefined
          ? customHex
          : type === 'facade'
          ? 0x9ad4ff
          : type === 'slab'
          ? 0x9ab2c9
          : type === 'roof'
          ? 0x4f6d91
          : extColorHex,
    };
    mats.push(m);
    return m;
  };

  const addPart = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    type: 'column' | 'beam' | 'slab' | 'facade' | 'roof',
    x: number,
    y: number,
    z: number,
    floorIndex: number,
    label: string,
    edgeColor = 0x21d4fd,
    edgeOpacity = 0.92,
    customHex?: number
  ) => {
    regGeo(geo, geos);
    const mesh = new THREE.Mesh(geo, makeMat(type, customHex));
    mesh.position.set(x, y, z);
    mesh.castShadow = type !== 'facade';
    mesh.receiveShadow = type === 'slab' || type === 'roof';
    mesh.layers.enable(1);
    mesh.userData = { floorIndex, componentType: type, label };
    parent.add(mesh);
    meshesByType[type].push(mesh);
    attachGlowEdge(mesh, edgeColor, edgeOpacity, geos, mats, edgeLines);
    return mesh;
  };

  const makeFloorGroup = (idx: number, baseY: number) => {
    const fg = new THREE.Group();
    fg.position.y = baseY;
    fg.userData = { floorIndex: idx };
    floors.push(fg);
    floorBaseYs.push(baseY);
    group.add(fg);
    return fg;
  };

  const addBayCore = (
    fg: THREE.Group,
    fIdx: number,
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    label: string,
    addDoor = false
  ) => {
    const slabT = 0.22;
    const beamH = 0.24;
    const facH = h - slabT - beamH - 0.04;
    addPart(fg, new THREE.BoxGeometry(w, slabT, d), 'slab', cx, slabT / 2, cz, fIdx, `${label} — Floor Slab`, 0x21d4fd, 0.95);
    // 4 Corner structural columns + pulses
    const xs = [cx - w / 2 + 0.26, cx + w / 2 - 0.26];
    const zs = [cz - d / 2 + 0.26, cz + d / 2 - 0.26];
    xs.forEach((px, ix) =>
      zs.forEach((pz, iz) => {
        addPart(fg, new THREE.BoxGeometry(0.26, h - slabT, 0.26), 'column', px, slabT + (h - slabT) / 2, pz, fIdx, `${label} — Column`, 0xb5f4ff, 0.98);
        createEnergyPulse(
          fg,
          new THREE.Vector3(px, slabT, pz),
          new THREE.Vector3(px, h, pz),
          0.95 + ((fIdx + ix) % 3) * 0.14,
          fIdx * 0.35 + ix * 0.2 + iz * 0.22,
          geos,
          mats,
          pulses
        );
      })
    );
    // Perimeter beams
    const bY = h - beamH / 2;
    addPart(fg, new THREE.BoxGeometry(w - 0.1, beamH, 0.2), 'beam', cx, bY, cz + d / 2 - 0.26, fIdx, `${label} — Front Beam`, 0x087bff, 0.95);
    addPart(fg, new THREE.BoxGeometry(w - 0.1, beamH, 0.2), 'beam', cx, bY, cz - d / 2 + 0.26, fIdx, `${label} — Rear Beam`, 0x087bff, 0.95);
    addPart(fg, new THREE.BoxGeometry(0.2, beamH, d - 0.1), 'beam', cx - w / 2 + 0.26, bY, cz, fIdx, `${label} — Side Beam`, 0x087bff, 0.95);
    addPart(fg, new THREE.BoxGeometry(0.2, beamH, d - 0.1), 'beam', cx + w / 2 - 0.26, bY, cz, fIdx, `${label} — Side Beam`, 0x087bff, 0.95);
    createEnergyPulse(
      fg,
      new THREE.Vector3(cx - w / 2 + 0.26, bY, cz + d / 2 - 0.14),
      new THREE.Vector3(cx + w / 2 - 0.26, bY, cz + d / 2 - 0.14),
      0.8,
      fIdx * 0.4 + 0.1,
      geos,
      mats,
      pulses
    );
    // Facade envelope + windows
    addPart(fg, new THREE.BoxGeometry(w - 0.48, facH, d - 0.48), 'facade', cx, slabT + facH / 2, cz, fIdx, `${label} — Glazing / Wall`, 0x21d4fd, 0.48);
    const winCount = Math.max(2, Math.floor(w / 2.8));
    for (let wi = 0; wi < winCount; wi++) {
      const wx = cx - w / 2 + 1.2 + (wi * (w - 2.4)) / Math.max(1, winCount - 1);
      addPart(fg, new THREE.BoxGeometry(1.15, facH * 0.56, 0.09), 'facade', wx, slabT + facH * 0.54, cz + d / 2 - 0.18, fIdx, `${label} — Window`, 0x9cf0ff, 0.95);
    }
    if (addDoor) {
      addPart(fg, new THREE.BoxGeometry(1.5, facH * 0.85, 0.16), 'beam', cx, slabT + (facH * 0.85) / 2, cz + d / 2 - 0.14, fIdx, 'Main Entrance Door', 0xffffff, 0.98);
    }
  };

  // Foundation plinth base
  addPart(group, new THREE.BoxGeometry(wBase + 2.2, 0.36, dBase + 2.2), 'slab', 0, -0.18, 0, 0, 'Foundation & RCC Plinth Footing', 0x087bff, 0.98);

  let maxHeight = 0;

  if (nid === '1bhk') {
    // Compact single-storey cottage + covered front veranda + mono-pitch roof
    const fg = makeFloorGroup(0, 0);
    addBayCore(fg, 0, 0, -0.7, 6.8, 4.6, 2.8, '1 BHK Living & Bedroom', true);
    // Shaded sit-out veranda deck
    addPart(fg, new THREE.BoxGeometry(6.8, 0.2, 2.0), 'slab', 0, 0.1, 2.4, 0, 'Front Sit-Out Veranda', 0x21d4fd, 0.95);
    [-3.0, 0, 3.0].forEach((vx) =>
      addPart(fg, new THREE.BoxGeometry(0.18, 2.6, 0.18), 'column', vx, 1.4, 3.2, 0, 'Veranda Column', 0x9cf0ff, 0.95)
    );
    const rf = makeFloorGroup(1, 2.8);
    const slope = addPart(rf, new THREE.BoxGeometry(7.6, 0.2, 7.6), 'roof', 0, 0.55, 0.3, 1, 'Mono-Pitch Overhang Roof', 0x9cf0ff, 0.98);
    slope.rotation.x = 0.14;
    maxHeight = 4.1;
  } else if (nid === '2bhk') {
    // Practical L-shaped family house with front patio + dual-slope gable roof
    const fg = makeFloorGroup(0, 0);
    addBayCore(fg, 0, -1.8, -0.6, 5.6, 6.8, 2.9, '2 BHK Bedroom Wing', false);
    addBayCore(fg, 0, 2.6, 0.8, 4.8, 4.4, 2.9, '2 BHK Living & Dining Wing', true);
    // Patio deck nestled inside the L
    addPart(fg, new THREE.BoxGeometry(4.4, 0.18, 2.6), 'slab', 2.4, 0.09, -2.5, 0, 'Recessed Garden Patio', 0x39d98a, 0.9);
    const rf = makeFloorGroup(1, 2.9);
    // Distinct gable roof on main wing
    const pitchH = 1.65;
    const slopeLen = Math.hypot(3.6, pitchH);
    const ang = Math.atan2(pitchH, 3.6);
    const r1 = addPart(rf, new THREE.BoxGeometry(6.2, 0.18, slopeLen), 'roof', -1.8, pitchH / 2 + 0.15, -2.2, 1, 'Gable Roof Slope', 0x9cf0ff, 0.98);
    r1.rotation.x = -ang;
    const r2 = addPart(rf, new THREE.BoxGeometry(6.2, 0.18, slopeLen), 'roof', -1.8, pitchH / 2 + 0.15, 1.0, 1, 'Gable Roof Slope', 0x9cf0ff, 0.98);
    r2.rotation.x = ang;
    addPart(rf, new THREE.BoxGeometry(5.2, 0.24, 4.8), 'roof', 2.6, 0.12, 0.8, 1, 'Flat Living Roof Deck', 0x21d4fd, 0.95);
    maxHeight = 4.9;
  } else if (nid === '3bhk') {
    // Asymmetrical modern G+1 with carport wing, cantilever upper bay, vertical louver fins
    const g0 = makeFloorGroup(0, 0);
    addBayCore(g0, 0, -1.2, 0, 7.6, 7.0, 2.85, 'Ground Living & Kitchen', true);
    // Side carport awning
    addPart(g0, new THREE.BoxGeometry(3.4, 0.18, 5.4), 'slab', 4.3, 0.09, 0.2, 0, 'Carport Slab', 0x21d4fd, 0.9);
    addPart(g0, new THREE.BoxGeometry(0.22, 2.7, 0.22), 'column', 5.7, 1.44, 2.6, 0, 'Carport Steel Post', 0x9cf0ff, 0.95);
    addPart(g0, new THREE.BoxGeometry(0.22, 2.7, 0.22), 'column', 5.7, 1.44, -2.2, 0, 'Carport Steel Post', 0x9cf0ff, 0.95);
    addPart(g0, new THREE.BoxGeometry(3.6, 0.22, 5.6), 'roof', 4.3, 2.75, 0.2, 0, 'Carport Canopy Roof', 0x21d4fd, 0.95);

    const g1 = makeFloorGroup(1, 2.85);
    addBayCore(g1, 1, 0.6, 0.5, 9.2, 6.2, 2.75, 'Upper 3 Bedrooms (Cantilever Bay)');
    // Vertical architectural louver fins on front face
    for (let i = 0; i < 6; i++) {
      addPart(g1, new THREE.BoxGeometry(0.12, 2.45, 0.55), 'beam', -3.2 + i * 0.48, 1.4, 3.85, 1, 'Vertical Sun Louver Fin', 0xffffff, 0.92);
    }
    addPart(g1, new THREE.BoxGeometry(9.6, 0.22, 1.2), 'slab', 0.6, 0.11, 3.9, 1, 'Front Balcony Deck', 0x21d4fd, 0.95);
    addPart(g1, new THREE.BoxGeometry(9.6, 0.72, 0.08), 'facade', 0.6, 0.55, 4.45, 1, 'Glass Balcony Railing', 0x9cf0ff, 0.85);

    const rf = makeFloorGroup(2, 5.6);
    addPart(rf, new THREE.BoxGeometry(9.6, 0.24, 6.6), 'roof', 0.6, 0.12, 0.5, 2, 'Parapet Roof Slab', 0x21d4fd, 0.98);
    addPart(rf, new THREE.BoxGeometry(2.6, 1.45, 2.4), 'roof', -2.4, 0.95, -1.2, 2, 'Staircase Headroom', 0x9cf0ff, 0.95);
    maxHeight = 7.4;
  } else if (nid === '4bhk') {
    // Spacious H-shaped twin-wing home with double-height central glass atrium foyer
    const g0 = makeFloorGroup(0, 0);
    addBayCore(g0, 0, -4.1, 0, 4.2, 8.2, 2.9, 'West Bedroom Wing');
    addBayCore(g0, 0, 4.1, 0, 4.2, 8.2, 2.9, 'East Guest & Dining Wing');
    addBayCore(g0, 0, 0, -0.4, 4.0, 5.4, 5.6, 'Double-Height Atrium Foyer', true);

    const g1 = makeFloorGroup(1, 2.9);
    addBayCore(g1, 1, -4.1, 0, 4.2, 8.0, 2.75, 'West Master Suite');
    addBayCore(g1, 1, 4.1, 0, 4.2, 8.0, 2.75, 'East Family Suite');
    // Connecting sky-bridge balcony across the atrium
    addPart(g1, new THREE.BoxGeometry(4.2, 0.22, 1.8), 'slab', 0, 0.11, 2.8, 1, 'Atrium Sky-Bridge Balcony', 0x9cf0ff, 0.98);
    addPart(g1, new THREE.BoxGeometry(4.2, 0.72, 0.08), 'facade', 0, 0.55, 3.65, 1, 'Sky-Bridge Railing', 0xffffff, 0.9);

    const rf = makeFloorGroup(2, 5.65);
    addPart(rf, new THREE.BoxGeometry(13.0, 0.26, 8.6), 'roof', 0, 0.13, 0, 2, 'Grand Terrace Roof Slab', 0x21d4fd, 0.98);
    for (let i = -3; i <= 3; i++) {
      addPart(rf, new THREE.BoxGeometry(0.18, 0.2, 4.4), 'beam', i * 0.72, 1.55, 0, 2, 'Central Pergola Beam', 0x9cf0ff, 0.95);
    }
    maxHeight = 7.6;
  } else if (nid === 'duplex') {
    // Iconic stepped duplex featuring full-height vertical glazed stair tower spine
    const g0 = makeFloorGroup(0, 0);
    addBayCore(g0, 0, -1.0, 0, 7.6, 7.6, 2.85, 'Duplex Lower Level', true);
    // Full-height vertical glowing glass stair tower spine
    addPart(g0, new THREE.BoxGeometry(2.3, 6.9, 5.8), 'facade', 3.9, 3.45, 0.5, 0, 'Full-Height Stair Tower Spine', 0x9cf0ff, 0.98, 0x0f7fff);
    for (let k = 0; k < 4; k++) {
      addPart(g0, new THREE.BoxGeometry(2.4, 0.14, 5.9), 'beam', 3.9, 1.4 + k * 1.4, 0.5, 0, 'Stair Tower Lighting Band', 0xffffff, 0.95);
    }
    const g1 = makeFloorGroup(1, 2.85);
    addBayCore(g1, 1, -1.4, -0.3, 6.8, 6.6, 2.8, 'Duplex Upper Living Level');
    addPart(g1, new THREE.BoxGeometry(7.0, 0.22, 2.0), 'slab', -1.4, 0.11, 3.6, 1, 'Upper Lounge Deck', 0x21d4fd, 0.95);
    const rf = makeFloorGroup(2, 5.65);
    const r = addPart(rf, new THREE.BoxGeometry(8.0, 0.22, 8.2), 'roof', -1.2, 0.5, 0.1, 2, 'Stepped Sloped Roof', 0x9cf0ff, 0.98);
    r.rotation.z = 0.12;
    maxHeight = 7.4;
  } else if (nid === 'villa') {
    // Luxury resort villa: infinity pool terrace + floating upper pavilion + pergola deck
    const g0 = makeFloorGroup(0, 0);
    addBayCore(g0, 0, -1.6, -1.2, 10.6, 6.4, 3.0, 'Villa Ground Lounge & Dining', true);
    // Glowing cyan infinity swimming pool deck at front right
    addPart(g0, new THREE.BoxGeometry(11.6, 0.22, 3.8), 'slab', 0, 0.11, 3.3, 0, 'Pool Terrace Deck', 0x21d4fd, 0.92);
    addPart(g0, new THREE.BoxGeometry(6.8, 0.28, 2.4), 'facade', 1.8, 0.18, 3.4, 0, 'Infinity Swimming Pool', 0x21d4fd, 0.98, 0x00d4ff);

    const g1 = makeFloorGroup(1, 3.0);
    addBayCore(g1, 1, 0.8, -0.6, 9.8, 6.2, 2.9, 'Floating Upper Master Suites');
    addPart(g1, new THREE.BoxGeometry(12.2, 0.24, 1.8), 'slab', 0.2, 0.12, 2.9, 1, 'Cantilever Sky Balcony', 0x9cf0ff, 0.98);
    addPart(g1, new THREE.BoxGeometry(12.2, 0.72, 0.08), 'facade', 0.2, 0.56, 3.76, 1, 'Frameless Glass Guardrail', 0xffffff, 0.9);

    const rf = makeFloorGroup(2, 5.9);
    addPart(rf, new THREE.BoxGeometry(10.8, 0.26, 6.8), 'roof', 0.4, 0.13, -0.6, 2, 'Sky Terrace Slab', 0x21d4fd, 0.98);
    for (let i = -4; i <= 4; i++) {
      addPart(rf, new THREE.BoxGeometry(0.16, 0.2, 4.6), 'beam', i * 0.95, 1.85, -0.6, 2, 'Luxury Steel Pergola Louver', 0x9cf0ff, 0.95);
    }
    addPart(rf, new THREE.BoxGeometry(0.24, 1.65, 0.24), 'column', -3.6, 1.0, -2.6, 2, 'Pergola Post', 0x9cf0ff, 0.95);
    addPart(rf, new THREE.BoxGeometry(0.24, 1.65, 0.24), 'column', 3.6, 1.0, -2.6, 2, 'Pergola Post', 0x9cf0ff, 0.95);
    addPart(rf, new THREE.BoxGeometry(0.24, 1.65, 0.24), 'column', -3.6, 1.0, 1.4, 2, 'Pergola Post', 0x9cf0ff, 0.95);
    addPart(rf, new THREE.BoxGeometry(0.24, 1.65, 0.24), 'column', 3.6, 1.0, 1.4, 2, 'Pergola Post', 0x9cf0ff, 0.95);
    maxHeight = 8.2;
  } else if (nid === 'independent_house') {
    // Classic standalone residence with compound plinth, columned entrance portico & rooftop cabin
    const g0 = makeFloorGroup(0, 0);
    addBayCore(g0, 0, 0, -0.4, 9.6, 7.2, 2.9, 'Independent House Ground Floor', true);
    // Columned entrance portico canopy
    addPart(g0, new THREE.BoxGeometry(3.4, 0.22, 1.8), 'roof', 0, 2.7, 3.9, 0, 'Entrance Portico Canopy', 0x9cf0ff, 0.95);
    addPart(g0, new THREE.BoxGeometry(0.24, 2.6, 0.24), 'column', -1.4, 1.3, 4.5, 0, 'Portico Pillar', 0xffffff, 0.95);
    addPart(g0, new THREE.BoxGeometry(0.24, 2.6, 0.24), 'column', 1.4, 1.3, 4.5, 0, 'Portico Pillar', 0xffffff, 0.95);

    for (let f = 1; f < targetFloors; f++) {
      const fg = makeFloorGroup(f, f * 2.9);
      addBayCore(fg, f, 0, -0.4, 9.0, 6.8, 2.75, `Upper Residence Floor ${f + 1}`);
      if (balconyStyle !== 'none') {
        addPart(fg, new THREE.BoxGeometry(9.4, 0.2, 1.3), 'slab', 0, 0.1, 3.55, f, 'Front Balcony Slab', 0x21d4fd, 0.95);
      }
    }
    const topY = targetFloors * 2.85;
    const rf = makeFloorGroup(targetFloors, topY);
    addPart(rf, new THREE.BoxGeometry(9.4, 0.26, 7.2), 'roof', 0, 0.13, -0.4, targetFloors, 'Roof Slab & Parapet', 0x21d4fd, 0.98);
    addPart(rf, new THREE.BoxGeometry(2.6, 1.6, 2.4), 'roof', -2.0, 1.05, -1.6, targetFloors, 'Stair Cabin', 0x9cf0ff, 0.95);
    maxHeight = topY + 2.2;
  } else if (nid === 'warehouse') {
    // Pre-engineered steel portal frame warehouse + ridge ventilator + 3 loading docks
    const fg = makeFloorGroup(0, 0);
    const w = 15.6;
    const d = 10.0;
    const wallH = 5.4;
    addPart(fg, new THREE.BoxGeometry(w + 0.8, 0.28, d + 0.8), 'slab', 0, 0.14, 0, 0, 'VDF Industrial Floor Slab', 0x21d4fd, 0.95);
    const bays = 6;
    for (let i = 0; i < bays; i++) {
      const bx = -w / 2 + 0.5 + (i * (w - 1.0)) / (bays - 1);
      addPart(fg, new THREE.BoxGeometry(0.3, wallH, 0.3), 'column', bx, wallH / 2 + 0.14, -d / 2 + 0.35, 0, 'Steel Portal Column', 0x9cf0ff, 0.95);
      addPart(fg, new THREE.BoxGeometry(0.3, wallH, 0.3), 'column', bx, wallH / 2 + 0.14, d / 2 - 0.35, 0, 'Steel Portal Column', 0x9cf0ff, 0.95);
      const rLen = Math.hypot(d / 2, 2.2);
      const rAng = Math.atan2(2.2, d / 2);
      const r1 = addPart(fg, new THREE.BoxGeometry(0.2, 0.26, rLen), 'roof', bx, wallH + 1.24, -d / 4, 0, 'Roof Truss Rafter', 0x21d4fd, 0.98);
      r1.rotation.x = -rAng;
      const r2 = addPart(fg, new THREE.BoxGeometry(0.2, 0.26, rLen), 'roof', bx, wallH + 1.24, d / 4, 0, 'Roof Truss Rafter', 0x21d4fd, 0.98);
      r2.rotation.x = rAng;
      createEnergyPulse(fg, new THREE.Vector3(bx, 0.2, d / 2 - 0.3), new THREE.Vector3(bx, wallH, d / 2 - 0.3), 1.15, i * 0.2, geos, mats, pulses);
    }
    // Ridge ventilator monitor
    addPart(fg, new THREE.BoxGeometry(w * 0.72, 0.85, 1.4), 'roof', 0, wallH + 2.65, 0, 0, 'Ridge Ventilator Monitor', 0xffffff, 0.95);
    addPart(fg, new THREE.BoxGeometry(w - 0.8, wallH - 0.4, d - 0.8), 'facade', 0, wallH / 2 + 0.18, 0, 0, 'Insulated Steel Cladding', 0x087bff, 0.45);
    for (let k = -1; k <= 1; k++) {
      addPart(fg, new THREE.BoxGeometry(2.3, 2.9, 0.18), 'beam', k * 4.0, 1.6, d / 2 - 0.22, 0, 'Loading Dock Bay Door', 0x9cf0ff, 0.98);
    }
    maxHeight = wallH + 3.4;
  } else if (nid === 'commercial') {
    // Retail arcade podium + overhanging office glass blocks + vertical signage blade fin
    const g0 = makeFloorGroup(0, 0);
    addBayCore(g0, 0, 0, 0, 13.8, 9.4, 3.2, 'Retail Podium Arcade', true);
    addPart(g0, new THREE.BoxGeometry(14.8, 0.28, 2.2), 'roof', 0, 3.1, 5.4, 0, 'Commercial Canopy Overhang', 0xffffff, 0.98);
    const levels = Math.max(2, targetFloors);
    for (let f = 1; f < levels; f++) {
      const fg = makeFloorGroup(f, 3.2 + (f - 1) * 2.4);
      const shiftX = f % 2 === 0 ? 0.45 : -0.45;
      addBayCore(fg, f, shiftX, -0.2, 11.4, 8.2, 2.4, `Commercial Office Level ${f + 1}`);
    }
    const topY = 3.2 + (levels - 1) * 2.4;
    // Dramatic vertical glowing signage blade fin on corner
    addPart(group, new THREE.BoxGeometry(0.42, topY + 1.4, 1.6), 'beam', -6.1, (topY + 1.4) / 2, 4.1, 0, 'Architectural Signage Blade Fin', 0xffffff, 0.98);
    const rf = makeFloorGroup(levels, topY);
    addPart(rf, new THREE.BoxGeometry(11.8, 0.26, 8.4), 'roof', 0, 0.13, -0.2, levels, 'Roof Deck', 0x21d4fd, 0.98);
    addPart(rf, new THREE.BoxGeometry(5.6, 1.1, 3.6), 'roof', 0, 0.8, -1.0, levels, 'MEP Rooftop Enclosure', 0x9cf0ff, 0.9);
    maxHeight = topY + 2.0;
  } else if (nid === 'office') {
    // Sleek stepped corporate glass headquarters with setback terraces & sky crown
    const levels = Math.max(4, targetFloors);
    let curY = 0;
    for (let f = 0; f < levels; f++) {
      const h = f === 0 ? 2.9 : 2.35;
      const shrink = Math.max(0.55, 1 - f * 0.08);
      const fg = makeFloorGroup(f, curY);
      addBayCore(fg, f, 0, 0, wBase * shrink, dBase * shrink, h, f === 0 ? 'Corporate Atrium Lobby' : `HQ Floor ${f + 1}`, f === 0);
      curY += h;
    }
    const rf = makeFloorGroup(levels, curY);
    addPart(rf, new THREE.BoxGeometry(wBase * 0.56, 0.34, dBase * 0.56), 'roof', 0, 0.17, 0, levels, 'Illuminated HQ Sky Crown', 0xffffff, 0.98);
    maxHeight = curY + 1.5;
  } else if (nid === 'apartment') {
    // Central shear-core apartment tower with alternating wrap balconies + spire
    const levels = Math.max(4, targetFloors);
    const fH = 2.25;
    for (let f = 0; f < levels; f++) {
      const fg = makeFloorGroup(f, f * fH);
      addBayCore(fg, f, 0, 0, 9.2, 8.4, fH, `Apartment Level ${f + 1}`, f === 0);
      // Alternating protruding balconies left/right
      const bx = f % 2 === 0 ? -5.0 : 5.0;
      addPart(fg, new THREE.BoxGeometry(1.5, 0.2, 5.2), 'slab', bx, 0.1, 0.6, f, `Level ${f + 1} — Corner Balcony`, 0x9cf0ff, 0.95);
    }
    const topY = levels * fH;
    const rf = makeFloorGroup(levels, topY);
    addPart(rf, new THREE.BoxGeometry(9.6, 0.28, 8.8), 'roof', 0, 0.14, 0, levels, 'Tower Crown Slab', 0x21d4fd, 0.98);
    addPart(rf, new THREE.BoxGeometry(3.2, 2.3, 3.2), 'column', 0, 1.29, 0, levels, 'Shear Core Elevator Overrun', 0xffffff, 0.98);
    addPart(rf, new THREE.CylinderGeometry(0.08, 0.18, 2.6, 8), 'beam', 0, 3.7, 0, levels, 'Crown Communication Spire', 0x21d4fd, 0.98);
    maxHeight = topY + 5.0;
  } else {
    // Custom parametric twin-bay pavilion responding to floors, roofStyle, balconyStyle
    const fH = 2.6;
    for (let f = 0; f < targetFloors; f++) {
      const fg = makeFloorGroup(f, f * fH);
      addBayCore(fg, f, 0, 0, wBase, dBase, fH, `Custom Level ${f + 1}`, f === 0);
      if (balconyStyle !== 'none' && f > 0) {
        addPart(fg, new THREE.BoxGeometry(wBase + (balconyStyle === 'wrap' ? 1.4 : 0.2), 0.2, 1.4), 'slab', 0, 0.1, dBase / 2 + 0.65, f, 'Custom Balcony Deck', 0x9cf0ff, 0.95);
      }
    }
    const topY = targetFloors * fH;
    const rf = makeFloorGroup(targetFloors, topY);
    addPart(rf, new THREE.BoxGeometry(wBase + 0.4, 0.24, dBase + 0.4), 'roof', 0, 0.12, 0, targetFloors, 'Custom Roof Slab', 0x21d4fd, 0.98);
    if (roofStyle === 'sloped' || roofStyle === 'gable') {
      const pH = 1.9;
      const len = Math.hypot(dBase / 2 + 0.3, pH);
      const ang = Math.atan2(pH, dBase / 2 + 0.3);
      const p1 = addPart(rf, new THREE.BoxGeometry(wBase + 0.6, 0.18, len), 'roof', 0, pH / 2 + 0.2, -dBase / 4, targetFloors, 'Pitched Roof', 0x9cf0ff, 0.98);
      p1.rotation.x = -ang;
      const p2 = addPart(rf, new THREE.BoxGeometry(wBase + 0.6, 0.18, len), 'roof', 0, pH / 2 + 0.2, dBase / 4, targetFloors, 'Pitched Roof', 0x9cf0ff, 0.98);
      p2.rotation.x = ang;
      maxHeight = topY + pH + 0.6;
    } else if (roofStyle === 'pergola') {
      for (let i = -3; i <= 3; i++) {
        addPart(rf, new THREE.BoxGeometry(0.18, 0.2, dBase * 0.6), 'beam', i * (wBase * 0.11), 1.6, 0, targetFloors, 'Pergola Beam', 0x9cf0ff, 0.95);
      }
      maxHeight = topY + 2.2;
    } else {
      maxHeight = topY + 1.4;
    }
  }

  // Animated vertical holographic scanning beam
  const scanGeo = regGeo(new THREE.PlaneGeometry(wBase + 4.8, dBase + 4.8), geos);
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x21d4fd,
    transparent: true,
    opacity: 0.13,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  mats.push(scanMat);
  const scanPlane = new THREE.Mesh(scanGeo, scanMat);
  scanPlane.rotation.x = Math.PI / 2;
  scanPlane.position.y = 0.8;
  const scanEdges = regGeo(new THREE.EdgesGeometry(scanGeo), geos);
  const scanLineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 });
  mats.push(scanLineMat);
  scanPlane.add(new THREE.LineSegments(scanEdges, scanLineMat));
  group.add(scanPlane);

  return {
    group,
    floors,
    floorBaseYs,
    meshesByType,
    edgeLines,
    pulses,
    scanPlane,
    maxHeight,
    disposables: { geometries: geos, materials: mats },
  };
}

export interface InteriorCustomizeOptions {
  roomId: InteriorRoomId;
  variantId?: string;
  style: InteriorStyleId;
  wallColor: string;
  backWallColor?: string;
  leftWallColor?: string;
  rightWallColor?: string;
  ceilingColor?: string;
  paintFinish?: string;
  floorColor: string;
  floorMaterial?: string;
  lightingFixture?: string;
  ceilingDesign?: string;
  curtainsEnabled?: boolean;
  curtainColor?: string;
  decorEnabled?: boolean;
  furnitureLayout: 'Compact' | 'Balanced' | 'Spacious';
}

function makeWallFinishTexture(finish?: string): THREE.CanvasTexture | null {
  if (!finish || finish === 'Matte Paint') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 128);
  if (finish === 'Texture Paint') {
    for (let i = 0; i < 650; i++) {
      const a = 0.04 + Math.random() * 0.08;
      ctx.fillStyle = `rgba(15,35,65,${a})`;
      ctx.fillRect(Math.random() * 128, Math.random() * 128, 3, 2);
    }
  } else if (finish === 'Wallpaper') {
    ctx.strokeStyle = 'rgba(8,123,255,0.18)';
    ctx.lineWidth = 2;
    for (let x = 0; x < 128; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 12, 64);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }
  } else if (finish === 'Wood Finish') {
    for (let x = 0; x < 128; x += 16) {
      ctx.fillStyle = x % 32 === 0 ? 'rgba(92,58,33,0.18)' : 'rgba(92,58,33,0.08)';
      ctx.fillRect(x, 0, 14, 128);
      ctx.fillStyle = 'rgba(40,24,10,0.22)';
      ctx.fillRect(x + 14, 0, 2, 128);
    }
  } else if (finish === 'Stone Finish') {
    ctx.strokeStyle = 'rgba(30,41,59,0.25)';
    ctx.lineWidth = 2;
    for (let y = 0; y < 128; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y);
      ctx.stroke();
      const offset = (y / 32) % 2 === 0 ? 0 : 28;
      for (let x = offset; x < 128; x += 56) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 32);
        ctx.stroke();
      }
    }
  } else if (finish === 'Decorative Finish') {
    const grad = ctx.createLinearGradient(0, 0, 128, 128);
    grad.addColorStop(0, 'rgba(33,212,253,0.14)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    grad.addColorStop(1, 'rgba(8,123,255,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function normalizeStyleKey(style?: string): 'Modern Luxury' | 'Minimalist' | 'Contemporary' | 'Traditional Indian' | 'Scandinavian' {
  switch (style) {
    case 'Modern Luxury':
    case 'Luxury':
    case 'Classic Luxury':
    case 'Premium Modern':
      return 'Modern Luxury';
    case 'Minimalist':
    case 'Elegant Compact':
    case 'Budget-Friendly':
      return 'Minimalist';
    case 'Traditional Indian':
    case 'Traditional':
    case 'Rustic':
      return 'Traditional Indian';
    case 'Scandinavian':
      return 'Scandinavian';
    case 'Contemporary':
    case 'Modern':
    case 'Industrial':
    case 'Futuristic':
    default:
      return 'Contemporary';
  }
}

function makeFloorTexture(
  style: 'Modern Luxury' | 'Minimalist' | 'Contemporary' | 'Traditional Indian' | 'Scandinavian',
  baseHex: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = baseHex || '#d8dce1';
  ctx.fillRect(0, 0, 256, 256);

  if (style === 'Modern Luxury') {
    // Veined Calacatta marble slabs with subtle gold & charcoal veins
    ctx.strokeStyle = 'rgba(100, 110, 125, 0.24)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo((i * 46) % 256, 0);
      ctx.bezierCurveTo(60 + i * 20, 90, 180 - i * 18, 170, (i * 68 + 90) % 256, 256);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(201, 162, 75, 0.26)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.bezierCurveTo(110, 100, 150, 150, 240, 256);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(201, 162, 75, 0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, 126, 126);
    ctx.strokeRect(129, 129, 126, 126);
  } else if (style === 'Scandinavian') {
    // Pale wide-plank Nordic oak floorboards
    for (let y = 0; y < 256; y += 32) {
      const shade = (y / 32) % 2 === 0 ? 'rgba(255,250,242,0.22)' : 'rgba(155,120,82,0.14)';
      ctx.fillStyle = shade;
      ctx.fillRect(0, y, 256, 30);
      ctx.fillStyle = 'rgba(120,90,60,0.28)';
      ctx.fillRect(0, y + 30, 256, 2);
      const seamX = (y / 32) % 2 === 0 ? 110 : 210;
      ctx.fillRect(seamX, y, 2, 32);
    }
  } else if (style === 'Traditional Indian') {
    // Warm terracotta / sandstone courtyard tile grid with diamond motif
    ctx.strokeStyle = 'rgba(92, 42, 20, 0.36)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let y = 0; y <= 256; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(212, 155, 56, 0.36)';
    ctx.lineWidth = 1.5;
    for (let gx = 0; gx < 256; gx += 64) {
      for (let gy = 0; gy < 256; gy += 64) {
        ctx.beginPath();
        ctx.moveTo(gx + 32, gy + 12);
        ctx.lineTo(gx + 52, gy + 32);
        ctx.lineTo(gx + 32, gy + 52);
        ctx.lineTo(gx + 12, gy + 32);
        ctx.closePath();
        ctx.stroke();
      }
    }
  } else if (style === 'Contemporary') {
    // Subtle speckled architectural terrazzo
    const dotColors = ['rgba(38,64,96,0.25)', 'rgba(122,84,56,0.26)', 'rgba(255,255,255,0.45)', 'rgba(100,116,139,0.24)'];
    for (let i = 0; i < 160; i++) {
      const px = (i * 73) % 256;
      const py = (i * 137) % 256;
      const r = 1.5 + (i % 4) * 1.1;
      ctx.fillStyle = dotColors[i % dotColors.length];
      ctx.fillRect(px, py, r, r * 0.85);
    }
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, 128, 128);
    ctx.strokeRect(128, 128, 128, 128);
  } else {
    // Minimalist micro-cement subtle matte clouding
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.1)' : 'rgba(110,120,132,0.08)';
      ctx.beginPath();
      ctx.arc((i * 59) % 256, (i * 97) % 256, 18 + (i % 5) * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeJaaliTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#6e3b1f';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#f6d28b';
  for (let gx = 0; gx < 128; gx += 32) {
    for (let gy = 0; gy < 128; gy += 32) {
      ctx.beginPath();
      ctx.moveTo(gx + 16, gy + 4);
      ctx.lineTo(gx + 28, gy + 16);
      ctx.lineTo(gx + 16, gy + 28);
      ctx.lineTo(gx + 4, gy + 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#47220d';
      ctx.beginPath();
      ctx.arc(gx + 16, gy + 16, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f6d28b';
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function buildNeonInteriorRoom(opts: InteriorCustomizeOptions): BuiltNeonScene {
  const group = new THREE.Group();
  const floors: THREE.Group[] = [];
  const floorBaseYs: number[] = [];
  const edgeLines: THREE.LineSegments[] = [];
  const pulses: EnergyPulse[] = [];
  const meshesByType: Record<'column' | 'beam' | 'slab' | 'facade' | 'roof', THREE.Mesh[]> = {
    column: [],
    beam: [],
    slab: [],
    facade: [],
    roof: [],
  };
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const styleKey = normalizeStyleKey(opts.style);

  // Per-style architectural tokens (genuinely distinct furniture, materials & trim!)
  const styleTokens = {
    'Modern Luxury': {
      primary: 0x1e2f4a, // royal navy velvet / deep charcoal
      secondary: 0xebe6dc, // cream marble
      accent: 0xc9a24b, // brushed brass
      wood: 0x3b2c20, // dark walnut
      metal: 0xd4af5a, // champagne gold
      rug: 0x2c3e59,
      rugBorder: 0xc9a24b,
      edge: 0xd4af5a,
      floorRough: 0.14,
      metalnessBoost: 0.65,
      slatColor: 0xc9a24b,
      curtainHex: 0xc9a24b,
    },
    Minimalist: {
      primary: 0xe9edf2, // pale matte linen
      secondary: 0xffffff, // pure architectural white
      accent: 0x2d3748, // matte black steel
      wood: 0xc7ccd1, // bleached stone/ash
      metal: 0x1e293b,
      rug: 0xdde1e6,
      rugBorder: 0xcbd2d9,
      edge: 0x94a3b8,
      floorRough: 0.68,
      metalnessBoost: 0.12,
      slatColor: 0xcbd5e1,
      curtainHex: 0xe2e8f0,
    },
    Contemporary: {
      primary: 0x2b5075, // slate blue-teal
      secondary: 0xedf2f7, // crisp alabaster
      accent: 0x7a5438, // warm walnut
      wood: 0x7a5438,
      metal: 0x334155,
      rug: 0x475e78,
      rugBorder: 0x21d4fd,
      edge: 0x21d4fd,
      floorRough: 0.34,
      metalnessBoost: 0.32,
      slatColor: 0x7a5438,
      curtainHex: 0x64748b,
    },
    'Traditional Indian': {
      primary: 0x8d3b24, // terracotta / sindoor upholstery
      secondary: 0xf4e4c9, // sandalwood cream
      accent: 0xd49b38, // antique brass
      wood: 0x6e3b1f, // carved teak
      metal: 0xc98a2c,
      rug: 0x9e3f22,
      rugBorder: 0xd49b38,
      edge: 0xfbbf24,
      floorRough: 0.62,
      metalnessBoost: 0.42,
      slatColor: 0x6e3b1f,
      curtainHex: 0xb45309,
    },
    Scandinavian: {
      primary: 0x9eb3ae, // soft Nordic sage
      secondary: 0xfafbfc, // birch white
      accent: 0xd1b189, // pale honey oak
      wood: 0xd1b189,
      metal: 0x64748b,
      rug: 0xf0ece3,
      rugBorder: 0xd8c9b5,
      edge: 0x8cebff,
      floorRough: 0.56,
      metalnessBoost: 0.1,
      slatColor: 0xd1b189,
      curtainHex: 0xeef2f3,
    },
  }[styleKey];

  const safeColor = (c: string | undefined, fb: string) => new THREE.Color(c || fb).getHex();
  const backWallHex = safeColor(opts.backWallColor || opts.wallColor, '#edf3f9');
  const leftWallHex = safeColor(opts.leftWallColor || opts.wallColor, '#f1f5f9');
  const rightWallHex = safeColor(opts.rightWallColor || opts.wallColor, '#264060');
  const floorHexStr = opts.floorColor || '#d9dfe6';
  const ceilHex = safeColor(opts.ceilingColor, '#f8fafc');
  const curtainHex = opts.curtainColor ? safeColor(opts.curtainColor, '#64748b') : styleTokens.curtainHex;

  const finishTex = makeWallFinishTexture(opts.paintFinish);
  if (finishTex) {
    finishTex.colorSpace = THREE.SRGBColorSpace;
    textures.push(finishTex);
  }
  const floorTex = makeFloorTexture(styleKey, floorHexStr);
  textures.push(floorTex);
  const jaaliTex = styleKey === 'Traditional Indian' ? makeJaaliTexture() : null;
  if (jaaliTex) textures.push(jaaliTex);

  const roomGrp = new THREE.Group();
  floors.push(roomGrp);
  floorBaseYs.push(0);
  group.add(roomGrp);

  const addBox = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    type: 'column' | 'beam' | 'slab' | 'facade' | 'roof',
    colorHex: number,
    label: string,
    edgeColor = styleTokens.edge,
    mapOverride?: THREE.Texture | null,
    opacityOverride?: number,
    metalnessOverride?: number,
    roughnessOverride?: number
  ) => {
    const useWhiteBase = mapOverride && mapOverride !== finishTex;
    const g = regGeo(new THREE.BoxGeometry(w, h, d), geos);
    const m = new THREE.MeshStandardMaterial({
      color: useWhiteBase ? 0xffffff : colorHex,
      map: mapOverride || undefined,
      emissive: type === 'facade' ? 0x05182e : 0x041225,
      emissiveIntensity: styleKey === 'Modern Luxury' ? 0.08 : 0.1,
      roughness: roughnessOverride ?? (type === 'slab' ? styleTokens.floorRough : 0.5),
      metalness: metalnessOverride ?? (type === 'beam' ? styleTokens.metalnessBoost * 0.6 : 0.12),
      transparent: (opacityOverride ?? 1) < 0.99,
      opacity: opacityOverride ?? (type === 'slab' ? 0.98 : type === 'facade' ? 0.92 : 0.97),
    });
    const storedCol = useWhiteBase ? 0xffffff : colorHex;
    m.userData = { baseColor: storedCol, realisticColor: storedCol };
    mats.push(m);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.layers.enable(1);
    mesh.userData = { floorIndex: 0, componentType: type, label };
    roomGrp.add(mesh);
    meshesByType[type].push(mesh);
    attachGlowEdge(mesh, edgeColor, type === 'facade' ? 0.45 : 0.62, geos, mats, edgeLines);
    return mesh;
  };

  const addCyl = (
    rTop: number,
    rBot: number,
    h: number,
    x: number,
    y: number,
    z: number,
    type: 'column' | 'beam' | 'slab' | 'facade' | 'roof',
    colorHex: number,
    label: string,
    metalness = 0.25,
    roughness = 0.35
  ) => {
    const g = regGeo(new THREE.CylinderGeometry(rTop, rBot, h, 24), geos);
    const m = new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness,
      metalness,
      emissive: 0x041225,
      emissiveIntensity: 0.06,
    });
    m.userData = { baseColor: colorHex, realisticColor: colorHex };
    mats.push(m);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.layers.enable(1);
    mesh.userData = { floorIndex: 0, componentType: type, label };
    roomGrp.add(mesh);
    meshesByType[type].push(mesh);
    return mesh;
  };

  const rw = opts.roomId === 'pooja_room' || opts.roomId === 'bathroom' ? 7.6 : 9.4;
  const rd = opts.roomId === 'kitchen' ? 7.6 : 7.4;
  const rh = opts.roomId === 'staircase' ? 5.0 : 3.6;

  // Floor slab with procedural STYLE texture (Marble / Micro-cement / Terrazzo / Terracotta / Oak Planks)
  addBox(rw, 0.22, rd, 0, -0.11, 0, 'slab', 0xffffff, `${opts.roomId.toUpperCase()} — ${styleKey} Floor`, styleTokens.edge, floorTex, 0.99, styleKey === 'Modern Luxury' ? 0.18 : 0.06, styleTokens.floorRough);

  // Room Walls
  addBox(rw, rh, 0.2, 0, rh / 2, -rd / 2, 'facade', backWallHex, `Back Wall (${opts.paintFinish || 'Matte Paint'})`, styleTokens.edge, finishTex, 0.96);
  addBox(0.2, rh, rd, -rw / 2, rh / 2, 0, 'facade', leftWallHex, 'Left Wall', styleTokens.edge, null, 0.94);
  addBox(0.2, rh, rd * 0.56, rw / 2, rh / 2, -rd * 0.22, 'facade', rightWallHex, 'Right Accent Wall', styleTokens.edge, finishTex, 0.94);

  // Baseboards matching style
  addBox(rw, 0.14, 0.06, 0, 0.07, -rd / 2 + 0.13, 'beam', styleTokens.accent, 'Skirting Trim', styleTokens.edge);
  addBox(0.06, 0.14, rd, -rw / 2 + 0.13, 0.07, 0, 'beam', styleTokens.accent, 'Skirting Trim', styleTokens.edge);

  // Signature STYLE wall architecture (unmistakable visual shift!)
  if (styleKey === 'Modern Luxury') {
    // Vertical brushed brass inlay strips & gilded wall frames
    [-3.6, -2.0, -0.4, 1.2, 2.8].forEach((bx) => {
      addBox(0.05, rh - 0.3, 0.05, bx, rh / 2, -rd / 2 + 0.12, 'beam', styleTokens.metal, 'Brass Wall Inlay', styleTokens.metal, null, 0.99, 0.85, 0.25);
    });
    // Left wall wainscoting moulding frame
    addBox(0.06, 1.1, rd * 0.72, -rw / 2 + 0.13, 0.65, 0, 'beam', styleTokens.accent, 'Luxury Wainscoting Panel', styleTokens.metal, null, 0.98, 0.55, 0.35);
  } else if (styleKey === 'Contemporary') {
    // Fluted vertical walnut slats feature panel on back-left
    for (let s = 0; s < 9; s++) {
      addBox(0.11, rh - 0.2, 0.09, -4.1 + s * 0.28, rh / 2, -rd / 2 + 0.14, 'beam', styleTokens.slatColor, 'Fluted Walnut Slat', styleTokens.edge);
    }
  } else if (styleKey === 'Traditional Indian') {
    // Carved teak pillars + ornamental JAALI lattice feature panel!
    [-3.9, 3.9].forEach((px) => {
      addCyl(0.16, 0.2, rh, px, rh / 2, -rd / 2 + 0.38, 'column', styleTokens.wood, 'Carved Teak Pillar', 0.2, 0.55);
      addBox(0.46, 0.18, 0.46, px, 0.09, -rd / 2 + 0.38, 'slab', styleTokens.accent, 'Brass Pillar Base', styleTokens.edge, null, 0.99, 0.75, 0.28);
      addBox(0.48, 0.18, 0.48, px, rh - 0.09, -rd / 2 + 0.38, 'beam', styleTokens.accent, 'Carved Pillar Capital', styleTokens.edge, null, 0.99, 0.75, 0.28);
    });
    if (jaaliTex) {
      addBox(2.2, 2.2, 0.1, -2.2, 1.65, -rd / 2 + 0.16, 'facade', 0xffffff, 'Traditional Jaali Lattice Screen', styleTokens.accent, jaaliTex, 0.99);
    }
  } else if (styleKey === 'Scandinavian') {
    // Pale oak half-height dado paneling on left wall
    addBox(0.06, 1.05, rd - 0.4, -rw / 2 + 0.13, 0.53, 0, 'beam', styleTokens.wood, 'Nordic Oak Dado Panel', styleTokens.edge);
    addBox(0.09, 0.08, rd - 0.4, -rw / 2 + 0.15, 1.07, 0, 'beam', styleTokens.wood, 'Oak Picture Ledge', styleTokens.edge);
  }

  // Ceiling Structure (driven by style + user override)
  const effectiveCeiling = opts.ceilingDesign || (styleKey === 'Traditional Indian' ? 'Coffered Wood' : styleKey === 'Minimalist' || styleKey === 'Scandinavian' ? 'Plain' : 'False Ceiling Cove');
  if (effectiveCeiling === 'Coffered Wood') {
    addBox(rw, 0.14, rd * 0.44, 0, rh + 0.05, -rd * 0.28, 'roof', ceilHex, 'Coffered Ceiling', styleTokens.edge, null, 0.65);
    [-3.0, -1.0, 1.0, 3.0].forEach((bx) => {
      addBox(0.22, 0.18, rd * 0.85, bx, rh - 0.06, -rd * 0.06, 'beam', styleTokens.wood, 'Ceiling Wood Beam', styleTokens.edge);
    });
    addBox(rw - 0.4, 0.14, 0.2, 0, rh - 0.06, -1.2, 'beam', styleTokens.wood, 'Cross Timber Beam', styleTokens.edge);
  } else if (effectiveCeiling === 'Plain') {
    addBox(rw, 0.1, 0.14, 0, rh, -rd / 2, 'beam', ceilHex, 'Minimal Shadow-Gap Trim', styleTokens.edge);
    if (styleKey === 'Scandinavian') {
      [-2.2, 2.2].forEach((bx) => addBox(0.12, 0.14, rd * 0.65, bx, rh - 0.05, -0.8, 'beam', styleTokens.wood, 'Pale Oak Ceiling Beam', styleTokens.edge));
    }
  } else {
    addBox(rw, 0.16, rd * 0.36, 0, rh + 0.02, -rd * 0.32, 'roof', ceilHex, 'False Ceiling Cove', styleTokens.edge, null, 0.68);
    addBox(rw - 0.6, 0.07, 0.16, 0, rh - 0.08, -rd * 0.16, 'beam', styleKey === 'Modern Luxury' ? 0xfde68a : 0x21d4fd, 'LED Cove Strip', 0xffffff);
  }

  // Window + Optional Drapery
  if (opts.roomId !== 'walk_in_wardrobe' && opts.roomId !== 'pooja_room') {
    addBox(3.0, 1.85, 0.24, 1.5, 2.02, -rd / 2 + 0.06, 'beam', 0x7dd3fc, 'Window Glazing', 0xffffff, null, 0.56);
    // Window mullions tailored to style
    addBox(0.08, 1.85, 0.28, 1.5, 2.02, -rd / 2 + 0.08, 'beam', styleTokens.accent, 'Window Frame', styleTokens.edge);
    if (opts.curtainsEnabled) {
      addBox(0.58, 2.95, 0.18, -0.25, 1.55, -rd / 2 + 0.24, 'facade', curtainHex, 'Left Curtain Drape', styleTokens.edge, null, 0.94);
      addBox(0.58, 2.95, 0.18, 3.25, 1.55, -rd / 2 + 0.24, 'facade', curtainHex, 'Right Curtain Drape', styleTokens.edge, null, 0.94);
      addBox(4.3, 0.06, 0.06, 1.5, 3.06, -rd / 2 + 0.26, 'beam', styleTokens.metal, 'Curtain Rod', styleTokens.edge);
    }
  }

  // Lighting Fixtures (distinct 3D geometry per style / selection)
  const effectiveFixture = opts.lightingFixture || (styleKey === 'Modern Luxury' ? 'Chandelier' : styleKey === 'Minimalist' ? 'Recessed LED' : styleKey === 'Contemporary' ? 'Linear Cove' : 'Warm Pendant');
  if (effectiveFixture === 'Chandelier') {
    addCyl(0.04, 0.04, 0.65, 0, rh - 0.34, -0.3, 'beam', styleTokens.metal, 'Chandelier Stem', 0.85, 0.2);
    const ringGeo = regGeo(new THREE.TorusGeometry(0.9, 0.055, 12, 36), geos);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 0.95, metalness: 0.8, roughness: 0.18 });
    mats.push(ringMat);
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.set(0, rh - 0.72, -0.3);
    roomGrp.add(ringMesh);
    const innerRingGeo = regGeo(new THREE.TorusGeometry(0.52, 0.04, 10, 28), geos);
    const innerRing = new THREE.Mesh(innerRingGeo, ringMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.set(0, rh - 0.92, -0.3);
    roomGrp.add(innerRing);
  } else if (effectiveFixture === 'Warm Pendant') {
    [-1.4, 1.4].forEach((px) => {
      addCyl(0.025, 0.025, 0.82, px, rh - 0.42, -0.2, 'beam', styleTokens.metal, 'Pendant Drop', 0.7, 0.3);
      addCyl(0.14, 0.38, 0.32, px, rh - 0.86, -0.2, 'roof', styleKey === 'Traditional Indian' ? 0xd49b38 : 0xf4efe6, 'Pendant Dome Shade', 0.35, 0.35);
    });
  } else if (effectiveFixture === 'Linear Cove') {
    addBox(4.8, 0.09, 0.18, 0, rh - 0.16, -0.2, 'beam', 0x21d4fd, 'Linear Architectural LED', 0xffffff);
  } else {
    [-2.4, 0, 2.4].forEach((lx) => addCyl(0.16, 0.16, 0.05, lx, rh - 0.05, -0.2, 'roof', 0xf8fafc, 'Recessed LED Spot', 0.2, 0.3));
  }

  // Subtle corner edge energy lines (calm, signature YANTRIK touch)
  createEnergyPulse(roomGrp, new THREE.Vector3(-rw / 2, rh, -rd / 2), new THREE.Vector3(rw / 2, rh, -rd / 2), 0.75, 0.1, geos, mats, pulses);
  createEnergyPulse(roomGrp, new THREE.Vector3(-rw / 2, 0.1, rd / 2), new THREE.Vector3(-rw / 2, rh, rd / 2), 0.82, 0.4, geos, mats, pulses);

  const scaleF = opts.furnitureLayout === 'Compact' ? 0.86 : opts.furnitureLayout === 'Spacious' ? 1.08 : 1.0;
  const v = opts.variantId || '';

  // Helper: Area rug styled uniquely per style
  const addAreaRug = (w: number, d: number, x: number, z: number) => {
    if (styleKey === 'Minimalist' && opts.decorEnabled === false) return;
    addBox(w, 0.03, d, x, 0.02, z, 'slab', styleTokens.rug, `${styleKey} Area Rug`, styleTokens.rugBorder, null, 0.96, 0, 0.95);
    if (styleKey === 'Traditional Indian' || styleKey === 'Modern Luxury') {
      addBox(w + 0.18, 0.022, d + 0.18, x, 0.014, z, 'slab', styleTokens.rugBorder, 'Rug Border', styleTokens.edge, null, 0.96, 0.15, 0.85);
    }
  };

  // --- DISTINCT 3D FURNITURE PER ROOM × STYLE ---
  if (opts.roomId === 'living') {
    addAreaRug(5.0, 3.2, -0.4, 0.3);

    if (styleKey === 'Traditional Indian') {
      // Carved Teak Diwan / Jhoola Lounge + Brass-inlaid Center Table + Low Bolsters
      addBox(4.0 * scaleF, 0.56, 1.3, -0.8, 0.28, -1.35, 'column', styleTokens.wood, 'Carved Teak Diwan Base', styleTokens.accent);
      addBox(3.75 * scaleF, 0.16, 1.15, -0.8, 0.62, -1.35, 'slab', styleTokens.primary, 'Terracotta Diwan Mattress', styleTokens.accent);
      addBox(3.9 * scaleF, 0.82, 0.16, -0.8, 0.92, -1.96, 'beam', styleTokens.wood, 'Carved Teak Backrest', styleTokens.accent);
      // Side round bolsters
      addCyl(0.16, 0.16, 1.0, -2.55, 0.78, -1.35, 'column', styleTokens.accent, 'Silk Bolster');
      addCyl(0.16, 0.16, 1.0, 0.95, 0.78, -1.35, 'column', styleTokens.accent, 'Silk Bolster');
      // Carved center table with turned legs
      addBox(1.8, 0.12, 1.05, -0.6, 0.44, 0.45, 'slab', styleTokens.wood, 'Carved Sheesham Table', styleTokens.accent);
      [-1.3, 0.1].forEach((tx) => [0.05, 0.85].forEach((tz) => addCyl(0.06, 0.08, 0.44, tx, 0.22, tz, 'column', styleTokens.wood, 'Turned Leg')));
      // Side wooden credenza + brass urn
      addBox(1.8, 0.72, 0.5, 2.7, 0.36, -3.05, 'beam', styleTokens.wood, 'Carved Sideboard', styleTokens.accent);
      addCyl(0.18, 0.12, 0.42, 2.7, 0.93, -3.05, 'column', styleTokens.metal, 'Brass Urli Decor', 0.85, 0.25);
    } else if (styleKey === 'Modern Luxury') {
      // Grand Tufted U-Sectional Lounge + Marble & Brass Coffee Table + Statement Media Wall
      addBox(4.8 * scaleF, 0.72, 1.15, -0.4, 0.36, 1.45, 'column', styleTokens.primary, 'Luxury Velvet Sofa Center', styleTokens.accent);
      addBox(1.15, 0.72, 2.5 * scaleF, -2.5, 0.36, 0.25, 'column', styleTokens.primary, 'Velvet Left Lounge', styleTokens.accent);
      addBox(1.15, 0.72, 2.5 * scaleF, 1.7, 0.36, 0.25, 'column', styleTokens.primary, 'Velvet Right Lounge', styleTokens.accent);
      // Marble plinth coffee table on brass base
      addBox(2.2, 0.14, 1.25, -0.4, 0.42, -0.25, 'slab', styleTokens.secondary, 'Calacatta Marble Table', styleTokens.accent, floorTex);
      addBox(1.85, 0.28, 0.92, -0.4, 0.14, -0.25, 'column', styleTokens.metal, 'Brushed Brass Base', styleTokens.accent, null, 0.99, 0.88, 0.2);
      // Floor-to-ceiling marble TV panel with brass surround
      addBox(4.2, 2.6, 0.12, -0.4, 1.45, -3.45, 'facade', styleTokens.secondary, 'Marble Feature TV Wall', styleTokens.accent, floorTex);
      addBox(2.9, 1.45, 0.08, -0.4, 1.72, -3.34, 'beam', 0x091322, 'OLED Cinema Screen', styleTokens.accent);
      addBox(4.2, 0.48, 0.56, -0.4, 0.24, -3.1, 'slab', styleTokens.wood, 'Floating Luxury Console', styleTokens.accent);
    } else if (styleKey === 'Scandinavian') {
      // Airy Pale Linen Sofa on Angled Oak Legs + Twin Round Nesting Tables + Reading Armchair
      addBox(3.5 * scaleF, 0.46, 1.05, -1.0, 0.44, -1.2, 'column', styleTokens.primary, 'Scandinavian Linen Sofa', styleTokens.edge);
      addBox(3.5 * scaleF, 0.55, 0.22, -1.0, 0.86, -1.62, 'beam', styleTokens.primary, 'Soft Back Cushion', styleTokens.edge);
      [-2.5, 0.5].forEach((lx) => [-1.6, -0.8].forEach((lz) => addCyl(0.04, 0.025, 0.24, lx, 0.12, lz, 'column', styleTokens.wood, 'Tapered Oak Leg')));
      // Twin round nesting oak coffee tables
      addCyl(0.68, 0.68, 0.06, -1.2, 0.42, 0.35, 'slab', styleTokens.wood, 'Round Oak Coffee Table');
      addCyl(0.45, 0.45, 0.06, -0.35, 0.34, 0.62, 'slab', styleTokens.secondary, 'Nesting Side Table');
      // Accent Lounge Chair
      addBox(0.9, 0.42, 0.9, 1.85, 0.38, 0.3, 'column', styleTokens.secondary, 'Nordic Accent Armchair', styleTokens.edge);
      addBox(0.9, 0.5, 0.18, 1.85, 0.72, 0.68, 'beam', styleTokens.secondary, 'Chair Back');
      // Minimal Oak Media Bench
      addBox(3.2, 0.42, 0.5, 1.4, 0.28, -3.1, 'beam', styleTokens.wood, 'Birch & Oak Media Console', styleTokens.edge);
    } else if (styleKey === 'Minimalist') {
      // Ultra-Low Monolithic Linear Sofa + Low Floating Bench + Pure Negative Space
      addBox(4.1 * scaleF, 0.36, 1.05, -0.9, 0.22, -1.45, 'column', styleTokens.primary, 'Low Platform Sofa', styleTokens.edge);
      addBox(4.1 * scaleF, 0.42, 0.18, -0.9, 0.58, -1.88, 'beam', styleTokens.primary, 'Linear Backrest', styleTokens.edge);
      addBox(2.0, 0.22, 0.95, -0.8, 0.12, 0.3, 'slab', styleTokens.secondary, 'Monolith Coffee Plinth', styleTokens.edge);
      addBox(4.4, 0.26, 0.45, -0.2, 0.36, -3.25, 'beam', styleTokens.secondary, 'Floating Minimal Shelf', styleTokens.edge);
      addBox(2.5, 1.35, 0.05, -0.2, 1.75, -3.48, 'facade', 0x1e293b, 'Frameless TV Panel', styleTokens.edge);
    } else {
      // Contemporary: Curved/Modular L-Sofa + Round Accent Table + Media Console (honoring variants too)
      if (v === 'living_ent') {
        addBox(5.2, 1.9, 0.14, 0, 1.6, -rd / 2 + 0.15, 'beam', 0x0f172a, 'Acoustic Theatre Screen', 0x21d4fd);
        [-1.8, -0.6, 0.6, 1.8].forEach((sx) => addBox(0.95, 0.75, 1.05, sx, 0.38, 0.9, 'column', styleTokens.primary, 'Theatre Recliner', 0x9cf0ff));
      } else {
        addBox(3.9 * scaleF, 0.64, 1.05, -1.0, 0.32, -1.45, 'column', styleTokens.primary, 'Modular Sectional Sofa', styleTokens.edge);
        addBox(1.08, 0.64, 2.25 * scaleF, -2.55, 0.32, -0.15, 'column', styleTokens.primary, 'Chaise Return', styleTokens.edge);
        addCyl(0.75, 0.75, 0.1, -0.5, 0.38, 0.35, 'slab', styleTokens.accent, 'Sculptural Walnut Coffee Table');
        addCyl(0.32, 0.44, 0.34, -0.5, 0.17, 0.35, 'column', styleTokens.metal, 'Drum Base');
        addBox(3.4, 0.48, 0.52, 1.6, 0.24, -3.12, 'beam', styleTokens.wood, 'Fluted Media Console', styleTokens.edge);
        addBox(2.6, 1.4, 0.08, 1.6, 1.68, -3.44, 'facade', 0x0f172a, 'Smart Display Wall', 0x21d4fd);
      }
    }
  } else if (opts.roomId === 'bedroom') {
    addAreaRug(4.6, 3.4, -0.4, -0.9);

    if (v === 'bed_kids') {
      addBox(2.2, 0.35, 1.15, -2.4, 0.45, -1.6, 'column', styleTokens.primary, 'Lower Bunk Bed', styleTokens.edge);
      addBox(2.2, 0.35, 1.15, -2.4, 1.85, -1.6, 'column', styleTokens.accent, 'Upper Bunk Bed', styleTokens.edge);
      [-3.4, -1.4].forEach((bx) => [-2.1, -1.1].forEach((bz) => addBox(0.12, 2.35, 0.12, bx, 1.18, bz, 'beam', styleTokens.wood, 'Bunk Post', styleTokens.edge)));
      addBox(2.1, 0.12, 0.85, 2.0, 0.78, -2.7, 'slab', styleTokens.secondary, 'Study Desk', styleTokens.edge);
    } else if (styleKey === 'Modern Luxury' || v === 'bed_luxury') {
      // Grand Four-Poster Brass Canopy King Bed + Tufted End Bench + Glass Wardrobe
      addBox(3.0 * scaleF, 0.62, 2.5 * scaleF, -0.4, 0.31, -1.25, 'column', styleTokens.primary, 'Upholstered King Bed', styleTokens.accent);
      addBox(3.2 * scaleF, 1.55, 0.2, -0.4, 0.85, -2.6, 'beam', styleTokens.primary, 'Tufted Velvet Headboard', styleTokens.accent);
      [-1.88, 1.08].forEach((px) => [-2.52, 0.02].forEach((pz) => addCyl(0.06, 0.06, 2.8, px, 1.4, pz, 'beam', styleTokens.metal, 'Brass Canopy Post', 0.9, 0.2)));
      addBox(3.06, 0.09, 2.64, -0.4, 2.8, -1.25, 'roof', styleTokens.metal, 'Canopy Brass Frame', styleTokens.accent, null, 0.99, 0.88, 0.2);
      addBox(1.85, 0.48, 0.56, -0.4, 0.24, 0.55, 'slab', styleTokens.secondary, 'Boucle Bed Bench', styleTokens.accent);
    } else if (styleKey === 'Traditional Indian') {
      // Heavy Carved Teakwood Bed with Arched Headboard + Brass Finials + Twin Wooden Nightstands
      addBox(2.9 * scaleF, 0.54, 2.35 * scaleF, -0.4, 0.27, -1.35, 'column', styleTokens.wood, 'Carved Teak Bed Frame', styleTokens.accent);
      addBox(2.7 * scaleF, 0.16, 2.15 * scaleF, -0.4, 0.58, -1.35, 'slab', styleTokens.secondary, 'Embroidered Bedding', styleTokens.accent);
      addBox(3.05 * scaleF, 1.55, 0.22, -0.4, 0.92, -2.6, 'beam', styleTokens.wood, 'Carved Arch Headboard', styleTokens.accent);
      [-1.9, 1.1].forEach((px) => addCyl(0.11, 0.13, 1.85, px, 0.92, -2.56, 'column', styleTokens.accent, 'Brass Finial Post', 0.82, 0.25));
      addBox(0.68, 0.54, 0.56, -2.35, 0.27, -2.25, 'slab', styleTokens.wood, 'Carved Nightstand', styleTokens.accent);
      addBox(0.68, 0.54, 0.56, 1.55, 0.27, -2.25, 'slab', styleTokens.wood, 'Carved Nightstand', styleTokens.accent);
    } else if (styleKey === 'Scandinavian') {
      // Airy Pale Oak Slatted Bed + Soft Cream Duvet + Tapered Legs
      addBox(2.7 * scaleF, 0.28, 2.25 * scaleF, -0.4, 0.34, -1.35, 'column', styleTokens.wood, 'Pale Oak Bed Frame', styleTokens.edge);
      addBox(2.55 * scaleF, 0.2, 2.1 * scaleF, -0.4, 0.54, -1.35, 'slab', styleTokens.secondary, 'Nordic Duvet Mattress', styleTokens.edge);
      for (let s = 0; s < 9; s++) {
        addBox(0.14, 1.05, 0.08, -1.6 + s * 0.3, 0.72, -2.5, 'beam', styleTokens.wood, 'Oak Slat Headboard', styleTokens.edge);
      }
      addCyl(0.32, 0.32, 0.45, -2.2, 0.22, -2.15, 'column', styleTokens.wood, 'Round Oak Nightstand');
      addCyl(0.32, 0.32, 0.45, 1.4, 0.22, -2.15, 'column', styleTokens.wood, 'Round Oak Nightstand');
    } else if (styleKey === 'Minimalist') {
      // Ultra-low Japanese-style platform bed
      addBox(3.2 * scaleF, 0.2, 2.6 * scaleF, -0.4, 0.1, -1.3, 'slab', styleTokens.wood, 'Minimal Platform Base', styleTokens.edge);
      addBox(2.6 * scaleF, 0.24, 2.15 * scaleF, -0.4, 0.32, -1.35, 'column', styleTokens.secondary, 'Low Mattress', styleTokens.edge);
      addBox(3.6 * scaleF, 0.72, 0.14, -0.4, 0.55, -2.65, 'beam', styleTokens.primary, 'Floating Headboard', styleTokens.edge);
    } else {
      // Contemporary
      addBox(2.8 * scaleF, 0.52, 2.35 * scaleF, -0.4, 0.26, -1.35, 'column', styleTokens.primary, 'Contemporary King Bed', styleTokens.edge);
      addBox(3.0 * scaleF, 1.25, 0.18, -0.4, 0.72, -2.62, 'beam', styleTokens.wood, 'Upholstered Panel Headboard', styleTokens.edge);
      addBox(0.62, 0.44, 0.5, -2.25, 0.22, -2.2, 'slab', styleTokens.wood, 'Floating Nightstand', styleTokens.edge);
      addBox(0.62, 0.44, 0.5, 1.45, 0.22, -2.2, 'slab', styleTokens.wood, 'Floating Nightstand', styleTokens.edge);
    }
    // Style-matched full wardrobe on left wall
    addBox(0.68, 2.6, 3.2, -4.15, 1.3, 0.6, 'column', styleKey === 'Modern Luxury' ? styleTokens.primary : styleKey === 'Traditional Indian' ? styleTokens.wood : styleTokens.secondary, `${styleKey} Wardrobe`, styleTokens.edge);
  } else if (opts.roomId === 'kitchen') {
    const counterCol =
      styleKey === 'Modern Luxury'
        ? 0x16243b
        : styleKey === 'Traditional Indian'
          ? styleTokens.wood
          : styleKey === 'Minimalist'
            ? 0xf7f8fa
            : styleKey === 'Scandinavian'
              ? 0xf8fafc
              : styleTokens.primary;
    const topCol =
      styleKey === 'Modern Luxury'
        ? styleTokens.secondary
        : styleKey === 'Scandinavian'
          ? styleTokens.wood
          : styleKey === 'Traditional Indian'
            ? 0x2f2824
            : 0xe2e8f0;

    if (styleKey === 'Modern Luxury' || v === 'kit_island') {
      // Gourmet main run + marble waterfall breakfast island with brass bar stools
      addBox(6.0, 0.9, 0.82, -0.4, 0.45, -3.1, 'column', counterCol, `${styleKey} Base Cabinets`, styleTokens.accent);
      addBox(6.05, 0.08, 0.86, -0.4, 0.94, -3.1, 'slab', topCol, 'Marble Countertop', styleTokens.accent, styleKey === 'Modern Luxury' ? floorTex : null);
      addBox(6.0, 0.72, 0.44, -0.4, 2.4, -3.3, 'beam', counterCol, 'Upper Cabinets', styleTokens.accent);
      addBox(3.2 * scaleF, 0.92, 1.35, 0.1, 0.46, 0.35, 'column', counterCol, 'Waterfall Island', styleTokens.accent);
      addBox(3.28 * scaleF, 0.09, 1.42, 0.1, 0.96, 0.35, 'slab', topCol, 'Island Marble Top', styleTokens.accent, styleKey === 'Modern Luxury' ? floorTex : null);
      [-0.9, 0.1, 1.1].forEach((bx) => addCyl(0.22, 0.22, 0.68, bx, 0.34, 1.38, 'column', styleTokens.accent, 'Designer Bar Stool', 0.65, 0.3));
    } else if (styleKey === 'Traditional Indian' || v === 'kit_u') {
      // Warm teak U-shape / L-shape with spice rack shelves & chimney
      addBox(6.2, 0.9, 0.82, -0.2, 0.45, -3.1, 'column', counterCol, 'Teak Base Cabinets', styleTokens.accent);
      addBox(0.82, 0.9, 4.2, -3.7, 0.45, -0.8, 'column', counterCol, 'Side Prep Counter', styleTokens.accent);
      addBox(6.25, 0.08, 0.86, -0.2, 0.94, -3.1, 'slab', topCol, 'Black Granite Slab', styleTokens.accent);
      addBox(5.6, 0.12, 0.38, -0.2, 1.95, -3.3, 'beam', styleTokens.wood, 'Open Spice Shelf', styleTokens.accent);
      addBox(5.6, 0.12, 0.38, -0.2, 2.45, -3.3, 'beam', styleTokens.wood, 'Brassware Shelf', styleTokens.accent);
    } else if (styleKey === 'Scandinavian') {
      // White cabinetry + butcher-block oak counter + floating oak shelves
      addBox(5.8, 0.9, 0.82, -0.4, 0.45, -3.1, 'column', counterCol, 'Matte White Cabinets', styleTokens.edge);
      addBox(5.86, 0.08, 0.86, -0.4, 0.94, -3.1, 'slab', topCol, 'Butcher-Block Oak Top', styleTokens.edge);
      addBox(0.82, 0.9, 3.8, -3.65, 0.45, -0.9, 'column', counterCol, 'L-Wing Cabinets', styleTokens.edge);
      addBox(0.86, 0.08, 3.85, -3.65, 0.94, -0.9, 'slab', topCol, 'Oak Side Counter', styleTokens.edge);
      addBox(4.2, 0.08, 0.34, -0.6, 1.95, -3.3, 'beam', styleTokens.wood, 'Floating Oak Shelf', styleTokens.edge);
      addBox(4.2, 0.08, 0.34, -0.6, 2.42, -3.3, 'beam', styleTokens.wood, 'Floating Oak Shelf', styleTokens.edge);
    } else if (styleKey === 'Minimalist') {
      // Handleless flat-slab linear run
      addBox(6.4, 0.9, 0.82, -0.2, 0.45, -3.12, 'column', counterCol, 'Handleless Linear Cabinets', styleTokens.edge);
      addBox(6.4, 0.06, 0.84, -0.2, 0.93, -3.12, 'slab', styleTokens.accent, 'Thin Quartz Counter', styleTokens.edge);
      addBox(6.4, 0.72, 0.44, -0.2, 2.42, -3.3, 'beam', counterCol, 'Flush Upper Cabinets', styleTokens.edge);
    } else {
      // Contemporary L-shape / Galley
      addBox(5.8, 0.9, 0.82, -0.6, 0.45, -3.1, 'column', counterCol, 'Two-Tone Prep Run', styleTokens.edge);
      addBox(0.82, 0.9, 4.3, -3.8, 0.45, -0.7, 'column', counterCol, 'L-Wing Counter', styleTokens.edge);
      addBox(5.8, 0.72, 0.44, -0.6, 2.38, -3.3, 'beam', styleTokens.wood, 'Walnut Wall Cabinets', styleTokens.edge);
      addBox(1.0, 2.2, 0.85, 3.1, 1.1, -3.0, 'column', styleTokens.metal, 'Built-in Appliance Tower', styleTokens.edge);
    }
  } else if (opts.roomId === 'bathroom') {
    const vanityCol = styleKey === 'Modern Luxury' ? 0x16243b : styleKey === 'Traditional Indian' ? styleTokens.wood : styleKey === 'Scandinavian' ? styleTokens.wood : styleTokens.secondary;
    addBox(2.4, 0.8, 0.68, -1.45, 0.42, -3.05, 'column', vanityCol, `${styleKey} Vanity Unit`, styleTokens.edge);
    addBox(2.46, 0.07, 0.72, -1.45, 0.84, -3.05, 'slab', styleTokens.secondary, 'Stone Counter Basin', styleTokens.edge);
    // Mirror shape varies by style (round Nordic/Luxury vs wide Minimal/Contemporary)
    if (styleKey === 'Scandinavian' || styleKey === 'Modern Luxury') {
      const mirGeo = regGeo(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 32), geos);
      const mirMat = new THREE.MeshStandardMaterial({ color: 0xe2f1fb, roughness: 0.08, metalness: 0.85 });
      mats.push(mirMat);
      const mir = new THREE.Mesh(mirGeo, mirMat);
      mir.rotation.x = Math.PI / 2;
      mir.position.set(-1.45, 1.75, -3.44);
      roomGrp.add(mir);
    } else {
      addBox(2.2, 1.05, 0.06, -1.45, 1.75, -3.44, 'beam', 0xbae6fd, 'Backlit Vanity Mirror', styleTokens.edge);
    }
    if (styleKey === 'Modern Luxury' || v === 'bath_lux' || v === 'bath_tub') {
      addBox(2.35, 0.7, 1.25, 2.0, 0.35, -2.65, 'slab', styleTokens.secondary, 'Freestanding Spa Bathtub', styleTokens.accent);
      addCyl(0.05, 0.05, 1.05, 2.0, 0.52, -3.32, 'column', styleTokens.metal, 'Brass Floor Faucet', 0.88, 0.22);
    } else {
      addBox(2.4, 2.35, 0.09, 0.9, 1.18, -1.35, 'facade', 0x7dd3fc, 'Frameless Glass Shower', 0xffffff, null, 0.38);
      addBox(2.5, 0.14, 2.0, 2.15, 0.07, -2.55, 'slab', styleTokens.accent, 'Wet Zone Floor', styleTokens.edge);
    }
    addBox(0.62, 0.46, 0.78, -2.9, 0.26, -0.45, 'slab', 0xf8fafc, 'Wall-Hung WC', styleTokens.edge);
  } else if (opts.roomId === 'dining') {
    addAreaRug(5.2, 3.4, 0, -0.2);

    if (styleKey === 'Modern Luxury' || v === 'din_round') {
      addCyl(1.55 * scaleF, 1.55 * scaleF, 0.12, 0, 0.78, -0.2, 'slab', styleTokens.secondary, 'Round Marble Dining Table', 0.2, 0.16);
      addCyl(0.32, 0.56, 0.76, 0, 0.38, -0.2, 'column', styleTokens.metal, 'Sculpted Brass Pedestal', 0.86, 0.22);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        addBox(0.56, 0.5, 0.56, Math.cos(ang) * 2.12, 0.25, Math.sin(ang) * 2.12 - 0.2, 'beam', styleTokens.primary, 'Velvet Dining Chair', styleTokens.accent);
      }
    } else {
      const tableColor = styleKey === 'Traditional Indian' || styleKey === 'Scandinavian' ? styleTokens.wood : styleKey === 'Minimalist' ? styleTokens.secondary : styleTokens.accent;
      addBox(3.4 * scaleF, 0.12, 1.48 * scaleF, 0, 0.78, -0.2, 'slab', tableColor, `${styleKey} Dining Table`, styleTokens.edge);
      [-1.35, 1.35].forEach((x) => [-0.52, 0.52].forEach((z) => addBox(0.14, 0.76, 0.14, x, 0.38, z - 0.2, 'column', styleTokens.wood, 'Table Leg', styleTokens.edge)));
      [-1.05, 0, 1.05].forEach((cx) => {
        addBox(0.54, 0.48, 0.54, cx, 0.24, -1.25, 'beam', styleTokens.primary, 'Dining Chair', styleTokens.edge);
        addBox(0.54, 0.48, 0.54, cx, 0.24, 0.85, 'beam', styleTokens.primary, 'Dining Chair', styleTokens.edge);
      });
    }
    // Crockery sideboard on back wall
    addBox(3.0, 0.85, 0.52, -0.4, 0.42, -3.15, 'beam', styleKey === 'Traditional Indian' ? styleTokens.wood : styleTokens.primary, 'Crockery Sideboard', styleTokens.edge);
  } else if (opts.roomId === 'balcony') {
    addBox(rw, 1.05, 0.1, 0, 0.525, rd / 2 - 0.1, 'facade', 0x7dd3fc, 'Tempered Glass Railing', 0xffffff, null, 0.38);
    addBox(rw + 0.08, 0.07, 0.12, 0, 1.08, rd / 2 - 0.1, 'beam', styleTokens.metal, 'Balcony Handrail', styleTokens.edge);

    if (styleKey === 'Traditional Indian') {
      // Wooden balcony swing bench (jhoola) + terracotta planters
      addBox(2.2, 0.14, 0.9, -1.6, 0.52, 0.3, 'slab', styleTokens.wood, 'Teak Swing Bench', styleTokens.accent);
      addBox(2.2, 0.55, 0.14, -1.6, 0.85, -0.1, 'beam', styleTokens.wood, 'Swing Backrest', styleTokens.accent);
      [-2.6, -0.6].forEach((cx) => addCyl(0.03, 0.03, 2.9, cx, 2.0, 0.3, 'column', styleTokens.metal, 'Brass Swing Chain', 0.88, 0.2));
      addCyl(0.36, 0.26, 0.65, 2.7, 0.32, -0.8, 'column', 0xb45309, 'Terracotta Planter');
    } else if (v === 'bal_cafe') {
      addBox(4.0, 0.1, 0.62, 0, 1.02, rd / 2 - 0.65, 'slab', styleTokens.wood, 'Bistro Bar Ledge', styleTokens.edge);
      [-1.0, 1.0].forEach((sx) => addCyl(0.22, 0.22, 0.72, sx, 0.36, rd / 2 - 1.35, 'column', styleTokens.primary, 'Cafe Stool'));
    } else {
      addBox(2.2, 0.48, 0.92, -1.9, 0.24, 0.45, 'column', styleTokens.primary, `${styleKey} Outdoor Sofa`, styleTokens.edge);
      addCyl(0.5, 0.5, 0.42, 0.3, 0.21, 0.45, 'slab', styleTokens.wood, 'Deck Side Table');
      addBox(0.95, 1.25, 0.95, 2.8, 0.62, -1.2, 'column', 0x0f766e, 'Vertical Planter Box', 0x34d399);
    }
  } else if (opts.roomId === 'home_office') {
    addBox(3.4, 0.12, 0.9, -0.8, 0.78, -2.5, 'slab', styleTokens.wood, 'Executive Desk Top', styleTokens.edge);
    addBox(0.9, 0.12, 2.5, -2.1, 0.78, -1.4, 'slab', styleTokens.wood, 'L-Desk Side Wing', styleTokens.edge);
    addBox(0.8, 0.5, 0.08, -1.2, 1.15, -2.7, 'facade', 0x087bff, 'Primary Monitor', 0xffffff);
    addBox(0.8, 0.5, 0.08, -0.2, 1.15, -2.7, 'facade', 0x21d4fd, 'Secondary Monitor', 0xffffff);
    addBox(0.68, 0.92, 0.68, -0.6, 0.46, -1.1, 'column', styleTokens.primary, 'Ergonomic Chair', styleTokens.edge);
    addBox(0.55, 2.6, 3.2, -4.1, 1.3, 0.5, 'column', styleTokens.accent, 'Backlit Bookshelf', styleTokens.edge);
  } else if (opts.roomId === 'walk_in_wardrobe') {
    addBox(6.8, 2.65, 0.65, -0.2, 1.32, -3.15, 'column', styleTokens.primary, 'Back Wardrobe Wall', styleTokens.edge);
    addBox(0.65, 2.65, 5.2, -4.1, 1.32, -0.4, 'column', styleTokens.primary, 'Left Wardrobe Wall', styleTokens.edge);
    addBox(2.2, 0.92, 1.1, 0.2, 0.46, 0.2, 'slab', styleTokens.secondary, 'Accessory Island', styleTokens.accent);
  } else if (opts.roomId === 'pooja_room') {
    addBox(3.4, 0.55, 2.0, 0, 0.28, -2.2, 'slab', styleTokens.secondary, 'Elevated Sanctum', styleTokens.accent);
    addBox(2.0, 1.5, 0.9, 0, 1.3, -2.7, 'beam', styleTokens.wood, 'Mandap Shrine', styleTokens.accent);
    [-1.4, 1.4].forEach((px) => addCyl(0.14, 0.16, 2.8, px, 1.4, -1.35, 'column', styleTokens.accent, 'Mandap Pillar', 0.72, 0.28));
    addBox(3.3, 0.22, 1.9, 0, 2.88, -2.1, 'roof', styleTokens.primary, 'Mandap Canopy Arch', styleTokens.accent);
  } else if (opts.roomId === 'staircase') {
    for (let s = 0; s < 10; s++) {
      addBox(2.2, 0.14, 0.46, -1.2 + s * 0.12, 0.35 + s * 0.42, -2.4 + s * 0.46, 'slab', styleTokens.wood, `Floating Tread ${s + 1}`, styleTokens.edge);
    }
    addBox(0.1, 3.8, 4.6, 0.2, 2.3, -0.3, 'facade', 0x7dd3fc, 'Glass Stair Balustrade', 0xffffff, null, 0.38);
  }

  // Optional decorative elements (sculpted planter + wall art tuned to style)
  if (opts.decorEnabled !== false) {
    addCyl(0.28, 0.22, 0.5, rw / 2 - 0.7, 0.25, -rd / 2 + 0.7, 'column', styleKey === 'Traditional Indian' ? 0xb45309 : styleTokens.secondary, 'Planter Pot');
    const plantG = regGeo(new THREE.IcosahedronGeometry(0.38, 1), geos);
    const plantM = new THREE.MeshStandardMaterial({ color: 0x2d7a5a, roughness: 0.85 });
    mats.push(plantM);
    const plant = new THREE.Mesh(plantG, plantM);
    plant.position.set(rw / 2 - 0.7, 0.72, -rd / 2 + 0.7);
    roomGrp.add(plant);
    addBox(1.55, 1.15, 0.06, -rw / 2 + 0.14, 2.05, 0.35, 'facade', styleTokens.primary, 'Framed Wall Art', styleTokens.accent);
    addBox(1.32, 0.92, 0.08, -rw / 2 + 0.15, 2.05, 0.35, 'slab', styleTokens.accent, 'Art Canvas', styleTokens.edge);
  }

  const scanGeo = regGeo(new THREE.PlaneGeometry(rw + 0.6, rd + 0.6), geos);
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x21d4fd,
    transparent: true,
    opacity: 0.07,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  mats.push(scanMat);
  const scanPlane = new THREE.Mesh(scanGeo, scanMat);
  scanPlane.rotation.x = Math.PI / 2;
  scanPlane.position.y = 0.4;
  group.add(scanPlane);

  return {
    group,
    floors,
    floorBaseYs,
    meshesByType,
    edgeLines,
    pulses,
    scanPlane,
    maxHeight: rh,
    disposables: { geometries: geos, materials: mats, textures },
  };
}

/**
 * Radiant electric-blue blueprint backgrounds so holographic buildings pop
 * vividly inside the bright Lightning Architecture glass UI.
 */
export function getModeAppearance(mode: ArchitectureViewMode) {
  switch (mode) {
    case 'realistic':
      return { bgHex: 0x183d6e, fogDensity: 0.009, wire: false, edgeOpacity: 0.16, pulseOpacity: 0.22, meshOpacityBoost: 0.98, scanAllowed: false };
    case 'blueprint':
      return { bgHex: 0x0a2b63, fogDensity: 0.006, wire: true, edgeOpacity: 1.0, pulseOpacity: 0.92, meshOpacityBoost: 0.1, scanAllowed: true };
    case 'hybrid':
      return { bgHex: 0x0d2f63, fogDensity: 0.011, wire: false, edgeOpacity: 0.92, pulseOpacity: 1.0, meshOpacityBoost: 0.9, scanAllowed: true };
    case 'neon':
    default:
      return { bgHex: 0x08214a, fogDensity: 0.013, wire: false, edgeOpacity: 0.96, pulseOpacity: 1.0, meshOpacityBoost: 0.68, scanAllowed: true };
  }
}
