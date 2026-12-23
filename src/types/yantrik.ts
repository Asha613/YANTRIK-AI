export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type ProjectType = 'Residential' | 'Commercial' | 'Industrial' | 'Infrastructure' | 'Renovation';
export type ProjectStatus = 'Planning' | 'Active' | 'On Hold' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type TaskStatus = 'Not Started' | 'In Progress' | 'Delayed' | 'Completed';
export type QualityLevel = 'Basic' | 'Standard' | 'Premium';
export type SourceMode = 'gemini' | 'demo';

export type IndexPageId =
  | 'home'
  | 'project-selection'
  | 'requirements'
  | 'planning'
  | 'design-3d'
  | 'interior'
  | 'cost'
  | 'timeline'
  | 'portfolio'
  | 'reviews'
  | 'weather'
  | 'objectives'
  | 'assistant';

export type BuildingModelId =
  | 'independent_house'
  | '1bhk'
  | '2bhk'
  | '3bhk'
  | '4bhk'
  | 'villa'
  | 'duplex'
  | 'apartment'
  | 'commercial'
  | 'office'
  | 'warehouse'
  | 'custom'
  // Legacy aliases preserved for backward compatibility
  | 'house'
  | 'highrise';

export type ArchitectureViewMode = 'neon' | 'realistic' | 'blueprint' | 'hybrid';
export type RoofStyle = 'flat' | 'sloped' | 'pergola' | 'gable';
export type BalconyStyle = 'glass' | 'cantilever' | 'wrap' | 'none';
export type InteriorRoomId =
  | 'living'
  | 'bedroom'
  | 'kitchen'
  | 'bathroom'
  | 'dining'
  | 'balcony'
  | 'home_office'
  | 'walk_in_wardrobe'
  | 'pooja_room'
  | 'staircase';

export type InteriorStyleId =
  | 'Modern'
  | 'Modern Luxury'
  | 'Minimalist'
  | 'Contemporary'
  | 'Traditional'
  | 'Traditional Indian'
  | 'Scandinavian'
  | 'Industrial'
  | 'Classic Luxury'
  | 'Premium Modern'
  | 'Rustic'
  | 'Futuristic'
  | 'Elegant Compact'
  | 'Budget-Friendly'
  | 'Luxury';

export type WallPaintFinish =
  | 'Matte Paint'
  | 'Texture Paint'
  | 'Decorative Finish'
  | 'Wallpaper'
  | 'Wood Finish'
  | 'Stone Finish';

export type ModuleId =
  | 'dashboard'
  | 'safety'
  | 'crack'
  | 'planner'
  | 'estimation'
  | 'projects'
  | 'studio3d'
  | 'property'
  | 'portfolio'
  | 'reviews'
  | 'weather'
  | 'multimodal'
  | 'copilot'
  | 'reports'
  | 'settings'
  | 'monitoring'
  | 'risks'
  | 'documents'
  | 'calculators'
  | 'knowledge'
  | 'objectives'
  | 'demo';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export interface MaterialCustomization {
  cementTier: QualityLevel;
  cementBrand: string;
  cementRate: number;
  steelTier: QualityLevel;
  steelGrade: string;
  steelRate: number;
  brickType: 'Red Clay Bricks' | 'Fly Ash Bricks' | 'Concrete Blocks' | 'AAC Blocks';
  brickRate: number;
  sandType: 'River Sand' | 'M-Sand';
  sandRate: number;
  aggregateRate: number;
  concreteGrade: 'M20' | 'M25' | 'M30' | 'M35';
  concreteRate: number;
  flooringType: 'Vitrified Tiles' | 'Granite' | 'Marble' | 'Wooden Laminate';
  tilesRate: number;
  paintTier: QualityLevel;
  paintRate: number;
  doorsWindowsTier: QualityLevel;
  electricalRate: number;
  plumbingRate: number;
  labourRate: number;
  equipmentRate: number;
  transportRate: number;
  contingencyPct: number;
}

export interface InteriorConfig {
  activeRoom: InteriorRoomId;
  activeVariant?: string;
  style: InteriorStyleId;
  wallColor: string;
  backWallColor?: string;
  leftWallColor?: string;
  rightWallColor?: string;
  ceilingColor?: string;
  paintFinish?: WallPaintFinish;
  floorColor: string;
  floorMaterial?: 'Floor Tiles' | 'Wall Tiles' | 'Wooden Flooring' | 'Marble Flooring';
  lightingMood: 'Cool Cyber' | 'Warm Ambient' | 'Daylight Neutral';
  lightingFixture?: 'Recessed LED' | 'Chandelier' | 'Linear Cove' | 'Warm Pendant';
  ceilingDesign?: 'Plain' | 'False Ceiling Cove' | 'Coffered Wood';
  curtainsEnabled?: boolean;
  curtainColor?: string;
  decorEnabled?: boolean;
  furnitureStyle?: string;
  brandNote?: string;
  furnitureLayout: 'Compact' | 'Balanced' | 'Spacious';
  selectedRooms: InteriorRoomId[];
}

export interface CustomPlanStage {
  id: string;
  name: string;
  durationDays: number;
  startDate: string;
  endDate: string;
  dependency: string;
  materials: string;
  labour: string;
  status: TaskStatus;
}

export interface UserProjectConfig {
  name: string;
  modelId: BuildingModelId;
  plotAreaSqft: number;
  builtUpAreaSqft: number;
  floors: number;
  bedrooms: number;
  bathrooms: number;
  location: string;
  architecturalStyle: 'Modern' | 'Contemporary' | 'Minimalist' | 'Traditional' | 'Industrial' | 'Luxury';
  quality: QualityLevel;
  desiredBudget: number;
  startDate: string;
  exteriorColor: string;
  roofStyle: RoofStyle;
  balconyStyle: BalconyStyle;
  materials: MaterialCustomization;
  interior: InteriorConfig;
}

