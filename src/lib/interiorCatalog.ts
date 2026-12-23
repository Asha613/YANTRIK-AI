import {
  InteriorConfig,
  InteriorRoomId,
  WallPaintFinish,
} from '../types/yantrik';

export interface InteriorVariantSpec {
  id: string;
  name: string;
  roomId: InteriorRoomId;
  summary: string;
  baseCost: number;
  furnitureHint: string;
  defaultBackWall: string;
  defaultLeftWall: string;
  defaultRightWall: string;
  defaultFloor: string;
  defaultCeiling: string;
}

export type CanonicalInteriorStyle =
  | 'Modern Luxury'
  | 'Minimalist'
  | 'Contemporary'
  | 'Traditional Indian'
  | 'Scandinavian';

export interface InteriorStyleSpec {
  id: CanonicalInteriorStyle;
  multiplier: number;
  description: string;
  swatches: [string, string, string];
  preset: {
    backWallColor: string;
    leftWallColor: string;
    rightWallColor: string;
    floorColor: string;
    ceilingColor: string;
    floorMaterial: NonNullable<InteriorConfig['floorMaterial']>;
    ceilingDesign: 'Plain' | 'False Ceiling Cove' | 'Coffered Wood';
    lightingFixture: 'Recessed LED' | 'Linear Cove' | 'Warm Pendant' | 'Chandelier';
    lightingMood: 'Cool Cyber' | 'Warm Ambient' | 'Daylight Neutral';
    paintFinish: WallPaintFinish;
    curtainsEnabled: boolean;
    curtainColor: string;
    decorEnabled: boolean;
  };
}

export const INTERIOR_STYLES_LIST: InteriorStyleSpec[] = [
  {
    id: 'Modern Luxury',
    multiplier: 1.48,
    description: 'Veined marble floor, brushed brass trims, tufted lounge & crystal chandelier.',
    swatches: ['#16243b', '#c9a24b', '#eceae4'],
    preset: {
      backWallColor: '#f4f1ea',
      leftWallColor: '#eae6de',
      rightWallColor: '#16243b',
      floorColor: '#eceae4',
      ceilingColor: '#faf8f4',
      floorMaterial: 'Marble Flooring',
      ceilingDesign: 'False Ceiling Cove',
      lightingFixture: 'Chandelier',
      lightingMood: 'Warm Ambient',
      paintFinish: 'Decorative Finish',
      curtainsEnabled: true,
      curtainColor: '#c9a24b',
      decorEnabled: true,
    },
  },
  {
    id: 'Minimalist',
    multiplier: 0.88,
    description: 'Airy negative space, micro-cement floor, handleless forms & recessed LEDs.',
    swatches: ['#f7f8fa', '#d8dce1', '#334155'],
    preset: {
      backWallColor: '#f7f8fa',
      leftWallColor: '#ffffff',
      rightWallColor: '#e2e6ec',
      floorColor: '#d8dce1',
      ceilingColor: '#ffffff',
      floorMaterial: 'Floor Tiles',
      ceilingDesign: 'Plain',
      lightingFixture: 'Recessed LED',
      lightingMood: 'Daylight Neutral',
      paintFinish: 'Matte Paint',
      curtainsEnabled: false,
      curtainColor: '#e2e8f0',
      decorEnabled: false,
    },
  },
  {
    id: 'Contemporary',
    multiplier: 1.08,
    description: 'Fluted walnut slats, terrazzo floor, curved seating & linear cove lighting.',
    swatches: ['#264060', '#7a5438', '#d9dfe6'],
    preset: {
      backWallColor: '#edf3f9',
      leftWallColor: '#e4ecf5',
      rightWallColor: '#264060',
      floorColor: '#d9dfe6',
      ceilingColor: '#f8fafc',
      floorMaterial: 'Floor Tiles',
      ceilingDesign: 'False Ceiling Cove',
      lightingFixture: 'Linear Cove',
      lightingMood: 'Cool Cyber',
      paintFinish: 'Wood Finish',
      curtainsEnabled: true,
      curtainColor: '#64748b',
      decorEnabled: true,
    },
  },
  {
    id: 'Traditional Indian',
    multiplier: 1.18,
    description: 'Carved teak wood, jaali lattice wall, brass pillars & terracotta tile floor.',
    swatches: ['#8d3b24', '#d49b38', '#f6ebdc'],
    preset: {
      backWallColor: '#f6ebdc',
      leftWallColor: '#f3e5d0',
      rightWallColor: '#8d3b24',
      floorColor: '#c28e67',
      ceilingColor: '#fbf5ec',
      floorMaterial: 'Floor Tiles',
      ceilingDesign: 'Coffered Wood',
      lightingFixture: 'Warm Pendant',
      lightingMood: 'Warm Ambient',
      paintFinish: 'Texture Paint',
      curtainsEnabled: true,
      curtainColor: '#b45309',
      decorEnabled: true,
    },
  },
  {
    id: 'Scandinavian',
    multiplier: 0.96,
    description: 'Pale oak wide-plank floor, birch white walls, soft sage & dome pendants.',
    swatches: ['#fafbfc', '#d8c2a5', '#9ab8b2'],
    preset: {
      backWallColor: '#fafbfc',
      leftWallColor: '#f4f7f6',
      rightWallColor: '#c7dbd7',
      floorColor: '#d8c2a5',
      ceilingColor: '#ffffff',
      floorMaterial: 'Wooden Flooring',
      ceilingDesign: 'Plain',
      lightingFixture: 'Warm Pendant',
      lightingMood: 'Daylight Neutral',
      paintFinish: 'Matte Paint',
      curtainsEnabled: true,
      curtainColor: '#e9ecef',
      decorEnabled: true,
    },
  },
];

