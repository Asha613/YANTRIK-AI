import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  BookOpen,
  Box,
  Building2,
  Calculator,
  CalendarRange,
  ClipboardList,
  CloudSun,
  Compass,
  FileBarChart2,
  FileSearch,
  HelpCircle,
  Home,
  LayoutDashboard,
  Layers,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  RotateCcw,
  ScanLine,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { ModuleId } from '../types/yantrik';
import { useWorkspace } from '../context/WorkspaceContext';
import { YantrikLogo } from './YantrikLogo';
import { FloatingCopilotDrawer } from './FloatingCopilotDrawer';
import { DashboardModule } from './modules/DashboardModule';
import { ProjectsModule } from './modules/ProjectsModule';
import { SafetyModule } from './modules/SafetyModule';
import { CrackModule } from './modules/CrackModule';
import { EstimationModule } from './modules/EstimationModule';
import { PlannerModule } from './modules/PlannerModule';
import { PropertyModule } from './modules/PropertyModule';
import { CopilotModule } from './modules/CopilotModule';
import { MonitoringModule } from './modules/MonitoringModule';
import { RisksModule } from './modules/RisksModule';
import { DocumentsModule } from './modules/DocumentsModule';
import { ReportsModule } from './modules/ReportsModule';
import { CalculatorsModule } from './modules/CalculatorsModule';
import { KnowledgeHubModule } from './modules/KnowledgeHubModule';
import { ObjectivesModule } from './modules/ObjectivesModule';
import { DemoCenterModule } from './modules/DemoCenterModule';
import { Studio3DModule } from './modules/Studio3DModule';
import { PortfolioModule } from './modules/PortfolioModule';
import { ReviewsModule } from './modules/ReviewsModule';
import { WeatherModule } from './modules/WeatherModule';
import { MultimodalStudioModule } from './modules/MultimodalStudioModule';
import { SettingsModule } from './modules/SettingsModule';

