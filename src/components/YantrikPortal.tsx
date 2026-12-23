import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Bell,
  Bot,
  Box,
  Building2,
  Calculator,
  CalendarClock,
  CloudSun,
  FolderKanban,
  GanttChartSquare,
  Home,
  Layers,
  Menu,
  MousePointerClick,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  UserCircle2,
  X,
} from 'lucide-react';
import {
  BuildingModelId,
  ChatConversation,
  CustomPlanStage,
  IndexPageId,
  UserProjectConfig,
} from '../types/yantrik';
import {
  calculateFullProjectCost,
  createDefaultProjectConfig,
  generatePersonalizedStages,
} from '../lib/projectPlanEngine';
import { getBuildingSpec } from '../lib/neonArchitectureEngine';
import { formatCompactINR } from '../lib/calculations';
import { useWorkspace } from '../context/WorkspaceContext';
import { YantrikLogo } from './YantrikLogo';
import {
  AssistantWorkspace,
  CHAT_STORE_KEY,
  loadStoredConversations,
} from './AssistantWorkspace';
import { PersistentAIOrb } from './PersistentAIOrb';
import {
  HomePage,
  ProjectSelectionPage,
  RequirementsPage,
} from './pages/HomeAndSelectionPages';
import {
  BuildingDesign3DPage,
  InteriorDesignPage,
  PlanningPage,
} from './pages/PlanningAndDesignPages';
import { CostEstimationPage, TimelinePage } from './pages/CostTimelinePages';
import {
  PortfolioPage,
  ReviewsPage,
  WeatherPage,
} from './pages/PortfolioReviewsObjectivesPages';
import { CisaScannersPage } from './pages/CisaScannersPage';

const CONFIG_KEY = 'yantrik_index_project_config_v2';

interface IndexNavItem {
  id: IndexPageId;
  num: string;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const INDEX_PAGES: IndexNavItem[] = [
  { id: 'home', num: '01', label: 'Home', icon: Home },
  { id: 'project-selection', num: '02', label: 'Project Selection', icon: Building2 },
  { id: 'requirements', num: '03', label: 'Construction Requirements', icon: SlidersHorizontal },
  { id: 'planning', num: '04', label: 'AI Construction Planning', icon: CalendarClock },
  { id: 'design-3d', num: '05', label: '3D Building Design', icon: Box },
  { id: 'interior', num: '06', label: 'Interior Design', icon: Layers },
  { id: 'cost', num: '07', label: 'Cost Estimation', icon: Calculator },
  { id: 'timeline', num: '08', label: 'Project Timeline', icon: GanttChartSquare },
  { id: 'portfolio', num: '09', label: 'Our Projects', icon: FolderKanban },
  { id: 'reviews', num: '10', label: 'Reviews & Ratings', icon: Star },
  { id: 'weather', num: '11', label: 'Weather Intelligence', icon: CloudSun },
  { id: 'objectives', num: '12', label: 'CISA · Image & Safety', icon: Award },
  { id: 'assistant', num: '13', label: 'YANTRIK AI Assistant', icon: Bot },
];

function loadSavedConfig(): UserProjectConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UserProjectConfig;
      if (parsed && parsed.modelId && parsed.materials && parsed.interior) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return createDefaultProjectConfig();
}

