import {
  CustomPlanStage,
  InteriorRoomId,
  MaterialCustomization,
  QualityLevel,
  UserProjectConfig,
} from '../types/yantrik';
import { DEFAULT_RATES_BY_QUALITY } from './calculations';
import { getBuildingSpec } from './neonArchitectureEngine';

export const INTERIOR_ROOM_COSTS: Record<InteriorRoomId, number> = {
  living: 320000,
  bedroom: 240000,
  kitchen: 380000,
  bathroom: 175000,
  dining: 165000,
  balcony: 95000,
  home_office: 195000,
  walk_in_wardrobe: 255000,
  pooja_room: 155000,
  staircase: 215000,
};

export const STYLE_COST_MULTIPLIER: Record<string, number> = {
  Modern: 1.0,
  'Modern Luxury': 1.48,
  Minimalist: 0.88,
  Contemporary: 1.08,
  Luxury: 1.48,
  'Classic Luxury': 1.56,
  'Premium Modern': 1.32,
  Traditional: 1.12,
  'Traditional Indian': 1.18,
  Scandinavian: 0.96,
  Industrial: 0.98,
  Rustic: 1.04,
  Futuristic: 1.38,
  'Elegant Compact': 0.84,
  'Budget-Friendly': 0.72,
};

export const BRICK_RATES: Record<MaterialCustomization['brickType'], number> = {
  'Red Clay Bricks': 9,
  'Fly Ash Bricks': 7.5,
  'Concrete Blocks': 38,
  'AAC Blocks': 58,
};

export const CONCRETE_RATES: Record<MaterialCustomization['concreteGrade'], number> = {
  M20: 4800,
  M25: 5250,
  M30: 5750,
  M35: 6350,
};

export function createDefaultProjectConfig(): UserProjectConfig {
  const base = DEFAULT_RATES_BY_QUALITY.Standard;
  return {
    name: 'My Dream 3 BHK Home',
    modelId: '3bhk',
    plotAreaSqft: 1800,
    builtUpAreaSqft: 1850,
    floors: 2,
    bedrooms: 3,
    bathrooms: 3,
    location: 'Hyderabad, Telangana',
    architecturalStyle: 'Modern',
    quality: 'Standard',
    desiredBudget: 4200000,
    startDate: new Date().toISOString().slice(0, 10),
    exteriorColor: '#1e60a8',
    roofStyle: 'flat',
    balconyStyle: 'glass',
    materials: {
      cementTier: 'Standard',
      cementBrand: 'OPC 53 / PPC (User Choice)',
      cementRate: base.cementPerBag,
      steelTier: 'Standard',
      steelGrade: 'Fe 550D TMT',
      steelRate: base.steelPerKg,
      brickType: 'AAC Blocks',
      brickRate: BRICK_RATES['AAC Blocks'],
      sandType: 'M-Sand',
      sandRate: base.sandPerCft,
      aggregateRate: base.aggregatePerCft,
      concreteGrade: 'M25',
      concreteRate: CONCRETE_RATES.M25,
      flooringType: 'Vitrified Tiles',
      tilesRate: base.tilesPerSqft,
      paintTier: 'Standard',
      paintRate: base.paintPerLitre,
      doorsWindowsTier: 'Standard',
      electricalRate: base.electricalPerSqft,
      plumbingRate: base.plumbingPerSqft,
      labourRate: base.labourPerSqft,
      equipmentRate: base.equipmentPerSqft,
      transportRate: base.transportPerSqft,
      contingencyPct: 8,
    },
    interior: {
      activeRoom: 'living',
      style: 'Contemporary',
      wallColor: '#edf3f9',
      floorColor: '#d9dfe6',
      lightingMood: 'Cool Cyber',
      furnitureLayout: 'Balanced',
      selectedRooms: ['living', 'bedroom', 'kitchen', 'bathroom'],
    },
  };
}

export function addDaysISO(startIso: string, days: number): string {
  const d = new Date(startIso || Date.now());
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  d.setDate(d.getDate() + Math.max(0, Math.round(days)));
  return d.toISOString().slice(0, 10);
}

/**
 * Generates a truly personalized 14-stage construction plan driven by
 * the user's building type, area, floors, quality, and materials.
 */