interface NavGroup {
  label: string;
  items: { id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Core Departments',
    items: [
      { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
      { id: 'safety', label: 'AI Safety Intelligence', icon: ShieldCheck },
      { id: 'crack', label: 'Crack Assessment Lab', icon: ScanLine },
      { id: 'planner', label: 'Construction Planning', icon: CalendarRange },
      { id: 'estimation', label: 'Cost Estimation (INR)', icon: Calculator },
      { id: 'projects', label: 'Project Management', icon: Building2 },
    ],
  },
  {
    label: '3D, Real Estate & Showcase',
    items: [
      { id: 'studio3d', label: '3D Architecture Studio', icon: Box },
      { id: 'property', label: 'Real Estate Intelligence', icon: Home },
      { id: 'portfolio', label: 'Project Portfolio', icon: Trophy },
      { id: 'reviews', label: 'Customer Reviews', icon: Star },
      { id: 'weather', label: 'Weather Intelligence', icon: CloudSun },
    ],
  },
  {
    label: 'AI Lab & Operations',
    items: [
      { id: 'multimodal', label: 'Multimodal AI Studio', icon: Layers },
      { id: 'copilot', label: 'YANTRIK AI Copilot', icon: MessageSquare },
      { id: 'reports', label: 'Reports & Analytics', icon: FileBarChart2 },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
  {
    label: 'More Tools',
    items: [
      { id: 'monitoring', label: 'Site Diary', icon: ClipboardList },
      { id: 'risks', label: 'Project Risks', icon: ShieldAlert },
      { id: 'documents', label: 'Documents', icon: FileSearch },
      { id: 'calculators', label: 'Calculators', icon: Calculator },
      { id: 'knowledge', label: 'Knowledge Hub', icon: BookOpen },
      { id: 'objectives', label: 'Objectives', icon: Target },
      { id: 'demo', label: 'Demo Center', icon: Compass },
    ],
  },
];

const MODULE_LABELS: Record<ModuleId, string> = {
  dashboard: 'Command Center',
  safety: 'AI Safety Intelligence',
  crack: 'Crack Assessment Lab',
  planner: 'Construction Planning',
  estimation: 'Cost Estimation (INR)',
  projects: 'Project Management',
  studio3d: '3D Architecture Studio',
  property: 'Real Estate Intelligence',
  portfolio: 'Project Portfolio',
  reviews: 'Customer Reviews',
  weather: 'Weather Intelligence',
  multimodal: 'Multimodal AI Studio',
  copilot: 'YANTRIK AI Copilot',
  reports: 'Reports & Analytics',
  settings: 'Settings',
  monitoring: 'Site Monitoring & Diary',
  risks: 'Predictive Risks',
  documents: 'Document Intelligence',
  calculators: 'Construction Calculators',
  knowledge: 'Knowledge Hub',
  objectives: 'Objectives & Outcomes',
  demo: 'Demonstration Center',
};

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export const AppShell: React.FC<{
  activeModule: ModuleId;
  onSelectModule: (m: ModuleId) => void;
  onReturnLanding: () => void;
  cursorEnabled: boolean;
  onToggleCursor: (next: boolean) => void;
}> = ({ activeModule, onSelectModule, onReturnLanding, cursorEnabled, onToggleCursor }) => {
  const {
    user,
    isCloudMode,
    geminiConfigured,
    projects,
    notifications,
    markNotificationRead,
    signInWithGoogle,
    signOutUser,
    resetDemoData,
  } = useWorkspace();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string>(projects[0]?.id || '');
  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const modMatches = ALL_NAV_ITEMS.filter((item) =>
      item.label.toLowerCase().includes(q)
    ).slice(0, 6);
    const projMatches = projects
      .filter((p) => p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q))
      .slice(0, 3);
    return [
      ...modMatches.map((m) => ({
        key: `mod-${m.id}`,
        title: m.label,
        subtitle: 'Module',
        onClick: () => {
          onSelectModule(m.id);
          setSearchQuery('');
          setSearchFocused(false);
        },
      })),
      ...projMatches.map((p) => ({
        key: `proj-${p.id}`,
        title: p.name,
        subtitle: `Project · ${p.location}`,
        onClick: () => {
          setActiveProjectId(p.id);
          onSelectModule('projects');
          setSearchQuery('');
          setSearchFocused(false);
        },
      })),
    ];
  }, [searchQuery, projects, onSelectModule]);

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard': return <DashboardModule onNavigate={onSelectModule} />;
      case 'projects': return <ProjectsModule />;
      case 'safety': return <SafetyModule />;
      case 'crack': return <CrackModule />;
      case 'estimation': return <EstimationModule />;
      case 'planner': return <PlannerModule />;
      case 'property': return <PropertyModule />;
      case 'studio3d': return <Studio3DModule />;
      case 'portfolio': return <PortfolioModule />;
      case 'reviews': return <ReviewsModule />;
      case 'weather': return <WeatherModule />;
      case 'multimodal': return <MultimodalStudioModule />;
      case 'copilot': return <CopilotModule />;
      case 'settings': return <SettingsModule cursorEnabled={cursorEnabled} onToggleCursor={onToggleCursor} />;
      case 'monitoring': return <MonitoringModule />;
      case 'risks': return <RisksModule />;
      case 'documents': return <DocumentsModule />;
      case 'reports': return <ReportsModule />;
      case 'calculators': return <CalculatorsModule />;
      case 'knowledge': return <KnowledgeHubModule />;
      case 'objectives': return <ObjectivesModule />;
      case 'demo': return <DemoCenterModule onNavigate={onSelectModule} />;
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#050A14] border-r border-cyan-500/15">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={onReturnLanding}
          className="flex items-center gap-2.5 text-[#F4FAFF] font-display font-bold tracking-wider whitespace-nowrap"
        >
          <YantrikLogo size={26} />
          <span className="text-sm">YANTRIK AI</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white p-1"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-1.5 text-[10px] uppercase tracking-wider font-mono text-[#94A9BF]/70">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectModule(item.id);
                      setMobileOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#087BFF]/18 text-[#8CEBFF] font-semibold border border-[#21D4FD]/40'
                        : 'text-[#94A9BF] hover:text-[#F4FAFF] hover:bg-[#0B1424] border border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#21D4FD]' : ''}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800/80 space-y-2 shrink-0 text-xs bg-[#0B1424]/40">
        <div className="text-[#94A9BF] leading-relaxed">
          <p className="text-[#F4FAFF] font-medium">
            {isCloudMode ? 'Cloud Sync Active' : 'Demo Workspace (Local)'}
          </p>
          <p className="text-[11px] mt-0.5">
            AI Server: {geminiConfigured === null ? 'Checking…' : geminiConfigured ? 'Gemini Connected' : 'Not Configured'}
          </p>
        </div>
        {!isCloudMode && (
          <button
            type="button"
            onClick={resetDemoData}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Data</span>
          </button>
        )}
      </div>
    </div>
  );

  const isImmersive3D = activeModule === 'studio3d';

  return (
    <div className="min-h-screen bg-[#050A14] text-[#F4FAFF] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/65 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-y-0 left-0 z-50 w-64 lg:hidden"
            >
              {SidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-cyan-500/15 bg-[#050A14]/95 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#0B1424]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <button
                type="button"
                onClick={onReturnLanding}
                className="text-[#94A9BF] hover:text-white hidden sm:inline whitespace-nowrap"
              >
                Home
              </button>
              <span className="text-slate-700 hidden sm:inline">/</span>
              <span className="font-medium text-[#F4FAFF] truncate">{MODULE_LABELS[activeModule]}</span>
            </div>
          </div>

          {/* Search & Project Context */}
          <div className="hidden md:flex items-center gap-2.5 flex-1 max-w-xl mx-4">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-[#94A9BF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                placeholder="Jump to module or project…"
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0B1424] border border-slate-800 focus:border-[#21D4FD]/60 text-xs text-white focus:outline-none"
              />
              {searchFocused && searchMatches.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-cyan-500/30 bg-[#0B1424] shadow-2xl overflow-hidden z-50">
                  {searchMatches.map((match) => (
                    <button
                      key={match.key}
                      type="button"
                      onMouseDown={match.onClick}
                      className="w-full text-left px-3.5 py-2 hover:bg-[#087BFF]/20 flex items-center justify-between gap-2 text-xs transition-colors"
                    >
                      <span className="text-white font-medium truncate">{match.title}</span>
                      <span className="text-[10px] font-mono text-[#8CEBFF] shrink-0">{match.subtitle}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {projects.length > 0 && (
              <select
                value={activeProjectId}
                onChange={(e) => setActiveProjectId(e.target.value)}
                aria-label="Active workspace project"
                className="max-w-[180px] px-2.5 py-1.5 rounded-lg bg-[#0B1424] border border-slate-800 text-xs text-[#8CEBFF] focus:border-[#21D4FD]/60 focus:outline-none truncate"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSelectModule('knowledge')}
              className="hidden sm:inline-flex p-2 rounded-lg border border-slate-800 hover:border-cyan-500/40 text-[#94A9BF] hover:text-white transition-colors"
              aria-label="Help and Knowledge Hub"
              title="Knowledge Hub & Help"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-lg border border-slate-800 hover:border-cyan-500/40 text-[#94A9BF] hover:text-white transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-[#21D4FD] text-[#050A14] font-mono text-[10px] font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-cyan-500/30 bg-[#0B1424] shadow-2xl p-4 z-50">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-white">Notifications</h3>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="divide-y divide-slate-800 max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4 text-center">All caught up.</p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className="w-full text-left py-2.5 hover:bg-slate-800/40 px-1 rounded"
                        >
                          <p className={`text-xs font-semibold ${n.read ? 'text-slate-400' : 'text-[#21D4FD]'}`}>
                            {n.title}
                          </p>
                          <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden xl:inline text-xs text-slate-300 truncate max-w-[130px]">
                  {user.displayName || user.email}
                </span>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-600 text-xs text-slate-200 whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gradient-to-r from-[#087BFF] to-[#21D4FD] text-[#050A14] font-semibold text-xs whitespace-nowrap hover:brightness-110 transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In (Cloud Save)</span>
                <span className="sm:hidden">Sign In</span>
              </button>
            )}
          </div>
        </header>

        <main
          className={`flex-1 w-full mx-auto ${
            isImmersive3D
              ? 'p-3 sm:p-4 max-w-[1600px]'
              : 'p-4 sm:p-6 lg:p-8 max-w-[1440px] engineering-grid-dense'
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderModule()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating YANTRIK AI Copilot Launcher */}
      {activeModule !== 'copilot' && (
        <button
          type="button"
          onClick={() => setCopilotOpen(true)}
          className="fixed bottom-6 right-6 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#087BFF] to-[#21D4FD] text-[#050A14] font-display font-bold text-xs shadow-[0_0_28px_rgba(33,212,253,0.4)] hover:scale-[1.03] active:scale-[0.98] transition-transform"
          aria-label="Open YANTRIK AI Copilot drawer"
        >
          <Sparkles className="w-4 h-4" />
          <span className="hidden sm:inline">AI Copilot</span>
        </button>
      )}

      <FloatingCopilotDrawer
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        activeProjectId={activeProjectId}
        activeModuleLabel={MODULE_LABELS[activeModule]}
      />
    </div>
  );
};