export interface ChatAttachment {
  name: string;
  mimeType: string;
  dataUrl: string;
  isImage: boolean;
}

export interface ChatThreadMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  attachmentName?: string;
  createdAt: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatThreadMessage[];
}

export interface ProjectRecord {
  id: string;
  name: string;
  location: string;
  client?: string;
  projectType: ProjectType;
  status: ProjectStatus;
  progress: number;
  estimatedCost: number;
  actualCost: number;
  builtUpArea: number;
  floors: number;
  startDate: string;
  endDate: string;
  description?: string;
  isDemo?: boolean;
  ownerId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TaskRecord {
  id: string;
  projectId: string;
  title: string;
  phase: string;
  startDate: string;
  endDate: string;
  assignee: string;
  progress: number;
  priority: TaskPriority;
  status: TaskStatus;
  dependency?: string;
  milestone: boolean;
  ownerId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SafetyFinding {
  name: string;
  category: string;
  description: string;
  severity: SeverityLevel;
  correctiveAction: string;
  reviewStatus: 'Open' | 'Reviewed' | 'Resolved';
}

export interface SafetyInspectionRecord {
  id: string;
  projectId: string;
  title: string;
  imageName: string;
  imageRef?: string;
  summary: string;
  overallSeverity: SeverityLevel;
  sourceMode: SourceMode;
  findings: SafetyFinding[];
  ownerId: string;
  createdAt?: string;
}

export interface CrackInspectionRecord {
  id: string;
  projectId: string;
  title: string;
  elementType: string;
  imageName: string;
  imageRef?: string;
  crackPattern: string;
  visualSeverity: SeverityLevel;
  summary: string;
  observations: string[];
  contributingFactors: string[];
  nextSteps: string[];
  sourceMode: SourceMode;
  ownerId: string;
  createdAt?: string;
}

export interface BOQItem {
  material: string;
  category: 'Material' | 'Labour' | 'Equipment' | 'Logistics';
  quantity: number;
  unit: string;
  unitRate: number;
  total: number;
  formulaNote: string;
}

export interface EstimateRecord {
  id: string;
  projectId: string;
  name: string;
  lengthFt: number;
  widthFt: number;
  floors: number;
  builtUpArea: number;
  constructionType: string;
  qualityLevel: QualityLevel;
  grandTotal: number;
  currency: string;
  boqItems: BOQItem[];
  ownerId: string;
  createdAt?: string;
}

export interface SiteLogRecord {
  id: string;
  projectId: string;
  date: string;
  completedWork: string;
  pendingWork: string;
  workforce: number;
  equipment?: string;
  deliveries?: string;
  observations?: string;
  delays?: string;
  aiSummary?: string;
  ownerId: string;
  createdAt?: string;
}

export interface ExtractedField {
  label: string;
  value: string;
}

export interface DocumentRecord {
  id: string;
  projectId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  summary: string;
  extractedFields: ExtractedField[];
  ownerId: string;
  createdAt?: string;
}

export interface ReportRecord {
  id: string;
  projectId: string;
  reportType: string;
  title: string;
  format: 'PDF' | 'Excel';
  summary: string;
  ownerId: string;
  createdAt?: string;
}

export interface CopilotMessageRecord {
  id: string;
  projectId: string;
  role: 'user' | 'assistant';
  text: string;
  attachmentName?: string;
  ownerId: string;
  createdAt?: string;
}

export interface NotificationRecord {
  id: string;
  title: string;
  message: string;
  category: 'safety' | 'structural' | 'schedule' | 'budget' | 'system';
  read: boolean;
  ownerId: string;
  createdAt?: string;
}

export interface PortfolioProject {
  id: string;
  name: string;
  location: string;
  category: 'Residential' | 'Villas' | 'Apartments' | 'Commercial' | 'Industrial' | 'Renovation' | 'Luxury Architecture' | 'Infrastructure' | 'Interior & Renovation';
  completionYear: string;
  builtUpArea: number;
  floors: number;
  modelId: BuildingModelId;
  imageUrl: string;
  beforeImageUrl?: string;
  description: string;
  materialsUsed: string[];
  estimatedCost?: number;
  actualCost?: number;
  estimatedDuration?: string;
  actualDuration?: string;
  rating?: number;
  reviewQuote?: string;
  reviewerName?: string;
  timelineSummary: string;
  highlights: string[];
  isDemoSample: boolean;
}

export interface CustomerReview {
  id: string;
  projectId: string;
  projectName: string;
  reviewerName: string;
  role: string;
  rating: number;
  comment: string;
  date: string;
  source?: 'direct' | 'google';
  verified?: boolean;
  isDemoTemplate: boolean;
}

export interface ImageAssets {
  heroSite: string;
  safetySite: string;
  crackConcrete: string;
  planningBlueprint: string;
  demoOverview: string;
}

export const GENERATED_IMAGES: ImageAssets = {
  heroSite: '/src/assets/images/hero_yantrik_site_1797961176280.jpg',
  safetySite: '/src/assets/images/feature_safety_site_1797961175632.jpg',
  crackConcrete: '/src/assets/images/feature_crack_concrete_1797961176930.jpg',
  planningBlueprint: '/src/assets/images/feature_planning_blueprint_1797961177317.jpg',
  demoOverview: '/src/assets/images/demo_site_overview_1797961177767.jpg',
};