export function generatePersonalizedStages(config: UserProjectConfig): CustomPlanStage[] {
  const area = Math.max(400, config.builtUpAreaSqft);
  const floors = Math.max(1, config.floors);
  const areaFactor = Math.max(0.65, Math.min(3.4, area / 1800));
  const floorFactor = 0.75 + floors * 0.25;
  const qFactor = config.quality === 'Premium' ? 1.18 : config.quality === 'Basic' ? 0.9 : 1.0;
  const brickSpeed = config.materials.brickType === 'AAC Blocks' ? 0.85 : 1.0;

  const baseDefs: Array<{
    id: string;
    name: string;
    baseDays: number;
    dependency: string;
    materials: string;
    labour: string;
  }> = [
    { id: 's1', name: 'Site Preparation & Marking', baseDays: 7, dependency: 'Project Kickoff', materials: 'Pegs, Lime Powder, Fencing', labour: '4 Helpers + 1 Surveyor' },
    { id: 's2', name: 'Excavation & Earthwork', baseDays: 10, dependency: 'Site Preparation', materials: 'Shoring Timber, Dewatering Pump', labour: '1 JCB Operator + 5 Helpers' },
    { id: 's3', name: 'PCC & Foundation Footings', baseDays: 16, dependency: 'Excavation', materials: `${config.materials.concreteGrade} Concrete, ${config.materials.steelGrade}`, labour: '6 Masons + 4 Bar Benders' },
    { id: 's4', name: 'Plinth Beam & Backfilling', baseDays: 12, dependency: 'Foundation', materials: `${config.materials.cementBrand}, Sand, Soil`, labour: '5 Masons + 4 Helpers' },
    { id: 's5', name: 'Columns & Starter Beams', baseDays: 18 * floorFactor, dependency: 'Plinth Beam', materials: `${config.materials.steelGrade}, Formwork`, labour: '6 Carpenters + 5 Bar Benders' },
    { id: 's6', name: 'Structural Framework', baseDays: 22 * floorFactor, dependency: 'Columns & Beams', materials: 'Centering Plates, Tie Steel', labour: '8 Shuttering Crew + 4 Helpers' },
    { id: 's7', name: 'Slab Casting & Curing', baseDays: 20 * floorFactor, dependency: 'Structural Framework', materials: `${config.materials.concreteGrade} RMC, Curing Water`, labour: '12 Pour Crew + Pump Team' },
    { id: 's8', name: 'Masonry & Blockwork', baseDays: 20 * brickSpeed * floorFactor, dependency: 'Slab Casting', materials: `${config.materials.brickType}, Mortar`, labour: '6 Masons + 6 Helpers' },
    { id: 's9', name: 'Electrical Conduiting & Wiring', baseDays: 12 * areaFactor * 0.65, dependency: 'Masonry', materials: 'PVC Conduits, FRLS Cables, DB Boxes', labour: '3 Electricians + 2 Helpers' },
    { id: 's10', name: 'Plumbing & Sanitary Rough-in', baseDays: 12 * areaFactor * 0.65, dependency: 'Masonry', materials: 'CPVC/UPVC Pipes, Traps, Valves', labour: '3 Plumbers + 2 Helpers' },
    { id: 's11', name: 'Internal & External Plastering', baseDays: 18 * floorFactor, dependency: 'Electrical & Plumbing', materials: `${config.materials.sandType}, Cement`, labour: '7 Masons + 5 Helpers' },
    { id: 's12', name: 'Flooring & Wall Tiling', baseDays: 16 * areaFactor * 0.65 * qFactor, dependency: 'Plastering', materials: `${config.materials.flooringType}, Adhesive`, labour: '4 Tile Masons + 3 Helpers' },
    { id: 's13', name: 'Painting, Doors & Finishing', baseDays: 14 * qFactor * floorFactor, dependency: 'Flooring', materials: `${config.materials.paintTier} Paint, ${config.materials.doorsWindowsTier} Doors`, labour: '5 Painters + 2 Carpenters' },
    { id: 's14', name: 'Final Inspection & Handover', baseDays: 7, dependency: 'Painting & Finishing', materials: 'Snag Checklist, Testing Gear', labour: 'Site Engineer + Client Team' },
  ];

  let cursor = config.startDate || new Date().toISOString().slice(0, 10);
  return baseDefs.map((def, idx) => {
    const dur = Math.max(3, Math.round(def.baseDays * (idx >= 2 && idx <= 12 ? Math.min(1.8, Math.max(0.75, areaFactor * 0.72)) : 1)));
    const start = cursor;
    const end = addDaysISO(start, dur);
    cursor = end;
    return {
      id: def.id,
      name: def.name,
      durationDays: dur,
      startDate: start,
      endDate: end,
      dependency: def.dependency,
      materials: def.materials,
      labour: def.labour,
      status: idx === 0 ? 'In Progress' : 'Not Started',
    };
  });
}

export function recalculateStageDates(stages: CustomPlanStage[], startDate: string): CustomPlanStage[] {
  let cursor = startDate || new Date().toISOString().slice(0, 10);
  return stages.map((st) => {
    const start = cursor;
    const end = addDaysISO(start, Math.max(1, st.durationDays));
    cursor = end;
    return { ...st, startDate: start, endDate: end };
  });
}