export const YantrikPortal: React.FC<{
  cursorEnabled: boolean;
  onToggleCursor: (v: boolean) => void;
  reducedMotion: boolean;
  onToggleReducedMotion: (v: boolean) => void;
  onReplayIntro: () => void;
}> = ({ cursorEnabled, onToggleCursor, reducedMotion, onToggleReducedMotion, onReplayIntro }) => {
  const { projects, notifications, pushToast } = useWorkspace();
  const [selectedProjectId, setSelectedProjectId] = useState<string>(() => projects[0]?.id || '');

  const [activePage, setActivePage] = useState<IndexPageId>('home');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [orbOpen, setOrbOpen] = useState(false);

  const [config, setConfig] = useState<UserProjectConfig>(loadSavedConfig);
  const [stages, setStages] = useState<CustomPlanStage[]>(() => generatePersonalizedStages(loadSavedConfig()));

  // Shared AI conversations synced between floating Orb and dedicated page 13
  const [conversations, setConversations] = useState<ChatConversation[]>(loadStoredConversations);
  const [activeConvId, setActiveConvId] = useState<string>(() => loadStoredConversations()[0]?.id || '');

  useEffect(() => {
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    } catch {
      // ignore storage errors
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORE_KEY, JSON.stringify(conversations));
    } catch {
      // ignore storage errors
    }
  }, [conversations]);

  const navigate = (page: IndexPageId) => {
    if (page === 'home') {
      setMobileNavOpen(false);
      onReplayIntro();
      return;
    }
    setActivePage(page);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectModel = (modelId: BuildingModelId) => {
    const spec = getBuildingSpec(modelId);
    const next: UserProjectConfig = {
      ...config,
      modelId,
      name: `My ${spec.shortLabel} Project`,
      builtUpAreaSqft: spec.defaultAreaSqft,
      floors: spec.defaultFloors,
      bedrooms: spec.defaultBedrooms,
      bathrooms: spec.defaultBathrooms,
      roofStyle: spec.defaultRoof,
      balconyStyle: spec.defaultBalcony,
    };
    setConfig(next);
    setStages(generatePersonalizedStages(next));
    pushToast('Building Selected', `${spec.name} loaded across 3D, Planning & Cost.`, 'info');
  };

  const handleConfigChange = (next: UserProjectConfig) => {
    setConfig(next);
  };

  const handleRegenerateStages = () => {
    setStages(generatePersonalizedStages(config));
    pushToast('Schedule Synced', '14-stage plan updated to match your latest specs.', 'success');
  };

  const handleResetDemo = () => {
    const fresh = createDefaultProjectConfig();
    setConfig(fresh);
    setStages(generatePersonalizedStages(fresh));
    setProfileOpen(false);
    pushToast('Workspace Reset', 'Restored default demo project configuration.', 'info');
  };

  const cost = useMemo(() => calculateFullProjectCost(config), [config]);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const contextSummary = useMemo(() => {
    const spec = getBuildingSpec(config.modelId);
    return `Project: ${config.name} (${spec.name}), Location: ${config.location}, Plot: ${config.plotAreaSqft} sq ft, Built-up: ${config.builtUpAreaSqft} sq ft, Floors: ${config.floors}, Bedrooms: ${config.bedrooms}, Quality: ${config.quality}, Brick: ${config.materials.brickType}, Concrete: ${config.materials.concreteGrade}, Flooring: ${config.materials.flooringType}, Interior Style: ${config.interior.style} (${config.interior.selectedRooms.join(', ')}), Estimated Total: ${formatCompactINR(cost.grandTotal)} (${cost.costPerSqft}/sq ft), Total Schedule Days: ${stages.reduce((s, st) => s + st.durationDays, 0)}, Viewing Page: ${activePage}.`;
  }, [config, cost, stages, activePage]);

  const toastAdapter = (title: string, msg: string) => pushToast(title, msg, 'success');

  return (
    <div className="min-h-screen flex flex-col engineering-grid relative overflow-x-clip">
      {/* Subtle luminous background energy glow blobs */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-28 left-1/4 w-[38rem] h-[38rem] rounded-full bg-[#21D4FD]/18 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-[32rem] h-[32rem] rounded-full bg-[#635BFF]/12 blur-3xl" />
        <div className="absolute bottom-0 -left-24 w-[30rem] h-[30rem] rounded-full bg-[#087BFF]/14 blur-3xl" />
      </div>

      {/* Luminous Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/88 backdrop-blur-md border-b border-sky-200/90 shadow-sm">
        <div className="px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl border border-sky-200 bg-white text-[#0B2545]"
              aria-label="Toggle index navigation"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-2.5 text-left shrink-0"
            >
              <YantrikLogo size={34} animated />
              <div className="leading-tight hidden sm:block">
                <p className="font-hero text-sm font-bold tracking-[0.1em] text-[#0B2545]">YANTRIK AI</p>
                <p className="font-mono text-[9px] tracking-[0.18em] text-[#087BFF] uppercase">
                  Lightning Architecture
                </p>
              </div>
            </button>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Project Selector */}
            {projects.length > 0 && (
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                aria-label="Select workspace project"
                className="hidden md:block max-w-[180px] truncate px-2.5 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-xs font-medium text-[#0B2545] focus:border-[#087BFF] focus:outline-none"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            )}

            {/* Quick Assistant Page Button */}
            <button
              type="button"
              onClick={() => navigate('assistant')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#087BFF]/10 to-[#21D4FD]/20 border border-[#087BFF]/25 text-xs font-display font-bold text-[#087BFF] hover:border-[#087BFF]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Chat</span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => { setNotifOpen((v) => !v); setProfileOpen(false); }}
                className="p-2 rounded-xl bg-white border border-sky-200 text-[#0B2545] hover:border-[#087BFF] relative"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#087BFF] text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-sky-200 rounded-2xl shadow-xl p-3 space-y-2 z-50">
                  <p className="font-display text-xs font-bold text-[#0B2545] px-1">Notifications</p>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[#55749B] px-1 py-2">No new alerts.</p>
                  ) : (
                    notifications.slice(0, 4).map((n) => (
                      <div key={n.id} className="rounded-xl bg-sky-50 border border-sky-100 p-2.5 text-xs">
                        <p className="font-semibold text-[#0B2545]">{n.title}</p>
                        <p className="text-[#36567D] mt-0.5">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Profile & Preferences */}
            <div className="relative">
              <button
                type="button"
                onClick={() => { setProfileOpen((v) => !v); setNotifOpen(false); }}
                className="p-2 rounded-xl bg-white border border-sky-200 text-[#0B2545] hover:border-[#087BFF]"
                aria-label="Profile and preferences"
              >
                <UserCircle2 className="w-4 h-4" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-sky-200 rounded-2xl shadow-xl p-2.5 space-y-1 z-50 text-xs">
                  <button
                    type="button"
                    onClick={() => onToggleCursor(!cursorEnabled)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-sky-50 text-[#0B2545]"
                  >
                    <span className="inline-flex items-center gap-2"><MousePointerClick className="w-3.5 h-3.5 text-[#087BFF]" /> Liquid Cursor</span>
                    <span className="font-mono text-[10px] text-[#087BFF]">{cursorEnabled ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleReducedMotion(!reducedMotion)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-sky-50 text-[#0B2545]"
                  >
                    <span className="inline-flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-[#087BFF]" /> Reduced Motion</span>
                    <span className="font-mono text-[10px] text-[#087BFF]">{reducedMotion ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setProfileOpen(false); onReplayIntro(); }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-sky-50 text-[#0B2545]"
                  >
                    <Home className="w-3.5 h-3.5 text-[#087BFF]" />
                    <span>3D Welcome Screen</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Demo Config</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* Animated Electric-Blue Sweep Line */}
        <div className="energy-line" />
      </header>

      {/* Main Layout: Left 13-Page Index Rail + Content */}
      <div className="flex-1 flex relative max-w-[1600px] w-full mx-auto">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 p-4 sticky top-[66px] h-[calc(100vh-66px)] overflow-y-auto">
          <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#55749B] px-3 mb-2">
            YANTRIK AI INDEX (13)
          </p>
          <nav className="space-y-1">
            {INDEX_PAGES.map((item) => {
              const Icon = item.icon;
              const isAct = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs transition-all border ${
                    isAct
                      ? 'bg-gradient-to-r from-[#087BFF] to-[#009EE8] text-white border-[#087BFF] font-semibold shadow-[0_6px_18px_rgba(8,123,255,0.28)]'
                      : 'bg-white/75 text-[#2C4B72] border-transparent hover:bg-white hover:border-sky-200 hover:text-[#087BFF]'
                  }`}
                >
                  <span className={`font-mono text-[10px] ${isAct ? 'text-sky-100' : 'text-[#087BFF]/80'}`}>{item.num}</span>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact Selected Project Summary Card */}
          <div className="mt-5 lightning-card rounded-2xl p-3.5 space-y-1.5 text-[11px]">
            <p className="font-mono text-[9px] uppercase tracking-wider text-[#087BFF] font-bold">Active Build</p>
            <p className="font-display font-bold text-[#0B2545] truncate">{config.name}</p>
            <p className="text-[#36567D]">{config.builtUpAreaSqft.toLocaleString('en-IN')} sf · {config.floors}F · {config.quality}</p>
            <p className="font-mono font-bold text-[#087BFF]">{formatCompactINR(cost.grandTotal)}</p>
          </div>
        </aside>

        {/* Mobile Slide-Over Index Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileNavOpen(false)}
                className="fixed inset-0 z-40 bg-[#0B2545]/45 lg:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.22 }}
                className="fixed inset-y-0 left-0 z-50 w-72 bg-[#F4F9FF] border-r border-sky-200 p-4 overflow-y-auto shadow-2xl lg:hidden"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-hero text-sm font-bold text-[#0B2545]">YANTRIK INDEX</span>
                  <button type="button" onClick={() => setMobileNavOpen(false)} className="p-1 text-[#36567D]">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {INDEX_PAGES.map((item) => {
                    const Icon = item.icon;
                    const isAct = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate(item.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs ${
                          isAct
                            ? 'bg-gradient-to-r from-[#087BFF] to-[#009EE8] text-white font-semibold'
                            : 'text-[#2C4B72] hover:bg-white'
                        }`}
                      >
                        <span className={`font-mono text-[10px] ${isAct ? 'text-sky-100' : 'text-[#087BFF]'}`}>{item.num}</span>
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Active Dedicated Index Page */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {activePage === 'home' && (
                <HomePage config={config} onNavigate={navigate} onOpenAssistant={() => setOrbOpen(true)} />
              )}
              {activePage === 'project-selection' && (
                <ProjectSelectionPage config={config} onSelectModel={handleSelectModel} onNavigate={navigate} />
              )}
              {activePage === 'requirements' && (
                <RequirementsPage
                  config={config}
                  onChange={handleConfigChange}
                  onSaveProject={() => pushToast('Saved', `"${config.name}" configuration saved.`, 'success')}
                  onNavigate={navigate}
                />
              )}
              {activePage === 'planning' && (
                <PlanningPage
                  config={config}
                  stages={stages}
                  onStagesChange={setStages}
                  onRegenerate={handleRegenerateStages}
                  onNavigate={navigate}
                />
              )}
              {activePage === 'design-3d' && (
                <BuildingDesign3DPage config={config} onChange={handleConfigChange} onNavigate={navigate} />
              )}
              {activePage === 'interior' && (
                <InteriorDesignPage config={config} onChange={handleConfigChange} onNavigate={navigate} />
              )}
              {activePage === 'cost' && (
                <CostEstimationPage
                  config={config}
                  onChange={handleConfigChange}
                  onNavigate={navigate}
                  onToast={toastAdapter}
                />
              )}
              {activePage === 'timeline' && (
                <TimelinePage
                  config={config}
                  stages={stages}
                  onStagesChange={setStages}
                  onNavigate={navigate}
                />
              )}
              {activePage === 'portfolio' && <PortfolioPage onToast={toastAdapter} />}
              {activePage === 'reviews' && <ReviewsPage onToast={toastAdapter} />}
              {activePage === 'weather' && <WeatherPage />}
              {activePage === 'objectives' && <CisaScannersPage />}
              {activePage === 'assistant' && (
                <div className="space-y-4">
                  <div>
                    <p className="font-mono text-xs tracking-[0.2em] text-[#087BFF] uppercase">Index 13 · Multimodal Copilot</p>
                    <h1 className="font-hero text-2xl sm:text-4xl font-bold text-[#0B2545] mt-1">
                      YANTRIK AI Assistant
                    </h1>
                  </div>
                  <div className="h-[calc(100vh-220px)] min-h-[520px]">
                    <AssistantWorkspace
                      conversations={conversations}
                      setConversations={setConversations}
                      activeId={activeConvId}
                      setActiveId={setActiveConvId}
                      contextSummary={contextSummary}
                      variant="light"
                      showSidebarByDefault
                    />
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Persistent Floating AI Orb (synced with page 13) */}
      <PersistentAIOrb
        open={orbOpen}
        onOpenChange={setOrbOpen}
        contextSummary={contextSummary}
        conversations={conversations}
        setConversations={setConversations}
        activeId={activeConvId}
        setActiveId={setActiveConvId}
        hideButton={activePage === 'assistant'}
      />
    </div>
  );
};
