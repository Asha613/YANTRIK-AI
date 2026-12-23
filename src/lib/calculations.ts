import { BOQItem, QualityLevel } from '../types/yantrik';

export function formatINR(value: number): string {
  if (!Number.isFinite(value)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCompactINR(value: number): string {
  if (!Number.isFinite(value)) return '₹0';
  const abs = Math.abs(value);
  if (abs >= 10000000) {
    return `₹${(value / 10000000).toFixed(2)} Cr`;
  }
  if (abs >= 100000) {
    return `₹${(value / 100000).toFixed(2)} L`;
  }
  return formatINR(value);
}

export interface MaterialRateConfig {
  cementPerBag: number;
  sandPerCft: number;
  aggregatePerCft: number;
  steelPerKg: number;
  brickPerUnit: number;
  concretePerCum: number;
  paintPerLitre: number;
  tilesPerSqft: number;
  electricalPerSqft: number;
  plumbingPerSqft: number;
  labourPerSqft: number;
  equipmentPerSqft: number;
  transportPerSqft: number;
}

export const DEFAULT_RATES_BY_QUALITY: Record<QualityLevel, MaterialRateConfig> = {
  Basic: {
    cementPerBag: 380,
    sandPerCft: 52,
    aggregatePerCft: 42,
    steelPerKg: 68,
    brickPerUnit: 7.5,
    concretePerCum: 4600,
    paintPerLitre: 250,
    tilesPerSqft: 55,
    electricalPerSqft: 95,
    plumbingPerSqft: 85,
    labourPerSqft: 290,
    equipmentPerSqft: 50,
    transportPerSqft: 32,
  },
  Standard: {
    cementPerBag: 410,
    sandPerCft: 62,
    aggregatePerCft: 48,
    steelPerKg: 74,
    brickPerUnit: 9,
    concretePerCum: 5200,
    paintPerLitre: 340,
    tilesPerSqft: 85,
    electricalPerSqft: 135,
    plumbingPerSqft: 120,
    labourPerSqft: 360,
    equipmentPerSqft: 65,
    transportPerSqft: 40,
  },
  Premium: {
    cementPerBag: 445,
    sandPerCft: 72,
    aggregatePerCft: 55,
    steelPerKg: 82,
    brickPerUnit: 11,
    concretePerCum: 5900,
    paintPerLitre: 460,
    tilesPerSqft: 160,
    electricalPerSqft: 195,
    plumbingPerSqft: 180,
    labourPerSqft: 450,
    equipmentPerSqft: 85,
    transportPerSqft: 52,
  },
};

export function calculateBOQ(
  builtUpAreaSqft: number,
  constructionType: string,
  rates: MaterialRateConfig
): BOQItem[] {
  const area = Math.max(100, Number.isFinite(builtUpAreaSqft) ? builtUpAreaSqft : 100);
  const typeFactor =
    constructionType === 'Commercial RCC'
      ? 1.12
      : constructionType === 'Industrial Steel/RCC'
      ? 0.92
      : constructionType === 'Renovation'
      ? 0.65
      : 1.0;

  const round2 = (n: number) => Math.round(n * 100) / 100;

  const cementQty = Math.ceil(area * 0.4 * typeFactor);
  const sandQty = Math.round(area * 1.8 * typeFactor);
  const aggQty = Math.round(area * 1.35 * typeFactor);
  const steelQty = Math.round(area * 4.0 * typeFactor);
  const brickQty = Math.round(area * 8 * typeFactor);
  const concreteQty = round2(area * 0.05 * typeFactor);
  const paintQty = Math.round(area * 0.18 * typeFactor);
  const tileQty = Math.round(area * 0.8);

  return [
    {
      material: 'Cement (OPC 53 / PPC)',
      category: 'Material',
      quantity: cementQty,
      unit: 'bags (50 kg)',
      unitRate: rates.cementPerBag,
      total: Math.round(cementQty * rates.cementPerBag),
      formulaNote: `0.40 bags × ${area.toLocaleString('en-IN')} sq. ft. × ${typeFactor} factor`,
    },
    {
      material: 'River / M-Sand',
      category: 'Material',
      quantity: sandQty,
      unit: 'cu. ft.',
      unitRate: rates.sandPerCft,
      total: Math.round(sandQty * rates.sandPerCft),
      formulaNote: `1.80 cu. ft. × area × ${typeFactor} factor`,
    },
    {
      material: 'Coarse Aggregates (20mm)',
      category: 'Material',
      quantity: aggQty,
      unit: 'cu. ft.',
      unitRate: rates.aggregatePerCft,
      total: Math.round(aggQty * rates.aggregatePerCft),
      formulaNote: `1.35 cu. ft. × area × ${typeFactor} factor`,
    },
    {
      material: 'TMT Steel (Fe 550D)',
      category: 'Material',
      quantity: steelQty,
      unit: 'kg',
      unitRate: rates.steelPerKg,
      total: Math.round(steelQty * rates.steelPerKg),
      formulaNote: `4.0 kg × area × ${typeFactor} factor`,
    },
    {
      material: 'AAC / Red Bricks',
      category: 'Material',
      quantity: brickQty,
      unit: 'nos',
      unitRate: rates.brickPerUnit,
      total: Math.round(brickQty * rates.brickPerUnit),
      formulaNote: `8 bricks × area × ${typeFactor} factor`,
    },
    {
      material: 'Ready-Mix Concrete (M25)',
      category: 'Material',
      quantity: concreteQty,
      unit: 'm³',
      unitRate: rates.concretePerCum,
      total: Math.round(concreteQty * rates.concretePerCum),
      formulaNote: `0.05 m³ × area × ${typeFactor} factor`,
    },
    {
      material: 'Interior & Exterior Paint',
      category: 'Material',
      quantity: paintQty,
      unit: 'litres',
      unitRate: rates.paintPerLitre,
      total: Math.round(paintQty * rates.paintPerLitre),
      formulaNote: `0.18 L × area × ${typeFactor} factor`,
    },
    {
      material: 'Vitrified Flooring Tiles',
      category: 'Material',
      quantity: tileQty,
      unit: 'sq. ft.',
      unitRate: rates.tilesPerSqft,
      total: Math.round(tileQty * rates.tilesPerSqft),
      formulaNote: '80% carpet/floor coverage allowance',
    },
    {
      material: 'Electrical Materials & Wiring',
      category: 'Material',
      quantity: area,
      unit: 'sq. ft.',
      unitRate: rates.electricalPerSqft,
      total: Math.round(area * rates.electricalPerSqft),
      formulaNote: `Built-up area × ₹${rates.electricalPerSqft}/sq. ft.`,
    },
    {
      material: 'Plumbing & Sanitary Materials',
      category: 'Material',
      quantity: area,
      unit: 'sq. ft.',
      unitRate: rates.plumbingPerSqft,
      total: Math.round(area * rates.plumbingPerSqft),
      formulaNote: `Built-up area × ₹${rates.plumbingPerSqft}/sq. ft.`,
    },
    {
      material: 'Skilled & Unskilled Labour',
      category: 'Labour',
      quantity: area,
      unit: 'sq. ft.',
      unitRate: rates.labourPerSqft,
      total: Math.round(area * rates.labourPerSqft),
      formulaNote: `Built-up area × ₹${rates.labourPerSqft}/sq. ft.`,
    },
    {
      material: 'Equipment & Scaffolding',
      category: 'Equipment',
      quantity: area,
      unit: 'sq. ft.',
      unitRate: rates.equipmentPerSqft,
      total: Math.round(area * rates.equipmentPerSqft),
      formulaNote: `Built-up area × ₹${rates.equipmentPerSqft}/sq. ft.`,
    },
    {
      material: 'Transportation & Logistics',
      category: 'Logistics',
      quantity: area,
      unit: 'sq. ft.',
      unitRate: rates.transportPerSqft,
      total: Math.round(area * rates.transportPerSqft),
      formulaNote: `Built-up area × ₹${rates.transportPerSqft}/sq. ft.`,
    },
  ];
}

export interface PropertyAssessmentInput {
  plotAreaSqft: number;
  builtUpAreaSqft: number;
  floors: number;
  ageYears: number;
  quality: QualityLevel;
  condition: 'Excellent' | 'Good' | 'Average' | 'Needs Repair';
  locationTier: 'Metro Prime' | 'Tier-1 Urban' | 'Tier-2 City' | 'Suburban / Town';
  amenitiesCount: number;
}

export function calculatePropertyAssessment(input: PropertyAssessmentInput) {
  const landRateMap = {
    'Metro Prime': 8500,
    'Tier-1 Urban': 4500,
    'Tier-2 City': 2400,
    'Suburban / Town': 1100,
  };
  const constrRateMap: Record<QualityLevel, number> = {
    Basic: 1550,
    Standard: 1950,
    Premium: 2650,
  };
  const conditionFactorMap = {
    Excellent: 1.05,
    Good: 1.0,
    Average: 0.88,
    'Needs Repair': 0.72,
  };

  const landRate = landRateMap[input.locationTier];
  const constrRate = constrRateMap[input.quality];
  const indicativeLandValue = Math.round(input.plotAreaSqft * landRate);
  const replacementConstructionCost = Math.round(input.builtUpAreaSqft * constrRate);

  // Straight-line depreciation assuming 60-year structural life, capped at 70%
  const depreciationPct = Math.min(70, Math.round((Math.max(0, input.ageYears) / 60) * 100));
  const depreciatedBuildingValue = Math.round(
    replacementConstructionCost * (1 - depreciationPct / 100) * conditionFactorMap[input.condition]
  );
  const amenitiesValue = Math.round(input.amenitiesCount * 175000);
  const indicativeTotalValue = indicativeLandValue + depreciatedBuildingValue + amenitiesValue;

  return {
    landRate,
    constrRate,
    indicativeLandValue,
    replacementConstructionCost,
    depreciationPct,
    depreciatedBuildingValue,
    amenitiesValue,
    indicativeTotalValue,
  };
}