export interface FullCostBreakdown {
  cementQty: number;
  cementCost: number;
  steelQty: number;
  steelCost: number;
  sandQty: number;
  sandCost: number;
  aggregateQty: number;
  aggregateCost: number;
  brickQty: number;
  brickCost: number;
  concreteQty: number;
  concreteCost: number;
  tilesQty: number;
  tilesCost: number;
  paintQty: number;
  paintCost: number;
  materialTotal: number;
  foundationStructuralCost: number;
  electricalCost: number;
  plumbingCost: number;
  labourCost: number;
  otherExpenses: number;
  interiorCost: number;
  subtotal: number;
  contingencyCost: number;
  grandTotal: number;
  costPerSqft: number;
  scenarios: { label: string; total: number; quality: QualityLevel }[];
}

export function calculateFullProjectCost(config: UserProjectConfig): FullCostBreakdown {
  const area = Math.max(300, config.builtUpAreaSqft);
  const spec = getBuildingSpec(config.modelId);
  const m = config.materials;
  const typeFactor =
    spec.category === 'Commercial' ? 1.14 : spec.category === 'Industrial' ? 0.92 : spec.category === 'Villas' ? 1.12 : 1.0;

  const brickQtyFactor =
    m.brickType === 'AAC Blocks' ? 1.45 : m.brickType === 'Concrete Blocks' ? 1.65 : 8.0;

  const cementQty = Math.ceil(area * 0.4 * typeFactor);
  const steelQty = Math.round(area * (3.6 + config.floors * 0.25) * typeFactor);
  const sandQty = Math.round(area * 1.8 * typeFactor);
  const aggregateQty = Math.round(area * 1.35 * typeFactor);
  const brickQty = Math.round(area * brickQtyFactor * typeFactor);
  const concreteQty = Math.round(area * 0.055 * typeFactor * 10) / 10;
  const tilesQty = Math.round(area * 0.82);
  const paintQty = Math.round(area * 0.18 * typeFactor);

  const cementCost = Math.round(cementQty * m.cementRate);
  const steelCost = Math.round(steelQty * m.steelRate);
  const sandCost = Math.round(sandQty * m.sandRate);
  const aggregateCost = Math.round(aggregateQty * m.aggregateRate);
  const brickCost = Math.round(brickQty * m.brickRate);
  const concreteCost = Math.round(concreteQty * m.concreteRate);
  const tilesCost = Math.round(tilesQty * m.tilesRate);
  const paintCost = Math.round(paintQty * m.paintRate);

  const materialTotal = cementCost + steelCost + sandCost + aggregateCost + brickCost + concreteCost + tilesCost + paintCost;
  const foundationStructuralCost = Math.round((cementCost + steelCost + concreteCost + aggregateCost) * 0.28 + area * 120);
  const electricalCost = Math.round(area * m.electricalRate);
  const plumbingCost = Math.round(area * m.plumbingRate);
  const labourCost = Math.round(area * m.labourRate);
  const otherExpenses = Math.round(area * (m.equipmentRate + m.transportRate));

  const styleMult = STYLE_COST_MULTIPLIER[config.interior.style] || 1.0;
  const layoutMult = config.interior.furnitureLayout === 'Spacious' ? 1.15 : config.interior.furnitureLayout === 'Compact' ? 0.85 : 1.0;
  const interiorCost = Math.round(
    config.interior.selectedRooms.reduce((sum, r) => sum + (INTERIOR_ROOM_COSTS[r] || 150000), 0) * styleMult * layoutMult
  );

  const subtotal = materialTotal + electricalCost + plumbingCost + labourCost + otherExpenses + interiorCost;
  const contingencyCost = Math.round(subtotal * (Math.max(0, Math.min(30, m.contingencyPct)) / 100));
  const grandTotal = subtotal + contingencyCost;

  return {
    cementQty,
    cementCost,
    steelQty,
    steelCost,
    sandQty,
    sandCost,
    aggregateQty,
    aggregateCost,
    brickQty,
    brickCost,
    concreteQty,
    concreteCost,
    tilesQty,
    tilesCost,
    paintQty,
    paintCost,
    materialTotal,
    foundationStructuralCost,
    electricalCost,
    plumbingCost,
    labourCost,
    otherExpenses,
    interiorCost,
    subtotal,
    contingencyCost,
    grandTotal,
    costPerSqft: Math.round(grandTotal / area),
    scenarios: [
      { label: 'Low-Budget', total: Math.round(grandTotal * 0.84), quality: 'Basic' },
      { label: 'Standard', total: grandTotal, quality: 'Standard' },
      { label: 'Premium', total: Math.round(grandTotal * 1.28), quality: 'Premium' },
    ],
  };
}