/**
 * Safely maps any legacy saved style IDs from localStorage into the 5 supported styles
 * so previously saved user projects never break.
 */
export function normalizeInteriorStyle(style?: string): CanonicalInteriorStyle {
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

export function getInteriorStyleSpec(style?: string): InteriorStyleSpec {
  const canonical = normalizeInteriorStyle(style);
  return INTERIOR_STYLES_LIST.find((s) => s.id === canonical) || INTERIOR_STYLES_LIST[2];
}

export const ROOM_SPACES: {
  id: InteriorRoomId;
  label: string;
  defaultAreaSqft: number;
  variants: InteriorVariantSpec[];
}[] = [
  {
    id: 'living',
    label: 'Living Room',
    defaultAreaSqft: 260,
    variants: [
      { id: 'living_luxury', name: 'Luxury Living Room', roomId: 'living', summary: 'Double-sofa lounge, marble TV wall, chandelier & console.', baseCost: 420000, furnitureHint: 'Tufted U-Sofa + Marble Coffee Table', defaultBackWall: '#e2ebf5', defaultLeftWall: '#cbd5e1', defaultRightWall: '#1e3a5f', defaultFloor: '#e5e7eb', defaultCeiling: '#f8fafc' },
      { id: 'living_minimal', name: 'Minimalist Living Room', roomId: 'living', summary: 'Low-profile linear sofa, floating shelf & serene open floor.', baseCost: 245000, furnitureHint: 'Low Linen Sofa + Floating Bench', defaultBackWall: '#f1f5f9', defaultLeftWall: '#f8fafc', defaultRightWall: '#dbeafe', defaultFloor: '#cbd5e1', defaultCeiling: '#ffffff' },
      { id: 'living_family', name: 'Modern Family Living Room', roomId: 'living', summary: 'L-shaped sectional, rug zone, media wall & side armchair.', baseCost: 310000, furnitureHint: 'Modular L-Sofa + Accent Chair', defaultBackWall: '#e8f1fb', defaultLeftWall: '#f8fafc', defaultRightWall: '#2b4c7e', defaultFloor: '#b9a38b', defaultCeiling: '#f8fafc' },
      { id: 'living_indian', name: 'Traditional Indian Living', roomId: 'living', summary: 'Carved teak diwan, brass pillar accents & warm arch wall.', baseCost: 340000, furnitureHint: 'Teak Diwan + Carved Center Table', defaultBackWall: '#f5e6d3', defaultLeftWall: '#f7eee2', defaultRightWall: '#9a3412', defaultFloor: '#b68f68', defaultCeiling: '#fbf6ee' },
      { id: 'living_open', name: 'Open-Plan Living Room', roomId: 'living', summary: 'Island partition separating lounge seating & breakfast bar.', baseCost: 365000, furnitureHint: 'Curved Sofa + Room Divider Console', defaultBackWall: '#e2effc', defaultLeftWall: '#f1f5f9', defaultRightWall: '#0f294a', defaultFloor: '#cbd5e1', defaultCeiling: '#f8fafc' },
      { id: 'living_ent', name: 'Premium Entertainment Lounge', roomId: 'living', summary: 'Home-theatre recliner row, wide acoustic wall & LED strips.', baseCost: 440000, furnitureHint: 'Recliner Seating + Acoustic Media Wall', defaultBackWall: '#1b2c47', defaultLeftWall: '#223656', defaultRightWall: '#0f1d33', defaultFloor: '#334155', defaultCeiling: '#1e293b' },
    ],
  },
  {
    id: 'bedroom',
    label: 'Bedroom',
    defaultAreaSqft: 190,
    variants: [
      { id: 'bed_master', name: 'Master Bedroom', roomId: 'bedroom', summary: 'King bed, upholstered headboard, twin nightstands & wardrobe.', baseCost: 270000, furnitureHint: 'King Bed + Full Sliding Wardrobe', defaultBackWall: '#1f3a5f', defaultLeftWall: '#e8f1fb', defaultRightWall: '#f1f5f9', defaultFloor: '#a68b6a', defaultCeiling: '#f8fafc' },
      { id: 'bed_kids', name: "Children's Bedroom", roomId: 'bedroom', summary: 'Twin bunk bed frame, study desk, toy rack & bright accent wall.', baseCost: 215000, furnitureHint: 'Bunk Bed + Study Desk & Shelf', defaultBackWall: '#dbeafe', defaultLeftWall: '#f0f9ff', defaultRightWall: '#7dd3fc', defaultFloor: '#cbd5e1', defaultCeiling: '#ffffff' },
      { id: 'bed_guest', name: 'Guest Bedroom', roomId: 'bedroom', summary: 'Queen bed, compact wardrobe & reading corner armchair.', baseCost: 195000, furnitureHint: 'Queen Bed + Reading Chair', defaultBackWall: '#e2e8f0', defaultLeftWall: '#f8fafc', defaultRightWall: '#cbd5e1', defaultFloor: '#b9a38b', defaultCeiling: '#f8fafc' },
      { id: 'bed_luxury', name: 'Luxury Canopy Bedroom', roomId: 'bedroom', summary: 'Four-poster canopy bed, lounge bench, vanity & statement wall.', baseCost: 390000, furnitureHint: 'Canopy King Bed + Lounge Bench', defaultBackWall: '#1e293b', defaultLeftWall: '#e2e8f0', defaultRightWall: '#3b5173', defaultFloor: '#cbd5e1', defaultCeiling: '#f8fafc' },
      { id: 'bed_minimal', name: 'Minimalist Bedroom', roomId: 'bedroom', summary: 'Low platform bed, concealed strip light & sleek wall closet.', baseCost: 185000, furnitureHint: 'Platform Bed + Minimal Closet', defaultBackWall: '#f1f5f9', defaultLeftWall: '#ffffff', defaultRightWall: '#e2e8f0', defaultFloor: '#d6cbb9', defaultCeiling: '#ffffff' },
      { id: 'bed_compact', name: 'Compact Urban Bedroom', roomId: 'bedroom', summary: 'Storage bed nestled beside built-in study ledge & overhead loft.', baseCost: 165000, furnitureHint: 'Storage Bed + Integrated Loft', defaultBackWall: '#e0f2fe', defaultLeftWall: '#f8fafc', defaultRightWall: '#bfdbfe', defaultFloor: '#cbd5e1', defaultCeiling: '#f8fafc' },
    ],
  },
  {
    id: 'kitchen',
    label: 'Kitchen',
    defaultAreaSqft: 145,
    variants: [
      { id: 'kit_modular', name: 'Modular Kitchen', roomId: 'kitchen', summary: 'Straight modular run with tall pantry, hob & chimney hood.', baseCost: 330000, furnitureHint: 'Straight Cabinets + Tall Pantry', defaultBackWall: '#eef4fa', defaultLeftWall: '#e2e8f0', defaultRightWall: '#cbd5e1', defaultFloor: '#cbd5e1', defaultCeiling: '#ffffff' },
      { id: 'kit_l', name: 'L-Shaped Kitchen', roomId: 'kitchen', summary: 'Two perpendicular counters optimizing corner prep triangle.', baseCost: 360000, furnitureHint: 'L-Shape Counters + Corner Carousel', defaultBackWall: '#e2ebf5', defaultLeftWall: '#f1f5f9', defaultRightWall: '#cbd5e1', defaultFloor: '#94a3b8', defaultCeiling: '#f8fafc' },
      { id: 'kit_u', name: 'U-Shaped Kitchen', roomId: 'kitchen', summary: 'Maximum storage wrap-around 3-wall gourmet work zone.', baseCost: 425000, furnitureHint: '3-Wall Wrap Counters + Overheads', defaultBackWall: '#1f3a5f', defaultLeftWall: '#e2e8f0', defaultRightWall: '#e2e8f0', defaultFloor: '#cbd5e1', defaultCeiling: '#ffffff' },
      { id: 'kit_island', name: 'Island Kitchen', roomId: 'kitchen', summary: 'Main counter + central granite breakfast island with stools.', baseCost: 485000, furnitureHint: 'Center Island + Bar Stools', defaultBackWall: '#dce8f5', defaultLeftWall: '#f1f5f9', defaultRightWall: '#0f294a', defaultFloor: '#e2e8f0', defaultCeiling: '#f8fafc' },
      { id: 'kit_parallel', name: 'Parallel Galley Kitchen', roomId: 'kitchen', summary: 'Two facing counter runs ideal for fast cooking & utility flow.', baseCost: 350000, furnitureHint: 'Dual Facing Counters + Tall Unit', defaultBackWall: '#f1f5f9', defaultLeftWall: '#e2e8f0', defaultRightWall: '#e2e8f0', defaultFloor: '#94a3b8', defaultCeiling: '#ffffff' },
      { id: 'kit_trad', name: 'Traditional Indian Kitchen', roomId: 'kitchen', summary: 'Warm wood shutters, heavy spice shelving & granite slab.', baseCost: 315000, furnitureHint: 'Teak Finish Base + Open Spice Racks', defaultBackWall: '#f5e6d3', defaultLeftWall: '#f7eee2', defaultRightWall: '#d6c3ad', defaultFloor: '#a68b6a', defaultCeiling: '#fbf6ee' },
    ],
  },
  {
    id: 'bathroom',
    label: 'Bathroom',
    defaultAreaSqft: 68,
    variants: [
      { id: 'bath_lux', name: 'Luxury Spa Bathroom', roomId: 'bathroom', summary: 'Double vanity, freestanding tub, backlit mirror & rain shower.', baseCost: 265000, furnitureHint: 'Dual Vanity + Freestanding Tub', defaultBackWall: '#1e3a5f', defaultLeftWall: '#e2e8f0', defaultRightWall: '#cbd5e1', defaultFloor: '#94a3b8', defaultCeiling: '#f8fafc' },
      { id: 'bath_compact', name: 'Modern Compact Bathroom', roomId: 'bathroom', summary: 'Space-smart wall-hung WC, corner vanity & crisp tile finish.', baseCost: 145000, furnitureHint: 'Wall-Hung WC + Compact Basin', defaultBackWall: '#e0f2fe', defaultLeftWall: '#f1f5f9', defaultRightWall: '#e2e8f0', defaultFloor: '#cbd5e1', defaultCeiling: '#ffffff' },
      { id: 'bath_walkin', name: 'Walk-In Shower Design', roomId: 'bathroom', summary: 'Frameless glass wet enclosure, recessed niche & linear drain.', baseCost: 190000, furnitureHint: 'Frameless Glass Enclosure + Bench', defaultBackWall: '#cbd5e1', defaultLeftWall: '#e2e8f0', defaultRightWall: '#0f294a', defaultFloor: '#64748b', defaultCeiling: '#f8fafc' },
      { id: 'bath_tub', name: 'Premium Bathroom w/ Bathtub', roomId: 'bathroom', summary: 'Alcove soaking tub surrounded by stone cladding & floating vanity.', baseCost: 235000, furnitureHint: 'Alcove Soaking Tub + Stone Ledge', defaultBackWall: '#f3eadb', defaultLeftWall: '#e5e7eb', defaultRightWall: '#d6cbb9', defaultFloor: '#b6a897', defaultCeiling: '#f8fafc' },
    ],
  },
  {
    id: 'dining',
    label: 'Dining Room',
    defaultAreaSqft: 165,
    variants: [
      { id: 'din_6', name: '6-Seater Modern Dining', roomId: 'dining', summary: 'Stone-top table, 6 upholstered chairs, pendant & crockery unit.', baseCost: 185000, furnitureHint: '6-Seat Table + Crockery Sideboard', defaultBackWall: '#e8f1fb', defaultLeftWall: '#f8fafc', defaultRightWall: '#1f3a5f', defaultFloor: '#cbd5e1', defaultCeiling: '#f8fafc' },
      { id: 'din_round', name: 'Round Luxury Dining', roomId: 'dining', summary: 'Circular pedestal table, curved chairs & sculptural chandelier.', baseCost: 240000, furnitureHint: 'Round Pedestal Table + Chandelier', defaultBackWall: '#1b2c47', defaultLeftWall: '#e2e8f0', defaultRightWall: '#e2e8f0', defaultFloor: '#e5e7eb', defaultCeiling: '#f8fafc' },
    ],
  },
  {
    id: 'balcony',
    label: 'Balcony',
    defaultAreaSqft: 85,
    variants: [
      { id: 'bal_lounge', name: 'Glass Deck Balcony Lounge', roomId: 'balcony', summary: 'Tempered glass rail, outdoor swing/sofa & vertical planter wall.', baseCost: 105000, furnitureHint: 'Outdoor Sofa + Planter Boxes', defaultBackWall: '#dbeafe', defaultLeftWall: '#e2e8f0', defaultRightWall: '#e0f2fe', defaultFloor: '#9a7b5a', defaultCeiling: '#f8fafc' },
      { id: 'bal_cafe', name: 'Bistro Cafe Balcony', roomId: 'balcony', summary: 'Raised bar ledge, two high stools & warm string cove lights.', baseCost: 92000, furnitureHint: 'Bar Rail Table + 2 Stools', defaultBackWall: '#f1f5f9', defaultLeftWall: '#e2e8f0', defaultRightWall: '#0f294a', defaultFloor: '#a68b6a', defaultCeiling: '#ffffff' },
    ],
  },
  {
    id: 'home_office',
    label: 'Home Office',
    defaultAreaSqft: 130,
    variants: [
      { id: 'off_exec', name: 'Executive Dual-Monitor Studio', roomId: 'home_office', summary: 'L-shaped executive desk, ergonomic chair & backlit bookshelf.', baseCost: 195000, furnitureHint: 'L-Desk + Dual Screens + Bookshelf', defaultBackWall: '#1f3a5f', defaultLeftWall: '#e2e8f0', defaultRightWall: '#cbd5e1', defaultFloor: '#a68b6a', defaultCeiling: '#f8fafc' },
    ],
  },
  {
    id: 'walk_in_wardrobe',
    label: 'Walk-In Wardrobe',
    defaultAreaSqft: 110,
    variants: [
      { id: 'war_boutique', name: 'Boutique Glass Wardrobe', roomId: 'walk_in_wardrobe', summary: 'Floor-to-ceiling backlit glass closets & center accessory island.', baseCost: 255000, furnitureHint: 'Backlit Closets + Center Island', defaultBackWall: '#1b2c47', defaultLeftWall: '#334155', defaultRightWall: '#334155', defaultFloor: '#cbd5e1', defaultCeiling: '#f8fafc' },
    ],
  },
  {
    id: 'pooja_room',
    label: 'Pooja Room',
    defaultAreaSqft: 64,
    variants: [
      { id: 'pooja_mandap', name: 'Carved Mandap Pooja Room', roomId: 'pooja_room', summary: 'Elevated marble sanctum, twin carved pillars, arch & brass glow.', baseCost: 155000, furnitureHint: 'Sanctum Platform + Pillars + Jaali', defaultBackWall: '#f5e6d3', defaultLeftWall: '#fbf6ee', defaultRightWall: '#f5e6d3', defaultFloor: '#e5e7eb', defaultCeiling: '#fff9ed' },
    ],
  },
  {
    id: 'staircase',
    label: 'Staircase Interior',
    defaultAreaSqft: 120,
    variants: [
      { id: 'stair_float', name: 'Floating Glass Staircase', roomId: 'staircase', summary: 'Cantilevered glowing treads, glass balustrade & feature wall.', baseCost: 215000, furnitureHint: 'Cantilevered Treads + Glass Rail', defaultBackWall: '#0f294a', defaultLeftWall: '#e2e8f0', defaultRightWall: '#dbeafe', defaultFloor: '#cbd5e1', defaultCeiling: '#f8fafc' },
    ],
  },
];

export const PAINT_FINISHES: { id: WallPaintFinish; addPerSqft: number; desc: string }[] = [
  { id: 'Matte Paint', addPerSqft: 0, desc: 'Smooth low-sheen interior emulsion.' },
  { id: 'Texture Paint', addPerSqft: 38, desc: 'Tactile trowel/sand roller accent texture.' },
  { id: 'Decorative Finish', addPerSqft: 65, desc: 'Metallic stucco / Venetian plaster glow.' },
  { id: 'Wallpaper', addPerSqft: 55, desc: 'Patterned designer vinyl or fabric wallcovering.' },
  { id: 'Wood Finish', addPerSqft: 140, desc: 'Fluted timber slats or veneer paneling.' },
  { id: 'Stone Finish', addPerSqft: 165, desc: 'Cladded slate, travertine, or architectural stone.' },
];

export const PALETTE_SWATCHES = [
  '#fafbfc',
  '#f4f1ea',
  '#edf3f9',
  '#c7dbd7',
  '#16243b',
  '#264060',
  '#1f3a5f',
  '#334155',
  '#f6ebdc',
  '#d8c2a5',
  '#c28e67',
  '#8d3b24',
  '#c9a24b',
  '#0f766e',
];

export function getRoomSpace(roomId: InteriorRoomId) {
  return ROOM_SPACES.find((r) => r.id === roomId) || ROOM_SPACES[0];
}

export function getVariantSpec(roomId: InteriorRoomId, variantId?: string): InteriorVariantSpec {
  const space = getRoomSpace(roomId);
  return space.variants.find((v) => v.id === variantId) || space.variants[0];
}

export interface InteriorCostLine {
  category: string;
  qtyLabel: string;
  unitRate: number;
  amount: number;
}

export interface DetailedInteriorCost {
  normalizedStyle: CanonicalInteriorStyle;
  styleMultiplier: number;
  roomTotal: number;
  selectedRoomsTotal: number;
  lines: InteriorCostLine[];
  roomBreakdown: { roomId: InteriorRoomId; label: string; total: number }[];
  alternatives: { tier: string; total: number; note: string }[];
}

export function calculateDetailedInteriorCost(
  intr: InteriorConfig,
  customRates?: Partial<Record<string, number>>,
  customAreaMultiplier = 1
): DetailedInteriorCost {
  const styleObj = getInteriorStyleSpec(intr.style);
  const layoutMult =
    intr.furnitureLayout === 'Spacious' ? 1.15 : intr.furnitureLayout === 'Compact' ? 0.85 : 1.0;
  const finishObj =
    PAINT_FINISHES.find((f) => f.id === (intr.paintFinish || styleObj.preset.paintFinish)) || PAINT_FINISHES[0];

  const space = getRoomSpace(intr.activeRoom);
  const variant = getVariantSpec(intr.activeRoom, intr.activeVariant);
  const area = Math.round(space.defaultAreaSqft * Math.max(0.5, customAreaMultiplier));
  const wallArea = Math.round(area * 2.4);

  const r = (key: string, fallback: number) =>
    customRates && customRates[key] !== undefined ? Number(customRates[key]) : fallback;

  const mult = styleObj.multiplier * layoutMult;

  const furnitureAmt = Math.round(variant.baseCost * 0.28 * mult * (customRates?.furnitureMult ?? 1));
  const flooringBase =
    intr.floorMaterial === 'Marble Flooring'
      ? 280
      : intr.floorMaterial === 'Wooden Flooring'
        ? 195
        : 115;
  const flooringRate = r('flooring', flooringBase);
  const flooringAmt = Math.round(area * flooringRate * Math.min(1.4, Math.max(0.85, styleObj.multiplier)));
  const wallTilesAmt =
    intr.activeRoom === 'bathroom' || intr.activeRoom === 'kitchen'
      ? Math.round(wallArea * r('wallTiles', 110))
      : Math.round(area * 0.25 * r('wallTiles', 65));
  const paintingAmt = Math.round(wallArea * r('painting', 34));
  const decorFinishAmt = Math.round(
    wallArea * 0.45 * (finishObj.addPerSqft + (intr.decorEnabled !== false ? 22 : 0))
  );
  const ceilingRate =
    intr.ceilingDesign === 'Coffered Wood'
      ? 195
      : intr.ceilingDesign === 'False Ceiling Cove'
        ? 115
        : 35;
  const ceilingAmt = Math.round(area * r('ceiling', ceilingRate));
  const lightingAmt = Math.round(
    (intr.lightingFixture === 'Chandelier'
      ? 38000
      : intr.lightingFixture === 'Warm Pendant'
        ? 26000
        : intr.lightingFixture === 'Linear Cove'
          ? 22000
          : 14000) * (styleObj.multiplier >= 1.25 ? 1.25 : 1.0)
  );
  const kitchenCabAmt = intr.activeRoom === 'kitchen' ? Math.round(165000 * mult) : 0;
  const wardrobeAmt =
    intr.activeRoom === 'bedroom' || intr.activeRoom === 'walk_in_wardrobe'
      ? Math.round((intr.activeRoom === 'walk_in_wardrobe' ? 165000 : 78000) * mult)
      : 0;
  const doorsWinAmt = Math.round(32000 * (intr.curtainsEnabled ? 1.35 : 1.0));
  const accessoriesAmt = Math.round((intr.decorEnabled !== false ? 26000 : 8000) * styleObj.multiplier);
  const labourAmt = Math.round(
    (furnitureAmt +
      flooringAmt +
      wallTilesAmt +
      paintingAmt +
      decorFinishAmt +
      ceilingAmt +
      kitchenCabAmt +
      wardrobeAmt) *
      0.16
  );

  const lines: InteriorCostLine[] = [
    { category: 'Furniture', qtyLabel: `${styleObj.id} · ${variant.furnitureHint}`, unitRate: furnitureAmt, amount: furnitureAmt },
    { category: 'Flooring', qtyLabel: `${area} sq ft (${intr.floorMaterial || styleObj.preset.floorMaterial})`, unitRate: flooringRate, amount: flooringAmt },
    { category: 'Wall Tiles', qtyLabel: `${intr.activeRoom === 'bathroom' || intr.activeRoom === 'kitchen' ? wallArea : Math.round(area * 0.25)} sq ft`, unitRate: r('wallTiles', intr.activeRoom === 'bathroom' || intr.activeRoom === 'kitchen' ? 110 : 65), amount: wallTilesAmt },
    { category: 'Wall Painting', qtyLabel: `${wallArea} sq ft (interior walls)`, unitRate: r('painting', 34), amount: paintingAmt },
    { category: 'Wallpaper & Decorative Finishes', qtyLabel: `${finishObj.id} accent`, unitRate: finishObj.addPerSqft, amount: decorFinishAmt },
    { category: 'Ceiling Work', qtyLabel: `${area} sq ft (${intr.ceilingDesign || styleObj.preset.ceilingDesign})`, unitRate: r('ceiling', ceilingRate), amount: ceilingAmt },
    { category: 'Lighting Fixtures', qtyLabel: intr.lightingFixture || styleObj.preset.lightingFixture, unitRate: lightingAmt, amount: lightingAmt },
    { category: 'Kitchen Cabinets', qtyLabel: intr.activeRoom === 'kitchen' ? `${styleObj.id} shutters & carcass` : 'N/A for this room', unitRate: kitchenCabAmt, amount: kitchenCabAmt },
    { category: 'Wardrobes', qtyLabel: intr.activeRoom === 'bedroom' || intr.activeRoom === 'walk_in_wardrobe' ? `${styleObj.id} custom wardrobe` : 'N/A for this room', unitRate: wardrobeAmt, amount: wardrobeAmt },
    { category: 'Doors, Windows & Curtains', qtyLabel: intr.curtainsEnabled ? 'Flush door + glazing + drapery' : 'Flush door + glazing', unitRate: doorsWinAmt, amount: doorsWinAmt },
    { category: 'Accessories & Decor', qtyLabel: intr.decorEnabled !== false ? `${styleObj.id} rug, art & planters` : 'Basic essentials', unitRate: accessoriesAmt, amount: accessoriesAmt },
    { category: 'Labour & Installation', qtyLabel: '16% of supply works', unitRate: 0, amount: labourAmt },
  ];

  const roomTotal = lines.reduce((s, l) => s + l.amount, 0);

  const roomBreakdown = intr.selectedRooms.map((rid) => {
    const sp = getRoomSpace(rid);
    const v = sp.id === intr.activeRoom ? variant : sp.variants[0];
    const amt =
      rid === intr.activeRoom
        ? roomTotal
        : Math.round(v.baseCost * mult + sp.defaultAreaSqft * finishObj.addPerSqft * 0.5);
    return { roomId: rid, label: sp.label, total: amt };
  });

  const selectedRoomsTotal = roomBreakdown.reduce((s, rItem) => s + rItem.total, 0);

  return {
    normalizedStyle: styleObj.id,
    styleMultiplier: styleObj.multiplier,
    roomTotal,
    selectedRoomsTotal,
    lines,
    roomBreakdown,
    alternatives: [
      { tier: 'Minimalist (Value)', total: Math.round(selectedRoomsTotal * (0.88 / styleObj.multiplier)), note: 'Clean micro-cement, flat matte paint & recessed LEDs.' },
      { tier: styleObj.id, total: selectedRoomsTotal, note: `Your currently selected ${styleObj.id} materials, furniture & finishes.` },
      { tier: 'Modern Luxury (Premium)', total: Math.round(selectedRoomsTotal * (1.48 / styleObj.multiplier)), note: 'Veined marble flooring, brushed brass trim, velvet & chandelier.' },
    ],
  };
}
